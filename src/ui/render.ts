// 화면 그리기. 상태를 읽어 DOM 을 통째로 다시 그린다 (텍스트 게임이라 이 정도로 충분).
// 키보드 조작: W/S(↑/↓)로 선택지를 고르고 E(또는 Enter/Space)로 선택, Esc 로 메인 화면 이동 (main.ts).

import {
  BAG_TEXT,
  BROTHER_TEXT,
  CAMP_TEXT,
  PLACE_TEXT,
  enemyStatus,
  OPENING_TEXT,
  QUEST_TEXT,
  RESUME_TEXT,
  RUNE_TEXT,
  SHOP_TEXT,
  SKILL_NAMES,
  SKILL_TEXT,
  SCENE_TEXT,
  SNEAK_TEXT,
  TIME_TEXT,
  TOWN_TEXT,
  TRAVEL_TEXT,
  MAIN_TEXT,
  WORD_TEXT,
} from "../content/text";
import { CHAPTER_LINES, SAGA_ENTRIES, sagaScene } from "../data/main";
import { LETTERS, WEAVES } from "../data/letters";
import { knownLetters, wovenOf } from "../core/letters";
import { meets } from "../core/flags";
import { eventById, townEvents } from "../data/events";
import { knownPlaces, placeById, placeDone } from "../data/places";
import { canUse, factionLine, hallEvents, nextRankNeed, RANK_ARMORY, RANK_FREE_REST } from "../core/brotherhood";
import { itemDef, type ItemId } from "../data/items";
import { OPENING_START, openingScene } from "../data/opening";
import { RACES } from "../data/races";
import { REGIONS } from "../data/regions";
import { RUNE_IDS, RUNES } from "../data/runes";
import { AMBUSH_COST, FIGHT_ST_GAIN, FLEE_COST, POWER_COST } from "../core/battle";
import { sceneCtx, sceneOdds, trickOf } from "../core/scene";
import { isNight } from "../core/time";
import { activeClues } from "../core/clues";
import { canChoose, shownOptions } from "../core/events";
import { hasTalk } from "../core/talk";
import { needsRest, townAction } from "../core/companion";
import { IRSA_TEXT } from "../data/irsa/lines";
import { innPrice } from "../core/game";
import { buyPrice, sellPrice, shopPrice } from "../core/items";
import { neighbors } from "../core/map";
import { MAX_QUESTS, questProgress, questTitle } from "../core/quests";
import { attackOf, defenseOf, loadOf, overloaded } from "../core/player";
import { LEVEL_GAIN, pendingLevels, sellRate, SKILL_IDS, sneakChance, type LevelStat } from "../core/skills";
import type { Battle, BattleAction, GameState, Player, RegionId, RuneId, Travel } from "../core/types";
import type { SaveFile } from "../core/save";
import type { FxEvent } from "./fx";
import { iconSvg, itemIcon, runeIcon, type IconId } from "./icons";
import { mapLegendHtml, mapSvg } from "./map";
import { prologueArtSvg, sceneCaption, sceneSvg, titleArtSvg } from "./scenes";

export type SideTab = "gear" | "powers" | "journal";
export type ArtView = "scene" | "map";

export interface HistoryEntry {
  lines: string[];
  /** 이 장면에서 내가 고른 선택지 (아직 고르기 전이면 없음) */
  choice?: string;
}

export interface StoryBeat {
  lines: string[];
  /** 장면 전환 전 구간이면 그 시점의 화면 스냅샷, 마지막 구간이면 null (현재 상태 사용) */
  view: GameState | null;
}

