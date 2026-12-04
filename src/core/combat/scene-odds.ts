// 일반 싸움 장면의 확률·피해 어림과 적 고유 넷째 줄 판정 (실행은 core/combat/scene.ts).

import { FOES, type Trick } from "../../data/foes";
import { attackOf, defenseOf, type Player } from "../character/player";
import { heavyArmor, SNEAK, sneakChance, START_SKILL, type SkillId } from "../character/skills";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";
import { withMe } from "../world/companion";
import { AMBUSH_MULT, FIGHT_ST_GAIN, FLEE_CHANCE, POWER_COST, POWER_MULT, type Battle, type BattleAction } from "./battle";
import type { Enemy } from "./enemy";

/** 장면 싸움에서 고르는 행동 */
export type SceneAction = "sneak" | "ambush" | "fight" | "press" | "flee" | "trick" | "spell" | "item";

/** [임시값] 장면 판정 수치 */
export const SCENE = {
  clean: 0.65,
  cleanPerDanger: 0.6,
  pushed: 0.1,
  pushedPerDanger: 0.35,
  weapon: 0.01,
  block: 0.006,
  min: 0.05,
  cleanMax: 0.8,
  pushedMax: 0.6,
  ambushBonus: 0.15,
  train: 1.5,
  felt: [0.1, 0.25],
  fleeHit: 0.5,
  press: { clean: 0.3, hurt: 1, pushed: 1.4 },
  spread: 0.15,
  cap: { hurt: 0.45, pushed: 0.3, press: { clean: 0.2, hurt: 0.45, pushed: 0.55 } },
};

export interface Odds {
  clean: number;
  hurt: number;
  pushed: number;
}

export type SceneTier = keyof Odds;

/** 이 적과 턴제로 맞섰다면: 내 타격 수(k, 강타 power), 적 한 대 피해(hit), 받았을 피해(cost) */
export interface FightRead {
  k: number;
  power: number;
  hit: number;
  cost: number;
}

/** 기력이 되는 만큼 강타를 섞어 친다고 보고 쓰러뜨리기까지 받을 피해를 어림한다 */
export function readFight(p: Player, e: Enemy, frozen = 0): FightRead {
  const atk = attackOf(p);
  const base = Math.max(1, atk - e.def);
  const strong = Math.max(1, Math.ceil(atk * POWER_MULT) - e.def);
  let hp = e.hp;
  let k = 0;
  let power = 0;
  while (hp > 0) {
    if (strong > base && p.st - power * POWER_COST >= POWER_COST) {
      hp -= strong;
      power++;
    } else hp -= base;
    k++;
  }
  const hit = Math.max(1, e.atk - defenseOf(p));
  return { k, power, hit, cost: Math.max(0, (k - 1 - frozen) * hit) };
}

const risk = (r: FightRead) => r.cost + r.hit;
export const hurtBase = (r: FightRead) => Math.max(r.cost, r.hit);
const above = (p: Player, s: SkillId) => Math.max(0, p.skills[s] - START_SKILL);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** 맞서거나 밀어붙일 때 세 단계 확률 */
export function fightOdds(p: Player, r: FightRead, bonus = 0): Odds {
  const d = risk(r) / p.maxHp;
  const clean = clamp(SCENE.clean - SCENE.cleanPerDanger * d + SCENE.weapon * above(p, "weapon") + bonus, SCENE.min, SCENE.cleanMax);
  const pushed = clamp(
    SCENE.pushed + SCENE.pushedPerDanger * d - SCENE.block * above(p, "block"),
    SCENE.min,
    Math.min(SCENE.pushedMax, 1 - clean),
  );
  return { clean, hurt: 1 - clean - pushed, pushed };
}

export function rollTier(o: Odds, rng: Rng): SceneTier {
  const x = rng.next();
  return x < o.clean ? "clean" : x < o.clean + o.hurt ? "hurt" : "pushed";
}

/** 넷째 줄 조건 판정용 문맥 */
export interface SceneCtx {
  irsa?: boolean;
  rank?: number;
}

export function sceneCtx(s: GameState): SceneCtx {
  const c = withMe(s);
  return { irsa: c !== null && !c.down, rank: s.brotherhood && !s.brotherhood.out ? s.brotherhood.rank : 0 };
}

function needsMet(t: Trick, p: Player, ctx: SceneCtx): boolean {
  const n = t.needs;
  if (n?.race && p.race !== n.race) return false;
  if (n?.rune && !p.runes.includes(n.rune)) return false;
  if (n?.irsa && !ctx.irsa) return false;
  if (n?.rank && (ctx.rank ?? 0) < n.rank) return false;
  return true;
}

/** 이 적의 넷째 줄 (첫 화면에만 표시). 기본 조건형 넷째 줄이 안 맞으면 이르사 보조 해법(altTrick)을 확인한다 */
export function trickOf(b: Battle, p: Player, ctx: SceneCtx = {}): { trick: Trick; usable: boolean } | null {
  const foe = FOES[b.enemy.id];
  if (!foe || b.scene !== 1) return null;
  const t = needsMet(foe.trick, p, ctx) ? foe.trick : foe.altTrick && needsMet(foe.altTrick, p, ctx) ? foe.altTrick : null;
  if (!t) return null;
  const pay = t.pay ?? {};
  const usable =
    p.gold >= (pay.gold ?? 0) &&
    p.st >= (pay.st ?? 0) &&
    p.mp >= (pay.mp ?? 0) &&
    (!pay.item || p.bag.includes(pay.item));
  return { trick: t, usable };
}

/** 넷째 줄의 세 단계 확률 */
export function trickOdds(p: Player, t: Trick): Odds {
  const penalty = t.skill === "sneak" && heavyArmor(p) ? SNEAK.heavy : 0;
  const clean = clamp(t.base + (t.skill ? (t.perSkill ?? 0) * above(p, t.skill) : 0) - penalty, SCENE.min, 0.9);
  const pushed = Math.min(t.pushed, 1 - clean);
  return { clean, hurt: 1 - clean - pushed, pushed };
}

/** 개발 모드에서 보이는 고를 거리별 확률 */
export function sceneOdds(b: Battle, p: Player, ctx: SceneCtx = {}): Partial<Record<BattleAction, Odds>> {
  const e = b.enemy;
  const out: Partial<Record<BattleAction, Odds>> = {};
  const trick = trickOf(b, p, ctx);
  if (trick) out.trick = trickOdds(p, trick.trick);
  const sneak = sneakChance(p);
  const flee = { clean: Math.max(FLEE_CHANCE, sneak), hurt: 1 - Math.max(FLEE_CHANCE, sneak), pushed: 0 };
  if (b.scene === 2) {
    out.press = fightOdds(p, readFight(p, e, b.frozen));
    out.flee = flee;
    return out;
  }
  if (b.opening) {
    out.sneak = { clean: sneak, hurt: 0, pushed: 1 - sneak };
    const hitDmg = Math.max(1, attackOf(p) * AMBUSH_MULT - e.def);
    const left = { ...e, hp: e.hp - hitDmg };
    const after = left.hp <= 0 ? { clean: 1, hurt: 0, pushed: 0 } : fightOdds(p, readFight(p, left), SCENE.ambushBonus);
    out.ambush = { clean: sneak * after.clean, hurt: sneak * after.hurt, pushed: sneak * after.pushed + (1 - sneak) };
  } else out.flee = flee;
  const rested = { ...p, st: Math.min(p.maxSt, p.st + FIGHT_ST_GAIN) };
  out.fight = fightOdds(rested, readFight(rested, e, b.frozen));
  return out;
}
