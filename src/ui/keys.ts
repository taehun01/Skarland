// 키보드 전용 조작과 커서:
// 메인/장면: W/S(↑/↓) 선택지 이동 · A/D(←/→) 마을 탭·넘기기 좌우 이동 · E/Enter 선택·넘기기 · Tab 가방 · M 지도 · Esc 닫기/메인 · ` 개발 모드.
// 보조 화면(Tab): WASD(방향키) 2차원 키보드 커서로 탭·분류·항목·버튼 이동 및 스크롤 · E/Enter 선택 · X 버리기/포기 · Tab/Esc 닫기.

import { overloaded } from "../core/player";
import { screenOpen } from "../core/state";
import { OPENING_START } from "../data/opening";
import type { Session } from "./session";
import type { BagCategory, Handlers, OverlayView, UiState } from "./ui-state";

interface SubGridRow {
  kind: "nav" | "cats" | "item";
  el: HTMLElement;
  cells: HTMLButtonElement[];
}

function isEnabled(el: HTMLElement): boolean {
  return !(el instanceof HTMLButtonElement && el.disabled);
}

function choiceItems(app: HTMLElement): HTMLButtonElement[] {
  return Array.from(app.querySelectorAll<HTMLButtonElement>(".choices .choice"));
}

function subGrid(app: HTMLElement): SubGridRow[] {
  const rows: SubGridRow[] = [];
  app.querySelectorAll<HTMLElement>(".subscreen [data-kbd-row]").forEach((el) => {
    const cells = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-kbd-cell]")).filter(isEnabled);
    if (cells.length > 0) {
      const kind = (el.dataset.kbdRow as SubGridRow["kind"]) || "item";
      rows.push({ kind, el, cells });
    }
  });
  return rows;
}

function applySubFocus(app: HTMLElement, grid: SubGridRow[], ui: UiState): void {
  app.querySelectorAll<HTMLElement>(".subscreen .kbd-focus").forEach((el) => el.classList.remove("kbd-focus"));
  app.querySelectorAll<HTMLElement>(".subscreen .kbd-row.selected").forEach((el) => el.classList.remove("selected"));
  const row = grid[ui.subRow];
  if (!row) return;
  const cell = row.cells[ui.subCol];
  if (cell) cell.classList.add("kbd-focus");
  if (row.kind === "item") row.el.classList.add("selected");
}

function activeColOf(row: SubGridRow): number {
  const idx = row.cells.findIndex((c) => c.classList.contains("active"));
  return idx >= 0 ? idx : 0;
}

let lastPointerX = Number.NaN;
let lastPointerY = Number.NaN;

function pointerMoved(e: MouseEvent): boolean {
  if (e.clientX === lastPointerX && e.clientY === lastPointerY) return false;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
  return true;
}

/** 현재 화면의 활성 선택지 또는 보조 화면 2차원 커서 위치를 동기화하고 마우스 호버를 연결한다 */
export function syncCursor(app: HTMLElement, ui: UiState) {
  if (ui.overlay !== null) {
    const grid = subGrid(app);
    if (!grid.length) return;
    if (ui.subSnap) {
      const snapIdx = grid.findIndex((r) => r.kind === ui.subSnap);
      if (snapIdx >= 0) ui.subRow = snapIdx;
      ui.subSnap = null;
    }
    ui.subRow = Math.max(0, Math.min(ui.subRow, grid.length - 1));
    const row = grid[ui.subRow];
    if (ui.subCol < 0) {
      ui.subCol = activeColOf(row);
    } else {
      ui.subCol = Math.max(0, Math.min(ui.subCol, row.cells.length - 1));
    }
    applySubFocus(app, grid, ui);

    grid.forEach((r, rIdx) => {
      r.cells.forEach((cell, cIdx) => {
        cell.addEventListener("mousemove", (e) => {
          if (!pointerMoved(e)) return;
          if (ui.subRow !== rIdx || ui.subCol !== cIdx) {
            ui.subRow = rIdx;
            ui.subCol = cIdx;
            applySubFocus(app, grid, ui);
          }
        });
      });
    });
    return;
  }

  const items = choiceItems(app);
  if (!items.length) return;
  const enabledIdx = items.map((el, i) => (isEnabled(el) ? i : -1)).filter((i) => i >= 0);
  if (!enabledIdx.length) return;

  if (!enabledIdx.includes(ui.cursor)) {
    ui.cursor = enabledIdx[0];
  }
  const applySelected = (idx: number) => {
    ui.cursor = idx;
    items.forEach((el, i) => el.classList.toggle("selected", i === idx));
  };
  applySelected(ui.cursor);

  items.forEach((el, i) => {
    el.addEventListener("mousemove", (e) => {
      if (!pointerMoved(e)) return;
      if (isEnabled(el) && ui.cursor !== i) applySelected(i);
    });
  });
}