export interface Handlers {
  /** 최근 기록에 남길 직전 선택지 기록 */
  onRecordChoice(label: string): void;
  /** 개발 모드 토글 */
  onToggleDevMode(): void;
  /** 메인 화면으로 나가기 */
  onOpenTitle(): void;
  /** 메인 화면에서 진행 중인 판으로 돌아가기 */
  onResumeCurrent(): void;
  /** 새로 시작하기 전 짧은 세계 도입(프롤로그)으로 들어간다 */
  onStartPrologue(): void;
  /** 프롤로그 다음 장으로 넘긴다 */
  onPrologueNext(): void;
  /** 프롤로그에서 메인 화면으로 돌아간다 */
  onPrologueBack(): void;
  /** 한 문장씩 넘기기 */
  onNextLine(): void;
  /** 현재 장면의 남은 문장 모두 넘기기 */
  onSkipLines(): void;
  /** 마지막 저장에서 이어 한다 (처음 화면, 죽은 뒤) */
  onContinue(): void;
  onOpeningChoose(index: number): void;
  /** 메인 이야기 고정 장면에서 고른다 (03 G8) */
  onSagaChoose(index: number): void;
  /** 마을에서 메인 이야기 장면을 찾아간다 */
  onBeginSaga(entryId: string): void;
  /** 전투 중 옛 글자 목록 열기/닫기 (03 G9) */
  onWordMenu(open: boolean): void;
  /** 개발용 바로 시작 */
  onSkipOpening(): void;
  /** 개발용 이르사 동행 상태로 바로 시작 */
  onSkipWithIrsa(): void;
  onLevelUp(stat: LevelStat): void;
  onInn(): void;
  /** 마을 사람들과 말을 섞는다 (03 G2) */
  onTalk(): void;
  /** 마을 장면을 찾아간다 (03 G3) */
  onVisit(eventId: string): void;
  /** 이르사를 두고 가거나 데려가거나 찾아간다 (03 G7) */
  onCompanion(): void;
  /** 알려진 숨은 장소로 곁길을 간다 (03 G5) */
  onSidetrip(placeId: string): void;
  /** 형제단 회관 (03 G6) */
  onOpenHall(): void;
  onLeaveHall(): void;
  onHallRest(): void;
  onHallArmory(): void;
  onOpenShop(): void;
  onOpenRunes(): void;
  onLearnRune(id: RuneId): void;
  onLeaveRunes(): void;
  onDepart(to: RegionId): void;
  /** 마을에서 지도(목적지 목록) 열기/닫기 (화면 상태라 게임 로직엔 없다) */
  onMapMenu(open: boolean): void;
  /** 마을 게시판 열기/닫기 */
  onBoardMenu(open: boolean): void;
  onTakeQuest(index: number): void;
  onAbandonQuest(id: number): void;
  /** 오른쪽 패널 탭 전환 */
  onSideTab(tab: SideTab): void;
  /** 상단 도트 영역 장면/지도 전환 */
  onArtView(view: ArtView): void;
  /** 최근 이야기 기록 펼치기/접기 */
  onLogOpen(open: boolean): void;
  onChoose(index: number): void;
  onTurnBack(): void;
  onAct(action: BattleAction, itemIndex?: number): void;
  /** 전투 중 아이템 목록 열기/닫기 (화면 상태라 게임 로직엔 없다) */
  onItemMenu(open: boolean): void;
  /** 전투 중 룬 목록 열기/닫기 */
  onRuneMenu(open: boolean): void;
  onUse(index: number): void;
  onCast(index: number): void;
  onEquip(index: number): void;
  onUnequip(slot: "weapon" | "armor"): void;
  onDrop(index: number): void;
  onBuy(index: number): void;
  onSell(index: number): void;
  /** 상점에서 팔기 목록 열기/닫기 */
  onSellMenu(open: boolean): void;
  onLeaveShop(): void;
  onRest(): void;
  onAnswer(index: number): void;
  onEnterRoom(index: number): void;
  onLeaveDungeon(): void;
  onRestart(): void;
}

