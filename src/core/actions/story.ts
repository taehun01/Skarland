// 고정 장면 진행: 오프닝(F7, data/opening.ts)과 메인 이야기 장면 틀(03 G8, data/main.ts), 그 고르기 행동.

import { SAGA_ENTRIES, sagaScene } from "../../data/main";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { openingScene } from "../../data/opening";
import { onBarrow } from "../world/brotherhood";
import { activeClues } from "../world/clues";
import { onDeed, onFollow, onIgnore, stageOf, syncCompanion, withMe } from "../world/companion";
import { makeEnemy } from "../combat/enemy";
import { mark, meets } from "../world/flags";
import { arrive, leaveToRoad } from "../flow";
import { learnLetters } from "../character/letters";
import { castRune, RUNE_PRACTICE } from "../character/magic";
import { grantStartKit, newPlayer } from "../character/player";
import { logPast } from "../world/quests";
import { inTown, noteClue, practice, type Run } from "../run";
import { clearStory, emitReturn, pushLine, pushLines, toFrameCue, type FrameCue } from "../timeline";
import { START_REGION } from "../../data/regions";

export interface StoryActions {
  /** 오프닝 장면의 index 번 고를 거리를 고른다. 싸움 중이거나 오프닝이 아니면 아무 일도 없다. */
  openingChoose(index: number): void;
  /** 개발용 바로 시작: 오프닝을 건너뛰고 서리항에 닿는다. 종족을 아직 안 골랐으면 북방인. */
  skipOpening(): void;
  /** 메인 이야기 장면의 index 번(원래 번호) 고를 거리를 고른다. 표식이 안 맞아 안 보이는 것은 고를 수 없다. */
  sagaChoose(index: number): void;
  /** 마을에서 장면을 찾아간다 (data/main.ts SAGA_ENTRIES). 지금 표식으로 갈 수 없으면 아무 일도 없다. */
  beginSaga(entryId: string): void;
}

/** 오프닝 장면에 들어선다. append 가 true 면 이전 장면 결과 줄 뒤에 이어서 기록한다. "end" 면 프로스트비크에 닿는다 */
export function enterScene(run: Run, id: string, append = false) {
  const { state, p } = run;
  if (!append) clearStory(run);
  if (id === "end") {
    state.opening = null;
    state.clock = 0;
    arrive(run, START_REGION, true);
    return;
  }
  const sc = openingScene(id);
  state.opening = { scene: id };

  const startBattle = () => {
    if (!sc.battle) return;
    state.battle = { enemy: makeEnemy(sc.battle.enemy, p.level) };
    if (sc.battle.sneak) state.battle.opening = true;
    if (sc.battle.chief) state.battle.chief = true;
  };

  let activeCue: FrameCue | undefined;
  let breathDone = false;
  let hurtDone = false;
  let battleDone = false;
  const hasBattleCue = Object.values(sc.cues ?? {}).some((c) => c.apply === "battle");
  const hasHurtCue = Object.values(sc.cues ?? {}).some((c) => c.apply === "hurt");
  const hasBreathCue = Object.values(sc.cues ?? {}).some((c) => c.apply === "breath");

  // 별도 시점 지정이 없는 장면은 기존과 같이 진입 시 적용한다
  if (sc.breath && !hasBreathCue) {
    p.st = p.maxSt;
    breathDone = true;
  }
  if (sc.battle && !hasBattleCue) {
    startBattle();
    battleDone = true;
  }

  for (let i = 0; i < sc.lines.length; i++) {
    const scCue = sc.cues?.[i];
    if (scCue) {
      const nextCue = toFrameCue(scCue);
      if (nextCue) activeCue = { ...activeCue, ...nextCue };
      if (scCue.apply === "breath" && sc.breath && !breathDone) {
        p.st = p.maxSt;
        breathDone = true;
      }
      if (scCue.apply === "hurt" && sc.hurt && !hurtDone) {
        const loss = Math.min(sc.hurt, p.hp - 1);
        p.hp -= loss;
        hurtDone = true;
      }
      if (scCue.apply === "battle" && sc.battle && !battleDone) {
        startBattle();
        battleDone = true;
      }
    }
    pushLine(run, sc.lines[i], activeCue);
  }

  if (sc.hurt && !hurtDone && !hasHurtCue) {
    const loss = Math.min(sc.hurt, p.hp - 1);
    p.hp -= loss;
    pushLine(run, `<span class="dim">[체력 -${loss}]</span>`, activeCue);
  }
}

/**
 * 메인 이야기 고정 장면에 들어선다 (03 G8). "end" 면 틀이 닫힌다.
 * append 가 true 면 앞 장면 결과 줄 뒤에 이어서 기록한다.
 */
