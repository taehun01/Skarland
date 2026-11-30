// 마을 그림: 마을 4곳(낮·밤), 마을 상점 안, 룬새김이 집, 형제단 회관.

import type { RegionId } from "../data/regions";
import { sky, snowDots, mountains, pineTree, giantRibs, campfire } from "./art-parts";

export function townBg(region: RegionId, night = true): string {
  if (region === "harbor") {
    const sea = night ? "#102236" : "#3a6b94";
    const wave = night ? "#244261" : "#6ea0c7";
    const plank = night ? "#382a22" : "#6e513e";
    const post = night ? "#291e18" : "#4d382a";
    const wall = night ? "#2a2836" : "#565366";
    const roof = night ? "#3c374a" : "#6c647d";
    const win = night ? "#e0ad48" : "#d9c282";
    const sideWall = night ? "#23222e" : "#474659";
    return `
      ${sky(night, false)}
      <!-- 바다와 부두 -->
      <rect x="0" y="70" width="320" height="40" fill="${sea}"/>
      <rect x="14" y="88" width="28" height="3" fill="${wave}"/>
      <rect x="128" y="94" width="36" height="3" fill="${wave}"/>
      <!-- 묶인 배 -->
      <polygon points="36,74 106,74 96,86 44,86" fill="${night ? "#3d2c22" : "#694a36"}"/>
      <rect x="68" y="34" width="4" height="40" fill="${night ? "#4f3a2c" : "#785741"}"/>
      <polygon points="72,38 96,62 72,62" fill="${night ? "#9ea8b8" : "#eef2f7"}" opacity="${night ? "0.7" : "0.92"}"/>
      <!-- 부두 판자와 여관 '젖은 닻' -->
      <rect x="136" y="70" width="184" height="14" fill="${plank}"/>
      <rect x="150" y="84" width="8" height="26" fill="${post}"/>
      <rect x="220" y="84" width="8" height="26" fill="${post}"/>
      <rect x="290" y="84" width="8" height="26" fill="${post}"/>
      <rect x="172" y="38" width="74" height="32" fill="${wall}"/>
      <polygon points="164,38 209,18 254,38" fill="${roof}"/>
      <rect x="228" y="16" width="10" height="16" fill="${night ? "#3a3742" : "#635f6e"}"/>
      <rect x="230" y="4" width="6" height="10" fill="${night ? "#7a8499" : "#e3e9f2"}" opacity="${night ? "0.45" : "0.75"}"/>
      <rect x="188" y="48" width="12" height="12" fill="${win}"/>
      <rect x="216" y="48" width="12" height="12" fill="${win}"/>
      <rect x="256" y="48" width="48" height="22" fill="${sideWall}"/>
      <rect x="268" y="54" width="8" height="8" fill="${night ? "#c9933a" : "#c7b278"}"/>
      ${snowDots()}
    `;
  }
  if (region === "pines") {
    return `
      ${sky(night, false)}
      ${mountains(night ? "#172426" : "#567078", night ? "#2c4242" : "#dce8f2")}
      ${pineTree(24, 78, 1.2, night)}
      ${pineTree(58, 76, 1.0, night)}
      ${pineTree(268, 76, 1.1, night)}
      ${pineTree(298, 78, 1.25, night)}
      <!-- 눈밭 -->
      <rect x="0" y="76" width="320" height="34" fill="${night ? "#1d262b" : "#b9cad6"}"/>
      <rect x="0" y="76" width="320" height="5" fill="${night ? "#4b606e" : "#e6eff7"}"/>
      <!-- 통나무 여관 '송진 단지' -->
      <rect x="108" y="42" width="96" height="36" fill="${night ? "#453023" : "#78533b"}"/>
      <polygon points="98,42 156,18 214,42" fill="${night ? "#5e4a3c" : "#8c705c"}"/>
      <polygon points="104,42 156,22 208,42" fill="${night ? "#9fb5c9" : "#eef4fa"}" opacity="${night ? "0.35" : "0.75"}"/>
      <rect x="126" y="52" width="14" height="12" fill="${night ? "#e0ad48" : "#d9c282"}"/>
      <rect x="172" y="52" width="14" height="12" fill="${night ? "#e0ad48" : "#d9c282"}"/>
      <rect x="148" y="56" width="16" height="22" fill="${night ? "#2c1d14" : "#4a3122"}"/>
      <!-- 통나무 더미 -->
      <rect x="216" y="68" width="24" height="10" fill="${night ? "#573d2b" : "#855e43"}"/>
      ${snowDots()}
    `;
  }
  if (region === "bones") {
    return `
      ${sky(night, false)}
      <!-- 봉분 언덕 -->
      <ellipse cx="64" cy="78" rx="56" ry="24" fill="${night ? "#201e26" : "#78736d"}"/>
      <ellipse cx="268" cy="78" rx="58" ry="26" fill="${night ? "#1c1a22" : "#6c6762"}"/>
      <!-- 대지 -->
      <rect x="0" y="76" width="320" height="34" fill="${night ? "#1b1a21" : "#8f8a82"}"/>
      <rect x="0" y="76" width="320" height="4" fill="${night ? "#3f3b47" : "#b8b2a6"}"/>
      <!-- 거인 뼈 기둥과 '갈비뼈 지붕' -->
      ${giantRibs(24, 52, night)}
      <rect x="116" y="42" width="88" height="34" fill="${night ? "#292630" : "#5e5854"}"/>
      <path d="M108 44 Q160 12 212 44" fill="none" stroke="${night ? "#c9bfa8" : "#ede6d6"}" stroke-width="6"/>
      <path d="M124 44 Q160 22 196 44" fill="none" stroke="${night ? "#a69c86" : "#d6cebc"}" stroke-width="4"/>
      <rect x="132" y="52" width="12" height="12" fill="${night ? "#e0ad48" : "#d9c282"}"/>
      <rect x="176" y="52" width="12" height="12" fill="${night ? "#e0ad48" : "#d9c282"}"/>
      <rect x="153" y="56" width="14" height="20" fill="${night ? "#191720" : "#3a3635"}"/>
      ${giantRibs(228, 52, night)}
    `;
  }
  // plateau: 바람막이 초소 + (밤엔 오로라)
  return `
    ${sky(night, true)}
    ${mountains(night ? "#1b263b" : "#5e7491", night ? "#8fb3d9" : "#f0f6fc")}
    <rect x="0" y="76" width="320" height="34" fill="${night ? "#222d40" : "#c7d8e8"}"/>
    <rect x="0" y="76" width="320" height="6" fill="${night ? "#6f89a8" : "#eef5fc"}"/>
    <!-- 겹겹이 돌벽과 움막 '푸른 불' -->
    <rect x="40" y="54" width="240" height="24" fill="${night ? "#2f3a4f" : "#6c7b91"}"/>
    <rect x="40" y="48" width="24" height="6" fill="${night ? "#3c4963" : "#7e8fa6"}"/>
    <rect x="92" y="48" width="24" height="6" fill="${night ? "#3c4963" : "#7e8fa6"}"/>
    <rect x="204" y="48" width="24" height="6" fill="${night ? "#3c4963" : "#7e8fa6"}"/>
    <rect x="256" y="48" width="24" height="6" fill="${night ? "#3c4963" : "#7e8fa6"}"/>
    <rect x="128" y="42" width="64" height="36" fill="${night ? "#232c3d" : "#55647a"}"/>
    <polygon points="122,42 160,26 198,42" fill="${night ? "#465978" : "#8ba0bd"}"/>
    <rect x="150" y="54" width="20" height="16" fill="#5bc0ff" opacity="${night ? "0.85" : "0.75"}"/>
    <ellipse cx="160" cy="62" rx="22" ry="12" fill="#5bc0ff" opacity="${night ? "0.2" : "0.12"}"/>
    ${snowDots()}
  `;
}

