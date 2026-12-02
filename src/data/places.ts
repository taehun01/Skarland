// 고정·숨은 장소 레지스트리와 조회 함수 (세부 데이터는 data/places/ 아래).

import { meets } from "../core/world/flags";
import { eventById } from "./events/registry";
import type { EventDef } from "./events/types";
import type { RegionId } from "./regions";
import { CHAIN_PLACES } from "./places/chains";
import { HIDDEN_PLACES } from "./places/hidden";
import { BROTHERHOOD_PLACES, MAIN_PLACES } from "./places/special";
import type { PlaceChief, PlaceDef } from "./places/types";

export type { PlaceChief, PlaceDef };

export const PLACES: readonly PlaceDef[] = [
  ...CHAIN_PLACES,
  ...BROTHERHOOD_PLACES,
  ...HIDDEN_PLACES,
  ...MAIN_PLACES,
];

export function placeById(id: string): PlaceDef {
  const p = PLACES.find((x) => x.id === id);
  if (!p) throw new Error(`없는 장소: ${id}`);
  return p;
}

/** 지금 표식으로 region 길에 단서가 붙는 장소들 (숨은 장소는 빠진다) */
export function placesOn(region: RegionId, flags: readonly string[]): PlaceDef[] {
  return PLACES.filter((p) => p.region === region && !p.hidden && meets(p, flags));
}

/** 숨은 장소를 찾았다는 표식 */
export const foundFlag = (id: string) => `found:${id}`;

/** region 마을에서 곁길로 갈 수 있는 알려진 숨은 장소들 */
export function knownPlaces(region: RegionId, flags: readonly string[]): PlaceDef[] {
  return PLACES.filter((p) => p.hidden && p.region === region && flags.includes(foundFlag(p.id)));
}

/** 이 장소를 다 봤나 (우두머리를 쓰러뜨렸거나 끝까지 봤다) */
export function placeDone(place: PlaceDef, flags: readonly string[]): boolean {
  return place.done.every((f) => flags.includes(f));
}

/** 방 n(0부터)에서 벌어질 장면 */
export function placeRoom(place: PlaceDef, n: number, flags: readonly string[]): EventDef {
  const ids = place.rooms[n];
  const id = ids.find((x) => meets(eventById(x), flags)) ?? ids[ids.length - 1];
  return eventById(id);
}

export function placeChief(place: PlaceDef, flags: readonly string[]): PlaceChief | undefined {
  return place.chiefs.find((c) => meets(c, flags)) ?? place.chiefs[place.chiefs.length - 1];
}

