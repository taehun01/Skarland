// 동료 이르사의 상태·자유/의리 신뢰 축·4단계 감정선·반응·모닥불/여관 6장면 트리거.
// 전투 협공·마을·여정 상호작용은 core/world/companion-ops.ts.

import type { Deed, EventDef } from "../../data/events/types";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { IRSA_FROWN, IRSA_IGNORED, IRSA_LIKED } from "../../data/irsa/reactions";
import { REGIONS, type RegionId } from "../../data/regions";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";
import { mark } from "./flags";

/** 동료 이르사 상태 (with: 동행 / waiting: 마을 대기 / left: 신뢰 바닥으로 떠남) */
export interface Companion {
  mode: "with" | "waiting" | "left";
  town: RegionId;
  hp: number;
  maxHp: number;
  down: boolean;
  trust: number;
  warned: number;
  steps: number;
  battles: number;
  amends: number;
}

/** [임시값] 이르사의 몸과 서리피 룬 협공 수치 */
export const IRSA = {
  maxHp: 22,
  def: 1,
  hitChance: 0.1,
  campHeal: 0.2,
  /** 생기 흡수: 몇 턴마다 발동하나, 기본·레벨당 냉기 피해, 자신/주인공 회복 */
  drainEvery: 3,
  drainBase: 3,
  drainPerLevel: 0.4,
  drainSelfHeal: 2,
  drainAllyHeal: 2,
  /** 서리 속박: 재사용 대기 턴, 위기 체력 비율, 위기 시 피해 약화 배율 */
  bindCd: 5,
  crisisBelow: 0.4,
  chillRate: 0.65,
  /** 장면 싸움 연계: 맞서기·밀어붙이기 협공 보정, 생기 흡수 회복, 밀림 피해 경감 */
  sceneBonus: 0.04,
  sceneHeal: 2,
  sceneChill: 0.8,
};

/** [임시값] 숨은 신뢰 (자유·의리 회색지대 축) */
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

/** [임시값] 4단계 감정선 기준: 0 공범 → 1 파트너 → 2 내 편 → 3 유일한 온기 */
export const STAGE = { stepsPer: 28, battlesPer: 9, at: [0, 16, 30, 44] as const };

/** [임시값] 첫 모닥불 전용 장면(irsa_scene_0)이 열리기 위한 최소 동행 걸음·전투 수 */
export const FIRST_CAMP_SCENE = { steps: 15, battles: 3 };

export type Stage = 0 | 1 | 2 | 3;

/** 장면 선택 표식별 감정선 점수 */
export const SCENE_POINTS: Readonly<Record<string, number>> = {
  "hoar:accepted": 2,
  "irsa:s0_fire": 1,
  "irsa:s1_same": 1,
  "irsa:s1_past": 1,
  "irsa:s2_vow": 1,
  "irsa:s2_tell": 1,
  "irsa:s3_drink": 1,
  "irsa:s3_tease": 1,
  "irsa:s4_warmth": 1,
  "irsa:s4_fire": 1,
  "irsa:s4_cloak": 1,
  "irsa:s5_hold": 1,
  "irsa:s5_stay": 1,
  "irsa:s5_still": 1,
};

interface SceneSpec {
  id: string;
  where: "camp" | "inn" | "both";
  prefix: string;
  ready: (stage: Stage, flags: readonly string[], c: Companion) => boolean;
}

const seenPrefix = (flags: readonly string[], prefix: string) => flags.some((f) => f.startsWith(prefix));

/** 모닥불·여관 전용 장면 6개 트리거 규칙 (메인 공명·저주 위기·버릇 회수와 맞물린다) */
const SPECIAL_SCENES: readonly SceneSpec[] = [
  {
    id: "irsa_scene_0",
    where: "camp",
    prefix: "irsa:s0_",
    ready: (st, _fl, c) => st >= 1 || c.steps >= FIRST_CAMP_SCENE.steps || c.battles >= FIRST_CAMP_SCENE.battles,
  },
  { id: "irsa_scene_1", where: "inn", prefix: "irsa:s1_", ready: (st) => st >= 1 },
  {
    id: "irsa_scene_2",
    where: "camp",
    prefix: "irsa:s2_",
    ready: (st, fl) => st >= 2 || (st >= 1 && (fl.includes("main:rumor") || fl.includes("main:aslak") || fl.includes("main:done"))),
  },
  { id: "irsa_scene_3", where: "inn", prefix: "irsa:s3_", ready: (st) => st >= 2 },
  {
    id: "irsa_scene_4",
    where: "camp",
    prefix: "irsa:s4_",
    ready: (st, fl) => st >= 3 || (st >= 2 && fl.includes("main:done")),
  },
  {
    id: "irsa_scene_5",
    where: "both",
    prefix: "irsa:s5_",
    ready: (st, fl) => st >= 3 && seenPrefix(fl, "irsa:s4_"),
  },
];

