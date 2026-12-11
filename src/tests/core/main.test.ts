// 03 G8 메인 첫 장, G9 옛 글자 엮기.

import { describe, expect, it } from "vitest";
import { eventById } from "../../data/events/registry";
import { MAIN_LEVEL, SAGA_SCENES, sagaScene } from "../../data/main";
import { PLACES, placeById } from "../../data/places";
import { battleTurn } from "../../core/combat/battle";
import { makeEnemy } from "../../core/combat/enemy";
import { activeClues } from "../../core/world/clues";
import { introOf, shownOptions } from "../../core/world/events";
import { mark, meets } from "../../shared/flags";
import type { Battle } from "../../shared/state";
import { learnLetters, WORD, wovenOf } from "../../core/character/letters";
import { neighbors } from "../../core/explore/travel";
import { attackOf } from "../../core/character/player";
import { createRng } from "../../core/infra/rng";
import { nextDungeonDoor, fightOnce, inScene, stepOnce, sturdy, atTown, walkInto } from "../testkit";
import { newCompanion } from "../../core/world/companion";
import type { Game } from "../../core/game";

const at = atTown;

/** 고정 장소를 우두머리까지 지나 끝 장면(고정 장면 틀)이 열릴 때까지. 방마다 pick 번(보이는 것 중) */
function clearToSaga(g: Game, pick = 0) {
  for (let n = 0; n < 300 && g.state.dungeon && !g.state.saga; n++) {
    const s = g.state;
    if (s.battle) fightOnce(g);
    else if (s.event) {
      const shown = shownOptions(eventById(s.event.id), s.flags);
      g.answer(shown[Math.min(pick, shown.length - 1)]);
    } else g.enterRoom(0);
  }
}

/** 고정 장면에서 이 글을 가진 고를 거리를 고른다 */
function pickSaga(g: Game, label: string) {
  const sc = sagaScene(g.state.saga!.scene);
  const i = sc.options.findIndex((o) => o.label.includes(label));
  expect(i).toBeGreaterThanOrEqual(0);
  g.sagaChoose(i);
}

describe("데이터 (03 G8)", () => {
  it("장면이 가리키는 다음 장면은 모두 있다", () => {
    for (const sc of SAGA_SCENES) for (const o of sc.options) if (o.next !== "end") expect(() => sagaScene(o.next)).not.toThrow();
    for (const p of PLACES) if (p.saga) expect(() => sagaScene(p.saga!)).not.toThrow();
  });

  it("블리크본 배로우는 방이 셋이다", () => {
    expect(placeById("knee_barrow").rooms.length).toBe(3);
  });
});

