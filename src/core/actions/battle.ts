// 싸움 행동 한 번과 그 뒤처리: 장면 싸움(core/scene.ts)·턴제(core/battle.ts)를 돌리고, 오프닝 구조·전리품·정예 보상·끝난 뒤 흐름.

import { BAG_TEXT } from "../../content/character";
import { itemDef } from "../../data/items";
import { OPENING_RESCUE, openingScene } from "../../data/opening";
import { battleTurn, type BattleAction } from "../combat/battle";
import { afterBattle, allyOf } from "../world/companion-ops";
import { rollElitePrize } from "../explore/dungeon";
import { sceneDone } from "../flow";
import { rollDrops } from "../character/items";
import { wovenOf } from "../character/letters";
import { chiefDone, retreatFromBattle } from "./dungeon";
import { enterScene } from "./story";
import { onKill } from "../world/quests";
import { checkDeath, markBeat, practice, tier, type Run } from "../run";
import { sceneTurn } from "../combat/scene";
import { sceneCtx } from "../combat/scene-odds";
import { isNight } from "../explore/time";
import type { SkillId } from "../character/skills";

export interface BattleActions {
  /** 전투 행동을 한다. "item" 이면 index 번 짐, "spell" 이면 index 번 룬, "word" 면 index 번 엮은 능력. 전투 중이 아니면 아무 일도 없다. */
  act(action: BattleAction, index?: number): void;
}

export function battleActions(run: Run): BattleActions {
  const { state, p, rng } = run;
  return {
    act(action, index = 0) {
      if (state.dead || !state.battle) return;
      const ally = state.opening ? undefined : allyOf(state);
      // 옛 글자 (03 G9): index 번째 엮은 능력. 오프닝에서는 아직 글자가 없다
      // 일반 싸움은 장면으로 (05 S1). 옛 글자는 턴제 전용이다
      const scene = state.battle.scene !== undefined;
      const word = action === "word" && !scene ? wovenOf(state.flags)[index] : undefined;
      if (action === "word" && !word) return;
      const { lines, outcome, train: trained } = scene
        ? sceneTurn(state.battle, p, action, rng, index, ally, isNight(state), sceneCtx(state))
        : battleTurn(state.battle, p, action, rng, index, ally, word, isNight(state));
      state.story = lines;
      for (const [skill, n] of Object.entries(trained) as [SkillId, number][]) practice(run, skill, n);
      if (state.opening) {
        // 오프닝 싸움: 지면 동행이 끌어내고, 끝나면(이기든 달아나든) 다음 장면으로
        const next = openingScene(state.opening.scene).battle!.next;
        if (p.hp <= 0) {
          p.hp = Math.max(1, Math.ceil(p.maxHp * 0.3));
          state.battle = null;
          state.story.push(...OPENING_RESCUE);
          markBeat(run);
          enterScene(run, next, [...state.story]);
        } else if (outcome !== "ongoing") {
          state.battle = null;
          markBeat(run);
          enterScene(run, next, [...state.story]);
        }
        return;
      }
      if (checkDeath(run)) return;
      if (outcome === "won") {
        const loot = rollDrops(rng, state.battle.enemy.id, tier(run));
        p.bag.push(...loot);
        if (loot.length) state.story.push(BAG_TEXT.loot(loot.map((id) => itemDef(id).name)));
        const region = state.dungeon ? state.dungeon.region : state.here;
        if (!state.battle.chief) state.story.push(...onKill(state, state.battle.enemy.id, region));
        if (state.battle.elite) {
          // 정예 적의 좋은 전리품: 한 등급 위 장비나 귀한 물건 (05 S4)
          state.tally.elites = (state.tally.elites ?? 0) + 1;
          const prize = rollElitePrize(rng, tier(run));
          p.bag.push(prize);
          state.story.push(BAG_TEXT.loot([itemDef(prize).name]));
        }
      }
      if (outcome !== "ongoing") {
        const battle = state.battle;
        state.story.push(...afterBattle(state, outcome === "won" || outcome === "fled"));
        state.battle = null;
        if (state.dungeon && outcome === "fled") retreatFromBattle(run, battle);
        else if (battle.chief) chiefDone(run);
        else sceneDone(run);
      }
    },
  };
}
