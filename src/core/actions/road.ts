// 길 위 행동: 선택지 고르기(무엇이 벌어지나), 되돌아가기, 쉴 곳의 모닥불. 다음 선택지를 뽑는 규칙은 core/choices.ts.

import { BATTLE_TEXT } from "../../content/combat";
import { CAMP_TEXT, TIME_TEXT, TRAVEL_TEXT, WALK_FIND_TEXT, WALK_LINES } from "../../content/explore";
import { SHOP_TEXT } from "../../content/character";
import { ELITES } from "../../data/elites";
import { eventById } from "../../data/events/registry";
import { IRSA_AMBIENT } from "../../data/irsa/ambient";
import { REGIONS } from "../../data/regions";
import { campScene, stageOf, withMe } from "../world/companion";
import { onCampfire, onWeather } from "../world/companion-ops";
import { startBattle, startElite } from "../combat/enemy";
import { nextStep } from "../flow";
import { rollStock } from "../character/items";
import { enterDungeon } from "./dungeon";
import { openEvent } from "./event";
import { regen } from "../character/player";
import { blocked, noteDeceived, onRoad, tier, walk, type Run } from "../run";
import { advanceClock, CAMP_STEPS, isNight } from "../explore/time";
import { regionAt, reverse } from "../explore/travel";
import { changeWeather } from "../explore/weather";
import { keysOf } from "../infra/keys";

/** [임시값] 모닥불·던전 쉼터 회복 비율 (체력 20%, 기력·마력 50%) */
export const CAMPFIRE_HEAL = 0.2;
export const CAMPFIRE_RESOURCE = 0.5;
/** [임시값] 조용한 길을 걸을 때 사소한 발견이 덧붙을 확률 */
export const WALK_FIND_CHANCE = 0.16;

function resolveWalk({ state, p, rng }: Run) {
  const lines = [rng.pick(WALK_LINES[state.here])];
  if (rng.next() < WALK_FIND_CHANCE) {
    const ally = withMe(state);
    const picks: { kind: "coin" | "spring" | "potion" | "irsa"; weight: number }[] = [
      { kind: "coin", weight: 3 },
      { kind: "potion", weight: 1 },
    ];
    if (p.hp < p.maxHp) picks.push({ kind: "spring", weight: 3 });
    if (ally && !ally.down) picks.push({ kind: "irsa", weight: 4 });
    let roll = rng.next() * picks.reduce((s, x) => s + x.weight, 0);
    const hit = picks.find((x) => (roll -= x.weight) < 0) ?? picks[picks.length - 1];
    if (hit.kind === "coin") {
      const gold = rng.int(2, 3);
      p.gold += gold;
      lines.push(WALK_FIND_TEXT.coin(gold));
    } else if (hit.kind === "spring") {
      const heal = Math.min(rng.int(2, 3), p.maxHp - p.hp);
      p.hp += heal;
      lines.push(WALK_FIND_TEXT.spring(heal));
    } else if (hit.kind === "potion") {
      p.bag.push("potion");
      lines.push(WALK_FIND_TEXT.potion);
    } else if (ally) {
      lines.push(
        rng.next() < 0.35 ? rng.pick(IRSA_AMBIENT.weather[state.weather]) : rng.pick(IRSA_AMBIENT.road[stageOf(ally, state.flags)]),
      );
    }
  }
  state.story = lines;
}

export interface RoadActions {
  /** 선택지 index 를 고른다. 다른 화면 중이거나 죽었거나 범위 밖이면 아무 일도 없다. */
  choose(index: number): void;
  /** 길 위 선택지 화면에서 떠난 곳으로 되돌아간다. */
  turnBack(): void;
  /** 쉴 곳에서 모닥불을 피운다. */
  rest(): void;
}