function moveChoiceCursor(app: HTMLElement, ui: UiState, dir: -1 | 1): boolean {
  const items = choiceItems(app);
  const enabledIdx = items.map((el, i) => (isEnabled(el) ? i : -1)).filter((i) => i >= 0);
  if (!enabledIdx.length) return false;
  const curPos = enabledIdx.indexOf(ui.cursor);
  const nextPos = curPos < 0 ? 0 : (curPos + dir + enabledIdx.length) % enabledIdx.length;
  const nextIdx = enabledIdx[nextPos];
  ui.cursor = nextIdx;
  items.forEach((el, i) => el.classList.toggle("selected", i === nextIdx));
  items[nextIdx]?.scrollIntoView({ block: "nearest" });
  return true;
}

function moveSubVertical(app: HTMLElement, ui: UiState, dir: -1 | 1): boolean {
  const grid = subGrid(app);
  if (!grid.length) return false;
  const body = app.querySelector<HTMLElement>(".subscreen-body");

  if (dir === 1) {
    if (ui.subRow < grid.length - 1) {
      ui.subRow += 1;
      const next = grid[ui.subRow];
      ui.subCol = next.kind === "cats" ? activeColOf(next) : 0;
      applySubFocus(app, grid, ui);
      next.el.scrollIntoView({ block: "nearest" });
      return true;
    }
    if (body) {
      body.scrollBy({ top: 72 });
      return true;
    }
    return false;
  }

  if (ui.subRow > 0) {
    ui.subRow -= 1;
    const prev = grid[ui.subRow];
    ui.subCol = prev.kind === "nav" || prev.kind === "cats" ? activeColOf(prev) : 0;
    applySubFocus(app, grid, ui);
    if (prev.kind === "nav") {
      body?.scrollTo({ top: 0 });
    } else {
      prev.el.scrollIntoView({ block: "nearest" });
    }
    return true;
  }
  if (body && body.scrollTop > 0) {
    body.scrollBy({ top: -72 });
    return true;
  }
  return false;
}

function moveSubHorizontal(app: HTMLElement, ui: UiState, handlers: Handlers, dir: -1 | 1): boolean {
  const grid = subGrid(app);
  const row = grid[ui.subRow];
  if (!row) return false;
  const nextCol = Math.max(0, Math.min(row.cells.length - 1, ui.subCol + dir));
  if (nextCol === ui.subCol) return true;
  ui.subCol = nextCol;
  const cell = row.cells[nextCol];

  if (cell.dataset.subTab) {
    const nextTab = cell.dataset.subTab as OverlayView;
    if (nextTab !== ui.overlay) {
      handlers.onOverlay(nextTab);
    } else {
      applySubFocus(app, grid, ui);
    }
    return true;
  }
  if (cell.dataset.bagCat) {
    const nextCat = cell.dataset.bagCat as BagCategory;
    if (nextCat !== ui.bagCategory) {
      handlers.onBagCategory(nextCat);
    } else {
      applySubFocus(app, grid, ui);
    }
    return true;
  }

  applySubFocus(app, grid, ui);
  return true;
}

