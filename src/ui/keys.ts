// 키보드 조작과 선택지 커서: W/S(↑/↓) 이동 · E(Enter/Space) 넘기기·선택 · M 지도 · Esc 메인. A/D(←/→)는 확장용으로 비워 둔다.

import type { Session } from "./session";
import type { Handlers, UiState } from "./ui-state";

/** 현재 화면의 활성 선택지들 중 커서 위치를 동기화하고 마우스 호버를 연결한다 */
export function syncCursor(app: HTMLElement, ui: UiState) {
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

function moveCursor(app: HTMLElement, ui: UiState, dir: -1 | 1) {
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

export function bindKeys(s: Session, handlers: Handlers) {
  const { app, ui } = s;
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

    if (k === "m" && !ui.title && ui.prologueStep === null && !s.game.state.opening) {
      e.preventDefault();
      if (ui.mapMenu) {
        ui.mapMenu = false;
        ui.artView = "scene";
      } else {
        ui.artView = ui.artView === "map" ? "scene" : "map";
      }
      s.drawUiOnly();
      return;
    }

    if (k === "w" || e.key === "ArrowUp") {
      e.preventDefault();
      moveCursor(app, ui, -1);
      return;
    }

    if (k === "s" || e.key === "ArrowDown") {
      e.preventDefault();
      moveCursor(app, ui, 1);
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
      if (!ui.title && s.hasMoreStory()) {
        // 문장·장면 넘기기는 E 키로만 동작한다
        if (k === "e") handlers.onNextLine();
        return;
      }
      const selected = app.querySelector<HTMLButtonElement>(".choices .choice.selected");
      if (selected && !selected.disabled) selected.click();
    }
  });
}
