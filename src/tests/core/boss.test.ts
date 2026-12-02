// 우두머리 턴제 (05 S3): 예고와 고유 행동(내려치기·두 번·부하·굳히기), 약점, 빈틈.

import { describe, expect, it } from "vitest";
import { BOSSES } from "../../data/bosses";
import { PLACES } from "../../data/places";
import { REGIONS } from "../../data/regions";
import { battleTurn, type Battle } from "../../core/combat/battle";
import { BOSS } from "../../core/combat/boss-turn";
import { makeEnemy } from "../../core/combat/enemy";
import type { Player } from "../../core/character/player";
import { sceneTurn } from "../../core/combat/scene";
import { fixedRng, testPlayer } from "../testkit";

const fixed = (x: number) => fixedRng(x, { int: (a: number) => a });
const player = (over: Partial<Player> = {}) => testPlayer({ hp: 200, maxHp: 200, mp: 50, maxMp: 50, st: 50, maxSt: 50, ...over });
const chief = (id: string, over: Partial<Battle["enemy"]> = {}): Battle => ({
  enemy: { id, name: "우두머리", hp: 500, maxHp: 500, atk: 6, def: 0, gold: [1, 1], ...over },
  chief: true,
});

/** 우두머리가 예고할 때까지 방어한다. 예고한 차례의 줄들을 돌려준다 */
function untilWarned(b: Battle, p: Player) {
  for (let i = 0; i < 10; i++) {
    const r = battleTurn(b, p, "guard", fixed(0.5));
    if (b.charge) return r.lines;
  }
  throw new Error("예고가 없다");
}

