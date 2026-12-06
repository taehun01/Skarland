// 턴제 전투 한 턴: 공격 / 강타 / 방어 / 룬 / 아이템 / 도망 / 옛 글자. 우두머리·정예·스토리 보스·오프닝에 쓴다.
// 우두머리 고유 행동·약점·적 차례는 core/combat/boss-turn.ts, 일반 싸움 장면은 core/combat/scene.ts.

import { BATTLE_TEXT, BOSS_TEXT, SNEAK_TEXT } from "../../content/combat";
import { WORD_TEXT } from "../../content/character";
import { itemDef } from "../../data/items";
import type { WeaveId } from "../../data/letters";
import { useItem } from "../character/items";
import { weave } from "../character/letters";
import { castRune, RUNE_PRACTICE } from "../character/magic";
import { attackOf, type Player } from "../character/player";
import { sneakChance, type SkillId } from "../character/skills";
import type { Rng } from "../infra/rng";
import type { FrameCue } from "../timeline";
import { BOSS, bossOf, burnWeak, hurtEnemy, runEnemyTurn } from "./boss-turn";
import type { Enemy } from "./enemy";
import type { SceneAction } from "./scene-odds";

/** 공격 / 강타 / 방어 / 옛 글자는 턴제 전용, 나머지는 장면 싸움과 공용 */
export type BattleAction = "attack" | "power" | "guard" | "word" | SceneAction;

/** 진행 중인 전투 상태 */
export interface Battle {
  enemy: Enemy;
  /** 일반 싸움 장면 화면(1: 첫 화면, 2: 밀린 뒤 둘째 화면). 없으면 턴제 */
  scene?: 1 | 2;
  /** 던전 우두머리전이면 true */
  chief?: true;
  /** 길 위 정예 적(턴제) */
  elite?: true;
  /** 서리 룬에 얼어 남은 턴 */
  frozen?: number;
  /** 적이 아직 나를 못 봤다: 몰래 지나가기 / 기습 / 맞서기 */
  opening?: true;
  /** 맞선 뒤 지난 턴 수 */
  turns?: number;
  /** 이번 싸움에서 옛 글자를 이미 엮었다 */
  word?: true;
  /** 불타는 족쇄 남은 턴과 매 턴 화상 피해 */
  bound?: number;
  burn?: number;
  /** 멎은 숨 남은 회피 횟수 */
  still?: number;
  /** 우두머리 상태: 예고 / 차례 카운트 / 부하 남은 차례 / 굳힘 / 빈틈 */
  charge?: true;
  beat?: number;
  minion?: number;
  braced?: true;
  opened?: true;
  /** 이르사 서리 속박 재사용 대기 턴과 냉기 약화 */
  irsaBindCd?: number;
  chilled?: true;
}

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
  siphon(p: Player, e: Enemy, lost: number): string[];
  chillPush(p: Player, e: Enemy, lost: number): { reduced: number; lines: string[] };
}

type TurnOutcome = "ongoing" | "won" | "fled" | "sneaked";

export interface TurnResult {
  lines: string[];
  outcome: TurnOutcome;
  train: Partial<Record<SkillId, number>>;
}

/** [임시값] 기술 연습량 */
const PRACTICE = { hit: 1, powerHit: 2, struck: 1, guarded: 2, dodged: 2, sneakOk: 3, sneakFail: 1, fleeOk: 2, fleeFail: 1 };

