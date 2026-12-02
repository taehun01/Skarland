// 북방 도트 지도 (07.5 녹색+포인트 화풍 리뉴얼, 기존 좌표·지명·경로·클릭 출발 규칙 유지).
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
    const icon = regionIcon(id, x, y, here, dark);
    const labelY = y + 28;
    return `
      <g class="map-node${here ? " here" : ""}${isReachable ? " reachable" : ""}"${
        isReachable ? ` data-depart="${id}" role="button" tabindex="0"` : ""
      }>
        ${isReachable ? `<title>${REGIONS[id].name}으로 출발</title>` : ""}
        ${here ? `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" class="node-ring"/>` : ""}
        ${isReachable ? `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" class="node-reach-ring"/>` : ""}
        <rect x="${x - 11}" y="${y - 11}" width="22" height="22" class="node-bg${here ? " here" : ""}${isReachable ? " reachable" : ""}"/>
        ${icon}
        <text x="${x}" y="${labelY}" class="label${here ? " here" : ""}${isReachable ? " reachable" : ""}">${REGIONS[id].name}</text>
        ${REGIONS[id].town !== REGIONS[id].name ? `<text x="${x}" y="${labelY + 13}" class="sublabel">${REGIONS[id].town}</text>` : ""}
        ${isReachable ? `<rect x="${x - 36}" y="${y - 16}" width="72" height="54" fill="transparent"/>` : ""}
      </g>
    `;
  }).join("");

  const compassBg = dark ? "#0f1e14" : "#d9ebd2";
  const compassBorder = dark ? "#4b7b57" : "#4b7b57";
  const compassSub = dark ? "#60906a" : "#3b6948";
  const compassNorth = dark ? "#e8b648" : "#bd8630";
  const compassTxt = dark ? "#96bf95" : "#1c3b27";

  return `
    <svg viewBox="0 0 640 210" class="map" role="img" aria-label="스카르란드 지도">
      ${terrain}
      ${roads}
      ${nodes}
      ${spots(s, canDepart)}
      ${traveler(s)}
      <!-- 도트 나침반 -->
      <g class="compass" transform="translate(596, 170)">
        <rect x="-15" y="-15" width="30" height="30" fill="${compassBg}" stroke="${compassBorder}" stroke-width="2"/>
        <rect x="-12" y="-12" width="24" height="24" fill="none" stroke="${compassSub}" stroke-width="1" opacity="0.5"/>
        <rect x="-8" y="-1" width="16" height="2" fill="${compassSub}" opacity="0.7"/>
        <polygon points="0,-10 3,0 0,10 -3,0" fill="${compassSub}"/>
        <polygon points="0,-10 3,0 -3,0" fill="${compassNorth}"/>
        <rect x="-1" y="-1" width="2" height="2" fill="${dark ? "#fff5c2" : "#0a180f"}"/>
        <text x="0" y="-18" text-anchor="middle" fill="${compassTxt}" font-size="10">N</text>
      </g>
      <!-- 좌상단 지도 제목 장식 -->
      <rect x="10" y="9" width="84" height="19" fill="${dark ? "#0a180f" : "#d9ebd2"}" opacity="0.82" stroke="${dark ? "#2e573b" : "#60906a"}" stroke-width="1"/>
      <text x="18" y="22" class="map-title">스카르란드</text>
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

