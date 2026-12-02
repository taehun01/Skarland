// 07.5 전체 하이브리드 장면 레지스트리와 오버레이(창불·굴뚝 연기·모닥불·등불·잔잔한 눈송이·나그네/이르사·야영/길가상인).
// 모든 지역 마을·길(낮/밤), 던전 4곳, 고정 장소 3곳, 상점·룬새김이·회관, 야영·떠돌이 상인, 처음 화면·프롤로그·오프닝·메인 장면을
// 320x110 인덱스 PNG 배경 + 320x110 좌표계 SVG 오버레이로 합성한다.

import bonesRoadDayPng from "../assets/scenes/bones-road-day.png";
import bonesRoadNightPng from "../assets/scenes/bones-road-night.png";
import bonesTownDayPng from "../assets/scenes/bones-town-day.png";
import bonesTownNightPng from "../assets/scenes/bones-town-night.png";
import campDayPng from "../assets/scenes/camp-day.png";
import campNightPng from "../assets/scenes/camp-night.png";
import dungeonBonesPng from "../assets/scenes/dungeon-bones.png";
import dungeonHarborPng from "../assets/scenes/dungeon-harbor.png";
import dungeonPinesPng from "../assets/scenes/dungeon-pines.png";
import dungeonPlateauPng from "../assets/scenes/dungeon-plateau.png";
import hallBrotherhoodPng from "../assets/scenes/hall-brotherhood.png";
import harborRoadDayPng from "../assets/scenes/harbor-road-day.png";
import harborRoadNightPng from "../assets/scenes/harbor-road-night.png";
import harborTownDayPng from "../assets/scenes/harbor-town-day.png";
import harborTownNightPng from "../assets/scenes/harbor-town-night.png";
import openingHoldPng from "../assets/scenes/opening-hold.png";
import openingIcePng from "../assets/scenes/opening-ice.png";
import openingOutPng from "../assets/scenes/opening-out.png";
import openingWreckPng from "../assets/scenes/opening-wreck.png";
import pinesRoadDayPng from "../assets/scenes/pines-road-day.png";
import pinesRoadNightPng from "../assets/scenes/pines-road-night.png";
import pinesTownDayPng from "../assets/scenes/pines-town-day.png";
import pinesTownNightPng from "../assets/scenes/pines-town-night.png";
import placeSkullRiftPng from "../assets/scenes/place-skull-rift.png";
import placeStruckPinePng from "../assets/scenes/place-struck-pine.png";
import placeSunkenLightPng from "../assets/scenes/place-sunken-light.png";
import plateauRoadDayPng from "../assets/scenes/plateau-road-day.png";
import plateauRoadNightPng from "../assets/scenes/plateau-road-night.png";
import plateauTownDayPng from "../assets/scenes/plateau-town-day.png";
import plateauTownNightPng from "../assets/scenes/plateau-town-night.png";
import prologue0Png from "../assets/scenes/prologue-0.png";
import prologue1Png from "../assets/scenes/prologue-1.png";
import prologue2Png from "../assets/scenes/prologue-2.png";
import roadShopDayPng from "../assets/scenes/road-shop-day.png";
import roadShopNightPng from "../assets/scenes/road-shop-night.png";
import sagaGiantBonePng from "../assets/scenes/saga-giant-bone.png";
import sagaRumorPng from "../assets/scenes/saga-rumor.png";
import shopRunePng from "../assets/scenes/shop-rune.png";
import shopTownPng from "../assets/scenes/shop-town.png";
import titleSkarlandPng from "../assets/scenes/title-skarland.png";
import type { Weather } from "../core/weather";
import type { RegionId } from "../data/regions";

export interface SceneOverlayContext {
  night: boolean;
  weather: Weather;
  showTraveler: boolean;
  withIrsa: boolean;
  irsaDown: boolean;
}

export interface HybridSceneDef {
  /** 320x110 도트 배경 PNG (Vite 정적 에셋 URL) */
  bg: string;
  /** 배경 PNG 위 320x110 좌표계에 겹치는 SVG 오버레이 조각 */
  overlay: (ctx: SceneOverlayContext) => string;
}

type PixelPalette = Record<string, string>;

/** 문자열 픽셀맵을 1x1 단위 SVG <rect> 묶음으로 변환 (연속된 같은 색 가로 픽셀 병합) */
function pixelRows(rows: readonly string[], pal: PixelPalette, ox: number, oy: number, s = 1): string {
  let out = "";
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || ch === " ") {
        x++;
        continue;
      }
      const fill = pal[ch];
      if (!fill) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      out += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${run * s}" height="${s}" fill="${fill}"/>`;
      x += run;
    }
  }
  return out;
}

