// 던전 (6단계). 필드에서 던전 단서를 고르면 들어온다.
// 방 3~5개(숨김)를 지난다. 방마다 갈림길 2개를 단서로 보고 고르면 전투 / 이벤트 / 빈 방 중 하나가 벌어진다.
// 갈림길 화면에서는 언제든 나갈 수 있지만, 나가면 끝 보상은 없다.
// 방을 다 지나면 그 지역 던전의 우두머리가 나오고, 쓰러뜨리면 골드 + 아이템 1개 (F1, data/regions.ts).
// 전투는 그 지역 적을 쓰고, 이벤트는 던전 전용(data/events/ 의 place: "dungeon")만 나온다.
// 고정 장소 (03 G3, data/places.ts): 방이 정해진 순서로 하나씩 나오고, 갈림길 대신 그 방 단서 하나만 보인다.
// 다 본 숨은 장소 (03 G5): 방 1~2개에 평범한 적이 조금. 우두머리도 보상도 없다.
//   읽을 글자가 남은 곳(03 G9)이면 첫 방이 그 글자 장면이다.

import { PLACE_TEXT, ROOM_HINTS } from "../content/text";
import { dungeonEvents, eventByHint, eventById } from "../data/events/registry";
import { meets } from "./flags";
import { placeById, placeDone, placeRoom } from "../data/places";
import { DECEIVE_CHANCE } from "./choices";
import { itemDef, type ItemId } from "../data/items";
import { GEAR_IDS, SHOP_ITEM_IDS } from "./items";
import type { Rng } from "./rng";
import type { RegionId } from "../data/regions";
import { keysOf } from "./keys";

/** 던전 방에서 벌어지는 일 */
export type RoomKind = "battle" | "event" | "empty";

/** 던전 갈림길 하나. 필드 선택지처럼 단서만 보이고, 가끔 속인다 */
interface RoomChoice {
  hintKind: RoomKind;
  hint: string;
  kind: RoomKind;
  eventId?: string;
}

/** 던전 안에 있는 동안의 상태. 방 안에서 전투·이벤트 중이면 battle·event 도 함께 차 있다 */
export interface Dungeon {
  /** 어느 지역 던전인가 (적과 우두머리가 정해진다) */
  region: RegionId;
  /** 이 던전의 방 수 (화면에는 숨긴다). 방을 다 지나면 우두머리가 나온다 */
  rooms: number;
  /** 지나온 방 수 */
  cleared: number;
  /** 지금 고를 갈림길. 방 안에서 일이 벌어지는 중이면 빈 배열 */
  choices: RoomChoice[];
  /** 고정 장소(data/places.ts)면 그 id. 방과 우두머리가 정해져 있다 */
  place?: string;
  /** 고정 장소의 우두머리를 쓰러뜨린 뒤 끝 장면 중이다. 끝 장면이 끝나면 밖으로 나온다 */
  ending?: true;
  /** 다 본 숨은 장소에 다시 왔다 (03 G5): 사연도 보상도 없고 평범한 적이 조금 있다 */
  hollow?: true;
}

/** [임시값] 던전의 방 수 [최소, 최대] */
export const DUNGEON_ROOMS: [number, number] = [3, 5];

/** [임시값] 한 화면의 갈림길 수 */
export const ROOM_CHOICES = 2;

/** [임시값] 방에서 벌어질 일의 가중치 */
const ROOM_WEIGHTS: Record<RoomKind, number> = { battle: 50, event: 30, empty: 20 };

/** [임시값] 빈 방에서 줍는 골드 */
export const EMPTY_ROOM_GOLD: [number, number] = [2, 5];

/** [임시값] 끝 보상 골드 */
export const REWARD_GOLD: [number, number] = [6, 14];

/** [임시값] 끝 보상 아이템이 고분 심장석일 확률, 장비일 확률. 나머지는 상점의 쓰는 물건 중 하나 */
export const HEART_CHANCE = 0.3;
const GEAR_CHANCE = 0.3;

