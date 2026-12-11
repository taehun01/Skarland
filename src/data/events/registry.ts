// 이벤트 데이터 모음. 이벤트를 고칠 때는 지역·역할별 하위 파일만 연다.
// 순서가 바뀌면 시드 결과가 달라지므로 기존 배열 순서를 그대로 유지한다.

import { meets } from "../../shared/flags";
import type { RegionId } from "../../shared/ids";
import { IRSA_CAMP_EVENTS } from "../irsa/camp";
import { IRSA_LATE_EVENTS } from "../irsa/scenes-late";
import { BONES_CHAIN_EVENTS } from "./bones/chain";
import { BONES_FIELD_EVENTS } from "./bones/field";
import { BONES_HIDDEN_EVENTS } from "./bones/hidden";
import { BROTHERHOOD_HALL_EVENTS } from "./brotherhood/hall";
import { BROTHERHOOD_MISSION_EVENTS } from "./brotherhood/missions";
import { COMMON_EVENTS } from "./common";
import { DUNGEON_FEATURE_EVENTS, DUNGEON_ONLY_EVENTS } from "./dungeon";
import { HARBOR_CHAIN_EVENTS } from "./harbor/chain";
import { HARBOR_FIELD_EVENTS } from "./harbor/field";
import { HARBOR_HIDDEN_EVENTS } from "./harbor/hidden";
import { PINES_CHAIN_EVENTS } from "./pines/chain";
import { PINES_FIELD_EVENTS } from "./pines/field";
import { PINES_HIDDEN_EVENTS } from "./pines/hidden";
import { PLATEAU_CHAIN_EVENTS } from "./plateau/chain";
import { PLATEAU_FIELD_EVENTS } from "./plateau/field";
import { PLATEAU_HIDDEN_EVENTS } from "./plateau/hidden";
import type { EventDef } from "./types";

/** 순서가 바뀌면 시드 결과가 달라지니, 새 이벤트는 해당 파일 끝에 더한다 */
export const EVENTS: readonly EventDef[] = [
  ...COMMON_EVENTS,
  ...HARBOR_FIELD_EVENTS,
  ...HARBOR_CHAIN_EVENTS,
  ...HARBOR_HIDDEN_EVENTS,
  ...PINES_FIELD_EVENTS,
  ...PINES_CHAIN_EVENTS,
  ...PINES_HIDDEN_EVENTS,
  ...BONES_FIELD_EVENTS,
  ...BONES_CHAIN_EVENTS,
  ...BONES_HIDDEN_EVENTS,
  ...PLATEAU_FIELD_EVENTS,
  ...PLATEAU_CHAIN_EVENTS,
  ...PLATEAU_HIDDEN_EVENTS,
  ...DUNGEON_ONLY_EVENTS,
  ...IRSA_CAMP_EVENTS,
  ...IRSA_LATE_EVENTS,
  ...BROTHERHOOD_HALL_EVENTS,
  ...BROTHERHOOD_MISSION_EVENTS,
  ...DUNGEON_FEATURE_EVENTS,
];

/** [임시값] 반복 가능한 길·던전 이벤트가 다시 나오기까지 필요한 최소 걸음 수 */
export const EVENT_COOLDOWN = 35;

/** 한 번 본 1회성 이벤트는 제외하고, 반복 이벤트는 쿨다운이 지난 뒤에만 다시 나온다 */
export function eventAvailable(
  e: EventDef,
  seen?: Readonly<Record<string, number>>,
  step = 0,
): boolean {
  if (!seen) return true;
  const last = seen[e.id];
  if (last === undefined) return true;
  if (e.once) return false;
  return step - last >= EVENT_COOLDOWN;
}

export const FIELD_EVENTS = EVENTS.filter((e) => e.place === "field");

export function fieldEvents(
  region: RegionId,
  flags: readonly string[] = [],
  seen?: Readonly<Record<string, number>>,
  step = 0,
): EventDef[] {
  return FIELD_EVENTS.filter(
    (e) => (e.region === undefined || e.region === region) && meets(e, flags) && eventAvailable(e, seen, step),
  );
}

export const DUNGEON_EVENTS = EVENTS.filter((e) => e.place === "dungeon");

export function dungeonEvents(
  flags: readonly string[] = [],
  seen?: Readonly<Record<string, number>>,
  step = 0,
): EventDef[] {
  return DUNGEON_EVENTS.filter((e) => meets(e, flags) && eventAvailable(e, seen, step));
}

export function townEvents(town: RegionId, flags: readonly string[]): EventDef[] {
  return EVENTS.filter((e) => e.place === "town" && e.region === town && !e.hall && meets(e, flags));
}

export function hallScenes(flags: readonly string[]): EventDef[] {
  return EVENTS.filter((e) => e.place === "town" && e.hall && meets(e, flags));
}

export function eventByHint(hint: string): EventDef | undefined {
  return EVENTS.find((e) => e.hints.includes(hint));
}

export function eventById(id: string): EventDef {
  const e = EVENTS.find((ev) => ev.id === id);
  if (!e) throw new Error(`없는 이벤트: ${id}`);
  return e;
}
