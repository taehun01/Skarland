// 전투 적 스프라이트 조합과 상태이상 오버레이(얼음·불타는 족쇄·미발견 거리감).

import type { Battle } from "../../../core/combat/battle";
import { pngEnemySprite } from "./png-sprites";
import { buildBeastSprite } from "./render-beasts";
import { buildFoeSprite } from "./render-foes";

const ELITE_IDS = new Set(["black_bear", "brand_pirate", "bone_armored", "icehorn_troll"]);
const AIRBORNE_IDS = new Set(["crows", "wisp", "rift_wisp"]);

function buildSprite(id: string, cx: number, baseY: number): string {
  const sc = 2;
  return buildBeastSprite(id, cx, baseY, sc) ?? buildFoeSprite(id, cx, baseY, sc);
}

/** 전투 상태에 맞춰 적 스프라이트 + 상태이상 오버레이를 반환 */
export function enemySpriteSvg(battle: Battle, brightScene = false): string {
  const e = battle.enemy;
  const chief = Boolean(battle.chief);
  const elite = Boolean(battle.elite) || ELITE_IDS.has(e.id);
  const strong = chief || elite;
  const cx = 160;
  const baseY = strong ? 90 : 88;
  const png = strong || battle.scene !== undefined ? pngEnemySprite(e.id, cx, baseY, brightScene, strong) : undefined;
  const sprite = png?.svg ?? buildSprite(e.id, cx, baseY);
  const normal = strong ? undefined : png;
  const airborne = AIRBORNE_IDS.has(e.id);

  const shadowRx = normal ? Math.round(normal.width * 0.48) : strong ? 44 : 32;
  const shadowRy = normal ? (airborne ? 4.5 : 6) : 8;
  const shadowOpacity = normal ? (airborne ? 0.34 : 0.62) : 0.78;
  const shadow = `
    <defs>
      <radialGradient id="enemy-shadow-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#06120b" stop-opacity="0.95"/>
        <stop offset="42%" stop-color="#06120b" stop-opacity="0.62"/>
        <stop offset="74%" stop-color="#06120b" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#06120b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="${cx}" cy="91" rx="${shadowRx}" ry="${shadowRy}" fill="url(#enemy-shadow-grad)" opacity="${shadowOpacity}"/>`;
  const aura = chief
    ? `<rect x="122" y="87" width="76" height="3" fill="#c95a3c" opacity="0.55"/><rect x="128" y="90" width="64" height="2" fill="#e8b648" opacity="0.45"/>`
    : elite
    ? `<rect x="122" y="87" width="76" height="3" fill="#bd8630" opacity="0.5"/><rect x="130" y="90" width="60" height="2" fill="#ffe282" opacity="0.4"/>`
    : "";

  // 상태 이상 오버레이 (차가운 서리/얼림, 따뜻한 속박)
  const frozen = Boolean(battle.frozen && battle.frozen > 0);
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

