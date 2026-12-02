// 보조 화면 "일지": 메인 이야기 줄, 실마리, 브라더후드 자리, 맡은 의뢰(키보드 포기 가능), 지난 일.

import { BROTHER_TEXT, QUEST_TEXT, MAIN_TEXT } from "../../content/world";
import { factionLine, nextRankNeed } from "../../core/world/brotherhood";
import { activeClues } from "../../core/world/clues";
import { meets } from "../../core/world/flags";
import { MAX_QUESTS, questProgress, questTitle } from "../../core/world/quests";
import type { GameState } from "../../core/state";
import { CHAPTER_LINES } from "../../data/main";
import type { Handlers } from "../ui-state";
import { small } from "../widgets";

export function renderJournalTab(body: HTMLElement, s: GameState, h: Handlers, free: boolean) {
  const jr = document.createElement("div");
  jr.className = "journal";

  const chapter = CHAPTER_LINES.filter((c) => meets(c, s.flags));
  if (chapter.length) {
    const box = document.createElement("section");
    box.className = "panel-section";
    box.innerHTML = `<h3 class="panel-heading">${MAIN_TEXT.title}</h3>${chapter.map((c) => `<p class="clue main">${c.text}</p>`).join("")}`;
    jr.append(box);
  }

  const clues = activeClues(s.flags);
  if (clues.length) {
    const box = document.createElement("section");
    box.className = "panel-section";
    box.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.clues}</h3>${clues.map((c) => `<p class="clue">${c}</p>`).join("")}`;
    jr.append(box);
  }

  const faction = factionLine(s);
  if (faction) {
    const box = document.createElement("section");
    box.className = "panel-section";
    const need = nextRankNeed(s);
    box.innerHTML = `<h3 class="panel-heading">${BROTHER_TEXT.title}</h3><p class="faction">${faction}</p>${need ? `<p class="dim">${need}</p>` : ""}`;
    jr.append(box);
  }

  const active = document.createElement("section");
  active.className = "panel-section";
  active.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.journalActive} (${s.quests.length}/${MAX_QUESTS})</h3>${
    s.quests.length ? "" : `<p class="dim">${QUEST_TEXT.journalNone}</p>`
  }`;
  for (const q of s.quests) {
    const row = document.createElement("div");
    row.className = `quest-row${free ? " kbd-row" : ""}`;
    if (free) row.dataset.kbdRow = "item";
    row.innerHTML = `<span class="cursor-slot" aria-hidden="true">${free ? "▶" : ""}</span><span class="quest-row-text">${
      q.unique ? `<span class="quest">★</span> ` : ""
    }${questTitle(q, s.flags)} <span class="dim">— ${questProgress(q)}</span></span>`;
    if (free) {
      const btn = small(QUEST_TEXT.abandon, () => {
        h.onRecordChoice(`${questTitle(q, s.flags)} 포기`);
        h.keep((g) => g.abandonQuest(q.id));
      });
      btn.dataset.kbdCell = "1";
      btn.dataset.dropAction = "1";
      btn.dataset.primaryAction = "1";
      row.append(btn);
    }
    active.append(row);
  }
  jr.append(active);

  const past = document.createElement("section");
  past.className = "panel-section";
  past.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.journalPast}</h3>${
    s.journal.length ? s.journal.map((l) => `<p class="past">${l}</p>`).join("") : `<p class="dim">${QUEST_TEXT.journalPastNone}</p>`
  }`;
  jr.append(past);

  body.append(jr);
}