/** 게임 상태가 아닌 화면만의 상태 */
export interface UiState {
  itemMenu: boolean;
  runeMenu: boolean;
  wordMenu: boolean;
  mapMenu: boolean;
  sellMenu: boolean;
  boardMenu: boolean;
  sideTab: SideTab;
  artView: ArtView;
  logOpen: boolean;
  /** 현재 턴을 장면 전환 단위로 나눈 구간들 */
  beats: StoryBeat[];
  /** 현재 보고 있는 구간 인덱스 */
  beatIndex: number;
  /** 현재 구간의 lines 에서 보여 주는 문장 위치 (한 문장씩 넘기기) */
  storyIndex: number;
  /** W/S 키로 가리키고 있는 현재 선택지 인덱스 */
  cursor: number;
  /** 직전 턴들의 이야기 기록 (최신이 0번) */
  history: HistoryEntry[];
  /** 우측 탭 새 변화 알림 점 */
  badges: { powers: boolean; journal: boolean };
  /** 직전 상태와 비교한 짧은 비차단 연출 이벤트 */
  fx: FxEvent;
  /** 개발 디버그 모드 표시 여부 */
  devMode: boolean;
  /** 처음 화면 */
  title: boolean;
  /** 새로 시작 전 세계 도입 카드 인덱스 (null 이면 아님) */
  prologueStep: number | null;
  /** 플레이 도중 메인 화면으로 나왔는지 */
  pausedInGame: boolean;
  /** 저장이 있나 (죽은 뒤 이어 하기 버튼) */
  hasSave: boolean;
}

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
    box.append(
      button(
        `<span class="cursor-slot">${iconSvg("cursor", "cursor-icon")}</span>${iconSvg(icon, "choice-icon")}<span class="choice-text">${label}</span>`,
        onClick
      )
    );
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
    box.append(
      button(
        `<span class="cursor-slot">${iconSvg("cursor", "cursor-icon")}</span>${icon ? iconSvg(icon, "choice-icon") : ""}<span class="choice-text">${label}</span>`,
        onClick
      )
    );
  };
  if (isLast) {
    addBtn(RESUME_TEXT.prologueBegin, h.onRestart, "road");
  } else {
    addBtn(`${RESUME_TEXT.prologueNext} <span class="dim">(${idx + 1}/${cards.length})</span>`, h.onPrologueNext);
  }
}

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
  const fx = ui.fx;

  const lines = activeBeat.lines;
  const totalLines = lines.length;
  const curIdx = Math.min(ui.storyIndex, Math.max(0, totalLines - 1));
  const hasMoreInBeat = curIdx < totalLines - 1;
  const hasMoreBeats = ui.beatIndex < ui.beats.length - 1;
  const hasMoreLines = hasMoreInBeat || hasMoreBeats;
  const currentLine = totalLines > 0 ? lines[curIdx] : "";

  const canMapDepart =
    !s.travel &&
    !s.battle &&
    !s.event &&
    !s.dungeon &&
    !s.shop &&
    !s.camp &&
    !s.runeShop &&
    !s.hall &&
    !s.opening &&
    !s.saga &&
    !s.dead &&
    !overloaded(s.player) &&
    !hasMoreLines;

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
            </div>
          </div>
          <div class="art${showMap ? " is-map" : ""}">
            ${showMap ? mapSvg(vs, canMapDepart) : sceneSvg(vs)}
            ${lowHp ? `<div class="low-hp-vignette" aria-hidden="true"></div>` : ""}
            ${fxOverlays ? `<div class="fx-layer" aria-hidden="true">${fxOverlays}</div>` : ""}
          </div>
          ${showMap ? mapLegendHtml(vs, canMapDepart) : ""}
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
      <aside class="side-col"${beforeRace ? " hidden" : ""}></aside>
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
  root.querySelector<HTMLButtonElement>(".log-toggle")?.addEventListener("click", () => h.onLogOpen(!ui.logOpen));
  root.querySelector<HTMLButtonElement>(".dev-toggle")?.addEventListener("click", () => h.onToggleDevMode());

  const box = root.querySelector<HTMLElement>(".choices")!;
  const addTo = (container: HTMLElement, label: string, onClick: () => void, disabled = false, icon: IconId = "event") => {
    const chosen = choiceTextOf(label);
    const b = button(
      `<span class="cursor-slot">${iconSvg("cursor", "cursor-icon")}</span>${iconSvg(icon, "choice-icon")}<span class="choice-text">${label}</span>`,
      () => {
        h.onRecordChoice(chosen);
        onClick();
      }
    );
    b.disabled = disabled;
    container.append(b);
  };
  const add = (label: string, onClick: () => void, disabled = false, icon: IconId = "event") =>
    addTo(box, label, onClick, disabled, icon);
  const note = (html: string) => box.insertAdjacentHTML("beforeend", `<p class="dim choice-note">${html}</p>`);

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
    const nextBtn = button(
      `<span class="cursor-slot">${iconSvg("cursor", "cursor-icon")}</span><span class="choice-text">${advanceLabel}</span>`,
      h.onNextLine
    );
    row.append(nextBtn);
    if (hasMoreInBeat) {
      const skipBtn = small("모두 보기", h.onSkipLines);
      skipBtn.classList.add("skip-lines");
      row.append(skipBtn);
    }
    box.append(row);
    return;
  }

  // 오프닝 (F7)
  if (s.opening && !s.dead) {
    const sc = openingScene(s.opening.scene);
    if (sc.tip && (!s.battle || s.battle.opening || !sc.battle?.sneak)) note(sc.tip);
    if (!s.battle) {
      sc.options.forEach((o, i) => {
        const desc = o.race ? ` <span class="dim">${RACES[o.race].desc}</span>` : "";
        const ic: IconId = o.race ? "ally" : o.castHeal ? "heal" : o.lootKit ? "weapon" : "road";
        add(o.label + desc, () => h.onOpeningChoose(i), false, ic);
      });
      return;
    }
  }

  if (s.dead) {
    note(RESUME_TEXT.deathAsk);
    if (ui.hasSave) add(RESUME_TEXT.continue, h.onContinue, false, "camp");
    add(RESUME_TEXT.newGame, h.onStartPrologue, false, "skull");
    return;
  }

  // 레벨업
  if (pendingLevels(p) > 0 && !s.battle && !s.event) {
    note(`${SKILL_TEXT.levelTitle(p.level + 1)} ${SKILL_TEXT.levelAsk}`);
    add(SKILL_TEXT.hp(LEVEL_GAIN.hp), () => h.onLevelUp("hp"), false, "heart");
    add(SKILL_TEXT.st(LEVEL_GAIN.st, LEVEL_GAIN.carry), () => h.onLevelUp("st"), false, "stamina");
    add(SKILL_TEXT.mp(LEVEL_GAIN.mp), () => h.onLevelUp("mp"), false, "magicka");
    return;
  }

  // 메인 이야기 고정 장면 (03 G8)
  if (s.saga) {
    const sc = sagaScene(s.saga.scene);
    sc.options.forEach((o, i) => {
      if (meets(o.when, s.flags)) add(o.label, () => h.onSagaChoose(i), false, "quest");
    });
    return;
  }

  // 일반 싸움 장면 (05 S1). 룬·아이템 메뉴는 아래 턴제와 같이 쓴다
  if (s.battle?.scene && !ui.itemMenu && !ui.runeMenu) {
    const b = s.battle;
    const e = b.enemy;
    // 확률은 개발 모드에서만 보인다
    const ctx = sceneCtx(s);
    const odds = ui.devMode ? sceneOdds(b, p, isNight(s), ctx) : {};
    const tag = (a: BattleAction) => {
      const o = odds[a];
      if (!o) return "";
      const pct = (x: number) => Math.round(x * 100);
      return ` <span class="dim debug">[깔끔 ${pct(o.clean)} · 다침 ${pct(o.hurt)} · 밀림 ${pct(o.pushed)}]</span>`;
    };
    if (b.scene === 2) {
      add(SCENE_TEXT.pressLabel + tag("press"), () => h.onAct("press"), false, "sword");
      add(SCENE_TEXT.fleeLabel(FLEE_COST) + tag("flee"), () => h.onAct("flee"), false, "flee");
    } else if (b.opening) {
      note(SNEAK_TEXT.notice(e.name));
      add(SCENE_TEXT.sneakLabel + tag("sneak"), () => h.onAct("sneak"), false, "sneak");
      add(SCENE_TEXT.ambushLabel(AMBUSH_COST) + tag("ambush"), () => h.onAct("ambush"), p.st < AMBUSH_COST, "ambush");
      add(SCENE_TEXT.fightLabel(FIGHT_ST_GAIN) + tag("fight"), () => h.onAct("fight"), false, "sword");
    } else {
      note(SCENE_TEXT.faced(e.name));
      add(SCENE_TEXT.fightLabel(FIGHT_ST_GAIN) + tag("fight"), () => h.onAct("fight"), false, "sword");
      add(SCENE_TEXT.fleeLabel(FLEE_COST) + tag("flee"), () => h.onAct("flee"), false, "flee");
    }
    // 적마다 다른 넷째 줄 (05 S2)
    const trick = trickOf(b, p, ctx);
    if (trick) {
      const t = trick.trick;
      const pay = t.pay ? SCENE_TEXT.pay({ ...t.pay, item: t.pay.item && itemDef(t.pay.item).name }) : "";
      add(`${t.label}${pay ? ` ${pay}` : ""}${tag("trick")}`, () => h.onAct("trick"), !trick.usable, t.kind === "cond" ? "quest" : t.kind === "cost" ? "gold" : "power");
    }
    add(SCENE_TEXT.runeLabel, () => h.onRuneMenu(true), !p.runes.some((id) => p.mp >= RUNES[id].cost), "rune");
    add(SCENE_TEXT.itemLabel, () => h.onItemMenu(true), !p.bag.some((id) => itemDef(id).kind === "use" && itemDef(id).battle), "potion");
    return;
  }

  // 우두머리가 아직 나를 못 봤다 (턴제). 확률은 개발 모드에서만 보인다
  if (s.battle?.opening) {
    const e = s.battle.enemy;
    const pctVal = Math.round(sneakChance(p, isNight(s)) * 100);
    const pct = ui.devMode ? ` <span class="dim debug">[${pctVal}%]</span>` : "";
    note(s.battle.chief ? SNEAK_TEXT.chiefNotice(e.name) : SNEAK_TEXT.notice(e.name));
    if (!s.battle.chief) add(SNEAK_TEXT.sneakLabel + pct, () => h.onAct("sneak"), false, "sneak");
    add(SNEAK_TEXT.ambushLabel(AMBUSH_COST) + pct, () => h.onAct("ambush"), p.st < AMBUSH_COST, "ambush");
    add(SNEAK_TEXT.fightLabel(FIGHT_ST_GAIN), () => h.onAct("fight"), false, "sword");
    return;
  }

  if (s.battle) {
    if (ui.itemMenu) {
      p.bag.forEach((id, i) => {
        const d = itemDef(id);
        if (d.kind === "use" && d.battle) add(itemLabel(id, p), () => h.onAct("item", i), false, itemIcon(id, d));
      });
      add("돌아가기", () => h.onItemMenu(false), false, "back");
      return;
    }
    if (ui.runeMenu) {
      p.runes.forEach((id, i) => {
        const r = RUNES[id];
        add(`${r.name} <span class="dim">${r.desc}</span> <span class="mp">마력 ${r.cost}</span>`, () => h.onAct("spell", i), p.mp < r.cost, runeIcon(id));
      });
      add("돌아가기", () => h.onRuneMenu(false), false, "back");
      return;
    }
    if (ui.wordMenu) {
      wovenOf(s.flags).forEach((id, i) => {
        const w = WEAVES[id];
        add(`${w.name} <span class="dim">${w.desc}</span>`, () => h.onAct("word", i), s.battle!.word === true, "word");
      });
      add(WORD_TEXT.back, () => h.onWordMenu(false), false, "back");
      return;
    }
    add("공격", () => h.onAct("attack"), false, "sword");
    add(`강타 <span class="st">기력 ${POWER_COST}</span>`, () => h.onAct("power"), p.st < POWER_COST, "power");
    add("방어", () => h.onAct("guard"), false, "shield");
    add("룬", () => h.onRuneMenu(true), !p.runes.some((id) => p.mp >= RUNES[id].cost), "rune");
    if (wovenOf(s.flags).length && !s.opening)
      add(
        `${WORD_TEXT.button} <span class="dim">${s.battle.word ? WORD_TEXT.usedTag : WORD_TEXT.once}</span>`,
        () => h.onWordMenu(true),
        s.battle.word === true,
        "word"
      );
    add("아이템", () => h.onItemMenu(true), !p.bag.some((id) => itemDef(id).kind === "use" && itemDef(id).battle), "potion");
    add(`도망 <span class="st">기력 ${FLEE_COST}</span>`, () => h.onAct("flee"), p.st < FLEE_COST, "flee");
    return;
  }

  if (s.shop) {
    if (ui.sellMenu) {
      if (p.bag.length === 0) note(SHOP_TEXT.nothingToSell);
      p.bag.forEach((id, i) => {
        const d = itemDef(id);
        add(`${itemLabel(id, p, false)} <span class="gold">+${sellPrice(id, sellRate(p))}골드</span>`, () => h.onSell(i), false, itemIcon(id, d));
      });
      add(SHOP_TEXT.sellBack, () => h.onSellMenu(false), false, "back");
      return;
    }
    s.shop.stock.forEach((id, i) => {
      const d = itemDef(id);
      const price = shopPrice(p, id, s.shop!.discount);
      add(`${itemLabel(id, p, true)} <span class="gold">${price}골드</span>`, () => h.onBuy(i), p.gold < price, itemIcon(id, d));
    });
    add(SHOP_TEXT.sellMenu, () => h.onSellMenu(true), false, "gold");
    add("떠난다", h.onLeaveShop, false, "back");
    return;
  }

  if (s.camp) {
    add(CAMP_TEXT.campfireLabel, h.onRest, false, "camp");
    return;
  }

  if (s.runeShop) {
    const left = RUNE_IDS.filter((id) => !p.runes.includes(id));
    if (left.length === 0) note(RUNE_TEXT.allLearned);
    for (const id of left) {
      const r = RUNES[id];
      const price = buyPrice(p, r.price);
      add(`${RUNE_TEXT.learn(r.name, price)} <span class="dim">${r.desc} · 마력 ${r.cost}</span>`, () => h.onLearnRune(id), p.gold < price, runeIcon(id));
    }
    add(RUNE_TEXT.back, h.onLeaveRunes, false, "back");
    return;
  }

  // 형제단 회관 (03 G6)
  if (s.hall && !s.event) {
    for (const ev of hallEvents(s)) add(`<span class="quest">${ev.hints[0]}</span>`, () => h.onVisit(ev.id), false, "quest");
    if (canUse(s, RANK_FREE_REST))
      add(BROTHER_TEXT.rest, h.onHallRest, p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s), "inn");
    if (canUse(s, RANK_ARMORY)) add(BROTHER_TEXT.armory, h.onHallArmory, false, "shop");
    add(BROTHER_TEXT.leave, h.onLeaveHall, false, "back");
    return;
  }

  if (s.event) {
    const ev = eventById(s.event.id);
    shownOptions(ev, s.flags).forEach((i) => {
      const opt = ev.options[i];
      const r = opt.require;
      const tag = r?.gold ? ` <span class="gold">${r.gold}골드</span>` : r?.item ? ` <span class="dim">(${itemDef(r.item).name} 필요)</span>` : "";
      const ic: IconId = r?.gold ? "gold" : r?.item ? "parcel" : "talk";
      add(opt.label + tag, () => h.onAnswer(i), !canChoose(opt, p), ic);
    });
    return;
  }

  // 과적 안내
  const heavy = overloaded(p);
  if (heavy) note(BAG_TEXT.overloaded);

  // 던전 갈림길: 스포일러 방지를 위해 중립 통로 아이콘으로 통일
  if (s.dungeon) {
    s.dungeon.choices.forEach((c, i) => add(c.hint, () => h.onEnterRoom(i), heavy, "dungeon"));
    add(`나간다 <span class="dim">(보상 없이)</span>`, h.onLeaveDungeon, heavy, "back");
    return;
  }

  // 길 위: 미지의 단서는 중립 발자국 아이콘으로 통일, 이미 알고 가는 고정 장소 샛길만 나침반 표시
  if (s.travel) {
    s.choices.forEach((c, i) => add(c.hint, () => h.onChoose(i), heavy, c.placeId ? "compass" : "trail"));
    add(TRAVEL_TEXT.turnBack(REGIONS[s.travel.from].town), h.onTurnBack, heavy, "back");
    return;
  }

  // 마을: 게시판 / 지도 / 기본 메뉴
  if (ui.boardMenu) {
    note(QUEST_TEXT.boardTitle);
    if (s.board.length === 0) note(QUEST_TEXT.boardEmpty);
    if (s.quests.length >= MAX_QUESTS) note(QUEST_TEXT.full(MAX_QUESTS));
    s.board.forEach((q, i) => {
      const reward = QUEST_TEXT.reward(q.reward.gold, q.reward.item ? itemDef(q.reward.item).name : null);
      add(
        `${q.unique ? `<span class="quest">★</span> ` : ""}${questTitle(q, s.flags)} ${reward}`,
        () => h.onTakeQuest(i),
        s.quests.length >= MAX_QUESTS,
        q.unique ? "quest" : "board"
      );
    });
    add(QUEST_TEXT.boardBack, () => h.onBoardMenu(false), false, "back");
    return;
  }
  if (ui.mapMenu) {
    note(TOWN_TEXT.mapTitle);
    for (const n of neighbors(s.at)) add(TRAVEL_TEXT.go(REGIONS[n.to].name, n.steps), () => h.onDepart(n.to), heavy, "road");
    const known = knownPlaces(s.at, s.flags);
    if (known.length) {
      note(PLACE_TEXT.knownTitle);
      for (const pl of known) add((placeDone(pl, s.flags) ? PLACE_TEXT.goEmpty : PLACE_TEXT.go)(pl.name), () => h.onSidetrip(pl.id), heavy, "compass");
    }
    add(TOWN_TEXT.mapBack, () => h.onMapMenu(false), false, "back");
    return;
  }

  // 마을 선택지 그룹핑 (시설 / 이야기·사람·동료 / 출발)
  const town = REGIONS[s.at];
  const inn = innPrice(p.level);

  const makeGroup = (title: string): HTMLElement => {
    const g = document.createElement("div");
    g.className = "choice-group";
    g.innerHTML = `<div class="choice-group-title">${title}</div>`;
    const list = document.createElement("div");
    list.className = "choice-group-list";
    g.append(list);
    box.append(g);
    return list;
  };

  const facilities = makeGroup("시설");
  addTo(
    facilities,
    TOWN_TEXT.inn(town.inn, inn),
    h.onInn,
    p.gold < inn || (p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s)),
    "inn"
  );
  addTo(facilities, TOWN_TEXT.shop, h.onOpenShop, false, "shop");
  addTo(facilities, RUNE_TEXT.shop, h.onOpenRunes, false, "rune");
  addTo(facilities, QUEST_TEXT.boardButton, () => h.onBoardMenu(true), false, "board");
  if (s.at === "bones") addTo(facilities, BROTHER_TEXT.hallButton, h.onOpenHall, false, "hall");

  const sagaEntries = SAGA_ENTRIES.filter((e) => e.town === s.at && meets(e, s.flags));
  const visits = townEvents(s.at, s.flags);
  const act = townAction(s);
  const canTalk = hasTalk(s.at);
  if (canTalk || sagaEntries.length || visits.length || act) {
    const people = makeGroup("이야기 · 사람 · 동료");
    if (canTalk) addTo(people, TOWN_TEXT.talk, h.onTalk, false, "talk");
    for (const e of sagaEntries) addTo(people, `<span class="quest">${e.label}</span>`, () => h.onBeginSaga(e.id), false, "quest");
    for (const ev of visits) addTo(people, `<span class="quest">${ev.hints[0]}</span>`, () => h.onVisit(ev.id), false, "quest");
    if (act)
      addTo(
        people,
        `<span class="ally">${{ send: IRSA_TEXT.sendLabel, bring: IRSA_TEXT.bringLabel, seek: IRSA_TEXT.seekLabel }[act]}</span>`,
        h.onCompanion,
        false,
        "ally"
      );
  }

  const depart = makeGroup("출발");
  addTo(depart, TOWN_TEXT.map, () => h.onMapMenu(true), false, "map");
}

