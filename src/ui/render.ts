// 게임 화면 그리기: 머리줄, 장면·지도 칸, 이야기 줄과 최근 기록, 개발 패널을 그리고 옆 패널·선택지 칸은 맡긴다.
// 상태를 읽어 DOM 을 통째로 다시 그린다 (텍스트 게임이라 이 정도로 충분). 키 조작은 main-keys.ts.

import { PLACE_TEXT, OPENING_TEXT, TIME_TEXT, TRAVEL_TEXT } from "../content/text";
import { loadOf, overloaded } from "../core/player";
import { screenOpen, type GameState } from "../core/state";
import { isNight } from "../core/time";
import { OPENING_START } from "../data/opening";
import { placeById } from "../data/places";
import { REGIONS, type RegionId } from "../data/regions";
import { renderChoices } from "./choices";
import { dungeonMap } from "./dungeon-map";
import { travelBarHtml, where, allyLine, enemyHud } from "./hud";
import { iconSvg } from "./icons";
import { sceneCaption, sceneSvg } from "./art";
import { renderSidePanel } from "./side-panel";
import type { ArtView, HistoryEntry, Handlers, UiState } from "./ui-state";
import { choiceHtml, button, small, choiceTextOf, escapeHtml, pct, meter } from "./widgets";
import { mapLegendHtml, mapSvg } from "./world-map";

