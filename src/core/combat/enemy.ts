// 싸울 적 만들기: 지역 적 고르기, 이벤트가 고른 적, 정예, 플레이어 레벨과 우두머리 몫에 맞춘 세기 (F4, 05 S4).

import { ELITES } from "../../data/elites";
import { enemyById, REGIONS, type EnemyDef, type RegionId } from "../../data/regions";
import type { Battle } from "./battle";
import type { Rng } from "../infra/rng";

export interface Enemy {
  /** data/regions.ts 의 적 id */
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  /** 이기면 얻는 골드 [최소, 최대] */
  gold: [number, number];
}

/** region 지역의 정예 적과 마주친다 (05 S4). 아직 나를 못 봤다: 몰래 지나갈 수도 있다. 우두머리만큼 세다 */
export function startElite(region: RegionId, level = 1): Battle {
  return { enemy: makeEnemy(ELITES[region], level, true), elite: true, opening: true };
}

/**
 * [임시값] 적은 플레이어 레벨에 맞춰 강해진다 (지역과는 상관없다, docs/systems/combat.md).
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
 * 오프닝 튜토리얼 우두머리는 빼고 (play-story.ts 는 오프닝 적에 makeEnemy 를 chief 없이 부른다).
 */
const CHIEF_BOOST = { hp: 0.06, atk: 0.04, from: 5, max: 6 };

/** level 레벨에서 우두머리에게 곱할 [체력, 공격] 배율 */
function chiefBoost(level: number): [number, number] {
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