export function townShopBg(): string {
  return `
    <rect x="0" y="0" width="320" height="110" fill="#1b1517"/>
    <!-- 실내 나무 기둥과 벽 판자 -->
    <rect x="14" y="0" width="14" height="110" fill="#2c201a"/>
    <rect x="292" y="0" width="14" height="110" fill="#2c201a"/>
    <rect x="28" y="0" width="264" height="12" fill="#291e18"/>
    <!-- 카운터 -->
    <rect x="0" y="68" width="320" height="42" fill="#36251b"/>
    <rect x="0" y="66" width="320" height="5" fill="#5c402d"/>
    <rect x="134" y="54" width="18" height="12" fill="#7a5e44"/>
    <rect x="138" y="50" width="10" height="4" fill="#e0ad48"/>
    <!-- 진열 선반 2단과 물약·무기·방패 -->
    <rect x="44" y="26" width="232" height="5" fill="#4f3728"/>
    <rect x="44" y="46" width="232" height="5" fill="#4f3728"/>
    <rect x="58" y="16" width="8" height="10" fill="#dc6363"/>
    <rect x="74" y="16" width="8" height="10" fill="#7eb4e0"/>
    <rect x="90" y="16" width="8" height="10" fill="#7ed186"/>
    <rect x="110" y="18" width="12" height="8" fill="#c79e54"/>
    <rect x="202" y="20" width="48" height="4" fill="#c7d1de"/>
    <rect x="194" y="18" width="8" height="8" fill="#e0ad48"/>
    <!-- 아랫단 방패·가죽 갑옷 -->
    <rect x="64" y="34" width="16" height="12" fill="#5e7294"/>
    <rect x="68" y="37" width="8" height="6" fill="#9cb3d1"/>
    <rect x="218" y="34" width="20" height="12" fill="#6b513e"/>
    <!-- 천장 등불 -->
    <rect x="159" y="12" width="2" height="16" fill="#5e5348"/>
    <rect x="155" y="28" width="10" height="12" fill="#e0ad48"/>
    <ellipse cx="160" cy="34" rx="38" ry="20" fill="#e0ad48" opacity="0.16"/>
  `;
}

