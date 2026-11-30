// 03 G1~G3: 표식(기억 장치), 말 섞기, 서리항 사슬 "귀한 집 살림 궤짝".

import { describe, expect, it } from "vitest";
import { eventById, fieldEvents, townEvents } from "../data/events/registry";
import { placeById } from "../data/places";
import { chiefOf, REGIONS } from "../data/regions";
import { UNIQUE_QUESTS } from "../data/quests";
import { activeClues } from "./clues";
import { mark, meets } from "./flags";
import { newGame, type Game } from "./game";
import { neighbors } from "./travel";
import { questTitle, turnIn } from "./quests";
import { createRng } from "./rng";
import { deserialize, serialize } from "./save";
import { talk } from "./talk";
import { exitDungeonStep, nextDungeonDoor, fightOnce, inScene, stepOnce, sturdy, finishBattle } from "./testkit";

/** 서리항에서 길을 나서 소금 창고 샛길이 보일 때까지 걷고, 그 샛길로 들어간 판 */
function enterSaltStore(g: Game) {
  g.depart(neighbors("harbor")[0].to);
  for (let n = 0; n < 200; n++) {
    const s = g.state;
    if (s.travel && !inScene(g)) {
      const i = s.choices.findIndex((c) => c.placeId === "salt_store");
      if (i >= 0) {
        g.choose(i);
        return;
      }
    }
    stepOnce(g, n);
  }
  throw new Error("소금 창고 샛길을 못 찾음");
}

/** 고정 장소를 끝까지: 방마다 첫 고를 거리, 싸움은 친다. 끝 장면 직전에서 멈춘다 */
function clearPlace(g: Game) {
  for (let n = 0; n < 200 && g.state.dungeon && !g.state.dungeon.ending; n++) {
    const s = g.state;
    if (s.battle) finishBattle(g);
    else if (s.event) g.answer(0);
    else g.enterRoom(0);
  }
}

/** 장물아비에게 option 번으로 길을 들은 판 */
function afterTorval(option: number, seed = 1): Game {
  const g = sturdy(seed);
  g.state.player.gold = 100;
  mark(g.state.flags, "chest:seen");
  g.visit("torval");
  g.answer(option);
  return g;
}

describe("표식", () => {
  it("있어야 나옴 / 있으면 안 나옴", () => {
    expect(meets(undefined, [])).toBe(true);
    expect(meets({ needs: ["a"] }, [])).toBe(false);
    expect(meets({ needs: ["a"], without: ["b"] }, ["a"])).toBe(true);
    expect(meets({ needs: ["a"], without: ["b"] }, ["a", "b"])).toBe(false);
  });

  it("같은 표식은 두 번 남지 않는다", () => {
    const f: string[] = [];
    expect(mark(f, "x")).toBe(true);
    expect(mark(f, "x")).toBe(false);
    expect(f).toEqual(["x"]);
  });

  it("오프닝의 선택이 표식으로 남는다", () => {
    const g = newGame(3, null);
    for (let n = 0; n < 200 && g.state.opening; n++) {
      if (g.state.battle) fightOnce(g);
      else g.openingChoose(g.state.opening.scene === "trap" ? 1 : 0);
    }
    expect(g.state.opening).toBeNull();
    expect(g.state.flags).toContain("opening:dragged");
    expect(g.state.flags).toContain("opening:endured");
  });

  it("고유 의뢰를 맡고 마치면, 우두머리를 쓰러뜨리면 표식이 남는다", () => {
    const g = sturdy(1);
    const i = g.state.board.findIndex((q) => q.unique === "bran");
    g.takeQuest(i);
    expect(g.state.flags).toContain("took:bran");
    g.state.quests[0].progress = 1;
    turnIn(g.state, "harbor");
    expect(g.state.flags).toContain("quest:bran");
  });

  it("옛 저장(버전 1)도 빈 표식으로 읽는다", () => {
    const g = newGame(1);
    const old = JSON.parse(serialize(g.state, 5));
    old.version = 1;
    delete old.state.flags;
    const file = deserialize(JSON.stringify(old))!;
    expect(file).not.toBeNull();
    expect(file.state.flags).toEqual([]);
  });
});

describe("말 섞기 (서리항)", () => {
  it("소문 2~3줄, 아무 일도 안 했으면 표식 붙은 소문은 없다", () => {
    for (let seed = 1; seed < 20; seed++) {
      const lines = talk("harbor", [], createRng(seed));
      expect(lines.length).toBeGreaterThanOrEqual(2);
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(lines.join()).not.toContain("토르발");
    }
  });

  it("내가 한 일에 따라 소문이 바뀌고, 다시 찾아간 브란이 다른 말을 한다", () => {
    const lines = talk("harbor", ["took:bran", "chest:seen"], createRng(1)).join("\n");
    expect(lines).toContain("하랄은 아직 숨을 쉬나");
    expect(lines).toContain("토르발");
    const after = talk("harbor", ["took:bran", "quest:bran", "chief:pirate_chief"], createRng(1)).join("\n");
    expect(after).toContain("배가 셋");
    expect(after).not.toContain("하랄은 아직");
  });

  it("마을 버튼으로 듣는다", () => {
    const g = sturdy(1);
    g.talk();
    expect(g.state.story[0]).toContain("젖은 닻");
    expect(g.state.story.length).toBeGreaterThanOrEqual(3);
  });
});

