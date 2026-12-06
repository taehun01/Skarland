// 게임 화면 그리기: E 레이아웃(좁은 한 열)의 상단 상태줄(아군·이르사), 고정 장면/지도·상시 던전 지도, 스크롤 지문·선택지, 보조 화면(기술·가방·기록·일지).
// 상태를 읽어 DOM 을 통째로 다시 그린다 (텍스트 게임이라 이 정도로 충분). 키 조작은 keys.ts.

import { TIME_TEXT, WEATHER_TEXT } from "../content/explore";
import { OPENING_TEXT } from "../content/world";
import { overloaded } from "../core/character/player";
import { screenOpen, type GameState } from "../core/state";
import { isDarkUi, isNight } from "../core/explore/time";
import { OPENING_START } from "../data/opening";
import { REGIONS } from "../data/regions";
import { sceneSvg } from "./art/scene";
import { renderChoices } from "./choices/choices";
import { dungeonMap } from "./art/dungeon-map";
import { where, allyLine, enemyHud } from "./hud";
import { renderSubscreen } from "./side/panel";
import type { HistoryEntry, Handlers, UiState } from "./ui-state";
import { choiceHtml, button, small, pct, meter } from "./widgets";
import { mapSvg } from "./art/world-map";

const LOW_RATIO = 0.3;

