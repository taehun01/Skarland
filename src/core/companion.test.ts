// 03 G7: 동료 이르사. 합류, 싸움에서 거들기, 쓰러짐과 여관, 보내고 데려오기, 길 위 권함, 모닥불 장면, 신뢰와 떠남.

import { describe, expect, it } from "vitest";
import { DUNGEON_EVENTS, eventById, EVENTS, FIELD_EVENTS } from "../data/events/registry";
import { IRSA_CAMP_EVENTS } from "../data/irsa/camp";
import { IRSA_TEXT } from "../data/irsa/lines";
import { IRSA_FROWN, IRSA_IGNORED, IRSA_LIKED } from "../data/irsa/reactions";
import { battleTurn } from "./battle";
import { startBattleWith } from "./enemy";
import {
  allyOf,
  bondScore,
  campScene,
  IRSA,
  newCompanion,
  onDeed,
  onFollow,
  onIgnore,
  REACT_CHANCE,
  stageOf,
  STAGE,
  TRUST,
} from "./companion";
import { mark } from "./flags";
import { newGame, type Game } from "./game";
import { neighbors } from "./travel";
import { createRng } from "./rng";
import { deserialize, serialize } from "./save";
import { inScene, stepOnce, sturdy, fixedRng } from "./testkit";

/** 늘 같은 값을 내는 난수 (next 는 x, int 는 가운데) */
const fixed = (x: number) => fixedRng(x, { int: (a, b) => Math.floor((a + b) / 2), pick: (xs) => xs[0] });

/** 서리항에서 이르사와 함께인 판 */
function withIrsa(seed = 1): Game {
  const g = sturdy(seed);
  mark(g.state.flags, "irsa:joined");
  g.state.companion = newCompanion("harbor");
  return g;
}

/** 길 위에서 id 이벤트를 연 판 (이르사와 함께) */
function openOnRoad(id: string): Game {
  const g = withIrsa();
  g.depart(neighbors("harbor")[0].to);
  g.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: id }];
  g.choose(0);
  return g;
}

describe("합류", () => {
  it("사슬 끝 장면에서 합류 표식이 남으면 바로 함께 다닌다", () => {
    const g = sturdy(1);
    expect(g.state.companion).toBeNull();
    g.state.event = { id: "salt_end" };
    g.answer(1);
    expect(g.state.flags).toContain("chest:book_kept");
    expect(g.state.companion?.mode).toBe("with");
    expect(g.state.companion?.hp).toBe(IRSA.maxHp);
  });
});

