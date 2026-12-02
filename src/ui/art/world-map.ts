// 북방 도트 지도 (07.5 하이브리드 PNG 지형 + 인터랙티브 SVG 오버레이, 좌표·지명·경로·클릭 출발 규칙 유지).
// 위치는 그림용일 뿐이고, 실제 거리는 data/regions.ts ROADS 가 정한다.

import { REGIONS, ROADS, type RegionId } from "../../data/regions";
import { PLACES, foundFlag, knownPlaces, placeDone } from "../../data/places";
import { josa } from "../../content/format";
import { neighbors } from "../../core/explore/travel";
import { isDarkUi } from "../../core/explore/time";
import type { GameState } from "../../core/state";
import { keysOf } from "../../core/infra/keys";
import worldMapDayPng from "../../assets/scenes/world-map-day.png";
import worldMapNightPng from "../../assets/scenes/world-map-night.png";

/** 그림 위 자리 (viewBox 640×280 — 320×140 지형 PNG 의 2배 좌표계) */
const POS: Record<RegionId, [number, number]> = {
  harbor: [128, 176],
  pines: [246, 104],
  bones: [452, 184],
  plateau: [512, 72],
};

/** 해안 길(프로스트비크–본베일) 베지어 제어점: 남쪽 피오르 해안선을 따라 굽는다 */
const COAST_CTRL: [number, number] = [290, 260];

