// 북방 도트 지도 (A2 + 아이디어 4: 클릭 출발 인터랙션과 숨은 장소 범례).
// 위치는 그림용일 뿐이고, 실제 거리는 data/regions.ts ROADS 가 정한다.

import { REGIONS, ROADS, type RegionId } from "../data/regions";
import { PLACES, foundFlag, knownPlaces, placeDone } from "../data/places";
import { neighbors } from "../core/travel";
import { isDarkUi } from "../core/time";
import type { GameState } from "../core/state";
import { keysOf } from "../core/keys";

/** 그림 위 자리 (viewBox 640×210) */
const POS: Record<RegionId, [number, number]> = {
  harbor: [86, 146],
  pines: [236, 76],
  bones: [404, 144],
  plateau: [556, 62],
};

export function mapSvg(s: GameState, canDepart = false): string {
  const dark = isDarkUi(s);
  const terrain = drawTerrain(dark);
  const reachable = new Set<RegionId>(canDepart ? neighbors(s.at).map((n) => n.to) : []);

  const roads = ROADS.map((r) => {
    const [x1, y1] = POS[r.a];
    const [x2, y2] = POS[r.b];
    // 서리항–뼈의 골짜기 해안 길은 아래로 휘어 그린다
    const coast = (r.a === "harbor" && r.b === "bones") || (r.a === "bones" && r.b === "harbor");
    const mx = (x1 + x2) / 2;
    const my = coast ? Math.max(y1, y2) + 34 : (y1 + y2) / 2;
    const path = coast ? `M${x1} ${y1} Q${mx} ${my + 16} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
    const active =
      s.travel && ((s.travel.from === r.a && s.travel.to === r.b) || (s.travel.from === r.b && s.travel.to === r.a));
    const canWalk = canDepart && (r.a === s.at || r.b === s.at);
    const badgeY = coast ? my + 6 : my - 10;
    return `
      <path d="${path}" class="road-shadow"/>
      <path d="${path}" class="road${active ? " active" : canWalk ? " reachable" : ""}"/>
      <rect x="${mx - 12}" y="${badgeY - 11}" width="24" height="14" class="dist-bg${active ? " active" : canWalk ? " reachable" : ""}"/>
      <text x="${mx}" y="${badgeY}" class="dist${active ? " active" : canWalk ? " reachable" : ""}">${r.steps}</text>
    `;
  }).join("");

  const nodes = keysOf(POS).map((id) => {
    const [x, y] = POS[id];
    const here = !s.travel && s.at === id;
    const isReachable = reachable.has(id);
    const icon = regionIcon(id, x, y, here);
    const labelY = y + 28;
    return `
      <g class="map-node${here ? " here" : ""}${isReachable ? " reachable" : ""}"${
        isReachable ? ` data-depart="${id}" role="button" tabindex="0"` : ""
      }>
        ${isReachable ? `<title>${REGIONS[id].name}으로 출발</title>` : ""}
        ${here ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" class="node-ring"/>` : ""}
        ${isReachable ? `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" class="node-reach-ring"/>` : ""}
        <rect x="${x - 10}" y="${y - 10}" width="20" height="20" class="node-bg${here ? " here" : ""}${isReachable ? " reachable" : ""}"/>
        ${icon}
        <text x="${x}" y="${labelY}" class="label${here ? " here" : ""}${isReachable ? " reachable" : ""}">${REGIONS[id].name}</text>
        ${REGIONS[id].town !== REGIONS[id].name ? `<text x="${x}" y="${labelY + 13}" class="sublabel">${REGIONS[id].town}</text>` : ""}
        ${isReachable ? `<rect x="${x - 36}" y="${y - 16}" width="72" height="54" fill="transparent"/>` : ""}
      </g>
    `;
  }).join("");

  return `
    <svg viewBox="0 0 640 210" class="map" role="img" aria-label="스카르란드 지도">
      ${terrain}
      ${roads}
      ${nodes}
      ${spots(s, canDepart)}
      ${traveler(s)}
      <g class="compass" transform="translate(596, 168)">
        <rect x="-14" y="-14" width="28" height="28" fill="${dark ? "#121622" : "#f2eee4"}" stroke="${dark ? "#363d54" : "#8c8577"}" stroke-width="2"/>
        <path d="M0 -10 L3 0 L0 10 L-3 0 Z" fill="${dark ? "#6f7a99" : "#6c768a"}"/>
        <path d="M0 -10 L3 0 L-3 0 Z" fill="${dark ? "#e0ad48" : "#9c6610"}"/>
        <text x="0" y="-17" text-anchor="middle" fill="${dark ? "#928da3" : "#4a4e5c"}" font-size="10">N</text>
      </g>
      <text x="16" y="22" class="map-title">스카르란드</text>
    </svg>
  `;
}

/** 지도 하단 범례: 클릭 출발 안내 + 찾은 숨은 장소 목록 */
export function mapLegendHtml(s: GameState, canDepart: boolean): string {
  const allFound = PLACES.filter((p) => p.hidden && s.flags.includes(foundFlag(p.id)));
  const localKnown = new Set(knownPlaces(s.at, s.flags).map((p) => p.id));

  const hint = canDepart
    ? `<span class="legend-hint">이웃 지역을 클릭해 바로 출발</span>`
    : `<span class="dim">현재 이동 중 · 마을에서 지역을 클릭해 출발</span>`;

  const spotsHtml = allFound.length
    ? `<div class="legend-spots">${allFound
        .map((p) => {
          const done = placeDone(p, s.flags);
          const canGo = canDepart && localKnown.has(p.id);
          if (canGo) {
            return `<button type="button" class="mini legend-spot${done ? " done" : ""}" data-sidetrip="${p.id}">◆ ${p.name}${done ? " (완료)" : ""}</button>`;
          }
          return `<span class="legend-spot-tag${done ? " done" : ""}">◆ ${p.name} <span class="dim">(${REGIONS[p.region].name}${done ? " · 완료" : ""})</span></span>`;
        })
        .join("")}</div>`
    : "";

  return `<div class="map-legend">${hint}${spotsHtml}</div>`;
}

/** 북방 지형 도트 배경: 찬 바다, 침엽수림, 거인 뼈 골짜기, 빙하 설산과 오로라 */
function drawTerrain(dark: boolean): string {
  const trees = [
    [164, 48], [182, 42], [198, 54], [214, 38], [268, 44], [286, 52],
    [176, 86], [194, 98], [264, 94], [292, 82], [312, 62],
  ]
    .map(
      ([x, y]) =>
        `<rect x="${x}" y="${y - 8}" width="4" height="4" fill="${dark ? "#233730" : "#436e5c"}"/>` +
        `<rect x="${x - 2}" y="${y - 4}" width="8" height="4" fill="${dark ? "#1d2f2a" : "#355c4c"}"/>` +
        `<rect x="${x - 4}" y="${y}" width="12" height="4" fill="${dark ? "#182723" : "#294a3d"}"/>` +
        `<rect x="${x}" y="${y + 4}" width="4" height="3" fill="${dark ? "#2a221d" : "#5e4636"}"/>`
    )
    .join("");

  const peaks = [
    [470, 52, 44], [504, 38, 52], [588, 46, 46], [534, 30, 40],
  ]
    .map(
      ([x, y, h]) =>
        `<polygon points="${x},${y} ${x - h / 2},${y + h} ${x + h / 2},${y + h}" fill="${dark ? "#232c3f" : "#6c7f99"}"/>` +
        `<polygon points="${x},${y} ${x - h / 5},${y + h * 0.42} ${x + h / 5},${y + h * 0.42}" fill="${dark ? "#8fb3d9" : "#f5f9fc"}" opacity="${dark ? "0.5" : "0.9"}"/>`
    )
    .join("");

  const ribs = [
    [358, 126], [372, 118], [442, 126], [462, 134], [434, 166],
  ]
    .map(
      ([x, y]) =>
        `<rect x="${x}" y="${y}" width="4" height="14" fill="${dark ? "#5d584e" : "#877f72"}"/>` +
        `<rect x="${x + 4}" y="${y - 4}" width="8" height="4" fill="${dark ? "#736c5f" : "#a39a8b"}"/>` +
        `<rect x="${x + 12}" y="${y}" width="4" height="10" fill="${dark ? "#5d584e" : "#877f72"}"/>`
    )
    .join("");

  const waves = [
    [18, 174], [52, 188], [94, 192], [140, 184], [190, 196], [244, 194], [296, 188],
  ]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="2" fill="${dark ? "#2b4560" : "#b8d4e8"}"/>`)
    .join("");

  const aurora = dark
    ? `
      <rect x="464" y="8" width="140" height="6" fill="#3a8a7a" opacity="0.28"/>
      <rect x="488" y="14" width="120" height="5" fill="#5bc0b8" opacity="0.22"/>
      <rect x="518" y="19" width="90" height="4" fill="#7eb4e0" opacity="0.18"/>
    `
    : "";

  return `
    <!-- 대지 베이스 -->
    <rect x="0" y="0" width="640" height="210" fill="${dark ? "#151924" : "#dfd9cc"}"/>
    <!-- 북동부 고원 설원 지대 -->
    <polygon points="410,0 640,0 640,124 470,108 424,62" fill="${dark ? "#1c2435" : "#e6eef5"}"/>
    ${aurora}
    <!-- 솔그늘 숲 지대 -->
    <rect x="138" y="24" width="194" height="92" fill="${dark ? "#152122" : "#c6d6c8"}" opacity="${dark ? "0.7" : "0.75"}"/>
    <!-- 뼈의 골짜기 분지 -->
    <rect x="338" y="102" width="176" height="84" fill="${dark ? "#1c1b22" : "#d1cabd"}" opacity="0.75"/>
    <!-- 남서쪽 찬 바다 (도트 계단 해안선) -->
    <path d="M0 120 L48 120 L48 136 L72 136 L72 162 L134 162 L134 176 L286 176 L286 188 L356 188 L356 210 L0 210 Z" fill="${dark ? "#111e2e" : "#7fa5c4"}"/>
    <path d="M0 120 L48 120 L48 136 L72 136 L72 162 L134 162 L134 176 L286 176 L286 188 L356 188" fill="none" stroke="${dark ? "#2c435a" : "#557d9e"}" stroke-width="3"/>
    ${waves}
    ${peaks}
    ${trees}
    ${ribs}
  `;
}

function regionIcon(id: RegionId, x: number, y: number, here: boolean): string {
  const c = here ? "#e0ad48" : "#98b8db";
  if (id === "harbor") {
    return `<rect x="${x - 6}" y="${y + 2}" width="12" height="3" fill="${c}"/><rect x="${x - 1}" y="${y - 6}" width="2" height="8" fill="${c}"/><rect x="${x + 1}" y="${y - 5}" width="4" height="4" fill="#ebe4d5"/>`;
  }
  if (id === "pines") {
    return `<rect x="${x - 1}" y="${y - 6}" width="2" height="3" fill="${c}"/><rect x="${x - 4}" y="${y - 3}" width="8" height="3" fill="${c}"/><rect x="${x - 6}" y="${y}" width="12" height="3" fill="${c}"/><rect x="${x - 1}" y="${y + 3}" width="2" height="3" fill="#9a7a5c"/>`;
  }
  if (id === "bones") {
    return `<rect x="${x - 6}" y="${y - 3}" width="3" height="9" fill="${c}"/><rect x="${x + 3}" y="${y - 3}" width="3" height="9" fill="${c}"/><rect x="${x - 5}" y="${y - 6}" width="10" height="3" fill="${c}"/>`;
  }
  return `<rect x="${x - 5}" y="${y}" width="10" height="6" fill="${c}"/><rect x="${x - 3}" y="${y - 3}" width="6" height="3" fill="${c}"/><rect x="${x - 2}" y="${y - 6}" width="4" height="3" fill="#e0ad48"/>`;
}

/** 찾은 숨은 장소 (03 G5): 지역 곁에 작은 마름모. 현재 지역이면 클릭으로 곁길 출발 */
function spots(s: GameState, canDepart: boolean): string {
  return keysOf(POS)
    .map((id) => {
      const [x, y] = POS[id];
      return PLACES.filter((p) => p.hidden && p.region === id)
        .map((p, i) => {
          if (!s.flags.includes(foundFlag(p.id))) return "";
          const cx = x + (i === 0 ? -24 : 24);
          const cy = y - 18;
          const done = placeDone(p, s.flags);
          const clickable = canDepart && id === s.at;
          return `<g class="spot${done ? " done" : ""}${clickable ? " clickable" : ""}"${
            clickable ? ` data-sidetrip="${p.id}" role="button" tabindex="0"` : ""
          }><title>${p.name}${done ? " (완료)" : ""}${clickable ? " — 클릭해 곁길" : ""}</title><path d="M${cx} ${cy - 5} L${cx + 5} ${cy} L${cx} ${cy + 5} L${cx - 5} ${cy} Z"/></g>`;
        })
        .join("");
    })
    .join("");
}

/** 길 위에 있으면 지금 자리에 여행자 마커를 찍는다 */
function traveler(s: GameState): string {
  const t = s.travel;
  if (!t) return "";
  const [x1, y1] = POS[t.from];
  const [x2, y2] = POS[t.to];
  const f = t.walked / t.total;
  let x = x1 + (x2 - x1) * f;
  let y = y1 + (y2 - y1) * f;
  const coast = (t.from === "harbor" && t.to === "bones") || (t.from === "bones" && t.to === "harbor");
  if (coast) {
    const cx = (x1 + x2) / 2;
    const cy = Math.max(y1, y2) + 50;
    x = (1 - f) ** 2 * x1 + 2 * (1 - f) * f * cx + f ** 2 * x2;
    y = (1 - f) ** 2 * y1 + 2 * (1 - f) * f * cy + f ** 2 * y2;
  }
  return `
    <g class="me-marker" transform="translate(${Math.round(x)}, ${Math.round(y)})">
      <rect x="-7" y="-7" width="14" height="14" fill="#10121a" opacity="0.8"/>
      <rect x="-5" y="-5" width="10" height="10" class="me"/>
      <rect x="-2" y="-2" width="4" height="4" fill="#fff4d2"/>
    </g>
  `;
}
