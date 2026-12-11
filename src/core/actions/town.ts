// 마을 행동: 여관, 말 섞기, 마을 장면, 곁길, 형제단 회관, 동료 맡기기, 상점·룬새김이 들어가기, 게시판, 길 떠나기.

import { innPoorAt, PLACE_TEXT, runeShopEnterAt, shopEnterAt, TOWN_TEXT } from "../../content/explore";
import { BROTHER_TEXT, QUEST_TEXT } from "../../content/world";
import { eventById, townEvents } from "../../data/events/registry";
import { foundFlag, PLACES } from "../../data/places";
import { REGIONS } from "../../data/regions";
import type { RegionId } from "../../shared/ids";
import { rollArmory } from "../character/items";
import { restoreAll } from "../character/player";
import type { Run } from "../context";
import { newPlace } from "../explore/dungeon";
import { isNight } from "../explore/time";
import { roadBetween } from "../explore/travel";
import { changeWeather } from "../explore/weather";
import { nextStep } from "../flow";
import { blocked, inHall, inTown, tier, walk } from "../run";
import { clearStory, pushLine, pushLines } from "../timeline";
import { ARMORY, canUse, hallEvents, hallIntro, RANK_ARMORY, RANK_FREE_REST } from "../world/brotherhood";
import { innScene } from "../world/companion";
import { bringBack, onInn, onWeather, sendAway, townAction } from "../world/companion-ops";
import { openEvent } from "../world/events";
import { MAX_QUESTS, takeQuest } from "../world/quests";
import { hasTalk, talk } from "../world/talk";

/** [임시값] 여관 가격 (전부 회복): 기본값에 레벨 1 위로 한 레벨마다 더한다 (F8: 골드가 너무 남아서) */
const INN_PRICE = { base: 10, perLevel: 3 };

export function innPrice(level: number): number {
  return INN_PRICE.base + INN_PRICE.perLevel * Math.max(0, level - 1);
}

export interface TownActions {
  /** 여관에서 묵는다 (전부 회복). */
  inn(): void;
  /** 마을 사람들과 말을 섞는다: 표식에 따라 소문 몇 줄과 다시 찾아간 사람의 한마디 (03 G2). */
  talk(): void;
  /** 마을 장면(data/events/ 의 place: "town")을 찾아간다. 회관 안이면 회관 장면. 지금 표식으로 갈 수 없으면 아무 일도 없다. */
  visit(eventId: string): void;
  /** 알려진 숨은 장소로 곁길을 간다 (03 G5). 이 마을 지역의 찾은 곳만. 나오면 이 마을로 돌아온다. */
  sidetrip(placeId: string): void;
  /** 형제단 회관 (03 G6, 뼈울타리)에 들어가고 나온다. */
  openHall(): void;
  leaveHall(): void;
  /** 문지기부터: 회관 숙소에서 공짜로 쉰다 */
  hallRest(): void;
  /** 봉분지기부터: 형제단 무기고 (싸게 산다) */
  hallArmory(): void;
  /** 동료 (03 G7): 함께면 이 마을에 두고 가고, 이 마을에서 기다리면 데려가고, 이 마을에 남아 있으면 찾아간다. */
  companion(): void;
  /** 마을 상점에 들어간다. */
  openShop(): void;
  /** 마을 룬새김이에게 간다. */
  openRunes(): void;
  /** 마을 게시판 index 번 의뢰를 맡는다 (최대 MAX_QUESTS 개). */
  takeQuest(index: number): void;
  /** 이웃한 지역으로 길을 떠난다. 길이 없으면 아무 일도 없다. */
  depart(to: RegionId): void;
}

