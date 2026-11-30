// 길 위 그림: 지역 4곳의 길, 야영 모닥불, 길가 떠돌이 상인.

import type { RegionId } from "../data/regions";
import { sky, snowDots, mountains, pineTree, giantRibs, campfire, travelerSilhouette, seatedTraveler, irsaSilhouette } from "./art-parts";

export function roadBg(region: RegionId, showTraveler: boolean, withIrsa = false, irsaDown = false, night = true): string {
  const walker = showTraveler
    ? `${travelerSilhouette(84, 86)}${withIrsa ? irsaSilhouette(64, 88, irsaDown) : ""}`
    : "";
  if (region === "harbor") {
    return `
      ${sky(night, false)}
      <rect x="0" y="66" width="320" height="44" fill="${night ? "#102133" : "#3a6b94"}"/>
      <polygon points="0,56 150,72 320,78 320,110 0,110" fill="${night ? "#222a38" : "#6c7685"}"/>
      <polygon points="0,78 320,86 320,110 0,110" fill="${night ? "#2d3647" : "#8d96a3"}"/>
      <rect x="230" y="72" width="28" height="4" fill="${night ? "#8fb3d9" : "#eef5fc"}" opacity="${night ? "0.5" : "0.75"}"/>
      ${walker}
      ${snowDots()}
    `;
  }
  if (region === "pines") {
    return `
      ${sky(night, false)}
      ${mountains(night ? "#162326" : "#567078", night ? "#2a4042" : "#dce8f2")}
      ${pineTree(24, 78, 1.3, night)}
      ${pineTree(60, 74, 1.0, night)}
      ${pineTree(120, 72, 0.85, night)}
      ${pineTree(210, 74, 0.95, night)}
      ${pineTree(258, 76, 1.2, night)}
      ${pineTree(296, 78, 1.35, night)}
      <rect x="0" y="76" width="320" height="34" fill="${night ? "#1b2429" : "#b8cad6"}"/>
      <polygon points="116,76 204,76 250,110 70,110" fill="${night ? "#2c3740" : "#8f9ca6"}"/>
      ${walker}
      ${snowDots()}
    `;
  }
  if (region === "bones") {
    return `
      ${sky(night, false)}
      <ellipse cx="76" cy="76" rx="68" ry="22" fill="${night ? "#1f1d26" : "#78736d"}"/>
      <ellipse cx="250" cy="76" rx="74" ry="24" fill="${night ? "#1b1921" : "#6c6762"}"/>
      ${giantRibs(18, 48, night)}
      ${giantRibs(216, 46, night)}
      <rect x="0" y="76" width="320" height="34" fill="${night ? "#191820" : "#8f8a82"}"/>
      <polygon points="124,76 196,76 238,110 82,110" fill="${night ? "#292630" : "#aba498"}"/>
      ${walker}
    `;
  }
  return `
    ${sky(night, true)}
    ${mountains(night ? "#1c273d" : "#5e7491", night ? "#9ec3e6" : "#f0f6fc")}
    <rect x="0" y="74" width="320" height="36" fill="${night ? "#243045" : "#c7d8e8"}"/>
    <rect x="0" y="74" width="320" height="6" fill="${night ? "#7c98b8" : "#eef5fc"}"/>
    <polygon points="128,76 192,76 236,110 84,110" fill="${night ? "#32425e" : "#9db3c9"}"/>
    ${walker}
    ${snowDots()}
  `;
}

export function campBg(region: RegionId, withIrsa = false, irsaDown = false, night = true): string {
  return `
    ${sky(night, region === "plateau")}
    ${region === "pines" ? pineTree(42, 76, 1.1, night) + pineTree(278, 76, 1.1, night) : ""}
    ${region === "bones" ? giantRibs(220, 48, night) : ""}
    <rect x="0" y="76" width="320" height="34" fill="${night ? "#171b24" : "#9baab8"}"/>
    <!-- 작은 천막 -->
    <polygon points="32,80 72,48 112,80" fill="${night ? "#3a3342" : "#786c70"}"/>
    <polygon points="58,80 72,58 86,80" fill="${night ? "#18151f" : "#3a343b"}"/>
    <!-- 모닥불 옆 쉬는 플레이어 (동료 동행 시 반대편에 이르사도 함께) -->
    ${seatedTraveler(136, 86)}
    ${campfire(176, 80)}
    ${withIrsa ? irsaSilhouette(216, 84, irsaDown) : ""}
    ${snowDots()}
  `;
}

export function roadShopBg(region: RegionId, night = true): string {
  const backdrop =
    region === "harbor"
      ? `<rect x="0" y="68" width="320" height="42" fill="${night ? "#102133" : "#3a6b94"}"/><polygon points="0,70 320,76 320,110 0,110" fill="${night ? "#232c3b" : "#7e8896"}"/>`
      : region === "pines"
      ? `${pineTree(28, 78, 1.15, night)}${pineTree(60, 76, 0.95, night)}${pineTree(286, 78, 1.2, night)}<rect x="0" y="76" width="320" height="34" fill="${night ? "#1b2429" : "#b8cad6"}"/>`
      : region === "bones"
      ? `${giantRibs(22, 48, night)}${giantRibs(236, 52, night)}<rect x="0" y="76" width="320" height="34" fill="${night ? "#1a1921" : "#8f8a82"}"/>`
      : `${mountains(night ? "#1c273d" : "#5e7491", night ? "#9ec3e6" : "#f0f6fc")}<rect x="0" y="76" width="320" height="34" fill="${night ? "#243045" : "#c7d8e8"}"/><rect x="0" y="76" width="320" height="5" fill="${night ? "#7c98b8" : "#eef5fc"}"/>`;

  return `
    ${sky(night, region === "plateau")}
    ${backdrop}
    <!-- 길가 짐수레와 천막 -->
    <rect x="96" y="42" width="112" height="38" fill="#2a242c"/>
    <polygon points="86,44 152,24 218,44" fill="#6e4b3a"/>
    <polygon points="94,44 152,28 210,44" fill="#8c6248"/>
    <!-- 천막 기둥과 매달린 등불 -->
    <rect x="96" y="44" width="4" height="38" fill="#4f3728"/>
    <rect x="204" y="44" width="4" height="38" fill="#4f3728"/>
    <rect x="196" y="48" width="6" height="9" fill="#e0ad48"/>
    <ellipse cx="199" cy="52" rx="22" ry="14" fill="#e0ad48" opacity="0.16"/>
    <!-- 펼쳐 놓은 짐 보따리·궤짝·수레바퀴 -->
    <rect x="108" y="66" width="24" height="14" fill="#593f2b"/>
    <rect x="136" y="70" width="18" height="10" fill="#78634a"/>
    <rect x="158" y="72" width="14" height="8" fill="#c79e54"/>
    <rect x="114" y="60" width="6" height="6" fill="#dc6363"/>
    <rect x="122" y="60" width="6" height="6" fill="#7ed186"/>
    <!-- 수레 바퀴 -->
    <circle cx="88" cy="80" r="10" fill="none" stroke="#5e432e" stroke-width="3"/>
    <circle cx="88" cy="80" r="2" fill="#8c6745"/>
    <!-- 길가 작은 화로 -->
    ${campfire(246, 80)}
  `;
}
