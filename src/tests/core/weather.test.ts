// 눈 날씨 시스템(core/explore/weather.ts): 지역별 확률, 낮밤 전환·여관 취침·지역 진입 시 갱신과 변화 지문.

import { describe, expect, it } from "vitest";
import { WEATHER_TEXT } from "../../content/explore";
import { innPrice } from "../../core/actions/town";
import { DAY_STEPS } from "../../core/explore/time";
import { REGION_WEATHER, rollWeather, weatherChangeLine } from "../../core/explore/weather";
import { newGame } from "../../core/game";
import { createRng } from "../../core/infra/rng";
import { REGION_IDS } from "../../data/regions";
import type { Weather } from "../../shared/ids";

describe("지역별 눈 날씨 확률", () => {
  it("모든 지역의 확률 합은 1이다", () => {
    for (const region of REGION_IDS) {
      const p = REGION_WEATHER[region];
      expect(p.clear + p.snow + p.blizzard + p.snowstorm).toBeCloseTo(1, 10);
    }
  });

  it("서리항은 눈보라·눈폭풍이 없고, 눈폭풍은 하얀 고원에서만 나오며, 하얀 고원은 맑음이 없다", () => {
    const rng = createRng(42);
    const empty = (): Record<Weather, number> => ({ clear: 0, snow: 0, blizzard: 0, snowstorm: 0 });
    const harborCounts = empty();
    const plateauCounts = empty();
    const pinesCounts = empty();
    const bonesCounts = empty();

    for (let i = 0; i < 800; i++) {
      harborCounts[rollWeather(rng, "harbor")]++;
      plateauCounts[rollWeather(rng, "plateau")]++;
      pinesCounts[rollWeather(rng, "pines")]++;
      bonesCounts[rollWeather(rng, "bones")]++;
    }

    expect(harborCounts.blizzard).toBe(0);
    expect(harborCounts.snowstorm).toBe(0);
    expect(harborCounts.clear).toBeGreaterThan(0);
    expect(harborCounts.snow).toBeGreaterThan(0);

    expect(pinesCounts.clear).toBeGreaterThan(0);
    expect(pinesCounts.snow).toBeGreaterThan(0);
    expect(pinesCounts.blizzard).toBeGreaterThan(0);
    expect(pinesCounts.snowstorm).toBe(0);

    expect(bonesCounts.clear).toBeGreaterThan(0);
    expect(bonesCounts.snow).toBeGreaterThan(0);
    expect(bonesCounts.blizzard).toBeGreaterThan(0);
    expect(bonesCounts.snowstorm).toBe(0);

    expect(plateauCounts.clear).toBe(0);
    expect(plateauCounts.snow).toBeGreaterThan(0);
    expect(plateauCounts.blizzard).toBeGreaterThan(0);
    expect(plateauCounts.snowstorm).toBeGreaterThan(0);
  });

  it("날씨가 달라질 때만 변화 묘사 문장을 돌려준다", () => {
    const all: Weather[] = ["clear", "snow", "blizzard", "snowstorm"];
    for (const a of all) {
      expect(weatherChangeLine(a, a)).toBeNull();
      for (const b of all) {
        if (a !== b) expect(weatherChangeLine(a, b)).toBeTruthy();
      }
    }
  });
});

describe("날씨 갱신 시점과 지문", () => {
  it("새 게임 첫 도착 시 서리항 확률에 맞는 날씨로 시작하고 변화 지문을 붙이지 않는다", () => {
    const allLines = Object.values(WEATHER_TEXT.change).flatMap((m) => Object.values(m));
    for (let seed = 1; seed <= 20; seed++) {
      const g = newGame(seed, "northman");
      expect(["clear", "snow"]).toContain(g.state.weather);
      for (const line of allLines) {
        expect(g.state.story).not.toContain(line);
      }
    }
  });

  it("여관에서 자면 지역 확률로 날씨를 새로 뽑고, 바뀌었으면 변화 지문을 붙인다", () => {
    let sawChange = false;
    for (let seed = 1; seed <= 30; seed++) {
      const g = newGame(seed, "northman");
      g.state.player.gold = innPrice(1) * 5;
      const before = g.state.weather;
      g.inn();
      const after = g.state.weather;
      expect(["clear", "snow"]).toContain(after);
      if (before !== after) {
        sawChange = true;
        expect(g.state.story).toContain(weatherChangeLine(before, after));
        break;
      }
    }
    expect(sawChange).toBe(true);
  });

  it("길 위에서 낮밤이 바뀔 때 날씨를 갱신하고, 바뀌었으면 변화 지문을 함께 붙인다", () => {
    let sawChange = false;
    for (let seed = 1; seed <= 40 && !sawChange; seed++) {
      const g = newGame(seed, "northman");
      g.depart("pines");
      // 다음 걸음에 낮 → 밤으로 넘어가도록 시계를 맞춘다
      g.state.clock = DAY_STEPS - 1;
      const idx = g.state.choices.findIndex((c) => c.kind !== "dungeon");
      if (idx < 0) continue;
      const before = g.state.weather;
      g.choose(idx);
      const after = g.state.weather;
      if (before !== after) {
        sawChange = true;
        expect(g.state.story).toContain(weatherChangeLine(before, after));
      }
    }
    expect(sawChange).toBe(true);
  });

  it("길 위에서 다른 지역 절반을 넘어가면 새 지역 확률로 날씨를 갱신한다", () => {
    const g = newGame(7, "northman");
    // 뼈의 골짜기 → 하얀 고원: 맑음 상태에서 하얀 고원 구간으로 넘어가면 반드시 눈 또는 눈보라로 바뀐다
    g.state.at = "bones";
    g.state.here = "bones";
    g.state.weather = "clear";
    g.depart("plateau");
    // walked 가 total / 2 에 닿는 시점에 모닥불 쉬기로 nextStep 을 호출
    g.state.travel!.walked = Math.ceil(g.state.travel!.total / 2);
    g.state.camp = true;
    g.rest();
    expect(g.state.here).toBe("plateau");
    expect(g.state.weather).not.toBe("clear");
    expect(g.state.story).toContain(weatherChangeLine("clear", g.state.weather));
  });

  it("야영 중 낮밤 전환과 지역 경계 진입이 같은 턴에 겹쳐도 날씨 변화 문장은 최대 한 줄만 나온다", () => {
    const allLines = new Set<string>(Object.values(WEATHER_TEXT.change).flatMap((m) => Object.values(m)));
    for (let seed = 1; seed <= 40; seed++) {
      const g = newGame(seed, "northman");
      g.state.at = "pines";
      g.state.here = "pines";
      g.state.weather = "snow";
      g.depart("bones");
      // 모닥불 쉬기(CAMP_STEPS)로 낮 → 밤 전환과 동시에 bones 구간으로 진입하게 맞춘다
      g.state.clock = DAY_STEPS - 1;
      g.state.travel!.walked = Math.ceil(g.state.travel!.total / 2);
      g.state.camp = true;
      g.rest();
      const weatherLines = g.state.story.filter((l) => allLines.has(l));
      expect(weatherLines.length).toBeLessThanOrEqual(1);
    }
  });
});
