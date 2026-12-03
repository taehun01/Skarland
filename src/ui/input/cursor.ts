// 메인 선택지와 보조 화면(Tab) 2차원 키보드·마우스 커서 동기화 및 이동.

import type { BagCategory, Handlers, OverlayView, UiState } from "../ui-state";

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

/** 현재 포커스된 선택지(data-map-target)에 맞춰 세계 지도 SVG 강조를 단방향 동기화한다 */
export function syncMapFocus(app: HTMLElement, selected: HTMLButtonElement | undefined): void {
  const map = app.querySelector<SVGSVGElement>(".map");
  if (!map) return;
  map.querySelectorAll(".focused").forEach((el) => el.classList.remove("focused"));
  map.classList.remove("is-turnback-focus");
  const target = selected?.dataset.mapTarget;
  if (!target) return;
  const [kind, id] = target.split(":");
  if (!id) return;
  if (kind === "depart") {
    map.querySelector(`[data-map-node="${id}"]`)?.classList.add("focused");
    map.querySelectorAll(`[data-map-depart-road="${id}"]`).forEach((el) => el.classList.add("focused"));
  } else if (kind === "spot") {
    map.querySelector(`[data-map-spot="${id}"]`)?.classList.add("focused");
  } else if (kind === "turnback") {
    map.classList.add("is-turnback-focus");
    map.querySelector(`[data-map-node="${id}"]`)?.classList.add("focused");
    map.querySelector("[data-map-turnback-road]")?.classList.add("focused");
  }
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
    syncMapFocus(app, items[idx]);
  };
  applySelected(ui.cursor);

  items.forEach((el, i) => {
    el.addEventListener("mousemove", (e) => {
      if (!pointerMoved(e)) return;
      if (isEnabled(el) && ui.cursor !== i) applySelected(i);
    });
  });
}

export function moveChoiceCursor(app: HTMLElement, ui: UiState, dir: -1 | 1): boolean {
  const items = choiceItems(app);
  const enabledIdx = items.map((el, i) => (isEnabled(el) ? i : -1)).filter((i) => i >= 0);
  if (!enabledIdx.length) return false;
  const curPos = enabledIdx.indexOf(ui.cursor);
  const nextPos = curPos < 0 ? 0 : (curPos + dir + enabledIdx.length) % enabledIdx.length;
  const nextIdx = enabledIdx[nextPos];
  ui.cursor = nextIdx;
  items.forEach((el, i) => el.classList.toggle("selected", i === nextIdx));
  syncMapFocus(app, items[nextIdx]);
  items[nextIdx]?.scrollIntoView({ block: "nearest" });
  return true;
}

export function moveSubVertical(app: HTMLElement, ui: UiState, dir: -1 | 1): boolean {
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

export function moveSubHorizontal(app: HTMLElement, ui: UiState, handlers: Handlers, dir: -1 | 1): boolean {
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

export function recordPointer(x: number, y: number): void {
  lastPointerX = x;
  lastPointerY = y;
}