export function bindKeys(s: Session, handlers: Handlers) {
  const { app, ui } = s;
  window.addEventListener("pointerdown", (e) => {
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    const k = e.key.toLowerCase();
    const inGame = !ui.title && ui.prologueStep === null;
    const viewState = s.currentBeat().view ?? s.game.state;
    const beforeRace = viewState.opening?.scene === OPENING_START;

    // 백틱(`): 개발 모드 전환
    if (e.key === "`" || e.code === "Backquote") {
      e.preventDefault();
      handlers.onToggleDevMode();
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      if (ui.prologueStep !== null) {
        handlers.onPrologueBack();
      } else if (ui.title) {
        if (ui.pausedInGame) handlers.onResumeCurrent();
      } else if (ui.overlay !== null) {
        handlers.onOverlay(null);
      } else if (ui.artView === "map" || ui.mapMenu) {
        ui.mapMenu = false;
        handlers.onArtView("scene");
      } else if (ui.boardMenu) {
        handlers.onBoardMenu(false);
      } else if (ui.sellMenu) {
        handlers.onSellMenu(false);
      } else if (ui.itemMenu) {
        handlers.onItemMenu(false);
      } else if (ui.runeMenu) {
        handlers.onRuneMenu(false);
      } else if (ui.wordMenu) {
        handlers.onWordMenu(false);
      } else {
        handlers.onOpenTitle();
      }
      return;
    }

    // Tab: 보조 화면(기술·가방·기록·일지) 열기/닫기 — 열 때 가방이 먼저 뜬다
    if (e.key === "Tab" && inGame) {
      e.preventDefault();
      if (ui.overlay !== null) {
        handlers.onOverlay(null);
      } else {
        handlers.onOverlay(beforeRace ? "log" : "gear");
      }
      return;
    }

    // I: 가방 바로 열기/닫기
    if ((k === "i" || e.code === "KeyI") && inGame && !beforeRace) {
      e.preventDefault();
      handlers.onOverlay(ui.overlay === "gear" ? null : "gear");
      return;
    }

    // M: 세계 지도 바로 열기/닫기 (마을이면 출발 선택지도 함께 열어 키보드 출발 지원)
    if ((k === "m" || e.code === "KeyM") && inGame && !s.game.state.opening) {
      e.preventDefault();
      if (ui.overlay !== null) {
        ui.overlay = null;
        const canDepart = !s.game.state.travel && !screenOpen(s.game.state) && !s.game.state.dead && !overloaded(s.game.state.player) && !s.hasMoreStory();
        ui.mapMenu = canDepart;
        ui.artView = "map";
        ui.cursor = 0;
        s.drawUiOnly();
        return;
      }
      if (ui.mapMenu || ui.artView === "map") {
        ui.mapMenu = false;
        ui.artView = "scene";
      } else {
        const canDepart = !s.game.state.travel && !screenOpen(s.game.state) && !s.game.state.dead && !overloaded(s.game.state.player) && !s.hasMoreStory();
        ui.mapMenu = canDepart;
        ui.artView = "map";
      }
      ui.cursor = 0;
      s.drawUiOnly();
      return;
    }

    const isW = k === "w" || e.code === "KeyW" || e.key === "ArrowUp";
    const isS = k === "s" || e.code === "KeyS" || e.key === "ArrowDown";
    const isA = k === "a" || e.code === "KeyA" || e.key === "ArrowLeft";
    const isD = k === "d" || e.code === "KeyD" || e.key === "ArrowRight";
    const isSelect = k === "e" || e.code === "KeyE" || e.key === "Enter";

    // 보조 화면(Tab): WASD 2차원 키보드 커서 + E/Enter 선택 + X 버리기/포기
    if (inGame && ui.overlay !== null) {
      if (isW || isS) {
        if (moveSubVertical(app, ui, isW ? -1 : 1)) e.preventDefault();
        return;
      }
      if (isA || isD) {
        if (moveSubHorizontal(app, ui, handlers, isA ? -1 : 1)) e.preventDefault();
        return;
      }
      if (k === "x" || e.code === "KeyX" || e.key === "Delete") {
        const row = app.querySelector<HTMLElement>(".subscreen .kbd-row.selected");
        const btn = row?.querySelector<HTMLButtonElement>("[data-drop-action]");
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
        return;
      }
      if (isSelect) {
        const cell = app.querySelector<HTMLButtonElement>(".subscreen [data-kbd-cell].kbd-focus");
        if (cell && !cell.disabled) {
          e.preventDefault();
          // 이미 열려 있는 탭·분류 위에서 E를 눌러도 불필요한 재렌더를 피한다
          if ((cell.dataset.subTab || cell.dataset.bagCat) && cell.classList.contains("active")) return;
          cell.click();
        }
        return;
      }
      return;
    }

    // A / D (← / →): 지문 넘기기/모두 보기 이동, 마을 탭 좌우 이동 (출발 / 마을 / 이야기)
    if (isA || isD) {
      const dir = isA ? -1 : 1;
      if (inGame && s.hasMoreStory()) {
        if (moveChoiceCursor(app, ui, dir)) e.preventDefault();
        return;
      }
      if (inGame) {
        const tabBar = app.querySelector<HTMLElement>(".choice-tabs");
        if (tabBar) {
          e.preventDefault();
          const count = Number(tabBar.dataset.tabCount ?? "0");
          if (count > 1) {
            const next = Math.max(0, Math.min(count - 1, ui.townTab + dir));
            if (next !== ui.townTab) handlers.onTownTab(next);
          }
          return;
        }
      }
      return;
    }

    if (isW) {
      if (moveChoiceCursor(app, ui, -1)) e.preventDefault();
      return;
    }

    if (isS) {
      if (moveChoiceCursor(app, ui, 1)) e.preventDefault();
      return;
    }

    // E / Enter: 선택·넘기기 (Space 는 쓰지 않는다)
    if (isSelect) {
      e.preventDefault();
      const selected = app.querySelector<HTMLButtonElement>(".choices .choice.selected");
      if (selected && !selected.disabled) selected.click();
    }
  });
}
