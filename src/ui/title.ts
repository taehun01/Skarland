// 처음 화면(이어 하기·새로 시작)과 새로 시작 전 프롤로그 카드 화면.

import { RESUME_TEXT } from "../content/text";
import type { SaveFile } from "../core/save";
import type { GameState } from "../core/state";
import { REGIONS } from "../data/regions";
import type { IconId } from "./icons";
import { sceneSvg } from "./art";
import { prologueArtSvg, titleArtSvg } from "./art-story";
import type { Handlers } from "./ui-state";
import { button, choiceHtml } from "./widgets";

/** 처음 화면: 진행 중인 판 돌아가기 / 저장 이어 하기 / 새로 시작 */
export function renderTitle(
  root: HTMLElement,
  save: SaveFile | null,
  pausedInGame: boolean,
  currentState: GameState | null,
  h: Handlers
): void {
  const art = pausedInGame && currentState ? sceneSvg(currentState) : titleArtSvg();
  root.innerHTML = `
    <div class="title-wrap">
      <div class="stage title-stage">
        <div class="art">${art}</div>
      </div>
      <section class="story title-screen">${RESUME_TEXT.titleLines.map((l) => `<p>${l}</p>`).join("")}</section>
      <section class="choices"></section>
      <div class="key-guide dim">W/S 이동 · E 선택${pausedInGame ? " · Esc 돌아가기" : ""}</div>
    </div>
  `;
  const box = root.querySelector<HTMLElement>(".choices")!;
  const addTitle = (label: string, icon: IconId, onClick: () => void) => {
    box.append(button(choiceHtml(label, icon), onClick));
  };
  if (pausedInGame) {
    addTitle("진행 중인 여행으로 돌아간다", "back", h.onResumeCurrent);
  }
  if (save) {
    const s = save.state;
    const when = new Date(save.savedAt).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
    addTitle(`${RESUME_TEXT.continue} ${RESUME_TEXT.savedAt(REGIONS[s.at].town, s.player.level, when)}`, "camp", h.onContinue);
  }
  addTitle(RESUME_TEXT.newGame, "road", h.onStartPrologue);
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
    <div class="title-wrap prologue-wrap">
      <div class="stage title-stage">
        <div class="stage-bar">
          <span class="stage-caption">${card.caption}</span>
          <div class="prologue-progress" aria-label="${idx + 1} / ${cards.length}">
            ${dots}
            <span class="dim">${idx + 1} / ${cards.length}</span>
          </div>
        </div>
        <div class="art">${prologueArtSvg(idx)}</div>
      </div>
      <section class="story prologue-screen fx-new">
        ${card.lines.map((l) => `<p>${l}</p>`).join("")}
      </section>
      <section class="choices"></section>
      <div class="key-guide dim">E 다음</div>
    </div>
  `;
  const box = root.querySelector<HTMLElement>(".choices")!;
  const addBtn = (label: string, onClick: () => void, icon?: IconId) => {
    box.append(button(choiceHtml(label, icon), onClick));
  };
  if (isLast) {
    addBtn(RESUME_TEXT.prologueBegin, h.onRestart, "road");
  } else {
    addBtn(`${RESUME_TEXT.prologueNext} <span class="dim">(${idx + 1}/${cards.length})</span>`, h.onPrologueNext);
  }
}
