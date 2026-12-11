// 브라우저 저장소: 자동 저장 1칸 + 수동 저장 3칸과 개발 모드 켜짐. localStorage 를 쓴다. 포장(exe) 방식이 정해지면 여기만 바꾼다.

import {
  deserialize,
  MANUAL_SLOTS,
  serialize,
  type SaveFile,
  type SaveSlotId,
  type SaveStore,
} from "../core/infra/save";
import type { GameState } from "../shared/state";

const AUTO_KEY = "text-skyrim.save.auto";
const manualKey = (index: number) => `text-skyrim.save.manual.${index}`;

function readKey(key: string): SaveFile | null {
  try {
    return deserialize(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function readSaves(): SaveStore {
  const manual: (SaveFile | null)[] = [];
  for (let i = 0; i < MANUAL_SLOTS; i++) manual.push(readKey(manualKey(i)));
  return {
    auto: readKey(AUTO_KEY),
    manual: manual as SaveStore["manual"],
  };
}

export function readSaveSlot(id: SaveSlotId): SaveFile | null {
  if (id === "auto") return readKey(AUTO_KEY);
  if (id < 0 || id >= MANUAL_SLOTS) return null;
  return readKey(manualKey(id));
}

/** 자동 저장: 자동 저장 전용 1칸에 기록한다 */
export function writeAutoSave(state: GameState, now = Date.now()): void {
  try {
    localStorage.setItem(AUTO_KEY, serialize(state, now, "auto"));
  } catch {
    // 저장소가 막혀 있으면 (사생활 보호 모드 등) 조용히 넘어간다. 게임은 계속된다
  }
}

/** 수동 저장: 지정한 수동 칸(0~2)에 기록한다 */
export function writeManualSave(index: 0 | 1 | 2, state: GameState, now = Date.now()): void {
  if (index < 0 || index >= MANUAL_SLOTS) return;
  try {
    localStorage.setItem(manualKey(index), serialize(state, now, "manual"));
  } catch {
    // 저장소가 막혀 있으면 조용히 넘어간다
  }
}

const DEV_MODE_KEY = "text-skyrim:dev";

/** 개발 모드 켜짐 (브라우저마다 기억한다) */
export function readDevMode(): boolean {
  try {
    return localStorage.getItem(DEV_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeDevMode(on: boolean): void {
  try {
    localStorage.setItem(DEV_MODE_KEY, on ? "1" : "0");
  } catch {
    // 무시
  }
}
