// 전투 적 스프라이트 조합과 상태이상 오버레이(얼음·불타는 족쇄·미발견 말풍선).

import type { Battle } from "../../../core/combat/battle";
import { renderPixelRows, type PixelPalette } from "../pixel";
import { buildBeastSprite } from "./render-beasts";
import { buildFoeSprite } from "./render-foes";

const ELITE_IDS = new Set(["black_bear", "brand_pirate", "bone_armored", "icehorn_troll"]);
const AIRBORNE_IDS = new Set(["crows", "wisp", "rift_wisp"]);

/** 선제 빈틈(미발견) 도트 말풍선 (13×9, sc=2 → 26×18): 둥근 모서리·꼬리·순차 점멸 점 3개 */
const UNAWARE_BUBBLE_MAP = [
  "..ooooooooo..",
  ".orrrrrrrrro.",
  "orBBBBBBBBBro",
  "orBBBBBBBBBro",
  "orBBBBBBBBBro",
  ".orrrBBBrrro.",
  "..ooorBrooo..",
  "....ooroo....",
  "......o......",
];

function unawareBubbleSvg(cx: number, topY: number): string {
  const sc = 2;
  const ox = cx - Math.round((13 * sc) / 2);
  const oy = Math.max(2, topY - 19);
  const pal: PixelPalette = {
    o: "#06120b",
    r: "#79a87e",
    B: "#102117",
  };
  const dotY = oy + 3 * sc;
  return `
    <g class="enemy-unaware-bubble">
      ${renderPixelRows(UNAWARE_BUBBLE_MAP, pal, ox, oy, sc)}
      <rect class="enemy-dot enemy-dot-1" x="${ox + 3 * sc}" y="${dotY}" width="${sc}" height="${sc}" fill="#ffe282"/>
      <rect class="enemy-dot enemy-dot-2" x="${ox + 6 * sc}" y="${dotY}" width="${sc}" height="${sc}" fill="#ffe282"/>
      <rect class="enemy-dot enemy-dot-3" x="${ox + 9 * sc}" y="${dotY}" width="${sc}" height="${sc}" fill="#ffe282"/>
    </g>
  `;
}

function spriteTopY(id: string, chief: boolean, elite: boolean): number {
  const baseY = chief || elite ? 90 : 88;
  const sc = 2;
  if (id === "crows") return 26;
  if (id === "wisp" || id === "rift_wisp") return 24;
  if (id === "wolf" || id === "snow_wolf") return baseY - 22 * sc;
  if (id === "black_bear" || id === "icehorn_troll" || id === "rope_toralf" || id === "bone_armored") {
    return baseY - 28 * sc;
  }
  if (id === "mimic") return baseY - 21 * sc;
  if (
    id === "draugr" ||
    id === "tut_sleeper" ||
    id === "tut_doorward" ||
    id === "tut_keeper" ||
    id === "barrow_warrior" ||
    id === "barrow_lord" ||
    id === "rib_draugr" ||
    id === "nameless_king" ||
    id === "drowned_sailor" ||
    id === "frozen_sigurd" ||
    id === "frost_captain" ||
    id === "rusted_knight"
  ) {
    return baseY - 25 * sc;
  }
  return baseY - 26 * sc;
}

function buildSprite(id: string, chief: boolean, elite: boolean): string {
  const cx = 160;
  const baseY = chief || elite ? 90 : 88;
  const sc = 2;
  return buildBeastSprite(id, cx, baseY, sc) ?? buildFoeSprite(id, cx, baseY, sc);
}

/** 전투 상태에 맞춰 적 스프라이트 + 상태이상 오버레이를 반환 */
export function enemySpriteSvg(battle: Battle): string {
  const e = battle.enemy;
  const chief = Boolean(battle.chief);
  const elite = Boolean(battle.elite) || ELITE_IDS.has(e.id);
  const sprite = buildSprite(e.id, chief, elite);

  const shadowRx = chief || elite ? 36 : 26;
  const shadow = `<ellipse cx="160" cy="91" rx="${shadowRx}" ry="6" fill="#06120b" opacity="0.72"/>`;
  const aura = chief
    ? `<rect x="122" y="87" width="76" height="3" fill="#c95a3c" opacity="0.55"/><rect x="128" y="90" width="64" height="2" fill="#e8b648" opacity="0.45"/>`
    : elite
    ? `<rect x="122" y="87" width="76" height="3" fill="#bd8630" opacity="0.5"/><rect x="130" y="90" width="60" height="2" fill="#ffe282" opacity="0.4"/>`
    : "";

  // 상태 이상 오버레이 (차가운 서리/얼림, 따뜻한 속박, 선제 빈틈)
  const frozen = Boolean(battle.frozen && battle.frozen > 0);
  const airborne = AIRBORNE_IDS.has(e.id);
  let bodyFx = "";
  let frozenFx = "";
  if (frozen) {
    frozenFx = `
      <rect x="126" y="30" width="68" height="60" fill="#488fa0" opacity="0.24" stroke="#bceef7" stroke-width="2"/>
      <rect x="132" y="25" width="6" height="10" fill="#bceef7" opacity="0.85"/>
      <rect x="180" y="27" width="6" height="12" fill="#bceef7" opacity="0.85"/>
    `;
  }
  if (battle.bound && battle.bound > 0) {
    bodyFx += `
      <rect x="130" y="54" width="60" height="4" fill="#e88c38" opacity="0.88"/>
      <rect x="134" y="68" width="52" height="4" fill="#ffe282" opacity="0.85"/>
      <rect x="140" y="48" width="4" height="26" fill="#bd8630" opacity="0.78"/>
      <rect x="176" y="48" width="4" height="26" fill="#bd8630" opacity="0.78"/>
    `;
  }
  if (battle.opening) {
    bodyFx += unawareBubbleSvg(160, spriteTopY(e.id, chief, elite));
  }

  const spriteCls = [
    "enemy-sprite",
    battle.opening ? "unaware" : "",
    frozen ? "is-frozen" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const bodyCls = airborne ? "enemy-body is-airborne" : "enemy-body";

  return `
    <g class="${spriteCls}">
      ${shadow}
      ${aura}
      <g class="${bodyCls}">
        ${sprite}
        ${bodyFx}
      </g>
      ${frozenFx}
    </g>
  `;
}

