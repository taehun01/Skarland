// 동료 이르사 (03 G7). 서리항 사슬 끝(irsa:joined)부터 함께 다닌다. 글은 data/irsa/, 길 위 한마디는 data/events/ 의 irsa.
// - 싸움: 직접 치지 않고 몇 턴에 한 번 뒤에서 거든다 (손등의 치유 룬, 위급할 때 약병 던져 주기). 적은 가끔 이르사를 친다.
//   쓰러지면 싸움이 끝난 뒤 일어나 따라오지만, 여관에서 쉬기 전에는 거들지 못한다. 약 주머니는 마을에 닿으면 다시 찬다.
// - 마을: 보내면 그 마을에서 기다리고, 데려오려면 그 마을로 가야 한다. 보내도 신뢰는 그대로다.
// - 길 위: 이벤트마다 한마디 하며 고를 거리 하나를 권한다. 따르면 숨은 신뢰가 오른다 (안 따르면 그대로).
// - 신뢰: 약속·빚을 지키거나 약한 자를 돕는 선택에 오르고, 약한 자를 해치거나 약속·빚을 어기는 선택에만 깎인다.
//   바닥에 닿기 전에 경고를 두 번 한다. 바닥에 닿으면 마지막 마을로 떠나고, 그 뒤 좋은 일을 쌓으면 다시 데려올 수 있다.
// - 호감 단계: 숨은 신뢰 + 함께 걸은 걸음·넘긴 싸움 + 장면 선택 표식. 단계에 따라 대사가 갈리고, 단계마다 모닥불 장면이 하나 있다.
// 수치는 화면에 보이지 않는다 (체력과 약 주머니만 보인다).

import type { Deed, EventDef } from "../data/events/types";
import { IRSA_TEXT } from "../data/irsa/lines";
import { IRSA_FROWN, IRSA_IGNORED, IRSA_LIKED } from "../data/irsa/reactions";
import { REGIONS, type RegionId } from "../data/regions";
import { damage, type Ally, type Battle } from "./battle";
import type { Rng } from "./rng";
import type { Enemy } from "./enemy";
import type { GameState } from "./state";
import type { Player } from "./player";

/**
 * 동료 이르사 (03 G7, core/companion.ts). 서리항 사슬 끝(irsa:joined)에 생긴다.
 * - with: 함께 다닌다 / waiting: 보내서 town 마을에서 기다린다 / left: 신뢰가 바닥나 떠나 town 마을에 남았다
 */
export interface Companion {
  mode: "with" | "waiting" | "left";
  /** 기다리거나 남아 있는 마을 (with 면 마지막으로 함께 머문 마을) */
  town: RegionId;
  hp: number;
  maxHp: number;
  /** 싸움에서 쓰러졌다. 싸움이 끝나면 일어나 따라오지만, 여관에서 쉬기 전에는 거들지 못한다 */
  down: boolean;
  /** 약 주머니에 남은 물약. 마을에서 다시 찬다 */
  pouch: number;
  /** 숨은 신뢰 (화면에 보이지 않는다) */
  trust: number;
  /** 신뢰가 낮아져 한 경고 수 (0~2). 둘 다 한 뒤 바닥에 닿으면 떠난다 */
  warned: number;
  /** 함께 걸은 걸음, 함께 넘긴 싸움 */
  steps: number;
  battles: number;
  /** 떠나 있는 동안 쌓은 좋은 일 (다시 데려올 수 있는지) */
  amends: number;
}

