// 턴제 전투 (3단계). 05 S1부터 우두머리·스토리 보스·오프닝 튜토리얼에만 쓴다. 일반 싸움은 장면 (core/scene.ts).
// 턴제 전투. 공격 / 강타 / 방어 / 룬 / 아이템 / 도망. 적은 지역마다 다르다 (data/regions.ts).
// 강타와 도망은 기력을, 룬은 마력을 쓴다 (F3). 전투 중에는 기력·마력이 차지 않는다.
// 적이 아직 나를 못 봤으면(opening) 먼저 몰래 지나가기 / 기습 / 맞서기 중에 고른다 (F4 은신).
// 적은 플레이어 레벨에 맞춰 강해진다 (F4). 한 턴에 쓴 기술은 train 으로 돌려주고, game.ts 가 올린다.
// 화면과 분리된 순수 로직: 시뮬레이션에서 그대로 돌린다.

import { BATTLE_TEXT, BOSS_TEXT, SNEAK_TEXT, WORD_TEXT } from "../content/text";
import { BOSSES, type Boss } from "../data/bosses";
import { ELITES } from "../data/elites";
import { enemyById, REGIONS, type EnemyDef } from "../data/regions";
import { itemDef } from "../data/items";
import { useItem } from "./items";
import { weave } from "./letters";
import { castRune, RUNE_PRACTICE } from "./magic";
import { attackOf, defenseOf } from "./player";
import { sneakChance } from "./skills";
import type { Rng } from "./rng";
import type { Battle, BattleAction, Enemy, Player, RegionId, SkillId, WeaveId } from "./types";

/** [임시값] 도망 성공 확률 */
export const FLEE_CHANCE = 0.5;

/** [임시값] 강타: 기력 소모와 공격력 배율. 도망: 기력 소모 */
export const POWER_COST = 4;
export const POWER_MULT = 1.8;
export const FLEE_COST = 3;

/** [임시값] 기습: 기력 소모, 성공 때 공격력 배율 (방어 무시는 아님), 들켰을 때 적 반격 배율 */
export const AMBUSH_COST = 3;
export const AMBUSH_MULT = 2;
export const AMBUSH_FAIL_MULT = 1.5;

/** [임시값] 맞선다: 정면으로 자세를 잡으며 회복하는 기력 */
export const FIGHT_ST_GAIN = 2;

/**
 * [임시값] 우두머리 (05 S3, data/bosses.ts).
 * every: 고유 행동 주기 (적의 차례 every 번에 한 번. 바로 앞 차례에 예고한다).
 * counter: 예고한 일격(heavy·double)을 막아 낸 뒤 다음 공격 배율 (빈틈).
 * heavy: 크게 내려칠 때 배율. summon: 부하 한 대의 공격 비율, minionTurns: 부하가 거드는 차례 수. brace: 몸을 굳힌 동안 받는 피해 비율.
 * 약점: fire 는 불 피해 배율, frost 는 더 멈추는 턴, ambush 는 기습 배율, power 는 강타 배율.
 */
export const BOSS = { every: 4, heavy: 1.6, summon: 0.4, minionTurns: 2, brace: 0.4, counter: 1.5, fire: 1.5, frost: 1, ambush: 3, power: 1.4 };

/** 이 싸움의 우두머리 정의 (우두머리전이고 data/bosses.ts 에 있을 때만) */
export const bossOf = (b: Battle): Boss | undefined => (b.chief ? BOSSES[b.enemy.id] : b.elite ? eliteById(b.enemy.id) : undefined);

/** 정예 적 정의 */
export const eliteById = (id: string) => Object.values(ELITES).find((e) => e.id === id);

/** region 지역의 정예 적과 마주친다 (05 S4). 아직 나를 못 봤다: 몰래 지나갈 수도 있다. 우두머리만큼 세다 */
export function startElite(region: RegionId, level = 1): Battle {
  return { enemy: makeEnemy(ELITES[region], level, true), elite: true, opening: true };
}

/**
 * [임시값] 적은 플레이어 레벨에 맞춰 강해진다 (지역과는 상관없다, docs/game.md 전투).
 * 레벨 knee 까지는 한 레벨마다 체력·공격·골드가 early 씩, 그 뒤로는 late 씩 오른다.
 * 초반에는 적이 빨리 따라와 긴장이 남고, 후반에는 천천히 따라와 레벨이 오를수록 조금씩 쉬워진다 (F8 시뮬레이션).
 * defEvery 레벨마다 방어가 1 오른다.
 */
