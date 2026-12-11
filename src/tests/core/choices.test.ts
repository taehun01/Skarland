// 길 위 선택지 뽑기 (core/explore/choices.ts): 개수·종류 겹침 없음, 지역 단서, 회복 가중치, 속임, 밤 가중치.

import { describe, expect, it } from "vitest";
import { WALK_LINES } from "../../content/explore";
import { REGION_IDS } from "../../data/regions";
import { EVENT_COOLDOWN, eventById, fieldEvents } from "../../data/events/registry";
import {
  DECEIVE_CHANCE,
  EMPTY_CONTEXT,
  EVENT_RECOVERY,
  hintsFor,
  RECOVERY,
  rollChoices,
  SCENE_WEIGHTS,
  WALK_BATTLE_DAY,
  WALK_BATTLE_NIGHT,
} from "../../core/explore/choices";
import { createRng } from "../../core/infra/rng";
import { newCompanion } from "../../core/world/companion";
import { inScene, sturdy } from "../testkit";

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

  it("조용한 길(walk)은 방금 걸었어도 다음 화면에 연달아 나올 수 있다", () => {
    const rng = createRng(6);
    let hits = 0;
    for (let i = 0; i < 4000; i++) {
      const cs = rollChoices(rng, { since: { walk: 0 }, lastHints: [], region: "harbor" });
      if (cs.some((c) => c.hintKind === "walk")) hits++;
    }
    expect(hits / 4000).toBeGreaterThan(0.6);
  });
});