export function newDungeon(rng: Rng, region: RegionId, flags: readonly string[] = []): Dungeon {
  return { region, rooms: rng.int(DUNGEON_ROOMS[0], DUNGEON_ROOMS[1]), cleared: 0, choices: rollRoomChoices(rng, flags) };
}

/** [임시값] 다 본 숨은 장소의 방 수, 방에 적이 있을 확률 */
const HOLLOW_ROOMS: [number, number] = [1, 2];
const HOLLOW_BATTLE = 0.6;

/** 고정 장소에 들어선다. 다 본 숨은 장소면 빈 곳이다 (rng 가 있어야 방 수를 굴린다) */
export function newPlace(id: string, flags: readonly string[], rng?: Rng): Dungeon {
  const place = placeById(id);
  if (place.hidden && rng && placeDone(place, flags)) {
    // 첫 장을 마친 뒤 아직 못 읽은 글자가 있으면 첫 방은 그 글자 장면 (03 G9)
    const letter = place.letter && meets(eventById(place.letter.scene), flags) ? eventById(place.letter.scene) : null;
    const choices: RoomChoice[] = letter ? [{ hintKind: "event", hint: letter.hints[0], kind: "event", eventId: letter.id }] : hollowChoices(rng);
    return { region: place.region, rooms: rng.int(HOLLOW_ROOMS[0], HOLLOW_ROOMS[1]), cleared: 0, choices, place: id, hollow: true };
  }
  return { region: place.region, rooms: place.rooms.length, cleared: 0, choices: placeChoices(place.id, 0, flags), place: id };
}

/** 다 본 숨은 장소의 방 하나: 단서 하나, 가끔 적 (속이지 않는다) */
export function hollowChoices(rng: Rng): RoomChoice[] {
  const kind: RoomKind = rng.next() < HOLLOW_BATTLE ? "battle" : "empty";
  return [{ hintKind: kind, hint: PLACE_TEXT.hollowHint, kind }];
}

/** 고정 장소의 n 번째 방(0부터) 앞: 그 방 단서 하나 */
export function placeChoices(id: string, n: number, flags: readonly string[]): RoomChoice[] {
  const ev = placeRoom(placeById(id), n, flags);
  return [{ hintKind: "event", hint: ev.hints[0], kind: "event", eventId: ev.id }];
}

/** 갈림길 2개. 한 화면 안에서 종류는 겹치지 않고, 필드와 같은 확률로 단서가 속인다 */
export function rollRoomChoices(rng: Rng, flags: readonly string[] = []): RoomChoice[] {
  const events = dungeonEvents(flags);
  const pool = keysOf(ROOM_WEIGHTS);
  const out: RoomChoice[] = [];
  while (out.length < ROOM_CHOICES) {
    const hintKind = weightedPick(pool, rng);
    pool.splice(pool.indexOf(hintKind), 1);
    // 이벤트 단서는 이벤트 자기 단서를 쓴다 (고른 단서가 어떤 이벤트인지 정한다)
    const hint = rng.pick(hintKind === "event" ? events.flatMap((e) => e.hints) : ROOM_HINTS[hintKind]);
    const kind =
      rng.next() < DECEIVE_CHANCE ? weightedPick(keysOf(ROOM_WEIGHTS).filter((k) => k !== hintKind), rng) : hintKind;
    const choice: RoomChoice = { hintKind, hint, kind };
    if (kind === "event") choice.eventId = hintKind === "event" ? eventByHint(hint)!.id : rng.pick(events).id;
    out.push(choice);
  }
  return out;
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

function weightedPick(kinds: RoomKind[], rng: Rng): RoomKind {
  let roll = rng.next() * kinds.reduce((s, k) => s + ROOM_WEIGHTS[k], 0);
  for (const k of kinds) {
    roll -= ROOM_WEIGHTS[k];
    if (roll < 0) return k;
  }
  return kinds[kinds.length - 1];
}
