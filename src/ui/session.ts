// 화면 한 판의 묶음: 지금 게임과 화면 상태, 줄 단위 프레임 타임라인·최근 기록·연출을 관리하고 다시 그린다. main.ts 가 하나 만든다.

import { newGame, resumeGame, type Game } from "../core/game";
import { randomSeed } from "../core/infra/rng";
import type { SaveSlotId } from "../core/infra/save";
import type { GameHooks } from "../core/run";
import type { GameState } from "../core/state";
import { sceneSegmentKey, type StoryFrame } from "../core/timeline";
import { isDarkUi } from "../core/explore/time";
import { diffFrameFx, EMPTY_FX, takeSnapshot, type StateSnapshot } from "./fx";
import { syncCursor } from "./input/cursor";
import { render } from "./render";
import { readDevMode, readSaves, readSaveSlot, writeAutoSave } from "./storage";
import { renderPrologue, renderTitle } from "./title";
import { DEFAULT_TOWN_TAB, type Handlers, type HistoryEntry, type UiState } from "./ui-state";

const MAX_HISTORY = 14;

export interface Session {
  readonly app: HTMLElement;
  game: Game;
  readonly ui: UiState;
  /** 최근 기록에 남길 직전 선택지 글 (다음 게임 변화 때 붙는다) */
  pendingChoice: string | null;
  /** 손잡이 (그릴 때 버튼에 잇는다). main.ts 가 채운다 */
  handlers: Handlers | null;
  /** 새 판은 오프닝(죄수선에서 종족 고르기)부터 시작한다 */
  fresh(seed?: number): Game;
  /** 새 판·이어 하기 전에 화면 기억(기록·프레임·연출)을 비운다 */
  resetUiMemory(): void;
  /** 지정한 저장 칸에서 이어 한다. 저장이 없으면 새로 시작 */
  loadSaved(id: SaveSlotId, afterDeath: boolean): void;
  /** 게임을 움직이는 일을 하고 다시 그린다. 행동을 하면 아이템 목록·지도 목록은 닫힌다 */
  run(f: () => void): () => void;
  /** 메뉴를 닫지 않고 움직인다 (팔기 목록에서 여러 개를 연달아 팔 때, 짐 칸에서 버리고 장착할 때) */
  keep(f: () => void): () => void;
  /** 게임 상태는 그대로이고 UI 보기 상태만 바꿀 때 (애니메이션 재실행 방지) */
  drawUiOnly(storyAnim?: boolean): void;
  draw(): void;
  /** 현재 화면에 표시 중인 자막 프레임 */
  currentFrame(): StoryFrame;
  /** 아직 넘길 프레임이 남아 있나 */
  hasMoreStory(): boolean;
  /** 다음 자막 프레임으로 한 줄 넘기고 스냅샷 차분 연출을 갱신한다 */
  advanceFrame(): void;
  /** 최근 기록 맨 앞에 한 장면을 더한다 */
  pushHistory(entry: HistoryEntry): void;
}

function fallbackFrames(state: GameState): StoryFrame[] {
  const snap = structuredClone(state);
  if (state.story.length === 0) return [{ line: "", view: snap }];
  return state.story.map((line) => ({ line, view: snap }));
}

