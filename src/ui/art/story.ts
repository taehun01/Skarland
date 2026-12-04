// 이야기 장면 그림: 처음 화면 전경과 프롤로그 카드 셋 (07.5 하이브리드 PNG + 오버레이).

import { lookupHybridScene, wrapHybridScene } from "./scenes/registry";

const STORY_CTX = { night: true, weather: "snow" as const, showTraveler: false, withIrsa: false, irsaDown: false, irsaRunePulse: false };

/** 처음 화면용 스카르란드 전경 도트 배너 */
export function titleArtSvg(): string {
  const hybrid = lookupHybridScene("story:title");
  return wrapHybridScene(hybrid.bg, hybrid.overlay(STORY_CTX), "스카르란드 전경");
}

/** 새로 시작 프롤로그 도입 카드별 도트 일러스트 (0: 스카르란드, 1: 서리 바다와 죄수선, 2: 선창 사다리와 등불) */
export function prologueArtSvg(step: number): string {
  const labels = ["겨울의 스카르란드", "유빙 사이를 가는 죄수선", "배 밑창으로 내려가는 사다리"];
  const idx = Math.max(0, Math.min(2, step));
  const hybrid = lookupHybridScene(`story:prologue:${idx}`);
  return wrapHybridScene(hybrid.bg, hybrid.overlay(STORY_CTX), labels[idx]);
}