describe("서리항 사슬: 귀한 집 살림 궤짝", () => {
  it("길 위에서 밀수꾼을 만나기만 해도 사슬이 시작되고 실마리가 적힌다", () => {
    expect(eventById("smugglers").marks).toContain("chest:seen");
    const g = sturdy(1);
    g.depart(neighbors("harbor")[0].to);
    for (let n = 0; n < 400 && !g.state.flags.includes("chest:seen"); n++) {
      const s = g.state;
      const i = s.travel && !inScene(g) ? s.choices.findIndex((c) => c.eventId === "smugglers") : -1;
      if (i >= 0) g.choose(i);
      else if (!s.travel && !inScene(g)) g.depart(neighbors(s.at)[0].to);
      else stepOnce(g, n);
    }
    expect(g.state.flags).toContain("chest:seen");
    expect(activeClues(g.state.flags)[0]).toContain("토르발");
  });

  it("사슬을 시작하기 전에는 길 위 밀수꾼 단서가 더 자주 나오고, 만난 뒤에는 원래대로다", async () => {
    const { hintsFor } = await import("./choices");
    const share = (flags: string[]) => {
      const hs = hintsFor("harbor", "event", flags);
      return hs.filter((h) => eventById("smugglers").hints.includes(h)).length / hs.length;
    };
    expect(share([])).toBeGreaterThan(share(["chest:seen"]) * 2);
  });

  it("장물아비는 궤짝을 본 뒤에만 찾아갈 수 있고, 길을 들으면 버튼이 사라진다", () => {
    expect(townEvents("harbor", [])).toEqual([]);
    expect(townEvents("harbor", ["chest:seen"]).map((e) => e.id)).toEqual(["torval"]);
    const g = afterTorval(0);
    expect(g.state.flags).toEqual(expect.arrayContaining(["chest:torval", "chest:threat"]));
    expect(townEvents("harbor", g.state.flags)).toEqual([]);
    expect(g.state.story.join()).toContain("실마리");
  });

  it("마을 장면이 끝나면 저장한다 (죽어도 고른 것이 남게)", () => {
    const saves: string[][] = [];
    const g = newGame(1, "northman", { onSave: (st) => saves.push([...st.flags]) });
    mark(g.state.flags, "chest:seen");
    g.visit("torval");
    g.answer(0);
    expect(saves.at(-1)).toContain("chest:threat");
  });

  it("그냥 돌아서면 다시 찾아갈 수 있다", () => {
    const g = afterTorval(3);
    expect(g.state.flags).not.toContain("chest:torval");
    expect(townEvents("harbor", g.state.flags).length).toBe(1);
  });

  it("골드가 모자라면 돈 주기는 못 고른다", () => {
    const g = sturdy(1);
    g.state.player.gold = 0;
    mark(g.state.flags, "chest:seen");
    g.visit("torval");
    g.answer(1);
    expect(g.state.event).not.toBeNull();
    expect(g.state.flags).not.toContain("chest:paid");
  });

  it("소금 창고 샛길은 길을 들은 뒤 서리항 길에서만, 속이지 않고 나온다", () => {
    expect(fieldEvents("harbor", []).some((e) => e.place !== "field")).toBe(false);
    const g = afterTorval(1);
    enterSaltStore(g);
    expect(g.state.dungeon?.place).toBe("salt_store");
    expect(g.state.story).toEqual([...placeById("salt_store").enter]);
  });

  it("겁을 주면 창고에서 패거리가 기다리고, 두목은 이미 나를 본다", () => {
    const g = afterTorval(0);
    enterSaltStore(g);
    expect(nextDungeonDoor(g).eventId).toBe("salt_gate_threat");
    for (let n = 0; n < 100 && !g.state.battle?.chief; n++) {
      const s = g.state;
      if (s.battle) finishBattle(g);
      else if (s.event) g.answer(0);
      else g.enterRoom(0);
    }
    expect(g.state.battle!.enemy.name).toBe("밀수꾼 두목 크누트");
    expect(g.state.battle!.opening).toBeUndefined();
  });

  it("돈을 주면 뒷문으로 들어가고, 두목을 기습할 수 있다", () => {
    const g = afterTorval(1);
    expect(g.state.player.gold).toBe(75);
    enterSaltStore(g);
    expect(nextDungeonDoor(g).eventId).toBe("salt_gate_paid");
    for (let n = 0; n < 100 && !g.state.battle?.chief; n++) {
      if (g.state.event) g.answer(0);
      else g.enterRoom(0);
    }
    expect(g.state.battle!.opening).toBe(true);
  });

  it("속이면 문은 쉽게 열리지만 두목은 알고 있다", () => {
    const g = afterTorval(2);
    enterSaltStore(g);
    expect(nextDungeonDoor(g).eventId).toBe("salt_gate_lied");
    for (let n = 0; n < 100 && !g.state.battle?.chief; n++) {
      if (g.state.event) g.answer(0);
      else g.enterRoom(0);
    }
    expect(g.state.battle!.opening).toBeUndefined();
    expect(g.state.story.join()).toContain("영주 사람");
  });

  it("창고에서 이르사가 오프닝을 기억한다", () => {
    const g = afterTorval(1);
    mark(g.state.flags, "opening:dragged");
    enterSaltStore(g);
    g.enterRoom(0);
    g.answer(0);
    g.enterRoom(0);
    expect(g.state.event!.id).toBe("salt_irsa");
    expect(g.state.story.join()).toContain("손목");
  });

  it("두목을 쓰러뜨리면 소금이빨, 책을 돌려주면 이르사가 합류하고 사슬이 끝난다", () => {
    const g = afterTorval(1);
    enterSaltStore(g);
    clearPlace(g);
    expect(g.state.player.bag).toContain("saltfang");
    expect(g.state.dungeon!.ending).toBe(true);
    expect(g.state.event!.id).toBe("salt_end");
    g.answer(0);
    expect(g.state.dungeon).toBeNull();
    expect(g.state.flags).toEqual(expect.arrayContaining(["chest:done", "chest:book_returned", "irsa:joined", "chief:smuggler_boss"]));
    expect(activeClues(g.state.flags)).toEqual([]);
    expect(g.state.player.bag).not.toContain("irsa_book");
    expect(g.state.journal[0]).toContain("소금 창고");
    expect(g.state.journal.length).toBe(1);
    // 사슬이 끝나면 샛길은 더 안 나온다
    expect(g.state.choices.some((c) => c.placeId)).toBe(false);
  });

  it("책을 내가 가지면 짐에 들어오고, 그래도 이르사는 합류한다", () => {
    const g = afterTorval(1);
    enterSaltStore(g);
    clearPlace(g);
    g.answer(1);
    expect(g.state.player.bag).toContain("irsa_book");
    expect(g.state.flags).toEqual(expect.arrayContaining(["chest:book_kept", "irsa:joined"]));
  });

  it("두목에게서 달아나면 아무것도 남지 않고 다시 올 수 있다", () => {
    const g = afterTorval(1);
    enterSaltStore(g);
    for (let n = 0; n < 100 && !g.state.battle?.chief; n++) {
      if (g.state.event) g.answer(0);
      else g.enterRoom(0);
    }
    g.act("fight");
    g.state.player.st = g.state.player.maxSt;
    for (let n = 0; n < 50 && g.state.battle; n++) g.act("flee");
    expect(g.state.battle).toBeNull();
    expect(g.state.dungeon?.current).toBe(2);
    while (g.state.dungeon) exitDungeonStep(g);
    expect(g.state.dungeon).toBeNull();
    expect(g.state.flags).not.toContain("chest:done");
  });

  it("이름 있는 물건은 상점·드롭·보상에 나오지 않는다", async () => {
    const { GEAR_IDS } = await import("./items");
    expect(GEAR_IDS).not.toContain("saltfang");
  });
});

