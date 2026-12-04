// 배로우워든 브라더후드 (03 G6). 데이터는 data/events/brotherhood.ts, 장소는 data/places.ts.
// - 시험을 마치고 회관에서 자리를 받으면 든다 (state.brotherhood 가 생긴다).
// - 자리: 1 게이트워든(회관 숙소 공짜) · 2 케른워든(브라더후드 무기고 할인) · 3 배로우워든(이름 있는 물건, 장면이 준다).
// - 숨은 자리 점수: 배로우를 털거나 거인 뼈를 떼어 가는 선택(barrow: "rob")에 깎이고, 무덤을 지키는 선택(keep)에 조금 오른다.
//   바닥에 닿으면 쫓겨나 자리의 좋은 점을 잃는다. 쫓겨난 뒤 지키는 일을 쌓으면 회관에서 다시 받아 준다.
// - 들기 전의 선택은 자리 점수를 바꾸지 않는다 (시험 중에 털면 표식이 남아 처음 점수가 낮다).
// - 자리 의뢰의 조건 (03 G10): 다음 자리 의뢰는 레벨과 든 뒤 무덤을 지킨 일 수가 차야 받는다. 모자라면 아슬라크가 기다리라고 한다.
//   — 시뮬레이션에서 봇이 무작위로 골라도 거의 다 배로우워든이 되어서.

import { BROTHER_NEED_TEXT, BROTHER_TEXT } from "../../content/world";
import { hallScenes } from "../../data/events/registry";
import type { BarrowDeed, EventDef } from "../../data/events/types";
import { mark } from "./flags";
import { withMe } from "./companion";
import type { GameState } from "../state";

/**
 * 배로우워든 브라더후드 (03 G6, core/brotherhood.ts). 시험을 마치고 들어가면 생긴다.
 * standing 은 숨은 자리 점수: 배로우를 털면 깎이고 무덤을 지키면 오른다. 바닥에 닿으면 쫓겨난다(out).
 */
export interface Brotherhood {
  /** 1 게이트워든 · 2 케른워든 · 3 배로우워든 */
  rank: number;
  standing: number;
  out: boolean;
  /** 쫓겨난 뒤 쌓은 좋은 일 (다시 받아 줄지) */
  amends: number;
  /** 든 뒤 무덤을 지킨 일 수 (다음 자리 의뢰의 조건, 03 G10) */
  kept: number;
}

/** [임시값] 자리 점수: 처음, 시험 중에 털었으면 처음, 한도, 털면, 지키면. 쫓겨난 뒤 다시 받아 주는 좋은 일 수와 그때 점수 */
export const STANDING = { start: 3, robbedStart: 2, max: 5, rob: -1, keep: 1, back: 3, backAt: 2 };
/** [임시값] 브라더후드 무기고 할인, 진열할 장비 수 */
export const ARMORY = { discount: 0.25, gear: 4 };

/** [임시값] 자리 의뢰를 받는 조건: 둘째 의뢰(케른워든으로 가는 길)·셋째 의뢰(배로우워든으로 가는 길) */
export const RANK_NEEDS: Readonly<Record<2 | 3, { level: number; kept: number }>> = { 2: { level: 6, kept: 2 }, 3: { level: 9, kept: 4 } };

export const RANK_FREE_REST = 1;
export const RANK_ARMORY = 2;

/** 자리 이름 (0 은 아직 안 듦) */
const RANK_NAMES = ["", "게이트워든", "케른워든", "배로우워든"] as const;

/** 자리의 좋은 점을 쓸 수 있나 */
export function canUse(s: GameState, rank: number): boolean {
  const b = s.brotherhood;
  return !!b && !b.out && b.rank >= rank;
}

/** 자리를 올린다. 아직 안 들었으면 들인다 */
export function setRank(s: GameState, rank: number): string[] {
  if (!s.brotherhood) {
    const start = s.flags.includes("brother:trial_robbed") ? STANDING.robbedStart : STANDING.start;
    s.brotherhood = { rank: 0, standing: start, out: false, amends: 0, kept: 0 };
  }
  const b = s.brotherhood;
  b.rank = Math.max(b.rank, rank);
  for (let r = 1; r <= b.rank; r++) mark(s.flags, `brother:rank${r}`);
  mark(s.flags, "brother:joined");
  return [BROTHER_TEXT.ranked(RANK_NAMES[b.rank])];
}

/** 쫓겨났던 형제단에 다시 든다 */
export function rejoin(s: GameState): string[] {
  const b = s.brotherhood;
  if (!b || !b.out) return [];
  b.out = false;
  b.standing = STANDING.backAt;
  b.amends = 0;
  mark(s.flags, "brother:rejoined");
  return [BROTHER_TEXT.back(RANK_NAMES[b.rank])];
}

