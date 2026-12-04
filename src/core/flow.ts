// 장면 사이의 흐름: 마을에 닿기, 길 위 다음 걸음, 장면(전투·이벤트)이 끝난 뒤 어디로 가나.

import { TRAVEL_TEXT } from "../content/explore";
import { MAIN_LEVEL, SAGA_TRIGGER } from "../data/main";
import { arriveLines, REGIONS, type RegionId } from "../data/regions";
import { eliteReady, rollChoices } from "./explore/choices";
import { onDeed } from "./world/companion";
import { onArrive, onWeather } from "./world/companion-ops";
import { rollStock } from "./character/items";
import { roomDone } from "./actions/dungeon";
import { enterSaga } from "./actions/story";
import { postBoard, turnIn } from "./world/quests";
import { markBeat, tier, type Run } from "./run";
import { isNight } from "./explore/time";
import { regionAt } from "./explore/travel";
import { changeWeather } from "./explore/weather";

/** 마을에 닿았다 (처음 시작, 도착, 되돌아와 도착). initial 이 true 면 첫 도착이라 날씨 변화 지문을 붙이지 않는다 */
export function arrive(run: Run, region: RegionId, initial = false) {
  const { state, p, rng, weatherRng, hooks } = run;
  const prevHere = state.here;
  state.at = region;
  state.here = region;
  state.travel = null;
  state.choices = [];
  state.townStock = rollStock(rng, true, tier(run));
  let weatherLine: string | null = null;
  if (initial) changeWeather(state, weatherRng, region, true);
  else if (prevHere !== region) weatherLine = changeWeather(state, weatherRng, region);
  state.story.push(...arriveLines(region, state.flags));
  if (weatherLine) state.story.push(weatherLine);
  state.story.push(...onArrive(state, region, rng));
  // 고유 의뢰를 마치면 약속을 지킨 것으로 이르사가 본다
  const kept = state.uniqueDone.length;
  state.story.push(...turnIn(state, region));
  for (let i = kept; i < state.uniqueDone.length; i++) state.story.push(...onDeed(state, "kind", rng));
  postBoard(state, rng, region);
  hooks.onSave?.(state);
  // 메인 첫 장의 계기 (03 G8): 레벨이 차면 어느 마을에 닿든 소문이 붙는다
  if (p.level >= MAIN_LEVEL && !state.flags.includes("main:rumor")) {
    markBeat(run);
    enterSaga(run, SAGA_TRIGGER, [...state.story]);
  }
}

/** 다음 걸음. 길을 다 걸었으면 도착, 아니면 그 걸음 지역의 선택지 */
export function nextStep(run: Run) {
  const { state, p, rng, weatherRng } = run;
  const t = state.travel;
  if (!t) return;
  if (t.walked >= t.total) {
    markBeat(run);
    state.story.push(TRAVEL_TEXT.arriving(REGIONS[t.to].town));
    arrive(run, t.to);
    return;
  }
  const prevHere = state.here;
  state.here = regionAt(t, t.walked);
  if (prevHere !== state.here) {
    state.story.push(TRAVEL_TEXT.crossing(state.here));
    const line = changeWeather(state, weatherRng, state.here);
    if (line) {
      state.story.push(line);
      state.story.push(...onWeather(state, state.weather, rng));
    }
  }
  state.choices = rollChoices(rng, {
    since: state.since,
    lastHints: state.lastHints,
    region: state.here,
    flags: state.flags,
    seen: state.seenEvents,
    step: state.step,
    quests: state.quests,
    night: isNight(state),
    elite: eliteReady(p.level, state.step, state.lastElite),
  });
}

/** 장면(전투·이벤트)이 끝났다. 던전 안이면 방 하나를 지난 것이고, 아니면 다음 걸음 */
export function sceneDone(run: Run) {
  if (run.state.dungeon) roomDone(run);
  else nextStep(run);
}

/** 던전·고정 장소에서 나와 길로 돌아간다 */
export function leaveToRoad(run: Run) {
  run.state.dungeon = null;
  nextStep(run);
}