/** [임시값] 이르사의 몸과 싸움에서 거드는 방식 */
export const IRSA = {
  maxHp: 20,
  def: 1,
  /** 약 주머니에 드는 물약 수 (마을에서 다시 찬다) */
  pouch: 1,
  /** 몇 턴에 한 번 거드나 */
  every: 4,
  /** 뒤에서 손등의 치유 룬으로 채워 주는 체력 */
  bind: 2,
  /** 이르사가 달인 약이 차게 하는 체력 (상점 물약 POTION_HEAL 보다 약하다: 동료 때문에 너무 쉬워지지 않게) */
  potion: 6,
  /** 내 체력이 이 비율 아래면 치유 룬 대신 약병을 던져 준다 */
  potionBelow: 0.5,
  /** 적이 나 대신 이르사를 칠 확률 */
  hitChance: 0.1,
  /** 모닥불에서 차는 체력 비율 (주인공과 같다, play-road.ts CAMPFIRE_HEAL) */
  campHeal: 0.2,
};

/** [임시값] 숨은 신뢰 */
export const TRUST = {
  start: 5,
  /** 위쪽 한도. 오래 함께해도 깎이는 선택을 거듭하면 떠날 수 있게, 그리고 단계가 신뢰 하나로만 오르지 않게 */
  max: 12,
  /** 권한 것을 따름 */
  follow: 1,
  /** 약속·빚을 지키거나 약한 자를 돕는 선택 */
  kind: 1,
  /** 약한 자를 해치거나 약속·빚을 어기는 선택 */
  cruel: -2,
  /** 이 아래로 내려가면 경고한다 (두 번). 다시 이 위로 오르면 경고를 잊는다 */
  warnAt: 3,
  /** 바닥. 경고를 두 번 한 뒤 여기에 닿으면 떠난다 */
  floor: 0,
  /** 떠난 뒤 다시 데려오는 데 필요한 좋은 일 수, 돌아왔을 때의 신뢰 */
  amends: 2,
  rejoin: 4,
};

/** [임시값] 길·던전 이벤트에서 고른 것에 이르사가 반응할 확률 (늘 반응하면 호감 표시처럼 드러나서). 경고·떠남은 늘 나온다 */
export const REACT_CHANCE = 0.3;

/** [임시값] 호감 단계: 점수 = 신뢰 + 걸음/stepsPer + 싸움/battlesPer + 장면 점수. at[n] 이상이면 n 단계 */
export const STAGE = { stepsPer: 25, battlesPer: 10, at: [0, 18, 34] as const };

/** 장면에서 가까워지는 쪽을 고르면 남는 표식과 점수 (사슬 끝의 책, 모닥불 장면) */
export const SCENE_POINTS: Readonly<Record<string, number>> = {
  "chest:book_returned": 2,
  "irsa:fire0_quiet": 1,
  "irsa:fire1_laughed": 1,
  "irsa:fire2_shared": 1,
  "irsa:fire2_debt": 1,
};

/** 단계마다 하나씩 있는 모닥불 장면 (data/irsa/camp.ts) */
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

/** 사슬 끝에서 합류 표식이 남았는데 아직 동료가 없으면 만든다 (옛 저장을 읽을 때도) */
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

/** 호감 단계. 경고를 받은 동안에는 다시 "너는 너, 나는 나"로 돌아간다 */
export function stageOf(c: Companion, flags: readonly string[]): Stage {
  if (c.warned > 0) return 0;
  const score = bondScore(c, flags);
  return score >= STAGE.at[2] ? 2 : score >= STAGE.at[1] ? 1 : 0;
}

/** 이벤트를 열 때 이르사의 한마디. 함께가 아니거나 한마디가 없는 이벤트면 null */
export function irsaSays(s: GameState, ev: EventDef): string | null {
  const c = withMe(s);
  const hint = ev.irsa ?? ev.irsaAside;
  if (!c || !hint) return null;
  const line = stageOf(c, s.flags) === 2 ? hint.near : hint.say;
  // 말만 있는 줄은 누가 하는 말인지 붙인다
  return line.includes("이르사") ? line : `${IRSA_TEXT.speaks} ${line}`;
}

/** 가끔 반응한다: 지금 단계의 말 가운데 하나 */
function react(pools: readonly (readonly string[])[], s: GameState, c: Companion, rng?: Rng): string[] {
  if (!rng || rng.next() >= REACT_CHANCE) return [];
  return [rng.pick(pools[stageOf(c, s.flags)])];
}