export function render(root: HTMLElement, s: GameState, ui: UiState, h: Handlers): void {
  const activeBeat = ui.beats[ui.beatIndex] ?? { lines: s.story, view: null };
  const vs = activeBeat.view ?? s;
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

  const lines = activeBeat.lines;
  const totalLines = lines.length;
  const curIdx = Math.min(ui.storyIndex, Math.max(0, totalLines - 1));
  const hasMoreInBeat = curIdx < totalLines - 1;
  const hasMoreBeats = ui.beatIndex < ui.beats.length - 1;
  const hasMoreLines = hasMoreInBeat || hasMoreBeats;
  const currentLine = totalLines > 0 ? lines[curIdx] : "";

  const canMapDepart = !s.travel && !screenOpen(s) && !s.dead && !overloaded(s.player) && !hasMoreLines;

  // 저체력 경고 비네팅 (체력 30% 이하)
  const lowHp = !beforeRace && !vs.dead && p.hp > 0 && p.hp / p.maxHp <= 0.3;

  const stageFxClass = [
    fx.hpDelta < 0 ? "fx-hurt" : "",
    fx.hpDelta > 0 ? "fx-heal" : "",
    fx.enemyDmg > 0 ? "fx-hit" : "",
    fx.levelUp ? "fx-levelup" : "",
    fx.wordBurst ? "fx-word" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const hpMeterFx = fx.hpDelta < 0 ? " fx-flash-hurt" : fx.hpDelta > 0 ? " fx-flash-heal" : "";
  const levelFx = fx.levelUp || fx.skillUp ? " fx-pulse-gold" : "";

  const fxOverlays = [
    fx.hpDelta < 0 ? `<div class="fx-hurt-flash"></div><span class="fx-float hurt">체력 -${Math.abs(fx.hpDelta)}</span>` : "",
    fx.hpDelta > 0 ? `<span class="fx-float heal">체력 +${fx.hpDelta}</span>` : "",
    fx.enemyDmg > 0 ? `<span class="fx-float enemy-dmg">-${fx.enemyDmg}</span>` : "",
    fx.levelUp ? `<span class="fx-banner levelup">LEVEL UP</span>` : "",
    fx.wordBurst ? `<span class="fx-banner word">옛 글자 발동</span>` : "",
  ]
    .filter(Boolean)
    .join("");

  // 최근 기록: 닫혀 있을 때는 직전 대화를 숨기고 버튼만 표시, 눌렀을 때만 시간순(아래가 최신)으로 펼친다
  const logTurnsNewestFirst: HistoryEntry[] =
    curIdx > 0 ? [{ lines: lines.slice(0, curIdx) }, ...ui.history] : ui.history;
  const logTurnsChrono = logTurnsNewestFirst.slice().reverse();

  const logHtml =
    logTurnsChrono.length > 0
      ? `
      <div class="story-context${ui.logOpen ? " open" : ""}">
        <div class="context-bar">
          <span class="dim context-tag">${ui.logOpen ? "최근 기록" : ""}</span>
          <button type="button" class="mini log-toggle">${ui.logOpen ? "최근 기록 접기" : "최근 기록"}</button>
        </div>
        ${
          ui.logOpen
            ? `<div class="story-log">${logTurnsChrono
                .map((entry, idx) => {
                  const isLast = idx === logTurnsChrono.length - 1;
                  return `<div class="log-entry${isLast ? " latest" : ""}"><span class="log-idx">${isLast ? "직전" : `#${idx + 1}`}</span><div class="log-body">${entry.lines
                    .map((l) => `<p>${l}</p>`)
                    .join("")}${
                    entry.choice
                      ? `<p class="log-choice"><span class="log-choice-mark" aria-hidden="true">▸</span>${escapeHtml(entry.choice)}</p>`
                      : ""
                  }</div></div>`;
                })
                .join("")}</div>`
            : ""
        }
      </div>
    `
      : "";

  const devEnemyInfo = vs.battle
    ? ` · 적 [${vs.battle.enemy.name} 체력 ${vs.battle.enemy.hp}/${vs.battle.enemy.maxHp} 공 ${vs.battle.enemy.atk} 방 ${vs.battle.enemy.def}]`
    : "";

  root.innerHTML = `
    <header class="stats"${beforeRace ? " hidden" : ""}>
      <div class="stat-group stat-core">
        <span class="badge level${levelFx}">레벨 ${p.level}</span>
        ${meter("체력", p.hp, p.maxHp, hpPct, "hp", hpMeterFx)}
        ${meter("기력", p.st, p.maxSt, stPct, "st")}
        ${meter("마력", p.mp, p.maxMp, mpPct, "mp")}
      </div>
      <div class="stat-group stat-meta">
        <span class="stat-chip gold">골드 ${p.gold}</span>
        <span class="stat-chip ${overloaded(p) ? "heavy" : ""}">무게 ${loadOf(p)}/${p.carry}</span>
        ${
          vs.companion?.mode === "with"
            ? `<span class="stat-chip ally">이르사 ${vs.companion.hp}/${vs.companion.maxHp}${vs.companion.down ? " (지침)" : ""}</span>`
            : ""
        }
        ${
          !vs.opening
            ? `<span class="badge time-badge ${isNight(vs) ? "night" : "day"}" title="낮밤 (6걸음마다 전환 · 여관 취침 시 아침)">${iconSvg(
                isNight(vs) ? "moon" : "sun",
                "tab-icon"
              )}<span>${isNight(vs) ? TIME_TEXT.night : TIME_TEXT.day}</span></span>`
            : ""
        }
        <span class="where">${where(vs)}</span>
      </div>
    </header>
    <div class="layout${beforeRace ? " solo" : ""}">
      <main class="main-col">
        <section class="stage ${stageFxClass}" data-fx="${fx.seq}">
          <div class="stage-bar">
            <span class="stage-caption">${showMap ? "지도 · 스카르란드" : sceneCaption(vs)}</span>
            <div class="stage-tabs">
              ${
                canMap
                  ? `<button type="button" class="stage-tab${!showMap ? " active" : ""}" data-view="scene">장면</button>
                     <button type="button" class="stage-tab${showMap ? " active" : ""}" data-view="map">지도 (M)</button>`
                  : ""
              }
              <button type="button" class="stage-tab title-btn" title="메인 화면 (Esc)">${iconSvg("home", "tab-icon")}<span>메인</span></button>
              ${localMap ? `<button type="button" class="stage-tab dungeon-map-toggle" aria-controls="dungeon-map-mobile" aria-expanded="${ui.dungeonMapOpen}">${ui.dungeonMapOpen ? "던전 지도 접기" : "던전 지도"}</button>` : ""}
            </div>
          </div>
          <div class="art${showMap ? " is-map" : ""}">
            ${showMap ? mapSvg(vs, canMapDepart) : sceneSvg(vs)}
            ${lowHp ? `<div class="low-hp-vignette" aria-hidden="true"></div>` : ""}
            ${fxOverlays ? `<div class="fx-layer" aria-hidden="true">${fxOverlays}</div>` : ""}
          </div>
          ${showMap ? mapLegendHtml(vs, canMapDepart) : ""}
          ${localMap ? `<div id="dungeon-map-mobile" class="dungeon-map-mobile"${ui.dungeonMapOpen ? "" : " hidden"}>${localMap}</div>` : ""}
          ${vs.travel && !vs.dungeon ? travelBarHtml(vs.travel) : ""}
        </section>
        ${vs.battle ? `<div class="battle-hud">${enemyHud(vs.battle, ui.devMode)}${vs.companion?.mode === "with" && !vs.opening ? allyLine(vs) : ""}</div>` : ""}
        <div class="story-wrap">
          ${logHtml}
          <section class="story${fx.storyChanged ? " fx-new" : ""}">
            <p class="story-line">${currentLine}</p>
            ${
              totalLines > 1 || hasMoreBeats
                ? `<div class="story-footer">
                    <span class="story-count dim">${curIdx + 1} / ${totalLines}</span>
                    ${hasMoreLines ? `<span class="story-next-cue">E 넘기기 ${iconSvg("next", "cue-icon")}</span>` : ""}
                  </div>`
                : ""
            }
          </section>
        </div>
        <section class="choices"></section>
        <footer class="dim seed">
          <span>W/S 이동 · E 선택·넘기기${canMap ? " · M 지도" : ""} · Esc 메인</span>
          <button type="button" class="mini dev-toggle${ui.devMode ? " active" : ""}">개발 모드: ${ui.devMode ? "켜짐" : "꺼짐"}</button>
        </footer>
        ${
          ui.devMode
            ? `<section class="dev-panel" aria-label="개발 디버그">
                <div class="dev-panel-head">
                  <span class="dev-panel-title">개발 디버그</span>
                  <span class="dim">시드 ${s.seed} · ${s.step}걸음 · 시각 ${s.clock}${devEnemyInfo}</span>
                </div>
                <div class="debug flags">표식: ${s.flags.length ? s.flags.join(" · ") : "없음"}</div>
                <div class="dev-panel-actions"></div>
              </section>`
            : ""
        }
      </main>
      <aside class="side-col"${beforeRace ? " hidden" : ""}>${localMap ? `<section class="dungeon-map-desktop" aria-label="던전 지도"><h2>던전 지도</h2>${localMap}</section>` : ""}</aside>
    </div>
  `;

  // 최근 기록을 펼쳤을 때 맨 아래(최신)부터 시작하도록 스크롤
  if (ui.logOpen) {
    const logEl = root.querySelector<HTMLElement>(".story-log");
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  root.querySelectorAll<HTMLButtonElement>(".stage-tab[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view as ArtView;
      if (ui.mapMenu && view === "scene") h.onMapMenu(false);
      h.onArtView(view);
    });
  });

  // 인터랙티브 지도 클릭 출발 & 곁길 클릭
  root.querySelectorAll<HTMLElement>("[data-depart]").forEach((node) => {
    const to = node.dataset.depart as RegionId;
    const go = () => {
      h.onRecordChoice(choiceTextOf(TRAVEL_TEXT.go(REGIONS[to].name, 0)));
      h.onDepart(to);
    };
    node.addEventListener("click", go);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
  root.querySelectorAll<HTMLElement>("[data-sidetrip]").forEach((node) => {
    const id = node.dataset.sidetrip!;
    const go = () => {
      h.onRecordChoice(choiceTextOf(PLACE_TEXT.go(placeById(id).name)));
      h.onSidetrip(id);
    };
    node.addEventListener("click", go);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });

  root.querySelector<HTMLButtonElement>(".title-btn")?.addEventListener("click", () => h.onOpenTitle());
  root.querySelector<HTMLButtonElement>(".dungeon-map-toggle")?.addEventListener("click", () => {
    h.onDungeonMap(!ui.dungeonMapOpen);
    root.querySelector<HTMLButtonElement>(".dungeon-map-toggle")?.focus();
  });
  root.querySelector<HTMLButtonElement>(".log-toggle")?.addEventListener("click", () => h.onLogOpen(!ui.logOpen));
  root.querySelector<HTMLButtonElement>(".dev-toggle")?.addEventListener("click", () => h.onToggleDevMode());

  const box = root.querySelector<HTMLElement>(".choices")!;

  if (!beforeRace) renderSidePanel(root.querySelector<HTMLElement>(".side-col")!, vs, ui, h);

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

  // 아직 읽을 문장이나 다음 장면 구간이 남아 있으면 넘기기 진행 바를 보여 준다
  if (hasMoreLines) {
    const row = document.createElement("div");
    row.className = "story-advance";
    const advanceLabel = hasMoreInBeat
      ? `넘기기 <span class="dim">(${curIdx + 1}/${totalLines})</span>`
      : `계속`;
    const nextBtn = button(choiceHtml(advanceLabel), h.onNextLine);
    row.append(nextBtn);
    if (hasMoreInBeat) {
      const skipBtn = small("모두 보기", h.onSkipLines);
      skipBtn.classList.add("skip-lines");
      row.append(skipBtn);
    }
    box.append(row);
    return;
  }

  renderChoices(box, s, p, ui, h);
}
