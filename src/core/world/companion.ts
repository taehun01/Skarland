// 동료 이르사의 상태·신뢰·호감 단계·이벤트 반응·모닥불 장면. 전투·여정·마을 상호작용은 companion-ops.ts.

import type { Deed, EventDef } from "../../data/events/types";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { IRSA_FROWN, IRSA_IGNORED, IRSA_LIKED } from "../../data/irsa/reactions";
import { REGIONS, type RegionId } from "../../data/regions";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";

/** 동료 이르사 상태 (with: 동행 / waiting: 마을 대기 / left: 신뢰 바닥으로 떠남) */
export interface Companion {
  mode: "with" | "waiting" | "left";
  town: RegionId;
  hp: number;
  maxHp: number;
  down: boolean;
  pouch: number;
  trust: number;
  warned: number;
  steps: number;
  battles: number;
  amends: number;
}

/** [임시값] 이르사의 몸과 싸움에서 거드는 방식 */
export const IRSA = {
  maxHp: 20,
  def: 1,
  pouch: 1,
  every: 4,
  bind: 2,
  potion: 6,
  potionBelow: 0.5,
  hitChance: 0.1,
  campHeal: 0.2,
};

/** [임시값] 숨은 신뢰 */
export const TRUST = {
  start: 5,
  max: 12,
  follow: 1,
  kind: 1,
  cruel: -2,
  warnAt: 3,
  floor: 0,
  amends: 2,
  rejoin: 4,
};

/** [임시값] 길·던전 이벤트 선택에 반응할 확률 */
export const REACT_CHANCE = 0.3;

/** [임시값] 호감 단계 기준 */
export const STAGE = { stepsPer: 25, battlesPer: 10, at: [0, 18, 34] as const };

/** 장면 선택 표식별 호감 점수 */
export const SCENE_POINTS: Readonly<Record<string, number>> = {
  "chest:book_returned": 2,
  "irsa:fire0_quiet": 1,
  "irsa:fire1_laughed": 1,
  "irsa:fire2_shared": 1,
  "irsa:fire2_debt": 1,
};

const CAMP_SCENES = ["irsa_fire_0", "irsa_fire_1", "irsa_fire_2"] as const;

type Stage = 0 | 1 | 2;

export function newCompanion(town: RegionId): Companion {
  return {
    mode: "with",
    town,
    hp: IRSA.maxHp,
    maxHp: IRSA.maxHp,
    down: false,
    pouch: IRSA.pouch,
    trust: TRUST.start,
    warned: 0,
    steps: 0,
    battles: 0,
    amends: 0,
  };
}

/** 합류 표식이 남았는데 아직 동료가 없으면 만든다 */
export function syncCompanion(s: GameState): void {
  if (!s.companion && s.flags.includes("irsa:joined")) s.companion = newCompanion(s.at);
}

/** 지금 함께 다니나 */
export function withMe(s: GameState): Companion | null {
  return s.companion?.mode === "with" ? s.companion : null;
}

/** 호감 점수 (숨김) */
export function bondScore(c: Companion, flags: readonly string[]): number {
  const scenes = flags.reduce((sum, f) => sum + (SCENE_POINTS[f] ?? 0), 0);
  return c.trust + Math.floor(c.steps / STAGE.stepsPer) + Math.floor(c.battles / STAGE.battlesPer) + scenes;
}

/** 호감 단계. 경고를 받은 동안에는 0단계로 돌아간다 */
export function stageOf(c: Companion, flags: readonly string[]): Stage {
  if (c.warned > 0) return 0;
  const score = bondScore(c, flags);
  return score >= STAGE.at[2] ? 2 : score >= STAGE.at[1] ? 1 : 0;
}

/** 이벤트를 열 때 이르사의 한마디 */
export function irsaSays(s: GameState, ev: EventDef): string | null {
  const c = withMe(s);
  const hint = ev.irsa ?? ev.irsaAside;
  if (!c || !hint) return null;
  const line = stageOf(c, s.flags) === 2 ? hint.near : hint.say;
  return line.includes("이르사") ? line : `${IRSA_TEXT.speaks} ${line}`;
}

function react(pools: readonly (readonly string[])[], s: GameState, c: Companion, rng?: Rng): string[] {
  if (!rng || rng.next() >= REACT_CHANCE) return [];
  return [rng.pick(pools[stageOf(c, s.flags)])];
}

function shiftTrust(s: GameState, c: Companion, delta: number): string[] {
  c.trust = Math.min(TRUST.max, c.trust + delta);
  if (delta > 0) {
    if (c.trust > TRUST.warnAt) c.warned = 0;
    return [];
  }
  if (c.trust > TRUST.warnAt) return [];
  if (c.warned < 2) {
    c.trust = Math.max(c.trust, TRUST.floor + 1);
    return [IRSA_TEXT.warn[c.warned++]];
  }
  if (c.trust > TRUST.floor) return [];
  c.mode = "left";
  c.town = s.at;
  c.amends = 0;
  return IRSA_TEXT.leave(REGIONS[s.at].town);
}

/** 이르사가 보는 선택 처리 */
export function onDeed(s: GameState, deed: Deed, rng?: Rng): string[] {
  const c = s.companion;
  if (!c) return [];
  if (c.mode === "left") {
    if (deed === "kind") c.amends++;
    return [];
  }
  if (c.mode !== "with") return [];
  const lines = shiftTrust(s, c, deed === "kind" ? TRUST.kind : TRUST.cruel);
  return lines.length || deed === "kind" ? lines : react(IRSA_FROWN, s, c, rng);
}

/** 이르사가 권한 선택지를 골랐다 */
export function onFollow(s: GameState, rng?: Rng): string[] {
  const c = withMe(s);
  if (!c) return [];
  shiftTrust(s, c, TRUST.follow);
  return react(IRSA_LIKED, s, c, rng);
}

/** 이르사가 권한 선택지를 따르지 않았다 */
export function onIgnore(s: GameState, rng?: Rng): string[] {
  const c = withMe(s);
  return c ? react(IRSA_IGNORED, s, c, rng) : [];
}

/** 모닥불 장면 선택의 신뢰 변동 */
export function onSceneTrust(s: GameState, delta: number): string[] {
  const c = withMe(s);
  return c ? shiftTrust(s, c, delta) : [];
}

/** 함께 한 걸음 걸었다 */
export function onStep(s: GameState): void {
  const c = withMe(s);
  if (c) c.steps++;
}

/** 이번 모닥불에서 볼 아직 안 본 첫 장면 */
export function campScene(s: GameState): string | null {
  const c = withMe(s);
  if (!c) return null;
  const stage = stageOf(c, s.flags);
  for (let i = 0; i <= stage; i++) {
    const id = CAMP_SCENES[i];
    if (!s.flags.some((f) => f.startsWith(`irsa:fire${i}_`))) return id;
  }
  return null;
}
