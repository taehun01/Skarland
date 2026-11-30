// 오른쪽 패널 틀: 탭(장비·짐 / 기술·힘 / 일지)과 지금 탭 그리기.

import { QUEST_TEXT } from "../content/text";
import { MAX_QUESTS } from "../core/quests";
import type { GameState } from "../core/state";
import { renderGearTab } from "./side-gear";
import { renderJournalTab } from "./side-journal";
import { renderPowersTab } from "./side-powers";
import type { SideTab, Handlers, UiState } from "./ui-state";

/** 오른쪽 패널: 장비·짐 / 기술·힘 / 일지 탭 */
export function renderSidePanel(el: HTMLElement, s: GameState, ui: UiState, h: Handlers) {
  const p = s.player;
  const free = !s.dead && !s.battle && !s.event && !s.opening && !s.saga;
  const field = free && !s.shop && !s.camp && !s.runeShop;
  const journalCount = s.quests.length;

  const tabs = document.createElement("nav");
  tabs.className = "side-tabs";
  const tabDefs: { id: SideTab; label: string; badge: boolean }[] = [
    { id: "gear", label: `장비·짐 (${p.bag.length})`, badge: false },
    { id: "powers", label: "기술·힘", badge: ui.badges.powers },
    { id: "journal", label: `${QUEST_TEXT.journal} (${journalCount}/${MAX_QUESTS})`, badge: ui.badges.journal },
  ];
  for (const t of tabDefs) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `side-tab${ui.sideTab === t.id ? " active" : ""}`;
    b.innerHTML = `${t.label}${t.badge ? `<span class="tab-dot" aria-label="새 변화"></span>` : ""}`;
    b.addEventListener("click", () => h.onSideTab(t.id));
    tabs.append(b);
  }
  el.append(tabs);

  const body = document.createElement("div");
  body.className = "side-body";
  el.append(body);

  if (ui.sideTab === "gear") {
    renderGearTab(body, s, ui, h, free, field);
  } else if (ui.sideTab === "powers") {
    renderPowersTab(body, s, h, field);
  } else {
    renderJournalTab(body, s, h, free);
  }
}
