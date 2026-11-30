// 일반 싸움 장면 (05 S1). 턴제(battle.ts)는 우두머리·스토리 보스·정예 적·오프닝 튜토리얼에만 남는다.
// 첫 화면: 몰래 지나간다 / 먼저 덮친다 / 맞선다 / 룬·아이템 (이미 마주쳤으면 몰래·덮침 대신 물러선다).
// 결과는 세 단계: 깔끔히 이김 / 이겼지만 다침 / 밀림. 밀리면 둘째 화면: 밀어붙인다 / 물러선다 / 무언가를 쓴다.
// 한 싸움은 최대 두 화면이다. 확률은 화면에 보이지 않는다 (개발 모드에서만, sceneOdds).
// 피해는 "턴제로 맞섰다면 받았을 피해"(readFight)에서 나온다: 장비·기술·적 세기가 그대로 확률과 피해에 실린다.
// 화면과 분리된 순수 로직: 시뮬레이션에서 그대로 돌린다.

import { BATTLE_TEXT, SCENE_TEXT } from "../content/text";
import { FOES, type Trick } from "../data/foes";
import { AMBUSH_COST, AMBUSH_FAIL_MULT, AMBUSH_MULT, damage, FIGHT_ST_GAIN, FLEE_CHANCE, FLEE_COST, POWER_COST, POWER_MULT, type Ally, type TurnResult, type Battle, type BattleAction } from "./battle";
import { withMe } from "./companion";
import { useItem } from "./items";
import { castRune, RUNE_PRACTICE } from "./magic";
import { attackOf, defenseOf, type Player } from "./player";
import { sneakChance, START_SKILL, type SkillId } from "./skills";
import type { Rng } from "./rng";
import type { Enemy } from "./enemy";
import type { GameState } from "./state";

/** 장면 싸움에서 고르는 행동: 몰래 지나간다 / 덮친다 / 맞선다 / 밀어붙인다 / 물러선다 / 적마다 다른 넷째 줄 / 룬 / 아이템 */
export type SceneAction = "sneak" | "ambush" | "fight" | "press" | "flee" | "trick" | "spell" | "item";

/**
 * [임시값] 장면 판정.
 * danger = (턴제로 맞섰다면 받았을 피해 + 적 한 대) / 최대 체력. 위험할수록 깔끔히 이기기 어렵고 밀리기 쉽다.
 * 무기술은 깔끔한 승리를, 방어는 밀리지 않기를 돕는다 (시작값보다 오른 1당).
 */
const SCENE = {
  clean: 0.65,
  cleanPerDanger: 0.6,
  pushed: 0.1,
  pushedPerDanger: 0.35,
  weapon: 0.01,
  block: 0.006,
  min: 0.05,
  cleanMax: 0.8,
  pushedMax: 0.6,
  /** 덮치기에 성공한 뒤 남은 싸움에서 깔끔히 이길 확률 덤 */
  ambushBonus: 0.15,
  /** 장면 한 번에 오르는 무기술·방어 배율 (턴제보다 고를 일이 적어도 성장이 늦지 않게, 05 S5) */
  train: 1.5,
  /** 밀어붙인 결과 글을 고르는 잃은 체력 비율 (이하면 가벼운 글, 그다음, 넘으면 무거운 글) */
  felt: [0.1, 0.25],
  /** 물러서다 등에 맞으면 적 한 대의 이만큼 */
  fleeHit: 0.5,
  /** 밀어붙였을 때 세 단계의 피해 배율 */
  press: { clean: 0.3, hurt: 1, pushed: 1.4 },
  /** 피해가 흔들리는 폭 (±) */
  spread: 0.15,
  /**
   * 한 화면에서 잃는 체력의 상한 (최대 체력 비율). 턴제라면 중간에 회복하거나 물러섰을 피해를 한 번에 받지 않게.
   * 그래도 밀린 뒤 밀어붙이다 크게 지면 쓰러질 수 있다.
   */
  cap: { hurt: 0.45, pushed: 0.3, press: { clean: 0.2, hurt: 0.45, pushed: 0.55 } },
};

