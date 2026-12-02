// 이야기 장면 그림: 처음 화면 전경, 프롤로그 카드 셋, 오프닝(죄수선·유빙·해안), 메인 고정 장면.

import { dungeonBg } from "./art-dungeon";
import { wrapSvg, daySky, nightSky, snowDots, mountains, pineTree, giantRibs, campfire } from "./art-parts";
import { lookupHybridScene, wrapHybridScene } from "./art-scenes";
import { hallBg } from "./art-town";

const EMPTY_CTX = { night: true, showTraveler: false, withIrsa: false, irsaDown: false };

/** 처음 화면용 스카르란드 전경 도트 배너 */
export function titleArtSvg(): string {
  const hybrid = lookupHybridScene("story:title");
  if (hybrid) return wrapHybridScene(hybrid.bg, hybrid.overlay(EMPTY_CTX), "스카르란드 전경");
  return wrapSvg(`
    ${nightSky(true)}
    ${mountains("#1b2336", "#314261")}
    ${giantRibs(210, 56)}
    <rect x="0" y="78" width="320" height="32" fill="#182030"/>
    <rect x="0" y="78" width="320" height="4" fill="#32425e"/>
    ${pineTree(32, 76, 1.1)}
    ${pineTree(58, 78, 0.9)}
    ${pineTree(286, 76, 1.1)}
    ${campfire(160, 84)}
    ${snowDots()}
  `, "스카르란드 전경");
}

