// 키보드 전역 입력 바인딩(W/S·A/D·E/Enter·Tab·M·Esc·백틱). 커서 이동은 ui/input/cursor.ts.

import { overloaded } from "../../core/character/player";
import { screenOpen } from "../../core/state";
import { OPENING_START } from "../../data/opening";
import type { Session } from "../session";
import type { Handlers } from "../ui-state";
import {
  moveChoiceCursor,
  moveSubHorizontal,
  moveSubVertical,
  recordPointer,
} from "./cursor";

export function bindKeys(s: Session, handlers: Handlers) {
  const { app, ui } = s;
  window.addEventListener("pointerdown", (e) => {
    recordPointer(e.clientX, e.clientY);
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
        if (ui.titleView !== "menu") handlers.onTitleView("menu");
        else if (ui.pausedInGame) handlers.onResumeCurrent();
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

    // A / D (← / →): 마을 탭 좌우 이동 (출발 / 마을 / 이야기)
    if (isA || isD) {
      const dir = isA ? -1 : 1;
      if (inGame && !s.hasMoreStory()) {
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

