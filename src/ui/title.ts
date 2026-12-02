// 처음 화면(이어 하기·새로 시작)과 새로 시작 전 프롤로그 카드 화면.

import { RESUME_TEXT } from "../content/world";
import type { SaveFile } from "../core/infra/save";
import type { GameState } from "../core/state";
import { REGIONS } from "../data/regions";
import { sceneSvg } from "./art/scene";
import { prologueArtSvg, titleArtSvg } from "./art/story";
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
        <section class="story title-screen">${RESUME_TEXT.titleLines.map((l) => `<p>${l}</p>`).join("")}</section>
        <div class="frame-divider"></div>
        <section class="choices"></section>
        <div class="key-guide dim">WASD 이동 · E 선택 · Tab 메뉴 · M 지도 · Esc 메인</div>
      </div>
    </div>
  `;
  const box = root.querySelector<HTMLElement>(".choices")!;
  const addTitle = (label: string, onClick: () => void) => {
    const b = button(choiceHtml(label), onClick);
    box.append(b);
    return b;
  };
  if (pausedInGame) {
    addTitle("진행 중인 여행으로 돌아간다", h.onResumeCurrent);
  }
  if (save) {
    const s = save.state;
    const when = new Date(save.savedAt).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
    addTitle(`${RESUME_TEXT.continue} ${RESUME_TEXT.savedAt(REGIONS[s.at].town, s.player.level, when)}`, h.onContinue);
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
