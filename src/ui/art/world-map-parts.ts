// 북방 도트 세계 지도의 고정 SVG 장식·아이콘·화살표·지형 곡선 경로 계산.

import type { RegionId } from "../../data/regions";

export type Point = readonly [number, number];

/** 지역별 마을 좌표 (viewBox 640×280 — 320×140 지형 PNG 의 2배 좌표계) */
export const MAP_POS: Record<RegionId, Point> = {
  harbor: [128, 176],
  pines: [246, 104],
  bones: [452, 184],
  plateau: [512, 72],
};

/** 지형(해안 절벽 위·숲 틈·능선 고개·산고개)을 따르는 길별 경유점 (양 끝 마을 사이) */
const ROAD_VIAS: Record<string, readonly Point[]> = {
  "harbor:pines": [
    [144, 148],
    [168, 130],
    [198, 118],
    [224, 106],
  ],
  "pines:bones": [
    [282, 104],
    [318, 120],
    [356, 126],
    [386, 148],
    [406, 174],
    [432, 182],
  ],
  "bones:plateau": [
    [476, 178],
    [496, 154],
    [478, 126],
    [450, 106],
    [456, 80],
    [482, 72],
  ],
  "harbor:bones": [
    [162, 170],
    [204, 164],
    [252, 168],
    [296, 180],
    [332, 206],
    [374, 224],
    [412, 212],
    [432, 194],
  ],
};

function fmt(n: number): string {
  return String(Math.round(n * 10) / 10);
}

/** Catmull-Rom 스플라인으로 경유점을 자연스러운 곡선 폴리라인으로 샘플링한다 */
function sampleSpline(pts: readonly Point[], stepsPerSeg = 6): [number, number][] {
  const out: [number, number][] = [[pts[0][0], pts[0][1]]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 1; s <= stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  return out;
}

/** from → to 방향의 샘플링된 지형 곡선 점 목록을 돌려준다 */
export function roadPoints(from: RegionId, to: RegionId): [number, number][] {
  const direct = ROAD_VIAS[`${from}:${to}`];
  const rev = ROAD_VIAS[`${to}:${from}`];
  const vias = direct ? [...direct] : rev ? [...rev].reverse() : [];
  return sampleSpline([MAP_POS[from], ...vias, MAP_POS[to]]);
}

/** 점 목록을 SVG path d 문자열로 바꾼다 */
export function pointsToPath(pts: readonly [number, number][]): string {
  if (pts.length < 2) return "";
  return `M${fmt(pts[0][0])} ${fmt(pts[0][1])}` + pts.slice(1).map(([x, y]) => ` L${fmt(x)} ${fmt(y)}`).join("");
}

/** 폴리라인을 호 길이 비율 f (0..1) 지점에서 정확히 분할한다 */
export function splitPolyline(pts: readonly [number, number][], ratio: number): {
  at: [number, number];
  before: [number, number][];
  after: [number, number][];
} {
  const f = Math.max(0, Math.min(1, ratio));
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(len);
    total += len;
  }
  const target = total * f;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    const next = acc + segLens[i];
    if (target <= next || i === segLens.length - 1) {
      const segT = segLens[i] > 0 ? Math.max(0, Math.min(1, (target - acc) / segLens[i])) : 0;
      const at: [number, number] = [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * segT,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * segT,
      ];
      return {
        at,
        before: [...pts.slice(0, i + 1), at],
        after: [at, ...pts.slice(i + 1)],
      };
    }
    acc = next;
  }
  const last = pts[pts.length - 1];
  return { at: last, before: [...pts], after: [last] };
}

/** 밤 지도 우상단 오로라 숨결 오버레이 */
export function auroraShimmerOverlay(): string {
  return `
    <defs>
      <radialGradient id="map-aurora-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#78c2d4" stop-opacity="0.34"/>
        <stop offset="55%" stop-color="#488fa0" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#488fa0" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g class="scene-win-glow" style="animation-duration:3.4s" aria-hidden="true">
      <rect x="500" y="-8" width="144" height="52" fill="url(#map-aurora-glow)"/>
    </g>
  `;
}

/** 우하단 8방위 도트 나침반 장식 */
export function compassRose(cx: number, cy: number, dark: boolean): string {
  const plate = dark ? "#0a180f" : "#0f2216";
  const ring = "#4b7b57";
  const sub = "#60906a";
  const north = "#e8b648";
  const tip = "#fff5c2";
  const txt = "#cbe4bf";
  return `
    <g class="compass" transform="translate(${cx}, ${cy})" aria-hidden="true">
      <rect x="-18" y="-18" width="36" height="36" fill="#06120b" opacity="0.82"/>
      <rect x="-16" y="-16" width="32" height="32" fill="${plate}" opacity="0.92" stroke="${ring}" stroke-width="1.5"/>
      <rect x="-13" y="-13" width="26" height="26" fill="none" stroke="${sub}" stroke-width="1" opacity="0.45"/>
      <line x1="-8" y1="-8" x2="8" y2="8" stroke="${sub}" stroke-width="1" opacity="0.5"/>
      <line x1="8" y1="-8" x2="-8" y2="8" stroke="${sub}" stroke-width="1" opacity="0.5"/>
      <polygon points="-12,0 0,-2.5 12,0 0,2.5" fill="${sub}" opacity="0.8"/>
      <polygon points="0,-12 3.5,0 0,12 -3.5,0" fill="${sub}"/>
      <polygon points="0,-12 3.5,0 -3.5,0" fill="${north}"/>
      <rect x="-1" y="-1" width="2" height="2" fill="${tip}"/>
      <text x="0" y="-21" text-anchor="middle" fill="${txt}" stroke="#06120b" stroke-width="2.5" paint-order="stroke" font-size="10">N</text>
    </g>
  `;
}

