// 화면만의 상태(UiState)와 화면이 게임·세션에 알리는 손잡이(Handlers, 구현은 ui/handlers.ts) 모양.

import type { Game } from "../core/game";
import type { SaveSlotId, SaveStore } from "../core/infra/save";
import type { StoryFrame } from "../shared/cues";
import type { RegionId } from "../shared/ids";
import type { FxEvent } from "./fx";

export type OverlayView = "powers" | "gear" | "log" | "journal";
export type BagCategory = "all" | "gear" | "use" | "misc";
type SubMenu = "item" | "rune" | "word" | "map" | "sell" | "board";
type ArtView = "scene" | "map";
type TitleView = "menu" | "save" | "load";
/** 마을 기본 탭: 출발(0) · 마을(1) · 이야기(2) 중 마을이 기본 */
export const DEFAULT_TOWN_TAB = 1;

export interface HistoryEntry {
  lines: string[];
  /** 이 장면에서 내가 고른 선택지 (아직 고르기 전이면 없음) */
  choice?: string;
}

export interface Handlers {
  /** 게임을 움직이고 다시 그린다. 행동 뒤 하위 메뉴·보조 화면은 닫힌다 */
  play(f: (g: Game) => void): void;
  /** 목록을 닫지 않고 게임을 움직인다 (팔기 목록·짐 칸·게시판·레벨업처럼 연달아 할 때) */
  keep(f: (g: Game) => void): void;
  /** 최근 기록에 남길 직전 선택지 기록 */
  recordChoice(label: string): void;
  /** 처음 화면·저장·불러오기·프롤로그 */
  title: {
    open(): void;
    resume(): void;
    view(view: TitleView): void;
    save(slot: 0 | 1 | 2): void;
    load(id: SaveSlotId): void;
    startPrologue(): void;
    nextPrologue(): void;
    backPrologue(): void;
    restart(): void;
  };
  /** 화면 이동·하위 메뉴·보조 화면·지도 행동 */
  nav: {
    nextLine(): void;
    subMenu(menu: SubMenu | null): void;
    overlay(view: OverlayView | null): void;
    bagCategory(cat: BagCategory): void;
    townTab(index: number): void;
    artView(view: ArtView): void;
    depart(to: RegionId): void;
    sidetrip(placeId: string): void;
    turnBack(): void;
    leaveShop(): void;
  };
  /** 개발 디버그 모드 */
  dev: {
    toggle(): void;
    skipOpening(): void;
    skipWithIrsa(): void;
  };
}

/** 게임 상태가 아닌 화면만의 상태 */
export interface UiState {
  /** 현재 열린 하위 선택지 메뉴(전투 아이템/룬/옛 글자, 마을 지도/게시판, 상점 팔기) */
  subMenu: SubMenu | null;
  overlay: OverlayView | null;
  bagCategory: BagCategory;
  townTab: number;
  artView: ArtView;
  /** 현재 행동에서 기록된 자막 1줄 = 1프레임 타임라인 */
  frames: StoryFrame[];
  /** 현재 보고 있는 프레임 인덱스 */
  frameIndex: number;
  /** 현재 장면 구간의 시작 프레임 인덱스 (기록 탭 분리용) */
  segmentStart: number;
  /** W/S 키로 가리키고 있는 현재 선택지 인덱스 */
  cursor: number;
  /** 보조 화면(Tab) 2차원 키보드 커서 행/열 (열 -1이면 해당 행의 활성 탭/분류로 맞춤) */
  subRow: number;
  subCol: number;
  /** 탭·분류 전환 직후 해당 종류의 행으로 커서를 맞춘다 */
  subSnap: "nav" | "cats" | null;
  /** 직전 턴들의 이야기 기록 (최신이 0번) */
  history: HistoryEntry[];
  /** 우측 탭 새 변화 알림 점 */
  badges: { powers: boolean; journal: boolean };
  /** 직전 상태와 비교한 짧은 비차단 연출 이벤트 */
  fx: FxEvent;
  /** 개발 디버그 모드 표시 여부 */
  devMode: boolean;
  /** 처음 화면 */
  title: boolean;
  /** 메인 화면 하위 보기(기본 메뉴 / 저장 칸 / 불러오기 칸) */
  titleView: TitleView;
  /** 방금 수동 저장했을 때의 짧은 알림 문구 */
  saveNotice: string | null;
  /** 새로 시작 전 세계 도입 카드 인덱스 (null 이면 아님) */
  prologueStep: number | null;
  /** 플레이 도중 메인 화면으로 나왔는지 */
  pausedInGame: boolean;
  /** 현재 저장 칸 상태(자동 1칸 + 수동 3칸) */
  saves: SaveStore;
}