describe("싸움에서 거들기", () => {
  it("몇 턴에 한 번 손등의 치유 룬으로 거들고, 크게 다쳤으면 약 주머니의 약병을 던져 준다", () => {
    const g = withIrsa();
    const p = g.state.player;
    p.hp = 100;
    p.maxHp = 100;
    const b = startBattleWith("thug");
    b.enemy.hp = b.enemy.maxHp = 999;
    const ally = allyOf(g.state)!;
    const rng = fixed(0.9); // 적은 이르사를 치지 않는다
    const turn = () => battleTurn(b, p, "guard", rng, 0, ally).lines.join(" ");
    p.hp = 90;
    for (let n = 1; n < IRSA.every; n++) expect(turn()).not.toContain("이르사");
    p.hp = 90;
    expect(turn()).toContain(IRSA_TEXT.bind[0]);
    p.hp = 20;
    for (let n = 1; n < IRSA.every; n++) turn();
    const potion = turn();
    expect(potion).toContain(IRSA_TEXT.potion[0]);
    expect(g.state.companion!.pouch).toBe(IRSA.pouch - 1);
  });

  it("약 주머니가 비면 손등의 치유 룬으로 대신 거든다", () => {
    const g = withIrsa();
    const p = g.state.player;
    g.state.companion!.pouch = 0;
    p.hp = 1;
    const b = startBattleWith("thug");
    b.enemy.hp = b.enemy.maxHp = 999;
    b.turns = IRSA.every - 1;
    const lines = battleTurn(b, p, "guard", fixed(0.9), 0, allyOf(g.state)).lines.join(" ");
    expect(lines).toContain(IRSA_TEXT.pouchEmpty);
  });

  it("적은 낮은 확률로 이르사를 친다. 쓰러지면 싸움 뒤 일어나지만 여관에서 쉬기 전엔 거들지 못한다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const p = g.state.player;
    const b = startBattleWith("smuggler");
    b.enemy.hp = b.enemy.maxHp = 999;
    const hp = p.hp;
    // 확률 아래면 나 대신 이르사가 맞는다
    battleTurn(b, p, "guard", fixed(IRSA.hitChance / 2), 0, allyOf(g.state));
    expect(p.hp).toBe(hp);
    expect(c.hp).toBeLessThan(IRSA.maxHp);
    for (let n = 0; n < 20 && !c.down; n++) battleTurn(b, p, "guard", fixed(0), 0, allyOf(g.state));
    expect(c.down).toBe(true);
    expect(c.hp).toBe(0);
    // 쓰러진 이르사는 맞지도, 거들지도 않는다
    p.hp = 1;
    b.turns = IRSA.every - 1;
    const lines = battleTurn(b, p, "guard", fixed(0), 0, allyOf(g.state)).lines.join(" ");
    expect(lines).not.toContain("이르사");

    // 실제 판: 싸움이 끝나면 일어나 따라오고, 여관에서 다시 거든다
    p.hp = p.maxHp;
    g.state.player.gold = 100;
    g.depart(neighbors("harbor")[0].to);
    g.state.battle = startBattleWith("crows");
    g.state.battle.enemy.hp = 1;
    g.act("fight");
    expect(g.state.story.join()).toContain(IRSA_TEXT.rise);
    expect(c.hp).toBe(1);
    expect(c.down).toBe(true);
    g.turnBack();
    for (let n = 0; n < 300 && g.state.travel; n++) stepOnce(g);
    g.inn();
    expect(c.down).toBe(false);
    expect(c.hp).toBe(c.maxHp);
    expect(g.state.story.join()).toContain(IRSA_TEXT.rested);
  });

  it("함께 넘긴 싸움을 센다", () => {
    const g = withIrsa();
    g.depart(neighbors("harbor")[0].to);
    g.state.battle = startBattleWith("crows");
    g.state.battle.enemy.hp = 1;
    g.act("fight");
    expect(g.state.companion!.battles).toBe(1);
  });

  it("마을에 닿으면 약 주머니가 다시 찬다", () => {
    const g = withIrsa();
    g.state.companion!.pouch = 0;
    g.depart(neighbors("harbor")[0].to);
    for (let n = 0; n < 300 && (g.state.travel || inScene(g)); n++) stepOnce(g);
    expect(g.state.companion!.pouch).toBe(IRSA.pouch);
    expect(g.state.story.join()).toContain(IRSA_TEXT.refill);
  });
});

describe("보낸다 / 데려간다", () => {
  it("보내면 그 마을에서 기다리고, 그 마을에 가야 데려온다. 신뢰는 그대로다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const trust = c.trust;
    g.companion();
    expect(c.mode).toBe("waiting");
    expect(c.town).toBe("harbor");
    expect(c.trust).toBe(trust);
    // 다른 마을에서는 아무 일도 없다
    g.state.at = "pines";
    g.companion();
    expect(c.mode).toBe("waiting");
    g.state.at = "harbor";
    g.companion();
    expect(c.mode).toBe("with");
  });

  it("기다리는 동안은 싸움에서 거들지 않고, 걸음도 세지 않는다", () => {
    const g = withIrsa();
    g.companion();
    expect(allyOf(g.state)).toBeUndefined();
    g.depart(neighbors("harbor")[0].to);
    g.choose(0);
    expect(g.state.companion!.steps).toBe(0);
  });
});

