// 자막 1줄 단위 타임라인 프레임과 대본 중간 전환 힌트 타입.

import type { GameState } from "./state";

/** 스냅샷 차분으로 잡기 어려운 명시적 연출 신호 */
interface FxCue {
  hpDelta?: number;
  enemyDmg?: number;
  levelUp?: boolean;
  wordBurst?: boolean;
  skillUp?: boolean;
}

/** 자막 1줄 시점의 화면·연출 보조 힌트 (저장 대상 아님) */
export interface FrameCue {
  /** 장면 배경 키 강제 지정 (예: "opening:hold" → "opening:wreck") */
  sceneKey?: string;
  /** 장면 머리줄 장소 이름 강제 지정 */
  placeLabel?: string;
  /** 이르사 서리 룬 발현 점멸 명시 제어 */
  irsaRunePulse?: boolean;
  /** 전투 상태에서 적 표시 제어 ("hidden": 등장 전 또는 쓰러진 뒤 숨김) */
  enemy?: "hidden";
  /** 추가 연출 신호 */
  fx?: FxCue;
  /** 결과 자막 구간을 끝내고 새 장면으로 복귀하는 전환 프레임 여부 */
  returnFrame?: true;
}

/** 대본(opening·main·events) 줄별 중간 전환 선언 */
export interface SceneCue {
  /** 이 줄부터 적용할 배경 키 */
  sceneKey?: string;
  /** 이 줄부터 적용할 장소 라벨 */
  placeLabel?: string;
  /** 이 줄부터 이르사 서리 룬 발현 점멸 여부 */
  irsaRunePulse?: boolean;
  /** 적 숨김 여부 */
  enemy?: "hidden";
  /** 이 줄 시점에 발동할 장면 효과 */
  apply?: "hurt" | "breath" | "battle" | "letters" | "effect";
  /** 추가 연출 신호 */
  fx?: FxCue;
}

/** 자막 1줄 = 1프레임 */
export interface StoryFrame {
  line: string;
  view: GameState;
  cue?: FrameCue;
}
