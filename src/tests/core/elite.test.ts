// 정예 적 (05 S4): 지역마다 하나, 강한 기척 단서, 나오는 간격, 좋은 전리품.

import { describe, expect, it } from "vitest";
import { ELITE, ELITES } from "../../data/elites";
import { itemDef } from "../../data/items";
import { REGION_IDS } from "../../data/regions";
import { bossOf } from "../../core/combat/boss-turn";
import { startElite } from "../../core/combat/enemy";
import { eliteReady, rollChoices } from "../../core/explore/choices";
import { rollElitePrize } from "../../core/explore/dungeon";
import { createRng } from "../../core/infra/rng";
import { onRoad } from "../testkit";

describe("정예 적 (05 S4)", () => {
  it("지역마다 하나씩, 약점과 고유 행동이 있고 턴제로 싸운다", () => {
    for (const r of REGION_IDS) {
      const b = startElite(r, 3);
      expect(b.elite).toBe(true);
      expect(b.scene).toBeUndefined();
      expect(b.opening).toBe(true);
      expect(bossOf(b)).toBeDefined();
    }
    expect(new Set(Object.values(ELITES).map((e) => e.id)).size).toBe(REGION_IDS.length);
  });

  it("나올 수 있을 때만, 싸움 단서의 일부가 강한 기척으로 바뀌고 속이지 않는다", () => {
    const rng = createRng(4);
    let battles = 0;
    let elites = 0;
    for (let i = 0; i < 4000; i++) {
      for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "pines", elite: true })) {
        if (c.hintKind !== "battle") continue;
        battles++;
        if (c.elite) {
          elites++;
          expect(c.hint).toBe(ELITES.pines.sign);
          expect(c.kind).toBe("battle");
        }
      }
    }
    expect(elites / battles).toBeGreaterThan(ELITE.chance / 2);
    expect(elites / battles).toBeLessThan(ELITE.chance * 2);
    for (let i = 0; i < 500; i++) for (const c of rollChoices(rng, { since: {}, lastHints: [], region: "pines" })) expect(c.elite).toBeUndefined();
  });

  it(`레벨 ${ELITE.level} 전에는 나오지 않고, 만나면 ${ELITE.gap}걸음 동안 다시 나오지 않는다`, () => {
    expect(eliteReady(ELITE.level - 1, 50)).toBe(false);
    expect(eliteReady(ELITE.level, 50)).toBe(true);
    expect(eliteReady(ELITE.level, 50, 50 - ELITE.gap + 1)).toBe(false);
    expect(eliteReady(ELITE.level, 50, 50 - ELITE.gap)).toBe(true);
  });

  it("강한 기척을 고르면 정예와 마주치고, 이기면 좋은 전리품을 얻는다", () => {
    const g = onRoad(1);
    const s = g.state;
    s.player.hp = s.player.maxHp = 999;
    s.choices = [{ hintKind: "battle", hint: ELITES[s.here].sign, kind: "battle", elite: true }];
    g.choose(0);
    expect(s.battle?.elite).toBe(true);
    expect(s.lastElite).toBe(s.step);
    expect(s.story).toContain(ELITES[s.here].hint);
    const bag = s.player.bag.length;
    s.battle!.enemy.hp = 1;
    g.act("fight");
    for (let i = 0; i < 5 && s.battle; i++) g.act("attack");
    expect(s.battle).toBeNull();
    expect(s.player.bag.length).toBeGreaterThan(bag);
  });

  it("쓰러뜨리면 좋은 전리품 한 점 (한 등급 위 장비나 귀한 물건)", () => {
    const rng = createRng(9);
    for (let i = 0; i < 200; i++) {
      const id = rollElitePrize(rng, 0);
      const d = itemDef(id);
      expect(id === "heart" || id === "charm" || d.tier === 1).toBe(true);
    }
  });
});