export function newCompanion(town: RegionId): Companion {
  return {
    mode: "with",
    town,
    hp: IRSA.maxHp,
    maxHp: IRSA.maxHp,
    down: false,
    trust: TRUST.start,
    warned: 0,
    steps: 0,
    battles: 0,
    amends: 0,
  };
}

/** 합류 표식이 남았는데 아직 동료가 없으면 만든다. 정체를 받아들이고 합류했으면 초기 신뢰를 1 높인다 */
export function syncCompanion(s: GameState): void {
  if (!s.companion && s.flags.includes("irsa:joined")) {
    const c = newCompanion(s.at);
    if (s.flags.includes("hoar:accepted")) c.trust = Math.min(TRUST.max, c.trust + 1);
    s.companion = c;
  }
}

/** 지금 함께 다니나 */
export function withMe(s: GameState): Companion | null {
  return s.companion?.mode === "with" ? s.companion : null;
}

/** 감정선 점수 (숨김) */
export function bondScore(c: Companion, flags: readonly string[]): number {
  const scenes = flags.reduce((sum, f) => sum + (SCENE_POINTS[f] ?? 0), 0);
  return c.trust + Math.floor(c.steps / STAGE.stepsPer) + Math.floor(c.battles / STAGE.battlesPer) + scenes;
}

/** 4단계 감정선. 경고를 받은 동안에는 0단계(공범)로 돌아간다 */
export function stageOf(c: Companion, flags: readonly string[]): Stage {
  if (c.warned > 0) return 0;
  const score = bondScore(c, flags);
  if (score >= STAGE.at[3]) return 3;
  if (score >= STAGE.at[2]) return 2;
  if (score >= STAGE.at[1]) return 1;
  return 0;
}

/** 이벤트를 열 때 이르사의 한마디 */
export function irsaSays(s: GameState, ev: EventDef): string | null {
  const c = withMe(s);
  const hint = ev.irsa ?? ev.irsaAside;
  if (!c || !hint) return null;
  const line = stageOf(c, s.flags) >= 2 ? hint.near : hint.say;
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
  const idx = s.flags.indexOf("irsa:amends_ready");
  if (idx >= 0) s.flags.splice(idx, 1);
  return IRSA_TEXT.leave(REGIONS[s.at].town);
}

/** 이르사가 보는 선택 처리 (자유·의리 회색지대 축) */
export function onDeed(s: GameState, deed: Deed, rng?: Rng): string[] {
  const c = s.companion;
  if (!c) return [];
  if (c.mode === "left") {
    if (deed === "kind") {
      c.amends++;
      if (c.amends >= TRUST.amends) mark(s.flags, "irsa:amends_ready");
    }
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

/** 모닥불·여관 전용 장면 선택의 신뢰 변동 */
export function onSceneTrust(s: GameState, delta: number): string[] {
  const c = withMe(s);
  return c ? shiftTrust(s, c, delta) : [];
}

/** 함께 한 걸음 걸었다 */
export function onStep(s: GameState): void {
  const c = withMe(s);
  if (c) c.steps++;
}

function nextSpecialScene(s: GameState, where: "camp" | "inn"): string | null {
  const c = withMe(s);
  if (!c || c.warned > 0) return null;
  const stage = stageOf(c, s.flags);
  for (const spec of SPECIAL_SCENES) {
    if (spec.where !== where && spec.where !== "both") continue;
    if (seenPrefix(s.flags, spec.prefix)) continue;
    if (spec.ready(stage, s.flags, c)) return spec.id;
  }
  return null;
}

/** 이번 모닥불에서 볼 아직 안 본 첫 전용 장면 */
export function campScene(s: GameState): string | null {
  return nextSpecialScene(s, "camp");
}

/** 이번 여관 휴식에서 볼 아직 안 본 첫 전용 장면 */
export function innScene(s: GameState): string | null {
  return nextSpecialScene(s, "inn");
}
