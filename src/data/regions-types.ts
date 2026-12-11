// 지역·적·던전 우두머리 정의 타입 (data/regions-defs.ts와 data/regions.ts 공용).

import type { FlagCond } from "../shared/flags";
import type { RegionId } from "../shared/ids";

/** 적 하나의 기본 능력치 (레벨 1 기준). 실제 능력치는 core/combat/enemy.ts 가 레벨에 맞춰 키운다 */
export interface EnemyDef {
  id: string;
  name: string;
  maxHp: number;
  atk: number;
  def: number;
  /** 이기면 얻는 골드 [최소, 최대] */
  gold: [number, number];
  /** 이 지역에서 나올 가중치 */
  weight: number;
}

/** 길 위 단서 (이벤트 단서는 이벤트마다 data/events/ 에 있다) */
interface RoadHints {
  battle: readonly string[];
  walk: readonly string[];
  rest: readonly string[];
  shop: readonly string[];
  dungeon: readonly string[];
}

export type ChiefDef = EnemyDef & { intro: readonly string[]; won: string };

export interface RegionDef {
  id: RegionId;
  name: string;
  /** 지역 마을 이름 */
  town: string;
  /** 여관 이름 */
  inn: string;
  /** 마을에 닿았을 때 */
  arrive: readonly string[];
  /** 표식에 따라 arrive 뒤에 붙는 줄. 맞는 것 가운데 마지막 하나만 붙는다 (arriveLines) */
  arriveIf?: readonly (FlagCond & { text: string })[];
  /** 길을 떠날 때 (이 지역에서 출발) */
  depart: string;
  hints: RoadHints;
  enemies: readonly EnemyDef[];
  dungeon: {
    name: string;
    enter: readonly string[];
    chief: ChiefDef;
    /** 우두머리를 쓰러뜨린 뒤 자리를 잇는 자들 (03 G3). 표식이 맞는 마지막 것이 지금 우두머리다 */
    heirs?: readonly (FlagCond & { chief: ChiefDef })[];
  };
}
