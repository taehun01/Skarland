// 화면 조각 도우미: 선택지 버튼과 목록, 작은 버튼, 수치 막대, 기록용 글 뽑기.

import type { Handlers } from "./ui-state";

/** 선택지 버튼 안쪽 HTML: 커서 자리(▶) + 글 + (비활성 이유) */
export function choiceHtml(label: string, reason?: string): string {
  const why = reason ? `<span class="choice-reason">${escapeHtml(reason)}</span>` : "";
  return `<span class="cursor-slot" aria-hidden="true">▶</span><span class="choice-text">${label}</span>${why}`;
}

export function button(html: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "choice";
  b.innerHTML = html;
  b.addEventListener("click", onClick);
  return b;
}

/** 짐 칸·보조 화면의 작은 버튼 */
export function small(label: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mini";
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

/** 선택지 목록에 버튼·안내 줄·묶음을 더한다. 고르면 최근 기록에 남길 글을 먼저 알린다 */
export interface ChoiceList {
  add(label: string, onClick: () => void, disabled?: boolean, reason?: string): HTMLButtonElement;
  note(html: string): void;
  /** 제목이 붙은 묶음 (마을 선택지 그룹). 묶음 안에 더하는 목록을 돌려준다 */
  group(title: string): ChoiceList;
}

export function choiceList(box: HTMLElement, h: Handlers): ChoiceList {
  return {
    add(label, onClick, disabled = false, reason?: string) {
      const chosen = choiceTextOf(label);
      const b = button(choiceHtml(label, disabled ? reason : undefined), () => {
        h.onRecordChoice(chosen);
        onClick();
      });
      b.disabled = disabled;
      box.append(b);
      return b;
    },
    note(html) {
      box.insertAdjacentHTML("beforeend", `<p class="dim choice-note">${html}</p>`);
    },
    group(title) {
      const g = document.createElement("div");
      g.className = "choice-group";
      g.innerHTML = `<div class="choice-group-title">${title}</div>`;
      const list = document.createElement("div");
      list.className = "choice-group-list";
      g.append(list);
      box.append(g);
      return choiceList(list, h);
    },
  };
}

/** 선택지 HTML 에서 긴 부가 설명(.dim, .equip-diff, .choice-reason)을 빼고 기록용 핵심 텍스트만 뽑는다 */
export function choiceTextOf(html: string): string {
  const el = document.createElement("div");
  el.innerHTML = html;
  const full = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  el.querySelectorAll(".dim, .equip-diff, .choice-reason").forEach((n) => n.remove());
  const core = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  return core || full;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function pct(cur: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
}

export function meter(label: string, cur: number, max: number, percent: number, cls: "hp" | "st" | "mp", extra = ""): string {
  return `
    <div class="meter ${cls}${extra}">
      <span class="meter-label">${label}</span>
      <div class="meter-track"><div class="meter-fill" style="width:${percent}%"></div></div>
      <span class="meter-val">${cur}/${max}</span>
    </div>
  `;
}
