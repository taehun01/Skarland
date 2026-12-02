// 던전 방 트리, 문 단서, 고정 장소의 이야기 경로와 전리품.

import { PLACE_TEXT, ROOM_HINTS } from "../../content/explore";
import { DUNGEON_FEATURES } from "../../data/events/dungeon";
import { dungeonEvents, eventAvailable, eventById } from "../../data/events/registry";
import { itemDef, type ItemId } from "../../data/items";
import { placeById, placeDone, placeRoom } from "../../data/places";
import type { RegionId } from "../../data/regions";
import type { Battle } from "../combat/battle";
import { DECEIVE_CHANCE } from "./choices";
import { meets } from "../world/flags";
import { GEAR_IDS, SHOP_ITEM_IDS } from "../character/items";
import { keysOf } from "../infra/keys";
import type { Rng } from "../infra/rng";

export type RoomKind = "battle" | "event" | "empty" | "shelter" | "chief";

interface RoomContent {
  kind: RoomKind;
  hint: string;
  deceives?: true;
  eventId?: string;
  storyRoom?: number;
  finishesPlace?: true;
}

export interface DungeonRoom extends RoomContent {
  parent: number | null;
  children: number[];
  depth: number;
  visited: boolean;
  settled: boolean;
  shelterUsed?: true;
  chest?: "plain" | "trapped";
  /** 달아났을 때 남은 적과 싸움 상태 */
  encounter?: Battle;
}

export interface Dungeon {
  region: RegionId;
  rooms: DungeonRoom[];
  current: number;
  place?: string;
  ending?: true;
  hollow?: true;
}

/** [임시값] 입구를 포함한 일반 던전 방 수 */
export const DUNGEON_ROOMS = [6, 9] as const;
/** [임시값] 입구·우두머리·이벤트 방을 제외한 일반 방 가중치 */
const ROOM_WEIGHTS = { battle: 50, empty: 32, shelter: 18 };
/** [임시값] 일반 던전에 이벤트 방 1개가 들어갈 확률 (나머지는 이벤트 방 0개) */
export const DUNGEON_EVENT_CHANCE = 0.6;
/** [임시값] 막다른 방 궤짝의 덫 확률, 깊은 궤짝의 최소 깊이와 장비 확률 */
const TRAP_CHANCE = 0.18;
const DEEP_DEPTH = 3;
const DEEP_GEAR_CHANCE = 0.35;
export const TRAP_DAMAGE = 5;
/** [임시값] 다 본 숨은 장소의 전체 방 수와 평범한 적의 수 */
const HOLLOW_ROOM_COUNT = 4;
const HOLLOW_BATTLES = 1;
/** [임시값] 끝 보상 골드와 아이템 확률 */
export const REWARD_GOLD = [6, 14] as const;
export const HEART_CHANCE = 0.3;
const GEAR_CHANCE = 0.3;

function entrance(region: RegionId): Dungeon {
  return {
    region,
    current: 0,
    rooms: [{ kind: "empty", hint: "", parent: null, children: [], depth: 0, visited: true, settled: true }],
  };
}

function addRoom(d: Dungeon, parent: number, content: RoomContent): number {
  const id = d.rooms.length;
  const from = d.rooms[parent];
  d.rooms.push({ ...content, parent, children: [], depth: from.depth + 1, visited: false, settled: false });
  from.children.push(id);
  return id;
}

export function currentRoom(d: Dungeon): DungeonRoom {
  return d.rooms[d.current];
}

/** 이야기 단서는 그 방에 들어설 시점의 표식으로 고른다. */
export function roomDoor(d: Dungeon, id: number, flags: readonly string[]) {
  const room = d.rooms[id];
  if (room.storyRoom !== undefined && !room.eventId) {
    const ev = placeRoom(placeById(d.place!), room.storyRoom, flags);
    return { hint: ev.hints[0], eventId: ev.id };
  }
  return { hint: room.hint, eventId: room.eventId };
}

export function newDungeon(
  rng: Rng,
  region: RegionId,
  flags: readonly string[] = [],
  seen?: Readonly<Record<string, number>>,
  step = 0,
): Dungeon {
  const d = entrance(region);
  const count = rng.int(...DUNGEON_ROOMS);
  while (d.rooms.length < count) {
    // 입구의 두 갈래를 보장하고, 이후에는 어느 통로에서 뻗을지 굴린다.
    const parents = d.rooms.map((_, id) => id).filter((id) => d.rooms[id].children.length < 2);
    const parent = d.rooms.length <= 2 ? 0 : rng.pick(parents);
    addRoom(d, parent, { kind: "empty", hint: "" });
  }
  const ids = d.rooms.map((_, id) => id).slice(1);
  const boss = rng.pick(ids.filter((id) => d.rooms[id].children.length === 0));
  // 던전당 이벤트 방은 최대 1개(지역 특색 방 + 공용 던전 이벤트). 안 본 이벤트를 우선 고른다.
  const feature = eventById(DUNGEON_FEATURES[region]);
  const eligible = [feature, ...dungeonEvents(flags, seen, step)].filter((e) => eventAvailable(e, seen, step));
  const unseen = seen ? eligible.filter((e) => seen[e.id] === undefined) : eligible;
  const pool = unseen.length > 0 ? unseen : eligible;
  const eventRoom = pool.length > 0 && rng.next() < DUNGEON_EVENT_CHANCE ? rng.pick(ids.filter((id) => id !== boss)) : -1;
  const picked = eventRoom >= 0 ? rng.pick(pool) : undefined;
  let hasShelter = false;
  for (const id of ids) {
    const room = d.rooms[id];
    if (id === boss) {
      // 평범한 싸움과 같은 단서 풀을 써서 우두머리와 길 모양을 숨긴다.
      Object.assign(room, { kind: "chief", hint: rng.pick(ROOM_HINTS.battle) });
      continue;
    }
    const content =
      id === eventRoom && picked
        ? { kind: "event" as const, eventId: picked.id, hint: rng.pick(picked.hints) }
        : randomContent(rng, !hasShelter);
    if (content.kind === "shelter") hasShelter = true;
    Object.assign(room, content);
    if (!room.children.length) room.chest = rng.next() < TRAP_CHANCE ? "trapped" : "plain";
  }
  return d;
}

