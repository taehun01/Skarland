// 자막 1줄 = 1프레임 스냅샷 타임라인 기록과 장면 전환 경계 유틸.
// core/는 GameState 저장 형식을 건드리지 않고, hooks.onFrame 으로 줄별 스냅샷과 시각 힌트를 전달한다.

import { RETURN_TEXT } from "../content/explore";
import { REGIONS } from "../data/regions";
import type { GameState } from "./state";
import type { Run } from "./run";

/** 스냅샷 차분으로 잡기 어려운 명시적 연출 신호 */
export interface FxCue {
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

/** 현재 행동의 이야기 칸을 비운다 */
export function clearStory(run: Run): void {
  run.state.story = [];
}

/** 자막 1줄을 state.story에 쌓고, hooks.onFrame이 있으면 현재 시점 스냅샷을 기록한다 */
export function pushLine(run: Run, line: string, cue?: FrameCue): void {
  run.state.story.push(line);
  if (!run.hooks.onFrame) return;
  const frame: StoryFrame = cue ? { line, view: structuredClone(run.state), cue } : { line, view: structuredClone(run.state) };
  run.hooks.onFrame(frame);
}

/** 여러 자막 줄을 같은 시점(또는 순차) 스냅샷으로 기록한다 */
export function pushLines(run: Run, lines: readonly string[], cue?: FrameCue): void {
  for (const line of lines) pushLine(run, line, cue);
}

/** 지정한 스냅샷으로 프레임 하나를 직접 기록한다 (시간·날씨 선행 프레임용) */
export function emitSnapshotFrame(run: Run, line: string, view: GameState, cue?: FrameCue): void {
  if (!run.hooks.onFrame) return;
  const frame: StoryFrame = cue ? { line, view: structuredClone(view), cue } : { line, view: structuredClone(view) };
  run.hooks.onFrame(frame);
}

/**
 * fn() 실행 중 쌓이는 프레임을 가로채 배열로 돌려준다.
 * hooks.onFrame이 없으면 복사 비용 없이 fn()만 실행한다 (sim 성능 유지).
 */
export function captureFrames(run: Run, fn: () => void): StoryFrame[] {
  const prev = run.hooks.onFrame;
  if (!prev) {
    fn();
    return [];
  }
  const captured: StoryFrame[] = [];
  run.hooks.onFrame = (f) => captured.push(f);
  try {
    fn();
  } finally {
    run.hooks.onFrame = prev;
  }
  return captured;
}

/** 가로채 둔 프레임들을 순서대로 방출한다 */
export function replayFrames(run: Run, frames: readonly StoryFrame[]): void {
  if (!run.hooks.onFrame) return;
  for (const f of frames) run.hooks.onFrame(f);
}

/** 현재 상태에 맞는 복귀 전환 문장 1줄 */
export function returnLineFor(s: GameState): string {
  if (s.dungeon) return RETURN_TEXT.dungeon;
  if (s.travel) return RETURN_TEXT.road;
  if (s.hall) return RETURN_TEXT.hall;
  return RETURN_TEXT.town(REGIONS[s.at].town);
}

/**
 * 결과 자막을 다 읽은 뒤 별도 진입 문장 없이 선택지 화면으로 돌아갈 때(4-A),
 * 현재 최종 상태에 맞는 짧은 복귀 전환 프레임을 타임라인 끝에 1줄 추가한다.
 */
export function emitReturn(run: Run): void {
  if (!run.hooks.onFrame || run.state.dead) return;
  run.hooks.onFrame({
    line: returnLineFor(run.state),
    view: structuredClone(run.state),
    cue: { returnFrame: true },
  });
}

/** 연속한 두 프레임이 같은 시각 장면 구간인지 판별하는 키 */
export function sceneSegmentKey(f: StoryFrame): string {
  const s = f.view;
  if (f.cue?.sceneKey) return `cue:${f.cue.sceneKey}:${s.battle ? "b" : "n"}`;
  if (s.opening) return `opening:${s.opening.scene}:${s.battle ? "b" : "n"}`;
  if (s.saga) return `saga:${s.saga.scene}`;
  if (s.battle) return `battle:${s.battle.enemy.id}:${s.dungeon ? `d:${s.dungeon.place ?? s.dungeon.region}` : `r:${s.here}`}`;
  if (s.event) return `event:${s.event.id}`;
  if (s.camp) return `camp:${s.here}`;
  if (s.hall) return "hall";
  if (s.shop) return `shop:${s.shop.town ? s.at : s.here}`;
  if (s.runeShop) return `rune:${s.at}`;
  if (s.dungeon) return `dungeon:${s.dungeon.place ?? s.dungeon.region}`;
  if (s.travel) return `road:${s.here}`;
  return `town:${s.at}`;
}

/** SceneCue에서 시각 전용 FrameCue를 뽑아낸다 */
export function toFrameCue(sc?: SceneCue): FrameCue | undefined {
  if (!sc) return undefined;
  const cue: FrameCue = {};
  if (sc.sceneKey !== undefined) cue.sceneKey = sc.sceneKey;
  if (sc.placeLabel !== undefined) cue.placeLabel = sc.placeLabel;
  if (sc.irsaRunePulse !== undefined) cue.irsaRunePulse = sc.irsaRunePulse;
  if (sc.enemy !== undefined) cue.enemy = sc.enemy;
  if (sc.fx !== undefined) cue.fx = sc.fx;
  return Object.keys(cue).length ? cue : undefined;
}
