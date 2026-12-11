// 던전 방 트리, 움직임, 전투 후퇴, 쉼터와 궤짝.

import { describe, expect, it } from "vitest";
import { DUNGEON_TEXT, ROOM_HINTS } from "../../content/explore";
import { DUNGEON_FEATURES } from "../../data/events/dungeon";
import { DUNGEON_EVENTS, EVENT_COOLDOWN, eventById } from "../../data/events/registry";
import { itemDef } from "../../data/items";
import { PLACES } from "../../data/places";
import { REGIONS, REGION_IDS } from "../../data/regions";
import { newCompanion } from "../../core/world/companion";
import { currentRoom, DUNGEON_ROOMS, HEART_CHANCE, newDungeon, newPlace, REWARD_GOLD, rollChest, rollReward, TRAP_DAMAGE } from "../../core/explore/dungeon";
import type { Dungeon } from "../../shared/state";
import { resumeGame, type Game } from "../../core/game";
import { HEART_MAXHP, SHOP_ITEM_IDS, useItem } from "../../core/character/items";
import { newPlayer } from "../../core/character/player";
import { createRng } from "../../core/infra/rng";
import { deserialize, serialize } from "../../core/infra/save";
import { engage, exitDungeonStep, finishBattle, inScene, reach, sturdy } from "../testkit";

function pathTo(d: Dungeon, target: number): number[] {
  const path = [];
  for (let id = target; d.rooms[id].parent !== null; ) {
    const parent = d.rooms[id].parent!;
    path.unshift(d.rooms[parent].children.indexOf(id));
    id = parent;
  }
  return path;
}

function enterTarget(g: Game, target: number) {
  for (const index of pathTo(g.state.dungeon!, target)) {
    g.enterRoom(index);
    if (g.state.battle?.chief) break;
    if (g.state.event) g.answer(eventById(g.state.event.id).options.length - 1);
    if (g.state.battle) finishBattle(g);
  }
}

function atRoom(kind: "battle" | "chief" | "shelter" | "event", seed = 1): [Game, number] {
  for (let i = seed; i < seed + 100; i++) {
    const g = reach("dungeon", i);
    const id = g.state.dungeon!.rooms.findIndex((r) => r.kind === kind);
    if (id >= 0) return [g, id];
  }
  throw new Error(kind);
}