export function render(root: HTMLElement, s: GameState, ui: UiState, h: Handlers): void {
  const frames = ui.frames;
  const idx = Math.min(ui.frameIndex, Math.max(0, frames.length - 1));
  const activeFrame = frames[idx] ?? { line: s.story[0] ?? "", view: s };
  const vs = activeFrame.view;
  const cue = activeFrame.cue;
  const p = vs.player;
  /** 오프닝 첫 장면(종족을 고르기 전)에는 수치를 숨긴다 */
  const beforeRace = vs.opening?.scene === OPENING_START;
  const hpPct = pct(p.hp, p.maxHp);
  const stPct = pct(p.st, p.maxSt);
  const mpPct = pct(p.mp, p.maxMp);
  const canMap = !vs.opening;
  const showMap = canMap && (ui.mapMenu || ui.artView === "map");
  const localMap = vs.dungeon ? dungeonMap(vs.dungeon) : "";
  const fx = ui.fx;

  const segStart = Math.min(ui.segmentStart, idx);
  const hasMoreLines = idx < frames.length - 1;
  const currentLine = activeFrame.line;
  const showBattleHud = Boolean(vs.battle && cue?.enemy !== "hidden");

  const heavy = !beforeRace && overloaded(p);
  const aliveStats = !beforeRace && !vs.dead;
  const lowHp = aliveStats && p.maxHp > 0 && p.hp > 0 && p.hp / p.maxHp <= LOW_RATIO;
  const lowSt = aliveStats && p.maxSt > 0 && p.st / p.maxSt <= LOW_RATIO;
  const lowMp = aliveStats && p.maxMp > 0 && p.mp / p.maxMp <= LOW_RATIO;
  const withIrsa = !beforeRace && !vs.opening && vs.companion?.mode === "with";
  const irsaInBattle = withIrsa && Boolean(vs.battle);
  const irsaDownOutside = withIrsa && !vs.battle && Boolean(vs.companion?.down);
  const hasBadge = !beforeRace && (ui.badges.powers || ui.badges.journal);

  const canMapAction = !screenOpen(s) && !s.dead && !hasMoreLines;
  const canMapDepart = !s.travel && canMapAction;
  const canMapTurnBack = Boolean(s.travel) && canMapAction;

  const stageFxClass = [
    fx.hpDelta < 0 ? "fx-hurt" : "",
    fx.hpDelta > 0 ? "fx-heal" : "",
    fx.enemyDmg > 0 ? "fx-hit" : "",
    fx.levelUp ? "fx-levelup" : "",
    fx.wordBurst ? "fx-word" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const hpMeterFx = `${fx.hpDelta < 0 ? " fx-flash-hurt" : fx.hpDelta > 0 ? " fx-flash-heal" : ""}${lowHp ? " low" : ""}`;
  const stMeterFx = lowSt ? " low" : "";
  const mpMeterFx = lowMp ? " low" : "";
  const levelFx = fx.levelUp || fx.skillUp ? " fx-pulse" : "";

  const fxOverlays = [
    fx.hpDelta < 0 ? `<div class="fx-hurt-flash"></div><span class="fx-float hurt">체력 -${Math.abs(fx.hpDelta)}</span>` : "",
    fx.hpDelta > 0 ? `<span class="fx-float heal">체력 +${fx.hpDelta}</span>` : "",
    fx.enemyDmg > 0 ? `<span class="fx-float enemy-dmg">-${fx.enemyDmg}</span>` : "",
    fx.levelUp ? `<span class="fx-banner levelup">[ LEVEL UP ]</span>` : "",
    fx.wordBurst ? `<span class="fx-banner word">[ 옛 글자 발동 ]</span>` : "",
  ]
    .filter(Boolean)
    .join("");

  // 기록 목록: 시간순(아래가 최신) — 아직 넘기지 않은 미래 프레임은 절대 포함하지 않는다
  const readInSeg = frames
    .slice(segStart, idx)
    .map((f) => f.line)
    .filter(Boolean);
  const logTurnsNewestFirst: HistoryEntry[] = readInSeg.length > 0 ? [{ lines: readInSeg }, ...ui.history] : ui.history;
  const logTurnsChrono = logTurnsNewestFirst.slice().reverse();

  const devTravelInfo = vs.travel
    ? ` · 길 ${REGIONS[vs.travel.from].town}→${REGIONS[vs.travel.to].town} ${vs.travel.walked}/${vs.travel.total}`
    : "";
  const devEnemyInfo =
    showBattleHud && vs.battle
      ? ` · 적 [${vs.battle.enemy.name} 체력 ${vs.battle.enemy.hp}/${vs.battle.enemy.maxHp} 공 ${vs.battle.enemy.atk} 방 ${vs.battle.enemy.def}]`
      : "";

  const hudFlags = [
    lowHp ? `<span class="hud-flag flag-lowhp">! 저체력</span>` : "",
    heavy ? `<span class="hud-flag flag-heavy">! 과적</span>` : "",
    irsaDownOutside ? `<span class="hud-flag flag-ally">◇ 이르사 지침</span>` : "",
  ]
    .filter(Boolean)
    .join("");

  const timeHtml = !vs.opening
    ? `<span class="hud-time" title="낮밤 (6걸음마다 전환 · 여관 취침 시 아침)">${isNight(vs) ? `☾ ${TIME_TEXT.night}` : `☀ ${TIME_TEXT.day}`}</span>`
    : "";

  const levelHtml = !beforeRace ? `<span class="hud-level${levelFx}">레벨 ${p.level}</span>` : "";

  const bagBtnHtml = `<button type="button" class="hud-btn bag-btn${ui.overlay !== null ? " active" : ""}" aria-expanded="${
    ui.overlay !== null
  }" title="메뉴·보조 화면 (Tab)">${beforeRace ? "기록" : "메뉴"}${hasBadge ? `<span class="dot-badge" aria-label="새 변화"></span>` : ""}</button>`;

  const mapBtnHtml = canMap
    ? `<button type="button" class="hud-btn map-btn${showMap && ui.overlay === null ? " active" : ""}" title="세계 지도 (M)">지도</button>`
    : "";

  const hudHeaderHtml = `
    <header class="hud">
      <div class="hud-row hud-top">
        <span class="hud-loc">◆ ${where(vs)}</span>
        <div class="hud-right">
          ${timeHtml}
          ${levelHtml}
          <div class="hud-nav-btns">${bagBtnHtml}${mapBtnHtml}</div>
        </div>
      </div>
      ${
        !beforeRace
          ? `<div class="hud-row hud-stats">
              <div class="hud-meters">
                ${meter("체력", p.hp, p.maxHp, hpPct, "hp", hpMeterFx)}
                ${meter("기력", p.st, p.maxSt, stPct, "st", stMeterFx)}
                ${meter("마력", p.mp, p.maxMp, mpPct, "mp", mpMeterFx)}
              </div>
              ${hudFlags ? `<div class="hud-flags">${hudFlags}</div>` : ""}
            </div>`
          : ""
      }
      ${irsaInBattle ? `<div class="hud-row hud-ally">${allyLine(vs)}</div>` : ""}
    </header>
  `;

  const bindHudButtons = () => {
    root.querySelector<HTMLButtonElement>(".bag-btn")?.addEventListener("click", () => {
      h.onOverlay(ui.overlay !== null ? null : beforeRace ? "log" : "gear");
    });
    root.querySelector<HTMLButtonElement>(".map-btn")?.addEventListener("click", () => {
      if (ui.overlay !== null) {
        h.onArtView("map");
        return;
      }
      if (showMap) {
        if (ui.mapMenu) h.onMapMenu(false);
        h.onArtView("scene");
      } else {
        if (canMapDepart) {
          h.onMapMenu(true);
        } else {
          h.onArtView("map");
        }
      }
    });
  };

  if (ui.overlay !== null) {
    root.innerHTML = `
      <div class="frame">
        ${hudHeaderHtml}
        <section class="subscreen" aria-label="보조 화면"></section>
      </div>
    `;
    bindHudButtons();
    const subEl = root.querySelector<HTMLElement>(".subscreen")!;
    renderSubscreen(subEl, vs, ui, h, beforeRace, logTurnsChrono, !hasMoreLines);
    if (ui.overlay === "log") {
      const scrollEl = subEl.querySelector<HTMLElement>(".subscreen-body");
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
    }
    return;
  }

  root.innerHTML = `
    <div class="frame">
      ${hudHeaderHtml}
      <section class="stage ${stageFxClass}" data-fx="${fx.seq}">
        <div class="art${showMap ? " is-map" : ""}"${showMap && !isDarkUi(vs) ? ` data-map-day="1"` : ""}>
          ${showMap ? mapSvg(vs, canMapDepart, canMapTurnBack) : sceneSvg(vs, cue)}
          ${fxOverlays ? `<div class="fx-layer" aria-hidden="true">${fxOverlays}</div>` : ""}
        </div>
        ${localMap && !showMap ? `<div class="dungeon-map-panel">${localMap}</div>` : ""}
      </section>
      <div class="scroll-pane">
        ${showBattleHud && vs.battle ? `<div class="battle-hud">${enemyHud(vs.battle, ui.devMode)}</div>` : ""}
        <section class="story${fx.storyChanged ? " fx-new" : ""}">
          <p class="story-line">${currentLine}</p>
        </section>
        <div class="frame-divider"></div>
        <section class="choices"></section>
        ${
          ui.devMode
            ? `<section class="dev-panel" aria-label="개발 디버그">
                <div class="dev-panel-head">
                  <span class="dev-panel-title">[개발]</span>
                  <span class="dim">시드 ${vs.seed} · ${vs.step}걸음 · 시각 ${vs.clock} · 날씨 ${WEATHER_TEXT.label[vs.weather]}${devTravelInfo}${devEnemyInfo}</span>
                </div>
                <div class="debug flags">표식: ${vs.flags.length ? vs.flags.join(" · ") : "없음"}</div>
                <div class="dev-panel-actions"></div>
              </section>`
            : ""
        }
      </div>
    </div>
  `;

  bindHudButtons();

  const box = root.querySelector<HTMLElement>(".choices")!;

  // 개발용 단축 버튼은 개발 모드 하단 패널 한 곳에 모아 둔다
  if (ui.devMode) {
    const devActs = root.querySelector<HTMLElement>(".dev-panel-actions");
    if (devActs && s.opening && !s.dead) {
      const skip = small(OPENING_TEXT.skip, h.onSkipOpening);
      skip.classList.add("dev");
      const withIrsa = small("이르사 동행 (개발)", h.onSkipWithIrsa);
      withIrsa.classList.add("dev");
      devActs.append(skip, withIrsa);
    }
  }

  // 아직 읽을 문장이나 다음 장면 구간이 남아 있으면 '다음'을 키보드 선택지로 보여 준다
  if (hasMoreLines) {
    box.append(button(choiceHtml("다음"), h.onNextLine));
    return;
  }

  renderChoices(box, s, p, ui, h);
}
