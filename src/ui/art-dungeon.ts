// 던전 그림: 지역 던전 4곳과 고정 장소(가라앉은 등대·벼락 맞은 소나무·두개골 틈).

import type { RegionId } from "../data/regions";
import { nightSky, pineTree } from "./art-parts";

export function dungeonBg(region: RegionId, place?: string): string {
  if (place === "sunken_light") {
    return `
      ${nightSky(false)}
      <rect x="0" y="72" width="320" height="38" fill="#0f2136"/>
      <polygon points="134,18 186,18 198,92 122,92" fill="#343b4d"/>
      <rect x="142" y="10" width="36" height="14" fill="#4d576e"/>
      <rect x="150" y="13" width="20" height="8" fill="#e0ad48" opacity="0.8"/>
      <polygon points="170,15 310,2 310,34 170,20" fill="#e0ad48" opacity="0.1"/>
    `;
  }
  if (place === "struck_pine") {
    return `
      ${nightSky(false)}
      <rect x="0" y="76" width="320" height="34" fill="#172024"/>
      <polygon points="136,80 150,12 158,80" fill="#2e241f"/>
      <polygon points="164,80 172,14 186,80" fill="#261d19"/>
      <rect x="158" y="24" width="6" height="54" fill="#100e14"/>
      ${pineTree(48, 78, 1.1)}
      ${pineTree(272, 78, 1.1)}
    `;
  }
  if (place === "skull_rift") {
    return `
      <rect x="0" y="0" width="320" height="110" fill="#0e1b2b"/>
      <polygon points="0,0 74,0 52,110 0,110" fill="#203b57"/>
      <polygon points="320,0 246,0 268,110 320,110" fill="#203b57"/>
      <!-- 얼음 속 거인 두개골 실루엣 -->
      <rect x="104" y="16" width="112" height="68" fill="#8ca6bd" opacity="0.32"/>
      <rect x="122" y="34" width="28" height="24" fill="#0c1724"/>
      <rect x="170" y="34" width="28" height="24" fill="#0c1724"/>
      <rect x="130" y="42" width="12" height="10" fill="#5bc0ff" opacity="0.65"/>
      <rect x="178" y="42" width="12" height="10" fill="#5bc0ff" opacity="0.65"/>
      <rect x="0" y="84" width="320" height="26" fill="#183047"/>
    `;
  }
  if (region === "harbor") {
    return `
      <rect x="0" y="0" width="320" height="110" fill="#101520"/>
      <polygon points="0,0 320,0 320,26 248,18 160,28 72,18 0,30" fill="#222a38"/>
      <rect x="0" y="80" width="320" height="30" fill="#152333"/>
      <rect x="34" y="24" width="4" height="58" fill="#6e5740"/>
      <rect x="242" y="64" width="24" height="18" fill="#4f3724" stroke="#2c1d12" stroke-width="2"/>
      <rect x="270" y="68" width="20" height="14" fill="#453020" stroke="#2c1d12" stroke-width="2"/>
      <rect x="64" y="38" width="6" height="10" fill="#e0ad48" opacity="0.8"/>
      <ellipse cx="67" cy="43" rx="22" ry="14" fill="#e0ad48" opacity="0.12"/>
    `;
  }
  if (region === "pines") {
    return `
      <rect x="0" y="0" width="320" height="110" fill="#141114"/>
      <!-- 광산 나무 버팀목 -->
      <rect x="30" y="0" width="16" height="110" fill="#3a281d"/>
      <rect x="274" y="0" width="16" height="110" fill="#3a281d"/>
      <rect x="30" y="0" width="260" height="16" fill="#473123"/>
      <rect x="78" y="16" width="10" height="68" fill="#2b1d15"/>
      <rect x="232" y="16" width="10" height="68" fill="#2b1d15"/>
      <rect x="0" y="82" width="320" height="28" fill="#221d1c"/>
      <!-- 녹슨 레일 -->
      <line x1="126" y1="82" x2="96" y2="110" stroke="#5e493e" stroke-width="3"/>
      <line x1="194" y1="82" x2="224" y2="110" stroke="#5e493e" stroke-width="3"/>
      <rect x="48" y="32" width="6" height="10" fill="#e0ad48"/>
      <ellipse cx="51" cy="37" rx="22" ry="14" fill="#e0ad48" opacity="0.14"/>
    `;
  }
  if (region === "plateau") {
    return `
      <rect x="0" y="0" width="320" height="110" fill="#0d1b2c"/>
      <polygon points="0,0 64,0 44,110 0,110" fill="#22405e"/>
      <polygon points="320,0 256,0 276,110 320,110" fill="#22405e"/>
      <!-- 고드름 -->
      <polygon points="84,0 92,0 88,24" fill="#7eb4e0" opacity="0.7"/>
      <polygon points="128,0 138,0 133,30" fill="#9ed2fa" opacity="0.65"/>
      <polygon points="196,0 206,0 201,26" fill="#7eb4e0" opacity="0.7"/>
      <polygon points="234,0 242,0 238,20" fill="#9ed2fa" opacity="0.6"/>
      <rect x="0" y="82" width="320" height="28" fill="#18324a"/>
      <rect x="0" y="82" width="320" height="4" fill="#5b8eb8" opacity="0.6"/>
    `;
  }
  // bones 고분
  return `
    <rect x="0" y="0" width="320" height="110" fill="#121118"/>
    <rect x="0" y="0" width="320" height="18" fill="#22202b"/>
    <rect x="26" y="18" width="22" height="66" fill="#2c2936"/>
    <rect x="272" y="18" width="22" height="66" fill="#2c2936"/>
    <rect x="86" y="28" width="34" height="42" fill="#191721" stroke="#363242" stroke-width="2"/>
    <rect x="200" y="28" width="34" height="42" fill="#191721" stroke="#363242" stroke-width="2"/>
    <rect x="0" y="82" width="320" height="28" fill="#1e1c26"/>
    <rect x="52" y="34" width="6" height="10" fill="#5bc0ff" opacity="0.8"/>
    <ellipse cx="55" cy="39" rx="20" ry="12" fill="#5bc0ff" opacity="0.14"/>
    <rect x="262" y="34" width="6" height="10" fill="#5bc0ff" opacity="0.8"/>
    <ellipse cx="265" cy="39" rx="20" ry="12" fill="#5bc0ff" opacity="0.14"/>
  `;
}