export const ENEMY_LEVEL = { early: 0.2, late: 0.08, knee: 6, defEvery: 4 };

/** level 레벨 플레이어가 만나는 적에게 곱할 배율 */
export function enemyScale(level: number): number {
  const up = Math.max(0, level - 1);
  const early = Math.min(up, ENEMY_LEVEL.knee - 1);
  const late = Math.max(0, up - (ENEMY_LEVEL.knee - 1));
  return 1 + ENEMY_LEVEL.early * early + ENEMY_LEVEL.late * late;
}

/** 지역 적 가운데 가중치로 하나를 골라 장면 싸움을 연다 (05 S1). 적은 아직 나를 못 봤다 (opening) */
export function startBattle(rng: Rng, region: RegionId, level = 1): Battle {
  const pool = REGIONS[region].enemies;
  let roll = rng.next() * pool.reduce((sum, e) => sum + e.weight, 0);
  const def = pool.find((e) => (roll -= e.weight) < 0) ?? pool[pool.length - 1];
  return { enemy: makeEnemy(def, level), opening: true, scene: 1 };
}

/**
 * [임시값] 우두머리(던전·고정 장소의 끝 적)는 레벨 from 위로 한 레벨마다 체력 hp, 공격 atk 배씩 더 세진다 (최대 max 레벨 몫).
 * 03 G10: 이름 있는 장비·동료·옛 글자가 들어온 뒤 중·후반이 너무 쉬워져서. 초반은 그대로 둔다 (30걸음 안 죽음을 지키려고).
 * 오프닝 튜토리얼 우두머리는 빼고 (data/opening.ts 는 makeEnemy 를 chief 없이 부른다).
 */
export const CHIEF_BOOST = { hp: 0.06, atk: 0.04, from: 5, max: 6 };

/** level 레벨에서 우두머리에게 곱할 [체력, 공격] 배율 */
export function chiefBoost(level: number): [number, number] {
  const up = Math.min(CHIEF_BOOST.max, Math.max(0, level - CHIEF_BOOST.from));
  return [1 + CHIEF_BOOST.hp * up, 1 + CHIEF_BOOST.atk * up];
}

/** 정해진 적으로 장면 싸움을 연다 (이벤트가 고른 적: 이미 마주친 상태라 opening 없음) */
export function startBattleWith(id: string, level = 1): Battle {
  return { enemy: makeEnemy(enemyById(id), level), scene: 1 };
}

/** 적 정의 → 이번 전투의 적. 플레이어 레벨에 맞춰 강해진다. chief 면 우두머리 몫만큼 더 세다 */
export function makeEnemy(def: EnemyDef, level: number, chief = false): Enemy {
  const m = enemyScale(level);
  const [bh, ba] = chief ? chiefBoost(level) : [1, 1];
  const maxHp = Math.ceil(def.maxHp * m * bh);
  return {
    id: def.id,
    name: def.name,
    hp: maxHp,
    maxHp,
    atk: Math.ceil(def.atk * m * ba),
    def: def.def + Math.floor(Math.max(0, level - 1) / ENEMY_LEVEL.defEvery),
    // 골드는 레벨을 따라 오르지 않는다 (F8: 골드가 너무 남아서)
    gold: def.gold,
  };
}

/** [임시값] 방어 행동 때 받는 피해 비율. 한손 무기는 잘 막고, 양손 무기는 잘 못 막는다 */
export const GUARD_RATE = { one: 0.34, two: 0.67, none: 0.5 };

export function guardRate(p: Player): number {
  return p.weapon ? GUARD_RATE[itemDef(p.weapon).hand!] : GUARD_RATE.none;
}

/** 공격력 - 방어력 ±1, 최소 1 */
export function damage(atk: number, def: number, rng: Rng): number {
  return Math.max(1, atk - def + rng.int(-1, 1));
}

/**
 * 곁에서 거드는 동료 (03 G7, core/companion.ts 가 만든다). 직접 치지는 않는다.
 * help: 내 행동 뒤, 적의 차례 전에 거든다 (몇 턴에 한 번). takeHit: 적이 나 대신 동료를 치면 그 문장, 아니면 null.
 */