export function roadActions(run: Run): RoadActions {
  const { state, p, rng, weatherRng } = run;
  return {
    choose(index) {
      if (!onRoad(run)) return;
      const choice = state.choices[index];
      if (!choice || blocked(run)) return;
      const wasNight = isNight(state);
      walk(run);
      const nowNight = isNight(state);
      state.travel!.walked++;
      for (const k of keysOf(state.since)) state.since[k]! += 1;
      state.since[choice.kind] = 0;
      state.lastHints = state.choices.map((c) => c.hint);
      state.choices = [];

      switch (choice.kind) {
        case "battle":
          if (choice.elite) {
            // 정예 적 (05 S4): 턴제. 약점을 넌지시 알려 준다
            const el = ELITES[state.here];
            state.battle = startElite(state.here, p.level);
            state.lastElite = state.step;
            state.story = [el.spot, el.hint];
            break;
          }
          state.battle = startBattle(rng, state.here, p.level);
          state.story = [BATTLE_TEXT.spot(state.battle.enemy.name)];
          break;
        case "walk":
          resolveWalk(run);
          break;
        case "shop":
          state.shop = { stock: rollStock(rng, false, tier(run)), town: false };
          state.story = [SHOP_TEXT.enter];
          break;
        case "rest":
          state.camp = true;
          state.story = [CAMP_TEXT.enter];
          break;
        case "event":
          openEvent(run, eventById(choice.eventId!));
          break;
        case "dungeon":
          enterDungeon(run, choice.placeId);
      }
      if (choice.kind !== choice.hintKind) noteDeceived(run);
      const walking = choice.kind === "walk";
      const crossesRegion =
        walking &&
        state.travel !== null &&
        state.travel.walked < state.travel.total &&
        regionAt(state.travel, state.travel.walked) !== state.here;
      if (wasNight !== nowNight) {
        if (choice.kind === "dungeon") {
          changeWeather(state, weatherRng, state.here, true);
        } else {
          if (!crossesRegion) {
            const weatherLine = changeWeather(state, weatherRng, state.here);
            if (weatherLine) {
              const irsaW = onWeather(state, state.weather, rng);
              if (irsaW.length) state.story.unshift(...irsaW);
              state.story.unshift(weatherLine);
            }
          }
          state.story.unshift(nowNight ? TIME_TEXT.toNight : TIME_TEXT.toDay);
        }
      }
      if (walking) nextStep(run);
    },

    turnBack() {
      if (!onRoad(run) || blocked(run)) return;
      state.travel = reverse(state.travel!);
      state.story = [TRAVEL_TEXT.turnedBack(REGIONS[state.travel.to].town)];
      // 출발 직후(0걸음)에 돌린 경우만 곧장 마을로 복귀하고, 길 중간에서는 선택지 리롤을 막기 위해 방향만 바꾼다
      if (state.travel.walked >= state.travel.total) nextStep(run);
    },

    rest() {
      if (state.dead || !state.camp) return;
      const heal = Math.min(p.maxHp - p.hp, Math.ceil(p.maxHp * CAMPFIRE_HEAL));
      const stGain = Math.min(p.maxSt - p.st, Math.ceil(p.maxSt * CAMPFIRE_RESOURCE));
      const mpGain = Math.min(p.maxMp - p.mp, Math.ceil(p.maxMp * CAMPFIRE_RESOURCE));
      p.hp += heal;
      regen(p, stGain, mpGain);
      const wasNight = isNight(state);
      state.clock = advanceClock(state.clock, CAMP_STEPS);
      const nowNight = isNight(state);
      onCampfire(state);
      state.story = [CAMP_TEXT.campfire(heal, stGain, mpGain)];
      state.camp = false;
      // 이르사와 함께면 단계마다 한 번 모닥불 장면이 있다. 장면이 끝나면 다음 걸음
      const scene = campScene(state);
      const crossesRegion =
        !scene &&
        state.travel !== null &&
        state.travel.walked < state.travel.total &&
        regionAt(state.travel, state.travel.walked) !== state.here;
      if (wasNight !== nowNight) {
        state.story.push(nowNight ? TIME_TEXT.campToNight : TIME_TEXT.campToDay);
        // 같은 턴에 바로 다른 지역으로 넘어가면 nextStep 에서 새 지역 확률로 한 번만 갱신한다
        if (!crossesRegion) {
          const weatherLine = changeWeather(state, weatherRng, state.here);
          if (weatherLine) {
            state.story.push(weatherLine);
            state.story.push(...onWeather(state, state.weather, rng));
          }
        }
      }
      if (scene) openEvent(run, eventById(scene), state.story);
      else nextStep(run);
    },
  };
}
