// 턴제 전투의 우두머리·적 차례 처리: 고유 행동 예고·실행, 약점 피해, 방어 굳힘·빈틈 계산.

import { BATTLE_TEXT, BOSS_TEXT } from "../../content/combat";
import { WORD_TEXT } from "../../content/character";
import { BOSSES, type Boss } from "../../data/bosses";
import { ELITES } from "../../data/elites";
import type { FrameCue } from "../../shared/cues";
import type { SkillId } from "../../shared/ids";
import type { Battle, Player } from "../../shared/state";
import { defenseOf } from "../character/player";
import { dodgeChance } from "../character/skills";
import type { Rng } from "../infra/rng";
import { IRSA } from "../world/companion";
import { damage, guardRate, type Ally, type TurnResult } from "./rules";

/**
 * [임시값] 우두머리 규칙(data/bosses.ts).
 * every: 고유 행동 주기(바로 앞 차례에 예고). counter: 예고 일격 방어 후 빈틈 배율.
 * heavy: 강타 배율, summon/minionTurns: 부하 공격 비율/차례 수, brace: 굳힘 피해 비율.
 */
export const BOSS = {
  every: 4,
  heavy: 1.6,
  summon: 0.4,
  minionTurns: 2,
  brace: 0.4,
  counter: 1.5,
  fire: 1.5,
  frost: 1,
  ambush: 3,
  power: 1.4,
};

/** 이 싸움의 우두머리·정예 정의 */
export const bossOf = (b: Battle): Boss | undefined =>
  b.chief ? BOSSES[b.enemy.id] : b.elite ? Object.values(ELITES).find((e) => e.id === b.enemy.id) : undefined;

/** 몸을 굳힌 우두머리는 덜 맞고(1회), 막아 낸 뒤 빈틈이면 더 맞는다(1회) */
export function hurtEnemy(b: Battle, dmg: number, emit: (line: string, cue?: FrameCue) => void): number {
  const e = b.enemy;
  if (b.opened) {
    delete b.opened;
    dmg = Math.ceil(dmg * BOSS.counter);
  }
  if (b.braced) {
    delete b.braced;
    dmg = Math.max(1, Math.ceil(dmg * BOSS.brace));
    emit(BOSS_TEXT.braced(e.name));
  }
  e.hp = Math.max(0, e.hp - dmg);
  return dmg;
}

/** 불에 약한 우두머리의 추가 피해 */
export function burnWeak(b: Battle, dealt: number, emit: (line: string, cue?: FrameCue) => void): void {
  const e = b.enemy;
  if (dealt <= 0 || e.hp <= 0) return;
  const more = Math.min(e.hp, Math.ceil(dealt * (BOSS.fire - 1)));
  e.hp -= more;
  emit(BOSS_TEXT.weak.fire(e.name, more));
}

interface EnemyTurnCtx {
  b: Battle;
  p: Player;
  boss: Boss | undefined;
  rng: Rng;
  ally: Ally | undefined;
  guarding: boolean;
  lines: string[];
  emit: (line: string, cue?: FrameCue) => void;
  train: Partial<Record<SkillId, number>>;
  add: (s: SkillId, n: number) => void;
  win: () => TurnResult;
  practice: { struck: number; guarded: number; dodged: number };
}

/** 적의 차례(얼음·불타는 족쇄·우두머리 고유 행동·부하·다음 행동 예고 포함) */
export function runEnemyTurn(ctx: EnemyTurnCtx, atkMult = 1): TurnResult {
  const { b, p, boss, rng, ally, guarding, lines, emit, train, add, win, practice } = ctx;
  const e = b.enemy;

  const broke = () => {
    if (!b.charge) return;
    delete b.charge;
    emit(BOSS_TEXT.broken(e.name));
  };

  const tryDodge = () => {
    if (guarding || rng.next() >= dodgeChance(p)) return false;
    add("sneak", practice.dodged);
    return true;
  };

  const chillMult = b.chilled ? IRSA.chillRate : 1;
  if (b.chilled) delete b.chilled;

  const strike = (atk: number) => {
    const effAtk = chillMult === 1 ? atk : Math.max(1, Math.floor(atk * chillMult));
    let dmg = damage(effAtk, defenseOf(p), rng);
    if (guarding) dmg = Math.ceil(dmg * guardRate(p));
    p.hp -= dmg;
    add("block", guarding ? practice.guarded : practice.struck);
    return dmg;
  };

  const signature = () => {
    delete b.charge;
    if (guarding && (boss!.move === "heavy" || boss!.move === "double")) b.opened = true;
    switch (boss!.move) {
      case "heavy":
        if (tryDodge()) emit(BOSS_TEXT.heavyDodged(e.name));
        else emit(BOSS_TEXT.heavy(e.name, strike(Math.ceil(e.atk * BOSS.heavy))));
        break;
      case "double": {
        const first = tryDodge() ? null : strike(e.atk);
        const second = tryDodge() ? null : strike(e.atk);
        if (first !== null && second !== null) emit(BOSS_TEXT.double(e.name, first, second));
        else emit(BOSS_TEXT.doubleDodged(e.name, first, second));
        break;
      }
      case "summon":
        b.minion = BOSS.minionTurns;
        emit(BOSS_TEXT.summon(boss!.minion ?? "부하"));
        break;
      case "brace":
        b.braced = true;
        emit(BOSS_TEXT.brace(e.name));
    }
  };

  if (b.frozen) {
    b.frozen--;
    emit(BATTLE_TEXT.frozen(e.name));
    broke();
    return { lines, outcome: "ongoing", train };
  }
  if (b.bound) {
    b.bound--;
    const burn = Math.min(e.hp, b.burn ?? 0);
    e.hp -= burn;
    emit(WORD_TEXT.bound(e.name, burn));
    broke();
    return e.hp <= 0 ? win() : { lines, outcome: "ongoing", train };
  }

  const summoned = boss?.move === "summon" && b.charge === true && !b.still;
  if (boss && b.charge) {
    if (b.still) {
      b.still--;
      emit(WORD_TEXT.slipped(e.name));
      broke();
    } else signature();
  } else {
    const atAlly = ally?.takeHit(e, rng, (l) => emit(l));
    if (atAlly) {
      // takeHit 콜백에서 줄별 방출 완료
    } else if (b.still) {
      b.still--;
      emit(WORD_TEXT.slipped(e.name));
    } else if (tryDodge()) {
      emit(BATTLE_TEXT.dodged(e.name));
    } else {
      const atk = atkMult === 1 ? e.atk : Math.ceil(e.atk * atkMult);
      emit(BATTLE_TEXT.hit(e.name, strike(atk)));
    }
  }

  if (b.opened && p.hp > 0) emit(BOSS_TEXT.opened(e.name));
  if (b.minion && p.hp > 0 && !summoned) {
    b.minion--;
    const minion = boss?.minion ?? "부하";
    if (tryDodge()) emit(BOSS_TEXT.minionDodged(minion));
    else emit(BOSS_TEXT.minionHit(minion, strike(Math.max(1, Math.ceil(e.atk * BOSS.summon)))));
  }
  if (boss && !b.charge && p.hp > 0) {
    b.beat = (b.beat ?? 0) + 1;
    if (b.beat >= BOSS.every - 1) {
      b.beat = 0;
      b.charge = true;
      emit(boss.warn ?? BOSS_TEXT.warn[boss.move](e.name));
    }
  }
  return { lines, outcome: "ongoing", train };
}
