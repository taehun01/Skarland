// 이벤트 장면 진행: 열기(처음 문장·표식)와 고르기(결과·이르사·형제단 반응·뒤이은 싸움). 이벤트 글은 data/events/.

import { BATTLE_TEXT } from "../../content/combat";
import { PLACE_TEXT } from "../../content/explore";
import { eventById } from "../../data/events/registry";
import { placeById } from "../../data/places";
import { onBarrow, rejoin, setRank } from "../world/brotherhood";
import { activeClues } from "../world/clues";
import { irsaSays, onDeed, onFollow, onIgnore, onSceneTrust, syncCompanion } from "../world/companion";
import { rejoinIrsa } from "../world/companion-ops";
import { newPlace } from "../explore/dungeon";
import { startBattle, startBattleWith } from "../combat/enemy";
import { introOf, resolveOption } from "../world/events";
import { mark } from "../world/flags";
import { leaveToRoad, sceneDone } from "../flow";
import { learnLetters } from "../character/letters";
import type { SkillId } from "../character/skills";
import { checkDeath, noteClue, practice, type Run } from "../run";
import type { EventDef } from "../../data/events/types";

export interface EventActions {
  /** 이벤트에서 index 번 고를 거리를 고른다. 조건이 안 되면 아무 일도 없다. */
  answer(index: number): void;
}

/** 이벤트를 연다: 처음 문장(표식에 맞는 덧붙임 포함)을 보이고, 만나기만 해도 남는 표식을 남긴다 */
export function openEvent(run: Run, ev: EventDef, prefix: string[] = []) {
  const { state } = run;
  const clues = activeClues(state.flags);
  state.seenEvents[ev.id] = state.step;
  state.event = { id: ev.id };
  state.story = [...prefix, ...introOf(ev, state.flags)];
  const say = irsaSays(state, ev);
  if (say) state.story.push(say);
  if (ev.marks) {
    const fresh = ev.marks.filter((f) => !state.flags.includes(f));
    mark(state.flags, ...ev.marks);
    // 숨은 장소를 찾았다 (03 G5): 지도에 적는다
    for (const f of fresh) if (f.startsWith("found:")) state.story.push(PLACE_TEXT.found(placeById(f.slice(6)).name));
  }
  noteClue(run, clues);
}

export function eventActions(run: Run): EventActions {
  const { state, p, rng, hooks } = run;
  return {
    answer(index) {
      if (state.dead || !state.event) return;
      const clues = activeClues(state.flags);
      const ev = eventById(state.event.id);
      const result = resolveOption(ev, index, p, rng, state.flags);
      if (!result) return;
      state.event = null;
      state.story = result.lines;
      for (const [skill, n] of Object.entries(result.train) as [SkillId, number][]) practice(run, skill, n);
      // 이르사가 본다 (03 G7): 권한 것을 따랐나, 약한 자·약속에 걸린 선택인가, 모닥불 장면의 마음
      // 깎이는 선택이면 그쪽 반응만 (따르지 않은 것까지 겹쳐 반응하지 않게)
      const deed = ev.options[index].deed;
      if (deed) state.story.push(...onDeed(state, deed, rng));
      // 형제단이 본다 (03 G6), 형제단 자리 (회관 장면의 결과)
      const barrow = ev.options[index].barrow;
      if (barrow) state.story.push(...onBarrow(state, barrow));
      if (result.effect.rank) state.story.push(...setRank(state, result.effect.rank));
      if (result.effect.rejoin) state.story.push(...rejoin(state));
      if (result.effect.irsaRejoin) state.story.push(...rejoinIrsa(state));
      if (result.effect.letter) state.story.push(...learnLetters(state.flags, [result.effect.letter]));
      if (ev.irsa && deed !== "cruel") state.story.push(...(ev.irsa.pick === index ? onFollow(state, rng) : onIgnore(state, rng)));
      if (result.trust) state.story.push(...onSceneTrust(state, result.trust));
      syncCompanion(state);
      noteClue(run, clues);
      if (checkDeath(run)) return;
      if (result.effect.enter && state.travel && !state.dungeon) {
        // 숨은 장소의 샛길로 바로 들어간다 (03 G5)
        state.dungeon = newPlace(result.effect.enter, state.flags, rng);
        state.story.push(...placeById(result.effect.enter).enter);
        return;
      }
      if (state.dungeon?.ending) {
        // 고정 장소의 끝 장면이 끝났다: 밖으로 나온다 (나오는 모습은 끝 장면 글에 있다)
        leaveToRoad(run);
        return;
      }
      if (!result.battle && state.travel === null && state.dungeon === null) {
        // 마을 장면이 끝났다: 고른 것이 사라지지 않게 저장한다 (저장은 마을에서만 한다)
        hooks.onSave?.(state);
        return;
      }
      if (result.battle) {
        // 이벤트 끝에 벌어지는 싸움은 이미 마주친 상태라 몰래 지나가거나 기습할 수 없다
        state.battle = result.enemy ? startBattleWith(result.enemy, p.level) : startBattle(rng, state.here, p.level);
        delete state.battle.opening;
        state.story.push(BATTLE_TEXT.start(state.battle.enemy.name));
      } else {
        sceneDone(run);
      }
    },
  };
}
