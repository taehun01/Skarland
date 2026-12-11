// 보조 화면 "가방": 상단 공격·방어 요약, 장비 칸, SkyUI식 카테고리 짐 목록, 하단 골드·무게 분리 표시.

import { attackOf, defenseOf, loadOf, overloaded } from "../../core/character/player";
import { itemDef, type ItemDef } from "../../data/items";
import type { ItemId } from "../../shared/ids";
import type { GameState } from "../../shared/state";
import { equipDiffHtml, gearInfo } from "../item-label";
import type { BagCategory, Handlers, UiState } from "../ui-state";
import { small } from "../widgets";

const CATEGORY_DEFS: readonly { id: BagCategory; label: string; match: (d: ItemDef) => boolean }[] = [
  { id: "all", label: "전체", match: () => true },
  { id: "gear", label: "장비", match: (d) => d.kind === "weapon" || d.kind === "armor" },
  { id: "use", label: "소모품", match: (d) => d.kind === "use" },
  { id: "misc", label: "기타", match: (d) => d.kind === "junk" || d.kind === "quest" },
];

export function renderGearTab(
  body: HTMLElement,
  subscreen: HTMLElement,
  s: GameState,
  ui: UiState,
  h: Handlers,
  free: boolean,
  field: boolean
) {
  const p = s.player;
  const heavy = overloaded(p);

  // 상단 공격·방어만 박스 없이 깔끔하게 표시
  const combat = document.createElement("div");
  combat.className = "combat-line";
  combat.innerHTML = `
    <span class="combat-stat"><span class="dim">공격</span> <strong>${attackOf(p)}</strong></span>
    <span class="combat-sep" aria-hidden="true">·</span>
    <span class="combat-stat"><span class="dim">방어</span> <strong>${defenseOf(p)}</strong></span>
  `;
  body.append(combat);

  // 장비 칸
  const gearSec = document.createElement("section");
  gearSec.className = "panel-section";
  gearSec.innerHTML = `<h3 class="panel-heading">장비</h3>`;
  const slot = (label: string, id: ItemId | null, which: "weapon" | "armor") => {
    const def = id ? itemDef(id) : null;
    const canUnequip = Boolean(id && free && def);
    const row = document.createElement("div");
    row.className = `equip-slot${def?.named ? " named-item" : ""}${canUnequip ? " kbd-row" : ""}`;
    if (canUnequip) row.dataset.kbdRow = "item";
    const cursorHtml = canUnequip ? `<span class="cursor-slot" aria-hidden="true">▶</span>` : `<span class="cursor-slot" aria-hidden="true"></span>`;
    const info = document.createElement("div");
    info.className = "equip-info";
    info.innerHTML = `
      <div class="item-head"><span class="dim">${label}</span> ${
        def ? `<strong>${def.name}</strong> <span class="dim">${gearInfo(id!)}</span>` : `<span class="dim">없음</span>`
      }</div>
      ${def ? `<div class="item-desc">${def.desc} · 무게 ${def.weight}</div>` : ""}
    `;
    row.insertAdjacentHTML("afterbegin", cursorHtml);
    row.append(info);
    if (canUnequip && def) {
      const btn = small("해제", () => {
        h.recordChoice(`${def.name} 해제`);
        h.keep((g) => g.unequip(which));
      });
      btn.dataset.kbdCell = "1";
      btn.dataset.primaryAction = "1";
      row.append(btn);
    }
    gearSec.append(row);
  };
  slot("무기", p.weapon, "weapon");
  slot("갑옷", p.armor, "armor");
  body.append(gearSec);

  // SkyUI식 카테고리 탭이 있는 짐 섹션
  const bagSec = document.createElement("section");
  bagSec.className = "panel-section";

  const catBar = document.createElement("div");
  catBar.className = "bag-cats";
  catBar.dataset.kbdRow = "cats";
  catBar.setAttribute("role", "tablist");
  catBar.setAttribute("aria-label", "짐 분류");

  const indexedBag = p.bag.map((id, i) => ({ id, index: i, def: itemDef(id) }));

  for (const cat of CATEGORY_DEFS) {
    const count = indexedBag.filter((x) => cat.match(x.def)).length;
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.className = `bag-cat${ui.bagCategory === cat.id ? " active" : ""}`;
    b.dataset.kbdCell = "1";
    b.dataset.bagCat = cat.id;
    b.setAttribute("aria-selected", String(ui.bagCategory === cat.id));
    b.textContent = `${cat.label} (${count})`;
    b.addEventListener("click", () => h.nav.bagCategory(cat.id));
    catBar.append(b);
  }
  bagSec.append(catBar);

  const activeCat = CATEGORY_DEFS.find((c) => c.id === ui.bagCategory) ?? CATEGORY_DEFS[0];
  const filtered = indexedBag.filter((x) => activeCat.match(x.def));

  const list = document.createElement("div");
  list.className = "items";
  for (const { id, index: i, def: d } of filtered) {
    const diff = equipDiffHtml(p, id);
    const canUse = d.kind === "use" && d.field && field;
    const canEquip = (d.kind === "weapon" || d.kind === "armor") && free;
    const canDrop = free && !(s.shop && ui.subMenu === "sell");
    const hasAction = Boolean(canUse || canEquip || canDrop);

    const row = document.createElement("div");
    row.className = `item${d.kind === "quest" ? " quest-item" : ""}${d.named ? " named-item" : ""}${hasAction ? " kbd-row" : ""}`;
    if (hasAction) row.dataset.kbdRow = "item";
    row.insertAdjacentHTML("afterbegin", `<span class="cursor-slot" aria-hidden="true">▶</span>`);

    const main = document.createElement("div");
    main.className = "item-main";
    main.innerHTML = `
      <div class="item-head">
        <span class="item-name">${d.named ? "★ " : ""}${d.name}</span>
        ${d.kind === "weapon" || d.kind === "armor" ? `<span class="dim">${gearInfo(id)}</span>` : ""}
      </div>
      <div class="item-desc">${d.desc} · 무게 ${d.weight}${diff ? ` ${diff}` : ""}</div>
    `;
    const acts = document.createElement("div");
    acts.className = "item-actions";
    if (canUse) {
      const btn = small("쓰기", () => {
        h.recordChoice(`${d.name} 사용`);
        h.keep((g) => g.use(i));
      });
      btn.dataset.kbdCell = "1";
      btn.dataset.primaryAction = "1";
      acts.append(btn);
    }
    if (canEquip) {
      const btn = small("장착", () => {
        h.recordChoice(`${d.name} 장착`);
        h.keep((g) => g.equip(i));
      });
      btn.dataset.kbdCell = "1";
      btn.dataset.primaryAction = "1";
      acts.append(btn);
    }
    if (canDrop) {
      const btn = small("버리기", () => {
        h.recordChoice(`${d.name} 버리기`);
        h.keep((g) => g.drop(i));
      });
      btn.dataset.kbdCell = "1";
      btn.dataset.dropAction = "1";
      acts.append(btn);
    }
    row.append(main, acts);
    list.append(row);
  }
  if (filtered.length === 0) {
    list.innerHTML = `<p class="dim empty-note">${p.bag.length === 0 ? "짐이 비었다." : "이 분류에는 물건이 없다."}</p>`;
  }
  bagSec.append(list);
  body.append(bagSec);

  // 하단 고정 바에 골드·무게 따로 분리 표시 (짐이 많아도 항상 보임)
  const footerWrap = document.createElement("div");
  footerWrap.className = "bag-footer-wrap";
  footerWrap.innerHTML = `
    <div class="bag-footer">
      <span class="bag-meta"><span class="dim">골드</span> <strong>${p.gold}골드</strong></span>
      <span class="bag-meta"><span class="dim">무게</span> <strong class="${heavy ? "heavy" : ""}">${loadOf(p)}/${p.carry}${
        heavy ? " (! 과적)" : ""
      }</strong></span>
    </div>
    ${heavy ? `<p class="panel-alert">! 과적 — 물건을 버리거나 팔아야 움직일 수 있다.</p>` : ""}
  `;
  subscreen.append(footerWrap);
}
