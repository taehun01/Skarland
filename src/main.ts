import { RESUME_TEXT } from "./content/text";
import { newCompanion } from "./core/companion";
import { newGame, resumeGame, type Game, type GameHooks } from "./core/game";
import { randomSeed } from "./core/rng";
import { isDarkUi } from "./core/time";
import type { GameState } from "./core/types";
import { diffFx, EMPTY_FX, fxForLine, storyKeyOf, takeSnapshot, type FxEvent, type StateSnapshot } from "./ui/fx";
import { render, renderPrologue, renderTitle, type Handlers, type StoryBeat, type UiState } from "./ui/render";
import { readSave, writeSave } from "./ui/storage";

const app = document.querySelector<HTMLDivElement>("#app")!;

const DEV_MODE_KEY = "text-skyrim:dev";
const readDevMode = () => {
  try {
    return localStorage.getItem(DEV_MODE_KEY) === "1";
  } catch {
    return false;
  }
};
const writeDevMode = (on: boolean) => {
  try {
    localStorage.setItem(DEV_MODE_KEY, on ? "1" : "0");
  } catch {
    // 무시
  }
};

let capturedBeats: { count: number; view: GameState }[] = [];

/** 자동 저장 (F6)과 장면 전환 경계 수집 */
const hooks: GameHooks = {
  onSave: (s) => writeSave(s),
  onBeat: (count, view) => capturedBeats.push({ count, view }),
};

// 주소에 ?seed=123 을 붙이면 같은 판을 다시 볼 수 있다 (버그 재현용, 저장은 무시하고 새 판)
const urlSeed = Number(new URLSearchParams(location.search).get("seed"));
const fixedSeed = Number.isInteger(urlSeed) && urlSeed > 0 ? urlSeed : null;

/** 새 판은 오프닝(죄수선에서 종족 고르기)부터 시작한다 */
const fresh = (seed = randomSeed()) => {
  capturedBeats = [];
  return newGame(seed, null, hooks);
};

let game: Game = fresh(fixedSeed ?? undefined);
let prevSnap: StateSnapshot | null = takeSnapshot(game.state);
let turnFx: FxEvent = EMPTY_FX;
let fxSeq = 1;
let pendingChoice: string | null = null;

const MAX_HISTORY = 14;

