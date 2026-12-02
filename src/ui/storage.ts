// 브라우저 저장소: 저장 칸 한 칸 (F6), 개발 모드 켜짐. localStorage 를 쓴다. 포장(exe) 방식이 정해지면 여기만 바꾼다.

import { deserialize, serialize, type SaveFile } from "../core/infra/save";
import type { GameState } from "../core/state";

const KEY = "text-skyrim.save";

export function readSave(): SaveFile | null {
  try {
    return deserialize(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeSave(state: GameState): void {
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    // 저장소가 막혀 있으면 (사생활 보호 모드 등) 조용히 넘어간다. 게임은 계속된다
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