describe("가끔 속임", () => {
  it("일반 단서(walk 제외)의 속임 비율이 DECEIVE_CHANCE 근처이고, 속일 때는 다른 종류", () => {
    const rng = createRng(4);
    const ctx = { ...EMPTY_CONTEXT, flags: ["hoar:met", "found:sunken_light", "found:gull_cave"] };
    let total = 0;
    let deceived = 0;
    for (let i = 0; i < N; i++) {
      for (const c of rollChoices(rng, ctx)) {
        expect(Object.keys(SCENE_WEIGHTS)).toContain(c.kind);
        if (c.hintKind === "walk") continue;
        total++;
        if (c.kind !== c.hintKind) deceived++;
      }
    }
    expect(Math.abs(deceived / total - DECEIVE_CHANCE)).toBeLessThan(0.01);
  });

  it("조용한 길은 일반 속임 대신 낮·밤 전용 확률로 전투만 벌어지고, 직전 전투 후엔 막힌다", () => {
    const rng = createRng(7);
    const flags = ["hoar:met", "found:sunken_light", "found:gull_cave"];
    const measure = (night: boolean) => {
      let walks = 0;
      let battles = 0;
      for (let i = 0; i < N; i++) {
        for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags, night })) {
          if (c.hintKind !== "walk") continue;
          walks++;
          expect(c.kind === "walk" || c.kind === "battle").toBe(true);
          if (c.kind === "battle") battles++;
        }
      }
      return battles / walks;
    };
    expect(Math.abs(measure(false) - WALK_BATTLE_DAY)).toBeLessThan(0.015);
    expect(Math.abs(measure(true) - WALK_BATTLE_NIGHT)).toBeLessThan(0.015);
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
        if (c.hintKind === "event" && (c.hint === "해안 눈길 너머로 푸른 서리가 번쩍인다" || c.hint === "얼어붙은 바위 뒤에서 낮게 긁는 소리")) {
          chainSeen++;
          expect(c.kind).toBe("event");
          expect(c.eventId).toBe("hoar_ambush");
        }
      }
    }
    expect(chainSeen).toBeGreaterThan(1000);
    expect(questDungeonSeen).toBeGreaterThan(200);
    expect(questBattleSeen).toBeGreaterThan(500);
  });

  it("이르사 사슬(해안 눈길 조우)은 hoar:met 전 프로스트비크 첫 3걸음 안에 거의 마주친다", () => {
    const rng = createRng(17);
    let found = 0;
    const runs = 1000;
    for (let r = 0; r < runs; r++) {
      let seen = false;
      let lastHints: string[] = [];
      for (let step = 0; step < 3; step++) {
        const cs = rollChoices(rng, { since: {}, lastHints, region: "harbor", flags: [] });
        if (cs.some((c) => c.eventId === "hoar_ambush")) seen = true;
        lastHints = cs.map((c) => c.hint);
      }
      if (seen) found++;
    }
    expect(found / runs).toBeGreaterThan(0.95);
  });

  it("밤에는 낮보다 전투 비중이 높고 떠돌이 상인 비중이 낮다", () => {
    const rng = createRng(23);
    const flags = ["hoar:met", "found:sunken_light", "found:gull_cave"];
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

describe("이벤트 빈도·중복 방지와 조용한 길", () => {
  const harborDone = ["hoar:met", "found:sunken_light", "found:gull_cave"];

  it("일반 이벤트는 겪은 뒤 EVENT_RECOVERY 동안 제외됐다가 서서히 돌아온다", () => {
    const rng = createRng(31);
    const blocked = EVENT_RECOVERY.findIndex((v) => v > 0);
    for (let s = 0; s < blocked; s++) {
      for (let i = 0; i < 1000; i++) {
        for (const c of rollChoices(rng, { since: { event: s }, lastHints: [], region: "harbor", flags: harborDone })) {
          expect(c.hintKind).not.toBe("event");
          expect(c.kind).not.toBe("event");
        }
      }
    }
    expect(EVENT_RECOVERY[blocked]).toBeGreaterThan(0);
    let hits = 0;
    for (let i = 0; i < 2000; i++) {
      const cs = rollChoices(rng, { since: { event: blocked }, lastHints: [], region: "harbor", flags: harborDone });
      if (cs.some((c) => c.hintKind === "event")) hits++;
    }
    expect(hits).toBeGreaterThan(0);
  });

  it("1회성 이벤트는 seenEvents 에 남으면 영구 제외되고, 반복 이벤트는 쿨다운 뒤 다시 나온다", () => {
    const rng = createRng(41);
    const seen = { hoar_ambush: 1, net: 1, sailor: 2, gambler: 3, wounded: 10, well: 10, snare_line: 10 };
    // 모든 일반 이벤트가 1회성 소진 또는 쿨다운이면 event 가 아예 나오지 않는다
    for (let i = 0; i < 1000; i++) {
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags: harborDone, seen, step: 10 + EVENT_COOLDOWN - 1 })) {
        expect(c.hintKind).not.toBe("event");
        expect(c.kind).not.toBe("event");
      }
    }
    // 쿨다운이 지나면 반복 가능한 wounded·well·snare_line 만 다시 나오고, 1회성 net·sailor·gambler 는 나오지 않는다
    const rolled = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "harbor", flags: harborDone, seen, step: 10 + EVENT_COOLDOWN })) {
        if (c.kind === "event") rolled.add(c.eventId!);
      }
    }
    expect(rolled).toEqual(new Set(["wounded", "well", "snare_line"]));
  });

  it("조용한 길(walk)을 고르면 별도 화면 없이 바로 한 걸음 전진하고, 가끔 사소한 발견이 붙는다", () => {
    let walks = 0;
    let finds = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const g = sturdy(seed);
      g.state.companion = newCompanion("harbor");
      g.state.player.hp = g.state.player.maxHp - 5;
      g.depart("pines");
      const i = g.state.choices.findIndex((c) => c.kind === "walk");
      if (i < 0) continue;
      const before = g.state.travel!.walked;
      g.choose(i);
      walks++;
      expect(inScene(g)).toBe(false);
      expect(g.state.travel!.walked).toBe(before + 1);
      expect(g.state.choices.length).toBeGreaterThanOrEqual(2);
      expect(g.state.story.some((line) => WALK_LINES.harbor.includes(line))).toBe(true);
      if (g.state.story.length >= 2) finds++;
    }
    expect(walks).toBeGreaterThan(15);
    expect(finds).toBeGreaterThan(0);
    expect(finds).toBeLessThan(walks);
  });
});
