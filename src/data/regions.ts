// 지역 데이터 (F1). 지역마다 길 위 단서, 적 3종, 던전과 우두머리, 마을이 있다. 세계관은 docs/world/regions.md.
// 지역 이벤트는 data/events/ 에 region 으로 붙어 있다.
// 이 파일만 고치면 지역의 글과 적을 바꿀 수 있다. 숫자는 모두 [임시값].

import { meets } from "../shared/flags";
import type { RegionId } from "../shared/ids";
import { keysOf } from "../shared/keys";
import { REGIONS } from "./regions-defs";
import type { ChiefDef, EnemyDef } from "./regions-types";

export { REGIONS };

export const REGION_IDS = keysOf(REGIONS);

/** 마을에 닿았을 때의 글: arrive 에, 표식이 맞는 arriveIf 가운데 마지막 줄 하나 */
export function arriveLines(region: RegionId, flags: readonly string[]): string[] {
  const r = REGIONS[region];
  const extra = (r.arriveIf ?? []).filter((x) => meets(x, flags));
  return extra.length ? [...r.arrive, extra[extra.length - 1].text] : [...r.arrive];
}

/**
 * 이야기 장면에서만 나오는 적 (길·던전에서 무작위로 나오지 않는다). 지역 적 목록에 넣으면 의뢰 뽑기가 달라져서 따로 둔다.
 * - 본바인더: 메인 첫 장의 무리 (03 G8, 블리크본 배로우)
 * - 녹슨 기사·이빨 상자: 던전 이벤트(data/events/dungeon.ts)에서 깨어나는 것. 지역 적을 뽑으면 갑옷이 밀수꾼이 되어서 따로 둔다
 */
const STORY_ENEMIES: readonly EnemyDef[] = [
  { id: "bonejoiner", name: "본바인더", maxHp: 12, atk: 6, def: 1, gold: [5, 9], weight: 0 },
  // [임시값] 세기는 지역 적 평균쯤 (드라우거·까마귀 떼 사이)
  { id: "rusted_knight", name: "녹슨 기사", maxHp: 14, atk: 5, def: 2, gold: [8, 14], weight: 0 },
  { id: "mimic", name: "이빨 상자", maxHp: 10, atk: 5, def: 1, gold: [6, 12], weight: 0 },
];

/** 적 id 로 찾는다 (일반 적과 우두머리, 이야기 적 모두) */
export function enemyById(id: string): EnemyDef {
  const story = STORY_ENEMIES.find((x) => x.id === id);
  if (story) return story;
  for (const r of REGION_IDS) {
    const reg = REGIONS[r];
    const chiefs = [reg.dungeon.chief, ...(reg.dungeon.heirs ?? []).map((h) => h.chief)];
    const e = reg.enemies.find((x) => x.id === id) ?? chiefs.find((c) => c.id === id);
    if (e) return e;
  }
  throw new Error(`없는 적: ${id}`);
}

/** 지금 region 던전의 우두머리: 자리를 이은 자가 있으면 그 사람 */
export function chiefOf(region: RegionId, flags: readonly string[] = []): ChiefDef {
  const d = REGIONS[region].dungeon;
  const heirs = (d.heirs ?? []).filter((h) => meets(h, flags));
  return heirs.length ? heirs[heirs.length - 1].chief : d.chief;
}

/** 길 하나: 이웃한 두 지역과 걸음 수 (F1) */
export interface Road {
  a: RegionId;
  b: RegionId;
  /** [임시값] 걸음 수 */
  steps: number;
}

/** 프로스트비크–파인쉐이드–본베일–윈드워치, 그리고 프로스트비크–본베일 해안 길 (docs/world/regions.md) */
export const ROADS: readonly Road[] = [
  { a: "harbor", b: "pines", steps: 14 },
  { a: "pines", b: "bones", steps: 16 },
  { a: "bones", b: "plateau", steps: 18 },
  { a: "harbor", b: "bones", steps: 20 },
];

/** 한 판이 시작하는 곳 */
export const START_REGION: RegionId = "harbor";

