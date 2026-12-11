// 한 판의 실행 문맥(Run)과 화면 알림 훅(GameHooks).

import type { StoryFrame } from "../shared/cues";
import type { GameState, Player } from "../shared/state";
import type { Rng } from "./infra/rng";

/** 게임 밖(화면)에 알리는 일 */
export interface GameHooks {
  /** 자동 저장할 때 (마을에 닿을 때, 여관에서 잘 때). 상태를 그대로 넘긴다 */
  onSave?(state: GameState): void;
  /** 자막 1줄이 쌓일 때 그 시점의 화면·수치 스냅샷 프레임을 알린다 */
  onFrame?(frame: StoryFrame): void;
}

/** 한 판의 문맥. p 는 state.player 와 같은 객체다 */
export interface Run {
  state: GameState;
  p: Player;
  rng: Rng;
  /** 날씨 전용 난수 (전투·이벤트 등 본편 시드 재현성을 흔들지 않게 분리) */
  weatherRng: Rng;
  hooks: GameHooks;
}