/** 07.5 화풍 북방 지형 도트 배경: 녹색 명암 대지·설산·침엽수림·거인 뼈·얼음 바다·오로라 */
function drawTerrain(dark: boolean): string {
  // 침엽수림 도트 소나무 (솔그늘 숲 지대)
  const trees = [
    [152, 46], [170, 38], [188, 52], [208, 36], [266, 40], [284, 50],
    [304, 42], [168, 88], [188, 102], [268, 96], [292, 82], [314, 64],
    [144, 72], [220, 112],
  ]
    .map(([x, y]) => {
      const snow = dark ? "#79a87e" : "#e2f2d6";
      const hi = dark ? "#2e573b" : "#3b6948";
      const lo = dark ? "#152e1e" : "#244930";
      const tr = dark ? "#1b2416" : "#3d4d30";
      return (
        `<rect x="${x}" y="${y - 10}" width="4" height="3" fill="${snow}"/>` +
        `<rect x="${x - 2}" y="${y - 7}" width="8" height="3" fill="${hi}"/>` +
        `<rect x="${x - 4}" y="${y - 4}" width="12" height="4" fill="${hi}"/>` +
        `<rect x="${x - 6}" y="${y}" width="16" height="4" fill="${lo}"/>` +
        `<rect x="${x}" y="${y + 4}" width="4" height="3" fill="${tr}"/>`
      );
    })
    .join("");

  // 하얀 고원 빙하 설산
  const peaks = [
    [458, 48, 44], [496, 30, 56], [534, 22, 44], [588, 36, 52], [622, 54, 42],
  ]
    .map(([x, y, h]) => {
      const body = dark ? "#183328" : "#60906a";
      const shade = dark ? "#0f2216" : "#3b6948";
      const cap = dark ? "#96bf95" : "#e2f2d6";
      return (
        `<polygon points="${x},${y} ${x - h / 2},${y + h} ${x + h / 2},${y + h}" fill="${body}"/>` +
        `<polygon points="${x},${y} ${x},${y + h} ${x + h / 2},${y + h}" fill="${shade}" opacity="0.65"/>` +
        `<polygon points="${x},${y} ${x - h / 4.4},${y + h * 0.44} ${x + h / 5.5},${y + h * 0.38}" fill="${cap}"/>`
      );
    })
    .join("");

  // 뼈의 골짜기 봉분 언덕 + 표백 거인 갈비뼈
  const mounds = [
    [354, 154, 34, 14], [456, 160, 42, 16], [420, 114, 30, 12],
  ]
    .map(
      ([cx, cy, rx, ry]) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${dark ? "#15261c" : "#8fb88e"}" opacity="0.72"/>`
    )
    .join("");

  const ribs = [
    [348, 128], [364, 118], [442, 122], [462, 134], [438, 168], [378, 168],
  ]
    .map(([x, y]) => {
      const b1 = dark ? "#60906a" : "#60906a";
      const b2 = dark ? "#96bf95" : "#e2f2d6";
      return (
        `<rect x="${x}" y="${y}" width="3" height="14" fill="${b1}"/>` +
        `<rect x="${x + 3}" y="${y - 4}" width="10" height="4" fill="${b2}"/>` +
        `<rect x="${x + 13}" y="${y}" width="3" height="11" fill="${b1}"/>`
      );
    })
    .join("");

  // 남서쪽 얼음 바다 물결과 유빙 조각
  const waves = [
    [14, 174], [52, 188], [94, 194], [142, 184], [192, 196], [244, 194], [298, 188],
  ]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="2" fill="${dark ? "#2a6170" : "#b3d3ac"}" opacity="0.75"/>`)
    .join("");

  const floes = [
    [22, 150, 18, 5], [122, 186, 22, 6], [260, 196, 16, 4],
  ]
    .map(
      ([x, y, w, h]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${dark ? "#4b7b57" : "#e2f2d6"}" opacity="0.65"/>`
    )
    .join("");

  // 밤의 하얀 고원 청록 오로라
  const aurora = dark
    ? `
      <rect x="444" y="6" width="170" height="5" fill="#2a6170" opacity="0.4"/>
      <rect x="472" y="11" width="144" height="5" fill="#488fa0" opacity="0.34"/>
      <rect x="504" y="16" width="108" height="4" fill="#78c2d4" opacity="0.28"/>
    `
    : "";

  // 미세한 지도 격자/등고 점선 질감
  const frameStroke = dark ? "#244930" : "#60906a";

  return `
    <!-- 대지 베이스 (녹색 양피지 / 어두운 숲밤) -->
    <rect x="0" y="0" width="640" height="210" fill="${dark ? "#0d1a12" : "#bfd6b8"}"/>
    <!-- 북동부 고원 설원 지대 -->
    <polygon points="410,0 640,0 640,126 472,110 422,60" fill="${dark ? "#132924" : "#d4e8cd"}"/>
    ${aurora}
    <!-- 솔그늘 침엽수림 지대 -->
    <rect x="134" y="20" width="204" height="98" fill="${dark ? "#112418" : "#a8c7a2"}" opacity="0.78"/>
    <!-- 뼈의 골짜기 분지 -->
    <rect x="338" y="102" width="180" height="86" fill="${dark ? "#132018" : "#b2c9a9"}" opacity="0.78"/>
    ${mounds}
    <!-- 남서쪽 얼음 바다 (도트 계단 해안선) -->
    <path d="M0 118 L48 118 L48 134 L72 134 L72 162 L134 162 L134 176 L286 176 L286 188 L356 188 L356 210 L0 210 Z" fill="${dark ? "#0a1c1e" : "#5e8f7e"}"/>
    <path d="M0 118 L48 118 L48 134 L72 134 L72 162 L134 162 L134 176 L286 176 L286 188 L356 188" fill="none" stroke="${dark ? "#2e573b" : "#3b6948"}" stroke-width="3"/>
    <path d="M0 121 L45 121 L45 137 L69 137 L69 165 L131 165 L131 179 L283 179 L283 191 L353 191" fill="none" stroke="${dark ? "#488fa0" : "#cce4bf"}" stroke-width="1" opacity="0.5"/>
    ${waves}
    ${floes}
    ${peaks}
    ${trees}
    ${ribs}
    <!-- 지도 내곽 얇은 장식선 -->
    <rect x="3" y="3" width="634" height="204" fill="none" stroke="${frameStroke}" stroke-width="1" opacity="0.65"/>
  `;
}

function regionIcon(id: RegionId, x: number, y: number, here: boolean, dark: boolean): string {
  const c = here ? "#e8b648" : dark ? "#b3d3ac" : "#1c3b27";
  const hi = here ? "#fff5c2" : dark ? "#e2f2d6" : "#3b6948";
  if (id === "harbor") {
    return (
      `<rect x="${x - 7}" y="${y + 2}" width="14" height="3" fill="${c}"/>` +
      `<rect x="${x - 5}" y="${y + 5}" width="10" height="2" fill="${c}"/>` +
      `<rect x="${x - 1}" y="${y - 7}" width="2" height="9" fill="${c}"/>` +
      `<rect x="${x + 1}" y="${y - 6}" width="5" height="5" fill="${hi}"/>` +
      `<rect x="${x - 6}" y="${y - 1}" width="2" height="2" fill="#e8b648"/>`
    );
  }
  if (id === "pines") {
    return (
      `<rect x="${x - 1}" y="${y - 7}" width="2" height="3" fill="${hi}"/>` +
      `<rect x="${x - 4}" y="${y - 4}" width="8" height="3" fill="${c}"/>` +
      `<rect x="${x - 6}" y="${y - 1}" width="12" height="4" fill="${c}"/>` +
      `<rect x="${x - 2}" y="${y + 3}" width="4" height="4" fill="${dark ? "#60906a" : "#4b5c3a"}"/>`
    );
  }
  if (id === "bones") {
    return (
      `<rect x="${x - 7}" y="${y - 3}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x + 4}" y="${y - 3}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x - 5}" y="${y - 6}" width="10" height="3" fill="${hi}"/>` +
      `<rect x="${x - 2}" y="${y + 1}" width="4" height="6" fill="${dark ? "#0a180f" : "#60906a"}"/>`
    );
  }
  // plateau: 돌초소 + 푸른 불빛
  return (
    `<rect x="${x - 6}" y="${y}" width="12" height="7" fill="${c}"/>` +
    `<rect x="${x - 4}" y="${y - 3}" width="8" height="3" fill="${c}"/>` +
    `<rect x="${x - 2}" y="${y - 7}" width="4" height="4" fill="#78c2d4"/>` +
    `<rect x="${x - 1}" y="${y - 6}" width="2" height="2" fill="#bceef7"/>`
  );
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
      <rect x="-7" y="-7" width="14" height="14" fill="#06120b" opacity="0.88"/>
      <rect x="-5" y="-5" width="10" height="10" fill="#e8b648"/>
      <rect x="-2" y="-2" width="4" height="4" fill="#fff5c2"/>
    </g>
  `;
}
