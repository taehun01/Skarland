// 보조 화면(기술 / 가방 / 기록 / 일지): Tab 으로 가방이 먼저 열리고 WASD 키보드 커서와 E 로 조작한다.

import { QUEST_TEXT } from "../../content/world";
import type { GameState } from "../../shared/state";
import { renderGearTab } from "./gear";
import { renderJournalTab } from "./journal";
import { renderPowersTab } from "./powers";
import type { Handlers, HistoryEntry, OverlayView, UiState } from "../ui-state";
import { escapeHtml } from "../widgets";

export function renderSubscreen(
  el: HTMLElement,
  s: GameState,
  ui: UiState,
  h: Handlers,
  beforeRace: boolean,
  logTurnsChrono: readonly HistoryEntry[],
  canAct = true
): void {
  const view = ui.overlay;
  if (!view) return;

  const free = canAct && !s.dead && !s.battle && !s.event && !s.opening && !s.saga;
  const field = free && !s.shop && !s.camp && !s.runeShop;

  // 상단 전환 막대: 기술 · 가방 · 기록 · 일지 + 메인 · 닫기 (WASD 커서로 이동)
  const nav = document.createElement("nav");
  nav.className = "subscreen-nav";
  nav.dataset.kbdRow = "nav";
  nav.setAttribute("aria-label", "보조 화면 탭");

  const tabsWrap = document.createElement("div");
  tabsWrap.className = "subscreen-tabs";

  const navItems: { id: OverlayView; label: string; badge?: boolean; disabled?: boolean }[] = [
    { id: "powers", label: "기술", badge: ui.badges.powers, disabled: beforeRace },
    { id: "gear", label: "가방", disabled: beforeRace },
    { id: "log", label: "기록" },
    { id: "journal", label: QUEST_TEXT.journal, badge: ui.badges.journal, disabled: beforeRace },
  ];

  for (const t of navItems) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `sub-tab${view === t.id ? " active" : ""}`;
    b.disabled = Boolean(t.disabled);
    b.dataset.kbdCell = "1";
    b.dataset.subTab = t.id;
    b.innerHTML = `${t.label}${t.badge ? `<span class="dot-badge" aria-label="새 변화"></span>` : ""}`;
    b.addEventListener("click", () => h.nav.overlay(t.id));
    tabsWrap.append(b);
  }

  const rightBtns = document.createElement("div");
  rightBtns.className = "subscreen-actions";

  const titleBtn = document.createElement("button");
  titleBtn.type = "button";
  titleBtn.className = "mini";
  titleBtn.dataset.kbdCell = "1";
  titleBtn.textContent = "메인";
  titleBtn.title = "메인 화면";
  titleBtn.addEventListener("click", () => h.title.open());

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "mini sub-close";
  closeBtn.dataset.kbdCell = "1";
  closeBtn.textContent = "닫기";
  closeBtn.title = "닫기 (Tab / Esc)";
  closeBtn.addEventListener("click", () => h.nav.overlay(null));

  rightBtns.append(titleBtn, closeBtn);
  nav.append(tabsWrap, rightBtns);
  el.append(nav);

  const body = document.createElement("div");
  body.className = "subscreen-body";
  el.append(body);

  if (view === "powers") {
    renderPowersTab(body, s, h, field);
  } else if (view === "gear") {
    renderGearTab(body, el, s, ui, h, free, field);
  } else if (view === "log") {
    renderLogBody(body, logTurnsChrono);
  } else if (view === "journal") {
    renderJournalTab(body, s, h, free);
  }
}

function renderLogBody(body: HTMLElement, logTurnsChrono: readonly HistoryEntry[]): void {
  if (logTurnsChrono.length === 0) {
    body.innerHTML = `<p class="dim empty-note">아직 지나온 기록이 없다.</p>`;
  } else {
    const log = document.createElement("div");
    log.className = "story-log";
    log.innerHTML = logTurnsChrono
      .map((entry, idx) => {
        const isLast = idx === logTurnsChrono.length - 1;
        return `<div class="log-entry${isLast ? " latest" : ""}"><span class="log-idx">${isLast ? "직전" : `#${idx + 1}`}</span><div class="log-body">${entry.lines
          .map((l) => `<p>${l}</p>`)
          .join("")}${
          entry.choice
            ? `<p class="log-choice"><span class="log-choice-mark" aria-hidden="true">▸</span>${escapeHtml(entry.choice)}</p>`
            : ""
        }</div></div>`;
      })
      .join("");
    body.append(log);
  }
}
