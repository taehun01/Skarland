// 장면 배경(320x110) 위 플레이어·이르사 하이브리드 투명 도트 PNG 스프라이트(5종 × 낮/밤).

import irsaDownDayPng from "../../../assets/sprites/irsa-down-day.png";
import irsaDownNightPng from "../../../assets/sprites/irsa-down-night.png";
import irsaRuneDayPng from "../../../assets/sprites/irsa-rune-day.png";
import irsaRuneNightPng from "../../../assets/sprites/irsa-rune-night.png";
import irsaStandDayPng from "../../../assets/sprites/irsa-stand-day.png";
import irsaStandNightPng from "../../../assets/sprites/irsa-stand-night.png";
import playerSitDayPng from "../../../assets/sprites/player-sit-day.png";
import playerSitNightPng from "../../../assets/sprites/player-sit-night.png";
import playerStandDayPng from "../../../assets/sprites/player-stand-day.png";
import playerStandNightPng from "../../../assets/sprites/player-stand-night.png";
import { pointGlowOverlay } from "./weather";

interface SpriteAsset {
  day: string;
  night: string;
  /** 320x110 장면 좌표계 표시 폭·높이 */
  w: number;
  h: number;
  /** 발밑 중심 보정 (원본에서 지팡이·팔 등 비대칭 여백 보정) */
  anchorX: number;
}

const PLAYER_STAND: SpriteAsset = { day: playerStandDayPng, night: playerStandNightPng, w: 23, h: 34, anchorX: 10 };
const PLAYER_SIT: SpriteAsset = { day: playerSitDayPng, night: playerSitNightPng, w: 21, h: 26, anchorX: 10.25 };
const IRSA_STAND: SpriteAsset = { day: irsaStandDayPng, night: irsaStandNightPng, w: 14, h: 34, anchorX: 7 };
const IRSA_DOWN: SpriteAsset = { day: irsaDownDayPng, night: irsaDownNightPng, w: 20, h: 26, anchorX: 10.25 };
const IRSA_RUNE: SpriteAsset = { day: irsaRuneDayPng, night: irsaRuneNightPng, w: 21, h: 34, anchorX: 7 };

function spriteImageTag(asset: SpriteAsset, x: number, y: number, night: boolean, flipX = false): string {
  const href = night ? asset.night : asset.day;
  const dx = +(x - asset.anchorX).toFixed(1);
  const dy = +(y - asset.h + 1).toFixed(1);
  const tf = flipX ? ` transform="translate(${+(x * 2).toFixed(1)}, 0) scale(-1, 1)"` : "";
  return `<image class="scene-sprite-img" href="${href}" x="${dx}" y="${dy}" width="${asset.w}" height="${asset.h}" preserveAspectRatio="xMidYMax meet"${tf}/>`;
}

function groundShadow(x: number, y: number, w: number, night: boolean): string {
  const fill = night ? "#06120b" : "#4b7b57";
  const op1 = night ? "0.52" : "0.34";
  const op2 = night ? "0.30" : "0.20";
  const half = Math.round(w / 2);
  const inner = Math.max(4, w - 4);
  return `
    <rect x="${x - half}" y="${y}" width="${w}" height="2" fill="${fill}" opacity="${op1}"/>
    <rect x="${x - Math.round(inner / 2)}" y="${y + 2}" width="${inner}" height="1" fill="${fill}" opacity="${op2}"/>
  `;
}

/** 나그네(플레이어) 서 있음 스프라이트 — 발밑 중심 (x, y) */
export function travelerDotSprite(x: number, y: number, night: boolean, flipX = false): string {
  const lx = flipX ? x - 10 : x + 10;
  const ly = y - 25;
  const lanternGlow = night
    ? pointGlowOverlay(lx, ly, 10, 10, false, "2.1s")
    : `<g opacity="0.55">${pointGlowOverlay(lx, ly, 7, 7, false, "2.3s")}</g>`;
  return `
    <g class="player-sprite" data-sprite="player-stand">
      ${groundShadow(x, y, 16, night)}
      ${spriteImageTag(PLAYER_STAND, x, y, night, flipX)}
      ${lanternGlow}
    </g>
  `;
}

/** 모닥불·여관 앞 앉은 나그네(플레이어) 스프라이트 — 발밑 중심 (x, y) */
export function seatedTravelerDotSprite(x: number, y: number, night: boolean, flipX = false): string {
  return `
    <g class="player-sprite" data-sprite="player-sit">
      ${groundShadow(x, y, 16, night)}
      ${spriteImageTag(PLAYER_SIT, x, y, night, flipX)}
    </g>
  `;
}

/** 이르사 스프라이트 (서 있음 / 지침 / 특수 장면 청록 서리 룬 발현) — 발밑 중심 (x, y) */
export function irsaDotSprite(
  x: number,
  y: number,
  down: boolean,
  night: boolean,
  runePulse = false,
  flipX = false
): string {
  if (down) {
    const bx = flipX ? x - 10 : x + 6;
    return `
      <g class="ally-sprite down" data-sprite="irsa-down">
        ${groundShadow(x, y, 16, night)}
        ${spriteImageTag(IRSA_DOWN, x, y, night, flipX)}
        <rect class="scene-breath" x="${bx}" y="${y - 18}" width="2" height="1" fill="#bceef7" opacity="0.62"/>
        <rect class="scene-breath" x="${bx + (flipX ? -2 : 2)}" y="${y - 19}" width="1" height="1" fill="#e2f2d6" opacity="0.44"/>
      </g>
    `;
  }
  const asset = runePulse ? IRSA_RUNE : IRSA_STAND;
  const kind = runePulse ? "irsa-rune" : "irsa-stand";
  const pulseFx = runePulse
    ? `
      <g class="irsa-rune-pulse" aria-hidden="true">
        <rect x="${x - 11}" y="${y - 29}" width="22" height="22" fill="url(#scene-glow-cool)" opacity="0.65"/>
      </g>`
    : "";
  return `
    <g class="ally-sprite${runePulse ? " has-rune" : ""}" data-sprite="${kind}">
      ${groundShadow(x, y, 14, night)}
      ${pulseFx}
      ${spriteImageTag(asset, x, y, night, flipX)}
    </g>
  `;
}