/** 세 단계 결과의 확률 */
interface Odds {
  clean: number;
  hurt: number;
  pushed: number;
}

type SceneTier = keyof Odds;

/** 이 적과 턴제로 맞섰다면: 내 타격 수(k, 그중 강타 power), 적 한 대 피해(hit), 받았을 피해(cost) */
interface FightRead {
  k: number;
  power: number;
  hit: number;
  cost: number;
}

/** 기력이 되는 만큼 강타를 섞어 친다고 보고, 쓰러뜨리기까지 받을 피해를 어림한다. 얼어 있으면 그만큼 덜 맞는다 */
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

/** 위험 어림: 턴제 피해에 적 한 대를 더한다. 한 방에 쓰러뜨릴 적도 장면에서는 틈을 보일 수 있게 */
const risk = (r: FightRead) => r.cost + r.hit;
/** 다쳤을 때 잃는 체력의 바탕: 턴제 피해, 적어도 한 대 */
const hurtBase = (r: FightRead) => Math.max(r.cost, r.hit);

const above = (p: Player, s: SkillId) => Math.max(0, p.skills[s] - START_SKILL);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** 맞서거나 밀어붙일 때 세 단계 확률. bonus 는 깔끔한 승리 덤 */
export function fightOdds(p: Player, r: FightRead, bonus = 0): Odds {
  const d = risk(r) / p.maxHp;
  const clean = clamp(SCENE.clean - SCENE.cleanPerDanger * d + SCENE.weapon * above(p, "weapon") + bonus, SCENE.min, SCENE.cleanMax);
  const pushed = clamp(SCENE.pushed + SCENE.pushedPerDanger * d - SCENE.block * above(p, "block"), SCENE.min, Math.min(SCENE.pushedMax, 1 - clean));
  return { clean, hurt: 1 - clean - pushed, pushed };
}

function rollTier(o: Odds, rng: Rng): SceneTier {
  const x = rng.next();
  return x < o.clean ? "clean" : x < o.clean + o.hurt ? "hurt" : "pushed";
}

/** 넷째 줄(05 S2)의 조건을 보는 데 필요한 판 상태: 이르사가 곁에서 거들 수 있나, 형제단 자리 (쫓겨났으면 0) */
interface SceneCtx {
  irsa?: boolean;
  rank?: number;
}

/** 판 상태에서 넷째 줄 조건을 읽는다 */
export function sceneCtx(s: GameState): SceneCtx {
  const c = withMe(s);
  return { irsa: c !== null && !c.down, rank: s.brotherhood && !s.brotherhood.out ? s.brotherhood.rank : 0 };
}

/**
 * 이 적의 넷째 줄. 첫 화면에만 있다. 조건형은 조건이 맞아야 보이고(아니면 null),
 * 대가형·조건형은 낼 것이 모자라면 보이되 usable 이 false 다.
 */
export function trickOf(b: Battle, p: Player, ctx: SceneCtx = {}): { trick: Trick; usable: boolean } | null {
  const t = FOES[b.enemy.id]?.trick;
  if (!t || b.scene !== 1) return null;
  const n = t.needs;
  if (n?.race && p.race !== n.race) return null;
  if (n?.rune && !p.runes.includes(n.rune)) return null;
  if (n?.irsa && !ctx.irsa) return null;
  if (n?.rank && (ctx.rank ?? 0) < n.rank) return null;
  const pay = t.pay ?? {};
  const usable =
    p.gold >= (pay.gold ?? 0) && p.st >= (pay.st ?? 0) && p.mp >= (pay.mp ?? 0) && (!pay.item || p.bag.includes(pay.item));
  return { trick: t, usable };
}

/** 넷째 줄의 세 단계 확률 */
export function trickOdds(p: Player, t: Trick): Odds {
  const clean = clamp(t.base + (t.skill ? (t.perSkill ?? 0) * above(p, t.skill) : 0), SCENE.min, 0.9);
  const pushed = Math.min(t.pushed, 1 - clean);
  return { clean, hurt: 1 - clean - pushed, pushed };
}