describe("메인 첫 장 (03 G8)", () => {
  it("레벨이 차기 전에는 계기가 없고, 차면 어느 마을에 닿든 소문 장면이 열린다", () => {
    const g = at("harbor");
    g.depart("pines");
    for (let n = 0; n < 200 && g.state.travel; n++) stepOnce(g);
    expect(g.state.saga).toBeNull();
    g.state.player.level = MAIN_LEVEL;
    g.depart(neighbors(g.state.at)[0].to);
    for (let n = 0; n < 200 && (g.state.travel || (inScene(g) && !g.state.saga)); n++) stepOnce(g);
    expect(g.state.saga?.scene).toBe("m_rumor");
    expect(g.state.flags).toContain("main:rumor");
    g.sagaChoose(0);
    expect(g.state.saga).toBeNull();
    expect(activeClues(g.state.flags).some((c) => c.includes("아슬라크"))).toBe(true);
  });

  it("본베일에서 아슬라크를 찾아가면 브라더후드가 아니어도 만나 주고, 흠집이 처음 글자로 읽힌다", () => {
    const g = at("bones", ["main:rumor"]);
    expect(g.state.brotherhood).toBeNull();
    g.beginSaga("aslak");
    expect(g.state.saga?.scene).toBe("m_aslak");
    expect(g.state.story.join("")).toContain("브라더후드 사람이 아니다");
    g.sagaChoose(0);
    expect(g.state.story.join("")).toContain("글자다");
    pickSaga(g, "글자다");
    expect(g.state.story.join("")).toContain("흠집을 읽는 자");
    pickSaga(g, "블리크본 배로우로");
    expect(g.state.saga).toBeNull();
    expect(g.state.flags).toContain("main:aslak");
    // 다른 마을에서는 찾아갈 수 없다
    const h = at("harbor", ["main:rumor"]);
    h.beginSaga("aslak");
    expect(h.state.saga).toBeNull();
  });

  function toBoss(release: boolean, pick = 0): Game {
    const g = at("bones", ["main:rumor", "main:aslak"]);
    g.state.player.level = MAIN_LEVEL;
    walkInto(g, "knee_barrow");
    expect(g.state.dungeon?.place).toBe("knee_barrow");
    clearToSaga(g, pick);
    expect(g.state.saga?.scene).toBe("m_fallen");
    // 첫 장 보상: 불과 멈춤 → 불타는 족쇄
    expect(g.state.flags).toEqual(expect.arrayContaining(["letter:fire", "letter:stop", "main:barrow"]));
    expect(wovenOf(g.state.flags)).toEqual(["shackle"]);
    g.sagaChoose(0);
    expect(g.state.saga?.scene).toBe("m_choice");
    pickSaga(g, release ? "놓아준다" : "브라더후드에 넘긴다");
    expect(g.state.saga?.scene).toBe("m_ledger");
    expect(g.state.story.join("")).toContain(release ? "윈드워치" : "밧줄로 묶었다");
    expect(g.state.story.join("")).toContain("빙하로");
    g.sagaChoose(0);
    expect(g.state.saga).toBeNull();
    expect(g.state.dungeon).toBeNull();
    expect(g.state.flags).toContain("main:done");
    return g;
  }

  it("블리크본 배로우의 부두목을 쓰러뜨리면 글자를 읽고, 넘기면 표식이 남는다", () => {
    const g = toBoss(false);
    expect(g.state.flags).toContain("main:handed");
    expect(g.state.flags).not.toContain("main:released");
    // 길로 나왔다
    expect(g.state.travel).not.toBeNull();
  });

  it("놓아주면 이르사가 좋아하고 떡밥 한 줄이 더 붙는다", () => {
    const g = at("bones", ["main:rumor", "main:aslak"]);
    g.state.companion = newCompanion("bones");
    const trust = g.state.companion.trust;
    walkInto(g, "knee_barrow");
    clearToSaga(g, 2); // 방마다 셋째(털기·기다리기)를 고르고 이르사가 권하는 것은 따르지 않는다
    g.sagaChoose(0);
    pickSaga(g, "놓아준다");
    expect(g.state.flags).toContain("main:released");
    expect(g.state.companion!.trust).toBeGreaterThan(trust);
    expect(g.state.story.join("")).toContain("언젠가 다시 와");
  });

  it("블리크본 배로우 팔뼈·옛 글자 앞에서 이르사의 서리 룬이 공명하고, 본베일 회관에서 아슬라크가 이를 알아본다", () => {
    const g = at("bones", ["main:rumor", "main:aslak"]);
    g.state.companion = newCompanion("bones");
    walkInto(g, "knee_barrow");
    clearToSaga(g, 0);
    expect(g.state.saga?.scene).toBe("m_fallen");
    expect(g.state.story.join("")).toContain("서리 룬");
    expect(g.state.story.join("")).toContain("공명");

    const h = at("bones");
    h.state.companion = newCompanion("bones");
    h.openHall();
    expect(h.state.story.join("")).toContain("거인 뼈 조각");
    expect(h.state.story.join("")).toContain("청록빛");
    h.visit("bro_irsa_lore");
    expect(h.state.story.join("")).toContain("금기 룬");
    expect(h.state.story.join("")).toContain("서리피");
    const t0 = h.state.companion!.trust;
    h.answer(0);
    expect(h.state.flags).toContain("brother:irsa_seen");
    expect(h.state.companion!.trust).toBeGreaterThan(t0);
  });

  it("끝낸 뒤 아슬라크에게 알리면 맺음 장면이 있다", () => {
    const g = toBoss(true);
    for (let n = 0; n < 300 && (g.state.travel || inScene(g)); n++) {
      if (g.state.travel && g.state.travel.to !== "bones" && !inScene(g)) g.turnBack();
      stepOnce(g, n);
    }
    expect(g.state.at).toBe("bones");
    const gold = g.state.player.gold;
    g.beginSaga("report");
    expect(g.state.saga?.scene).toBe("m_report");
    g.sagaChoose(0);
    expect(g.state.flags).toContain("main:reported");
    expect(g.state.player.gold).toBe(gold + 30);
  });

  it("갈비뼈 들판은 첫 장 전에는 흠집, 뒤에는 아직 엮을 수 없는 글자다", () => {
    const ev = eventById("giant_rib");
    const before = introOf(ev, []).join("");
    expect(before).toContain("가지런한 흠집");
    expect(before).not.toContain("엮을 수 없는");
    expect(introOf(ev, ["main:done"]).join("")).toContain("아직 엮을 수 없는 글자");
  });
});

