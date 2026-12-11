// 낮밤 순환. 걸음이 쌓이면 낮과 밤이 바뀌고, 여관·형제단 숙소에서 자면 아침(낮)으로 돌아온다.
// 밤에는 길 위 전투 비중이 소폭 높아지고 상인이 드물어진다.

import type { GameState } from "../../shared/state";

/** 낮밤 시간대 */
type TimeOfDay = "day" | "night";

/** [임시값] 낮·밤 각각 몇 걸음인가 */
export const DAY_STEPS = 8;
/** [임시값] 야영 모닥불로 쉬면 흐르는 걸음 수 */
export const CAMP_STEPS = 4;
/** [임시값] 모닥불·던전 쉼터 회복 비율 (체력 20%, 기력·마력 50%) */
export const CAMPFIRE_HEAL = 0.2;
export const CAMPFIRE_RESOURCE = 0.5;

const CYCLE = DAY_STEPS * 2;

/** clock → 낮 또는 밤 */
function timeOfDay(clock: number): TimeOfDay {
  const pos = ((clock % CYCLE) + CYCLE) % CYCLE;
  return pos < DAY_STEPS ? "day" : "night";
}

export function isNight(clockOrState: number | Pick<GameState, "clock">): boolean {
  const clock = typeof clockOrState === "number" ? clockOrState : clockOrState.clock;
  return timeOfDay(clock) === "night";
}

/** 한 걸음(또는 steps 걸음) 뒤의 clock */
export function advanceClock(clock: number, steps = 1): number {
  return (((clock + steps) % CYCLE) + CYCLE) % CYCLE;
}

/** UI를 다크 모드로 그릴지: 던전·고분·오프닝(해안 절벽 제외)은 늘 다크, 바깥 길·마을은 밤에만 다크 */
export function isDarkUi(s: Pick<GameState, "clock" | "dungeon" | "opening">): boolean {
  if (s.opening) return s.opening.scene !== "out";
  if (s.dungeon !== null) return true;
  return isNight(s.clock);
}
