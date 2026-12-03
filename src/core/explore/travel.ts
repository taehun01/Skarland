// 길 걷기 계산 (F1): 이웃·거리·길 위 걸음의 지역·되돌아가기. 길 목록 자체는 data/regions.ts ROADS.
// 여행 중 길의 앞쪽 절반은 떠난 지역, 뒤쪽 절반은 갈 지역의 조우가 나온다.

import { ROADS, type Road, type RegionId } from "../../data/regions";

/** 지역 사이를 걷는 중. walked 가 total 에 닿으면 도착한다 */
export interface Travel {
  from: RegionId;
  to: RegionId;
  total: number;
  walked: number;
}

/** 두 지역 사이 길. 없으면 undefined */
export function roadBetween(x: RegionId, y: RegionId): Road | undefined {
  return ROADS.find((r) => (r.a === x && r.b === y) || (r.a === y && r.b === x));
}

/** 여기서 바로 갈 수 있는 곳과 거리 */
export function neighbors(at: RegionId): { to: RegionId; steps: number }[] {
  return ROADS.filter((r) => r.a === at || r.b === at).map((r) => ({ to: r.a === at ? r.b : r.a, steps: r.steps }));
}

/** 두 지역 사이 가장 짧은 걸음 수 (길을 여러 번 거쳐도). 같은 곳이면 0 */
export function distance(from: RegionId, to: RegionId): number {
  const best = new Map<RegionId, number>([[from, 0]]);
  const queue: RegionId[] = [from];
  while (queue.length) {
    const at = queue.shift()!;
    for (const n of neighbors(at)) {
      const d = best.get(at)! + n.steps;
      if (d < (best.get(n.to) ?? Infinity)) {
        best.set(n.to, d);
        queue.push(n.to);
      }
    }
  }
  return best.get(to) ?? Infinity;
}

/** 길 위 index 번째 걸음(0부터)이 어느 지역 조우인가: 앞쪽 절반은 떠난 곳, 뒤쪽 절반은 갈 곳 */
export function regionAt(t: Travel, index: number): RegionId {
  return index < t.total / 2 ? t.from : t.to;
}

/** 길 위 4단계 구간: [출발] 근처 → [출발] 외곽 → [도착] 외곽 → [도착] 근처 */
export type TravelZone = "near" | "outskirts";

export function travelStage(t: Travel): { region: RegionId; zone: TravelZone } {
  const half = t.total / 2;
  if (t.walked < t.total / 4) return { region: t.from, zone: "near" };
  if (t.walked < half) return { region: t.from, zone: "outskirts" };
  if (t.walked < (t.total * 3) / 4) return { region: t.to, zone: "outskirts" };
  return { region: t.to, zone: "near" };
}

/** 되돌아간다: 방향을 바꾸고, 남은 걸음은 지금까지 걸은 걸음 수가 된다 */
export function reverse(t: Travel): Travel {
  return { from: t.to, to: t.from, total: t.total, walked: t.total - t.walked };
}
