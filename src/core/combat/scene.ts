// 일반 싸움 장면 실행(최대 두 화면). 확률·어림·넷째 줄 계산은 core/combat/scene-odds.ts.

import { BATTLE_TEXT, SCENE_TEXT } from "../../content/combat";
import { FOES } from "../../data/foes";
import type { FrameCue } from "../../shared/cues";
import type { BattleAction, SkillId } from "../../shared/ids";
import type { Battle, Player } from "../../shared/state";
import { useItem } from "../character/items";
import { castRune, RUNE_PRACTICE } from "../character/magic";
import { attackOf, defenseOf } from "../character/player";
import { sneakChance } from "../character/skills";
import type { Rng } from "../infra/rng";
import {
  AMBUSH_COST,
  AMBUSH_FAIL_MULT,
  AMBUSH_MULT,
  damage,
  FIGHT_ST_GAIN,
  FLEE_CHANCE,
  FLEE_COST,
  POWER_COST,
  type Ally,
  type TurnResult,
} from "./rules";
import {
  fightOdds,
  hurtBase,
  readFight,
  rollTier,
  SCENE,
  trickOdds,
  trickOf,
  type FightRead,
  type SceneCtx,
  type SceneTier,
} from "./scene-odds";

/** 장면 싸움 한 화면 처리. 쓸 수 없거나 자원이 모자라면 화면을 넘기지 않는다. */
export function sceneTurn(
  b: Battle,
  p: Player,
  action: BattleAction,
  rng: Rng,
  index = 0,
  ally?: Ally,
  ctx: SceneCtx = {},
  onLine?: (line: string, cue?: FrameCue) => void,
): TurnResult {
  const e = b.enemy;
  const foe = FOES[e.id];
  const told = (tier: SceneTier, common: (name: string) => string) =>
    foe && rng.next() < 0.6 ? foe.fight[tier] : common(e.name);
  const lines: string[] = [];
  const train: Partial<Record<SkillId, number>> = {};
  const add = (s: SkillId, n: number) => n > 0 && (train[s] = (train[s] ?? 0) + n);
  const emit = (line: string, cue?: FrameCue) => {
    lines.push(line);
    onLine?.(line, cue);
  };
  const noTurn = (line: string): TurnResult => {
    emit(line);
    return { lines, outcome: "ongoing", train: {} };
  };
  const second = b.scene === 2;
  const ongoing = (): TurnResult => ({ lines, outcome: "ongoing", train });

  const lose = (n: number, hit: number) => {
    if (n <= 0) return;
    const atAlly = ally?.takeHit(e, rng, (l) => emit(l));
    if (atAlly) n = Math.max(0, n - hit);
    if (n > 0) {
      if (ally) {
        const chilled = ally.chillHit(e, n);
        n = chilled.reduced;
        for (const l of chilled.lines) emit(l);
      }
      p.hp -= n;
      emit(SCENE_TEXT.loss(n));
    }
    if (p.hp > 0 && ally) for (const l of ally.siphonSelf(e)) emit(l);
  };

  const spread = (n: number, cap: number) =>
    n <= 0
      ? 0
      : Math.max(1, Math.min(Math.ceil(p.maxHp * cap), Math.round(n * (1 + SCENE.spread * (rng.next() * 2 - 1)))));

  const win = (): TurnResult => {
    if (p.hp <= 0) return ongoing();
    const gold = rng.int(e.gold[0], e.gold[1]);
    p.gold += gold;
    emit(BATTLE_TEXT.won(e.name, gold), { enemy: "hidden" });
    return { lines, outcome: "won", train };
  };

  const pushedBack = (n: number, hit: number): TurnResult => {
    delete b.opening;
    b.scene = 2;
    lose(n, hit);
    if (p.hp > 0) emit(SCENE_TEXT.secondAsk(e.name));
    return ongoing();
  };

  const spend = (r: FightRead, n: number, share = 1) => {
    const power = Math.ceil(r.power * share);
    p.st -= Math.min(p.st, power * POWER_COST);
    add("weapon", Math.round((r.k + power) * SCENE.train));
    add("block", Math.round(Math.max(1, n / r.hit) * SCENE.train));
  };

  const engage = (bonus = 0): TurnResult => {
    const r = readFight(p, e, b.frozen);
    delete b.frozen;
    const tier = rollTier(fightOdds(p, r, bonus + (ally?.sceneBonus() ?? 0)), rng);
    if (tier === "pushed") {
      const n = Math.min(r.hit, Math.ceil(p.maxHp * SCENE.cap.pushed));
      add("block", Math.max(1, Math.round(n / r.hit)));
      delete b.opening;
      b.scene = 2;
      emit(told("pushed", SCENE_TEXT.fightPushed));
      return pushedBack(n, r.hit);
    }
    const n = tier === "clean" ? 0 : spread(hurtBase(r), SCENE.cap.hurt);
    spend(r, n, tier === "clean" ? 0.5 : 1);
    e.hp = 0;
    emit(tier === "clean" ? told("clean", SCENE_TEXT.fightClean) : told("hurt", SCENE_TEXT.fightHurt));
    lose(n, r.hit);
    return win();
  };

  const press = (): TurnResult => {
    const r = readFight(p, e, b.frozen);
    delete b.frozen;
    const tier = rollTier(fightOdds(p, r, ally?.sceneBonus() ?? 0), rng);
    const n = spread(hurtBase(r) * SCENE.press[tier], SCENE.cap.press[tier]);
    spend(r, n, tier === "clean" ? 0.5 : 1);
    const felt: SceneTier = n <= p.maxHp * SCENE.felt[0] ? "clean" : n <= p.maxHp * SCENE.felt[1] ? "hurt" : "pushed";
    e.hp = 0;
    emit(SCENE_TEXT.press[felt](e.name));
    lose(n, r.hit);
    return win();
  };

  const follow = (): TurnResult => (e.hp <= 0 ? win() : second ? press() : engage());

  switch (action) {
    case "sneak":
    case "ambush": {
      if (!b.opening || second) return noTurn(BATTLE_TEXT.noItem);
      if (action === "ambush" && p.st < AMBUSH_COST) return noTurn(SCENE_TEXT.ambushNoStamina);
      if (action === "ambush") p.st -= AMBUSH_COST;
      const ok = rng.next() < sneakChance(p);
      add("sneak", ok ? 3 : 1);
      const hit = Math.max(1, e.atk - defenseOf(p));
      if (action === "sneak") {
        if (ok) {
          // 몰래 지나가기 성공 줄에서는 적이 여전히 미발견 상태를 유지한다
          emit(SCENE_TEXT.sneaked(e.name));
          delete b.opening;
          return { lines, outcome: "sneaked", train };
        }
        delete b.opening;
        b.scene = 2;
        emit(SCENE_TEXT.sneakSpotted(e.name));
        return pushedBack(hit, hit);
      }
      if (!ok) {
        delete b.opening;
        b.scene = 2;
        emit(SCENE_TEXT.ambushSpotted(e.name));
        return pushedBack(Math.min(Math.ceil(hit * AMBUSH_FAIL_MULT), Math.ceil(p.maxHp * SCENE.cap.pushed)), hit);
      }
      delete b.opening;
      const dmg = damage(attackOf(p) * AMBUSH_MULT, e.def, rng);
      e.hp = Math.max(0, e.hp - dmg);
      add("weapon", 2);
      if (e.hp <= 0) {
        emit(SCENE_TEXT.ambushClean(e.name));
        return win();
      }
      emit(SCENE_TEXT.ambushHit(e.name));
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
      if (tier === "pushed") b.scene = 2;
      else if (t.end !== "passed") e.hp = 0;
      emit(t.text[tier]);
      const hit = Math.max(1, e.atk - defenseOf(p));
      if (tier === "pushed") return pushedBack(hit, hit);
      if (tier === "hurt") {
        if (t.hurtGold) {
          const g = Math.min(p.gold, t.hurtGold);
          p.gold -= g;
          if (g > 0) emit(SCENE_TEXT.goldLoss(g));
        } else lose(hit, hit);
      }
      if (t.end === "passed") return p.hp > 0 ? { lines, outcome: "sneaked", train } : ongoing();
      return win();
    }
    case "flee": {
      if (b.opening) return noTurn(BATTLE_TEXT.noItem);
      const hit = Math.max(1, e.atk - defenseOf(p));
      const breath = p.st >= FLEE_COST;
      if (breath) p.st -= FLEE_COST;
      add("sneak", 1);
      if (breath && rng.next() < Math.max(FLEE_CHANCE, sneakChance(p))) {
        emit(SCENE_TEXT.fled(e.name));
        return { lines, outcome: "fled", train };
      }
      emit(SCENE_TEXT.fledHurt(e.name));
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
      for (const l of cast.lines) emit(l);
      return follow();
    }
    case "item": {
      const used = useItem(p, index, e);
      if (!used) return noTurn(BATTLE_TEXT.noItem);
      for (const l of used.lines) emit(l);
      if (used.fled) return { lines, outcome: "fled", train };
      delete b.opening;
      return follow();
    }
    default:
      return noTurn(BATTLE_TEXT.noItem);
  }
}
