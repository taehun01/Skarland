// 눈 날씨 시스템: 지역별 확률에 따라 맑음·잔눈·눈보라·눈폭풍을 정하고, 낮밤 전환·여관 취침·지역 진입 시 갱신한다.
// 지금은 시각 연출과 변화 지문만 다루며, 규칙 효과는 두지 않는다.

import { WEATHER_TEXT } from "../../content/explore";
import type { RegionId } from "../../data/regions";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";

/** 눈 날씨 4단계: 맑음(눈 없음) · 잔눈 · 눈보라 · 눈폭풍 */
export type Weather = "clear" | "snow" | "blizzard" | "snowstorm";

/** [임시값] 지역별 눈 날씨 확률 (합 = 1). 프로스트비크는 눈보라·눈폭풍 없음, 눈폭풍은 윈드워치 전용, 윈드워치는 맑음 없음 */
export const REGION_WEATHER: Record<RegionId, Readonly<Record<Weather, number>>> = {
  harbor: { clear: 0.55, snow: 0.45, blizzard: 0, snowstorm: 0 },
  pines: { clear: 0.3, snow: 0.5, blizzard: 0.2, snowstorm: 0 },
  bones: { clear: 0.15, snow: 0.45, blizzard: 0.4, snowstorm: 0 },
  plateau: { clear: 0, snow: 0.25, blizzard: 0.45, snowstorm: 0.3 },
};

export function isWeather(v: unknown): v is Weather {
  return v === "clear" || v === "snow" || v === "blizzard" || v === "snowstorm";
}

/** 지역 확률에 따라 날씨를 하나 뽑는다 */
export function rollWeather(rng: Rng, region: RegionId): Weather {
  const p = REGION_WEATHER[region];
  const r = rng.next();
  if (r < p.clear) return "clear";
  if (r < p.clear + p.snow) return "snow";
  if (r < p.clear + p.snow + p.blizzard) return "blizzard";
  return "snowstorm";
}

/** 날씨가 달라졌을 때의 한 줄 묘사. 같으면 null */
export function weatherChangeLine(prev: Weather, next: Weather): string | null {
  if (prev === next) return null;
  const table: Partial<Record<Weather, string>> = WEATHER_TEXT.change[prev];
  return table[next] ?? null;
}

/** 지역 확률로 날씨를 갱신한다. silent 가 아니면 날씨가 달라졌을 때 변화 묘사 한 줄을 돌려준다 */
export function changeWeather(
  state: Pick<GameState, "weather">,
  rng: Rng,
  region: RegionId,
  silent = false
): string | null {
  const prev = state.weather;
  const next = rollWeather(rng, region);
  state.weather = next;
  if (silent || prev === next) return null;
  return weatherChangeLine(prev, next);
}
