// 길 위 선택지 뽑기 (core/choices.ts): 개수·종류 겹침 없음, 지역 단서, 회복 가중치, 속임, 밤 가중치.

import { describe, expect, it } from "vitest";
import { REGION_IDS } from "../../data/regions";
import { eventById, fieldEvents } from "../../data/events/registry";
import { DECEIVE_CHANCE, EMPTY_CONTEXT, hintsFor, RECOVERY, rollChoices, SCENE_WEIGHTS } from "../../core/explore/choices";
import { createRng } from "../../core/infra/rng";

const N = 20_000;

describe("선택지 기본", () => {
  it("2~3개, 한 화면 안 단서 종류 중복 없음, 단서가 그 종류의 단서", () => {
    const rng = createRng(1);
    for (let i = 0; i < 1000; i++) {
      const cs = rollChoices(rng);
      expect(cs.length).toBeGreaterThanOrEqual(2);
      expect(cs.length).toBeLessThanOrEqual(3);
      expect(new Set(cs.map((c) => c.hintKind)).size).toBe(cs.length);
      for (const c of cs) expect(hintsFor("harbor", c.hintKind)).toContain(c.hint);
    }
  });

  it("지역마다 그 지역 단서와 그 지역 이벤트만 나온다", () => {
    const rng = createRng(9);
    for (const region of REGION_IDS) {
      for (let i = 0; i < 2000; i++) {
        for (const c of rollChoices(rng, { ...EMPTY_CONTEXT, region })) {
          expect(hintsFor(region, c.hintKind)).toContain(c.hint);
          if (c.kind === "event") expect(fieldEvents(region)).toContain(eventById(c.eventId!));
        }
      }
    }
  });
});

describe("단서 반복 막기", () => {
  it("바로 전 화면의 단서 문장은 나오지 않는다", () => {
    const rng = createRng(2);
    let prev = rollChoices(rng);
    for (let i = 0; i < N; i++) {
      const lastHints = prev.map((c) => c.hint);
      const next = rollChoices(rng, { since: {}, lastHints, region: "harbor" });
      for (const c of next) expect(lastHints).not.toContain(c.hint);
      prev = next;
    }
  });
});

describe("연달아 같은 일 막기", () => {
  /** battle 이 since 걸음 전에 벌어졌을 때, 한 화면에 battle 단서가 나오는 비율 */
  function battleRate(since: number | undefined) {
    const rng = createRng(3);
    let hits = 0;
    for (let i = 0; i < N; i++) {
      const cs = rollChoices(rng, { since: { battle: since }, lastHints: [], region: "harbor" });
      if (cs.some((c) => c.hintKind === "battle")) hits++;
    }
    return hits / N;
  }

  it("방금 벌어진 종류는 단서로도, 속임으로도 나오지 않는다", () => {
    const rng = createRng(5);
    for (let i = 0; i < N; i++) {
      for (const c of rollChoices(rng, { since: { battle: 0 }, lastHints: [], region: "harbor" })) {
        expect(c.hintKind).not.toBe("battle");
        expect(c.kind).not.toBe("battle");
      }
    }
  });

  it("그 뒤로 걸음이 지날수록 서서히 원래 확률로 돌아온다", () => {
    const rates = [0, 1, 2, RECOVERY.length].map(battleRate);
    expect(rates[0]).toBe(0);
    for (let i = 1; i < rates.length; i++) expect(rates[i]).toBeGreaterThan(rates[i - 1]);
    expect(Math.abs(rates[rates.length - 1] - battleRate(undefined))).toBeLessThan(0.02);
  });
});

describe("가끔 속임", () => {
  it("일반 단서의 속임 비율이 DECEIVE_CHANCE 근처이고, 속일 때는 다른 종류", () => {
    const rng = createRng(4);
    const ctx = { ...EMPTY_CONTEXT, flags: ["chest:seen", "found:sunken_light", "found:gull_cave"] };
    let total = 0;
    let deceived = 0;
    for (let i = 0; i < N; i++) {
      for (const c of rollChoices(rng, ctx)) {
        total++;
        if (c.kind !== c.hintKind) deceived++;
        expect(Object.keys(SCENE_WEIGHTS)).toContain(c.kind);
      }
    }
    expect(Math.abs(deceived / total - DECEIVE_CHANCE)).toBeLessThan(0.01);
  });

  it("사슬 시작 이벤트·숨은 장소 샛길·진행 중 의뢰 대상 단서는 속이지 않는다", () => {
    const rng = createRng(11);
    const quests = [
      { id: 1, kind: "clear" as const, giver: "harbor" as const, region: "harbor" as const, progress: 0, reward: { gold: 30 } },
      { id: 2, kind: "hunt" as const, giver: "harbor" as const, region: "harbor" as const, enemy: "crows", count: 3, progress: 0, reward: { gold: 20 } },
    ];
    let chainSeen = 0;
    let questDungeonSeen = 0;
    let questBattleSeen = 0;
    for (let i = 0; i < 4000; i++) {
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags: [], quests })) {
        if (c.hintKind === "dungeon") {
          questDungeonSeen++;
          expect(c.kind).toBe("dungeon");
        }
        if (c.hintKind === "battle") {
          questBattleSeen++;
          expect(c.kind).toBe("battle");
        }
        if (c.hintKind === "event" && (c.hint === "뒤집힌 배 아래 불빛" || c.hint === "누가 낮게 휘파람을 분다")) {
          chainSeen++;
          expect(c.kind).toBe("event");
          expect(c.eventId).toBe("smugglers");
        }
      }
    }
    expect(chainSeen).toBeGreaterThan(1000);
    expect(questDungeonSeen).toBeGreaterThan(200);
    expect(questBattleSeen).toBeGreaterThan(500);
  });

  it("이르사 사슬(밀수꾼)은 chest:seen 전 서리항 첫 3걸음 안에 거의 마주친다", () => {
    const rng = createRng(17);
    let found = 0;
    const runs = 1000;
    for (let r = 0; r < runs; r++) {
      let seen = false;
      let lastHints: string[] = [];
      for (let step = 0; step < 3; step++) {
        const cs = rollChoices(rng, { since: {}, lastHints, region: "harbor", flags: [] });
        if (cs.some((c) => c.eventId === "smugglers")) seen = true;
        lastHints = cs.map((c) => c.hint);
      }
      if (seen) found++;
    }
    expect(found / runs).toBeGreaterThan(0.95);
  });

  it("밤에는 낮보다 전투 비중이 높고 떠돌이 상인 비중이 낮다", () => {
    const rng = createRng(23);
    const flags = ["chest:seen", "found:sunken_light", "found:gull_cave"];
    let dayBattle = 0, nightBattle = 0, dayShop = 0, nightShop = 0;
    for (let i = 0; i < 5000; i++) {
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags, night: false })) {
        if (c.hintKind === "battle") dayBattle++;
        if (c.hintKind === "shop") dayShop++;
      }
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags, night: true })) {
        if (c.hintKind === "battle") nightBattle++;
        if (c.hintKind === "shop") nightShop++;
      }
    }
    expect(nightBattle).toBeGreaterThan(dayBattle);
    expect(nightShop).toBeLessThan(dayShop);
  });
});
