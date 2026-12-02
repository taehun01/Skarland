// 화면 한 판의 묶음: 지금 게임과 화면 상태, 장면 구간·최근 기록·연출을 고치고 다시 그리는 순서. main.ts 가 하나 만든다.

import { newGame, resumeGame, type Game } from "../core/game";
import { randomSeed } from "../core/infra/rng";
import type { SaveSlotId } from "../core/infra/save";
import type { GameHooks } from "../core/run";
import type { GameState } from "../core/state";
import { isDarkUi } from "../core/explore/time";
import { diffFx, EMPTY_FX, fxForLine, storyKeyOf, takeSnapshot, type FxEvent, type StateSnapshot } from "./fx";
import { syncCursor } from "./input/cursor";
import { render } from "./render";
import { readDevMode, readSaves, readSaveSlot, writeAutoSave } from "./storage";
import { renderPrologue, renderTitle } from "./title";
import { DEFAULT_TOWN_TAB, type Handlers, type HistoryEntry, type StoryBeat, type UiState } from "./ui-state";

const MAX_HISTORY = 14;

type Captured = { count: number; view: GameState }[];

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
  /** 새 판·이어 하기 전에 화면 기억(기록·구간·연출)을 비운다 */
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
  currentBeat(): StoryBeat;
  hasMoreStory(): boolean;
  /** 지금 구간 lineIdx 번 문장으로 넘길 때의 연출 */
  lineFx(lineIdx: number): FxEvent;
  /** 최근 기록 맨 앞에 한 장면을 더한다 */
  pushHistory(entry: HistoryEntry): void;
}

function buildBeats(story: readonly string[], captured: Captured): StoryBeat[] {
  const beats: StoryBeat[] = [];
  let start = 0;
  for (const b of captured) {
    if (b.count > start && b.count < story.length) {
      beats.push({ lines: story.slice(start, b.count), view: b.view });
      start = b.count;
    }
  }
  beats.push({ lines: story.slice(start), view: null });
  return beats;
}

export function createSession(app: HTMLElement, fixedSeed: number | null): Session {
  let captured: Captured = [];
  let prevSnap: StateSnapshot | null = null;
  let turnFx: FxEvent = EMPTY_FX;
  let fxSeq = 1;
  let lastDark: boolean | null = null;

  /** 자동 저장과 장면 전환 경계 수집 */
  const hooks: GameHooks = {
    onSave: (st) => writeAutoSave(st),
    onBeat: (count, view) => captured.push({ count, view }),
  };

  const fresh = (seed = randomSeed()) => {
    captured = [];
    return newGame(seed, null, hooks);
  };

  const game = fresh(fixedSeed ?? undefined);
  prevSnap = takeSnapshot(game.state);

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
    beats: buildBeats(game.state.story, captured),
    beatIndex: 0,
    storyIndex: 0,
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
  captured = [];

  function fxForBeatLine(beatIdx: number, lines: readonly string[], lineIdx: number, seq: number): FxEvent {
    // 첫 구간 이후(다음 지역 도착 등)에는 앞선 전투의 타격/피격 수치를 재발동하지 않는다
    const baseFx =
      beatIdx === 0
        ? turnFx
        : { ...EMPTY_FX, levelUp: turnFx.levelUp, wordBurst: turnFx.wordBurst, skillUp: turnFx.skillUp, powersChanged: turnFx.powersChanged, journalChanged: turnFx.journalChanged, storyChanged: true, seq };
    return fxForLine(baseFx, lines, lineIdx, seq);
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
      turnFx = EMPTY_FX;
      s.pendingChoice = null;
      captured = [];
      ui.history = [];
      ui.overlay = null;
      ui.bagCategory = "all";
      ui.townTab = DEFAULT_TOWN_TAB;
      ui.artView = "scene";
      ui.beats = [];
      ui.beatIndex = 0;
      ui.storyIndex = 0;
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
      const viewState = s.currentBeat().view ?? s.game.state;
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

    currentBeat() {
      return ui.beats[ui.beatIndex] ?? { lines: s.game.state.story, view: null };
    },

    hasMoreStory() {
      const beat = s.currentBeat();
      return ui.storyIndex < Math.max(0, beat.lines.length - 1) || ui.beatIndex < ui.beats.length - 1;
    },

    lineFx(lineIdx) {
      return fxForBeatLine(ui.beatIndex, s.currentBeat().lines, lineIdx, ++fxSeq);
    },

    pushHistory(entry) {
      ui.history = [entry, ...ui.history].slice(0, MAX_HISTORY);
    },
  };

  /** 게임 상태를 바꾼 뒤 직전 스냅샷과 비교해 히스토리·구간·연출·탭 알림을 갱신하고 다시 그린다 */
  function commitGameChange() {
    const next = s.game.state;
    const fx = diffFx(prevSnap, next, ++fxSeq);
    const nextKey = storyKeyOf(next.story);
    if (prevSnap && prevSnap.seed === next.seed && prevSnap.storyKey && prevSnap.storyKey !== nextKey) {
      // 아직 최근 기록에 넣지 않은 마지막 구간 문장만 선택지와 함께 기록한다 (앞 구간은 넘길 때 이미 기록됨)
      const remainingLines = ui.beats.slice(ui.beatIndex).flatMap((b) => b.lines).filter(Boolean);
      const prevLines = remainingLines.length ? remainingLines : prevSnap.storyKey.split("\n").filter(Boolean);
      if (prevLines.length) s.pushHistory({ lines: prevLines, choice: s.pendingChoice ?? undefined });
      ui.beats = buildBeats(next.story, captured);
      ui.beatIndex = 0;
      ui.storyIndex = 0;
      ui.cursor = 0;
    } else if (!prevSnap || prevSnap.seed !== next.seed) {
      ui.beats = buildBeats(next.story, captured);
      ui.beatIndex = 0;
      ui.storyIndex = 0;
      ui.cursor = 0;
    }
    captured = [];
    s.pendingChoice = null;
    if (fx.powersChanged && ui.overlay !== "powers") ui.badges.powers = true;
    if (fx.journalChanged && ui.overlay !== "journal") ui.badges.journal = true;
    turnFx = fx;
    const beat = s.currentBeat();
    ui.fx = fxForBeatLine(ui.beatIndex, beat.lines, ui.storyIndex, fxSeq);
    prevSnap = takeSnapshot(next);
    s.draw();
  }

  return s;
}
