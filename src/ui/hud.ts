// 머리줄·장면 칸의 작은 표시: 지금 위치, 길 진행 막대, 싸움 중 적 상태와 이르사 줄.

import { enemyStatus, TRAVEL_TEXT } from "../content/text";
import type { Battle } from "../core/battle";
import type { GameState } from "../core/state";
import type { Travel } from "../core/travel";
import { IRSA_TEXT } from "../data/irsa/lines";
import { sagaScene } from "../data/main";
import { openingScene } from "../data/opening";
import { placeById } from "../data/places";
import { REGIONS } from "../data/regions";
import { iconSvg } from "./icons";

/** 길 위 여정 진행 바 */
export function travelBarHtml(t: Travel): string {
  const from = REGIONS[t.from].town;
  const to = REGIONS[t.to].town;
  const dots: string[] = [];
  for (let i = 0; i <= t.total; i++) {
    const cls = i < t.walked ? "done" : i === t.walked ? "now" : "";
    dots.push(`<span class="step-dot ${cls}"></span>`);
  }
  return `
    <div class="travel-bar" aria-label="${from}에서 ${to}까지 ${t.walked}/${t.total}걸음">
      <span class="travel-end dim">${from}</span>
      <div class="travel-track">${dots.join("")}</div>
      <span class="travel-end">${to}</span>
      <span class="travel-num dim">${t.walked}/${t.total}</span>
    </div>
  `;
}

/** 머리줄의 지금 위치 */
export function where(s: GameState): string {
  if (s.opening) return openingScene(s.opening.scene).place;
  if (s.saga) {
    const place = sagaScene(s.saga.scene).place;
    if (place) return `<span class="dungeon">${place}</span>`;
  }
  if (s.dungeon) return `<span class="dungeon">${s.dungeon.place ? placeById(s.dungeon.place).name : REGIONS[s.dungeon.region].dungeon.name}</span>`;
  if (s.travel) return TRAVEL_TEXT.left(REGIONS[s.travel.to].town, s.travel.total - s.travel.walked);
  return REGIONS[s.at].town;
}

/** 전투 화면의 이르사 줄: 체력과 약 주머니 */
export function allyLine(s: GameState): string {
  const c = s.companion!;
  return `<p class="ally">${IRSA_TEXT.battleLine(c.hp, c.maxHp, c.pouch, c.down)}</p>`;
}

/** 전투 HUD: 적 이름·상태 묘사·상태이상 배지 */
export function enemyHud(b: Battle, devMode: boolean): string {
  const e = b.enemy;
  const ratio = e.hp / e.maxHp;
  const status = enemyStatus(e.id, ratio);

  const tags: string[] = [];
  if (b.chief) tags.push(`<span class="status-tag chief">★ 우두머리</span>`);
  if (b.elite) tags.push(`<span class="status-tag chief">◆ 정예</span>`);
  if (b.frozen && b.frozen > 0) tags.push(`<span class="status-tag frost">${iconSvg("frost", "tab-icon")} 빙결 ${b.frozen}턴</span>`);
  if (b.bound && b.bound > 0) tags.push(`<span class="status-tag burn">${iconSvg("fire", "tab-icon")} 불타는 족쇄 ${b.bound}턴</span>`);
  if (b.still && b.still > 0) tags.push(`<span class="status-tag still">${iconSvg("word", "tab-icon")} 멎은 숨 ${b.still}회</span>`);

  const debug = devMode
    ? ` <span class="dim debug">[체력 ${e.hp}/${e.maxHp} 공 ${e.atk} 방 ${e.def}]</span>`
    : "";

  return `
    <div class="enemy-hud-row">
      <div class="enemy-title">
        <span class="enemy">${e.name}</span>
        <span class="dim">— ${status}</span>${debug}
      </div>
      ${tags.length ? `<div class="status-tags">${tags.join("")}</div>` : ""}
    </div>
  `;
}
