// 전투 공용 수치·피해 계산·동료/턴 결과 계약 (battle·boss-turn·scene·scene-odds 공용).

import { itemDef } from "../../data/items";
import type { SkillId } from "../../shared/ids";
import type { Battle, Enemy, Player } from "../../shared/state";
import type { Rng } from "../infra/rng";

/** [임시값] 도망·강타·기습·맞서기 수치 */
export const FLEE_CHANCE = 0.5;
export const POWER_COST = 4;
export const POWER_MULT = 1.8;
export const FLEE_COST = 3;
export const AMBUSH_COST = 3;
export const AMBUSH_MULT = 2;
export const AMBUSH_FAIL_MULT = 1.5;
export const FIGHT_ST_GAIN = 2;

/** [임시값] 방어 행동 때 받는 피해 비율 (한손 무기 > 빈손 > 양손 무기) */
export const GUARD_RATE = { one: 0.34, two: 0.67, none: 0.5 };

export function guardRate(p: Player): number {
  return p.weapon ? GUARD_RATE[itemDef(p.weapon).hand!] : GUARD_RATE.none;
}

/** 공격력 - 방어력 ±1, 최소 1 */
export function damage(atk: number, def: number, rng: Rng): number {
  return Math.max(1, atk - def + rng.int(-1, 1));
}

/** 곁에서 거드는 동료 인터페이스(core/world/companion-ops.ts가 생성) */
export interface Ally {
  help(b: Battle, p: Player, rng: Rng): string[];
  takeHit(e: Enemy, rng: Rng, onLine?: (line: string) => void): string[] | null;
  sceneBonus(): number;
  siphonSelf(e: Enemy): string[];
  chillHit(e: Enemy, lost: number): { reduced: number; lines: string[] };
}

type TurnOutcome = "ongoing" | "won" | "fled" | "sneaked";

export interface TurnResult {
  lines: string[];
  outcome: TurnOutcome;
  /** 이 턴에 오른 기술과 연습량 (호출한 쪽이 train 한다) */
  train: Partial<Record<SkillId, number>>;
}