export interface Ally {
  help(b: Battle, p: Player, rng: Rng): string[];
  takeHit(e: Enemy, rng: Rng): string[] | null;
  /** 장면 싸움 (core/scene.ts): lost 만큼 다친 뒤 상처를 돌본다 (05 S1: 이르사는 다침을 줄인다) */
  mend(p: Player, lost: number): string[];
}

/** sneaked = 몰래 지나감 (싸움 없이 끝남, 보상 없음) */
export type TurnOutcome = "ongoing" | "won" | "fled" | "sneaked";

export interface TurnResult {
  lines: string[];
  outcome: TurnOutcome;
  /** 이 턴에 연습한 기술과 양 */
  train: Partial<Record<SkillId, number>>;
}

/** [임시값] 기술 연습량: 맞히면 무기술, 맞으면 방어(막고 맞으면 더), 은신은 성공하면 많이 */
export const PRACTICE = { hit: 1, powerHit: 2, struck: 1, guarded: 2, sneakOk: 3, sneakFail: 1 };

/**
 * 한 턴을 처리한다. battle 과 player 를 직접 바꾸고, 보여줄 문장과 결과, 연습한 기술을 돌려준다.
 * action 이 "item" 이면 index 번 짐을, "spell" 이면 index 번 룬을 쓴다.
 * 쓸 수 없거나 기력·마력이 모자라면 턴을 쓰지 않는다 (적도 움직이지 않는다).
 * opening 중에는 sneak / ambush / fight 만 받는다. 우두머리(chief)는 몰래 지나갈 수 없다.
 * "word" 는 word 능력을 엮는다 (싸움마다 한 번, 03 G9). 엮을 수 있는지는 부르는 쪽이 본다.
 */
