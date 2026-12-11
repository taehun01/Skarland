// 전체 하이브리드 장면 레지스트리(320x110 PNG 배경 + SVG 오버레이 조합과 조회).

import type { RegionId, Weather } from "../../../shared/ids";
import { irsaDotSprite, seatedTravelerDotSprite, travelerDotSprite } from "./sprites";
import { chimneySmoke, pointGlowOverlay, SCENE_GLOW_DEFS, snowOverlay, warmWindowsGlow } from "./weather";

const SCENE_PNGS = import.meta.glob<string>("../../../assets/scenes/*.png", { eager: true, import: "default" });

function sceneBg(name: string): string {
  const url = SCENE_PNGS[`../../../assets/scenes/${name}.png`];
  if (!url) throw new Error(`없는 장면 PNG: ${name}`);
  return url;
}

interface SceneOverlayContext {
  night: boolean;
  weather: Weather;
  showTraveler: boolean;
  withIrsa: boolean;
  irsaDown: boolean;
  irsaRunePulse?: boolean;
}

interface HybridSceneDef {
  /** 320x110 도트 배경 PNG (Vite 정적 에셋 URL) */
  bg: string;
  /** 배경 PNG 위 320x110 좌표계에 겹치는 SVG 오버레이 조각 */
  overlay: (ctx: SceneOverlayContext) => string;
}

// ── 야영지 / 길가 떠돌이 상인 오버레이 (전용 도트 PNG 위 나그네·이르사·불빛·눈송이) ──

function campSceneOverlay(ctx: SceneOverlayContext): string {
  const seated = ctx.showTraveler
    ? `${ctx.withIrsa ? irsaDotSprite(242, 86, ctx.irsaDown, ctx.night, Boolean(ctx.irsaRunePulse), true) : ""}${seatedTravelerDotSprite(146, 97, ctx.night)}`
    : "";
  return `
    <g class="overlay-camp">
      ${pointGlowOverlay(198, 72, 22, 14, false, "2.1s")}
      ${seated}
    </g>
    ${snowOverlay(ctx.night, "road", ctx.weather)}
  `;
}

function innIrsaOverlay(ctx: SceneOverlayContext): string {
  const irsa = ctx.withIrsa ? irsaDotSprite(232, 92, ctx.irsaDown, true, Boolean(ctx.irsaRunePulse), true) : "";
  const traveler = ctx.showTraveler ? seatedTravelerDotSprite(164, 94, true) : "";
  return `
    <g class="overlay-inn-irsa">
      ${pointGlowOverlay(201, 56, 26, 20, false, "2.2s")}
      ${irsa}${traveler}
    </g>
  `;
}

function roadShopSceneOverlay(ctx: SceneOverlayContext): string {
  return `
    <g class="overlay-road-shop">
      ${ctx.night ? pointGlowOverlay(214, 36, 14, 14, false, "2.5s") : ""}
      ${pointGlowOverlay(260, 82, 16, 12, false, "2.0s")}
    </g>
    ${snowOverlay(ctx.night, "road", ctx.weather)}
  `;
}

// ── 장면별 오버레이 조합 ──

const TOWN_OVERLAY_SPECS: Record<
  RegionId,
  {
    chimney: [number, number];
    windows: readonly [number, number, number, number][];
  }
> = {
  harbor: {
    chimney: [265, 7],
    windows: [
      [205, 54, 8, 10],
      [242, 55, 7, 10],
    ],
  },
  pines: {
    chimney: [216, 29],
    windows: [
      [161, 69, 9, 9],
      [198, 69, 9, 9],
    ],
  },
  bones: {
    chimney: [189, 15],
    windows: [
      [132, 72, 9, 10],
      [180, 72, 9, 10],
    ],
  },
  plateau: {
    chimney: [241, 41],
    windows: [
      [189, 82, 6, 9],
      [220, 82, 6, 9],
      [244, 82, 5, 9],
    ],
  },
};

function makeTownOverlay(region: RegionId) {
  const spec = TOWN_OVERLAY_SPECS[region];
  return (ctx: SceneOverlayContext): string => `
    ${ctx.night ? warmWindowsGlow(spec.windows) : ""}
    ${chimneySmoke(spec.chimney[0], spec.chimney[1], ctx.night)}
    ${snowOverlay(ctx.night, "town", ctx.weather)}
  `;
}

const ROAD_WALKER_POS: Record<RegionId, { traveler: [number, number]; irsa: [number, number] }> = {
  harbor: { traveler: [136, 98], irsa: [108, 100] },
  pines: { traveler: [144, 96], irsa: [116, 98] },
  bones: { traveler: [148, 98], irsa: [120, 100] },
  plateau: { traveler: [142, 98], irsa: [114, 100] },
};

