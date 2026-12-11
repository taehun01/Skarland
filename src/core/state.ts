// 새 판의 첫 상태(newState)와 열린 화면 판정(screenOpen). 상태 모양(GameState)은 shared/state.ts.

import { OPENING_START } from "../data/opening";
import { START_REGION } from "../data/regions";
import type { RaceId } from "../shared/ids";
import type { GameState } from "../shared/state";
import { newPlayer } from "./character/player";

/** 새 판의 첫 상태. race 가 null 이면 오프닝부터 */
export function newState(seed: number, race: RaceId | null): GameState {
  return {
    seed,
    opening: race === null ? { scene: OPENING_START } : null,
    saga: null,
    step: 0,
    clock: 0,
    weather: "snow",
    player: newPlayer(race ?? "northman", race === null),
    at: START_REGION,
    travel: null,
    here: START_REGION,
    battle: null,
    shop: null,
    townStock: [],
    camp: false,
    runeShop: false,
    board: [],
    quests: [],
    uniqueDone: [],
    questSeq: 1,
    journal: [],
    flags: [],
    companion: null,
    brotherhood: null,
    hall: false,
    tally: { questsDone: 0, chiefs: 0 },
    event: null,
    dungeon: null,
    choices: [],
    since: {},
    seenEvents: {},
    lastHints: [],
    story: [],
    dead: false,
  };
}

/** 현재 최상위 화면 종류(우선순위 단일 기준). 새 화면 칸을 더하면 여기에도 더한다. */
export type ScreenMode =
  | "dead"
  | "opening"
  | "saga"
  | "battle"
  | "event"
  | "camp"
  | "shop"
  | "runeShop"
  | "hall"
  | "dungeon"
  | "road"
  | "town";

export function activeScreen(state: GameState): ScreenMode {
  if (state.dead) return "dead";
  if (state.opening !== null) return "opening";
  if (state.saga !== null) return "saga";
  if (state.battle !== null) return "battle";
  if (state.event !== null) return "event";
  if (state.camp) return "camp";
  if (state.shop !== null) return "shop";
  if (state.runeShop) return "runeShop";
  if (state.hall) return "hall";
  if (state.dungeon !== null) return "dungeon";
  if (state.travel !== null) return "road";
  return "town";
}

/**
 * 마을 화면도 길 위 선택지 화면도 아닌 다른 화면(오프닝·이야기·전투·상점·룬새김이·회관·모닥불·이벤트·던전)이 열려 있나.
 */
export function screenOpen(state: GameState): boolean {
  const mode = activeScreen(state);
  return mode !== "dead" && mode !== "road" && mode !== "town";
}