export function townActions(run: Run): TownActions {
  const { state, p, rng, weatherRng, hooks } = run;
  return {
    inn() {
      if (!inTown(run)) return;
      const name = REGIONS[state.at].inn;
      const price = innPrice(p.level);
      if (p.gold < price) {
        clearStory(run);
        pushLine(run, innPoorAt(state.at));
        return;
      }
      clearStory(run);
      p.gold -= price;
      restoreAll(p);
      state.clock = 0;
      const c = state.companion?.mode === "with" ? state.companion : null;
      const irsaWasDown = Boolean(c?.down);
      if (c && !irsaWasDown) c.hp = c.maxHp;
      // 1) 여관 취침 줄: 마을 아침 화면 + 체력/기력/마력 회복, 날씨는 아직 직전 상태
      pushLine(run, TOWN_TEXT.slept(name, price));
      // 2) 날씨 변화 줄: 이 줄에서 새 날씨로 전환
      const weatherLine = changeWeather(state, weatherRng, state.at);
      if (weatherLine) {
        pushLine(run, weatherLine);
        pushLines(run, onWeather(state, state.weather, rng));
      }
      // 3) 이르사 기운 회복 줄 (지침 해제 시점 동기화)
      pushLines(run, onInn(state));
      hooks.onSave?.(state);
      // 4) 이르사 여관 전용 장면은 취침·날씨 자막을 다 읽은 뒤 이어서 전환한다
      const scene = innScene(state);
      if (scene) openEvent(run, eventById(scene), true);
    },

    talk() {
      if (!inTown(run) || !hasTalk(state.at)) return;
      clearStory(run);
      pushLine(run, TOWN_TEXT.talkIntro(REGIONS[state.at].inn));
      pushLines(run, talk(state.at, state.flags, rng));
    },

    visit(eventId) {
      const pool = inTown(run) ? townEvents(state.at, state.flags) : inHall(run) ? hallEvents(state) : [];
      const ev = pool.find((e) => e.id === eventId);
      if (ev) openEvent(run, ev);
    },

    sidetrip(placeId) {
      if (!inTown(run) || blocked(run)) return;
      const place = PLACES.find((x) => x.id === placeId);
      if (!place || !place.hidden || place.region !== state.at || !state.flags.includes(foundFlag(placeId))) return;
      clearStory(run);
      // 곁길: 들어가면 한 걸음, 나오면 떠난 마을에 닿는다 (같은 마을로 가는 짧은 길)
      state.travel = { from: state.at, to: state.at, total: 1, walked: 1 };
      state.townStock = [];
      const wasNight = isNight(state);
      walk(run);
      if (wasNight !== isNight(state)) changeWeather(state, weatherRng, state.at, true);
      // 1) 마을을 나서 곁길로 빠지는 줄은 아직 길 위
      pushLine(run, PLACE_TEXT.left(REGIONS[state.at].town));
      // 2) 숨은 장소 진입 줄부터 장소 배경으로 전환
      state.dungeon = newPlace(placeId, state.flags, rng);
      pushLines(run, state.dungeon.hollow ? [PLACE_TEXT.hollowEnter(place.name)] : place.enter);
    },

    openHall() {
      if (!inTown(run) || state.at !== "bones") return;
      state.hall = true;
      clearStory(run);
      pushLine(run, hallIntro(state));
    },

    leaveHall() {
      if (!inHall(run)) return;
      state.hall = false;
      clearStory(run);
      pushLine(run, BROTHER_TEXT.left);
    },

    hallRest() {
      if (!inHall(run) || !canUse(state, RANK_FREE_REST)) return;
      clearStory(run);
      restoreAll(p);
      state.clock = 0;
      changeWeather(state, weatherRng, state.at, true);
      const c = state.companion?.mode === "with" ? state.companion : null;
      if (c && !c.down) c.hp = c.maxHp;
      pushLine(run, BROTHER_TEXT.slept);
      pushLines(run, onInn(state));
      hooks.onSave?.(state);
    },

    hallArmory() {
      if (!inHall(run) || !canUse(state, RANK_ARMORY)) return;
      state.shop = { stock: rollArmory(rng, tier(run)), town: true, discount: ARMORY.discount };
      clearStory(run);
      pushLine(run, BROTHER_TEXT.armoryEnter);
    },

    companion() {
      if (!inTown(run)) return;
      const act = townAction(state);
      if (act === "send") {
        clearStory(run);
        pushLines(run, sendAway(state));
      } else if (act === "bring") {
        clearStory(run);
        pushLines(run, bringBack(state));
      } else if (act === "seek") {
        openEvent(run, eventById("irsa_rejoin"));
        return;
      } else return;
      hooks.onSave?.(state);
    },

    openShop() {
      if (!inTown(run)) return;
      state.shop = { stock: state.townStock, town: true };
      clearStory(run);
      pushLine(run, shopEnterAt(state.at));
    },

    openRunes() {
      if (!inTown(run)) return;
      state.runeShop = true;
      clearStory(run);
      pushLine(run, runeShopEnterAt(state.at));
    },

    takeQuest(index) {
      if (!inTown(run)) return;
      if (state.quests.length >= MAX_QUESTS) {
        clearStory(run);
        pushLine(run, QUEST_TEXT.full(MAX_QUESTS));
        return;
      }
      if (!state.board[index]) return;
      clearStory(run);
      takeQuest(state, index, (line) => pushLine(run, line));
    },

    depart(to) {
      if (!inTown(run)) return;
      const road = roadBetween(state.at, to);
      if (!road || blocked(run)) return;
      state.travel = { from: state.at, to, total: road.steps, walked: 0 };
      state.townStock = [];
      clearStory(run);
      pushLine(run, REGIONS[state.at].depart);
      nextStep(run);
    },
  };
}