export function createSession(app: HTMLElement, fixedSeed: number | null): Session {
  let captured: StoryFrame[] = [];
  let prevSnap: StateSnapshot | null = null;
  let fxSeq = 1;
  let lastDark: boolean | null = null;

  /** 자동 저장과 자막 1줄 = 1프레임 스냅샷 수집 */
  const hooks: GameHooks = {
    onSave: (st) => writeAutoSave(st),
    onFrame: (frame) => captured.push(frame),
  };

  const fresh = (seed = randomSeed()) => {
    captured = [];
    return newGame(seed, null, hooks);
  };

  const game = fresh(fixedSeed ?? undefined);
  const initFrames = captured.length ? captured : fallbackFrames(game.state);
  captured = [];
  prevSnap = takeSnapshot(initFrames[0].view);

  const ui: UiState = {
    itemMenu: false,
    runeMenu: false,
    wordMenu: false,
    mapMenu: false,
    sellMenu: false,
    boardMenu: false,
    overlay: null,
    bagCategory: "all",
    townTab: DEFAULT_TOWN_TAB,
    artView: "scene",
    frames: initFrames,
    frameIndex: 0,
    segmentStart: 0,
    cursor: 0,
    subRow: 0,
    subCol: -1,
    subSnap: null,
    history: [],
    badges: { powers: false, journal: false },
    fx: { ...EMPTY_FX, storyChanged: true, seq: fxSeq },
    devMode: readDevMode(),
    // 시드 직접 지정(?seed=)이 아니면 항상 처음 화면부터 보여 준다
    title: fixedSeed === null,
    titleView: "menu",
    saveNotice: null,
    prologueStep: null,
    /** 게임 도중 메인화면으로 나왔는지 (돌아가기 버튼 표시용) */
    pausedInGame: false,
    saves: readSaves(),
  };

  function applyFrameFx(frame: StoryFrame): void {
    const fx = diffFrameFx(prevSnap, frame, ++fxSeq);
    if (fx.powersChanged && ui.overlay !== "powers") ui.badges.powers = true;
    if (fx.journalChanged && ui.overlay !== "journal") ui.badges.journal = true;
    ui.fx = fx;
    prevSnap = takeSnapshot(frame.view);
  }

  const s: Session = {
    app,
    game,
    ui,
    pendingChoice: null,
    handlers: null,
    fresh,

    resetUiMemory() {
      prevSnap = null;
      s.pendingChoice = null;
      captured = [];
      ui.history = [];
      ui.overlay = null;
      ui.bagCategory = "all";
      ui.townTab = DEFAULT_TOWN_TAB;
      ui.artView = "scene";
      ui.frames = [];
      ui.frameIndex = 0;
      ui.segmentStart = 0;
      ui.cursor = 0;
      ui.subRow = 0;
      ui.subCol = -1;
      ui.subSnap = null;
      ui.badges = { powers: false, journal: false };
    },

    loadSaved(id, afterDeath) {
      const save = readSaveSlot(id);
      s.resetUiMemory();
      s.game = save ? resumeGame(save.state, randomSeed(), hooks, afterDeath) : fresh();
      ui.title = false;
      ui.titleView = "menu";
      ui.saveNotice = null;
      ui.prologueStep = null;
      ui.pausedInGame = false;
    },

    run: (f) => () => {
      captured = [];
      f();
      ui.itemMenu = false;
      ui.runeMenu = false;
      ui.wordMenu = false;
      ui.mapMenu = false;
      ui.boardMenu = false;
      ui.overlay = null;
      ui.townTab = DEFAULT_TOWN_TAB;
      ui.cursor = 0;
      ui.subRow = 0;
      ui.subCol = -1;
      ui.subSnap = null;
      commitGameChange();
    },

    keep: (f) => () => {
      captured = [];
      f();
      commitGameChange();
    },

    drawUiOnly(storyAnim = false) {
      s.pendingChoice = null;
      ui.fx = storyAnim ? { ...EMPTY_FX, storyChanged: true, seq: ++fxSeq } : EMPTY_FX;
      s.draw();
    },

    draw() {
      const saves = readSaves();
      ui.saves = saves;
      const inPrologue = ui.prologueStep !== null;
      const viewState = s.currentFrame().view;
      const dark = inPrologue || (ui.title && !ui.pausedInGame) ? true : isDarkUi(viewState);
      const themeChanged = lastDark !== null && lastDark !== dark;
      lastDark = dark;
      const h = s.handlers!;
      if (inPrologue) renderPrologue(app, ui.prologueStep!, h);
      else if (ui.title) renderTitle(app, saves, ui, viewState, h);
      else render(app, s.game.state, ui, h);
      if (themeChanged) {
        const art = app.querySelector<HTMLElement>(".art");
        art?.classList.add("theme-fade");
      }
      syncCursor(app, ui);
    },

    currentFrame() {
      return ui.frames[ui.frameIndex] ?? { line: s.game.state.story[0] ?? "", view: s.game.state };
    },

    hasMoreStory() {
      return ui.frameIndex < ui.frames.length - 1;
    },

    advanceFrame() {
      if (ui.frameIndex >= ui.frames.length - 1) return;
      const cur = ui.frames[ui.frameIndex];
      const next = ui.frames[ui.frameIndex + 1];
      if (sceneSegmentKey(cur) !== sceneSegmentKey(next)) {
        const lines = ui.frames
          .slice(ui.segmentStart, ui.frameIndex + 1)
          .map((f) => f.line)
          .filter(Boolean);
        if (lines.length) s.pushHistory({ lines });
        ui.segmentStart = ui.frameIndex + 1;
      }
      ui.frameIndex += 1;
      ui.cursor = 0;
      applyFrameFx(next);
      s.draw();
    },

    pushHistory(entry) {
      ui.history = [entry, ...ui.history].slice(0, MAX_HISTORY);
    },
  };

  /** 게임 행동을 마친 뒤 수집된 프레임 타임라인을 커밋하고 첫 프레임의 스냅샷 차분 연출을 반영한다 */
  function commitGameChange() {
    const next = s.game.state;
    const sameRun = prevSnap !== null && prevSnap.seed === next.seed;
    if (captured.length > 0) {
      if (sameRun && ui.frames.length > 0) {
        const readLines = ui.frames
          .slice(ui.segmentStart, ui.frameIndex + 1)
          .map((f) => f.line)
          .filter(Boolean);
        if (readLines.length) s.pushHistory({ lines: readLines, choice: s.pendingChoice ?? undefined });
      }
      ui.frames = captured;
      ui.frameIndex = 0;
      ui.segmentStart = 0;
      ui.cursor = 0;
      applyFrameFx(ui.frames[0]);
    } else if (!sameRun) {
      ui.frames = fallbackFrames(next);
      ui.frameIndex = 0;
      ui.segmentStart = 0;
      ui.cursor = 0;
      applyFrameFx(ui.frames[0]);
    } else {
      // 프레임 변화 없이 상태만 바뀐 경우(개발용 단축키 등) 현재 프레임을 최신 상태로 맞춘다
      ui.fx = EMPTY_FX;
      if (ui.frames.length > 0) {
        ui.frames[ui.frameIndex] = { ...ui.frames[ui.frameIndex], view: structuredClone(next) };
        prevSnap = takeSnapshot(next);
      }
    }
    captured = [];
    s.pendingChoice = null;
    s.draw();
  }

  return s;
}
