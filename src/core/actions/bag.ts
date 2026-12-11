// 어디서나 하는 내 몸·짐 행동: 레벨업 고르기, 장착·해제·버리기, 싸움 밖 물건·룬 쓰기, 의뢰 포기.

import { BAG_TEXT, SKILL_TEXT } from "../../content/character";
import { itemDef } from "../../data/items";
import { useItem } from "../character/items";
import { castRune, RUNE_PRACTICE } from "../character/magic";
import { equip, unequip } from "../character/player";
import { levelUp, type LevelStat } from "../character/skills";
import type { Run } from "../context";
import { atFork, busy, canHandleBag, emitBroken, practice } from "../run";
import { clearStory, pushLine, pushLines } from "../timeline";
import { abandonQuest } from "../world/quests";

export interface BagActions {
  /** 쌓인 레벨업 하나를 써서 체력·기력·마력 중 하나를 키운다. 전투·이벤트 중에는 안 된다. */
  levelUp(stat: LevelStat): void;
  /** 짐 index 번 장비를 장착한다. 원래 끼던 것은 짐으로. */
  equip(index: number): void;
  /** 장착한 장비를 벗는다. */
  unequip(slot: "weapon" | "armor"): void;
  /** 짐 index 번을 버린다 (사라진다). */
  drop(index: number): void;
  /** 전투 밖에서 소지품 index 번을 쓴다 (회복약, 숫돌). 마을·길 위 선택지·던전 갈림길 화면에서만. */
  use(index: number): void;
  /** 전투 밖에서 index 번 룬을 쓴다 (치유 룬). 물건 쓰기와 같은 곳에서. */
  cast(index: number): void;
  /** 맡은 의뢰를 포기한다 (전투·이벤트 중이 아니면 어디서나). */
  abandonQuest(id: number): void;
}

export function bagActions(run: Run): BagActions {
  const { state, p } = run;
  /** 싸움 밖에서 물건·룬을 쓸 수 있는 화면인가 */
  const free = () => !state.dead && !state.opening && (!busy(run) || atFork(run));
  return {
    levelUp(stat) {
      if (state.dead || state.battle || state.event) return;
      if (!levelUp(p, stat)) return;
      clearStory(run);
      pushLine(run, SKILL_TEXT.grew({ hp: "체력", st: "기력", mp: "마력" }[stat], p.level));
    },

    equip(index) {
      if (!canHandleBag(run)) return;
      const id = p.bag[index];
      if (!id || !equip(p, index)) return;
      clearStory(run);
      pushLine(run, BAG_TEXT.equipped(itemDef(id).name));
    },

    unequip(slot) {
      if (!canHandleBag(run)) return;
      const id = p[slot];
      if (!id || !unequip(p, slot)) return;
      clearStory(run);
      pushLine(run, BAG_TEXT.unequipped(itemDef(id).name));
    },

    drop(index) {
      if (!canHandleBag(run)) return;
      const id = p.bag[index];
      if (!id) return;
      p.bag.splice(index, 1);
      clearStory(run);
      pushLine(run, BAG_TEXT.dropped(itemDef(id).name));
      emitBroken(run);
    },

    use(index) {
      if (!free()) return;
      const used = useItem(p, index, null);
      if (!used) return;
      clearStory(run);
      pushLines(run, used.lines);
    },

    cast(index) {
      if (!free()) return;
      const rune = p.runes[index];
      if (!rune) return;
      const cast = castRune(p, rune, null);
      clearStory(run);
      pushLines(run, cast.lines);
      if (cast.skill) practice(run, cast.skill, RUNE_PRACTICE);
    },

    abandonQuest(id) {
      if (!canHandleBag(run)) return;
      const lines = abandonQuest(state, id);
      if (!lines) return;
      clearStory(run);
      pushLines(run, lines);
    },
  };
}