describe("옛 글자 (03 G9)", () => {
  const battle = (hp = 200): Battle => ({ enemy: { ...makeEnemy({ id: "x", name: "허수아비", maxHp: hp, atk: 5, def: 3, gold: [0, 0], weight: 0 }, 1) } });

  it("정해진 쌍만 엮이고, 글자가 늘면 엮을 것이 는다", () => {
    const flags: string[] = [];
    expect(wovenOf(flags)).toEqual([]);
    learnLetters(flags, ["fire", "stop"]);
    expect(wovenOf(flags)).toEqual(["shackle"]);
    const lines = learnLetters(flags, ["blood"]);
    expect(lines.join("")).toContain("끓는 피");
    expect(wovenOf(flags)).toEqual(["shackle", "boil"]);
    learnLetters(flags, ["breath"]);
    expect(wovenOf(flags)).toEqual(["shackle", "boil", "share", "still"]);
    // 이미 익힌 글자는 다시 알리지 않는다
    expect(learnLetters(flags, ["fire"])).toEqual([]);
  });

  it("불타는 족쇄: 적이 두 턴 움직이지 못하고 타며, 싸움마다 한 번만 쓴다", () => {
    const g = sturdy(1);
    const p = g.state.player;
    const rng = createRng(1);
    const b = battle();
    const hp = p.hp;
    const r = battleTurn(b, p, "word", rng, 0, undefined, "shackle");
    expect(r.outcome).toBe("ongoing");
    expect(b.word).toBe(true);
    expect(p.hp).toBe(hp); // 족쇄에 묶여 적이 치지 못했다
    expect(b.enemy.hp).toBe(200 - 2 * Math.ceil(attackOf(p) * WORD.shackleBurn));
    battleTurn(b, p, "guard", rng);
    expect(p.hp).toBe(hp);
    battleTurn(b, p, "guard", rng);
    expect(p.hp).toBeLessThan(hp);
    // 두 번째는 턴을 쓰지 않는다
    const again = battleTurn(b, p, "word", rng, 0, undefined, "shackle");
    expect(again.lines[0]).toContain("이미 글자를 엮었다");
  });

  it("끓는 피는 방어를 꿰뚫고, 나눈 숨은 그만큼 되찾고, 멎은 숨은 세 번 비껴간다", () => {
    const g = sturdy(1);
    const p = g.state.player;
    const rng = createRng(2);
    let b = battle();
    battleTurn(b, p, "word", rng, 0, undefined, "boil");
    expect(200 - b.enemy.hp).toBe(Math.ceil(attackOf(p) * WORD.boil));
    p.hp = 100;
    b = battle();
    battleTurn(b, p, "word", rng, 0, undefined, "share");
    const took = 200 - b.enemy.hp;
    expect(took).toBe(Math.ceil(attackOf(p) * WORD.share));
    expect(p.hp).toBeLessThanOrEqual(100 + took); // 되찾은 뒤 적이 한 번 쳤다
    expect(p.hp).toBeGreaterThan(100);
    // 체력이 가득 찬 상태에서 나눈 숨을 쓰면 체력 +0 꼬리를 붙이지 않는다
    p.hp = p.maxHp;
    b = battle();
    const fullShare = battleTurn(b, p, "word", rng, 0, undefined, "share");
    expect(fullShare.lines[0]).not.toContain("체력 +0");
    b = battle();
    p.st = 0;
    const hp = p.hp;
    battleTurn(b, p, "word", rng, 0, undefined, "still");
    expect(p.st).toBe(p.maxSt);
    battleTurn(b, p, "guard", rng);
    battleTurn(b, p, "guard", rng);
    expect(p.hp).toBe(hp);
    battleTurn(b, p, "guard", rng);
    expect(p.hp).toBeLessThan(hp);
  });

  it("게임에서는 엮은 능력이 있어야 쓰고, 오프닝에는 없다", () => {
    const g = sturdy(3);
    g.state.battle = battle();
    g.act("word", 0);
    expect(g.state.battle!.word).toBeUndefined();
    mark(g.state.flags, "letter:fire", "letter:stop");
    g.act("word", 0);
    expect(g.state.battle!.word).toBe(true);
  });

  it("다 본 거인 갈비 굴에 첫 장 뒤 다시 가면 피 글자 장면이 먼저 나온다", () => {
    const g = at("bones", ["found:rib_hollow", "place:rib_hollow", "main:done", "letter:fire", "letter:stop"]);
    g.sidetrip("rib_hollow");
    expect(g.state.dungeon?.hollow).toBe(true);
    expect(nextDungeonDoor(g).eventId).toBe("rh_letter");
    g.enterRoom(0);
    g.answer(0);
    expect(g.state.flags).toContain("letter:blood");
    expect(wovenOf(g.state.flags)).toContain("boil");
    // 읽은 뒤에는 평범한 빈 곳
    for (let n = 0; n < 100 && (g.state.travel || inScene(g)); n++) stepOnce(g);
    g.sidetrip("rib_hollow");
    expect(nextDungeonDoor(g).eventId).toBeUndefined();
  });

  it("처음 가는 두개골 틈에서 첫 장 뒤라면 숨 글자를 읽을 수 있고, 첫 장 전에는 그 고를 거리가 없다", () => {
    const ev = eventById("sr_skull");
    const label = (flags: string[]) => shownOptions(ev, flags).map((i) => ev.options[i].label);
    expect(label([]).some((l) => l.includes("글자"))).toBe(false);
    expect(label(["main:done"]).some((l) => l.includes("글자"))).toBe(true);
    expect(meets(eventById("sr_letter"), ["main:done", "letter:breath"])).toBe(false);
  });
});