function pct(cur: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
}

function meter(label: string, cur: number, max: number, percent: number, cls: "hp" | "st" | "mp", extra = ""): string {
  return `
    <div class="meter ${cls}${extra}">
      <span class="meter-label">${label}</span>
      <div class="meter-track"><div class="meter-fill" style="width:${percent}%"></div></div>
      <span class="meter-val">${cur}/${max}</span>
    </div>
  `;
}

/** 길 위 여정 진행 바 */
function travelBarHtml(t: Travel): string {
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
function where(s: GameState): string {
  if (s.opening) return openingScene(s.opening.scene).place;
  if (s.saga) {
    const place = sagaScene(s.saga.scene).place;
    if (place) return `<span class="dungeon">${place}</span>`;
  }
  if (s.dungeon) return `<span class="dungeon">${s.dungeon.place ? placeById(s.dungeon.place).name : REGIONS[s.dungeon.region].dungeon.name}</span>`;
  if (s.travel) return TRAVEL_TEXT.left(REGIONS[s.travel.to].town, s.travel.total - s.travel.walked);
  return REGIONS[s.at].town;
}

/** 오른쪽 패널: 장비·짐 / 기술·힘 / 일지 탭 */
function renderSidePanel(el: HTMLElement, s: GameState, ui: UiState, h: Handlers) {
  const p = s.player;
  const free = !s.dead && !s.battle && !s.event && !s.opening && !s.saga;
  const field = free && !s.shop && !s.camp && !s.runeShop;
  const journalCount = s.quests.length;

  const tabs = document.createElement("nav");
  tabs.className = "side-tabs";
  const tabDefs: { id: SideTab; label: string; badge: boolean }[] = [
    { id: "gear", label: `장비·짐 (${p.bag.length})`, badge: false },
    { id: "powers", label: "기술·힘", badge: ui.badges.powers },
    { id: "journal", label: `${QUEST_TEXT.journal} (${journalCount}/${MAX_QUESTS})`, badge: ui.badges.journal },
  ];
  for (const t of tabDefs) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `side-tab${ui.sideTab === t.id ? " active" : ""}`;
    b.innerHTML = `${t.label}${t.badge ? `<span class="tab-dot" aria-label="새 변화"></span>` : ""}`;
    b.addEventListener("click", () => h.onSideTab(t.id));
    tabs.append(b);
  }
  el.append(tabs);

  const body = document.createElement("div");
  body.className = "side-body";
  el.append(body);

  if (ui.sideTab === "gear") {
    renderGearTab(body, s, ui, h, free, field);
  } else if (ui.sideTab === "powers") {
    renderPowersTab(body, s, h, field);
  } else {
    renderJournalTab(body, s, h, free);
  }
}

