// 직전 프레임 스냅샷과 현재 프레임 스냅샷을 비교해 연출(피격·회복·적 타격·레벨업·옛 글자·기술 상승·탭 알림)을 계산한다.
// 문자열 정규식 추측 없이 스냅샷 차분과 명시적 FrameCue.fx 신호만으로 해당 자막 줄의 이펙트를 발동한다.

import { knownLetters } from "../core/character/letters";
import { pendingLevels } from "../core/character/skills";
import { activeClues } from "../core/world/clues";
import type { StoryFrame } from "../shared/cues";
import type { GameState } from "../shared/state";

export interface StateSnapshot {
  seed: number;
  hp: number;
  maxHp: number;
  gold: number;
  level: number;
  pending: number;
  rises: number;
  enemyId: string | null;
  enemyHp: number | null;
  battleWord: boolean;
  lettersCount: number;
  cluesCount: number;
  journalCount: number;
  readyQuestsCount: number;
  hasCompanion: boolean;
}

export interface FxEvent {
  /** 플레이어 체력 변동 (음수=피격, 양수=회복) */
  hpDelta: number;
  /** 적에게 입힌 피해 (양수=타격) */
  enemyDmg: number;
  /** 레벨업 발생 또는 레벨업 대기 증가 */
  levelUp: boolean;
  /** 옛 글자 발동 또는 새 글자 습득 */
  wordBurst: boolean;
  /** 기술 상승 */
  skillUp: boolean;
  /** 기술·힘 탭에 새 변화 발생 */
  powersChanged: boolean;
  /** 일지 탭에 새 변화 발생 */
  journalChanged: boolean;
  /** 이야기 문장이 갱신됨 */
  storyChanged: boolean;
  /** 연출 재생 키 (매 갱신마다 증가해 CSS 애니메이션 재트리거) */
  seq: number;
}

export const EMPTY_FX: FxEvent = {
  hpDelta: 0,
  enemyDmg: 0,
  levelUp: false,
  wordBurst: false,
  skillUp: false,
  powersChanged: false,
  journalChanged: false,
  storyChanged: false,
  seq: 0,
};

function readyQuests(s: GameState): number {
  return s.quests.filter((q) => {
    if (q.kind === "hunt") return q.progress >= (q.count ?? 1);
    if (q.kind === "clear") return q.progress >= 1;
    return false;
  }).length;
}

export function takeSnapshot(s: GameState): StateSnapshot {
  return {
    seed: s.seed,
    hp: s.player.hp,
    maxHp: s.player.maxHp,
    gold: s.player.gold,
    level: s.player.level,
    pending: pendingLevels(s.player),
    rises: s.player.rises,
    enemyId: s.battle?.enemy.id ?? null,
    enemyHp: s.battle?.enemy.hp ?? null,
    battleWord: s.battle?.word === true,
    lettersCount: knownLetters(s.flags).length,
    cluesCount: activeClues(s.flags).length,
    journalCount: s.journal.length,
    readyQuestsCount: readyQuests(s),
    hasCompanion: s.companion !== null,
  };
}

/**
 * 직전 표시 프레임 스냅샷(prev)과 현재 프레임(frame)을 비교해 이번 자막 1줄의 연출을 계산한다.
 * - 문자열 정규식 추측을 쓰지 않고, 스냅샷 수치 변화와 frame.cue?.fx 만으로 판정한다.
 */
export function diffFrameFx(prev: StateSnapshot | null, frame: StoryFrame, seq: number): FxEvent {
  const next = frame.view;
  const fxCue = frame.cue?.fx;

  if (!prev || prev.seed !== next.seed) {
    return {
      ...EMPTY_FX,
      hpDelta: fxCue?.hpDelta ?? 0,
      enemyDmg: fxCue?.enemyDmg ?? 0,
      levelUp: Boolean(fxCue?.levelUp),
      wordBurst: Boolean(fxCue?.wordBurst),
      skillUp: Boolean(fxCue?.skillUp),
      storyChanged: true,
      seq,
    };
  }

  const hpDelta = fxCue?.hpDelta ?? next.player.hp - prev.hp;

  let enemyDmg = fxCue?.enemyDmg ?? 0;
  if (fxCue?.enemyDmg === undefined && prev.enemyId !== null && prev.enemyHp !== null) {
    if (next.battle && next.battle.enemy.id === prev.enemyId) {
      enemyDmg = Math.max(0, prev.enemyHp - next.battle.enemy.hp);
    }
  }

  const nextPending = pendingLevels(next.player);
  const levelUp = fxCue?.levelUp ?? (next.player.level > prev.level || nextPending > prev.pending);
  const nextLetters = knownLetters(next.flags).length;
  const wordBurst = fxCue?.wordBurst ?? ((!prev.battleWord && next.battle?.word === true) || nextLetters > prev.lettersCount);
  const skillUp = fxCue?.skillUp ?? next.player.rises > prev.rises;
  const powersChanged =
    skillUp || nextLetters > prev.lettersCount || (!prev.hasCompanion && next.companion !== null);
  const journalChanged =
    activeClues(next.flags).length > prev.cluesCount ||
    next.journal.length > prev.journalCount ||
    readyQuests(next) > prev.readyQuestsCount;

  return {
    hpDelta,
    enemyDmg,
    levelUp,
    wordBurst,
    skillUp,
    powersChanged,
    journalChanged,
    storyChanged: true,
    seq,
  };
}