function randomContent(rng: Rng, allowShelter: boolean): RoomContent {
  const allKinds = keysOf(ROOM_WEIGHTS);
  const kinds = allowShelter ? allKinds : allKinds.filter((k) => k !== "shelter");
  let roll = rng.int(1, kinds.reduce((sum, kind) => sum + ROOM_WEIGHTS[kind], 0));
  const kind = kinds.find((key) => (roll -= ROOM_WEIGHTS[key]) <= 0)!;
  const hintKind = rng.next() < DECEIVE_CHANCE ? rng.pick(allKinds.filter((key) => key !== kind)) : kind;
  return { kind, hint: rng.pick(ROOM_HINTS[hintKind]), deceives: hintKind !== kind ? true : undefined };
}

export function newPlace(id: string, flags: readonly string[], rng: Rng): Dungeon {
  const place = placeById(id);
  const d = entrance(place.region);
  d.place = id;
  if (place.hidden && placeDone(place, flags)) {
    d.hollow = true;
    const letter = place.letter ? eventById(place.letter.scene) : undefined;
    const first = letter && meets(letter, flags)
      ? addRoom(d, 0, { kind: "event", hint: letter.hints[0], eventId: letter.id })
      : 0;
    const enemies = new Set<number>();
    while (enemies.size < HOLLOW_BATTLES) enemies.add(rng.int(d.rooms.length, HOLLOW_ROOM_COUNT - 1));
    while (d.rooms.length < HOLLOW_ROOM_COUNT) {
      const parent = d.rooms[first].children.length < 2 ? first : rng.pick(d.rooms[first].children);
      const kind = enemies.has(d.rooms.length) ? "battle" : "empty";
      addRoom(d, parent, { kind, hint: kind === "battle" ? rng.pick(ROOM_HINTS.battle) : PLACE_TEXT.hollowHint });
    }
    return d;
  }

  let parent = 0;
  for (const storyRoom of place.rooms.keys()) {
    const finishesPlace = !place.chiefs.length && storyRoom === place.rooms.length - 1;
    parent = addRoom(d, parent, { kind: "event", hint: "", storyRoom, finishesPlace: finishesPlace ? true : undefined });
  }
  if (place.chiefs.length) addRoom(d, parent, { kind: "chief", hint: rng.pick(ROOM_HINTS.battle) });
  for (const [room, kind] of place.branches ?? []) {
    const branch = addRoom(d, room, { kind, hint: rng.pick(ROOM_HINTS[kind]) });
    if (kind === "empty") d.rooms[branch].chest = "plain";
  }
  return d;
}

/** [임시값] 얕은 궤짝과 깊은 궤짝의 골드 범위 */
export function rollChest(rng: Rng, depth: number, tier: number): { gold: number; item: ItemId } {
  const deep = depth >= DEEP_DEPTH;
  const pool = deep && rng.next() < DEEP_GEAR_CHANCE
    ? GEAR_IDS.filter((id) => itemDef(id).tier! <= tier + 1)
    : SHOP_ITEM_IDS;
  return { gold: deep ? rng.int(5, 9) : rng.int(2, 4), item: rng.pick(pool) };
}
/** 끝 보상 (우두머리 뒤 궤짝): 골드와 물건 하나. 장비는 지금 등급보다 한 등급 위까지 나온다 */
/** [임시값] 정예 적의 전리품: 귀한 물건(심장석·뼈 부적)이 나올 확률. 아니면 한 등급 위 장비 (05 S4) */
const ELITE_RARE = 0.35;
const ELITE_RARE_PRIZES: readonly ItemId[] = ["heart", "charm"];

export function rollElitePrize(rng: Rng, tier = 0): ItemId {
  if (rng.next() < ELITE_RARE) return rng.pick(ELITE_RARE_PRIZES);
  const top = GEAR_IDS.filter((id) => itemDef(id).tier === tier + 1);
  return rng.pick(top.length ? top : GEAR_IDS.filter((id) => itemDef(id).tier! <= tier + 1));
}

export function rollReward(rng: Rng, tier = 0): { gold: number; item: ItemId } {
  const gold = rng.int(REWARD_GOLD[0], REWARD_GOLD[1]);
  const r = rng.next();
  const item =
    r < HEART_CHANCE
      ? "heart"
      : r < HEART_CHANCE + GEAR_CHANCE
        ? rng.pick(GEAR_IDS.filter((id) => itemDef(id).tier! <= tier + 1))
        : rng.pick(SHOP_ITEM_IDS);
  return { gold, item };
}