/** 턴제 한 턴 처리. 사용할 수 없는 행동이나 자원 부족이면 턴을 쓰지 않는다. */
export function battleTurn(
  b: Battle,
  p: Player,
  action: BattleAction,
  rng: Rng,
  index = 0,
  ally?: Ally,
  word?: WeaveId,
  onLine?: (line: string, cue?: FrameCue) => void,
): TurnResult {
  const e = b.enemy;
  const boss = bossOf(b);
  const lines: string[] = [];
  const train: Partial<Record<SkillId, number>> = {};
  const add = (s: SkillId, n: number) => (train[s] = (train[s] ?? 0) + n);
  const emit = (line: string, cue?: FrameCue) => {
    lines.push(line);
    onLine?.(line, cue);
  };
  let guarding = false;
  const noTurn = (line: string): TurnResult => {
    emit(line);
    return { lines, outcome: "ongoing", train: {} };
  };

  const win = (): TurnResult => {
    const gold = rng.int(e.gold[0], e.gold[1]);
    p.gold += gold;
    emit(BATTLE_TEXT.won(e.name, gold), { enemy: "hidden" });
    return { lines, outcome: "won", train };
  };

  const enemyTurn = (atkMult = 1) =>
    runEnemyTurn({ b, p, boss, rng, ally, guarding, lines, emit, train, add, win, practice: PRACTICE }, atkMult);

  if (b.opening) {
    if (action !== "sneak" && action !== "ambush" && action !== "fight") return noTurn(BATTLE_TEXT.noItem);
    if (action === "sneak" && b.chief) return noTurn(BATTLE_TEXT.noItem);
    if (action === "ambush" && p.st < AMBUSH_COST) return noTurn(SNEAK_TEXT.ambushNoStamina);
    if (action === "fight") {
      delete b.opening;
      const gain = Math.min(FIGHT_ST_GAIN, p.maxSt - p.st);
      p.st += gain;
      emit(SNEAK_TEXT.fight(e.name, gain));
      return { lines, outcome: "ongoing", train };
    }
    if (action === "ambush") p.st -= AMBUSH_COST;
    const ok = rng.next() < sneakChance(p);
    add("sneak", ok ? PRACTICE.sneakOk : PRACTICE.sneakFail);
    if (ok && action === "sneak") {
      // 몰래 지나가기 성공 줄에서는 적이 여전히 미발견(어둡고 먼) 상태를 유지한다
      emit(SNEAK_TEXT.sneaked(e.name));
      delete b.opening;
      return { lines, outcome: "sneaked", train };
    }
    delete b.opening;
    if (ok) {
      const weak = boss?.weak === "ambush";
      const dmg = damage(attackOf(p) * (weak ? BOSS.ambush : AMBUSH_MULT), e.def, rng);
      e.hp = Math.max(0, e.hp - dmg);
      add("weapon", PRACTICE.powerHit);
      emit(SNEAK_TEXT.ambushed(e.name, dmg));
      if (weak) emit(BOSS_TEXT.weak.ambush(e.name));
      return e.hp <= 0 ? win() : { lines, outcome: "ongoing", train };
    }
    if (action === "ambush") {
      emit(SNEAK_TEXT.ambushSpotted(e.name));
      return enemyTurn(AMBUSH_FAIL_MULT);
    }
    emit(SNEAK_TEXT.spotted(e.name));
    return enemyTurn();
  }

  switch (action) {
    case "attack": {
      const dmg = hurtEnemy(b, damage(attackOf(p), e.def, rng), emit);
      add("weapon", PRACTICE.hit);
      emit(BATTLE_TEXT.attack(e.name, dmg));
      break;
    }
    case "power": {
      if (p.st < POWER_COST) return noTurn(BATTLE_TEXT.noStamina);
      p.st -= POWER_COST;
      const weak = boss?.weak === "power";
      const dmg = hurtEnemy(b, damage(Math.ceil(attackOf(p) * POWER_MULT * (weak ? BOSS.power : 1)), e.def, rng), emit);
      add("weapon", PRACTICE.powerHit);
      emit(BATTLE_TEXT.power(e.name, dmg));
      if (weak) emit(BOSS_TEXT.weak.power(e.name));
      break;
    }
    case "guard":
      guarding = true;
      emit(BATTLE_TEXT.guard);
      break;
    case "spell": {
      const rune = p.runes[index];
      if (!rune) return noTurn(BATTLE_TEXT.noItem);
      const before = e.hp;
      const wasFrozen = b.frozen ?? 0;
      const cast = castRune(p, rune, b);
      if (!cast.ok) return noTurn(cast.lines[0]);
      if (cast.skill) add(cast.skill, RUNE_PRACTICE);
      for (const l of cast.lines) emit(l);
      if (boss?.weak === "fire" && rune === "fire") burnWeak(b, before - e.hp, emit);
      if (boss?.weak === "frost" && (b.frozen ?? 0) > wasFrozen) {
        b.frozen = (b.frozen ?? 0) + BOSS.frost;
        emit(BOSS_TEXT.weak.frost(e.name));
      }
      break;
    }
    case "item": {
      const before = e.hp;
      const used = useItem(p, index, e);
      if (!used) return noTurn(BATTLE_TEXT.noItem);
      for (const l of used.lines) emit(l);
      if (used.fled) return { lines, outcome: "fled", train };
      if (boss?.weak === "fire" && e.hp < before) burnWeak(b, before - e.hp, emit);
      break;
    }
    case "word":
      if (!word) return noTurn(BATTLE_TEXT.noItem);
      if (b.word) return noTurn(WORD_TEXT.used);
      b.word = true;
      for (const l of weave(b, p, word, rng)) emit(l);
      break;
    case "flee": {
      if (p.st < FLEE_COST) return noTurn(BATTLE_TEXT.fleeNoStamina);
      p.st -= FLEE_COST;
      const ok = rng.next() < Math.max(FLEE_CHANCE, sneakChance(p));
      add("sneak", ok ? PRACTICE.fleeOk : PRACTICE.fleeFail);
      if (ok) {
        emit(BATTLE_TEXT.fled);
        return { lines, outcome: "fled", train };
      }
      emit(BATTLE_TEXT.fleeFailed);
      break;
    }
    default:
      return noTurn(BATTLE_TEXT.noItem);
  }

  if (e.hp <= 0) return win();
  b.turns = (b.turns ?? 0) + 1;
  if (ally) {
    for (const l of ally.help(b, p, rng)) emit(l);
    if (e.hp <= 0) return win();
  }
  return enemyTurn();
}