describe("던전 갈림길", () => {
  it("입구에서 뻗은 방 트리와 최대 1개의 이벤트 방, 깊이가 다양한 막다른 우두머리 방을 만든다", () => {
    for (const region of REGION_IDS) {
      const bossDepths = new Set<number>();
      let withEvent = 0;
      let withoutEvent = 0;
      let featureSeen = 0;
      for (let seed = 1; seed <= 100; seed++) {
        const d = newDungeon(createRng(seed), region);
        expect(d.rooms.length).toBeGreaterThanOrEqual(DUNGEON_ROOMS[0]);
        expect(d.rooms.length).toBeLessThanOrEqual(DUNGEON_ROOMS[1]);
        expect(d.rooms[0].children).toHaveLength(2);
        expect(d.rooms.filter((r) => r.visited)).toEqual([d.rooms[0]]);
        const boss = d.rooms.filter((r) => r.kind === "chief");
        expect(boss).toHaveLength(1);
        expect(boss[0].children).toHaveLength(0);
        expect(ROOM_HINTS.battle).toContain(boss[0].hint);
        bossDepths.add(boss[0].depth);
        const events = d.rooms.filter((r) => r.kind === "event");
        expect(events.length).toBeLessThanOrEqual(1);
        if (events.length === 1) {
          withEvent++;
          if (events[0].eventId === DUNGEON_FEATURES[region]) featureSeen++;
        } else {
          withoutEvent++;
        }
        for (const [id, room] of d.rooms.entries()) {
          expect(pathTo(d, id)).toHaveLength(room.depth);
          if (room.parent !== null) expect(d.rooms[room.parent].children).toContain(id);
          expect(Boolean(room.chest)).toBe(!room.children.length && room.kind !== "chief");
        }
      }
      expect(bossDepths.size).toBeGreaterThan(2);
      expect(withEvent).toBeGreaterThan(0);
      expect(withoutEvent).toBeGreaterThan(0);
      expect(featureSeen).toBeGreaterThan(0);
    }
  });

  it("이미 본 던전 이벤트는 쿨다운 동안 다시 나오지 않고, 안 본 이벤트를 우선 고른다", () => {
    const allIds = [DUNGEON_FEATURES.harbor, ...DUNGEON_EVENTS.map((e) => e.id)];
    const allSeen = Object.fromEntries(allIds.map((id) => [id, 10]));
    // 쿨다운 안이면 이벤트 방이 아예 나오지 않는다
    for (let seed = 1; seed <= 50; seed++) {
      const d = newDungeon(createRng(seed), "harbor", [], allSeen, 10 + EVENT_COOLDOWN - 1);
      expect(d.rooms.filter((r) => r.kind === "event")).toHaveLength(0);
    }
    // 하나만 안 봤으면 이벤트 방이 뜰 때 반드시 그 이벤트가 나온다
    const onlyUnseen = allIds[0];
    const partialSeen = Object.fromEntries(allIds.slice(1).map((id) => [id, 0]));
    let hits = 0;
    for (let seed = 1; seed <= 50; seed++) {
      const d = newDungeon(createRng(seed), "harbor", [], partialSeen, 100);
      for (const r of d.rooms.filter((x) => x.kind === "event")) {
        expect(r.eventId).toBe(onlyUnseen);
        hits++;
      }
    }
    expect(hits).toBeGreaterThan(0);
  });

  it("일반 방은 장면 싸움이며, 달아난 적과 상태는 그대로 남는다", () => {
    const [g, id] = atRoom("battle");
    const d = g.state.dungeon!;
    const path = pathTo(d, id);
    let parent = 0;
    for (const i of path.slice(0, -1)) parent = d.rooms[parent].children[i];
    enterTarget(g, parent);
    g.enterRoom(path.at(-1)!);
    const enemy = g.state.battle!.enemy;
    expect(g.state.battle!.scene).toBe(1);
    expect(REGIONS[d.region].enemies.map((e) => e.id)).toContain(enemy.id);
    const steps = g.state.step;
    g.state.player.bag.push("smoke");
    g.act("item", g.state.player.bag.length - 1);
    expect(d.current).toBe(parent);
    expect(g.state.battle).toBeNull();
    expect(d.rooms[id].settled).toBe(false);
    g.enterRoom(path.at(-1)!);
    expect(g.state.battle!.enemy).toBe(enemy);
    expect(g.state.step).toBe(steps);

    g.state.player.bag.push("smoke");
    g.act("item", g.state.player.bag.length - 1);
    const saved = deserialize(serialize(g.state))!;
    const resumed = resumeGame(saved.state, 91);
    expect(resumed.state.dungeon?.current).toBe(parent);
    resumed.enterRoom(path.at(-1)!);
    expect(resumed.state.battle!.enemy).toEqual(enemy);
    expect(resumed.state.step).toBe(steps);
  });

  it("이미 지난 방을 오갈 때 시간·걸음·동료·기력·마력·전리품이 그대로다", () => {
    const [g, id] = atRoom("shelter");
    const { state: s } = g;
    s.companion = newCompanion(s.at);
    enterTarget(g, id);
    const d = s.dungeon!;
    s.player.st = 0;
    s.player.mp = 0;
    const snapshot = structuredClone({ clock: s.clock, step: s.step, p: s.player, ally: s.companion });
    g.leaveDungeon();
    expect(d.current).toBe(id);
    g.backRoom();
    g.enterRoom(currentRoom(d).children.indexOf(id));
    expect(d.current).toBe(id);
    expect({ clock: s.clock, step: s.step, p: s.player, ally: s.companion }).toEqual(snapshot);
    expect(s.story).toEqual([DUNGEON_TEXT.revisit]);
    while (s.dungeon) exitDungeonStep(g);
    expect(inScene(g)).toBe(false);
  });

  it("쉼터는 한 번만 회복시키고 이르사 모닥불 이야기를 열지 않는다", () => {
    const [g, id] = atRoom("shelter");
    const s = g.state;
    s.companion = newCompanion(s.at);
    enterTarget(g, id);
    const ally = structuredClone(s.companion);
    Object.assign(s.player, { hp: 10, maxHp: 30, st: 0, mp: 0 });
    g.restDungeon();
    expect(s.player.hp).toBe(16);
    expect(s.player.st).toBe(Math.ceil(s.player.maxSt * 0.5));
    expect(s.player.mp).toBe(Math.ceil(s.player.maxMp * 0.5));
    expect(s.event).toBeNull();
    expect(s.companion).toEqual(ally);
    const clock = s.clock;
    g.backRoom();
    g.enterRoom(currentRoom(s.dungeon!).children.indexOf(id));
    g.restDungeon();
    expect(s.player.hp).toBe(16);
    expect(s.clock).toBe(clock);
  });

  it("일반 던전에는 쉼터가 최대 1개까지만 생성된다", () => {
    let withShelter = 0;
    let withoutShelter = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const d = newDungeon(createRng(seed), "harbor");
      const shelters = d.rooms.filter((r) => r.kind === "shelter").length;
      expect(shelters).toBeLessThanOrEqual(1);
      if (shelters === 1) withShelter++;
      else withoutShelter++;
    }
    expect(withShelter).toBeGreaterThan(0);
    expect(withoutShelter).toBeGreaterThan(0);
  });

  it("던전 단서와 길 위 단서는 겹치지 않는다", () => {
    const dungeon = [...DUNGEON_EVENTS.flatMap((e) => e.hints), ...Object.values(ROOM_HINTS).flat()];
    const field = REGION_IDS.flatMap((r) => Object.values(REGIONS[r].hints).flat());
    expect(new Set(dungeon).size).toBe(dungeon.length);
    for (const h of dungeon) expect(field).not.toContain(h);
  });

  it("지역 특색 방의 이르사 반응과 지역별 물건을 실제 선택으로 확인한다", () => {
    const finds = { harbor: "potion", pines: "miner_tools", bones: "grave_ring", plateau: "bomb" };
    for (const region of REGION_IDS) {
      const g = sturdy(21);
      g.state.companion = newCompanion(g.state.at);
      let d = newDungeon(createRng(1), region);
      for (let seed = 1; seed <= 200; seed++) {
        d = newDungeon(createRng(seed), region);
        if (d.rooms.some((room) => room.eventId === DUNGEON_FEATURES[region])) break;
      }
      g.state.dungeon = d;
      const id = d.rooms.findIndex((room) => room.eventId === DUNGEON_FEATURES[region]);
      expect(id).toBeGreaterThan(0);
      enterTarget(g, d.rooms[id].parent!);
      g.enterRoom(currentRoom(d).children.indexOf(id));
      expect(g.state.event?.id).toBe(DUNGEON_FEATURES[region]);
      expect(g.state.story.join()).toContain("이르사");
      const prior = g.state.player.bag.filter((item) => item === finds[region]).length;
      g.answer(0);
      expect(g.state.player.bag.filter((item) => item === finds[region])).toHaveLength(prior + 1);
      g.backRoom();
      g.enterRoom(currentRoom(d).children.indexOf(id));
      expect(g.state.event).toBeNull();
    }
  });
});

