// 오른쪽 패널 "장비·짐" 탭: 공격·방어·무게, 장비 칸, 짐 목록과 쓰기·장착·버리기 버튼.

import { attackOf, defenseOf, loadOf, overloaded } from "../core/player";
import type { GameState } from "../core/state";
import { itemDef, type ItemId } from "../data/items";
import { iconSvg, itemIcon, type IconId } from "./icons";
import { equipDiffHtml, gearInfo } from "./item-label";
import type { Handlers, UiState } from "./ui-state";
import { small } from "./widgets";

export function renderGearTab(body: HTMLElement, s: GameState, ui: UiState, h: Handlers, free: boolean, field: boolean) {
  const p = s.player;

  const combat = document.createElement("div");
  combat.className = "combat-summary";
  combat.innerHTML = `
    <div class="combat-box"><span class="dim">공격</span><strong>${attackOf(p)}</strong></div>
    <div class="combat-box"><span class="dim">방어</span><strong>${defenseOf(p)}</strong></div>
    <div class="combat-box"><span class="dim">무게</span><strong class="${overloaded(p) ? "heavy" : ""}">${loadOf(p)}/${p.carry}</strong></div>
  `;
  body.append(combat);

  const gearSec = document.createElement("section");
  gearSec.className = "panel-section";
  gearSec.innerHTML = `<h3 class="panel-heading">장비</h3>`;
  const slot = (label: string, id: ItemId | null, which: "weapon" | "armor") => {
    const row = document.createElement("div");
    const def = id ? itemDef(id) : null;
    const slotIcon: IconId = def ? itemIcon(id!, def) : which === "weapon" ? "weapon" : "armor";
    row.className = `equip-slot${def?.named ? " named-item" : ""}`;
    const info = document.createElement("div");
    info.className = "equip-info";
    info.innerHTML = `
      <div class="item-head">${iconSvg(slotIcon, "item-icon")}<span class="dim">${label}</span> ${
        def ? `<strong>${def.name}</strong> <span class="dim">${gearInfo(id!)}</span>` : `<span class="dim">없음</span>`
      }</div>
      ${def ? `<div class="item-desc">${def.desc} · 무게 ${def.weight}</div>` : ""}
    `;
    row.append(info);
    if (id && free && def)
      row.append(
        small("해제", () => {
          h.onRecordChoice(`${def.name} 해제`);
          h.keep((g) => g.unequip(which));
        })
      );
    gearSec.append(row);
  };
  slot("무기", p.weapon, "weapon");
  slot("갑옷", p.armor, "armor");
  body.append(gearSec);

  const bagSec = document.createElement("section");
  bagSec.className = "panel-section";
  bagSec.innerHTML = `<h3 class="panel-heading">짐</h3>`;
  const list = document.createElement("div");
  list.className = "items";
  p.bag.forEach((id, i) => {
    const d = itemDef(id);
    const diff = equipDiffHtml(p, id);
    const row = document.createElement("div");
    row.className = `item${d.kind === "quest" ? " quest-item" : ""}${d.named ? " named-item" : ""}`;
    const main = document.createElement("div");
    main.className = "item-main";
    main.innerHTML = `
      <div class="item-head">
        ${iconSvg(itemIcon(id, d), "item-icon")}
        <span class="item-name">${d.name}</span>
        ${d.kind === "weapon" || d.kind === "armor" ? `<span class="dim">${gearInfo(id)}</span>` : ""}
      </div>
      <div class="item-desc">${d.desc} · 무게 ${d.weight}${diff ? ` ${diff}` : ""}</div>
    `;
    const acts = document.createElement("div");
    acts.className = "item-actions";
    if (d.kind === "use" && d.field && field)
      acts.append(
        small("쓰기", () => {
          h.onRecordChoice(`${d.name} 사용`);
          h.keep((g) => g.use(i));
        })
      );
    if ((d.kind === "weapon" || d.kind === "armor") && free)
      acts.append(
        small("장착", () => {
          h.onRecordChoice(`${d.name} 장착`);
          h.keep((g) => g.equip(i));
        })
      );
    if (free && !(s.shop && ui.sellMenu))
      acts.append(
        small("버리기", () => {
          h.onRecordChoice(`${d.name} 버리기`);
          h.keep((g) => g.drop(i));
        })
      );
    row.append(main, acts);
    list.append(row);
  });
  if (p.bag.length === 0) list.innerHTML = `<p class="dim empty-note">짐이 비었다.</p>`;
  bagSec.append(list);
  body.append(bagSec);
}