export function mapSvg(s: GameState, canDepart = false): string {
  const dark = isDarkUi(s);
  const bgUrl = dark ? worldMapNightPng : worldMapDayPng;
  const reachable = new Set<RegionId>(canDepart ? neighbors(s.at).map((n) => n.to) : []);

  const roads = ROADS.map((r) => {
    const [x1, y1] = POS[r.a];
    const [x2, y2] = POS[r.b];
    const coast = (r.a === "harbor" && r.b === "bones") || (r.a === "bones" && r.b === "harbor");
    const mx = coast ? Math.round(0.25 * x1 + 0.5 * COAST_CTRL[0] + 0.25 * x2) : Math.round((x1 + x2) / 2);
    const my = coast ? Math.round(0.25 * y1 + 0.5 * COAST_CTRL[1] + 0.25 * y2) : Math.round((y1 + y2) / 2);
    const path = coast
      ? `M${x1} ${y1} Q${COAST_CTRL[0]} ${COAST_CTRL[1]} ${x2} ${y2}`
      : `M${x1} ${y1} L${x2} ${y2}`;
    const active =
      s.travel && ((s.travel.from === r.a && s.travel.to === r.b) || (s.travel.from === r.b && s.travel.to === r.a));
    const canWalk = canDepart && (r.a === s.at || r.b === s.at);
    const cls = active ? " active" : canWalk ? " reachable" : "";
    const badgeY = coast ? my + 4 : my + 4;
    return `
      <path d="${path}" class="road-shadow"/>
      <path d="${path}" class="road${cls}"/>
      <g class="dist-badge${cls}">
        <rect x="${mx - 12}" y="${badgeY - 12}" width="24" height="15" class="dist-bg${cls}"/>
        <rect x="${mx - 11}" y="${badgeY - 11}" width="22" height="1" fill="#4b7b57" opacity="0.45"/>
        <text x="${mx}" y="${badgeY - 1}" class="dist${cls}">${r.steps}</text>
      </g>
    `;
  }).join("");

  const nodes = keysOf(POS).map((id) => {
    const [x, y] = POS[id];
    const here = !s.travel && s.at === id;
    const isReachable = reachable.has(id);
    const icon = regionIcon(id, x, y, here);
    const labelY = y + 29;
    return `
      <g class="map-node${here ? " here" : ""}${isReachable ? " reachable" : ""}"${
        isReachable ? ` data-depart="${id}" role="button" tabindex="0"` : ""
      }>
        ${isReachable ? `<title>${josa(REGIONS[id].name, "으로/로")} 출발</title>` : ""}
        ${here ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" class="node-ring"/>` : ""}
        ${isReachable ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" class="node-reach-ring"/>` : ""}
        <!-- 픽셀 문장 프레임 (어두운 외곽선 + 2px 테두리 + 모서리 鋲) -->
        <rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="#06120b" opacity="0.86"/>
        <rect x="${x - 12}" y="${y - 12}" width="24" height="24" class="node-bg${here ? " here" : ""}${isReachable ? " reachable" : ""}"/>
        <rect x="${x - 10}" y="${y - 10}" width="20" height="1" fill="#4b7b57" opacity="0.45"/>
        <rect x="${x - 11}" y="${y - 11}" width="2" height="2" fill="${here ? "#e8b648" : isReachable ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x + 9}" y="${y - 11}" width="2" height="2" fill="${here ? "#e8b648" : isReachable ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x - 11}" y="${y + 9}" width="2" height="2" fill="${here ? "#e8b648" : isReachable ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x + 9}" y="${y + 9}" width="2" height="2" fill="${here ? "#e8b648" : isReachable ? "#cbe4bf" : "#60906a"}"/>
        ${icon}
        <text x="${x}" y="${labelY}" class="label${here ? " here" : ""}${isReachable ? " reachable" : ""}">${REGIONS[id].name}</text>
        ${REGIONS[id].town !== REGIONS[id].name ? `<text x="${x}" y="${labelY + 13}" class="sublabel">${REGIONS[id].town}</text>` : ""}
        ${isReachable ? `<rect x="${x - 38}" y="${y - 18}" width="76" height="58" fill="transparent"/>` : ""}
      </g>
    `;
  }).join("");

  const frameStroke = dark ? "#2e573b" : "#3b6948";
  const frameInner = dark ? "#152e1e" : "#79a87e";

  return `
    <div class="map-layer">
      <img class="map-bg" src="${bgUrl}" alt="" decoding="sync" draggable="false"/>
      <svg viewBox="0 0 640 280" class="map map-overlay" role="img" aria-label="스카르란드 지도">
        ${dark ? auroraShimmerOverlay() : ""}
        <!-- 내곽 픽셀 지도 테두리 장식 -->
        <rect x="3" y="3" width="634" height="274" fill="none" stroke="${frameStroke}" stroke-width="1" opacity="0.72"/>
        <rect x="6" y="6" width="628" height="268" fill="none" stroke="${frameInner}" stroke-width="1" opacity="0.35"/>
        <!-- 4모서리 도트 장식 -->
        <rect x="3" y="3" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="632" y="3" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="3" y="272" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="632" y="272" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        ${roads}
        ${nodes}
        ${spots(s, canDepart)}
        ${traveler(s)}
        <!-- 우하단 도트 나침반 -->
        ${compassRose(596, 238, dark)}
        <!-- 좌상단 지도 제목 명패 -->
        <g class="map-cartouche">
          <rect x="12" y="11" width="96" height="22" fill="#06120b" opacity="0.82"/>
          <rect x="13" y="12" width="94" height="20" fill="#0f2216" opacity="0.92" stroke="#4b7b57" stroke-width="1"/>
          <rect x="15" y="14" width="2" height="2" fill="#79a87e"/>
          <rect x="103" y="14" width="2" height="2" fill="#79a87e"/>
          <rect x="15" y="28" width="2" height="2" fill="#79a87e"/>
          <rect x="103" y="28" width="2" height="2" fill="#79a87e"/>
          <text x="60" y="26" text-anchor="middle" class="map-title">스카르란드</text>
        </g>
      </svg>
    </div>
  `;
}

/** 밤 지도 우상단 오로라 숨결 오버레이 (부드러운 원형 빛 번짐 + 작은 별 반짝임) */
function auroraShimmerOverlay(): string {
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
function compassRose(cx: number, cy: number, dark: boolean): string {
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
      <!-- 대각 보조 방위 -->
      <line x1="-8" y1="-8" x2="8" y2="8" stroke="${sub}" stroke-width="1" opacity="0.5"/>
      <line x1="8" y1="-8" x2="-8" y2="8" stroke="${sub}" stroke-width="1" opacity="0.5"/>
      <!-- 동서 축 -->
      <polygon points="-12,0 0,-2.5 12,0 0,2.5" fill="${sub}" opacity="0.8"/>
      <!-- 남북 바늘 (북쪽 호박빛 강조) -->
      <polygon points="0,-12 3.5,0 0,12 -3.5,0" fill="${sub}"/>
      <polygon points="0,-12 3.5,0 -3.5,0" fill="${north}"/>
      <rect x="-1" y="-1" width="2" height="2" fill="${tip}"/>
      <text x="0" y="-21" text-anchor="middle" fill="${txt}" stroke="#06120b" stroke-width="2.5" paint-order="stroke" font-size="10">N</text>
    </g>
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

/** 지역별 16×16 도트 문장 아이콘 (어두운 초록 명판 위에서 뚜렷하게 읽히는 실루엣) */
function regionIcon(id: RegionId, x: number, y: number, here: boolean): string {
  const c = here ? "#e8b648" : "#b3d3ac";
  const hi = here ? "#fff5c2" : "#e2f2d6";
  const lo = here ? "#bd8630" : "#60906a";
  if (id === "harbor") {
    // 범선 + 작은 등불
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
    // 눈 얹힌 큰 소나무
    return (
      `<rect x="${x - 1}" y="${y - 8}" width="2" height="2" fill="${hi}"/>` +
      `<rect x="${x - 3}" y="${y - 6}" width="6" height="3" fill="${hi}"/>` +
      `<rect x="${x - 5}" y="${y - 3}" width="10" height="3" fill="${c}"/>` +
      `<rect x="${x - 7}" y="${y}" width="14" height="4" fill="${c}"/>` +
      `<rect x="${x - 2}" y="${y + 4}" width="4" height="4" fill="${lo}"/>`
    );
  }
  if (id === "bones") {
    // 거인 갈비뼈 아치
    return (
      `<rect x="${x - 7}" y="${y - 2}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x + 4}" y="${y - 2}" width="3" height="10" fill="${c}"/>` +
      `<rect x="${x - 6}" y="${y - 5}" width="12" height="3" fill="${hi}"/>` +
      `<rect x="${x - 4}" y="${y - 7}" width="8" height="2" fill="${hi}"/>` +
      `<rect x="${x - 2}" y="${y + 2}" width="4" height="6" fill="#06120b"/>`
    );
  }
  // plateau: 돌초소 + 서리빛 봉화
  return (
    `<rect x="${x - 7}" y="${y + 1}" width="14" height="7" fill="${c}"/>` +
    `<rect x="${x - 5}" y="${y - 2}" width="10" height="3" fill="${hi}"/>` +
    `<rect x="${x - 2}" y="${y + 4}" width="4" height="4" fill="#06120b"/>` +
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
          const cx = x + (i === 0 ? -26 : 26);
          const cy = y - 18;
          const done = placeDone(p, s.flags);
          const clickable = canDepart && id === s.at;
          return `<g class="spot${done ? " done" : ""}${clickable ? " clickable" : ""}"${
            clickable ? ` data-sidetrip="${p.id}" role="button" tabindex="0"` : ""
          }><title>${p.name}${done ? " (완료)" : ""}${clickable ? " — 클릭해 곁길" : ""}</title><path d="M${cx} ${cy - 7} L${cx + 7} ${cy} L${cx} ${cy + 7} L${cx - 7} ${cy} Z" fill="#06120b" opacity="0.85"/><path d="M${cx} ${cy - 5} L${cx + 5} ${cy} L${cx} ${cy + 5} L${cx - 5} ${cy} Z"/></g>`;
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
    const [cx, cy] = COAST_CTRL;
    x = (1 - f) ** 2 * x1 + 2 * (1 - f) * f * cx + f ** 2 * x2;
    y = (1 - f) ** 2 * y1 + 2 * (1 - f) * f * cy + f ** 2 * y2;
  }
  return `
    <g class="me-marker" transform="translate(${Math.round(x)}, ${Math.round(y)})">
      <rect x="-8" y="-8" width="16" height="16" fill="#06120b" opacity="0.9"/>
      <rect x="-6" y="-6" width="12" height="12" fill="#bd8630"/>
      <rect x="-4" y="-4" width="8" height="8" fill="#e8b648"/>
      <rect x="-2" y="-2" width="4" height="4" fill="#fff5c2"/>
    </g>
  `;
}
