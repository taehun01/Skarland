// 게임 하나를 만들고 이어 하는 입구. 행동은 화면별 actions/*.ts 에 있고, 여기서는 상태·난수를 묶어 모은다.
// 한 판의 흐름: 마을 ↔ 지도 ↔ 길 (F1). 길 위 걸음마다 선택지 → 장면 하나 → 다음 선택지, 걸음을 다 채우면 도착.
// - 화면별 행동: 마을 actions/town · 길 actions/road · 싸움 actions/battle · 이벤트 actions/event · 던전 actions/dungeon
//   · 상점 actions/trade · 짐과 레벨업 actions/bag · 오프닝과 메인 이야기 장면 actions/story
// - 장면 사이 흐름(도착·다음 걸음·길 복귀)은 flow.ts, 공용 판정은 run.ts, 실행 문맥은 context.ts, 상태 모양은 shared/state.ts.
// - 저장 (F6): 마을에 닿을 때·여관에서 잘 때·마을 장면이 끝날 때 hooks.onSave 를 부른다 (core/infra/save.ts).
// 화면과 분리된 순수 로직이라 테스트와 밸런스 시뮬레이션에서 그대로 돌릴 수 있다.

import { RESUME_TEXT } from "../content/world";
import { START_REGION } from "../data/regions";
import type { RaceId } from "../shared/ids";
import type { GameState } from "../shared/state";
import { bagActions, type BagActions } from "./actions/bag";
import { battleActions, type BattleActions } from "./actions/battle";
import { dungeonActions, type DungeonActions } from "./actions/dungeon";
import { eventActions, type EventActions } from "./actions/event";
import { roadActions, type RoadActions } from "./actions/road";
import { enterScene, storyActions, type StoryActions } from "./actions/story";
import { townActions, type TownActions } from "./actions/town";
import { tradeActions, type TradeActions } from "./actions/trade";
import type { GameHooks, Run } from "./context";
import { arrive, nextStep } from "./flow";
import { createRng } from "./infra/rng";
import { newState, screenOpen } from "./state";
import { clearStory, pushLines } from "./timeline";

/** 화면이 부르는 게임. 행동 설명은 각 actions/*.ts 의 *Actions 에 있다 */
export type Game = { readonly state: GameState } & StoryActions &
  BagActions &
  TownActions &
  TradeActions &
  RoadActions &
  BattleActions &
  EventActions &
  DungeonActions;

/**
 * 새 판. race 를 주면 오프닝 없이 그 종족으로 프로스트비크에서 시작하고 (테스트·개발용), null 이면 오프닝부터.
 */
export function newGame(seed: number, race: RaceId | null = "northman", hooks: GameHooks = {}): Game {
  const run = makeRun(newState(seed, race), seed, hooks);
  if (run.state.opening) enterScene(run, run.state.opening.scene);
  else arrive(run, START_REGION, true);
  return assemble(run);
}

/**
 * 저장된 상태에서 이어 한다. 상태는 그대로 되살리고, 무작위는 새 seed 로 굴린다 (docs/systems/exploration.md 저장).
 * 저장 위치(마을·길·던전)에 맞는 복귀 문장을 붙이고, 길 위 선택지가 비었으면 다시 만든다.
 */
export function resumeGame(saved: GameState, seed: number, hooks: GameHooks = {}, afterDeath = false): Game {
  const state = structuredClone(saved);
  state.seed = seed;
  state.dead = false;
  // 회관 안에서 저장됐어도 마을 화면에서 다시 시작한다
  state.hall = false;
  const lines = state.dungeon
    ? afterDeath
      ? RESUME_TEXT.wokeDungeon
      : RESUME_TEXT.backDungeon
    : state.travel
      ? afterDeath
        ? RESUME_TEXT.wokeRoad
        : RESUME_TEXT.backRoad
      : afterDeath
        ? RESUME_TEXT.woke
        : RESUME_TEXT.back;
  const run = makeRun(state, seed, hooks);
  clearStory(run);
  pushLines(run, lines);
  if (state.travel && !screenOpen(state) && state.choices.length === 0) nextStep(run);
  return assemble(run);
}

function makeRun(state: GameState, seed: number, hooks: GameHooks): Run {
  return { state, p: state.player, rng: createRng(seed), weatherRng: createRng((seed ^ 0x57454154) >>> 0), hooks };
}

function assemble(run: Run): Game {
  return {
    state: run.state,
    ...storyActions(run),
    ...bagActions(run),
    ...townActions(run),
    ...tradeActions(run),
    ...roadActions(run),
    ...battleActions(run),
    ...eventActions(run),
    ...dungeonActions(run),
  };
}