/** 새로 시작 프롤로그 도입 카드별 도트 일러스트 (0: 스카르란드, 1: 서리 바다와 죄수선, 2: 선창 사다리와 등불) */
export function prologueArtSvg(step: number): string {
  const labels = ["겨울의 스카르란드", "유빙 사이를 가는 죄수선", "배 밑창으로 내려가는 사다리"];
  const idx = Math.max(0, Math.min(2, step));
  const hybrid = lookupHybridScene(`story:prologue:${idx}`);
  if (hybrid) return wrapHybridScene(hybrid.bg, hybrid.overlay(EMPTY_CTX), labels[idx]);
  if (step === 0) {
    return wrapSvg(`
      ${nightSky(true)}
      ${mountains("#151c2c", "#2c3d59")}
      ${giantRibs(110, 54)}
      ${giantRibs(236, 60)}
      <rect x="0" y="76" width="320" height="34" fill="#131926"/>
      <rect x="0" y="76" width="320" height="3" fill="#2b3a54"/>
      <!-- 멀리 능선 위 봉화 불빛 -->
      <rect x="262" y="48" width="4" height="6" fill="#2c241d"/>
      <rect x="262" y="44" width="4" height="4" fill="#e69a3c"/>
      <ellipse cx="264" cy="46" rx="12" ry="7" fill="#e69a3c" opacity="0.22"/>
      ${pineTree(26, 76, 1.1)}
      ${pineTree(52, 79, 0.85)}
      ${pineTree(292, 77, 1.0)}
      ${snowDots()}
    `, "겨울의 스카르란드");
  }
  if (step === 1) {
    return wrapSvg(`
      ${nightSky(false)}
      <!-- 검은 북방 바다와 물결 -->
      <rect x="0" y="64" width="320" height="46" fill="#0b1524"/>
      <rect x="0" y="64" width="320" height="3" fill="#1d334f"/>
      <rect x="18" y="82" width="34" height="2" fill="#182c45"/>
      <rect x="196" y="90" width="46" height="2" fill="#182c45"/>
      <rect x="108" y="98" width="28" height="2" fill="#182c45"/>
      <!-- 떠다니는 유빙 -->
      <polygon points="14,76 42,72 56,80 10,82" fill="#6d92b5"/>
      <polygon points="14,76 42,72 36,77 10,79" fill="#a8c9e6"/>
      <polygon points="244,74 282,70 296,80 238,80" fill="#5c82a6"/>
      <polygon points="244,74 282,70 274,75 240,77" fill="#9bc0e0"/>
      <polygon points="186,86 212,84 220,90 182,90" fill="#4f7396"/>
      <!-- 죄수선 실루엣 -->
      <polygon points="104,70 212,70 198,82 118,82" fill="#211917"/>
      <rect x="116" y="66" width="84" height="4" fill="#2e231e"/>
      <!-- 돛대와 찢긴 돛 -->
      <rect x="156" y="24" width="4" height="44" fill="#3a2c24"/>
      <rect x="132" y="34" width="52" height="3" fill="#3a2c24"/>
      <polygon points="136,37 180,37 174,60 140,58" fill="#292c38"/>
      <polygon points="136,37 158,37 156,59 140,58" fill="#353a4a"/>
      <!-- 선미 작은 등불 -->
      <rect x="200" y="60" width="4" height="6" fill="#473c32"/>
      <rect x="201" y="61" width="2" height="4" fill="#f0b84b"/>
      <ellipse cx="202" cy="63" rx="14" ry="8" fill="#f0b84b" opacity="0.22"/>
      ${snowDots()}
    `, "유빙 사이를 가는 죄수선");
  }
  return wrapSvg(`
    <rect x="0" y="0" width="320" height="110" fill="#0d0b10"/>
    <!-- 어두운 갑판 천장과 나무 기둥 -->
    <rect x="0" y="0" width="320" height="18" fill="#201713"/>
    <rect x="0" y="88" width="320" height="22" fill="#1c1411"/>
    <rect x="36" y="18" width="12" height="70" fill="#281d18"/>
    <rect x="272" y="18" width="12" height="70" fill="#281d18"/>
    <!-- 열린 선창 입구와 내려오는 빛줄기 -->
    <rect x="128" y="0" width="64" height="18" fill="#162233"/>
    <polygon points="132,18 188,18 228,88 92,88" fill="#e0ad48" opacity="0.1"/>
    <!-- 나무 사다리 -->
    <rect x="144" y="16" width="4" height="72" fill="#473528"/>
    <rect x="172" y="16" width="4" height="72" fill="#473528"/>
    <rect x="148" y="28" width="24" height="3" fill="#594333"/>
    <rect x="148" y="42" width="24" height="3" fill="#594333"/>
    <rect x="148" y="56" width="24" height="3" fill="#594333"/>
    <rect x="148" y="70" width="24" height="3" fill="#594333"/>
    <!-- 위에서 다가오는 등불 -->
    <rect x="157" y="10" width="6" height="9" fill="#f2bd52"/>
    <ellipse cx="160" cy="16" rx="26" ry="12" fill="#f2bd52" opacity="0.24"/>
    <!-- 바닥의 쇠사슬 -->
    <rect x="108" y="84" width="34" height="3" fill="#5c6273" stroke-dasharray="4 2"/>
    <rect x="178" y="84" width="36" height="3" fill="#5c6273" stroke-dasharray="4 2"/>
  `, "배 밑창으로 내려가는 사다리");
}

