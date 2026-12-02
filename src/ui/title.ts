// 처음 화면(돌아가기·저장·불러오기·새로 시작)과 새로 시작 전 프롤로그 카드 화면.

import { RESUME_TEXT } from "../content/world";
import {
  canManualSave,
  hasAnySave,
  MANUAL_SLOTS,
  savePlaceLabel,
  type SaveFile,
  type SaveSlotId,
  type SaveStore,
} from "../core/infra/save";
import type { GameState } from "../core/state";
import { sceneSvg } from "./art/scene";
import { prologueArtSvg, titleArtSvg } from "./art/story";
import type { Handlers, UiState } from "./ui-state";
import { button, choiceHtml } from "./widgets";

/** 저장 칸 한 줄 표시 HTML (타이틀·사망 화면 공용) */
export function formatSaveSlot(id: SaveSlotId, file: SaveFile | null): string {
  if (!file) return id === "auto" ? RESUME_TEXT.emptyAuto : RESUME_TEXT.emptySlot(id + 1);
  const when = new Date(file.savedAt).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
  const place = savePlaceLabel(file.state);
  const lv = file.state.player.level;
  return id === "auto"
    ? RESUME_TEXT.autoSlotTag(place, lv, when)
    : RESUME_TEXT.manualSlotTag(id + 1, place, lv, when);
}

/** 처음 화면: 진행 중인 판 돌아가기 / 저장한다 / 불러온다 / 새로 시작 */
export function renderTitle(
  root: HTMLElement,
  saves: SaveStore,
  ui: UiState,
  currentState: GameState | null,
  h: Handlers
): void {
  const { pausedInGame, titleView, saveNotice } = ui;
  const art = pausedInGame && currentState ? sceneSvg(currentState) : titleArtSvg();
  const storyLines =
    titleView === "save"
      ? [RESUME_TEXT.saveAsk, ...(saveNotice ? [`<span class="quest">${saveNotice}</span>`] : [])]
      : titleView === "load"
        ? [RESUME_TEXT.loadAsk]
        : RESUME_TEXT.titleLines;

  root.innerHTML = `
    <div class="frame title-frame">
      <header class="hud">
        <div class="hud-row">
          <span class="hud-loc">◆ 스카르란드</span>
          ${pausedInGame ? `<span class="dim">진행 중</span>` : ""}
        </div>
      </header>
      <section class="stage">
        <div class="art">${art}</div>
      </section>
      <div class="scroll-pane">
        <section class="story title-screen">${storyLines.map((l) => `<p>${l}</p>`).join("")}</section>
        <div class="frame-divider"></div>
        <section class="choices"></section>
        <div class="key-guide dim">WASD 이동 · E 선택 · Tab 메뉴 · M 지도 · Esc 메인</div>
      </div>
    </div>
  `;
  const box = root.querySelector<HTMLElement>(".choices")!;
  const addTitle = (label: string, onClick: () => void, disabled = false, reason?: string) => {
    const b = button(choiceHtml(label, disabled ? reason : undefined), onClick);
    b.disabled = disabled;
    box.append(b);
    return b;
  };

  if (titleView === "save") {
    const check = currentState ? canManualSave(currentState) : { ok: false as const, reason: "저장 불가" };
    for (let i = 0; i < MANUAL_SLOTS; i++) {
      const slot = i as 0 | 1 | 2;
      addTitle(
        formatSaveSlot(slot, saves.manual[slot]),
        () => h.onSaveSlot(slot),
        !check.ok,
        check.ok ? undefined : check.reason
      );
    }
    addTitle(RESUME_TEXT.menuBack, () => h.onTitleView("menu"));
    return;
  }

  if (titleView === "load") {
    addTitle(formatSaveSlot("auto", saves.auto), () => h.onLoadSlot("auto"), saves.auto === null);
    for (let i = 0; i < MANUAL_SLOTS; i++) {
      const slot = i as 0 | 1 | 2;
      addTitle(formatSaveSlot(slot, saves.manual[slot]), () => h.onLoadSlot(slot), saves.manual[slot] === null);
    }
    addTitle(RESUME_TEXT.menuBack, () => h.onTitleView("menu"));
    return;
  }

  if (pausedInGame) {
    addTitle("진행 중인 여행으로 돌아간다", h.onResumeCurrent);
    const check = currentState ? canManualSave(currentState) : { ok: false as const, reason: "저장 불가" };
    addTitle(RESUME_TEXT.saveMenu, () => h.onTitleView("save"), !check.ok, check.ok ? undefined : check.reason);
  }
  if (hasAnySave(saves)) {
    addTitle(RESUME_TEXT.loadMenu, () => h.onTitleView("load"));
  }
  addTitle(RESUME_TEXT.newGame, h.onStartPrologue);
}

/** 새로 시작 전 짧은 세계 도입(프롤로그) 카드 화면 */
export function renderPrologue(root: HTMLElement, step: number, h: Handlers): void {
  const cards = RESUME_TEXT.prologue;
  const idx = Math.max(0, Math.min(step, cards.length - 1));
  const card = cards[idx];
  const isLast = idx >= cards.length - 1;
  const dots = cards
    .map((_, i) => `<span class="prologue-dot${i < idx ? " done" : i === idx ? " now" : ""}"></span>`)
    .join("");

  root.innerHTML = `
    <div class="frame prologue-frame">
      <header class="hud">
        <div class="hud-row">
          <span class="hud-loc">◆ ${card.caption}</span>
          <div class="prologue-progress" aria-label="${idx + 1} / ${cards.length}">
            ${dots}
            <span class="dim">${idx + 1} / ${cards.length}</span>
          </div>
        </div>
      </header>
      <section class="stage">
        <div class="art">${prologueArtSvg(idx)}</div>
      </section>
      <div class="scroll-pane">
        <section class="story prologue-screen fx-new">
          ${card.lines.map((l) => `<p>${l}</p>`).join("")}
        </section>
        <div class="frame-divider"></div>
        <section class="choices"></section>
      </div>
    </div>
  `;
  const box = root.querySelector<HTMLElement>(".choices")!;
  const addBtn = (label: string, onClick: () => void) => {
    box.append(button(choiceHtml(label), onClick));
  };
  if (isLast) {
    addBtn(RESUME_TEXT.prologueBegin, h.onRestart);
  } else {
    addBtn(`${RESUME_TEXT.prologueNext} <span class="dim">(${idx + 1}/${cards.length})</span>`, h.onPrologueNext);
  }
}
