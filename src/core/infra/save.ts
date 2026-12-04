// 저장 형식. 게임 상태를 JSON으로 적고 버전·종류(자동/수동)·시각을 함께 저장한다.
// 저장 칸은 자동 저장 1칸 + 수동 저장 3칸(MANUAL_SLOTS)으로 구분한다. 저장소 접근은 ui/storage.ts가 담당한다.

import { TRAVEL_TEXT } from "../../content/explore";
import { placeById } from "../../data/places";
import { REGIONS } from "../../data/regions";
import { travelStage } from "../explore/travel";
import { isWeather } from "../explore/weather";
import type { GameState } from "../state";

/** 저장 형식 버전. 현재 버전과 일치하는 저장만 읽는다. */
export const SAVE_VERSION = 11;

/** 수동 저장 칸 수 (자동 저장 1칸과 별도) */
export const MANUAL_SLOTS = 3;

export type SaveKind = "auto" | "manual";
export type SaveSlotId = "auto" | 0 | 1 | 2;

export interface SaveFile {
  version: number;
  /** 저장 시각(ms) */
  savedAt: number;
  kind: SaveKind;
  state: GameState;
}

export interface SaveStore {
  auto: SaveFile | null;
  manual: [SaveFile | null, SaveFile | null, SaveFile | null];
}

export function serialize(state: GameState, now = Date.now(), kind: SaveKind = "auto"): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, kind, state };
  return JSON.stringify(file);
}

/** 저장 문자열을 읽는다. 깨졌거나 버전이 다르면 null. */
export function deserialize(text: string | null): SaveFile | null {
  if (!text) return null;
  try {
    const file = JSON.parse(text) as Partial<SaveFile>;
    if (
      file.version !== SAVE_VERSION ||
      !file.state ||
      typeof file.savedAt !== "number" ||
      (file.kind !== "auto" && file.kind !== "manual")
    ) {
      return null;
    }
    const s = file.state;
    if (
      !s.player ||
      typeof s.player.hp !== "number" ||
      !s.at ||
      !Array.isArray(s.quests) ||
      !s.tally ||
      !Array.isArray(s.flags) ||
      s.companion === undefined ||
      (s.companion !== null &&
        (typeof s.companion !== "object" ||
          typeof s.companion.hp !== "number" ||
          typeof s.companion.trust !== "number" ||
          (s.companion.mode !== "with" && s.companion.mode !== "waiting" && s.companion.mode !== "left"))) ||
      s.brotherhood === undefined ||
      s.saga === undefined ||
      typeof s.clock !== "number" ||
      !isWeather(s.weather) ||
      typeof s.seenEvents !== "object" ||
      s.seenEvents === null ||
      Array.isArray(s.seenEvents)
    ) {
      return null;
    }
    return file as SaveFile;
  } catch {
    return null;
  }
}

/** 저장이 하나라도 있는지 */
export function hasAnySave(store: SaveStore): boolean {
  return store.auto !== null || store.manual.some((s) => s !== null);
}

/** 저장 칸 ID로 해당 저장 파일 조회 */
export function getSaveById(store: SaveStore, id: SaveSlotId): SaveFile | null {
  return id === "auto" ? store.auto : store.manual[id] ?? null;
}

/** 저장이 들어 있는 칸 목록(자동 먼저, 이어서 수동 1~3번) */
export function filledSaveEntries(store: SaveStore): { id: SaveSlotId; file: SaveFile }[] {
  const out: { id: SaveSlotId; file: SaveFile }[] = [];
  if (store.auto) out.push({ id: "auto", file: store.auto });
  store.manual.forEach((file, i) => {
    if (file) out.push({ id: i as 0 | 1 | 2, file });
  });
  return out;
}

/** 수동 저장 허용 여부: 자유 행동 상태(마을·길 위 선택지·던전 방 갈림길)에서만 허용한다. */
export function canManualSave(state: GameState): { ok: true } | { ok: false; reason: string } {
  if (state.dead) return { ok: false, reason: "쓰러진 상태" };
  if (state.opening) return { ok: false, reason: "오프닝 중" };
  if (state.saga) return { ok: false, reason: "이야기 진행 중" };
  if (state.battle) return { ok: false, reason: "전투 중" };
  if (state.event) return { ok: false, reason: "사건 진행 중" };
  if (state.shop || state.runeShop) return { ok: false, reason: "상점 안" };
  if (state.camp) return { ok: false, reason: "야영 중" };
  if (state.hall) return { ok: false, reason: "회관 안" };
  return { ok: true };
}

/** 저장 칸에 보여 줄 현재 위치 이름 */
export function savePlaceLabel(state: GameState): string {
  if (state.dungeon) {
    return state.dungeon.place ? placeById(state.dungeon.place).name : REGIONS[state.dungeon.region].dungeon.name;
  }
  if (state.travel) {
    const st = travelStage(state.travel);
    return TRAVEL_TEXT.stage(REGIONS[st.region].town, st.zone);
  }
  return REGIONS[state.at].town;
}