/** 형제단이 보는 선택을 했다. 든 뒤에만 자리 점수가 바뀐다 */
export function onBarrow(s: GameState, deed: BarrowDeed): string[] {
  const b = s.brotherhood;
  if (!b) return [];
  if (b.out) {
    if (deed === "keep") b.amends++;
    return [];
  }
  if (deed === "keep") {
    b.standing = Math.min(STANDING.max, b.standing + STANDING.keep);
    b.kept++;
    return [];
  }
  b.standing += STANDING.rob;
  if (b.standing <= 0) {
    b.out = true;
    b.standing = 0;
    b.amends = 0;
    mark(s.flags, "brother:expelled");
    return [BROTHER_TEXT.expelled];
  }
  return [b.standing === 1 ? BROTHER_TEXT.lastWarn : BROTHER_TEXT.warn];
}

/** 다음 자리 의뢰(rank 단으로 가는 의뢰)를 받을 만한가 */
function rankReady(s: GameState, rank: 2 | 3): boolean {
  const need = RANK_NEEDS[rank];
  return !!s.brotherhood && s.player.level >= need.level && s.brotherhood.kept >= need.kept;
}

/** 자리 의뢰 장면과 그 조건이 모자랄 때의 장면 */
const OFFERS: readonly { rank: 2 | 3; offer: string; wait: string }[] = [
  { rank: 2, offer: "bro_t2_offer", wait: "bro_t2_wait" },
  { rank: 3, offer: "bro_t3_offer", wait: "bro_t3_wait" },
];

/** 회관 안에서 지금 찾아갈 수 있는 장면. 쫓겨난 동안은 돌아오는 장면만, 좋은 일이 쌓였을 때만 */
export function hallEvents(s: GameState): EventDef[] {
  const b = s.brotherhood;
  const all = hallScenes(s.flags);
  if (b?.out) return b.amends >= STANDING.back ? all.filter((e) => e.id === "bro_return") : [];
  return all.filter((e) => {
    if (e.id === "bro_return") return false;
    if (e.id === "bro_irsa_lore") return withMe(s) !== null;
    const o = OFFERS.find((x) => x.offer === e.id || x.wait === e.id);
    return !o || (e.id === o.offer) === rankReady(s, o.rank);
  });
}

/** 일지 세력 칸에 붙는 다음 자리 의뢰의 조건. 받을 의뢰가 없거나 이미 받을 만하면 null */
export function nextRankNeed(s: GameState): string | null {
  const b = s.brotherhood;
  if (!b || b.out) return null;
  const o = OFFERS.find((x) => b.rank === x.rank - 1 && !s.flags.includes(`brother:t${x.rank}`));
  if (!o || rankReady(s, o.rank)) return null;
  const need = RANK_NEEDS[o.rank];
  return BROTHER_NEED_TEXT.next(b.kept, need.kept, need.level);
}

/** 회관에 들어설 때의 한 줄 */
export function hallIntro(s: GameState): string {
  const b = s.brotherhood;
  const base = b?.out
    ? b.amends >= STANDING.back
      ? BROTHER_TEXT.hallOutOpen
      : BROTHER_TEXT.hallOut
    : b
      ? BROTHER_TEXT.hallMember(RANK_NAMES[b.rank])
      : s.flags.includes("brother:trial_done")
        ? BROTHER_TEXT.hallTrialDone
        : s.flags.includes("brother:trial")
          ? BROTHER_TEXT.hallTrial
          : BROTHER_TEXT.hallFirst;
  if (withMe(s) && !s.flags.includes("brother:irsa_seen") && !b?.out) {
    return `${base} 화로 옆 거인 뼈 조각이 낮게 울리자 이르사의 손목에 청록빛이 스치고, 아슬라크의 시선이 그쪽으로 날카롭게 꽂힌다.`;
  }
  return base;
}

/** 일지의 세력 칸 한 줄. 아직 아무 인연도 없으면 null */
export function factionLine(s: GameState): string | null {
  const b = s.brotherhood;
  if (!b) {
    if (s.flags.includes("brother:trial_done")) return BROTHER_TEXT.lineTrialDone;
    if (s.flags.includes("brother:trial")) return BROTHER_TEXT.lineTrial;
    return null;
  }
  if (b.out) return BROTHER_TEXT.lineOut(RANK_NAMES[b.rank]);
  return BROTHER_TEXT.line(RANK_NAMES[b.rank], standingWord(b));
}

/** 형제단이 나를 보는 눈 (숫자 대신 말로) */
function standingWord(b: Brotherhood): string {
  return b.standing >= 4 ? BROTHER_TEXT.eyeGood : b.standing >= 2 ? BROTHER_TEXT.eyeFair : BROTHER_TEXT.eyeBad;
}
