// 상황별 도트 장면 일러스트 (A2). 마을·길·던전·야영·오프닝·고정 장면·전투를 ID 매핑으로 그린다.

import { REGIONS } from "../data/regions";
import { eventById } from "../data/events";
import { placeById } from "../data/places";
import { openingScene } from "../data/opening";
import { sagaScene } from "../data/main";
import type { GameState, RegionId } from "../core/types";
import { enemySpriteSvg } from "./sprites";

/** 야영 모닥불 장면인가 (일반 야영 + 이르사 모닥불 대화 이벤트 포함) */
function isCampScene(s: GameState): boolean {
  if (s.camp) return true;
  if (s.event) {
    try {
      return eventById(s.event.id).place === "camp";
    } catch {
      return false;
    }
  }
  return false;
}

/** 현재 장면의 짧은 제목 라벨 (상단 .stage-bar 에 표시) */
export function sceneCaption(s: GameState): string {
  if (s.battle) {
    return `${s.battle.chief ? "우두머리 · " : "전투 · "}${s.battle.enemy.name}`;
  }
  if (s.opening) return `서막 · ${openingScene(s.opening.scene).place}`;
  if (s.saga) return `이야기 · ${sagaScene(s.saga.scene).place ?? REGIONS[s.at].town}`;
  if (isCampScene(s)) return `야영 · ${REGIONS[s.here].name}`;
  if (s.hall) return `뼈울타리 · 형제단 회관`;
  if (s.shop) return s.shop.town ? `${REGIONS[s.at].town} · 상점` : `${REGIONS[s.here].name} · 떠돌이 상인`;
  if (s.runeShop) return `${REGIONS[s.at].town} · 룬새김이`;
  if (s.dungeon) {
    const name = s.dungeon.place ? placeById(s.dungeon.place).name : REGIONS[s.dungeon.region].dungeon.name;
    return `던전 · ${name}`;
  }
  if (s.travel) return `길 위 · ${REGIONS[s.here].name}`;
  return `마을 · ${REGIONS[s.at].town}`;
}