function makeRoadOverlay(region: RegionId) {
  const pos = ROAD_WALKER_POS[region];
  return (ctx: SceneOverlayContext): string => {
    const walkers = ctx.showTraveler
      ? `${ctx.withIrsa ? irsaDotSprite(pos.irsa[0], pos.irsa[1], ctx.irsaDown, ctx.night, Boolean(ctx.irsaRunePulse)) : ""}${travelerDotSprite(pos.traveler[0], pos.traveler[1], ctx.night)}`
      : "";
    return `${walkers}${snowOverlay(ctx.night, "road", ctx.weather)}`;
  };
}

// ── 전체 하이브리드 장면 레지스트리 ──

const HYBRID_SCENES: Record<string, HybridSceneDef> = {
  // 야영지 · 길가 떠돌이 상인 (낮/밤)
  "camp:day": { bg: sceneBg("camp-day"), overlay: campSceneOverlay },
  "camp:night": { bg: sceneBg("camp-night"), overlay: campSceneOverlay },
  "road_shop:day": { bg: sceneBg("road-shop-day"), overlay: roadShopSceneOverlay },
  "road_shop:night": { bg: sceneBg("road-shop-night"), overlay: roadShopSceneOverlay },
  // 마을 4곳 × 낮/밤
  "town:harbor:day": { bg: sceneBg("harbor-town-day"), overlay: makeTownOverlay("harbor") },
  "town:harbor:night": { bg: sceneBg("harbor-town-night"), overlay: makeTownOverlay("harbor") },
  "town:pines:day": { bg: sceneBg("pines-town-day"), overlay: makeTownOverlay("pines") },
  "town:pines:night": { bg: sceneBg("pines-town-night"), overlay: makeTownOverlay("pines") },
  "town:bones:day": { bg: sceneBg("bones-town-day"), overlay: makeTownOverlay("bones") },
  "town:bones:night": { bg: sceneBg("bones-town-night"), overlay: makeTownOverlay("bones") },
  "town:plateau:day": { bg: sceneBg("plateau-town-day"), overlay: makeTownOverlay("plateau") },
  "town:plateau:night": { bg: sceneBg("plateau-town-night"), overlay: makeTownOverlay("plateau") },

  // 길 4곳 × 낮/밤
  "road:harbor:day": { bg: sceneBg("harbor-road-day"), overlay: makeRoadOverlay("harbor") },
  "road:harbor:night": { bg: sceneBg("harbor-road-night"), overlay: makeRoadOverlay("harbor") },
  "road:pines:day": { bg: sceneBg("pines-road-day"), overlay: makeRoadOverlay("pines") },
  "road:pines:night": { bg: sceneBg("pines-road-night"), overlay: makeRoadOverlay("pines") },
  "road:bones:day": { bg: sceneBg("bones-road-day"), overlay: makeRoadOverlay("bones") },
  "road:bones:night": { bg: sceneBg("bones-road-night"), overlay: makeRoadOverlay("bones") },
  "road:plateau:day": { bg: sceneBg("plateau-road-day"), overlay: makeRoadOverlay("plateau") },
  "road:plateau:night": { bg: sceneBg("plateau-road-night"), overlay: makeRoadOverlay("plateau") },

  // 지역 던전 4곳
  "dungeon:harbor": { bg: sceneBg("dungeon-harbor"), overlay: () => pointGlowOverlay(71, 53, 18, 16, false, "2.4s") },
  "dungeon:pines": { bg: sceneBg("dungeon-pines"), overlay: () => pointGlowOverlay(58, 43, 18, 16, false, "2.2s") },
  "dungeon:bones": {
    bg: sceneBg("dungeon-bones"),
    overlay: () => `${pointGlowOverlay(84, 34, 14, 14, true, "2.4s")}${pointGlowOverlay(234, 36, 14, 14, true, "2.9s")}`,
  },
  "dungeon:plateau": { bg: sceneBg("dungeon-plateau"), overlay: () => pointGlowOverlay(160, 18, 28, 12, true, "3.0s") },

  // 고정·숨은 장소 4곳 (야외 장소는 현재 날씨 반영)
  "place:hoarcliff_cave": {
    bg: sceneBg("place-hoarcliff-cave"),
    overlay: () => `${pointGlowOverlay(181, 44, 24, 20, true, "2.3s")}${pointGlowOverlay(172, 66, 16, 10, true, "2.8s")}`,
  },
  "place:sunken_light": {
    bg: sceneBg("place-sunken-light"),
    overlay: (ctx) => `${pointGlowOverlay(224, 24, 16, 10, false, "2.2s")}${snowOverlay(true, "town", ctx.weather)}`,
  },
  "place:struck_pine": {
    bg: sceneBg("place-struck-pine"),
    overlay: (ctx) => `${pointGlowOverlay(161, 84, 12, 14, true, "2.1s")}${snowOverlay(true, "road", ctx.weather)}`,
  },
  "place:skull_rift": {
    bg: sceneBg("place-skull-rift"),
    overlay: () => `${pointGlowOverlay(143, 52, 8, 6, true, "2.4s")}${pointGlowOverlay(177, 52, 8, 6, true, "2.8s")}`,
  },

  // 마을 실내 3곳
  "interior:shop": { bg: sceneBg("shop-town"), overlay: () => pointGlowOverlay(134, 48, 20, 16, false, "2.5s") },
  "interior:rune": {
    bg: sceneBg("shop-rune"),
    overlay: () =>
      `${pointGlowOverlay(98, 52, 12, 16, true, "2.6s")}${pointGlowOverlay(162, 50, 14, 16, false, "2.1s")}${pointGlowOverlay(223, 50, 12, 16, true, "2.9s")}`,
  },
  "interior:hall": { bg: sceneBg("hall-brotherhood"), overlay: () => pointGlowOverlay(160, 86, 22, 14, false, "2.1s") },

  // 메인 화면 · 프롤로그 3장
  "story:title": {
    bg: sceneBg("title-skarland"),
    overlay: () => `${pointGlowOverlay(200, 88, 18, 12, false, "2.2s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:0": {
    bg: sceneBg("prologue-0"),
    overlay: () => `${pointGlowOverlay(242, 18, 10, 8, false, "2.3s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:1": {
    bg: sceneBg("prologue-1"),
    overlay: () => `${pointGlowOverlay(266, 65, 14, 12, false, "2.4s")}${snowOverlay(true, "road")}`,
  },
  "story:prologue:2": { bg: sceneBg("prologue-2"), overlay: () => pointGlowOverlay(158, 49, 20, 16, false, "2.3s") },

  // 오프닝 장면
  "opening:hold": { bg: sceneBg("opening-hold"), overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "2.4s") },
  "opening:wreck": { bg: sceneBg("opening-wreck"), overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "2.0s") },
  "opening:ice": { bg: sceneBg("opening-ice"), overlay: () => snowOverlay(true, "road") },
  "opening:out": { bg: sceneBg("opening-out"), overlay: () => snowOverlay(false, "town") },

  // 여관 이르사 전용 장면
  "inn:irsa": { bg: sceneBg("saga-rumor"), overlay: innIrsaOverlay },

  // 메인 이야기 장면
  "saga:rumor": { bg: sceneBg("saga-rumor"), overlay: () => pointGlowOverlay(201, 56, 26, 20, false, "2.2s") },
  "saga:giant_bone": {
    bg: sceneBg("saga-giant-bone"),
    overlay: (ctx) =>
      `${pointGlowOverlay(161, 59, 24, 12, false, "2.1s")}${pointGlowOverlay(41, 25, 8, 10, true, "2.5s")}${pointGlowOverlay(278, 25, 8, 10, true, "2.9s")}${ctx.withIrsa ? irsaDotSprite(226, 94, ctx.irsaDown, true, Boolean(ctx.irsaRunePulse), true) : ""}`,
  },
};

export function campSceneKey(night: boolean): string {
  return `camp:${night ? "night" : "day"}`;
}

export function roadShopSceneKey(night: boolean): string {
  return `road_shop:${night ? "night" : "day"}`;
}

export function townSceneKey(region: RegionId, night: boolean): string {
  return `town:${region}:${night ? "night" : "day"}`;
}

export function roadSceneKey(region: RegionId, night: boolean): string {
  return `road:${region}:${night ? "night" : "day"}`;
}

export function dungeonSceneKey(region: RegionId, place?: string): string {
  if (place && HYBRID_SCENES[`place:${place}`]) return `place:${place}`;
  return `dungeon:${region}`;
}

export function lookupHybridScene(key: string): HybridSceneDef {
  return HYBRID_SCENES[key] ?? HYBRID_SCENES["town:pines:day"];
}

/** 배경 PNG + 320x110 SVG 오버레이를 하나의 .scene-layer 로 합성 */
export function wrapHybridScene(bgUrl: string, overlaySvgInner: string, label: string): string {
  return `<div class="scene-layer" role="img" aria-label="${label}"><img class="scene-bg" src="${bgUrl}" alt="" decoding="sync" draggable="false"/><svg viewBox="0 0 320 110" class="scene-svg scene-overlay" aria-hidden="true">${SCENE_GLOW_DEFS}${overlaySvgInner}</svg></div>`;
}

