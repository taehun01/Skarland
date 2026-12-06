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
import { canChoose, resolveOption } from "../world/events";
import { mark, meets } from "../world/flags";
import { leaveToRoad, sceneDone } from "../flow";
import { learnLetters } from "../character/letters";
import type { SkillId } from "../character/skills";
import { checkDeath, noteClue, practice, type Run } from "../run";
import { clearStory, emitReturn, pushLine, pushLines, toFrameCue, type FrameCue } from "../timeline";
import type { EventDef } from "../../data/events/types";

export interface EventActions {
  /** 이벤트에서 index 번 고를 거리를 고른다. 조건이 안 되면 아무 일도 없다. */
  answer(index: number): void;
}

/** 이벤트를 연다: 처음 문장(표식에 맞는 덧붙임 포함)을 줄별로 기록하고, 만나기만 해도 남는 표식을 남긴다 */
export function openEvent(run: Run, ev: EventDef, append = false) {
  const { state } = run;
  const clues = activeClues(state.flags);
  if (!append) clearStory(run);
  state.seenEvents[ev.id] = state.step;
  state.event = { id: ev.id };

  let activeCue: FrameCue | undefined;
  for (let i = 0; i < ev.intro.length; i++) {
    const nextCue = toFrameCue(ev.cues?.[i]);
    if (nextCue) activeCue = { ...activeCue, ...nextCue };
    pushLine(run, ev.intro[i], activeCue);
  }
  for (const x of ev.extra ?? []) {
    if (meets(x, state.flags)) pushLines(run, x.text, activeCue);
  }
  const say = irsaSays(state, ev);
  if (say) {
    const irsaCue = toFrameCue(ev.irsaCue);
    pushLine(run, say, irsaCue ? { ...activeCue, ...irsaCue } : activeCue);
  }
  if (ev.marks) {
    const fresh = ev.marks.filter((f) => !state.flags.includes(f));
    mark(state.flags, ...ev.marks);
    // 숨은 장소를 찾았다 (03 G5): 지도에 적는다
    for (const f of fresh) if (f.startsWith("found:")) pushLine(run, PLACE_TEXT.found(placeById(f.slice(6)).name), activeCue);
  }
  noteClue(run, clues, activeCue);
}

export function eventActions(run: Run): EventActions {
  const { state, p, rng, hooks } = run;
  return {
    answer(index) {
      if (state.dead || !state.event) return;
      const ev = eventById(state.event.id);
      const opt = ev.options[index];
      if (!opt || !canChoose(opt, p) || !meets(opt.when, state.flags)) return;
      const clues = activeClues(state.flags);
      clearStory(run);
      // 4-A: 결과 자막·기술 상승·이르사/형제단 반응까지 이전 이벤트 장면을 유지한다
      const result = resolveOption(ev, index, p, rng, state.flags, (line, cue) => pushLine(run, line, cue));
      if (!result) return;
      const cue = result.lastCue;
      for (const [skill, n] of Object.entries(result.train) as [SkillId, number][]) practice(run, skill, n, cue);
      // 이르사가 본다 (03 G7): 권한 것을 따랐나, 약한 자·약속에 걸린 선택인가, 모닥불 장면의 마음
      // 깎이는 선택이면 그쪽 반응만 (따르지 않은 것까지 겹쳐 반응하지 않게)
      const deed = ev.options[index].deed;
      if (deed) pushLines(run, onDeed(state, deed, rng), cue);
      // 형제단이 본다 (03 G6), 형제단 자리 (회관 장면의 결과)
      const barrow = ev.options[index].barrow;
      if (barrow) pushLines(run, onBarrow(state, barrow), cue);
      if (result.effect.rank) pushLines(run, setRank(state, result.effect.rank), cue);
      if (result.effect.rejoin) pushLines(run, rejoin(state), cue);
      if (result.effect.irsaRejoin) pushLines(run, rejoinIrsa(state), cue);
      if (result.effect.letter) pushLines(run, learnLetters(state.flags, [result.effect.letter]), cue);
      if (ev.irsa && deed !== "cruel") pushLines(run, ev.irsa.pick === index ? onFollow(state, rng) : onIgnore(state, rng), cue);
      if (result.trust) pushLines(run, onSceneTrust(state, result.trust), cue);
      syncCompanion(state);
      noteClue(run, clues, cue);
      if (checkDeath(run, cue)) return;

      // 결과 자막을 모두 기록한 뒤에 이벤트 상태를 닫고 다음 장면으로 전환한다
      state.event = null;
      if (result.effect.enter && state.travel && !state.dungeon) {
        // 숨은 장소의 샛길로 바로 들어간다 (03 G5)
        state.dungeon = newPlace(result.effect.enter, state.flags, rng);
        pushLines(run, placeById(result.effect.enter).enter);
        return;
      }
      if (state.dungeon?.ending) {
        // 고정 장소의 끝 장면이 끝났다: 밖으로 나온다 (나오는 모습은 끝 장면 글에 있다)
        leaveToRoad(run, true);
        return;
      }
      if (!result.battle && state.travel === null && state.dungeon === null) {
        // 마을·회관 장면이 끝났다: 저장하고 복귀 전환 프레임 1줄을 붙인다
        hooks.onSave?.(state);
        emitReturn(run);
        return;
      }
      if (result.battle) {
        // 이벤트 끝에 벌어지는 싸움은 이미 마주친 상태라 몰래 지나가거나 기습할 수 없다
        state.battle = result.enemy ? startBattleWith(result.enemy, p.level) : startBattle(rng, state.here, p.level);
        delete state.battle.opening;
        pushLine(run, BATTLE_TEXT.start(state.battle.enemy.name));
      } else {
        sceneDone(run, true);
      }
    },
  };
}
