// 07.5 전체 하이브리드 장면 레지스트리와 오버레이(창불·굴뚝 연기·모닥불·등불·잔잔한 눈송이·나그네/이르사·야영/길가상인).
// 모든 지역 마을·길(낮/밤), 던전 4곳, 고정 장소 3곳, 상점·룬새김이·회관, 야영·떠돌이 상인, 처음 화면·프롤로그·오프닝·메인 장면을
// 320x110 인덱스 PNG 배경 + 320x110 좌표계 SVG 오버레이로 합성한다.

import bonesRoadDayPng from "../assets/scenes/bones-road-day.png";
import bonesRoadNightPng from "../assets/scenes/bones-road-night.png";
import bonesTownDayPng from "../assets/scenes/bones-town-day.png";
import bonesTownNightPng from "../assets/scenes/bones-town-night.png";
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
import sagaGiantBonePng from "../assets/scenes/saga-giant-bone.png";
import sagaRumorPng from "../assets/scenes/saga-rumor.png";
import shopRunePng from "../assets/scenes/shop-rune.png";
import shopTownPng from "../assets/scenes/shop-town.png";
import titleSkarlandPng from "../assets/scenes/title-skarland.png";
import type { RegionId } from "../data/regions";

export interface SceneOverlayContext {
  night: boolean;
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

/** 잔잔하게 내리는 도트 눈송이 (밤은 선명하게, 낮은 은은하게 강도 조절) */
export function snowOverlay(night: boolean, variant: "town" | "road" = "road"): string {
  const flakes: readonly [number, number, number, number, number][] =
    variant === "town"
      ? [
          [18, 6, 1, 11.5, -2.1],
          [52, 14, 2, 13.0, -7.4],
          [86, 4, 1, 10.5, -4.8],
          [116, 18, 1, 12.8, -9.2],
          [148, 8, 2, 14.2, -1.6],
          [182, 12, 1, 11.2, -6.5],
          [238, 6, 1, 12.4, -3.7],
          [268, 16, 2, 13.6, -8.9],
          [298, 10, 1, 10.8, -5.2],
          [38, 30, 1, 12.0, -10.3],
          [134, 26, 1, 13.4, -4.1],
          [254, 28, 1, 11.8, -0.9],
        ]
      : [
          [28, 8, 1, 11.8, -1.5],
          [68, 14, 2, 13.5, -6.2],
          [104, 6, 1, 10.8, -3.4],
          [136, 16, 1, 12.6, -8.8],
          [164, 10, 2, 14.0, -2.7],
          [194, 4, 1, 11.4, -7.1],
          [228, 18, 1, 13.2, -4.9],
          [264, 8, 2, 12.2, -9.6],
          [294, 14, 1, 10.6, -5.8],
          [88, 28, 1, 12.9, -10.1],
          [152, 24, 1, 11.6, -0.8],
          [214, 26, 1, 13.8, -6.7],
        ];

  const baseOpacity = night ? 0.52 : 0.32;
  const fill = night ? "#e2f2d6" : "#edf8e6";
  const items = flakes
    .map(([x, y, sz, dur, delay], idx) => {
      const cls = idx % 2 === 0 ? "scene-snow-a" : "scene-snow-b";
      return `<rect class="scene-snow ${cls}" x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${fill}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`;
    })
    .join("");
  return `<g class="overlay-snow" opacity="${baseOpacity}" aria-hidden="true">${items}</g>`;
}

/** 굴뚝 위 도트 연기 흐름 */
function chimneySmoke(cx: number, topY: number, night: boolean): string {
  const c1 = night ? "#3b6948" : "#60906a";
  const c2 = night ? "#60906a" : "#79a87e";
  const puffs: readonly [number, number, number, number][] = [
    [0, -2, 7.2, -0.4],
    [1, -4, 7.2, -2.8],
    [2, -3, 7.2, -5.2],
  ];
  const body = puffs
    .map(
      ([dx, dy, dur, delay]) => `
      <g class="scene-smoke-puff" style="animation-duration:${dur}s;animation-delay:${delay}s">
        <rect x="${cx + dx - 2}" y="${topY + dy - 2}" width="5" height="3" fill="${c1}"/>
        <rect x="${cx + dx - 1}" y="${topY + dy - 3}" width="3" height="1" fill="${c2}"/>
        <rect x="${cx + dx - 1}" y="${topY + dy - 1}" width="3" height="2" fill="${c2}" opacity="0.7"/>
      </g>`
    )
    .join("");
  return `<g class="overlay-smoke" aria-hidden="true">${body}</g>`;
}

/** 따뜻한 창불 미세 깜빡임 (실측 창문 사각형 목록) */
function warmWindowsGlow(boxes: readonly [number, number, number, number][]): string {
  const inner = boxes
    .map(([x, y, w, h], i) => {
      const dur = i % 2 === 0 ? "3.8s" : "4.4s";
      const delay = i % 2 === 0 ? "0s" : "-1.7s";
      return `
        <g class="scene-win-glow" style="animation-duration:${dur};animation-delay:${delay}">
          <rect x="${x - 2}" y="${y - 1}" width="${w + 4}" height="${h + 3}" fill="#e8b648" opacity="0.14"/>
          <rect x="${x - 1}" y="${y + h - 1}" width="${w + 2}" height="3" fill="#bd8630" opacity="0.16"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe282" opacity="0.22"/>
        </g>
      `;
    })
    .join("");
  return `<g class="overlay-windows" aria-hidden="true">${inner}</g>`;
}

/** 등불/화로/마법빛 단일 광원 미세 깜빡임 */
function pointGlowOverlay(cx: number, cy: number, rx: number, ry: number, cool = false, dur = "3.6s"): string {
  const cOuter = cool ? "#488fa0" : "#e8b648";
  const cInner = cool ? "#bceef7" : "#ffe282";
  return `
    <g class="scene-win-glow" style="animation-duration:${dur}" aria-hidden="true">
      <rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" fill="${cOuter}" opacity="0.14"/>
      <rect x="${cx - Math.max(2, Math.round(rx * 0.45))}" y="${cy - Math.max(2, Math.round(ry * 0.45))}" width="${Math.max(4, Math.round(rx * 0.9))}" height="${Math.max(4, Math.round(ry * 0.9))}" fill="${cInner}" opacity="0.24"/>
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

// ── 야영지 / 길가 떠돌이 상인 도트 오버레이 (지역별 실제 길 PNG 위에 합성) ──

function campfireOverlay(x: number, y: number, night: boolean): string {
  return `
    <g class="overlay-campfire" aria-hidden="true">
      <rect x="${x - 16}" y="${y - 4}" width="32" height="14" fill="#e8b648" opacity="${night ? "0.2" : "0.1"}"/>
      <rect x="${x - 10}" y="${y + 4}" width="20" height="4" fill="#2b3821"/>
      <rect x="${x - 8}" y="${y + 6}" width="16" height="3" fill="#152e1e"/>
      <rect x="${x - 6}" y="${y - 2}" width="12" height="6" fill="#bd8630" class="flame"/>
      <rect x="${x - 4}" y="${y - 6}" width="8" height="8" fill="#e8b648" class="flame"/>
      <rect x="${x - 2}" y="${y - 4}" width="4" height="4" fill="#fff5c2" class="flame"/>
    </g>
  `;
}

export function campOverlay(ctx: SceneOverlayContext): string {
  const dark = ctx.night;
  const tentBody = dark ? "#1c3b27" : "#3b6948";
  const tentLight = dark ? "#2e573b" : "#60906a";
  const tentSnow = dark ? "#96bf95" : "#cbe4bf";
  const tentDoor = "#0a180f";
  return `
    <g class="overlay-camp">
      <!-- 눈 덮인 작은 여행자 천막 -->
      <rect x="36" y="88" width="76" height="4" fill="#0f2216" opacity="${dark ? "0.52" : "0.34"}"/>
      <polygon points="36,89 74,52 112,89" fill="${tentBody}"/>
      <polygon points="36,89 74,52 74,89" fill="${tentLight}"/>
      <polygon points="44,81 74,52 104,81 98,81 74,58 50,81" fill="${tentSnow}"/>
      <polygon points="60,89 74,64 88,89" fill="${tentDoor}"/>
      <rect x="73" y="48" width="2" height="6" fill="#3d4d30"/>
      <!-- 모닥불 앞 쉬는 나그네 & 이르사 -->
      ${seatedTravelerDotSprite(136, 92, dark)}
      ${campfireOverlay(172, 86, dark)}
      ${ctx.withIrsa ? irsaDotSprite(208, 92, ctx.irsaDown, dark) : ""}
    </g>
    ${snowOverlay(dark, "road")}
  `;
}

export function roadShopOverlay(ctx: SceneOverlayContext): string {
  const dark = ctx.night;
  const wood = dark ? "#2b3821" : "#3d4d30";
  const woodHi = dark ? "#3d4d30" : "#546642";
  const canopy = dark ? "#244930" : "#3b6948";
  const canopyHi = dark ? "#3b6948" : "#60906a";
  return `
    <g class="overlay-road-shop">
      <rect x="86" y="88" width="136" height="4" fill="#0f2216" opacity="${dark ? "0.52" : "0.34"}"/>
      <!-- 길가 짐수레와 천막 -->
      <rect x="98" y="48" width="112" height="40" fill="#0f2216" opacity="0.92"/>
      <polygon points="88,50 154,30 220,50" fill="${canopy}"/>
      <polygon points="96,50 154,34 212,50" fill="${canopyHi}"/>
      <rect x="98" y="50" width="4" height="38" fill="${wood}"/>
      <rect x="206" y="50" width="4" height="38" fill="${wood}"/>
      <!-- 매달린 따뜻한 등불 -->
      <rect x="198" y="53" width="6" height="8" fill="#e8b648"/>
      <rect x="200" y="55" width="2" height="4" fill="#fff5c2"/>
      ${pointGlowOverlay(201, 57, 16, 12, false, "3.8s")}
      <!-- 펼쳐 놓은 짐 보따리·궤짝·물약 -->
      <rect x="110" y="72" width="24" height="14" fill="${wood}"/>
      <rect x="112" y="74" width="20" height="3" fill="${woodHi}"/>
      <rect x="138" y="76" width="18" height="10" fill="${woodHi}"/>
      <rect x="160" y="78" width="16" height="8" fill="#bd8630"/>
      <rect x="116" y="66" width="5" height="6" fill="#e8b648"/>
      <rect x="124" y="66" width="5" height="6" fill="#78c2d4"/>
      <!-- 수레 바퀴 -->
      <circle cx="90" cy="84" r="9" fill="none" stroke="${woodHi}" stroke-width="3"/>
      <circle cx="90" cy="84" r="2" fill="#96bf95"/>
      <!-- 길가 작은 화로 -->
      ${campfireOverlay(244, 86, dark)}
    </g>
    ${snowOverlay(dark, "road")}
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
    ${snowOverlay(ctx.night, "town")}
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
    return `${walkers}${snowOverlay(ctx.night, "road")}`;
  };
}

