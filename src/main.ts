import { newCompanion } from "./core/companion";
import { newGame, resumeGame, type Game, type GameHooks } from "./core/game";
import { randomSeed } from "./core/rng";
import { diffFx, EMPTY_FX, fxForLine, storyKeyOf, takeSnapshot, type FxEvent, type StateSnapshot } from "./ui/fx";
import { render, renderTitle, type Handlers, type UiState } from "./ui/render";
import { readSave, writeSave } from "./ui/storage";

const app = document.querySelector<HTMLDivElement>("#app")!;

/** 자동 저장 (F6): 게임이 마을에 닿거나 여관에서 자면 부른다 */
const hooks: GameHooks = { onSave: (s) => writeSave(s) };

// 주소에 ?seed=123 을 붙이면 같은 판을 다시 볼 수 있다 (버그 재현용, 저장은 무시하고 새 판)
const urlSeed = Number(new URLSearchParams(location.search).get("seed"));
const fixedSeed = Number.isInteger(urlSeed) && urlSeed > 0 ? urlSeed : null;

/** 새 판은 오프닝(죄수선에서 종족 고르기)부터 시작한다 */
const fresh = (seed = randomSeed()) => newGame(seed, null, hooks);

let game: Game = fresh(fixedSeed ?? undefined);
let prevSnap: StateSnapshot | null = takeSnapshot(game.state);
let turnFx: FxEvent = EMPTY_FX;
let fxSeq = 1;

const MAX_HISTORY = 14;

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
  storyIndex: 0,
  cursor: 0,
  history: [],
  badges: { powers: false, journal: false },
  fx: { ...EMPTY_FX, storyChanged: true, seq: fxSeq },
  // 저장이 있으면 처음 화면에서 이어 할지 묻는다
  title: fixedSeed === null && readSave() !== null,
  /** 게임 도중 메인화면으로 나왔는지 (돌아가기 버튼 표시용) */
  pausedInGame: false,
  hasSave: readSave() !== null,
};

function resetUiMemory() {
  prevSnap = null;
  turnFx = EMPTY_FX;
  ui.history = [];
  ui.logOpen = false;
  ui.artView = "scene";
  ui.storyIndex = 0;
  ui.cursor = 0;
  ui.badges = { powers: false, journal: false };
}

/** 게임 상태를 바꾼 뒤 직전 스냅샷과 비교해 히스토리·연출·탭 알림을 갱신하고 다시 그린다 */
function commitGameChange() {
  const next = game.state;
  const fx = diffFx(prevSnap, next, ++fxSeq);
  const nextKey = storyKeyOf(next.story);
  if (prevSnap && prevSnap.seed === next.seed && prevSnap.storyKey && prevSnap.storyKey !== nextKey) {
    const prevLines = prevSnap.storyKey.split("\n").filter(Boolean);
    if (prevLines.length) {
      ui.history = [prevLines, ...ui.history].slice(0, MAX_HISTORY);
    }
    ui.storyIndex = 0;
    ui.cursor = 0;
  } else if (!prevSnap || prevSnap.seed !== next.seed) {
    ui.storyIndex = 0;
    ui.cursor = 0;
  }
  if (fx.powersChanged && ui.sideTab !== "powers") ui.badges.powers = true;
  if (fx.journalChanged && ui.sideTab !== "journal") ui.badges.journal = true;
  turnFx = fx;
  ui.fx = fxForLine(turnFx, next.story, ui.storyIndex, fxSeq);
  prevSnap = takeSnapshot(next);
  draw();
}

/** 게임 상태는 그대로이고 UI 보기 상태만 바꿀 때 (애니메이션 재실행 방지) */
function drawUiOnly(storyAnim = false) {
  ui.fx = storyAnim ? { ...EMPTY_FX, storyChanged: true, seq: ++fxSeq } : EMPTY_FX;
  draw();
}

/** 게임을 움직이는 일을 하고 다시 그린다. 행동을 하면 아이템 목록·지도 목록은 닫힌다 */
const run = (f: () => void) => () => {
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
  f();
  commitGameChange();
};

/** 마지막 저장에서 이어 한다. 저장이 없으면 새로 시작 */
function continueSaved(afterDeath: boolean) {
  const save = readSave();
  resetUiMemory();
  game = save ? resumeGame(save.state, randomSeed(), hooks, afterDeath) : fresh();
  ui.title = false;
  ui.pausedInGame = false;
}

const handlers: Handlers = {
  onOpenTitle() {
    ui.title = true;
    ui.pausedInGame = true;
    ui.cursor = 0;
    drawUiOnly();
  },
  onResumeCurrent() {
    ui.title = false;
    ui.pausedInGame = false;
    ui.cursor = 0;
    drawUiOnly();
  },
  onNextLine() {
    const last = Math.max(0, game.state.story.length - 1);
    if (ui.storyIndex < last) {
      ui.storyIndex += 1;
      ui.cursor = 0;
      ui.fx = fxForLine(turnFx, game.state.story, ui.storyIndex, ++fxSeq);
      draw();
    }
  },
  onSkipLines() {
    const last = Math.max(0, game.state.story.length - 1);
    if (ui.storyIndex < last) {
      ui.storyIndex = last;
      ui.cursor = 0;
      ui.fx = fxForLine(turnFx, game.state.story, ui.storyIndex, ++fxSeq);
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

function draw() {
  const save = readSave();
  ui.hasSave = save !== null;
  if (ui.title) renderTitle(app, save, ui.pausedInGame, handlers);
  else render(app, game.state, ui, handlers);
  syncCursor();
}

// 대사가 남아 있을 때는 버튼·오른쪽 패널·상단 바를 제외한 화면 아무 곳이나 클릭하면 다음 문장으로 넘어간다
window.addEventListener("click", (e) => {
  if (ui.title) return;
  const last = Math.max(0, game.state.story.length - 1);
  if (ui.storyIndex >= last) return;
  if (window.getSelection()?.toString()) return;
  const target = e.target as HTMLElement | null;
  if (!target) return;
  if (target.closest("button, a, .side-col, .stage-bar, .story-context, [data-depart], [data-sidetrip]")) return;
  handlers.onNextLine();
});

// 키보드 조작: W/S(↑/↓) 이동 · A/D(←/→) 추후 확장 예약 · E/Enter/Space 선택·넘기기 · M 지도 · Esc 메인
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const k = e.key.toLowerCase();

  if (e.key === "Escape") {
    e.preventDefault();
    if (ui.title) {
      if (ui.pausedInGame) handlers.onResumeCurrent();
    } else {
      handlers.onOpenTitle();
    }
    return;
  }

  if (k === "m" && !ui.title && !game.state.opening) {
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
    if (!ui.title) {
      const last = Math.max(0, game.state.story.length - 1);
      if (ui.storyIndex < last) {
        handlers.onNextLine();
        return;
      }
    }
    const selected = app.querySelector<HTMLButtonElement>(".choices .choice.selected");
    if (selected && !selected.disabled) selected.click();
  }
});

draw();
