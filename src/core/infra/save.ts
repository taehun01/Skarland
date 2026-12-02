// 저장 형식. 게임 상태를 그대로 JSON으로 적고 형식 버전을 함께 저장한다.
// 저장은 1칸 자동 저장(마을 도착·여관 취침·마을 장면 끝)이며, 저장소 접근은 ui/storage.ts가 담당한다.

import type { GameState } from "../state";
import { isWeather } from "../explore/weather";

/** 저장 형식 버전. 현재 버전과 일치하는 저장만 읽는다. */
export const SAVE_VERSION = 9;

export interface SaveFile {
  version: number;
  /** 저장 시각(ms) */
  savedAt: number;
  state: GameState;
}

export function serialize(state: GameState, now = Date.now()): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

/** 저장 문자열을 읽는다. 깨졌거나 버전이 다르면 null. */
export function deserialize(text: string | null): SaveFile | null {
  if (!text) return null;
  try {
    const file = JSON.parse(text) as Partial<SaveFile>;
    if (file.version !== SAVE_VERSION || !file.state || typeof file.savedAt !== "number") return null;
    const s = file.state;
    if (
      !s.player ||
      typeof s.player.hp !== "number" ||
      !s.at ||
      !Array.isArray(s.quests) ||
      !s.tally ||
      !Array.isArray(s.flags) ||
      s.companion === undefined ||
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