export function runeShopBg(): string {
  return `
    <rect x="0" y="0" width="320" height="110" fill="#11131f"/>
    <rect x="0" y="74" width="320" height="36" fill="#1e2030"/>
    <!-- 빛나는 룬석 셋 -->
    <polygon points="88,74 96,34 114,34 122,74" fill="#293045"/>
    <rect x="103" y="44" width="4" height="20" fill="#7eb4e0"/>
    <rect x="98" y="50" width="14" height="4" fill="#7eb4e0"/>
    <polygon points="142,74 150,24 170,24 178,74" fill="#2e354d"/>
    <rect x="158" y="34" width="4" height="26" fill="#9ef0ff"/>
    <rect x="152" y="40" width="16" height="4" fill="#9ef0ff"/>
    <rect x="152" y="50" width="16" height="4" fill="#9ef0ff"/>
    <ellipse cx="160" cy="48" rx="32" ry="22" fill="#7eb4e0" opacity="0.16"/>
    <polygon points="198,74 206,36 224,36 232,74" fill="#293045"/>
    <rect x="213" y="46" width="4" height="18" fill="#e0ad48"/>
    <rect x="208" y="52" width="14" height="4" fill="#e0ad48"/>
  `;
}

export function hallBg(): string {
  return `
    <rect x="0" y="0" width="320" height="110" fill="#17151c"/>
    <rect x="0" y="76" width="320" height="34" fill="#23202a"/>
    <!-- 갈비뼈 대들보 -->
    <path d="M18 76 Q160 -10 302 76" fill="none" stroke="#8c8373" stroke-width="8"/>
    <path d="M48 76 Q160 12 272 76" fill="none" stroke="#6b6458" stroke-width="5"/>
    <!-- 벽면 이름패 -->
    <rect x="52" y="38" width="40" height="28" fill="#29242e" stroke="#474152" stroke-width="2"/>
    <rect x="58" y="44" width="28" height="3" fill="#9e9585"/>
    <rect x="58" y="51" width="28" height="3" fill="#9e9585"/>
    <rect x="58" y="58" width="28" height="3" fill="#9e9585"/>
    <rect x="228" y="38" width="40" height="28" fill="#29242e" stroke="#474152" stroke-width="2"/>
    <rect x="234" y="44" width="28" height="3" fill="#9e9585"/>
    <rect x="234" y="51" width="28" height="3" fill="#9e9585"/>
    <rect x="234" y="58" width="28" height="3" fill="#9e9585"/>
    <!-- 중앙 화로 -->
    <rect x="138" y="70" width="44" height="10" fill="#3a3742"/>
    ${campfire(160, 68)}
  `;
}
