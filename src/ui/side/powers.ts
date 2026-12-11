// 보조 화면 "기술": 기술 수치, 새긴 룬(키보드 사용 가능), 옛 글자와 엮은 능력, 동료 칸.

import { SKILL_NAMES, WORD_TEXT } from "../../content/character";
import { knownLetters, wovenOf } from "../../core/character/letters";
import { SKILL_IDS } from "../../core/character/skills";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { LETTERS, WEAVES } from "../../data/letters";
import { REGIONS } from "../../data/regions";
import { RUNES } from "../../data/runes";
import type { GameState } from "../../shared/state";
import type { Handlers } from "../ui-state";
import { small } from "../widgets";

export function renderPowersTab(body: HTMLElement, s: GameState, h: Handlers, field: boolean) {
  const p = s.player;

  const skillSec = document.createElement("section");
  skillSec.className = "panel-section";
  skillSec.innerHTML = `<h3 class="panel-heading">기술</h3>`;
  const grid = document.createElement("div");
  grid.className = "skill-grid";
  for (const id of SKILL_IDS) {
    const cell = document.createElement("div");
    cell.className = "skill-cell";
    cell.innerHTML = `<span class="dim">${SKILL_NAMES[id]}</span><strong>${p.skills[id]}</strong>`;
    grid.append(cell);
  }
  skillSec.append(grid);
  body.append(skillSec);

  const runeSec = document.createElement("section");
  runeSec.className = "panel-section";
  runeSec.innerHTML = `<h3 class="panel-heading">새긴 룬</h3>`;
  const rlist = document.createElement("div");
  rlist.className = "items";
  p.runes.forEach((id, i) => {
    const r = RUNES[id];
    const canCast = Boolean(r.field && field && p.mp >= r.cost);
    const row = document.createElement("div");
    row.className = `item${canCast ? " kbd-row" : ""}`;
    if (canCast) row.dataset.kbdRow = "item";
    row.insertAdjacentHTML("afterbegin", `<span class="cursor-slot" aria-hidden="true">${canCast ? "▶" : ""}</span>`);
    const main = document.createElement("div");
    main.className = "item-main";
    main.innerHTML = `
      <div class="item-head"><span class="item-name">◆ ${r.name}</span> <span class="dim">마력 -${r.cost}</span></div>
      <div class="item-desc">${r.desc}</div>
    `;
    const acts = document.createElement("div");
    acts.className = "item-actions";
    if (r.field && field) {
      const btn = small("쓰기", () => {
        h.recordChoice(`${r.name} 사용`);
        h.keep((g) => g.cast(i));
      });
      if (p.mp < r.cost) {
        btn.disabled = true;
        btn.title = "마력 부족";
      } else {
        btn.dataset.kbdCell = "1";
        btn.dataset.primaryAction = "1";
      }
      acts.append(btn);
    }
    row.append(main, acts);
    rlist.append(row);
  });
  if (p.runes.length === 0) rlist.innerHTML = `<p class="dim empty-note">새긴 룬이 없다.</p>`;
  runeSec.append(rlist);
  body.append(runeSec);

  const letters = knownLetters(s.flags);
  if (letters.length) {
    const wordSec = document.createElement("section");
    wordSec.className = "panel-section";
    wordSec.innerHTML = `<h3 class="panel-heading">${WORD_TEXT.slot}</h3>`;
    const llist = document.createElement("div");
    llist.className = "items";
    for (const l of letters) {
      const def = LETTERS[l];
      const row = document.createElement("div");
      row.className = "item letter-item";
      row.innerHTML = `
        <div class="item-main">
          <div class="item-head"><span class="item-name">◎ ${def.name}</span></div>
          <div class="item-desc">${def.shape}</div>
        </div>
      `;
      llist.append(row);
    }
    wordSec.append(llist);

    const woven = wovenOf(s.flags);
    if (woven.length) {
      const sub = document.createElement("h4");
      sub.className = "panel-subheading";
      sub.textContent = WORD_TEXT.woveTitle;
      wordSec.append(sub);
      const wlist = document.createElement("div");
      wlist.className = "items";
      for (const id of woven) {
        const w = WEAVES[id];
        const row = document.createElement("div");
        row.className = "item named-item";
        row.innerHTML = `
          <div class="item-main">
            <div class="item-head"><span class="item-name">★ ${w.name}</span> <span class="dim">${w.pair.map((l) => LETTERS[l].name).join(" + ")}</span></div>
            <div class="item-desc">${w.desc}</div>
          </div>
        `;
        wlist.append(row);
      }
      wordSec.append(wlist);
    }
    body.append(wordSec);
  }

  const c = s.companion;
  if (c) {
    const allySec = document.createElement("section");
    allySec.className = "panel-section";
    allySec.innerHTML = `<h3 class="panel-heading">동료</h3>`;
    const town = REGIONS[c.town].town;
    const text =
      c.mode === "with" ? (c.down ? IRSA_TEXT.slotDown : IRSA_TEXT.slotWith) : c.mode === "waiting" ? IRSA_TEXT.slotWaiting(town) : IRSA_TEXT.slotLeft(town);
    allySec.innerHTML += `
      <div class="ally-card">
        <div class="item-head"><span class="ally">◇ ${IRSA_TEXT.name}</span> <span class="dim">${text}</span></div>
        ${c.mode === "with" ? `<div class="item-desc">체력 ${c.hp}/${c.maxHp} · 서리피 룬 (생기 흡수 · 서리 속박)</div>` : ""}
      </div>
    `;
    body.append(allySec);
  }
}