describe("길 위에서 권하기", () => {
  it("길·던전 이벤트마다 이르사의 한마디가 있고, 권하는 고를 거리가 있다", () => {
    const road = [...FIELD_EVENTS, ...DUNGEON_EVENTS];
    expect(road.length).toBeGreaterThanOrEqual(19);
    for (const ev of road) {
      expect(ev.irsa, ev.id).toBeDefined();
      expect(ev.options[ev.irsa!.pick], ev.id).toBeDefined();
      // 가까워지기 전에는 "우리"라고 하지 않고, 가까워지면 한다
      expect(ev.irsa!.say, ev.id).not.toContain("우리");
      expect(ev.irsa!.near, ev.id).toContain("우리");
    }
  });

  it("이벤트를 열면 한마디 하고, 권한 것을 따르면 숨은 신뢰가 오른다", () => {
    const g = openOnRoad("gambler");
    expect(g.state.story).toContain(eventById("gambler").irsa!.say);
    const trust = g.state.companion!.trust;
    g.answer(2);
    expect(g.state.companion!.trust).toBe(trust + TRUST.follow);
  });

  it("권한 것을 따르지 않으면 오르지 않을 뿐 깎이지도 않는다", () => {
    const g = openOnRoad("gambler");
    const trust = g.state.companion!.trust;
    g.answer(1);
    expect(g.state.companion!.trust).toBe(trust);
  });

  it("함께가 아니면 한마디도 없고 신뢰도 그대로다", () => {
    const g = openOnRoad("gambler");
    g.state.event = null;
    g.state.companion!.mode = "waiting";
    g.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: "gambler" }];
    g.choose(0);
    expect(g.state.story.join()).not.toContain("이르사");
  });

  it("약한 자를 돕는 선택에 오르고, 해치는 선택에 깎인다", () => {
    const g = openOnRoad("net");
    const c = g.state.companion!;
    const t = c.trust;
    g.answer(0); // 그물을 같이 당긴다: 권한 것 + 돕는 선택
    expect(c.trust).toBe(t + TRUST.follow + TRUST.kind);
    const h = openOnRoad("net");
    const t2 = h.state.companion!.trust;
    h.answer(1); // 생선을 슬쩍한다
    expect(h.state.companion!.trust).toBe(t2 + TRUST.cruel);
  });

  it("배달 물건을 버리면 약속을 어긴 것으로 본다", () => {
    const g = withIrsa();
    g.state.quests.push({ id: 99, kind: "deliver", giver: "harbor", region: "pines", progress: 0, item: "sealed_letter", reward: { gold: 1 } });
    g.state.player.bag.push("sealed_letter");
    const t = g.state.companion!.trust;
    g.drop(g.state.player.bag.indexOf("sealed_letter"));
    expect(g.state.companion!.trust).toBe(t + TRUST.cruel);
  });
});