/** 포커스된 마을 노드·숨은 장소 위에 띄우는 고정 도트 화살표(▼) */
export function focusArrow(x: number, tipY: number, small = false): string {
  if (small) {
    return (
      `<g class="focus-arrow" aria-hidden="true">` +
      `<rect x="${x - 4}" y="${tipY - 7}" width="8" height="3" fill="#06120b"/>` +
      `<rect x="${x - 3}" y="${tipY - 4}" width="6" height="2" fill="#06120b"/>` +
      `<rect x="${x - 2}" y="${tipY - 2}" width="4" height="2" fill="#06120b"/>` +
      `<rect x="${x - 3}" y="${tipY - 6}" width="6" height="2" fill="#fff5c2"/>` +
      `<rect x="${x - 2}" y="${tipY - 4}" width="4" height="2" fill="#ffe282"/>` +
      `<rect x="${x - 1}" y="${tipY - 2}" width="2" height="1" fill="#ffe282"/>` +
      `</g>`
    );
  }
  return (
    `<g class="focus-arrow" aria-hidden="true">` +
    `<rect x="${x - 6}" y="${tipY - 8}" width="12" height="3" fill="#06120b"/>` +
    `<rect x="${x - 4}" y="${tipY - 5}" width="8" height="2" fill="#06120b"/>` +
    `<rect x="${x - 2}" y="${tipY - 3}" width="4" height="3" fill="#06120b"/>` +
    `<rect x="${x - 5}" y="${tipY - 7}" width="10" height="2" fill="#fff5c2"/>` +
    `<rect x="${x - 3}" y="${tipY - 5}" width="6" height="2" fill="#ffe282"/>` +
    `<rect x="${x - 1}" y="${tipY - 3}" width="2" height="2" fill="#ffe282"/>` +
    `</g>`
  );
}

/** 지역별 16×16 도트 문장 아이콘 */
export function regionIcon(id: RegionId, x: number, y: number, here: boolean): string {
  const c = here ? "#e8b648" : "#b3d3ac";
  const hi = here ? "#fff5c2" : "#e2f2d6";
  const lo = here ? "#bd8630" : "#60906a";
  if (id === "harbor") {
    return (
      `<rect x="${x - 8}" y="${y + 3}" width="16" height="3" fill="${c}"/>` +
      `<rect x="${x - 6}" y="${y + 6}" width="12" height="2" fill="${lo}"/>` +
      `<rect x="${x - 1}" y="${y - 8}" width="2" height="11" fill="${c}"/>` +
      `<rect x="${x + 1}" y="${y - 7}" width="5" height="3" fill="${hi}"/>` +
      `<rect x="${x + 1}" y="${y - 4}" width="6" height="4" fill="${c}"/>` +
      `<rect x="${x - 6}" y="${y}" width="3" height="2" fill="#e8b648"/>`
    );
  }
  if (id === "pines") {
    return (
      `<rect x="${x - 1}" y="${y - 8}" width="2" height="2" fill="${hi}"/>` +
      `<rect x="${x - 3}" y="${y - 6}" width="6" height="3" fill="${hi}"/>` +
      `<rect x="${x - 5}" y="${y - 3}" width="10" height="3" fill="${c}"/>` +
      `<rect x="${x - 7}" y="${y}" width="14" height="4" fill="${c}"/>` +
      `<rect x="${x - 2}" y="${y + 4}" width="4" height="4" fill="${lo}"/>`
    );
  }
  if (id === "bones") {
    return (
      `<rect x="${x - 7}" y="${y - 2}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x + 4}" y="${y - 2}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x - 6}" y="${y - 5}" width="12" height="3" fill="${hi}"/>` +
      `<rect x="${x - 4}" y="${y - 7}" width="8" height="2" fill="${hi}"/>` +
      `<rect x="${x - 2}" y="${y + 2}" width="4" height="6" fill="#06120b"/>`
    );
  }
  return (
    `<rect x="${x - 7}" y="${y + 1}" width="14" height="7" fill="${c}"/>` +
    `<rect x="${x - 5}" y="${y - 2}" width="10" height="3" fill="${hi}"/>` +
    `<rect x="${x - 2}" y="${y + 4}" width="4" height="4" fill="#06120b"/>` +
    `<rect x="${x - 2}" y="${y - 7}" width="4" height="4" fill="#78c2d4"/>` +
    `<rect x="${x - 1}" y="${y - 6}" width="2" height="2" fill="#bceef7"/>`
  );
}