function buildBeats(story: readonly string[], captured: { count: number; view: GameState }[]): StoryBeat[] {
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

const ui: UiState = {
  itemMenu: false,
  runeMenu: false,
  wordMenu: false,
  mapMenu: false,
  sellMenu: false,
  boardMenu: false,
  sideTab: "gear",
  artView: "scene",
  logOpen: false,
  beats: buildBeats(game.state.story, capturedBeats),
  beatIndex: 0,
  storyIndex: 0,
  cursor: 0,
  history: [],
  badges: { powers: false, journal: false },
  fx: { ...EMPTY_FX, storyChanged: true, seq: fxSeq },
  devMode: readDevMode(),
  // 시드 직접 지정(?seed=)이 아니면 항상 처음 화면부터 보여 준다
  title: fixedSeed === null,
  prologueStep: null,
  /** 게임 도중 메인화면으로 나왔는지 (돌아가기 버튼 표시용) */
  pausedInGame: false,
  hasSave: readSave() !== null,
};
capturedBeats = [];

function currentBeat(): StoryBeat {
  return ui.beats[ui.beatIndex] ?? { lines: game.state.story, view: null };
}

function currentViewState(): GameState {
  return currentBeat().view ?? game.state;
}

function hasMoreStory(): boolean {
  const beat = currentBeat();
  return ui.storyIndex < Math.max(0, beat.lines.length - 1) || ui.beatIndex < ui.beats.length - 1;
}

function fxForBeatLine(beatIdx: number, lines: readonly string[], lineIdx: number, seq: number): FxEvent {
  // 첫 구간 이후(다음 지역 도착 등)에는 앞선 전투의 타격/피격 수치를 재발동하지 않는다
  const baseFx =
    beatIdx === 0
      ? turnFx
      : { ...EMPTY_FX, levelUp: turnFx.levelUp, wordBurst: turnFx.wordBurst, skillUp: turnFx.skillUp, powersChanged: turnFx.powersChanged, journalChanged: turnFx.journalChanged, storyChanged: true, seq };
  return fxForLine(baseFx, lines, lineIdx, seq);
}

function resetUiMemory() {
  prevSnap = null;
  turnFx = EMPTY_FX;
  pendingChoice = null;
  capturedBeats = [];
  ui.history = [];
  ui.logOpen = false;
  ui.artView = "scene";
  ui.beats = [];
  ui.beatIndex = 0;
  ui.storyIndex = 0;
  ui.cursor = 0;
  ui.badges = { powers: false, journal: false };
}

/** 게임 상태를 바꾼 뒤 직전 스냅샷과 비교해 히스토리·구간·연출·탭 알림을 갱신하고 다시 그린다 */
function commitGameChange() {
  const next = game.state;
  const fx = diffFx(prevSnap, next, ++fxSeq);
  const nextKey = storyKeyOf(next.story);
  if (prevSnap && prevSnap.seed === next.seed && prevSnap.storyKey && prevSnap.storyKey !== nextKey) {
    // 아직 최근 기록에 넣지 않은 마지막 구간 문장만 선택지와 함께 기록한다 (앞 구간은 넘길 때 이미 기록됨)
    const remainingLines = ui.beats.slice(ui.beatIndex).flatMap((b) => b.lines).filter(Boolean);
    const prevLines = remainingLines.length ? remainingLines : prevSnap.storyKey.split("\n").filter(Boolean);
    if (prevLines.length) {
      ui.history = [{ lines: prevLines, choice: pendingChoice ?? undefined }, ...ui.history].slice(0, MAX_HISTORY);
    }
    ui.beats = buildBeats(next.story, capturedBeats);
    ui.beatIndex = 0;
    ui.storyIndex = 0;
    ui.cursor = 0;
  } else if (!prevSnap || prevSnap.seed !== next.seed) {
    ui.beats = buildBeats(next.story, capturedBeats);
    ui.beatIndex = 0;
    ui.storyIndex = 0;
    ui.cursor = 0;
  }
  capturedBeats = [];
  pendingChoice = null;
  if (fx.powersChanged && ui.sideTab !== "powers") ui.badges.powers = true;
  if (fx.journalChanged && ui.sideTab !== "journal") ui.badges.journal = true;
  turnFx = fx;
  const beat = currentBeat();
  ui.fx = fxForBeatLine(ui.beatIndex, beat.lines, ui.storyIndex, fxSeq);
  prevSnap = takeSnapshot(next);
  draw();
}

/** 게임 상태는 그대로이고 UI 보기 상태만 바꿀 때 (애니메이션 재실행 방지) */
function drawUiOnly(storyAnim = false) {
  pendingChoice = null;
  ui.fx = storyAnim ? { ...EMPTY_FX, storyChanged: true, seq: ++fxSeq } : EMPTY_FX;
  draw();
}

/** 게임을 움직이는 일을 하고 다시 그린다. 행동을 하면 아이템 목록·지도 목록은 닫힌다 */
const run = (f: () => void) => () => {
  capturedBeats = [];
  f();
  ui.itemMenu = false;
  ui.runeMenu = false;
  ui.wordMenu = false;
  ui.mapMenu = false;
  ui.boardMenu = false;
  ui.cursor = 0;
  commitGameChange();
};

/** 메뉴를 닫지 않고 움직인다 (팔기 목록에서 여러 개를 연달아 팔 때, 짐 칸에서 버리고 장착할 때) */
const keep = (f: () => void) => () => {
  capturedBeats = [];
  f();
  commitGameChange();
};

/** 마지막 저장에서 이어 한다. 저장이 없으면 새로 시작 */
function continueSaved(afterDeath: boolean) {
  const save = readSave();
  resetUiMemory();
  game = save ? resumeGame(save.state, randomSeed(), hooks, afterDeath) : fresh();
  ui.title = false;
  ui.prologueStep = null;
  ui.pausedInGame = false;
}

const handlers: Handlers = {
  onRecordChoice(label) {
    pendingChoice = label;
  },
  onToggleDevMode() {
    ui.devMode = !ui.devMode;
    writeDevMode(ui.devMode);
    drawUiOnly();
  },
  onOpenTitle() {
    ui.title = true;
    ui.prologueStep = null;
    ui.pausedInGame = !game.state.dead;
    ui.cursor = 0;
    drawUiOnly();
  },
  onResumeCurrent() {
    ui.title = false;
    ui.prologueStep = null;
    ui.pausedInGame = false;
    ui.cursor = 0;
    drawUiOnly();
  },
  onStartPrologue() {
    ui.title = false;
    ui.prologueStep = 0;
    if (game.state.dead) ui.pausedInGame = false;
    ui.cursor = 0;
    drawUiOnly();
  },
  onPrologueNext() {
    if (ui.prologueStep === null) return;
    if (ui.prologueStep < RESUME_TEXT.prologue.length - 1) {
      ui.prologueStep += 1;
      ui.cursor = 0;
      drawUiOnly();
    } else {
      handlers.onRestart();
    }
  },
  onPrologueBack() {
    ui.prologueStep = null;
    ui.title = true;
    ui.cursor = 0;
    drawUiOnly();
  },
  onNextLine() {
    const beat = currentBeat();
    const last = Math.max(0, beat.lines.length - 1);
    if (ui.storyIndex < last) {
      ui.storyIndex += 1;
      ui.cursor = 0;
      ui.fx = fxForBeatLine(ui.beatIndex, beat.lines, ui.storyIndex, ++fxSeq);
      draw();
      return;
    }
    if (ui.beatIndex < ui.beats.length - 1) {
      if (beat.lines.length) {
        ui.history = [{ lines: beat.lines }, ...ui.history].slice(0, MAX_HISTORY);
      }
      ui.beatIndex += 1;
      ui.storyIndex = 0;
      ui.cursor = 0;
      const nextBeat = currentBeat();
      ui.fx = fxForBeatLine(ui.beatIndex, nextBeat.lines, 0, ++fxSeq);
      draw();
    }
  },
  onSkipLines() {
    const beat = currentBeat();
    const last = Math.max(0, beat.lines.length - 1);
    if (ui.storyIndex < last) {
      ui.storyIndex = last;
      ui.cursor = 0;
      ui.fx = fxForBeatLine(ui.beatIndex, beat.lines, ui.storyIndex, ++fxSeq);
      draw();
    }
  },
  onContinue: run(() => continueSaved(game.state.dead)),
  onOpeningChoose: (i) => run(() => game.openingChoose(i))(),
  onSkipOpening: run(() => {
    resetUiMemory();
    game.skipOpening();
  }),
  onSkipWithIrsa: run(() => {
    resetUiMemory();
    game.skipOpening();
    if (!game.state.flags.includes("chest:done")) game.state.flags.push("chest:done");
    if (!game.state.flags.includes("irsa:joined")) game.state.flags.push("irsa:joined");
    game.state.companion = newCompanion(game.state.at);
    writeSave(game.state);
  }),
  onSagaChoose: (i) => run(() => game.sagaChoose(i))(),
  onBeginSaga: (id) => run(() => game.beginSaga(id))(),
  onWordMenu(open) {
    ui.wordMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onLevelUp: (stat) => keep(() => game.levelUp(stat))(),
  onInn: run(() => game.inn()),
  onTalk: run(() => game.talk()),
  onVisit: (id) => run(() => game.visit(id))(),
  onCompanion: run(() => game.companion()),
  onSidetrip: (id) =>
    run(() => {
      ui.artView = "scene";
      game.sidetrip(id);
    })(),
  onOpenHall: run(() => game.openHall()),
  onLeaveHall: run(() => game.leaveHall()),
  onHallRest: run(() => game.hallRest()),
  onHallArmory: run(() => game.hallArmory()),
  onOpenShop: run(() => game.openShop()),
  onOpenRunes: run(() => game.openRunes()),
  onLearnRune: (id) => keep(() => game.learnRune(id))(),
  onLeaveRunes: run(() => game.leaveRunes()),
  onDepart: (to) =>
    run(() => {
      ui.artView = "scene";
      game.depart(to);
    })(),
  onBoardMenu(open) {
    ui.boardMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onTakeQuest: (i) => keep(() => game.takeQuest(i))(),
  onAbandonQuest: (id) => keep(() => game.abandonQuest(id))(),
  onSideTab(tab) {
    ui.sideTab = tab;
    if (tab === "powers") ui.badges.powers = false;
    if (tab === "journal") ui.badges.journal = false;
    drawUiOnly();
  },
  onArtView(view) {
    ui.artView = view;
    drawUiOnly();
  },
  onLogOpen(open) {
    ui.logOpen = open;
    drawUiOnly();
  },
  onMapMenu(open) {
    ui.mapMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onChoose: (i) => run(() => game.choose(i))(),
  onTurnBack: run(() => game.turnBack()),
  onAct: (a, i) => run(() => game.act(a, i))(),
  onItemMenu(open) {
    ui.itemMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onRuneMenu(open) {
    ui.runeMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onUse: (i) => keep(() => game.use(i))(),
  onCast: (i) => keep(() => game.cast(i))(),
  onEquip: (i) => keep(() => game.equip(i))(),
  onUnequip: (slot) => keep(() => game.unequip(slot))(),
  onDrop: (i) => keep(() => game.drop(i))(),
  onBuy: (i) => keep(() => game.buy(i))(),
  onSell: (i) => keep(() => game.sell(i))(),
  onSellMenu(open) {
    ui.sellMenu = open;
    ui.cursor = 0;
    drawUiOnly();
  },
  onLeaveShop: run(() => {
    ui.sellMenu = false;
    game.leaveShop();
  }),
  onRest: run(() => game.rest()),
  onAnswer: (i) => run(() => game.answer(i))(),
  onEnterRoom: (i) => run(() => game.enterRoom(i))(),
  onLeaveDungeon: run(() => game.leaveDungeon()),
  onRestart: run(() => {
    resetUiMemory();
    game = fresh();
    ui.title = false;
    ui.prologueStep = null;
    ui.pausedInGame = false;
  }),
};

/** 현재 화면의 활성 선택지들 중 커서 위치를 동기화하고 마우스 호버를 연결한다 */
function syncCursor() {
  const buttons = Array.from(app.querySelectorAll<HTMLButtonElement>(".choices .choice"));
  if (!buttons.length) return;
  const enabledIdx = buttons.map((b, i) => (!b.disabled ? i : -1)).filter((i) => i >= 0);
  if (!enabledIdx.length) return;

  if (!enabledIdx.includes(ui.cursor)) {
    ui.cursor = enabledIdx[0];
  }
  const applySelected = (idx: number) => {
    ui.cursor = idx;
    buttons.forEach((b, i) => b.classList.toggle("selected", i === idx));
  };
  applySelected(ui.cursor);

  buttons.forEach((b, i) => {
    b.addEventListener("mouseenter", () => {
      if (!b.disabled && ui.cursor !== i) applySelected(i);
    });
  });
}

function moveCursor(dir: -1 | 1) {
  const buttons = Array.from(app.querySelectorAll<HTMLButtonElement>(".choices .choice"));
  const enabledIdx = buttons.map((b, i) => (!b.disabled ? i : -1)).filter((i) => i >= 0);
  if (!enabledIdx.length) return;
  const curPos = enabledIdx.indexOf(ui.cursor);
  const nextPos = curPos < 0 ? 0 : (curPos + dir + enabledIdx.length) % enabledIdx.length;
  const nextIdx = enabledIdx[nextPos];
  ui.cursor = nextIdx;
  buttons.forEach((b, i) => b.classList.toggle("selected", i === nextIdx));
  buttons[nextIdx]?.scrollIntoView({ block: "nearest" });
}

let lastDark: boolean | null = null;

function draw() {
  const save = readSave();
  ui.hasSave = save !== null;
  const inPrologue = ui.prologueStep !== null;
  const viewState = currentViewState();
  const dark = inPrologue || (ui.title && !ui.pausedInGame) ? true : isDarkUi(viewState);
  const themeChanged = lastDark !== null && lastDark !== dark;
  lastDark = dark;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (inPrologue) renderPrologue(app, ui.prologueStep!, handlers);
  else if (ui.title) renderTitle(app, save, ui.pausedInGame, viewState, handlers);
  else render(app, game.state, ui, handlers);
  if (themeChanged) {
    const art = app.querySelector<HTMLElement>(".art");
    art?.classList.add("theme-fade");
  }
  syncCursor();
}

// 키보드 조작: W/S(↑/↓) 이동 · A/D(←/→) 추후 확장 예약 · E 넘기기/선택 · M 지도 · Esc 메인
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const k = e.key.toLowerCase();

  if (e.key === "Escape") {
    e.preventDefault();
    if (ui.prologueStep !== null) {
      handlers.onPrologueBack();
    } else if (ui.title) {
      if (ui.pausedInGame) handlers.onResumeCurrent();
    } else {
      handlers.onOpenTitle();
    }
    return;
  }

  if (k === "m" && !ui.title && ui.prologueStep === null && !game.state.opening) {
    e.preventDefault();
    if (ui.mapMenu) {
      ui.mapMenu = false;
      ui.artView = "scene";
    } else {
      ui.artView = ui.artView === "map" ? "scene" : "map";
    }
    drawUiOnly();
    return;
  }

  if (k === "w" || e.key === "ArrowUp") {
    e.preventDefault();
    moveCursor(-1);
    return;
  }

  if (k === "s" || e.key === "ArrowDown") {
    e.preventDefault();
    moveCursor(1);
    return;
  }

  // A / D (← / →): 추후 좌우 선택지·패널 전환 등 확장용으로 예약
  if (k === "a" || k === "d" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
    return;
  }

  if (k === "e" || e.key === "Enter" || e.key === " ") {
    // 버튼에 포커스가 있을 때 Enter/Space 이중 클릭 방지
    e.preventDefault();
    if (ui.prologueStep !== null) {
      if (k === "e") {
        const selected = app.querySelector<HTMLButtonElement>(".choices .choice.selected");
        if (selected && !selected.disabled) selected.click();
      }
      return;
    }
    if (!ui.title && hasMoreStory()) {
      // 문장·장면 넘기기는 E 키로만 동작한다
      if (k === "e") handlers.onNextLine();
      return;
    }
    const selected = app.querySelector<HTMLButtonElement>(".choices .choice.selected");
    if (selected && !selected.disabled) selected.click();
  }
});

draw();