describe("우두머리와 보물", () => {
  it("해적 소굴 퇴치 의뢰와 세 두목의 계승이 트리에서 실제로 이어진다", () => {
    const g = sturdy(11);
    g.takeQuest(g.state.board.findIndex((q) => q.unique === "bran"));
    g.depart("pines");
    for (const [index, id] of ["pirate_chief", "pirate_heir", "pirate_upstart"].entries()) {
      const d = newDungeon(createRng(index + 1), "harbor", g.state.flags);
      g.state.dungeon = d;
      enterTarget(g, d.rooms.findIndex((room) => room.kind === "chief"));
      expect(g.state.battle?.enemy.id).toBe(id);
      finishBattle(g);
      expect(g.state.dungeon).toBeNull();
      expect(g.state.flags).toContain(`chief:${id}`);
      expect(g.state.quests.find((q) => q.unique === "bran")?.progress).toBe(1);
    }
  });

  it("우두머리전은 턴제이며, 달아나면 같은 적이 남고 이기면 지름길로 나온다", () => {
    const [g, id] = atRoom("chief");
    const d = g.state.dungeon!;
    enterTarget(g, id);
    const boss = g.state.battle!;
    expect(boss.chief).toBe(true);
    expect(boss.scene).toBeUndefined();
    const chief = REGIONS[d.region].dungeon.chief;
    expect(boss.enemy.id).toBe(chief.id);
    expect(g.state.story).toEqual(expect.arrayContaining([...chief.intro]));
    engage(g);
    const goldBefore = g.state.player.gold;
    g.state.player.bag.push("smoke");
    g.act("item", g.state.player.bag.length - 1);
    expect(d.current).toBe(d.rooms[id].parent);
    expect(g.state.player.gold).toBe(goldBefore);
    expect(g.state.tally.chiefs).toBe(0);
    g.enterRoom(currentRoom(d).children.indexOf(id));
    expect(g.state.battle!.enemy).toBe(boss.enemy);
    finishBattle(g);
    expect(g.state.dungeon).toBeNull();
    expect(g.state.player.gold - goldBefore).toBeGreaterThanOrEqual(REWARD_GOLD[0] + chief.gold[0]);
    expect(g.state.story).toContain(chief.won);
  });

  it("덫은 포기하거나 해체를 시도한다. 실패하면 체력이 줄고 같은 궤짝은 다시 열리지 않는다", () => {
    const outcomes = new Set<number>();
    for (let seed = 1; seed <= 50; seed++) {
      const g = reach("dungeon", seed);
      const d = g.state.dungeon!;
      const id = d.rooms.findIndex((r) => r.chest === "trapped");
      if (id < 0) continue;
      enterTarget(g, id);
      expect(g.state.story).toContain(DUNGEON_TEXT.trap);
      const p = g.state.player;
      const hp = p.hp;
      const gold = p.gold;
      if (seed % 2) {
        g.abandonDungeonChest();
        expect(d.current).toBe(d.rooms[id].parent);
        expect(p.gold).toBe(gold);
        expect(p.hp).toBe(hp);
        g.enterRoom(currentRoom(d).children.indexOf(id));
      } else {
        g.openDungeonChest();
        outcomes.add(hp - p.hp);
        expect(p.gold).toBeGreaterThan(gold);
      }
      const after = p.gold;
      g.openDungeonChest();
      expect(p.gold).toBe(after);
    }
    expect(outcomes).toEqual(new Set([0, TRAP_DAMAGE]));
  });

  it("치명적인 덫에 걸리면 궤짝의 골드와 물건을 받기 전에 죽는다", () => {
    const g = sturdy(21);
    const dungeon = newDungeon(createRng(21), "harbor");
    g.state.dungeon = dungeon;
    const id = dungeon.rooms.findIndex((room) => room.chest);
    dungeon.rooms[id].chest = "trapped";
    enterTarget(g, id);
    g.state.player.hp = TRAP_DAMAGE;
    g.state.player.bag = [];
    const gold = g.state.player.gold;
    const attempt = resumeGame(g.state, 1);
    attempt.openDungeonChest();
    expect(attempt.state.dead).toBe(true);
    expect(attempt.state.dungeon).toBeNull();
    expect(attempt.state.player.gold).toBe(gold);
    expect(attempt.state.player.bag).toEqual([]);
  });

  it("얕은 궤짝은 소모품, 깊은 궤짝은 소모품이나 장비를 준다", () => {
    const rng = createRng(11);
    const deep = new Set<string>();
    for (let i = 0; i < 100; i++) {
      expect(itemDef(rollChest(rng, 1, 0).item).kind).toBe("use");
      const chest = rollChest(rng, 3, 0);
      expect(chest.item).not.toBe("heart");
      deep.add(itemDef(chest.item).kind);
    }
    expect(deep).toEqual(new Set(["use", "weapon", "armor"]));
  });
});

