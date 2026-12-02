// 한 판의 게임 상태 모양(GameState)과 새 판의 첫 상태. 저장은 이 모양을 그대로 적는다 (core/save.ts).

import { OPENING_START } from "../data/opening";
import { newPlayer, type Player } from "./character/player";
import { START_REGION, type RegionId } from "../data/regions";
import type { SceneKind, Choice } from "./explore/choices";
import type { ItemId } from "../data/items";
import type { Battle } from "./combat/battle";
import type { Dungeon } from "./explore/dungeon";
import type { Companion } from "./world/companion";
import type { Brotherhood } from "./world/brotherhood";
import type { Quest } from "./world/quests";
import type { Travel } from "./explore/travel";
import type { RaceId } from "../data/races";
import type { Weather } from "./explore/weather";

export interface GameState {
  seed: number;
  /** 고정 오프닝 중이면 지금 장면 (F7, data/opening.ts). 끝나면 null */
  opening: { scene: string } | null;
  /** 메인 이야기의 고정 장면 중이면 지금 장면 (03 G8, data/main.ts). 아니면 null */
  saga: { scene: string } | null;
  /** 지금까지 걸은 걸음 수 (길 위 선택 + 던전 방) */
  step: number;
  /** 낮밤 시계 (core/time.ts: DAY_STEPS 걸음마다 낮↔밤, 여관 취침 시 0(낮)) */
  clock: number;
  /** 지금 지역의 눈 날씨 (core/weather.ts: 맑음·잔눈·눈보라·눈폭풍) */
  weather: Weather;
  player: Player;
  /** 마지막으로 머문 마을. 길 위에 있어도 떠난 곳을 기억한다 */
  at: RegionId;
  /** 길 위면 여행 상태, 마을 안이면 null */
  travel: Travel | null;
  /** 지금 벌어지는 일이 어느 지역 것인가 (마을이면 그 마을, 길 위면 지금 걸음의 지역) */
  here: RegionId;
  /** 진행 중인 전투. 없으면 null */
  battle: Battle | null;
  /** 상점에 들어와 있으면 진열된 물건 (산 것은 빠진다). town 이면 마을 상점. 아니면 null */
  shop: { stock: ItemId[]; town: boolean; discount?: number } | null;
  /** 이 마을에 머무는 동안의 상점 진열 (나갔다 들어와도 그대로). 길 위면 빈 배열 */
  townStock: ItemId[];
  /** 이벤트 중이면 그 이벤트 id. 아니면 null */
  event: { id: string } | null;
  /** 던전 안이면 그 상태. 아니면 null */
  dungeon: Dungeon | null;
  /** 길 위 쉴 곳에서 모닥불을 피우는 중 */
  camp: boolean;
  /** 마을 룬새김이 앞 (F3) */
  runeShop: boolean;
  /** 지금 마을 게시판에 붙은 의뢰 (F5). 길 위면 빈 배열 */
  board: Quest[];
  /** 받아서 진행 중인 의뢰 (최대 core/quests.ts MAX_QUESTS) */
  quests: Quest[];
  /** 끝낸 고유 의뢰 id */
  uniqueDone: string[];
  /** 다음 의뢰 번호 */
  questSeq: number;
  /** 일지의 지난 일 (새것이 앞, 개수 제한 있음) */
  journal: string[];
  /** 표식 (03 G1): 세계가 기억하는 내가 한 일. core/flags.ts */
  flags: string[];
  /** 동료 (03 G7). 아직 만나지 않았으면 null */
  companion: Companion | null;
  /** 배로우워든 브라더후드 (03 G6). 아직 들지 않았으면 null */
  brotherhood: Brotherhood | null;
  /** 본베일 브라더후드 회관 안에 있다 (03 G6) */
  hall: boolean;
  /** 지금까지 끝낸 의뢰 수와 쓰러뜨린 우두머리 수 (일지 밖 집계, 시뮬레이션도 본다) */
  tally: { questsDone: number; chiefs: number; elites?: number };
  /** 지금 고를 수 있는 길 위 선택지 2~3개. 마을이거나 다른 화면 중이면 빈 배열 */
  choices: Choice[];
  /** 종류별로 마지막으로 벌어진 뒤 지난 걸음 수 (0 = 방금). 다음 선택지 규칙이 참고한다 */
  since: Partial<Record<SceneKind, number>>;
  /** 이벤트 id별 마지막으로 겪은 걸음 수. 1회성 제외와 재등장 쿨다운에 쓴다 */
  seenEvents: Record<string, number>;
  /** 바로 전 화면에 보였던 단서 문장들. 다음 선택지 규칙이 참고한다 */
  lastHints: string[];
  /** 마지막으로 정예 적을 만난 걸음 (05 S4). 없으면 아직 못 만났다 */
  lastElite?: number;
  /** 방금 벌어진 일의 문장들 (화면 위쪽 이야기 칸) */
  story: string[];
  dead: boolean;
}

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

/**
 * 마을 화면도 길 위 선택지 화면도 아닌 다른 화면(오프닝·이야기·전투·상점·룬새김이·회관·모닥불·이벤트·던전)이 열려 있나.
 * 새 화면 칸을 더하면 여기에도 더한다.
 */
export function screenOpen(state: GameState): boolean {
  return (
    state.opening !== null ||
    state.saga !== null ||
    state.battle !== null ||
    state.shop !== null ||
    state.runeShop ||
    state.hall ||
    state.camp ||
    state.event !== null ||
    state.dungeon !== null
  );
}