export function battleTurn(
  b: Battle,
  p: Player,
  action: BattleAction,
  rng: Rng,
  index = 0,
  ally?: Ally,
  word?: WeaveId,
  night = false,
): TurnResult {
  const e = b.enemy;
  const lines: string[] = [];
  const train: Partial<Record<SkillId, number>> = {};
  const add = (s: SkillId, n: number) => (train[s] = (train[s] ?? 0) + n);
  let guarding = false;
  const noTurn = (line: string): TurnResult => ({ lines: [line], outcome: "ongoing", train: {} });

  /** 쓰러뜨렸다: 골드를 받고 이긴다 */
  const win = (): TurnResult => {
    const gold = rng.int(e.gold[0], e.gold[1]);
    p.gold += gold;
    lines.push(BATTLE_TEXT.won(e.name, gold));
    return { lines, outcome: "won", train };
  };

  const boss = bossOf(b);
  /** 예고한 고유 행동이 꺾였다 (얼음·족쇄·멎은 숨) */
  const broke = () => {
    if (!b.charge) return;
    delete b.charge;
    lines.push(BOSS_TEXT.broken(e.name));
  };

  /** 나를 한 번 친다. 막고 있으면 덜 맞는다. 맞으면 방어 기술이 오른다 */
  const strike = (atk: number) => {
    let dmg = damage(atk, defenseOf(p), rng);
    if (guarding) dmg = Math.ceil(dmg * guardRate(p));
    p.hp -= dmg;
    add("block", guarding ? PRACTICE.guarded : PRACTICE.struck);
    return dmg;
  };

  /** 우두머리의 고유 행동 (05 S3) */
  const signature = () => {
    delete b.charge;
    // 예고한 일격을 막아 내면 빈틈이 생긴다
    if (guarding && (boss!.move === "heavy" || boss!.move === "double")) b.opened = true;
    switch (boss!.move) {
      case "heavy":
        lines.push(BOSS_TEXT.heavy(e.name, strike(Math.ceil(e.atk * BOSS.heavy))));
        break;
      case "double": {
        const first = strike(e.atk);
        lines.push(BOSS_TEXT.double(e.name, first, strike(e.atk)));
        break;
      }
      case "summon":
        b.minion = BOSS.minionTurns;
        lines.push(BOSS_TEXT.summon(boss!.minion ?? "부하"));
        break;
      case "brace":
        b.braced = true;
        lines.push(BOSS_TEXT.brace(e.name));
    }
  };

  /** 적의 차례. 얼어 있으면 건너뛴다. 맞으면 방어 기술이 오른다. atkMult 는 기습 실패 반격 배율 */
  const enemyTurn = (atkMult = 1): TurnResult => {
    if (b.frozen) {
      b.frozen--;
      lines.push(BATTLE_TEXT.frozen(e.name));
      broke();
      return { lines, outcome: "ongoing", train };
    }
    // 불타는 족쇄: 묶인 동안 움직이지 못하고 탄다
    if (b.bound) {
      b.bound--;
      const burn = Math.min(e.hp, b.burn ?? 0);
      e.hp -= burn;
      lines.push(WORD_TEXT.bound(e.name, burn));
      broke();
      return e.hp <= 0 ? win() : { lines, outcome: "ongoing", train };
    }
    // 부하는 불려 나온 다음 차례부터 거든다
    const summoned = boss?.move === "summon" && b.charge === true && !b.still;
    if (boss && b.charge) {
      // 멎은 숨이면 예고한 일격도 비껴간다
      if (b.still) {
        b.still--;
        lines.push(WORD_TEXT.slipped(e.name));
        broke();
      } else signature();
    } else {
      const atAlly = ally?.takeHit(e, rng);
      if (atAlly) lines.push(...atAlly);
      else if (b.still) {
        // 멎은 숨: 나를 노린 공격이 비껴간다
        b.still--;
        lines.push(WORD_TEXT.slipped(e.name));
      } else {
        const atk = atkMult === 1 ? e.atk : Math.ceil(e.atk * atkMult);
        lines.push(BATTLE_TEXT.hit(e.name, strike(atk)));
      }
    }
    if (b.opened && p.hp > 0) lines.push(BOSS_TEXT.opened(e.name));
    // 불러낸 부하도 한 대씩 친다
    if (b.minion && p.hp > 0 && !summoned) {
      b.minion--;
      lines.push(BOSS_TEXT.minionHit(boss?.minion ?? "부하", strike(Math.max(1, Math.ceil(e.atk * BOSS.summon)))));
    }
    // 다음 차례의 고유 행동을 예고한다
    if (boss && !b.charge && p.hp > 0) {
      b.beat = (b.beat ?? 0) + 1;
      if (b.beat >= BOSS.every - 1) {
        b.beat = 0;
        b.charge = true;
        lines.push(boss.warn ?? BOSS_TEXT.warn[boss.move](e.name));
      }
    }
    return { lines, outcome: "ongoing", train };
  };

  /** 몸을 굳힌 우두머리는 덜 맞는다 (한 번). 막아 낸 뒤 빈틈이면 더 맞는다 (한 번) */
  const hurtEnemy = (dmg: number) => {
    if (b.opened) {
      delete b.opened;
      dmg = Math.ceil(dmg * BOSS.counter);
    }
    if (b.braced) {
      delete b.braced;
      dmg = Math.max(1, Math.ceil(dmg * BOSS.brace));
      lines.push(BOSS_TEXT.braced(e.name));
    }
    e.hp = Math.max(0, e.hp - dmg);
    return dmg;
  };

  /** 불에 약한 우두머리는 불 피해를 더 입는다 */
  const burnWeak = (dealt: number) => {
    if (dealt <= 0 || e.hp <= 0) return;
    const more = Math.min(e.hp, Math.ceil(dealt * (BOSS.fire - 1)));
    e.hp -= more;
    lines.push(BOSS_TEXT.weak.fire(e.name, more));
  };

  if (b.opening) {
    if (action !== "sneak" && action !== "ambush" && action !== "fight") return noTurn(BATTLE_TEXT.noItem);
    if (action === "sneak" && b.chief) return noTurn(BATTLE_TEXT.noItem);
    if (action === "ambush" && p.st < AMBUSH_COST) return noTurn(SNEAK_TEXT.ambushNoStamina);
    delete b.opening;
    if (action === "fight") {
      const gain = Math.min(FIGHT_ST_GAIN, p.maxSt - p.st);
      p.st += gain;
      lines.push(SNEAK_TEXT.fight(e.name, gain));
      return { lines, outcome: "ongoing", train };
    }
    if (action === "ambush") p.st -= AMBUSH_COST;
    const ok = rng.next() < sneakChance(p, night);
    add("sneak", ok ? PRACTICE.sneakOk : PRACTICE.sneakFail);
    if (ok && action === "sneak") {
      lines.push(SNEAK_TEXT.sneaked(e.name));
      return { lines, outcome: "sneaked", train };
    }
    if (ok) {
      // 기습: 반격 없이 한 번 크게 친다
      const weak = boss?.weak === "ambush";
      const dmg = damage(attackOf(p) * (weak ? BOSS.ambush : AMBUSH_MULT), e.def, rng);
      e.hp = Math.max(0, e.hp - dmg);
      add("weapon", PRACTICE.powerHit);
      lines.push(SNEAK_TEXT.ambushed(e.name, dmg));
      if (weak) lines.push(BOSS_TEXT.weak.ambush(e.name));
      return e.hp <= 0 ? win() : { lines, outcome: "ongoing", train };
    }
    // 들켰다: 기습 실패는 빈틈이 커서 적이 더 세게 친다
    if (action === "ambush") {
      lines.push(SNEAK_TEXT.ambushSpotted(e.name));
      return enemyTurn(AMBUSH_FAIL_MULT);
    }
    lines.push(SNEAK_TEXT.spotted(e.name));
    return enemyTurn();
  }

  switch (action) {
    case "attack": {
      const dmg = hurtEnemy(damage(attackOf(p), e.def, rng));
      add("weapon", PRACTICE.hit);
      lines.push(BATTLE_TEXT.attack(e.name, dmg));
      break;
    }
    case "power": {
      if (p.st < POWER_COST) return noTurn(BATTLE_TEXT.noStamina);
      p.st -= POWER_COST;
      const weak = boss?.weak === "power";
      const dmg = hurtEnemy(damage(Math.ceil(attackOf(p) * POWER_MULT * (weak ? BOSS.power : 1)), e.def, rng));
      add("weapon", PRACTICE.powerHit);
      lines.push(BATTLE_TEXT.power(e.name, dmg));
      if (weak) lines.push(BOSS_TEXT.weak.power(e.name));
      break;
    }
    case "guard":
      guarding = true;
      lines.push(BATTLE_TEXT.guard);
      break;
    case "spell": {
      const rune = p.runes[index];
      if (!rune) return noTurn(BATTLE_TEXT.noItem);
      const before = e.hp;
      const wasFrozen = b.frozen ?? 0;
      const cast = castRune(p, rune, b);
      if (!cast.ok) return noTurn(cast.lines[0]);
      if (cast.skill) add(cast.skill, RUNE_PRACTICE);
      lines.push(...cast.lines);
      if (boss?.weak === "fire" && rune === "fire") burnWeak(before - e.hp);
      if (boss?.weak === "frost" && (b.frozen ?? 0) > wasFrozen) {
        b.frozen = (b.frozen ?? 0) + BOSS.frost;
        lines.push(BOSS_TEXT.weak.frost(e.name));
      }
      break;
    }
    case "item": {
      const before = e.hp;
      const used = useItem(p, index, e);
      if (!used) return noTurn(BATTLE_TEXT.noItem);
      lines.push(...used.lines);
      if (used.fled) return { lines, outcome: "fled", train };
      if (boss?.weak === "fire" && e.hp < before) burnWeak(before - e.hp);
      break;
    }
    case "word":
      if (!word) return noTurn(BATTLE_TEXT.noItem);
      if (b.word) return noTurn(WORD_TEXT.used);
      b.word = true;
      lines.push(...weave(b, p, word, rng));
      break;
    case "flee":
      if (p.st < FLEE_COST) return noTurn(BATTLE_TEXT.fleeNoStamina);
      p.st -= FLEE_COST;
      if (rng.next() < FLEE_CHANCE) {
        lines.push(BATTLE_TEXT.fled);
        return { lines, outcome: "fled", train };
      }
      lines.push(BATTLE_TEXT.fleeFailed);
      break;
    default:
      return noTurn(BATTLE_TEXT.noItem);
  }

  // 공격이나 룬·기름 단지·옛 글자로 쓰러뜨렸으면 반격 없이 승리
  if (e.hp <= 0) return win();
  // 동료는 내 행동과 적의 차례 사이에 거든다
  b.turns = (b.turns ?? 0) + 1;
  if (ally) lines.push(...ally.help(b, p, rng));
  return enemyTurn();
}
