// 물건 한 줄 글: 장비 수치, 지금 장비와의 공격·방어 차이, 상점·싸움 목록의 물건 이름 줄.

import { itemDef } from "../data/items";
import type { ItemId } from "../shared/ids";
import type { Player } from "../shared/state";

/** 현재 장착 장비 대비 공격·방어 증감 표시 (무게 제외) */
export function equipDiffHtml(p: Player, id: ItemId): string {
  const d = itemDef(id);
  if (d.kind !== "weapon" && d.kind !== "armor") return "";
  const curId = d.kind === "weapon" ? p.weapon : p.armor;
  const cur = curId ? itemDef(curId) : null;

  if (d.kind === "weapon") {
    const dAtk = (d.atk ?? 0) - (cur?.atk ?? 0);
    if (dAtk === 0) return "";
    return `<span class="equip-diff">[<span class="${dAtk > 0 ? "diff-up" : "diff-down"}">공격 ${dAtk > 0 ? `+${dAtk}` : dAtk}</span>]</span>`;
  }

  const dDef = (d.def ?? 0) - (cur?.def ?? 0);
  if (dDef === 0) return "";
  return `<span class="equip-diff">[<span class="${dDef > 0 ? "diff-up" : "diff-down"}">방어 ${dDef > 0 ? `+${dDef}` : dDef}</span>]</span>`;
}

/** 장비의 짧은 수치 설명 */
export function gearInfo(id: ItemId): string {
  const d = itemDef(id);
  if (d.kind === "weapon") return `(공격 ${d.atk} · ${d.hand === "one" ? "한손" : "양손"})`;
  if (d.kind === "armor") return `(방어 ${d.def}${d.heavy ? " · 무거움" : ""})`;
  return "";
}

/** 상점·아이템 목록 한 줄: 이름, 설명(장비면 수치), 무게 (+ 비교 증감) */
export function itemLabel(id: ItemId, p?: Player, showDiff = false): string {
  const d = itemDef(id);
  const info = d.kind === "weapon" || d.kind === "armor" ? gearInfo(id) : d.desc;
  const diff = showDiff && p ? equipDiffHtml(p, id) : "";
  return `${d.name} <span class="dim">${info} · 무게 ${d.weight}</span>${diff ? ` ${diff}` : ""}`;
}