/** 개발 모드에서 보이는 고를 거리별 확률. 고를 수 없는 줄은 없다 */
export function sceneOdds(b: Battle, p: Player, night = false, ctx: SceneCtx = {}): Partial<Record<BattleAction, Odds>> {
  const e = b.enemy;
  const out: Partial<Record<BattleAction, Odds>> = {};
  const trick = trickOf(b, p, ctx);
  if (trick) out.trick = trickOdds(p, trick.trick);
  const sneak = sneakChance(p, night);
  const flee = { clean: Math.max(FLEE_CHANCE, sneak), hurt: 1 - Math.max(FLEE_CHANCE, sneak), pushed: 0 };
  if (b.scene === 2) {
    out.press = fightOdds(p, readFight(p, e, b.frozen));
    out.flee = flee;
    return out;
  }
  if (b.opening) {
    out.sneak = { clean: sneak, hurt: 0, pushed: 1 - sneak };
    // 덮치기: 들키면 밀리고, 들키지 않으면 크게 한 번 친 뒤 남은 싸움을 판정한다
    const hitDmg = Math.max(1, attackOf(p) * AMBUSH_MULT - e.def);
    const left = { ...e, hp: e.hp - hitDmg };
    const after = left.hp <= 0 ? { clean: 1, hurt: 0, pushed: 0 } : fightOdds(p, readFight(p, left), SCENE.ambushBonus);
    out.ambush = { clean: sneak * after.clean, hurt: sneak * after.hurt, pushed: sneak * after.pushed + (1 - sneak) };
  } else out.flee = flee;
  out.fight = fightOdds({ ...p, st: Math.min(p.maxSt, p.st + FIGHT_ST_GAIN) }, readFight({ ...p, st: Math.min(p.maxSt, p.st + FIGHT_ST_GAIN) }, e, b.frozen));
  return out;
}

/**
 * 장면 한 화면을 처리한다. battle 과 player 를 직접 바꾸고, 보여줄 문장과 결과, 연습한 기술을 돌려준다.
 * 첫 화면(scene 1): opening 이면 sneak / ambush / fight, 아니면 fight / flee. 둘 다 spell·item 을 받는다.
 * 둘째 화면(scene 2, 밀렸을 때): press / flee / spell / item. 둘째 화면은 반드시 싸움을 끝낸다.
 * 쓸 수 없거나 기력·마력이 모자라면 화면을 넘기지 않는다.
 */