function renderGearTab(body: HTMLElement, s: GameState, ui: UiState, h: Handlers, free: boolean, field: boolean) {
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
          h.onUnequip(which);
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
          h.onUse(i);
        })
      );
    if ((d.kind === "weapon" || d.kind === "armor") && free)
      acts.append(
        small("장착", () => {
          h.onRecordChoice(`${d.name} 장착`);
          h.onEquip(i);
        })
      );
    if (free && !(s.shop && ui.sellMenu))
      acts.append(
        small("버리기", () => {
          h.onRecordChoice(`${d.name} 버리기`);
          h.onDrop(i);
        })
      );
    row.append(main, acts);
    list.append(row);
  });
  if (p.bag.length === 0) list.innerHTML = `<p class="dim empty-note">짐이 비었다.</p>`;
  bagSec.append(list);
  body.append(bagSec);
}

function renderPowersTab(body: HTMLElement, s: GameState, h: Handlers, field: boolean) {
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
    const row = document.createElement("div");
    row.className = "item";
    const main = document.createElement("div");
    main.className = "item-main";
    main.innerHTML = `
      <div class="item-head">${iconSvg(runeIcon(id), "item-icon")}<span class="item-name">${r.name}</span> <span class="mp">마력 ${r.cost}</span></div>
      <div class="item-desc">${r.desc}</div>
    `;
    const acts = document.createElement("div");
    acts.className = "item-actions";
    if (r.field && field)
      acts.append(
        small("쓰기", () => {
          h.onRecordChoice(`${r.name} 사용`);
          h.onCast(i);
        })
      );
    row.append(main, acts);
    rlist.append(row);
  });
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
          <div class="item-head">${iconSvg("letter", "item-icon")}<span class="gold">${def.name}</span></div>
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
            <div class="item-head">${iconSvg("word", "item-icon")}<span class="item-name">${w.name}</span> <span class="dim">${w.pair.map((l) => LETTERS[l].name).join(" + ")}</span></div>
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
        <div class="item-head">${iconSvg("ally", "item-icon")}<span class="ally">${IRSA_TEXT.name}</span> <span class="dim">${text}</span></div>
        ${c.mode === "with" ? `<div class="item-desc">체력 ${c.hp}/${c.maxHp} · 약 주머니 ${c.pouch}</div>` : ""}
      </div>
    `;
    body.append(allySec);
  }
}

function renderJournalTab(body: HTMLElement, s: GameState, h: Handlers, free: boolean) {
  const jr = document.createElement("div");
  jr.className = "journal";

  const chapter = CHAPTER_LINES.filter((c) => meets(c, s.flags));
  if (chapter.length) {
    const box = document.createElement("section");
    box.className = "panel-section";
    box.innerHTML = `<h3 class="panel-heading">${MAIN_TEXT.title}</h3>${chapter.map((c) => `<p class="clue main">${c.text}</p>`).join("")}`;
    jr.append(box);
  }

  const clues = activeClues(s.flags);
  if (clues.length) {
    const box = document.createElement("section");
    box.className = "panel-section";
    box.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.clues}</h3>${clues.map((c) => `<p class="clue">${c}</p>`).join("")}`;
    jr.append(box);
  }

  const faction = factionLine(s);
  if (faction) {
    const box = document.createElement("section");
    box.className = "panel-section";
    const need = nextRankNeed(s);
    box.innerHTML = `<h3 class="panel-heading">${BROTHER_TEXT.title}</h3><p class="faction">${faction}</p>${need ? `<p class="dim">${need}</p>` : ""}`;
    jr.append(box);
  }

  const active = document.createElement("section");
  active.className = "panel-section";
  active.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.journalActive} (${s.quests.length}/${MAX_QUESTS})</h3>${
    s.quests.length ? "" : `<p class="dim">${QUEST_TEXT.journalNone}</p>`
  }`;
  for (const q of s.quests) {
    const row = document.createElement("p");
    row.className = "quest-row";
    row.innerHTML = `<span>${q.unique ? `<span class="quest">★</span> ` : ""}${questTitle(q, s.flags)} <span class="dim">— ${questProgress(q)}</span></span>`;
    if (free)
      row.append(
        small(QUEST_TEXT.abandon, () => {
          h.onRecordChoice(`${questTitle(q, s.flags)} 포기`);
          h.onAbandonQuest(q.id);
        })
      );
    active.append(row);
  }
  jr.append(active);

  const past = document.createElement("section");
  past.className = "panel-section";
  past.innerHTML = `<h3 class="panel-heading">${QUEST_TEXT.journalPast}</h3>${
    s.journal.length ? s.journal.map((l) => `<p class="past">${l}</p>`).join("") : `<p class="dim">${QUEST_TEXT.journalPastNone}</p>`
  }`;
  jr.append(past);

  body.append(jr);
}

/** 현재 장착 장비 대비 공격·방어 증감 표시 (무게 제외) */
function equipDiffHtml(p: Player, id: ItemId): string {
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
function gearInfo(id: ItemId): string {
  const d = itemDef(id);
  if (d.kind === "weapon") return `(공격 ${d.atk} · ${d.hand === "one" ? "한손" : "양손"})`;
  if (d.kind === "armor") return `(방어 ${d.def}${d.heavy ? " · 무거움" : ""})`;
  return "";
}

/** 상점·아이템 목록 한 줄: 이름, 설명(장비면 수치), 무게 (+ 비교 증감) */
function itemLabel(id: ItemId, p?: Player, showDiff = false): string {
  const d = itemDef(id);
  const info = d.kind === "weapon" || d.kind === "armor" ? gearInfo(id) : d.desc;
  const diff = showDiff && p ? equipDiffHtml(p, id) : "";
  return `${d.name} <span class="dim">${info} · 무게 ${d.weight}</span>${diff ? ` ${diff}` : ""}`;
}

function button(html: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "choice";
  b.innerHTML = html;
  b.addEventListener("click", onClick);
  return b;
}

/** 선택지 HTML 에서 긴 부가 설명(.dim, .equip-diff)을 빼고 기록용 핵심 텍스트만 뽑는다 */
function choiceTextOf(html: string): string {
  const el = document.createElement("div");
  el.innerHTML = html;
  const full = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  el.querySelectorAll(".dim, .equip-diff").forEach((n) => n.remove());
  const core = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  return core || full;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** 짐 칸의 작은 버튼 */
function small(label: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mini";
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

/** 전투 화면의 이르사 줄: 체력과 약 주머니 */
function allyLine(s: GameState): string {
  const c = s.companion!;
  return `<p class="ally">${IRSA_TEXT.battleLine(c.hp, c.maxHp, c.pouch, c.down)}</p>`;
}

/** 전투 HUD: 적 이름·상태 묘사·상태이상 배지 */
function enemyHud(b: Battle, devMode: boolean): string {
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