describe("우두머리 (05 S3)", () => {
  it("던전·숨은 장소·메인의 우두머리 모두 약점 하나와 고유 행동 하나가 있다", () => {
    const ids = new Set<string>();
    for (const r of Object.values(REGIONS)) {
      ids.add(r.dungeon.chief.id);
      for (const h of r.dungeon.heirs ?? []) ids.add(h.chief.id);
    }
    for (const pl of PLACES) for (const c of pl.chiefs) ids.add(c.enemy.id);
    expect(ids.size).toBeGreaterThanOrEqual(10);
    for (const id of ids) {
      expect(BOSSES[id], id).toBeDefined();
      expect(BOSSES[id].hint.length).toBeGreaterThan(0);
    }
    // 우두머리가 아닌 id 가 끼어 있지 않다 (우두머리를 더할 때 숫자를 고치지 않아도 되게, 수 대신 모두를 본다)
    for (const id of Object.keys(BOSSES)) expect(ids.has(id), id).toBe(true);
  });

  it(`고유 행동은 ${BOSS.every}차례에 한 번, 한 차례 앞서 예고한다`, () => {
    const b = chief("old_troll");
    const p = player();
    const warned = untilWarned(b, p);
    expect(warned).toContain(BOSSES.old_troll.warn);
    // 예고한 다음 차례: 크게 내려친다 (방어 없이 맞으면 평소보다 아프다)
    const hp = p.hp;
    battleTurn(b, p, "attack", fixed(0.5));
    expect(hp - p.hp).toBeGreaterThanOrEqual(Math.ceil(BOSS.heavy * 6) - 2 - 1);
    expect(b.charge).toBeUndefined();
  });

  it("예고한 차례에 막으면 덜 맞고, 서리로 얼리면 고유 행동이 꺾인다", () => {
    const guarded = player();
    const open = player();
    const b1 = chief("old_troll");
    const b2 = chief("old_troll");
    untilWarned(b1, guarded);
    untilWarned(b2, open);
    const g0 = guarded.hp;
    const o0 = open.hp;
    battleTurn(b1, guarded, "guard", fixed(0.5));
    battleTurn(b2, open, "attack", fixed(0.5));
    expect(g0 - guarded.hp).toBeLessThan(o0 - open.hp);

    const frozen = player({ runes: ["heal", "frost"] });
    const b3 = chief("old_troll");
    untilWarned(b3, frozen);
    const hp = frozen.hp;
    const r = battleTurn(b3, frozen, "spell", fixed(0.5), 1);
    expect(frozen.hp).toBe(hp);
    expect(r.lines.join(" ")).toContain("기세가 꺾였다");
    expect(b3.charge).toBeUndefined();
  });

  it("두 번 치기, 부하 부르기, 몸 굳히기", () => {
    const p = player();
    const d = chief("pirate_heir");
    untilWarned(d, p);
    expect(battleTurn(d, p, "guard", fixed(0.5)).lines.join(" ")).toContain("두 번");

    const s = chief("pirate_chief");
    untilWarned(s, p);
    battleTurn(s, p, "guard", fixed(0.5));
    expect(s.minion).toBe(BOSS.minionTurns);
    expect(battleTurn(s, p, "guard", fixed(0.5)).lines.join(" ")).toContain("졸개");

    const br = chief("barrow_warrior", { def: 0 });
    untilWarned(br, p);
    battleTurn(br, p, "guard", fixed(0.5));
    expect(br.braced).toBe(true);
    const before = br.enemy.hp;
    battleTurn(br, p, "attack", fixed(0.5));
    expect(before - br.enemy.hp).toBeLessThan(3);
  });

  it("약점: 불은 더 타고, 서리는 더 오래 멈추고, 기습·강타는 더 아프다", () => {
    const p = player({ runes: ["heal", "fire", "frost"] });
    const fire = chief("old_troll");
    const plain = chief("mother_bear");
    battleTurn(fire, p, "spell", fixed(0.5), 1);
    battleTurn(plain, p, "spell", fixed(0.5), 1);
    expect(500 - fire.enemy.hp).toBeGreaterThan(500 - plain.enemy.hp);

    const frost = chief("mother_bear");
    battleTurn(frost, p, "spell", fixed(0.5), 2);
    const thaw = chief("old_troll");
    battleTurn(thaw, p, "spell", fixed(0.5), 2);
    // 얼린 그 차례에 한 턴씩 쓴다. 서리에 약하면 그만큼 더 남는다
    expect(frost.frozen ?? 0).toBe((thaw.frozen ?? 0) + BOSS.frost);

    const amb = { ...chief("pirate_chief"), opening: true as const };
    const amb2 = { ...chief("mother_bear"), opening: true as const };
    battleTurn(amb, p, "ambush", fixed(0));
    battleTurn(amb2, p, "ambush", fixed(0));
    expect(500 - amb.enemy.hp).toBeGreaterThan(500 - amb2.enemy.hp);

    const pw = chief("pirate_heir");
    const pw2 = chief("pirate_chief");
    battleTurn(pw, p, "power", fixed(0.5));
    battleTurn(pw2, p, "power", fixed(0.5));
    expect(500 - pw.enemy.hp).toBeGreaterThan(500 - pw2.enemy.hp);
  });

  it("일반 적은 예고하지 않는다. 옛 글자는 턴제 전용이다", () => {
    const b: Battle = { enemy: makeEnemy(REGIONS.harbor.enemies[1], 1) };
    const p = player();
    for (let i = 0; i < 6; i++) battleTurn(b, p, "guard", fixed(0.5));
    expect(b.charge).toBeUndefined();
    const sc: Battle = { enemy: makeEnemy(REGIONS.harbor.enemies[1], 1), scene: 1 };
    expect(sceneTurn(sc, p, "word", fixed(0)).lines).toEqual(["쓸 만한 것이 없다."]);
  });
});

describe("막아 낸 뒤 빈틈", () => {
  it("예고한 일격을 막아 내면 다음 공격이 더 들어간다", () => {
    const p = player();
    const a = chief("old_troll", { def: 0 });
    const c = chief("old_troll", { def: 0 });
    untilWarned(a, p);
    untilWarned(c, p);
    battleTurn(a, p, "guard", fixed(0.5));
    battleTurn(c, p, "attack", fixed(0.5));
    expect(a.opened).toBe(true);
    expect(c.opened).toBeUndefined();
    const before = a.enemy.hp;
    battleTurn(a, p, "attack", fixed(0.5));
    const plain = chief("mother_bear", { def: 0 });
    battleTurn(plain, p, "attack", fixed(0.5));
    expect(before - a.enemy.hp).toBeGreaterThan(500 - plain.enemy.hp);
  });
});