export function sceneTurn(
  b: Battle,
  p: Player,
  action: BattleAction,
  rng: Rng,
  index = 0,
  ally?: Ally,
  night = false,
  ctx: SceneCtx = {},
): TurnResult {
  const e = b.enemy;
  const foe = FOES[e.id];
  /** 맞섰을 때 결과 글: 적 고유 글과 공통 글을 섞어 쓴다 (같은 적을 여러 번 만나도 덜 같게) */
  const told = (tier: SceneTier, common: (name: string) => string) => (foe && rng.next() < 0.6 ? foe.fight[tier] : common(e.name));
  const lines: string[] = [];
  const train: Partial<Record<SkillId, number>> = {};
  const add = (s: SkillId, n: number) => n > 0 && (train[s] = (train[s] ?? 0) + n);
  const noTurn = (line: string): TurnResult => ({ lines: [line], outcome: "ongoing", train: {} });
  const second = b.scene === 2;
  const ongoing = (): TurnResult => ({ lines, outcome: "ongoing", train });

  /** 체력을 잃는다. 이르사가 곁에 있으면 가끔 대신 맞고, 맞은 뒤 상처를 돌본다 */
  const lose = (n: number, hit: number) => {
    if (n <= 0) return;
    const atAlly = ally?.takeHit(e, rng);
    if (atAlly) {
      lines.push(...atAlly);
      n = Math.max(0, n - hit);
    }
    if (n <= 0) return;
    p.hp -= n;
    lines.push(SCENE_TEXT.loss(n));
    if (p.hp > 0 && ally) lines.push(...ally.mend(p, n));
  };

  /** 피해를 조금 흔들고, 한 화면 상한(최대 체력 비율 cap)을 넘지 않게 한다 */
  const spread = (n: number, cap: number) =>
    n <= 0 ? 0 : Math.max(1, Math.min(Math.ceil(p.maxHp * cap), Math.round(n * (1 + SCENE.spread * (rng.next() * 2 - 1)))));

  const win = (): TurnResult => {
    if (p.hp <= 0) return ongoing();
    const gold = rng.int(e.gold[0], e.gold[1]);
    p.gold += gold;
    lines.push(BATTLE_TEXT.won(e.name, gold));
    return { lines, outcome: "won", train };
  };

  /** 밀렸다: 둘째 화면으로 */
  const pushedBack = (n: number, hit: number): TurnResult => {
    delete b.opening;
    b.scene = 2;
    lose(n, hit);
    if (p.hp > 0) lines.push(SCENE_TEXT.secondAsk(e.name));
    return ongoing();
  };

  /** 쓴 기력과 휘두른 만큼 무기술, 맞은 만큼 방어가 오른다 */
  const spend = (r: FightRead, n: number, share = 1) => {
    const power = Math.ceil(r.power * share);
    p.st -= Math.min(p.st, power * POWER_COST);
    add("weapon", Math.round((r.k + power) * SCENE.train));
    add("block", Math.round(Math.max(1, n / r.hit) * SCENE.train));
  };

  /** 맞선다 (첫 화면): 세 단계로 갈린다 */
  const engage = (bonus = 0): TurnResult => {
    const r = readFight(p, e, b.frozen);
    delete b.frozen;
    const tier = rollTier(fightOdds(p, r, bonus), rng);
    if (tier === "pushed") {
      // 밀렸다: 적이 먼저 한 대 (덮치다 들킨 것보다는 덜 아프다)
      const n = Math.min(r.hit, Math.ceil(p.maxHp * SCENE.cap.pushed));
      add("block", Math.max(1, Math.round(n / r.hit)));
      lines.push(told("pushed", SCENE_TEXT.fightPushed));
      return pushedBack(n, r.hit);
    }
    const n = tier === "clean" ? 0 : spread(hurtBase(r), SCENE.cap.hurt);
    spend(r, n, tier === "clean" ? 0.5 : 1);
    lines.push(tier === "clean" ? told("clean", SCENE_TEXT.fightClean) : told("hurt", SCENE_TEXT.fightHurt));
    lose(n, r.hit);
    e.hp = 0;
    return win();
  };

  /** 밀어붙인다 (둘째 화면): 어느 단계든 끝을 본다. 나쁠수록 크게 다친다 */
  const press = (): TurnResult => {
    const r = readFight(p, e, b.frozen);
    delete b.frozen;
    const tier = rollTier(fightOdds(p, r), rng);
    const n = spread(hurtBase(r) * SCENE.press[tier], SCENE.cap.press[tier]);
    spend(r, n, tier === "clean" ? 0.5 : 1);
    // 글은 실제로 잃은 체력에 맞춘다 (약한 적에게 "피투성이"가 되지 않게)
    const felt: SceneTier = n <= p.maxHp * SCENE.felt[0] ? "clean" : n <= p.maxHp * SCENE.felt[1] ? "hurt" : "pushed";
    lines.push(SCENE_TEXT.press[felt](e.name));
    lose(n, r.hit);
    e.hp = 0;
    return win();
  };

  /** 이어서 판정한다: 첫 화면이면 맞서고, 둘째 화면이면 밀어붙인다 */
  const follow = (): TurnResult => (e.hp <= 0 ? win() : second ? press() : engage());

  switch (action) {
    case "sneak":
    case "ambush": {
      if (!b.opening || second) return noTurn(BATTLE_TEXT.noItem);
      if (action === "ambush" && p.st < AMBUSH_COST) return noTurn(SCENE_TEXT.ambushNoStamina);
      if (action === "ambush") p.st -= AMBUSH_COST;
      const ok = rng.next() < sneakChance(p, night);
      add("sneak", ok ? 3 : 1);
      const hit = Math.max(1, e.atk - defenseOf(p));
      if (action === "sneak") {
        if (ok) {
          lines.push(SCENE_TEXT.sneaked(e.name));
          return { lines, outcome: "sneaked", train };
        }
        lines.push(SCENE_TEXT.sneakSpotted(e.name));
        return pushedBack(hit, hit);
      }
      if (!ok) {
        // 들켰다: 빈틈이 커서 크게 다친다
        lines.push(SCENE_TEXT.ambushSpotted(e.name));
        return pushedBack(Math.min(Math.ceil(hit * AMBUSH_FAIL_MULT), Math.ceil(p.maxHp * SCENE.cap.pushed)), hit);
      }
      delete b.opening;
      const dmg = damage(attackOf(p) * AMBUSH_MULT, e.def, rng);
      e.hp = Math.max(0, e.hp - dmg);
      add("weapon", 2);
      if (e.hp <= 0) {
        lines.push(SCENE_TEXT.ambushClean(e.name));
        return win();
      }
      lines.push(SCENE_TEXT.ambushHit(e.name));
      return engage(SCENE.ambushBonus);
    }
    case "fight": {
      if (second) return noTurn(BATTLE_TEXT.noItem);
      delete b.opening;
      const gain = Math.min(FIGHT_ST_GAIN, p.maxSt - p.st);
      p.st += gain;
      return engage();
    }
    case "press":
      if (!second) return noTurn(BATTLE_TEXT.noItem);
      return press();
    case "trick": {
      // 넷째 줄 (05 S2): 내고, 판정하고, 세 단계로 갈린다
      const found = trickOf(b, p, ctx);
      if (!found) return noTurn(BATTLE_TEXT.noItem);
      if (!found.usable) return noTurn(SCENE_TEXT.cannotPay);
      const t = found.trick;
      const pay = t.pay ?? {};
      if (pay.gold) p.gold -= pay.gold;
      if (pay.st) p.st -= pay.st;
      if (pay.mp) p.mp -= pay.mp;
      if (pay.item) p.bag.splice(p.bag.indexOf(pay.item), 1);
      delete b.opening;
      const tier = rollTier(trickOdds(p, t), rng);
      if (t.skill) add(t.skill, tier === "clean" ? 3 : 1);
      if (t.needs?.rune) add("destruction", RUNE_PRACTICE);
      lines.push(t.text[tier]);
      const hit = Math.max(1, e.atk - defenseOf(p));
      if (tier === "pushed") return pushedBack(hit, hit);
      if (tier === "hurt") {
        if (t.hurtGold) {
          const g = Math.min(p.gold, t.hurtGold);
          p.gold -= g;
          if (g > 0) lines.push(SCENE_TEXT.goldLoss(g));
        } else lose(hit, hit);
      }
      if (t.end === "passed") return p.hp > 0 ? { lines, outcome: "sneaked", train } : ongoing();
      e.hp = 0;
      return win();
    }
    case "flee": {
      if (b.opening) return noTurn(BATTLE_TEXT.noItem);
      const hit = Math.max(1, e.atk - defenseOf(p));
      const breath = p.st >= FLEE_COST;
      if (breath) p.st -= FLEE_COST;
      add("sneak", 1);
      if (breath && rng.next() < Math.max(FLEE_CHANCE, sneakChance(p, night))) {
        lines.push(SCENE_TEXT.fled(e.name));
        return { lines, outcome: "fled", train };
      }
      lines.push(SCENE_TEXT.fledHurt(e.name));
      lose(Math.ceil(hit * SCENE.fleeHit), hit);
      return { lines, outcome: p.hp > 0 ? "fled" : "ongoing", train };
    }
    case "spell": {
      const rune = p.runes[index];
      if (!rune) return noTurn(BATTLE_TEXT.noItem);
      const cast = castRune(p, rune, b);
      if (!cast.ok) return noTurn(cast.lines[0]);
      if (cast.skill) add(cast.skill, RUNE_PRACTICE);
      delete b.opening;
      lines.push(...cast.lines);
      return follow();
    }
    case "item": {
      const used = useItem(p, index, e);
      if (!used) return noTurn(BATTLE_TEXT.noItem);
      lines.push(...used.lines);
      if (used.fled) return { lines, outcome: "fled", train };
      delete b.opening;
      return follow();
    }
    default:
      return noTurn(BATTLE_TEXT.noItem);
  }
}