// ── 전체 하이브리드 장면 레지스트리 ──

export const ROAD_BG_BY_REGION: Record<RegionId, { day: string; night: string }> = {
  harbor: { day: harborRoadDayPng, night: harborRoadNightPng },
  pines: { day: pinesRoadDayPng, night: pinesRoadNightPng },
  bones: { day: bonesRoadDayPng, night: bonesRoadNightPng },
  plateau: { day: plateauRoadDayPng, night: plateauRoadNightPng },
};

const HYBRID_SCENES: Partial<Record<string, HybridSceneDef>> = {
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
  "dungeon:harbor": { bg: dungeonHarborPng, overlay: () => pointGlowOverlay(71, 53, 18, 16, false, "3.8s") },
  "dungeon:pines": { bg: dungeonPinesPng, overlay: () => pointGlowOverlay(58, 43, 18, 16, false, "3.6s") },
  "dungeon:bones": {
    bg: dungeonBonesPng,
    overlay: () => `${pointGlowOverlay(84, 34, 14, 14, true, "4.0s")}${pointGlowOverlay(234, 36, 14, 14, true, "4.5s")}`,
  },
  "dungeon:plateau": { bg: dungeonPlateauPng, overlay: () => pointGlowOverlay(160, 18, 28, 12, true, "5.0s") },

  // 고정·숨은 장소 3곳
  "place:sunken_light": {
    bg: placeSunkenLightPng,
    overlay: () => `${pointGlowOverlay(224, 24, 16, 10, false, "3.6s")}${snowOverlay(true, "town")}`,
  },
  "place:struck_pine": {
    bg: placeStruckPinePng,
    overlay: () => `${pointGlowOverlay(161, 84, 12, 14, true, "3.2s")}${snowOverlay(true, "road")}`,
  },
  "place:skull_rift": {
    bg: placeSkullRiftPng,
    overlay: () => `${pointGlowOverlay(143, 52, 8, 6, true, "3.8s")}${pointGlowOverlay(177, 52, 8, 6, true, "4.3s")}`,
  },

  // 마을 실내 3곳
  "interior:shop": { bg: shopTownPng, overlay: () => pointGlowOverlay(134, 48, 20, 16, false, "4.0s") },
  "interior:rune": {
    bg: shopRunePng,
    overlay: () =>
      `${pointGlowOverlay(98, 52, 12, 16, true, "4.2s")}${pointGlowOverlay(162, 50, 14, 16, false, "3.5s")}${pointGlowOverlay(223, 50, 12, 16, true, "4.6s")}`,
  },
  "interior:hall": { bg: hallBrotherhoodPng, overlay: () => pointGlowOverlay(160, 86, 22, 14, false, "3.4s") },

  // 메인 화면 · 프롤로그 3장
  "story:title": {
    bg: titleSkarlandPng,
    overlay: () => `${pointGlowOverlay(200, 88, 18, 12, false, "3.4s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:0": {
    bg: prologue0Png,
    overlay: () => `${pointGlowOverlay(242, 18, 10, 8, false, "3.6s")}${snowOverlay(true, "town")}`,
  },
  "story:prologue:1": {
    bg: prologue1Png,
    overlay: () => `${pointGlowOverlay(266, 65, 14, 12, false, "3.8s")}${snowOverlay(true, "road")}`,
  },
  "story:prologue:2": { bg: prologue2Png, overlay: () => pointGlowOverlay(158, 49, 20, 16, false, "3.6s") },

  // 오프닝 장면
  "opening:hold": { bg: openingHoldPng, overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "3.8s") },
  "opening:wreck": { bg: openingWreckPng, overlay: () => pointGlowOverlay(104, 38, 18, 14, false, "3.2s") },
  "opening:ice": { bg: openingIcePng, overlay: () => snowOverlay(true, "road") },
  "opening:out": { bg: openingOutPng, overlay: () => snowOverlay(false, "town") },

  // 메인 이야기 장면
  "saga:rumor": { bg: sagaRumorPng, overlay: () => pointGlowOverlay(201, 56, 26, 20, false, "3.4s") },
  "saga:giant_bone": {
    bg: sagaGiantBonePng,
    overlay: () =>
      `${pointGlowOverlay(161, 59, 24, 12, false, "3.2s")}${pointGlowOverlay(41, 25, 8, 10, true, "4.0s")}${pointGlowOverlay(278, 25, 8, 10, true, "4.4s")}`,
  },
};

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

export function lookupHybridScene(key: string): HybridSceneDef | null {
  return HYBRID_SCENES[key] ?? null;
}

/** 배경 PNG + 320x110 SVG 오버레이를 하나의 .scene-layer 로 합성 */
export function wrapHybridScene(bgUrl: string, overlaySvgInner: string, label: string): string {
  return `<div class="scene-layer" role="img" aria-label="${label}"><img class="scene-bg" src="${bgUrl}" alt="" decoding="sync" draggable="false"/><svg viewBox="0 0 320 110" class="scene-svg scene-overlay" aria-hidden="true">${overlaySvgInner}</svg></div>`;
}
