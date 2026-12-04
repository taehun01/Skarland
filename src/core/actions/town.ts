// 마을 행동: 여관, 말 섞기, 마을 장면, 곁길, 형제단 회관, 동료 맡기기, 상점·룬새김이 들어가기, 게시판, 길 떠나기.

import { BROTHER_TEXT, QUEST_TEXT } from "../../content/world";
import { innPoorAt, PLACE_TEXT, runeShopEnterAt, shopEnterAt, TOWN_TEXT } from "../../content/explore";
import { eventById, townEvents } from "../../data/events/registry";
import { foundFlag, PLACES } from "../../data/places";
import { REGIONS, type RegionId } from "../../data/regions";
import { ARMORY, canUse, hallEvents, hallIntro, RANK_ARMORY, RANK_FREE_REST } from "../world/brotherhood";
import { innScene } from "../world/companion";
import { bringBack, onInn, onWeather, sendAway, townAction } from "../world/companion-ops";
import { newPlace } from "../explore/dungeon";
import { nextStep } from "../flow";
import { rollArmory } from "../character/items";
import { openEvent } from "./event";
import { restoreAll } from "../character/player";
import { MAX_QUESTS, takeQuest } from "../world/quests";
import { blocked, inHall, inTown, tier, walk, type Run } from "../run";
import { hasTalk, talk } from "../world/talk";
import { isNight } from "../explore/time";
import { roadBetween } from "../explore/travel";
import { changeWeather } from "../explore/weather";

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
        state.story = [innPoorAt(state.at)];
        return;
      }
      p.gold -= price;
      restoreAll(p);
      state.clock = 0;
      const weatherLine = changeWeather(state, weatherRng, state.at);
      const irsaWeather = weatherLine ? onWeather(state, state.weather, rng) : [];
      state.story = [TOWN_TEXT.slept(name, price), ...(weatherLine ? [weatherLine] : []), ...irsaWeather, ...onInn(state)];
      hooks.onSave?.(state);
      const scene = innScene(state);
      if (scene) openEvent(run, eventById(scene), state.story);
    },

    talk() {
      if (!inTown(run) || !hasTalk(state.at)) return;
      state.story = [TOWN_TEXT.talkIntro(REGIONS[state.at].inn), ...talk(state.at, state.flags, rng)];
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
      // 곁길: 들어가면 한 걸음, 나오면 떠난 마을에 닿는다 (같은 마을로 가는 짧은 길)
      state.travel = { from: state.at, to: state.at, total: 1, walked: 1 };
      state.townStock = [];
      const wasNight = isNight(state);
      walk(run);
      if (wasNight !== isNight(state)) changeWeather(state, weatherRng, state.at, true);
      state.dungeon = newPlace(placeId, state.flags, rng);
      state.story = [PLACE_TEXT.left(REGIONS[state.at].town), ...(state.dungeon.hollow ? [PLACE_TEXT.hollowEnter(place.name)] : place.enter)];
    },

    openHall() {
      if (!inTown(run) || state.at !== "bones") return;
      state.hall = true;
      state.story = [hallIntro(state)];
    },

    leaveHall() {
      if (!inHall(run)) return;
      state.hall = false;
      state.story = [BROTHER_TEXT.left];
    },

    hallRest() {
      if (!inHall(run) || !canUse(state, RANK_FREE_REST)) return;
      restoreAll(p);
      state.clock = 0;
      changeWeather(state, weatherRng, state.at, true);
      state.story = [BROTHER_TEXT.slept, ...onInn(state)];
      hooks.onSave?.(state);
    },

    hallArmory() {
      if (!inHall(run) || !canUse(state, RANK_ARMORY)) return;
      state.shop = { stock: rollArmory(rng, tier(run)), town: true, discount: ARMORY.discount };
      state.story = [BROTHER_TEXT.armoryEnter];
    },

    companion() {
      if (!inTown(run)) return;
      const act = townAction(state);
      if (act === "send") state.story = sendAway(state);
      else if (act === "bring") state.story = bringBack(state);
      else if (act === "seek") {
        openEvent(run, eventById("irsa_rejoin"));
        return;
      } else return;
      hooks.onSave?.(state);
    },

    openShop() {
      if (!inTown(run)) return;
      state.shop = { stock: state.townStock, town: true };
      state.story = [shopEnterAt(state.at)];
    },

    openRunes() {
      if (!inTown(run)) return;
      state.runeShop = true;
      state.story = [runeShopEnterAt(state.at)];
    },

    takeQuest(index) {
      if (!inTown(run)) return;
      if (state.quests.length >= MAX_QUESTS) {
        state.story = [QUEST_TEXT.full(MAX_QUESTS)];
        return;
      }
      const lines = takeQuest(state, index);
      if (lines) state.story = lines;
    },

    depart(to) {
      if (!inTown(run)) return;
      const road = roadBetween(state.at, to);
      if (!road || blocked(run)) return;
      state.travel = { from: state.at, to, total: road.steps, walked: 0 };
      state.townStock = [];
      state.story = [REGIONS[state.at].depart];
      nextStep(run);
    },
  };
}
