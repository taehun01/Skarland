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
import { inTown, noteClue, type Run } from "../run";
import { train } from "../character/skills";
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

/** 오프닝 장면에 들어선다. prefix 는 앞 장면에서 이어지는 글. "end" 면 서리항에 닿는다 */
export function enterScene(run: Run, id: string, prefix: string[] = []) {
  const { state, p } = run;
  if (id === "end") {
    state.opening = null;
    state.clock = 0;
    state.story = [...prefix];
    arrive(run, START_REGION, true);
    return;
  }
  const sc = openingScene(id);
  state.opening = { scene: id };
  state.story = [...prefix, ...sc.lines];
  if (sc.breath) p.st = p.maxSt;
  if (sc.hurt) {
    const loss = Math.min(sc.hurt, p.hp - 1); // 오프닝에서는 쓰러지지 않는다
    p.hp -= loss;
    state.story.push(`체력 -${loss}`);
  }
  if (sc.battle) {
    state.battle = { enemy: makeEnemy(sc.battle.enemy, p.level) };
    if (sc.battle.sneak) state.battle.opening = true;
    if (sc.battle.chief) state.battle.chief = true;
  }
}

/**
 * 메인 이야기 고정 장면에 들어선다 (03 G8). "end" 면 틀이 닫힌다. prefix 는 앞에서 이어지는 글,
 * before 는 장면 틀을 열기 전의 실마리 (새 실마리 알림을 한 번만 붙이려고)
 */
export function enterSaga(run: Run, id: string, prefix: string[] = [], before = activeClues(run.state.flags)) {
  const { state } = run;
  if (id === "end") return endSaga(run, prefix, before);
  const sc = sagaScene(id);
  state.saga = { scene: id };
  state.story = [...prefix, ...sc.lines];
  for (const x of sc.extra ?? []) if (meets(x, state.flags)) state.story.push(...x.text);
  const c = withMe(state);
  if (c && sc.irsa) {
    const line = stageOf(c, state.flags) === 2 ? sc.irsa.near : sc.irsa.say;
    state.story.push(line.includes("이르사") ? line : `${IRSA_TEXT.speaks} ${line}`);
  }
  if (sc.marks) mark(state.flags, ...sc.marks);
  if (sc.letters) state.story.push(...learnLetters(state.flags, sc.letters));
  noteClue(run, before);
}

/** 고정 장면 틀이 닫혔다. 고분 끝 장면이면 밖으로 나오고, 마을이면 저장한다 */
function endSaga(run: Run, prefix: string[], before: string[]) {
  const { state, hooks } = run;
  state.saga = null;
  state.story = [...prefix];
  noteClue(run, before);
  if (state.dungeon?.ending) {
    // 나오는 모습은 마지막 고를 거리의 글에 있다
    leaveToRoad(run);
    return;
  }
  if (state.travel === null && state.dungeon === null) hooks.onSave?.(state);
}

export function storyActions(run: Run): StoryActions {
  const { state, p, rng } = run;
  return {
    openingChoose(index) {
      if (state.dead || !state.opening || state.battle) return;
      const opt = openingScene(state.opening.scene).options[index];
      if (!opt) return;
      const prefix: string[] = [...(opt.say ?? [])];
      if (opt.mark) mark(state.flags, ...opt.mark);
      if (opt.race) Object.assign(p, newPlayer(opt.race, true));
      if (opt.lootKit) grantStartKit(p);
      if (opt.castHeal) {
        const cast = castRune(p, "heal", null);
        prefix.push(...cast.lines);
        if (cast.skill) prefix.push(...train(p, cast.skill, RUNE_PRACTICE));
      }
      enterScene(run, opt.next, prefix);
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
      const lines = [...(opt.say ?? [])];
      if (opt.irsa && withMe(state)) lines.push(opt.irsa);
      if (opt.mark) mark(state.flags, ...opt.mark);
      if (opt.gold) {
        p.gold += opt.gold;
        lines.push(`골드 +${opt.gold}`);
      }
      if (opt.log) logPast(state, opt.log);
      // 이르사와 형제단이 본다 (이벤트와 같은 규칙, play-event.ts answer 참고)
      if (opt.deed) lines.push(...onDeed(state, opt.deed, rng));
      if (opt.barrow) lines.push(...onBarrow(state, opt.barrow));
      if (sc.irsa?.pick !== undefined && opt.deed !== "cruel") {
        const react = sc.irsa.pick === index ? onFollow(state, rng) : onIgnore(state, rng);
        // 고를 거리에 정해진 이르사의 말이 있으면 무작위 반응은 붙이지 않는다 (신뢰는 그대로 오른다)
        if (!(opt.irsa && withMe(state))) lines.push(...react);
      }
      syncCompanion(state);
      enterSaga(run, opt.next, lines, before);
    },

    beginSaga(entryId) {
      if (!inTown(run)) return;
      const entry = SAGA_ENTRIES.find((e) => e.id === entryId && e.town === state.at && meets(e, state.flags));
      if (entry) enterSaga(run, entry.start);
    },
  };
}