describe("신뢰가 바닥나면 떠난다", () => {
  it("깎이는 선택이 이어지면 경고를 두 번 하고, 그다음에 떠난다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const said: string[][] = [];
    for (let n = 0; n < 10 && c.mode === "with"; n++) said.push(onDeed(g.state, "cruel"));
    const all = said.flat().join("\n");
    expect(all.indexOf(IRSA_TEXT.warn[0])).toBeGreaterThanOrEqual(0);
    expect(all.indexOf(IRSA_TEXT.warn[1])).toBeGreaterThan(all.indexOf(IRSA_TEXT.warn[0]));
    expect(all.indexOf("여기까지야")).toBeGreaterThan(all.indexOf(IRSA_TEXT.warn[1]));
    expect(c.mode).toBe("left");
    expect(c.town).toBe("harbor");
  });

  it("한 번에 크게 깎여도 경고 두 번 없이 떠나지는 않는다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    c.trust = TRUST.floor + 1;
    onDeed(g.state, "cruel");
    expect(c.mode).toBe("with");
    expect(c.warned).toBe(1);
  });

  it("경고 뒤에 좋은 일로 다시 오르면 경고를 잊는다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    onDeed(g.state, "cruel");
    expect(c.warned).toBe(1);
    expect(stageOf(c, g.state.flags)).toBe(0);
    onDeed(g.state, "kind");
    expect(c.warned).toBe(0);
  });

  it("떠난 마을에 남아 있고, 좋은 일을 쌓으면 다시 데려올 수 있다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    for (let n = 0; n < 10 && c.mode === "with"; n++) onDeed(g.state, "cruel");
    expect(allyOf(g.state)).toBeUndefined();
    g.companion();
    expect(g.state.story.join()).toContain("아직이야");
    expect(c.mode).toBe("left");
    // 떠나 있는 동안의 나쁜 일은 쌓이지 않고, 좋은 일만 소문으로 닿는다
    onDeed(g.state, "cruel");
    for (let n = 0; n < TRUST.amends; n++) onDeed(g.state, "kind");
    g.state.at = "pines";
    g.companion();
    expect(c.mode).toBe("left");
    g.state.at = "harbor";
    g.companion();
    expect(c.mode).toBe("with");
    expect(c.trust).toBe(TRUST.rejoin);
    expect(g.state.story.join()).toContain("소문 들었어");
  });
});

describe("호감 단계와 모닥불 장면", () => {
  it("신뢰 + 걸음·싸움 + 장면 표식을 합쳐 단계가 오른다", () => {
    const c = newCompanion("harbor");
    expect(stageOf(c, [])).toBe(0);
    c.steps = STAGE.stepsPer * 10;
    expect(bondScore(c, [])).toBe(c.trust + 10);
    c.battles = STAGE.battlesPer * 5;
    expect(stageOf(c, [])).toBe(1);
    expect(bondScore(c, ["chest:book_returned"])).toBe(bondScore(c, []) + 2);
    c.trust = STAGE.at[2];
    expect(stageOf(c, [])).toBe(2);
  });

  it("가까워지면 길 위의 말이 \"우리\"로 바뀐다", () => {
    const g = openOnRoad("well");
    expect(g.state.story).toContain(eventById("well").irsa!.say);
    const h = withIrsa();
    h.state.companion!.trust = STAGE.at[2];
    h.depart(neighbors("harbor")[0].to);
    h.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: "well" }];
    h.choose(0);
    expect(h.state.story.join(" ")).toContain(eventById("well").irsa!.near);
    expect(h.state.story.join(" ")).toContain("이르사가 낮게 말한다.");
  });

  it("모닥불에서 단계마다 장면을 한 번씩 본다", () => {
    const g = withIrsa();
    g.depart(neighbors("harbor")[0].to);
    g.state.choices = [{ hint: "x", hintKind: "rest", kind: "rest" }];
    g.choose(0);
    g.rest();
    expect(g.state.event?.id).toBe("irsa_fire_0");
    g.answer(1);
    expect(g.state.flags).toContain("irsa:fire0_quiet");
    expect(g.state.event).toBeNull();
    expect(campScene(g.state)).toBeNull();
    g.state.companion!.trust = STAGE.at[2];
    expect(campScene(g.state)).toBe("irsa_fire_1");
    mark(g.state.flags, "irsa:fire1_asked");
    expect(campScene(g.state)).toBe("irsa_fire_2");
  });

  it("장면은 단계마다 하나씩, 고를 거리마다 표식을 남긴다", () => {
    expect(IRSA_CAMP_EVENTS.map((e) => e.id)).toEqual(["irsa_fire_0", "irsa_fire_1", "irsa_fire_2"]);
    for (const ev of IRSA_CAMP_EVENTS) for (const o of ev.options) expect(o.outcomes[0].effect?.mark?.[0]).toMatch(/^irsa:fire\d_/);
  });

  it("이르사의 말에 연애라는 말은 나오지 않는다", () => {
    const all = JSON.stringify([IRSA_TEXT.town, IRSA_TEXT.bind, IRSA_TEXT.potion, IRSA_TEXT.warn, IRSA_CAMP_EVENTS, EVENTS.map((e) => e.irsa)]);
    expect(all).not.toMatch(/연애|사랑/);
  });
});