export function enterSaga(run: Run, id: string, append = false, before = activeClues(run.state.flags)) {
  const { state } = run;
  if (!append) clearStory(run);
  if (id === "end") return endSaga(run, before);
  const sc = sagaScene(id);
  state.saga = { scene: id };

  let activeCue: FrameCue | undefined;
  let lettersDone = false;

  for (let i = 0; i < sc.lines.length; i++) {
    const scCue = sc.cues?.[i];
    if (scCue) {
      const nextCue = toFrameCue(scCue);
      if (nextCue) activeCue = { ...activeCue, ...nextCue };
      if (scCue.apply === "letters" && sc.letters && !lettersDone) {
        lettersDone = true;
        pushLine(run, sc.lines[i], activeCue);
        pushLines(run, learnLetters(state.flags, sc.letters), activeCue);
        continue;
      }
    }
    pushLine(run, sc.lines[i], activeCue);
  }
  for (const x of sc.extra ?? []) if (meets(x, state.flags)) pushLines(run, x.text, activeCue);
  const c = withMe(state);
  if (c && sc.irsa) {
    const irsaCue = toFrameCue(sc.irsaCue);
    if (irsaCue) activeCue = { ...activeCue, ...irsaCue };
    const line = stageOf(c, state.flags) >= 2 ? sc.irsa.near : sc.irsa.say;
    pushLine(run, line.includes("이르사") ? line : `${IRSA_TEXT.speaks} ${line}`, activeCue);
  }
  if (sc.marks) mark(state.flags, ...sc.marks);
  if (sc.letters && !lettersDone) pushLines(run, learnLetters(state.flags, sc.letters), activeCue);
  noteClue(run, before, activeCue);
}

/** 고정 장면 틀이 닫혔다. 고분 끝 장면이면 밖으로 나오고, 마을이면 저장 후 복귀 전환 프레임을 붙인다 */
function endSaga(run: Run, before: string[]) {
  const { state, hooks } = run;
  state.saga = null;
  noteClue(run, before);
  if (state.dungeon?.ending) {
    leaveToRoad(run, true);
    return;
  }
  if (state.travel === null && state.dungeon === null) {
    hooks.onSave?.(state);
    emitReturn(run);
  }
}

export function storyActions(run: Run): StoryActions {
  const { state, p, rng } = run;
  return {
    openingChoose(index) {
      if (state.dead || !state.opening || state.battle) return;
      const opt = openingScene(state.opening.scene).options[index];
      if (!opt) return;
      clearStory(run);
      if (opt.mark) mark(state.flags, ...opt.mark);
      if (opt.race) Object.assign(p, newPlayer(opt.race, true));
      if (opt.lootKit) grantStartKit(p);
      // 4-A: 선택 결과(say·치유 룬) 동안은 이전 장면을 유지한다
      if (opt.say) pushLines(run, opt.say);
      if (opt.castHeal) {
        const cast = castRune(p, "heal", null);
        pushLines(run, cast.lines);
        if (cast.skill) practice(run, cast.skill, RUNE_PRACTICE);
      }
      enterScene(run, opt.next, state.story.length > 0);
    },

    skipOpening() {
      if (!state.opening) return;
      grantStartKit(p);
      state.battle = null;
      enterScene(run, "end");
    },

    sagaChoose(index) {
      if (state.dead || !state.saga) return;
      const sc = sagaScene(state.saga.scene);
      const opt = sc.options[index];
      if (!opt || !meets(opt.when, state.flags)) return;
      const before = activeClues(state.flags);
      clearStory(run);
      // 4-A: 선택 결과(say·이르사 반응·골드·평판) 동안은 현재 이야기 장면을 유지한다
      if (opt.say) pushLines(run, opt.say);
      if (opt.irsa && withMe(state)) pushLine(run, opt.irsa);
      if (opt.mark) mark(state.flags, ...opt.mark);
      if (opt.gold) {
        p.gold += opt.gold;
        pushLine(run, `<span class="dim">[골드 +${opt.gold}]</span>`);
      }
      if (opt.log) logPast(state, opt.log);
      if (opt.deed) pushLines(run, onDeed(state, opt.deed, rng));
      if (opt.barrow) pushLines(run, onBarrow(state, opt.barrow));
      if (sc.irsa?.pick !== undefined && opt.deed !== "cruel") {
        const react = sc.irsa.pick === index ? onFollow(state, rng) : onIgnore(state, rng);
        if (!(opt.irsa && withMe(state))) pushLines(run, react);
      }
      syncCompanion(state);
      enterSaga(run, opt.next, state.story.length > 0, before);
    },

    beginSaga(entryId) {
      if (!inTown(run)) return;
      const entry = SAGA_ENTRIES.find((e) => e.id === entryId && e.town === state.at && meets(e, state.flags));
      if (entry) enterSaga(run, entry.start);
    },
  };
}
