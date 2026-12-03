// 화면만의 상태(UiState)와 화면이 게임·세션에 알리는 손잡이(Handlers, 구현은 ui/handlers.ts) 모양.

import type { Game } from "../core/game";
import type { SaveSlotId, SaveStore } from "../core/infra/save";
import type { GameState } from "../core/state";
import type { RegionId } from "../data/regions";
import type { FxEvent } from "./fx";

export type OverlayView = "powers" | "gear" | "log" | "journal";
export type BagCategory = "all" | "gear" | "use" | "misc";
export type ArtView = "scene" | "map";
export type TitleView = "menu" | "save" | "load";
/** 마을 기본 탭: 출발(0) · 마을(1) · 이야기(2) 중 마을이 기본 */
export const DEFAULT_TOWN_TAB = 1;

export interface HistoryEntry {
  lines: string[];
  /** 이 장면에서 내가 고른 선택지 (아직 고르기 전이면 없음) */
  choice?: string;
}

export interface StoryBeat {
  lines: string[];
  /** 장면 전환 전 구간이면 그 시점의 화면 스냅샷, 마지막 구간이면 null (현재 상태 사용) */
  view: GameState | null;
}

export interface Handlers {
  /** 게임을 움직이고 다시 그린다. 행동 뒤 아이템·룬·옛 글자·지도·게시판 목록은 닫힌다 */
  play(f: (g: Game) => void): void;
  /** 목록을 닫지 않고 게임을 움직인다 (팔기 목록·짐 칸·게시판·레벨업처럼 연달아 할 때) */
  keep(f: (g: Game) => void): void;
  /** 최근 기록에 남길 직전 선택지 기록 */
  onRecordChoice(label: string): void;
  /** 개발 모드 토글 */
  onToggleDevMode(): void;
  /** 메인 화면으로 나가기 */
  onOpenTitle(): void;
  /** 메인 화면에서 진행 중인 판으로 돌아가기 */
  onResumeCurrent(): void;
  /** 새로 시작하기 전 짧은 세계 도입(프롤로그)으로 들어간다 */
  onStartPrologue(): void;
  /** 프롤로그 다음 장으로 넘긴다 */
  onPrologueNext(): void;
  /** 프롤로그에서 메인 화면으로 돌아간다 */
  onPrologueBack(): void;
  /** 한 문장씩 넘기기 */
  onNextLine(): void;
  /** 메인 화면 하위 보기 전환(기본·저장·불러오기) */
  onTitleView(view: TitleView): void;
  /** 지정한 수동 저장 칸(0~2)에 현재 상태를 저장한다 */
  onSaveSlot(slot: 0 | 1 | 2): void;
  /** 지정한 저장 칸(자동 또는 수동 0~2)에서 이어 한다 */
  onLoadSlot(id: SaveSlotId): void;
  /** 전투 중 옛 글자 목록 열기/닫기 (03 G9) */
  onWordMenu(open: boolean): void;
  /** 개발용 바로 시작 */
  onSkipOpening(): void;
  /** 개발용 이르사 동행 상태로 바로 시작 */
  onSkipWithIrsa(): void;
  /** 알려진 숨은 장소로 곁길을 간다 (03 G5) */
  onSidetrip(placeId: string): void;
  /** 이웃 지역으로 길을 떠난다 (장면 칸은 장면 보기로 돌린다) */
  onDepart(to: RegionId): void;
  /** 길 위에서 세계 지도를 통해 출발 마을로 발길을 돌린다 */
  onTurnBack(): void;
  /** 마을에서 지도(목적지 목록) 열기/닫기 (화면 상태라 게임 로직엔 없다) */
  onMapMenu(open: boolean): void;
  /** 마을 게시판 열기/닫기 */
  onBoardMenu(open: boolean): void;
  /** 보조 화면(기술·가방·기록·일지) 열기/전환/닫기 */
  onOverlay(view: OverlayView | null): void;
  /** 가방 내부 카테고리 전환 (전체·장비·소모품·기타) */
  onBagCategory(cat: BagCategory): void;
  /** 마을 선택지 가로 카테고리 전환 */
  onTownTab(index: number): void;
  /** 상단 도트 영역 장면/지도 전환 */
  onArtView(view: ArtView): void;
  /** 전투 중 아이템 목록 열기/닫기 (화면 상태라 게임 로직엔 없다) */
  onItemMenu(open: boolean): void;
  /** 전투 중 룬 목록 열기/닫기 */
  onRuneMenu(open: boolean): void;
  /** 상점에서 팔기 목록 열기/닫기 */
  onSellMenu(open: boolean): void;
  /** 상점을 나간다 (팔기 목록도 닫는다) */
  onLeaveShop(): void;
  /** 새 판을 오프닝부터 시작한다 */
  onRestart(): void;
}

/** 게임 상태가 아닌 화면만의 상태 */
export interface UiState {
  itemMenu: boolean;
  runeMenu: boolean;
  wordMenu: boolean;
  mapMenu: boolean;
  sellMenu: boolean;
  boardMenu: boolean;
  overlay: OverlayView | null;
  bagCategory: BagCategory;
  townTab: number;
  artView: ArtView;
  /** 현재 턴을 장면 전환 단위로 나눈 구간들 */
  beats: StoryBeat[];
  /** 현재 보고 있는 구간 인덱스 */
  beatIndex: number;
  /** 현재 구간의 lines 에서 보여 주는 문장 위치 (한 문장씩 넘기기) */
  storyIndex: number;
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