describe("반응", () => {
  it("따랐을 때·안 따랐을 때·깎이는 선택에 가끔(REACT_CHANCE) 반응한다", () => {
    const rng = createRng(3);
    const n = 2000;
    const count = (f: (g: Game) => string[]) => {
      let k = 0;
      for (let i = 0; i < n; i++) {
        const g = withIrsa();
        if (f(g).length) k++;
      }
      return k / n;
    };
    for (const rate of [
      count((g) => onFollow(g.state, rng)),
      count((g) => onIgnore(g.state, rng)),
      count((g) => {
        g.state.companion!.trust = 12; // 경고선 위: 경고 없이 못마땅함만
        return onDeed(g.state, "cruel", rng);
      }),
    ]) {
      expect(rate).toBeGreaterThan(REACT_CHANCE - 0.05);
      expect(rate).toBeLessThan(REACT_CHANCE + 0.05);
    }
  });

  it("경고는 확률과 상관없이 늘 나온다", () => {
    const g = withIrsa();
    expect(onDeed(g.state, "cruel", fixed(0.99))).toEqual([IRSA_TEXT.warn[0]]);
  });

  it("반응은 단계마다 여럿이고, 가까워지기 전에는 \"우리\"라고 하지 않는다", () => {
    for (const pools of [IRSA_LIKED, IRSA_IGNORED, IRSA_FROWN]) {
      for (const pool of pools) expect(pool.length).toBeGreaterThanOrEqual(5);
      for (const line of [...pools[0], ...pools[1]]) expect(line).not.toContain("우리");
    }
    expect(JSON.stringify([IRSA_LIKED, IRSA_IGNORED, IRSA_FROWN])).not.toMatch(/연애|사랑/);
  });

  it("깎이는 선택이면 따르지 않은 반응은 겹치지 않는다", () => {
    for (let seed = 1; seed < 40; seed++) {
      const g = openOnRoad("net");
      g.answer(1);
      const said = g.state.story.join(" ");
      expect([...IRSA_IGNORED[0], ...IRSA_IGNORED[1], ...IRSA_IGNORED[2]].some((l) => said.includes(l))).toBe(false);
    }
  });
});

describe("저장", () => {
  it("저장 형식 3: 동료를 그대로 읽는다", () => {
    const g = withIrsa();
    g.state.companion!.trust = 9;
    const file = deserialize(serialize(g.state, 1))!;
    expect(file.state.companion?.trust).toBe(9);
  });

  it("옛 저장(버전 2)에 합류 표식이 있으면 막 합류한 이르사로, 없으면 동료 없이 읽는다", () => {
    const g = sturdy(1);
    const old = JSON.parse(serialize(g.state, 5));
    old.version = 2;
    delete old.state.companion;
    expect(deserialize(JSON.stringify(old))!.state.companion).toBeNull();
    old.state.flags = ["irsa:joined"];
    const file = deserialize(JSON.stringify(old))!;
    expect(file.state.companion?.mode).toBe("with");
    expect(file.state.companion?.town).toBe("harbor");
  });

  it("옛 저장(버전 1)도 읽는다", () => {
    const g = newGame(1);
    const old = JSON.parse(serialize(g.state, 5));
    old.version = 1;
    delete old.state.flags;
    delete old.state.companion;
    const file = deserialize(JSON.stringify(old))!;
    expect(file.state.flags).toEqual([]);
    expect(file.state.companion).toBeNull();
  });
});
