// 북방 도트 지도 (07.5 하이브리드 PNG 지형 + SVG 오버레이, 지형 곡선 경로·선택지 포커스 단방향 연동).
// 위치는 그림용일 뿐이고, 실제 거리는 data/regions.ts ROADS 가 정한다. 이동은 아래 선택지로만 한다.

import { isDarkUi } from "../../core/explore/time";
import { neighbors } from "../../core/explore/travel";
import { PLACES, foundFlag, placeDone } from "../../data/places";
import { REGIONS, ROADS } from "../../data/regions";
import type { RegionId } from "../../shared/ids";
import { keysOf } from "../../shared/keys";
import type { GameState, Travel } from "../../shared/state";
import worldMapDayPng from "../../assets/scenes/world-map-day.png";
import worldMapNightPng from "../../assets/scenes/world-map-night.png";
import {
  MAP_POS,
  auroraShimmerOverlay,
  compassRose,
  focusArrow,
  pointsToPath,
  regionIcon,
  roadPoints,
  splitPolyline,
} from "./world-map-parts";

/** 현재 여행자 위치와 남은 길(me→to)·되돌아가는 길(me→from) 경로 계산 */
function travelGeometry(t: Travel) {
  const pts = roadPoints(t.from, t.to);
  const f = Math.max(0, Math.min(1, t.walked / t.total));
  const { at, before, after } = splitPolyline(pts, f);
  return {
    x: at[0],
    y: at[1],
    forwardPath: pointsToPath(after),
    backPath: f > 0 ? pointsToPath(before) : "",
  };
}

export function mapSvg(s: GameState, canDepart = false, canTurnBack = false): string {
  const dark = isDarkUi(s);
  const bgUrl = dark ? worldMapNightPng : worldMapDayPng;
  const reachable = new Set<RegionId>(canDepart ? neighbors(s.at).map((n) => n.to) : []);

  const roadLines: string[] = [];
  for (const r of ROADS) {
    const path = pointsToPath(roadPoints(r.a, r.b));
    const canWalk = canDepart && (r.a === s.at || r.b === s.at);
    const departOther = canWalk ? (r.a === s.at ? r.b : r.a) : null;
    // 길 위에서는 전체 길 대신 현재 위치→목적지 구간만 별도 오버레이로 강조한다
    const roadCls = canWalk ? " reachable" : "";
    const departAttr = departOther ? ` data-map-depart-road="${departOther}"` : "";
    roadLines.push(`<path d="${path}" class="road-shadow"/><path d="${path}" class="road${roadCls}"${departAttr}/>`);
  }

  const activeTravelSegments = s.travel
    ? (() => {
        const g = travelGeometry(s.travel);
        return (
          `<path d="${g.forwardPath}" class="road active"/>` +
          (canTurnBack && g.backPath ? `<path d="${g.backPath}" class="road road-turnback" data-map-turnback-road="1"/>` : "")
        );
      })()
    : "";

  const nodes = keysOf(MAP_POS).map((id) => {
    const [x, y] = MAP_POS[id];
    const here = !s.travel && s.at === id;
    const isDest = Boolean(s.travel && s.travel.to === id);
    const isTurnBack = Boolean(canTurnBack && s.travel && s.travel.from === id);
    const isReachable = reachable.has(id) || isTurnBack;
    const showRing = isReachable || isDest;
    const icon = regionIcon(id, x, y, here);
    const labelY = y + 29;
    return `
      <g class="map-node${here ? " here" : ""}${isReachable ? " reachable" : ""}${isDest ? " dest" : ""}" data-map-node="${id}">
        ${here ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" class="node-ring"/>` : ""}
        ${showRing ? `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" class="node-reach-ring"/>` : ""}
        <rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="#06120b" opacity="0.86"/>
        <rect x="${x - 12}" y="${y - 12}" width="24" height="24" class="node-bg${here ? " here" : ""}${isReachable ? " reachable" : ""}"/>
        <rect x="${x - 10}" y="${y - 10}" width="20" height="1" fill="#4b7b57" opacity="0.45"/>
        <rect x="${x - 11}" y="${y - 11}" width="2" height="2" fill="${here ? "#e8b648" : showRing ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x + 9}" y="${y - 11}" width="2" height="2" fill="${here ? "#e8b648" : showRing ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x - 11}" y="${y + 9}" width="2" height="2" fill="${here ? "#e8b648" : showRing ? "#cbe4bf" : "#60906a"}"/>
        <rect x="${x + 9}" y="${y + 9}" width="2" height="2" fill="${here ? "#e8b648" : showRing ? "#cbe4bf" : "#60906a"}"/>
        ${icon}
        ${showRing ? focusArrow(x, y - 18) : ""}
        <text x="${x}" y="${labelY}" class="label${here ? " here" : ""}${isReachable ? " reachable" : ""}">${REGIONS[id].name}</text>
        ${REGIONS[id].town !== REGIONS[id].name ? `<text x="${x}" y="${labelY + 13}" class="sublabel">${REGIONS[id].town}</text>` : ""}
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
        <rect x="3" y="3" width="634" height="274" fill="none" stroke="${frameStroke}" stroke-width="1" opacity="0.72"/>
        <rect x="6" y="6" width="628" height="268" fill="none" stroke="${frameInner}" stroke-width="1" opacity="0.35"/>
        <rect x="3" y="3" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="632" y="3" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="3" y="272" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        <rect x="632" y="272" width="5" height="5" fill="${frameStroke}" opacity="0.85"/>
        ${roadLines.join("")}
        ${activeTravelSegments}
        ${nodes}
        ${spots(s, canDepart)}
        ${traveler(s)}
        ${compassRose(596, 238, dark)}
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

/** 찾은 숨은 장소 (03 G5): 지역 곁에 작은 마름모. 아래 곁길 선택지 포커스 시 강조 */
function spots(s: GameState, canDepart: boolean): string {
  return keysOf(MAP_POS)
    .map((id) => {
      const [x, y] = MAP_POS[id];
      return PLACES.filter((p) => p.hidden && p.region === id)
        .map((p, i) => {
          if (!s.flags.includes(foundFlag(p.id))) return "";
          const cx = x + (i === 0 ? -26 : 26);
          const cy = y - 18;
          const done = placeDone(p, s.flags);
          const local = canDepart && id === s.at;
          return `<g class="spot${done ? " done" : ""}" data-map-spot="${p.id}"><title>${p.name}${done ? " (완료)" : ""}</title><path d="M${cx} ${cy - 7} L${cx + 7} ${cy} L${cx} ${cy + 7} L${cx - 7} ${cy} Z" fill="#06120b" opacity="0.85"/><path d="M${cx} ${cy - 5} L${cx + 5} ${cy} L${cx} ${cy + 5} L${cx - 5} ${cy} Z"/>${local ? focusArrow(cx, cy - 9, true) : ""}</g>`;
        })
        .join("");
    })
    .join("");
}

/** 길 위에 있으면 지금 자리에 여행자 마커를 찍는다 */
function traveler(s: GameState): string {
  const t = s.travel;
  if (!t) return "";
  const { x, y } = travelGeometry(t);
  return `
    <g class="me-marker" transform="translate(${Math.round(x)}, ${Math.round(y)})">
      <rect x="-8" y="-8" width="16" height="16" fill="#06120b" opacity="0.9"/>
      <rect x="-6" y="-6" width="12" height="12" fill="#bd8630"/>
      <rect x="-4" y="-4" width="8" height="8" fill="#e8b648"/>
      <rect x="-2" y="-2" width="4" height="4" fill="#fff5c2"/>
    </g>
  `;
}