describe("하랄 뒤의 해적 소굴", () => {
  it("하랄을 잡으면 부하 에길이, 에길을 잡으면 새 두목이 자리를 잇는다", () => {
    expect(chiefOf("harbor", []).name).toBe("외팔이 하랄");
    expect(chiefOf("harbor", ["chief:pirate_chief"]).name).toBe("갈고리 에길");
    expect(chiefOf("harbor", ["chief:pirate_chief", "chief:pirate_heir"]).name).toBe("소굴의 새 두목");
    expect(chiefOf("pines", ["chief:pirate_chief"])).toBe(REGIONS.pines.dungeon.chief);
  });

  it("던전 의뢰 제목도 지금 우두머리 이름을 쓴다", () => {
    const q = { id: 1, kind: "clear" as const, giver: "harbor" as const, region: "harbor" as const, progress: 0, reward: { gold: 1 } };
    expect(questTitle(q, ["chief:pirate_chief"])).toContain("갈고리 에길");
  });

  it("브란의 의뢰를 맡기 전에 하랄을 잡아도, 서리항에 닿으면 브란이 알아보고 보상을 준다", () => {
    const g = sturdy(1);
    const gold = g.state.player.gold;
    mark(g.state.flags, "chief:pirate_chief");
    const lines = turnIn(g.state, "harbor");
    expect(g.state.uniqueDone).toContain("bran");
    expect(lines.join()).toContain("부탁도 안 했는데");
    const bran = UNIQUE_QUESTS.find((u) => u.id === "bran")!;
    expect(g.state.player.gold).toBe(gold + bran.reward.gold);
  });
});
