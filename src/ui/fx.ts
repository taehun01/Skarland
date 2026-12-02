// 직전 GameState 스냅샷과 비교해 연출(피격·회복·적 타격·레벨업·옛 글자·새 문장·탭 알림)을 계산한다.
// 여러 문장이 한 턴에 나올 때는 현재 보고 있는 문장(story[idx])에 맞는 이펙트만 해당 타이밍에 발동한다.
// src/core/ 에는 UI 상태 필드를 두지 않고, src/ui/ 와 src/main.ts 안에서만 처리한다.

import { activeClues } from "../core/world/clues";
import { knownLetters } from "../core/character/letters";
import { pendingLevels } from "../core/character/skills";
import type { GameState } from "../core/state";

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
  storyKey: string;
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

export function storyKeyOf(lines: readonly string[]): string {
  return lines.join("\n");
}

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
    storyKey: storyKeyOf(s.story),
  };
}

export function diffFx(prev: StateSnapshot | null, next: GameState, seq: number): FxEvent {
  const nextKey = storyKeyOf(next.story);
  if (!prev || prev.seed !== next.seed) {
    return { ...EMPTY_FX, storyChanged: true, seq };
  }

  const hpDelta = next.player.hp - prev.hp;

  let enemyDmg = 0;
  if (prev.enemyId !== null && prev.enemyHp !== null) {
    if (next.battle && next.battle.enemy.id === prev.enemyId) {
      enemyDmg = Math.max(0, prev.enemyHp - next.battle.enemy.hp);
    } else if (!next.battle && !next.dead && prev.enemyHp > 0) {
      const won = next.player.gold > prev.gold || next.story.some((l) => l.includes("쓰러") || l.includes("무너"));
      if (won) enemyDmg = prev.enemyHp;
    }
  }

  const nextPending = pendingLevels(next.player);
  const levelUp = next.player.level > prev.level || nextPending > prev.pending;
  const nextLetters = knownLetters(next.flags).length;
  const wordBurst = (!prev.battleWord && next.battle?.word === true) || nextLetters > prev.lettersCount;
  const skillUp = next.player.rises > prev.rises;
  const powersChanged =
    skillUp || nextLetters > prev.lettersCount || (!prev.hasCompanion && next.companion !== null);
  const journalChanged =
    activeClues(next.flags).length > prev.cluesCount ||
    next.journal.length > prev.journalCount ||
    readyQuests(next) > prev.readyQuestsCount;
  const storyChanged = nextKey !== prev.storyKey;

  return { hpDelta, enemyDmg, levelUp, wordBurst, skillUp, powersChanged, journalChanged, storyChanged, seq };
}

/**
 * 한 턴의 전체 변화(turnFx)에서 현재 보고 있는 문장(story[idx])에 해당하는 이펙트만 뽑아낸다.
 * - 플레이어 타격 문장에서는 적 타격 이펙트만
 * - 플레이어 피격 문장에서는 피격 이펙트만
 * - 회복 / 옛 글자 / 레벨업도 해당 문장 타이밍에 맞춰 각각 발동
 */
export function fxForLine(turnFx: FxEvent, story: readonly string[], idx: number, seq: number): FxEvent {
  if (story.length <= 1) {
    return { ...turnFx, storyChanged: true, seq };
  }

  const line = story[idx] ?? "";
  const isHurtLine = (l: string) => /체력\s*-\d+/.test(l) || /(의 공격|베였다|찔렸다|물렸다|피해)/.test(l);
  const isHealLine = (l: string) => /체력\s*\+\d+/.test(l) || /(회복|아문다|돌아온다|풀렸다)/.test(l);
  const isHitLine = (l: string) =>
    !/체력\s*[+-]\d+/.test(l) && (/\(\d+\)/.test(l) || /(베었다|내리쳤다|덮쳤다|불길|서리|끓어|족쇄|던졌다)/.test(l));
  const isWordLine = (l: string) => /(엮는다|옛 글자)/.test(l);
  const isLevelLine = (l: string) => /레벨\s*\d+/.test(l);

  // 1) 적 타격 이펙트
  let enemyDmg = 0;
  if (turnFx.enemyDmg > 0) {
    const hitIdx = story.findIndex(isHitLine);
    const target = hitIdx >= 0 ? hitIdx : 0;
    if (idx === target) {
      const m = line.match(/\((\d+)\)/);
      enemyDmg = m ? Number(m[1]) : turnFx.enemyDmg;
    }
  }

  // 2) 플레이어 피격 / 회복 이펙트 (한 턴에 회복과 피격이 같이 일어난 경우도 각 문장 숫자대로 분리)
  let hpDelta = 0;
  const explicitHurt = line.match(/체력\s*-(\d+)/);
  const explicitHeal = line.match(/체력\s*\+(\d+)/);
  if (explicitHurt) {
    hpDelta = -Number(explicitHurt[1]);
  } else if (explicitHeal) {
    hpDelta = Number(explicitHeal[1]);
  } else if (turnFx.hpDelta < 0) {
    const hurtIdx = story.findIndex(isHurtLine);
    const target = hurtIdx >= 0 ? hurtIdx : story.length - 1;
    if (idx === target) hpDelta = turnFx.hpDelta;
  } else if (turnFx.hpDelta > 0) {
    const healIdx = story.findIndex(isHealLine);
    const target = healIdx >= 0 ? healIdx : 0;
    if (idx === target) hpDelta = turnFx.hpDelta;
  }

  // 3) 옛 글자 / 레벨업 / 기술 상승
  let wordBurst = false;
  if (turnFx.wordBurst) {
    const wIdx = story.findIndex(isWordLine);
    if (idx === (wIdx >= 0 ? wIdx : 0)) wordBurst = true;
  }

  let levelUp = false;
  if (turnFx.levelUp) {
    const lIdx = story.findIndex(isLevelLine);
    if (idx === (lIdx >= 0 ? lIdx : story.length - 1)) levelUp = true;
  }

  const skillUp = turnFx.skillUp && (line.includes("class=\"skill\"") || idx === story.length - 1);

  return {
    hpDelta,
    enemyDmg,
    levelUp,
    wordBurst,
    skillUp,
    powersChanged: turnFx.powersChanged,
    journalChanged: turnFx.journalChanged,
    storyChanged: true,
    seq,
  };
}