export function openingBg(scene: string): string {
  if (scene === "hold" || scene === "wreck") {
    const broken = scene === "wreck";
    return `
      <rect x="0" y="0" width="320" height="110" fill="#131015"/>
      <!-- 선체 나무 판자 -->
      <rect x="0" y="0" width="320" height="16" fill="#241a15"/>
      <rect x="0" y="84" width="320" height="26" fill="#241a15"/>
      <rect x="24" y="16" width="12" height="68" fill="#2d211b"/>
      <rect x="284" y="16" width="12" height="68" fill="#2d211b"/>
      <!-- 쇠창살과 등불 -->
      <rect x="132" y="16" width="56" height="32" fill="#0b0d14" stroke="#3d353b" stroke-width="2"/>
      <rect x="146" y="16" width="3" height="32" fill="#4c4857"/>
      <rect x="160" y="16" width="3" height="32" fill="#4c4857"/>
      <rect x="174" y="16" width="3" height="32" fill="#4c4857"/>
      <rect x="159" y="0" width="2" height="26" fill="#5e5348"/>
      <rect x="155" y="26" width="10" height="12" fill="#e0ad48" opacity="0.85"/>
      <ellipse cx="160" cy="34" rx="34" ry="18" fill="#e0ad48" opacity="0.14"/>
      ${
        broken
          ? `<polygon points="0,30 68,54 46,84 0,84" fill="#183047"/><rect x="0" y="76" width="320" height="14" fill="#1f3c57" opacity="0.7"/><polygon points="24,42 54,60 18,74" fill="#9bc2e0"/>`
          : `<rect x="74" y="74" width="40" height="3" fill="#636878" stroke-dasharray="4 2"/><rect x="206" y="74" width="40" height="3" fill="#636878"/>`
      }
    `;
  }
  if (scene === "ice") {
    return `
      ${nightSky(false)}
      <rect x="0" y="64" width="320" height="46" fill="#0d1b2b"/>
      <!-- 멀리 절벽 -->
      <polygon points="220,64 260,30 320,24 320,64" fill="#1e2738"/>
      <!-- 가라앉는 배 돛대 -->
      <line x1="74" y1="68" x2="92" y2="34" stroke="#47372c" stroke-width="3"/>
      <polygon points="84,48 92,34 106,52" fill="#828a99" opacity="0.5"/>
      <!-- 유빙 판 -->
      <polygon points="72,82 232,78 248,96 58,98" fill="#8fb3d9"/>
      <polygon points="72,82 232,78 228,85 76,88" fill="#c7e0f5"/>
      ${snowDots()}
    `;
  }
  if (scene === "out") {
    return `
      ${daySky()}
      <rect x="0" y="68" width="320" height="42" fill="#3a658a"/>
      <polygon points="0,42 110,64 140,110 0,110" fill="#59687d"/>
      <!-- 멀리 서리항 연기 -->
      <rect x="236" y="58" width="14" height="10" fill="#5a6070"/>
      <rect x="254" y="54" width="18" height="14" fill="#686e80"/>
      <rect x="242" y="42" width="4" height="14" fill="#d8e0eb" opacity="0.7"/>
      <rect x="262" y="36" width="5" height="16" fill="#d8e0eb" opacity="0.7"/>
      <rect x="259" y="62" width="4" height="4" fill="#d69c38"/>
      ${snowDots()}
    `;
  }
  // 무너진 고분 튜토리얼 (sleeper, trap, door, keeper)
  return dungeonBg("bones", undefined);
}

export function sagaBg(scene: string): string {
  if (scene === "m_rumor") {
    return `
      <rect x="0" y="0" width="320" height="110" fill="#1a1414"/>
      <rect x="0" y="76" width="320" height="34" fill="#281d18"/>
      <rect x="20" y="0" width="16" height="110" fill="#33231a"/>
      <rect x="284" y="0" width="16" height="110" fill="#33231a"/>
      <rect x="118" y="24" width="84" height="54" fill="#2e2933" stroke="#463f4d" stroke-width="3"/>
      <rect x="132" y="44" width="56" height="34" fill="#120e12"/>
      ${campfire(160, 68)}
    `;
  }
  if (scene === "m_fallen" || scene === "m_choice" || scene === "m_ledger") {
    return `
      ${dungeonBg("bones", "knee_barrow")}
      <!-- 거인 팔뼈와 빛나는 옛 글자 -->
      <rect x="64" y="74" width="192" height="12" fill="#cfc6b2"/>
      <rect x="58" y="70" width="14" height="20" fill="#dbd3c1"/>
      <rect x="248" y="70" width="14" height="20" fill="#dbd3c1"/>
      <rect x="148" y="76" width="24" height="8" fill="#e06438" opacity="0.85"/>
      <rect x="154" y="74" width="12" height="12" fill="#ffd97d" opacity="0.6"/>
    `;
  }
  return hallBg();
}