// ── 잔잔한 환경 오버레이 ──

/** 픽셀아트 감각으로 바람·지그재그를 타며 계단식 낙하하는 도트 눈송이 (맑음·잔눈·눈보라·눈폭풍) */
export function snowOverlay(night: boolean, variant: "town" | "road" = "road", weather: Weather = "snow"): string {
  if (weather === "clear") return "";
  if (weather === "blizzard") return blizzardOverlay(night);
  if (weather === "snowstorm") return snowstormOverlay(night);

  // [x, size(2=2x2 사각, 3=3x3 십자), path(a=우사선지그재그, b=바람우쏠림, c=넓은팔랑임, d=약한역풍), duration(s), delay(s)]
  const flakes: readonly [number, 2 | 3, "a" | "b" | "c" | "d", number, number][] =
    variant === "town"
      ? [
          [-10, 2, "b", 8.8, -1.5],
          [16, 2, "a", 9.6, -5.8],
          [44, 3, "c", 11.4, -2.4],
          [74, 2, "b", 8.4, -6.9],
          [104, 2, "d", 10.6, -3.7],
          [134, 3, "a", 11.2, -8.1],
          [164, 2, "c", 10.2, -0.9],
          [194, 2, "b", 9.0, -4.6],
          [222, 3, "a", 10.8, -7.2],
          [252, 2, "d", 11.6, -2.1],
          [278, 3, "c", 10.4, -6.3],
          [302, 2, "d", 9.4, -4.1],
          [60, 2, "a", 9.8, -8.9],
          [180, 2, "b", 8.6, -3.1],
        ]
      : [
          [-14, 2, "b", 8.4, -1.1],
          [18, 3, "a", 10.2, -5.2],
          [52, 2, "c", 11.0, -2.8],
          [82, 2, "b", 8.8, -7.4],
          [116, 3, "a", 10.6, -3.9],
          [148, 2, "d", 11.4, -8.6],
          [176, 3, "c", 10.8, -1.7],
          [208, 2, "b", 8.6, -6.1],
          [238, 3, "a", 10.4, -4.4],
          [268, 2, "b", 9.2, -7.9],
          [296, 2, "d", 9.8, -2.5],
          [96, 2, "c", 11.2, -9.3],
          [190, 2, "a", 9.6, -0.5],
          [254, 2, "d", 10.0, -5.7],
        ];

  const baseOpacity = night ? 0.68 : 0.48;
  const fill = night ? "#e2f2d6" : "#edf8e6";
  const items = flakes
    .map(([x, sz, path, dur, delay]) => {
      const cls = `scene-snow-${path}`;
      const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
      if (sz === 3) {
        return `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="1" width="3" height="1" fill="${fill}"/><rect x="${x + 1}" y="0" width="1" height="3" fill="${fill}"/></g>`;
      }
      return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${fill}" style="${style}"/>`;
    })
    .join("");
  return `<g class="overlay-snow overlay-snow-light" opacity="${baseOpacity}" aria-hidden="true">${items}</g>`;
}