/** 신뢰를 바꾸고, 경고·떠남이 생기면 그 문장을 돌려준다 */
function shiftTrust(s: GameState, c: Companion, delta: number): string[] {
  c.trust = Math.min(TRUST.max, c.trust + delta);
  if (delta > 0) {
    if (c.trust > TRUST.warnAt) c.warned = 0;
    return [];
  }
  if (c.trust > TRUST.warnAt) return [];
  // 경고를 두 번 하기 전에는 바닥에 닿아도 떠나지 않는다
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

/** 이르사가 보는 선택을 했다. 곁에 있으면 신뢰가 바뀌고(깎이는 선택엔 가끔 못마땅해한다), 떠나 있으면 좋은 일만 소문으로 쌓인다 */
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

/** 이르사가 권한 고를 거리를 골랐다. 신뢰가 오르고, 가끔 반응한다 */
export function onFollow(s: GameState, rng?: Rng): string[] {
  const c = withMe(s);
  if (!c) return [];
  shiftTrust(s, c, TRUST.follow);
  return react(IRSA_LIKED, s, c, rng);
}

/** 이르사가 권한 것을 따르지 않았다. 신뢰는 그대로이고, 가끔 못마땅해한다 */
export function onIgnore(s: GameState, rng?: Rng): string[] {
  const c = withMe(s);
  return c ? react(IRSA_IGNORED, s, c, rng) : [];
}

/** 모닥불 장면에서 고른 것이 신뢰를 바꾼다 */
export function onSceneTrust(s: GameState, delta: number): string[] {
  const c = withMe(s);
  return c ? shiftTrust(s, c, delta) : [];
}

/** 함께 한 걸음 걸었다 (길 위 선택, 던전 방) */
export function onStep(s: GameState): void {
  const c = withMe(s);
  if (c) c.steps++;
}

/** 싸움에서 거드는 동료. 함께가 아니면 undefined */
export function allyOf(s: GameState): Ally | undefined {
  const c = withMe(s);
  if (!c) return undefined;
  return {
    help(b: Battle, p: Player): string[] {
      if (c.down || (b.turns ?? 0) % IRSA.every !== 0 || p.hp >= p.maxHp) return [];
      const stage = stageOf(c, s.flags);
      const hurt = p.hp < p.maxHp * IRSA.potionBelow;
      if (hurt && c.pouch > 0) {
        c.pouch--;
        const heal = Math.min(IRSA.potion, p.maxHp - p.hp);
        p.hp += heal;
        return [`${IRSA_TEXT.potion[stage]} ${IRSA_TEXT.heal(heal)}`];
      }
      const heal = Math.min(IRSA.bind, p.maxHp - p.hp);
      p.hp += heal;
      return [`${hurt ? IRSA_TEXT.pouchEmpty : IRSA_TEXT.bind[stage]} ${IRSA_TEXT.heal(heal)}`];
    },
    mend(p: Player, lost: number): string[] {
      if (c.down || p.hp >= p.maxHp) return [];
      const stage = stageOf(c, s.flags);
      if (p.hp < p.maxHp * IRSA.potionBelow && c.pouch > 0) {
        c.pouch--;
        const heal = Math.min(IRSA.potion, p.maxHp - p.hp);
        p.hp += heal;
        return [`${IRSA_TEXT.potion[stage]} ${IRSA_TEXT.heal(heal)}`];
      }
      const heal = Math.min(IRSA.bind, lost, p.maxHp - p.hp);
      p.hp += heal;
      return [`${IRSA_TEXT.bind[stage]} ${IRSA_TEXT.heal(heal)}`];
    },
    takeHit(e: Enemy, rng: Rng): string[] | null {
      if (c.down || rng.next() >= IRSA.hitChance) return null;
      const dmg = Math.min(c.hp, damage(e.atk, IRSA.def, rng));
      c.hp -= dmg;
      const lines = [IRSA_TEXT.hit(e.name, dmg)];
      if (c.hp <= 0) {
        c.down = true;
        lines.push(IRSA_TEXT.down);
      }
      return lines;
    },
  };
}

/** 싸움이 끝났다 (이기든 달아나든). 함께 넘긴 싸움을 세고, 쓰러졌으면 일어나 따라온다 */
export function afterBattle(s: GameState, fought: boolean): string[] {
  const c = withMe(s);
  if (!c) return [];
  if (fought) c.battles++;
  if (c.down && c.hp <= 0) {
    c.hp = 1;
    return [IRSA_TEXT.rise];
  }
  return [];
}

/** 함께 마을에 닿았다: 약 주머니가 다시 차고, 한마디 한다 */
export function onArrive(s: GameState, region: RegionId, rng: Rng): string[] {
  const c = withMe(s);
  if (!c) return [];
  c.town = region;
  // 솔그늘은 이르사의 고향이라 따로 (고르는 방식은 같다)
  const pool = region === "pines" ? IRSA_TEXT.home : IRSA_TEXT.town;
  const lines = [rng.pick(pool[stageOf(c, s.flags)])];
  if (c.pouch < IRSA.pouch) {
    c.pouch = IRSA.pouch;
    lines.push(IRSA_TEXT.refill);
  }
  return lines;
}

/** 이르사가 여관에서 쉴 게 있나 (다쳤거나 쓰러졌다) */
export function needsRest(s: GameState): boolean {
  const c = withMe(s);
  return c !== null && (c.down || c.hp < c.maxHp);
}

/** 여관에서 함께 잤다: 다 낫고 다시 거든다 */
export function onInn(s: GameState): string[] {
  const c = withMe(s);
  if (!c) return [];
  const wasDown = c.down;
  c.hp = c.maxHp;
  c.down = false;
  c.pouch = IRSA.pouch;
  return wasDown ? [IRSA_TEXT.rested] : [];
}

/** 모닥불: 주인공처럼 조금 낫는다 (쓰러진 것은 여관에서만 풀린다) */
export function onCampfire(s: GameState): void {
  const c = withMe(s);
  if (c) c.hp = Math.min(c.maxHp, c.hp + Math.ceil(c.maxHp * IRSA.campHeal));
}

/** 이번 모닥불에서 볼 장면: 지금 단계까지의 장면 가운데 아직 안 본 첫 것 */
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

// ── 마을: 보낸다 / 데려간다 / 다시 찾아간다 ──

/** 이 마을에서 이르사에게 할 수 있는 일 */
export function townAction(s: GameState): "send" | "bring" | "seek" | null {
  const c = s.companion;
  if (!c) return null;
  if (c.mode === "with") return "send";
  if (c.town !== s.at) return null;
  return c.mode === "waiting" ? "bring" : "seek";
}

/** 이르사를 이 마을에 두고 간다. 신뢰는 그대로다 */
export function sendAway(s: GameState): string[] {
  const c = withMe(s);
  if (!c) return [];
  c.mode = "waiting";
  c.town = s.at;
  return [IRSA_TEXT.send(REGIONS[s.at].town)];
}

/** 기다리던 이르사를 데려간다 */
export function bringBack(s: GameState): string[] {
  const c = s.companion;
  if (!c || c.mode !== "waiting" || c.town !== s.at) return [];
  c.mode = "with";
  return [IRSA_TEXT.bring];
}

/** 떠난 이르사를 찾아간다. 좋은 일을 충분히 쌓았으면 다시 함께 간다 */
export function seek(s: GameState): string[] {
  const c = s.companion;
  if (!c || c.mode !== "left" || c.town !== s.at) return [];
  const inn = REGIONS[s.at].inn;
  if (c.amends < TRUST.amends) return IRSA_TEXT.refuse(inn);
  c.mode = "with";
  c.trust = TRUST.rejoin;
  c.warned = 0;
  c.amends = 0;
  return IRSA_TEXT.rejoin(inn);
}