/** 처음 화면용 스카르란드 전경 도트 배너 */
export function titleArtSvg(): string {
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

/** 현재 게임 상태에 맞는 도트 장면 SVG */
export function sceneSvg(s: GameState): string {
  let bg = "";
  const label = sceneCaption(s);
  const withIrsa = s.companion?.mode === "with" && !s.opening;
  const irsaDown = Boolean(s.companion?.down);

  if (s.opening) {
    bg = openingBg(s.opening.scene);
  } else if (s.saga) {
    bg = sagaBg(s.saga.scene);
  } else if (isCampScene(s)) {
    bg = campBg(s.here, withIrsa, irsaDown);
  } else if (s.hall) {
    bg = hallBg();
  } else if (s.runeShop) {
    bg = runeShopBg();
  } else if (s.shop) {
    bg = s.shop.town ? townShopBg() : roadShopBg(s.here);
  } else if (s.dungeon) {
    bg = dungeonBg(s.dungeon.region, s.dungeon.place);
  } else if (s.travel) {
    bg = roadBg(s.here, !s.battle, withIrsa, irsaDown);
  } else {
    bg = townBg(s.at);
  }

  const battleLayer = s.battle ? enemySpriteSvg(s.battle) : "";
  const battleAllyLayer = s.battle && withIrsa ? irsaSilhouette(62, 92, irsaDown) : "";
  const stillLayer =
    s.battle?.still && s.battle.still > 0
      ? `<rect x="4" y="4" width="312" height="102" fill="none" stroke="#8fd4ff" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>`
      : "";

  return wrapSvg(`${bg}${battleAllyLayer}${battleLayer}${stillLayer}`, label);
}

function wrapSvg(inner: string, label: string): string {
  return `<svg viewBox="0 0 320 110" class="scene-svg" role="img" aria-label="${label}">${inner}</svg>`;
}

// ── 공통 배경 조각 ──

function nightSky(aurora = false): string {
  const stars = [
    [22, 12], [58, 22], [94, 10], [132, 18], [176, 8], [218, 20], [260, 11], [296, 24], [148, 30], [74, 34],
  ]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#d9e4f5" opacity="0.65"/>`)
    .join("");
  const auroraBand = aurora
    ? `
      <rect x="40" y="10" width="160" height="8" fill="#328a7b" opacity="0.32"/>
      <rect x="78" y="18" width="174" height="7" fill="#52c4b4" opacity="0.24"/>
      <rect x="118" y="25" width="130" height="5" fill="#7eb4e0" opacity="0.2"/>
    `
    : "";
  return `
    <rect x="0" y="0" width="320" height="110" fill="#0d111c"/>
    <rect x="0" y="0" width="320" height="36" fill="#121829"/>
    <rect x="0" y="36" width="320" height="28" fill="#171f33"/>
    ${auroraBand}
    ${stars}
  `;
}

function snowDots(): string {
  const pts = [
    [18, 24], [64, 48], [110, 32], [156, 54], [204, 28], [248, 44], [290, 34], [42, 72], [274, 68],
  ];
  return pts.map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#eef4ff" opacity="0.45"/>`).join("");
}

function mountains(fill: string, cap: string): string {
  return `
    <polygon points="0,78 46,38 96,78" fill="${fill}"/>
    <polygon points="46,38 34,50 58,50" fill="${cap}" opacity="0.45"/>
    <polygon points="74,78 140,28 206,78" fill="${fill}"/>
    <polygon points="140,28 122,44 158,44" fill="${cap}" opacity="0.45"/>
    <polygon points="184,78 258,34 320,78" fill="${fill}"/>
    <polygon points="258,34 242,48 274,48" fill="${cap}" opacity="0.45"/>
  `;
}

function pineTree(x: number, y: number, s = 1): string {
  const w = (n: number) => Math.round(n * s);
  return `
    <rect x="${x - w(2)}" y="${y - w(22)}" width="${w(4)}" height="${w(5)}" fill="#233c34"/>
    <rect x="${x - w(6)}" y="${y - w(17)}" width="${w(12)}" height="${w(5)}" fill="#1d332d"/>
    <rect x="${x - w(9)}" y="${y - w(12)}" width="${w(18)}" height="${w(6)}" fill="#172a25"/>
    <rect x="${x - w(11)}" y="${y - w(6)}" width="${w(22)}" height="${w(6)}" fill="#13221f"/>
    <rect x="${x - w(2)}" y="${y}" width="${w(4)}" height="${w(5)}" fill="#30241d"/>
  `;
}

function giantRibs(x: number, y: number): string {
  return `
    <rect x="${x}" y="${y}" width="6" height="28" fill="#70695d"/>
    <rect x="${x + 6}" y="${y - 6}" width="18" height="6" fill="#8c8373"/>
    <rect x="${x + 24}" y="${y}" width="6" height="24" fill="#70695d"/>
    <rect x="${x + 40}" y="${y + 4}" width="6" height="24" fill="#635d52"/>
    <rect x="${x + 46}" y="${y - 2}" width="16" height="6" fill="#7d7567"/>
    <rect x="${x + 62}" y="${y + 4}" width="6" height="20" fill="#635d52"/>
  `;
}

function campfire(x: number, y: number): string {
  return `
    <ellipse cx="${x}" cy="${y + 8}" rx="28" ry="8" fill="#e08938" opacity="0.18"/>
    <rect x="${x - 10}" y="${y + 4}" width="20" height="4" fill="#4f3526"/>
    <rect x="${x - 8}" y="${y + 6}" width="16" height="3" fill="#2e1e15"/>
    <rect x="${x - 6}" y="${y - 2}" width="12" height="6" fill="#e06438" class="flame"/>
    <rect x="${x - 4}" y="${y - 6}" width="8" height="8" fill="#f0a841" class="flame"/>
    <rect x="${x - 2}" y="${y - 4}" width="4" height="4" fill="#fff0b8" class="flame"/>
  `;
}

function travelerSilhouette(x: number, y: number): string {
  return `
    <ellipse cx="${x}" cy="${y + 5}" rx="8" ry="3" fill="#090a0f" opacity="0.55"/>
    <rect x="${x - 3}" y="${y - 16}" width="6" height="5" fill="#d9c6a3"/>
    <rect x="${x - 5}" y="${y - 11}" width="10" height="10" fill="#3d4961"/>
    <rect x="${x - 4}" y="${y - 1}" width="3" height="6" fill="#222633"/>
    <rect x="${x + 1}" y="${y - 1}" width="3" height="6" fill="#222633"/>
    <rect x="${x + 6}" y="${y - 14}" width="2" height="19" fill="#7a5e44"/>
    <rect x="${x + 5}" y="${y - 16}" width="4" height="3" fill="#e0ad48"/>
  `;
}

/** 야영지 모닥불 앞에 앉아 쉬는 기본 캐릭터 실루엣 */
function seatedTraveler(x: number, y: number): string {
  return `
    <g class="player-sprite">
      <ellipse cx="${x}" cy="${y + 2}" rx="9" ry="3" fill="#090a0f" opacity="0.58"/>
      <rect x="${x - 3}" y="${y - 13}" width="6" height="5" fill="#d9c6a3"/>
      <rect x="${x - 5}" y="${y - 8}" width="10" height="8" fill="#3d4961"/>
      <rect x="${x - 3}" y="${y}" width="8" height="3" fill="#222633"/>
    </g>
  `;
}

/** 동료 이르사 도트 실루엣: 기본 캐릭터 체형에 은빛 긴 생머리 묘사 */
function irsaSilhouette(x: number, y: number, down: boolean): string {
  if (down) {
    return `
      <g class="ally-sprite down">
        <ellipse cx="${x}" cy="${y + 3}" rx="9" ry="3" fill="#090a0f" opacity="0.6"/>
        <!-- 기본 앉은 체형 -->
        <rect x="${x - 3}" y="${y - 12}" width="6" height="5" fill="#d9c6a3"/>
        <rect x="${x - 5}" y="${y - 7}" width="10" height="8" fill="#53637d"/>
        <rect x="${x - 4}" y="${y + 1}" width="8" height="3" fill="#222633"/>
        <!-- 은빛 긴 생머리 -->
        <rect x="${x - 5}" y="${y - 14}" width="8" height="3" fill="#e6eef8"/>
        <rect x="${x - 6}" y="${y - 12}" width="3" height="10" fill="#dce5f0"/>
        <rect x="${x - 7}" y="${y - 10}" width="1" height="7" fill="#c2cedf"/>
      </g>
    `;
  }
  return `
    <g class="ally-sprite">
      <ellipse cx="${x}" cy="${y + 5}" rx="8" ry="3" fill="#090a0f" opacity="0.55"/>
      <!-- 기본 캐릭터 체형 -->
      <rect x="${x - 3}" y="${y - 16}" width="6" height="5" fill="#d9c6a3"/>
      <rect x="${x - 5}" y="${y - 11}" width="10" height="10" fill="#53637d"/>
      <rect x="${x - 4}" y="${y - 1}" width="3" height="6" fill="#222633"/>
      <rect x="${x + 1}" y="${y - 1}" width="3" height="6" fill="#222633"/>
      <!-- 은빛 긴 생머리 -->
      <rect x="${x - 5}" y="${y - 18}" width="8" height="3" fill="#e6eef8"/>
      <rect x="${x - 6}" y="${y - 16}" width="3" height="12" fill="#dce5f0"/>
      <rect x="${x - 7}" y="${y - 14}" width="1" height="9" fill="#c2cedf"/>
      <rect x="${x - 4}" y="${y - 15}" width="1" height="10" fill="#eef4ff"/>
    </g>
  `;
}

// ── 오프닝 장면 ──

function openingBg(scene: string): string {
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
      ${nightSky(false)}
      <rect x="0" y="68" width="320" height="42" fill="#102033"/>
      <polygon points="0,42 110,64 140,110 0,110" fill="#232c3d"/>
      <!-- 멀리 서리항 연기 -->
      <rect x="236" y="58" width="14" height="10" fill="#2c3345"/>
      <rect x="254" y="54" width="18" height="14" fill="#32394d"/>
      <rect x="242" y="42" width="4" height="14" fill="#70798c" opacity="0.5"/>
      <rect x="262" y="36" width="5" height="16" fill="#70798c" opacity="0.5"/>
      <rect x="259" y="62" width="4" height="4" fill="#e0ad48"/>
      ${snowDots()}
    `;
  }
  // 무너진 고분 튜토리얼 (sleeper, trap, door, keeper)
  return dungeonBg("bones", undefined);
}

// ── 메인 고정 장면 ──

function sagaBg(scene: string): string {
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

// ── 마을 4곳 ──

function townBg(region: RegionId): string {
  if (region === "harbor") {
    return `
      ${nightSky(false)}
      <!-- 바다와 부두 -->
      <rect x="0" y="70" width="320" height="40" fill="#102236"/>
      <rect x="14" y="88" width="28" height="3" fill="#244261"/>
      <rect x="128" y="94" width="36" height="3" fill="#244261"/>
      <!-- 묶인 배 -->
      <polygon points="36,74 106,74 96,86 44,86" fill="#3d2c22"/>
      <rect x="68" y="34" width="4" height="40" fill="#4f3a2c"/>
      <polygon points="72,38 96,62 72,62" fill="#9ea8b8" opacity="0.7"/>
      <!-- 부두 판자와 여관 '젖은 닻' -->
      <rect x="136" y="70" width="184" height="14" fill="#382a22"/>
      <rect x="150" y="84" width="8" height="26" fill="#291e18"/>
      <rect x="220" y="84" width="8" height="26" fill="#291e18"/>
      <rect x="290" y="84" width="8" height="26" fill="#291e18"/>
      <rect x="172" y="38" width="74" height="32" fill="#2a2836"/>
      <polygon points="164,38 209,18 254,38" fill="#3c374a"/>
      <rect x="228" y="16" width="10" height="16" fill="#3a3742"/>
      <rect x="230" y="4" width="6" height="10" fill="#7a8499" opacity="0.45"/>
      <rect x="188" y="48" width="12" height="12" fill="#e0ad48"/>
      <rect x="216" y="48" width="12" height="12" fill="#e0ad48"/>
      <rect x="256" y="48" width="48" height="22" fill="#23222e"/>
      <rect x="268" y="54" width="8" height="8" fill="#c9933a"/>
      ${snowDots()}
    `;
  }
  if (region === "pines") {
    return `
      ${nightSky(false)}
      ${mountains("#172426", "#2c4242")}
      ${pineTree(24, 78, 1.2)}
      ${pineTree(58, 76, 1.0)}
      ${pineTree(268, 76, 1.1)}
      ${pineTree(298, 78, 1.25)}
      <!-- 눈밭 -->
      <rect x="0" y="76" width="320" height="34" fill="#1d262b"/>
      <rect x="0" y="76" width="320" height="5" fill="#4b606e"/>
      <!-- 통나무 여관 '송진 단지' -->
      <rect x="108" y="42" width="96" height="36" fill="#453023"/>
      <polygon points="98,42 156,18 214,42" fill="#5e4a3c"/>
      <polygon points="104,42 156,22 208,42" fill="#9fb5c9" opacity="0.35"/>
      <rect x="126" y="52" width="14" height="12" fill="#e0ad48"/>
      <rect x="172" y="52" width="14" height="12" fill="#e0ad48"/>
      <rect x="148" y="56" width="16" height="22" fill="#2c1d14"/>
      <!-- 통나무 더미 -->
      <rect x="216" y="68" width="24" height="10" fill="#573d2b"/>
      ${snowDots()}
    `;
  }
  if (region === "bones") {
    return `
      ${nightSky(false)}
      <!-- 봉분 언덕 -->
      <ellipse cx="64" cy="78" rx="56" ry="24" fill="#201e26"/>
      <ellipse cx="268" cy="78" rx="58" ry="26" fill="#1c1a22"/>
      <!-- 대지 -->
      <rect x="0" y="76" width="320" height="34" fill="#1b1a21"/>
      <rect x="0" y="76" width="320" height="4" fill="#3f3b47"/>
      <!-- 거인 뼈 기둥과 '갈비뼈 지붕' -->
      ${giantRibs(24, 52)}
      <rect x="116" y="42" width="88" height="34" fill="#292630"/>
      <path d="M108 44 Q160 12 212 44" fill="none" stroke="#c9bfa8" stroke-width="6"/>
      <path d="M124 44 Q160 22 196 44" fill="none" stroke="#a69c86" stroke-width="4"/>
      <rect x="132" y="52" width="12" height="12" fill="#e0ad48"/>
      <rect x="176" y="52" width="12" height="12" fill="#e0ad48"/>
      <rect x="153" y="56" width="14" height="20" fill="#191720"/>
      ${giantRibs(228, 52)}
    `;
  }
  // plateau: 바람막이 초소 + 오로라
  return `
    ${nightSky(true)}
    ${mountains("#1b263b", "#8fb3d9")}
    <rect x="0" y="76" width="320" height="34" fill="#222d40"/>
    <rect x="0" y="76" width="320" height="6" fill="#6f89a8"/>
    <!-- 겹겹이 돌벽과 움막 '푸른 불' -->
    <rect x="40" y="54" width="240" height="24" fill="#2f3a4f"/>
    <rect x="40" y="48" width="24" height="6" fill="#3c4963"/>
    <rect x="92" y="48" width="24" height="6" fill="#3c4963"/>
    <rect x="204" y="48" width="24" height="6" fill="#3c4963"/>
    <rect x="256" y="48" width="24" height="6" fill="#3c4963"/>
    <rect x="128" y="42" width="64" height="36" fill="#232c3d"/>
    <polygon points="122,42 160,26 198,42" fill="#465978"/>
    <rect x="150" y="54" width="20" height="16" fill="#5bc0ff" opacity="0.85"/>
    <ellipse cx="160" cy="62" rx="22" ry="12" fill="#5bc0ff" opacity="0.2"/>
    ${snowDots()}
  `;
}

// ── 길 위 4개 지역 ──

function roadBg(region: RegionId, showTraveler: boolean, withIrsa = false, irsaDown = false): string {
  const walker = showTraveler
    ? `${travelerSilhouette(84, 86)}${withIrsa ? irsaSilhouette(64, 88, irsaDown) : ""}`
    : "";
  if (region === "harbor") {
    return `
      ${nightSky(false)}
      <rect x="0" y="66" width="320" height="44" fill="#102133"/>
      <polygon points="0,56 150,72 320,78 320,110 0,110" fill="#222a38"/>
      <polygon points="0,78 320,86 320,110 0,110" fill="#2d3647"/>
      <rect x="230" y="72" width="28" height="4" fill="#8fb3d9" opacity="0.5"/>
      ${walker}
      ${snowDots()}
    `;
  }
  if (region === "pines") {
    return `
      ${nightSky(false)}
      ${mountains("#162326", "#2a4042")}
      ${pineTree(24, 78, 1.3)}
      ${pineTree(60, 74, 1.0)}
      ${pineTree(120, 72, 0.85)}
      ${pineTree(210, 74, 0.95)}
      ${pineTree(258, 76, 1.2)}
      ${pineTree(296, 78, 1.35)}
      <rect x="0" y="76" width="320" height="34" fill="#1b2429"/>
      <polygon points="116,76 204,76 250,110 70,110" fill="#2c3740"/>
      ${walker}
      ${snowDots()}
    `;
  }
  if (region === "bones") {
    return `
      ${nightSky(false)}
      <ellipse cx="76" cy="76" rx="68" ry="22" fill="#1f1d26"/>
      <ellipse cx="250" cy="76" rx="74" ry="24" fill="#1b1921"/>
      ${giantRibs(18, 48)}
      ${giantRibs(216, 46)}
      <rect x="0" y="76" width="320" height="34" fill="#191820"/>
      <polygon points="124,76 196,76 238,110 82,110" fill="#292630"/>
      ${walker}
    `;
  }
  return `
    ${nightSky(true)}
    ${mountains("#1c273d", "#9ec3e6")}
    <rect x="0" y="74" width="320" height="36" fill="#243045"/>
    <rect x="0" y="74" width="320" height="6" fill="#7c98b8"/>
    <polygon points="128,76 192,76 236,110 84,110" fill="#32425e"/>
    ${walker}
    ${snowDots()}
  `;
}

// ── 던전 / 특수 장소 ──

function dungeonBg(region: RegionId, place?: string): string {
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

// ── 야영 / 상점 / 룬새김이 / 형제단 회관 ──

function campBg(region: RegionId, withIrsa = false, irsaDown = false): string {
  return `
    ${nightSky(region === "plateau")}
    ${region === "pines" ? pineTree(42, 76, 1.1) + pineTree(278, 76, 1.1) : ""}
    ${region === "bones" ? giantRibs(220, 48) : ""}
    <rect x="0" y="76" width="320" height="34" fill="#171b24"/>
    <!-- 작은 천막 -->
    <polygon points="32,80 72,48 112,80" fill="#3a3342"/>
    <polygon points="58,80 72,58 86,80" fill="#18151f"/>
    <!-- 모닥불 옆 쉬는 플레이어 (동료 동행 시 반대편에 이르사도 함께) -->
    ${seatedTraveler(136, 86)}
    ${campfire(176, 80)}
    ${withIrsa ? irsaSilhouette(216, 84, irsaDown) : ""}
    ${snowDots()}
  `;
}

function townShopBg(): string {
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

function roadShopBg(region: RegionId): string {
  const backdrop =
    region === "harbor"
      ? `<rect x="0" y="68" width="320" height="42" fill="#102133"/><polygon points="0,70 320,76 320,110 0,110" fill="#232c3b"/>`
      : region === "pines"
      ? `${pineTree(28, 78, 1.15)}${pineTree(60, 76, 0.95)}${pineTree(286, 78, 1.2)}<rect x="0" y="76" width="320" height="34" fill="#1b2429"/>`
      : region === "bones"
      ? `${giantRibs(22, 48)}${giantRibs(236, 52)}<rect x="0" y="76" width="320" height="34" fill="#1a1921"/>`
      : `${mountains("#1c273d", "#9ec3e6")}<rect x="0" y="76" width="320" height="34" fill="#243045"/><rect x="0" y="76" width="320" height="5" fill="#7c98b8"/>`;

  return `
    ${nightSky(region === "plateau")}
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

function runeShopBg(): string {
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

function hallBg(): string {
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