/** 사선 바람을 타고 눈발이 가로지르는 눈보라 오버레이 */
function blizzardOverlay(night: boolean): string {
  // [x, size(1=2x1 작은알갱이, 2=2x2 굵은점, 3=사선눈줄기), path(a=강사선, b=급사선, c=거친돌풍), duration(s), delay(s)]
  // 사선 우측 이동을 감안해 x 를 음수(-110)부터 시작해 왼쪽 모서리까지 빈틈없이 채운다
  const flakes: readonly [number, 1 | 2 | 3, "a" | "b" | "c", number, number][] = [
    [-110, 3, "b", 2.1, -0.3],
    [-92, 2, "a", 2.5, -1.6],
    [-76, 1, "c", 2.9, -0.9],
    [-58, 3, "a", 2.2, -1.9],
    [-42, 2, "b", 2.0, -0.5],
    [-26, 1, "a", 2.8, -2.2],
    [-10, 3, "c", 2.3, -1.1],
    [4, 2, "b", 1.9, -0.2],
    [18, 1, "a", 2.7, -1.8],
    [32, 3, "a", 2.1, -0.7],
    [46, 2, "c", 2.6, -2.0],
    [60, 1, "b", 2.4, -1.3],
    [74, 3, "b", 1.8, -0.4],
    [88, 2, "a", 2.5, -1.7],
    [102, 1, "c", 3.0, -0.8],
    [116, 3, "a", 2.0, -1.5],
    [130, 2, "b", 2.2, -0.1],
    [144, 1, "a", 2.8, -2.3],
    [158, 3, "c", 2.3, -1.0],
    [172, 2, "b", 1.9, -1.6],
    [186, 1, "a", 2.6, -0.6],
    [200, 3, "a", 2.1, -1.9],
    [214, 2, "c", 2.5, -0.3],
    [228, 1, "b", 2.4, -1.4],
    [242, 3, "b", 1.9, -0.8],
    [256, 2, "a", 2.7, -2.1],
    [270, 1, "c", 2.9, -1.2],
    [284, 3, "a", 2.0, -0.5],
    [298, 2, "b", 2.2, -1.7],
    [-84, 2, "c", 2.4, -2.1],
    [-34, 3, "b", 1.9, -1.3],
    [24, 2, "a", 2.3, -0.9],
    [94, 3, "c", 2.2, -1.8],
    [152, 2, "b", 2.0, -0.7],
    [222, 3, "a", 2.1, -1.4],
    [276, 2, "c", 2.6, -0.2],
  ];

  // 바람 결을 보여 주는 얇은 가로·사선 돌풍 줄기 [x, y, w, duration(s), delay(s)]
  const gusts: readonly [number, number, number, number, number][] = [
    [-60, 16, 16, 1.8, -0.4],
    [-40, 38, 22, 1.5, -1.1],
    [-80, 62, 18, 1.9, -0.7],
    [-50, 84, 20, 1.6, -1.4],
    [-30, 98, 14, 1.7, -0.2],
  ];

  const baseOpacity = night ? 0.86 : 0.72;
  const bright = night ? "#e8fbff" : "#f4fcf0";
  const mid = night ? "#cbe4bf" : "#e2f2d6";
  const veil = night ? "#bceef7" : "#edf8e6";

  const items = flakes
    .map(([x, sz, path, dur, delay]) => {
      const cls = `scene-blizzard-${path}`;
      const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
      if (sz === 3) {
        return `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 1}" y="1" width="2" height="1" fill="${bright}"/></g>`;
      }
      if (sz === 2) {
        return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${bright}" style="${style}"/>`;
      }
      return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="1" fill="${mid}" opacity="0.72" style="${style}"/>`;
    })
    .join("");

  const windItems = gusts
    .map(
      ([x, y, w, dur, delay]) =>
        `<rect class="scene-snow scene-blizzard-wind" x="${x}" y="${y}" width="${w}" height="1" fill="${veil}" opacity="0.28" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
    )
    .join("");

  return `<g class="overlay-snow overlay-snow-blizzard" opacity="${baseOpacity}" aria-hidden="true"><rect x="0" y="0" width="320" height="110" fill="${veil}" opacity="${night ? 0.08 : 0.1}"/>${windItems}${items}</g>`;
}

/** 사선 강풍과 굵고 빽빽한 눈발이 화면을 휘몰아치는 눈폭풍 오버레이 */
function snowstormOverlay(night: boolean): string {
  // 강한 우사선 이동(최대 +230px)을 감안해 x 를 -210 부터 330 까지 160개 눈발로 촘촘히 채운다
  const STORM_FLAKE_COUNT = 160;
  const paths = ["a", "b", "c"] as const;
  const sizes = [4, 2, 3, 1, 3, 2, 4, 3, 1, 2] as const;

  // 화면을 가로지르는 빠른 돌풍 눈안개 줄기 [x, y, w, h, opacity, duration(s), delay(s)]
  const gusts: readonly [number, number, number, number, number, number, number][] = [
    [-90, 5, 32, 1, 0.44, 0.85, -0.15],
    [-70, 12, 46, 2, 0.36, 0.72, -0.48],
    [-110, 19, 36, 1, 0.5, 0.92, -0.29],
    [-50, 26, 28, 1, 0.52, 0.68, -0.41],
    [-60, 33, 52, 2, 0.34, 0.78, -0.64],
    [-100, 40, 38, 1, 0.48, 0.88, -0.07],
    [-80, 47, 48, 2, 0.38, 0.74, -0.52],
    [-120, 54, 34, 1, 0.46, 0.95, -0.33],
    [-85, 61, 30, 1, 0.5, 0.7, -0.11],
    [-70, 68, 46, 2, 0.36, 0.8, -0.69],
    [-95, 75, 40, 1, 0.46, 0.84, -0.24],
    [-65, 82, 50, 2, 0.35, 0.76, -0.57],
    [-115, 89, 34, 1, 0.48, 0.9, -0.38],
    [-75, 96, 44, 2, 0.36, 0.75, -0.19],
    [-90, 102, 32, 1, 0.44, 0.86, -0.61],
    [-55, 106, 28, 1, 0.46, 0.71, -0.04],
  ];

  const baseOpacity = night ? 0.96 : 0.9;
  const bright = night ? "#f0fcff" : "#ffffff";
  const mid = night ? "#d6f0e4" : "#edf8e6";
  const veil = night ? "#bceef7" : "#edf8e6";

  let items = "";
  for (let i = 0; i < STORM_FLAKE_COUNT; i++) {
    const x = -210 + Math.round((i / STORM_FLAKE_COUNT) * 540) + ((i * 7) % 11) - 5;
    const path = paths[(i * 5 + 1) % 3];
    const sz = sizes[(i * 3 + 2) % sizes.length];
    const dur = Number((0.72 + ((i * 37) % 17) * 0.04).toFixed(2));
    const delay = Number((-((((i * 53 + 11) % 100) / 100) * dur)).toFixed(2));
    const cls = `scene-storm-${path}`;
    const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
    if (sz === 4) {
      items += `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 2}" y="1" width="2" height="1" fill="${bright}"/><rect x="${x + 4}" y="2" width="2" height="1" fill="${mid}"/></g>`;
    } else if (sz === 3) {
      items += `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 2}" y="1" width="2" height="1" fill="${bright}"/></g>`;
    } else if (sz === 2) {
      items += `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${bright}" style="${style}"/>`;
    } else {
      items += `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="1" fill="${mid}" opacity="0.82" style="${style}"/>`;
    }
  }

  const windItems = gusts
    .map(
      ([x, y, w, h, op, dur, delay]) =>
        `<rect class="scene-snow scene-storm-wind" x="${x}" y="${y}" width="${w}" height="${h}" fill="${veil}" opacity="${op}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
    )
    .join("");

  return `<g class="overlay-snow overlay-snow-storm" opacity="${baseOpacity}" aria-hidden="true"><rect class="scene-snow scene-storm-veil" x="0" y="0" width="320" height="110" fill="${veil}" opacity="${night ? 0.14 : 0.18}"/>${windItems}${items}</g>`;
}

/** 굴뚝 위 도트 연기 흐름 (조금 더 도톰한 픽셀 구름 뭉치) */
function chimneySmoke(cx: number, topY: number, night: boolean): string {
  const c1 = night ? "#3b6948" : "#60906a";
  const c2 = night ? "#79a87e" : "#96bf95";
  const puffs: readonly [number, number, number, number][] = [
    [0, -2, 6.6, -0.4],
    [2, -5, 6.6, -2.6],
    [1, -3, 6.6, -4.8],
  ];
  const body = puffs
    .map(
      ([dx, dy, dur, delay]) => `
      <g class="scene-smoke-puff" style="animation-duration:${dur}s;animation-delay:${delay}s">
        <rect x="${cx + dx - 4}" y="${topY + dy - 3}" width="8" height="4" fill="${c1}"/>
        <rect x="${cx + dx - 3}" y="${topY + dy - 5}" width="6" height="2" fill="${c2}"/>
        <rect x="${cx + dx - 2}" y="${topY + dy - 2}" width="5" height="3" fill="${c2}" opacity="0.82"/>
        <rect x="${cx + dx - 2}" y="${topY + dy + 1}" width="4" height="1" fill="${c1}" opacity="0.72"/>
      </g>`
    )
    .join("");
  return `<g class="overlay-smoke" aria-hidden="true">${body}</g>`;
}

/** 공용 부드러운 원형 빛 그라데이션 정의 (네모 테두리 없이 배경 도트 위에 자연스럽게 번짐) */
const SCENE_GLOW_DEFS = `
  <defs>
    <radialGradient id="scene-glow-warm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff5c2" stop-opacity="0.58"/>
      <stop offset="32%" stop-color="#ffe282" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="#e8b648" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#e8b648" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="scene-glow-cool" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e8fbff" stop-opacity="0.58"/>
      <stop offset="32%" stop-color="#bceef7" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="#78c2d4" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#488fa0" stop-opacity="0"/>
    </radialGradient>
  </defs>
`;

/** 따뜻한 창불 깜빡임 (창틀 안쪽 빛 + 바깥은 부드러운 원형 번짐) */
function warmWindowsGlow(boxes: readonly [number, number, number, number][]): string {
  const inner = boxes
    .map(([x, y, w, h], i) => {
      const dur = i % 2 === 0 ? "2.4s" : "2.9s";
      const delay = i % 2 === 0 ? "0s" : "-1.1s";
      const padX = Math.max(8, Math.round(w * 1.1));
      const padY = Math.max(7, Math.round(h * 0.9));
      return `
        <g class="scene-win-glow" style="animation-duration:${dur};animation-delay:${delay}">
          <rect x="${x - padX}" y="${y - padY}" width="${w + padX * 2}" height="${h + padY * 2}" fill="url(#scene-glow-warm)"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe282" opacity="0.28"/>
        </g>
      `;
    })
    .join("");
  return `<g class="overlay-windows" aria-hidden="true">${inner}</g>`;
}

/** 등불/화로/마법빛 단일 광원 (부드러운 원형 빛 번짐 + 미세 도트 불티/마법 입자) */
function pointGlowOverlay(cx: number, cy: number, rx: number, ry: number, cool = false, dur = "2.4s"): string {
  const grad = cool ? "url(#scene-glow-cool)" : "url(#scene-glow-warm)";
  const sparkA = cool ? "#e8fbff" : "#fff5c2";
  const sparkB = cool ? "#78c2d4" : "#ffe282";
  const spreadX = Math.max(4, Math.round(rx * 0.45));
  const spreadY = Math.max(3, Math.round(ry * 0.35));
  return `
    <g aria-hidden="true">
      <g class="scene-win-glow" style="animation-duration:${dur}">
        <rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" fill="${grad}"/>
      </g>
      <rect class="scene-spark" x="${cx - Math.round(spreadX * 0.6)}" y="${cy - Math.round(spreadY * 0.4)}" width="1" height="1" fill="${sparkA}" style="animation-duration:2.2s;animation-delay:-0.3s"/>
      <rect class="scene-spark" x="${cx + Math.round(spreadX * 0.5)}" y="${cy - Math.round(spreadY * 0.2)}" width="1" height="1" fill="${sparkB}" style="animation-duration:2.7s;animation-delay:-1.4s"/>
      <rect class="scene-spark" x="${cx}" y="${cy - Math.round(spreadY * 0.7)}" width="1" height="1" fill="${sparkA}" style="animation-duration:1.9s;animation-delay:-0.9s"/>
    </g>
  `;
}

// ── 07.5 화풍 나그네 & 이르사 도트 실루엣 (배경 숲 톤과 부드럽게 섞이는 명암) ──

const TRAVELER_DOT_MAP = [
  "....oooo....oo",
  "...orHHro..oYo",
  "..oHHHHHho.oGo",
  "..oHssssho..oo",
  "..oHseHsho..ow",
  "...oHccHo...ow",
  "..oorCCroo..ow",
  ".okdCCCCdko.ow",
  ".okdCCbCdko.ow",
  ".okdCCCCdoo.ow",
  ".ookCCCCcoo.ow",
  "..ooCCCCcoooow",
  "...oCCCCco..ow",
  "...oCCCcco..ow",
  "...oPPooPo..ow",
  "...oPPooPo..ow",
  "...oPP..Po..ow",
  "...oPP..Po..ow",
  "...oPP..Po..ow",
  "...odd..do..ow",
  "..oddo.oddo.oo",
  "..ooo...ooo...",
];

const SEATED_TRAVELER_MAP = [
  "....oooo......",
  "...orHHro.....",
  "..oHHHHHho....",
  "..oHssssho....",
  "..oHseHsho....",
  "..oorCCroo....",
  ".okdCCCCdko...",
  ".okdCCbCdko...",
  ".okdCCCCdoo...",
  "..ooCCCCcoo...",
  "...oPPPPPPoo..",
  "...oPPPPPPPo..",
  "...odddooodo..",
  "...oooo..ooo..",
];

const IRSA_STAND_MAP = [
  ".....ooo......",
  "...ooSSSoo....",
  "..oSSSHSSSo...",
  "..oSSHssSSo...",
  ".oSSSsseSSo...",
  ".oSSSoHHSoo...",
  ".oSSorCCro....",
  ".oSSoCCCCo....",
  ".oSSoCbbCo....",
  ".oSSoCCCCo....",
  ".oSSoCCCCo....",
  ".oSIoCCCCo....",
  "..oSoCCCCo....",
  "..o.oCCCco....",
  "....oPPoPo....",
  "....oPPoPo....",
  "....oPP.Po....",
  "....oPP.Po....",
  "....oPP.Po....",
  "....odd.do....",
  "...oddo.ddo...",
  "...ooo..ooo...",
];

const IRSA_DOWN_MAP = [
  ".....ooo......",
  "...ooSSSoo....",
  "..oSSSHSSSo...",
  "..oSSHssSSo...",
  ".oSSSsseSSo...",
  ".oSSorCCroo...",
  ".oSSoCCCCCo...",
  ".oSSoCCbCCo...",
  ".oSSoCCCCCo...",
  ".oSIoCCCCco...",
  "..oSoCCCCco...",
  "...ooPPPPPoo..",
  "...oPPPPPPPo..",
  "...odddooodo..",
  "...oooo..ooo..",
  "..............",
];

function travelerPalette(night: boolean): PixelPalette {
  return night
    ? {
        o: "#0f2216",
        h: "#152e1e",
        H: "#244930",
        r: "#60906a",
        s: "#79a87e",
        e: "#152e1e",
        c: "#152e1e",
        C: "#244930",
        d: "#0f2216",
        k: "#2b3821",
        b: "#805a22",
        P: "#152e1e",
        w: "#3d4d30",
        Y: "#ffe282",
        G: "#bd8630",
      }
    : {
        o: "#1c3b27",
        h: "#244930",
        H: "#3b6948",
        r: "#96bf95",
        s: "#96bf95",
        e: "#1c3b27",
        c: "#244930",
        C: "#3b6948",
        d: "#1c3b27",
        k: "#3d4d30",
        b: "#805a22",
        P: "#244930",
        w: "#4b5c3a",
        Y: "#cbe4bf",
        G: "#79a87e",
      };
}

/** 07.5 화풍 나그네 실루엣 (발밑 중심 x, y 기준 — 배경 숲 톤과 자연스럽게 섞이는 부드러운 명암) */
export function travelerDotSprite(x: number, y: number, night: boolean): string {
  const pal = travelerPalette(night);
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 21);
  const shadowFill = night ? "#0f2216" : "#60906a";
  const shadowOp = night ? "0.48" : "0.38";
  const lanternHalo = night
    ? `<rect x="${ox + 10}" y="${oy - 1}" width="5" height="5" fill="#e8b648" opacity="0.22"/>`
    : "";
  return `
    <g class="player-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="12" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
      <rect x="${x - 4}" y="${y + 2}" width="8" height="1" fill="${shadowFill}" opacity="${night ? "0.32" : "0.24"}"/>
      ${lanternHalo}
      ${pixelRows(TRAVELER_DOT_MAP, pal, ox, oy, 1)}
    </g>
  `;
}

/** 07.5 화풍 모닥불 앞 앉은 나그네 */
export function seatedTravelerDotSprite(x: number, y: number, night: boolean): string {
  const pal = travelerPalette(night);
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 13);
  const shadowFill = night ? "#0f2216" : "#60906a";
  return `
    <g class="player-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="13" height="2" fill="${shadowFill}" opacity="${night ? "0.48" : "0.38"}"/>
      ${pixelRows(SEATED_TRAVELER_MAP, pal, ox, oy, 1)}
    </g>
  `;
}

/** 07.5 화풍 이르사 실루엣 (발밑 중심 x, y 기준, 지침 상태 포함 — 배경에 자연스럽게 녹아드는 톤) */
export function irsaDotSprite(x: number, y: number, down: boolean, night: boolean): string {
  const pal: PixelPalette = night
    ? {
        o: "#0f2216",
        S: "#96bf95",
        H: "#60906a",
        I: "#b3d3ac",
        P: "#152e1e",
        s: "#79a87e",
        e: "#152e1e",
        r: "#60906a",
        c: "#152e1e",
        C: "#2e573b",
        b: "#4b7b57",
        d: "#0f2216",
      }
    : {
        o: "#1c3b27",
        S: "#b3d3ac",
        H: "#79a87e",
        I: "#cbe4bf",
        P: "#244930",
        s: "#96bf95",
        e: "#1c3b27",
        r: "#79a87e",
        c: "#244930",
        C: "#3b6948",
        b: "#60906a",
        d: "#1c3b27",
      };
  const shadowFill = night ? "#0f2216" : "#60906a";
  const shadowOp = night ? "0.48" : "0.38";
  if (down) {
    const ox = Math.round(x - 6);
    const oy = Math.round(y - 14);
    return `
      <g class="ally-sprite down" opacity="${night ? "0.92" : "0.89"}">
        <rect x="${x - 7}" y="${y}" width="14" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
        ${pixelRows(IRSA_DOWN_MAP, pal, ox, oy, 1)}
        <rect class="scene-breath" x="${ox + 10}" y="${oy + 2}" width="2" height="1" fill="#bceef7" opacity="0.62"/>
        <rect class="scene-breath" x="${ox + 12}" y="${oy + 1}" width="1" height="1" fill="#e2f2d6" opacity="0.44"/>
      </g>
    `;
  }
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 21);
  return `
    <g class="ally-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="12" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
      <rect x="${x - 4}" y="${y + 2}" width="8" height="1" fill="${shadowFill}" opacity="${night ? "0.32" : "0.24"}"/>
      ${pixelRows(IRSA_STAND_MAP, pal, ox, oy, 1)}
    </g>
  `;
}

// ── 야영지 / 길가 떠돌이 상인 오버레이 (전용 도트 PNG 위 나그네·이르사·불빛·눈송이) ──

function campSceneOverlay(ctx: SceneOverlayContext): string {
  const seated = ctx.showTraveler
    ? `${ctx.withIrsa ? irsaDotSprite(244, 78, ctx.irsaDown, ctx.night) : ""}${seatedTravelerDotSprite(146, 97, ctx.night)}`
    : "";
  return `
    <g class="overlay-camp">
      ${pointGlowOverlay(198, 72, 22, 14, false, "2.1s")}
      ${seated}
    </g>
    ${snowOverlay(ctx.night, "road", ctx.weather)}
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
  harbor: { traveler: [132, 96], irsa: [110, 98] },
  pines: { traveler: [140, 94], irsa: [118, 96] },
  bones: { traveler: [144, 96], irsa: [122, 98] },
  plateau: { traveler: [138, 96], irsa: [116, 98] },
};

function makeRoadOverlay(region: RegionId) {
  const pos = ROAD_WALKER_POS[region];
  return (ctx: SceneOverlayContext): string => {
    const walkers = ctx.showTraveler
      ? `${ctx.withIrsa ? irsaDotSprite(pos.irsa[0], pos.irsa[1], ctx.irsaDown, ctx.night) : ""}${travelerDotSprite(pos.traveler[0], pos.traveler[1], ctx.night)}`
      : "";
    return `${walkers}${snowOverlay(ctx.night, "road", ctx.weather)}`;
  };
}

// ── 전체 하이브리드 장면 레지스트리 ──

const HYBRID_SCENES: Record<string, HybridSceneDef> = {
  // 야영지 · 길가 떠돌이 상인 (낮/밤)
  "camp:day": { bg: campDayPng, overlay: campSceneOverlay },
  "camp:night": { bg: campNightPng, overlay: campSceneOverlay },
  "road_shop:day": { bg: roadShopDayPng, overlay: roadShopSceneOverlay },
  "road_shop:night": { bg: roadShopNightPng, overlay: roadShopSceneOverlay },
  // 마을 4곳 × 낮/밤
  "town:harbor:day": { bg: harborTownDayPng, overlay: makeTownOverlay("harbor") },
  "town:harbor:night": { bg: harborTownNightPng, overlay: makeTownOverlay("harbor") },
  "town:pines:day": { bg: pinesTownDayPng, overlay: makeTownOverlay("pines") },
  "town:pines:night": { bg: pinesTownNightPng, overlay: makeTownOverlay("pines") },
  "town:bones:day": { bg: bonesTownDayPng, overlay: makeTownOverlay("bones") },
  "town:bones:night": { bg: bonesTownNightPng, overlay: makeTownOverlay("bones") },
  "town:plateau:day": { bg: plateauTownDayPng, overlay: makeTownOverlay("plateau") },
  "town:plateau:night": { bg: plateauTownNightPng, overlay: makeTownOverlay("plateau") },

  // 길 4곳 × 낮/밤
  "road:harbor:day": { bg: harborRoadDayPng, overlay: makeRoadOverlay("harbor") },
  "road:harbor:night": { bg: harborRoadNightPng, overlay: makeRoadOverlay("harbor") },
  "road:pines:day": { bg: pinesRoadDayPng, overlay: makeRoadOverlay("pines") },
  "road:pines:night": { bg: pinesRoadNightPng, overlay: makeRoadOverlay("pines") },
  "road:bones:day": { bg: bonesRoadDayPng, overlay: makeRoadOverlay("bones") },
  "road:bones:night": { bg: bonesRoadNightPng, overlay: makeRoadOverlay("bones") },
  "road:plateau:day": { bg: plateauRoadDayPng, overlay: makeRoadOverlay("plateau") },
  "road:plateau:night": { bg: plateauRoadNightPng, overlay: makeRoadOverlay("plateau") },

  // 지역 던전 4곳
  "dungeon:harbor": { bg: dungeonHarborPng, overlay: () => pointGlowOverlay(71, 53, 18, 16, false, "2.4s") },
  "dungeon:pines": { bg: dungeonPinesPng, overlay: () => pointGlowOverlay(58, 43, 18, 16, false, "2.2s") },
  "dungeon:bones": {
    bg: dungeonBonesPng,
    overlay: () => `${pointGlowOverlay(84, 34, 14, 14, true, "2.4s")}${pointGlowOverlay(234, 36, 14, 14, true, "2.9s")}`,
  },
  "dungeon:plateau": { bg: dungeonPlateauPng, overlay: () => pointGlowOverlay(160, 18, 28, 12, true, "3.0s") },

  // 고정·숨은 장소 3곳 (야외 장소는 현재 날씨 반영)
  "place:sunken_light": {
    bg: placeSunkenLightPng,
    overlay: (ctx) => `${pointGlowOverlay(224, 24, 16, 10, false, "2.2s")}${snowOverlay(true, "town", ctx.weather)}`,
  },
  "place:struck_pine": {
    bg: placeStruckPinePng,
    overlay: (ctx) => `${pointGlowOverlay(161, 84, 12, 14, true, "2.1s")}${snowOverlay(true, "road", ctx.weather)}`,
  },
  "place:skull_rift": {
    bg: placeSkullRiftPng,
    overlay: () => `${pointGlowOverlay(143, 52, 8, 6, true, "2.4s")}${pointGlowOverlay(177, 52, 8, 6, true, "2.8s")}`,
  },

  // 마을 실내 3곳
  "interior:shop": { bg: shopTownPng, overlay: () => pointGlowOverlay(134, 48, 20, 16, false, "2.5s") },
  "interior:rune": {
    bg: shopRunePng,
    overlay: () =>
      `${pointGlowOverlay(98, 52, 12, 16, true, "2.6s")}${pointGlowOverlay(162, 50, 14, 16, false, "2.1s")}${pointGlowOverlay(223, 50, 12, 16, true, "2.9s")}`,
  },
  "interior:hall": { bg: hallBrotherhoodPng, overlay: () => pointGlowOverlay(160, 86, 22, 14, false, "2.1s") },

  // 메인 화면 · 프롤로그 3장
  "story:title": {
    bg: titleSkarlandPng,
    overlay: () => `${pointGlowOverlay(200, 88, 18, 12, false, "2.2s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:0": {
    bg: prologue0Png,
    overlay: () => `${pointGlowOverlay(242, 18, 10, 8, false, "2.3s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:1": {
    bg: prologue1Png,
    overlay: () => `${pointGlowOverlay(266, 65, 14, 12, false, "2.4s")}${snowOverlay(true, "road")}`,
  },
  "story:prologue:2": { bg: prologue2Png, overlay: () => pointGlowOverlay(158, 49, 20, 16, false, "2.3s") },

  // 오프닝 장면
  "opening:hold": { bg: openingHoldPng, overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "2.4s") },
  "opening:wreck": { bg: openingWreckPng, overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "2.0s") },
  "opening:ice": { bg: openingIcePng, overlay: () => snowOverlay(true, "road") },
  "opening:out": { bg: openingOutPng, overlay: () => snowOverlay(false, "town") },

  // 메인 이야기 장면
  "saga:rumor": { bg: sagaRumorPng, overlay: () => pointGlowOverlay(201, 56, 26, 20, false, "2.2s") },
  "saga:giant_bone": {
    bg: sagaGiantBonePng,
    overlay: () =>
      `${pointGlowOverlay(161, 59, 24, 12, false, "2.1s")}${pointGlowOverlay(41, 25, 8, 10, true, "2.5s")}${pointGlowOverlay(278, 25, 8, 10, true, "2.9s")}`,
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