describe("고정 장소", () => {
  it("숨은 장소의 첫 방문만 일자다. 이야기 장소 곁가지는 이야기 순서와 떨어져 있다", () => {
    for (const place of PLACES) {
      const dungeon = newPlace(place.id, [], createRng(1));
      const story = dungeon.rooms.filter((room) => room.storyRoom !== undefined);
      expect(story.map((room) => room.storyRoom)).toEqual([...place.rooms.keys()]);
      for (let i = 0; i < story.length - 1; i++) expect(story[i].children[0]).toBe(dungeon.rooms.indexOf(story[i + 1]));
      const branches = dungeon.rooms.filter((r) => r.parent !== null && r.storyRoom === undefined && r.kind !== "chief");
      if (place.hidden) {
        expect(branches).toHaveLength(0);
        const hollow = newPlace(place.id, place.done, createRng(1));
        expect(hollow.hollow).toBe(true);
        expect(hollow.rooms.some((room) => room.children.length === 2)).toBe(true);
        expect(hollow.rooms.filter((room) => room.kind === "battle")).toHaveLength(1);
        expect(hollow.rooms.some((room) => room.kind === "chief" || room.chest)).toBe(false);
      } else {
        expect(branches.length).toBeGreaterThanOrEqual(1);
        expect(branches.length).toBeLessThanOrEqual(2);
        expect(branches.every((r) => r.kind === "shelter" || r.chest)).toBe(true);
      }
    }
  });
});
describe("끝 보상", () => {
  it("고분 심장석은 가끔 나오고, 나머지는 장비나 상점의 쓰는 물건", () => {
    const rng = createRng(11);
    let hearts = 0;
    const n = 5000;
    for (let i = 0; i < n; i++) {
      const r = rollReward(rng);
      if (r.item === "heart") hearts++;
      expect(r.gold).toBeGreaterThanOrEqual(REWARD_GOLD[0]);
      expect(r.gold).toBeLessThanOrEqual(REWARD_GOLD[1]);
    }
    expect(hearts / n).toBeGreaterThan(HEART_CHANCE - 0.03);
    expect(hearts / n).toBeLessThan(HEART_CHANCE + 0.03);
  });

  it("고분 심장석은 상점에 나오지 않는다", () => {
    expect(SHOP_ITEM_IDS).not.toContain("heart");
  });

  it("고분 심장석: 최대 체력과 체력이 함께 오르고 사라진다", () => {
    const p = { ...newPlayer("northman"), hp: 10, maxHp: 20, bag: ["heart" as const] };
    expect(useItem(p, 0, null)).not.toBeNull();
    expect(p.maxHp).toBe(20 + HEART_MAXHP);
    expect(p.hp).toBe(10 + HEART_MAXHP);
    expect(p.bag).toEqual([]);
  });
});
