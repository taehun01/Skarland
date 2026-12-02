// 장면 배경 위 나그네·앉은 나그네·이르사 도트 실루엣 스프라이트.

import { renderPixelRows, type PixelPalette } from "../pixel";

// ── 07.5 화풍 나그네 & 이르사 도트 실루엣 (배경 숲 톤과 부드럽게 섞이는 명암) ──

const TRAVELER_DOT_MAP = [
  "....oooo....oo",
  "...orHHro..oYo",
  "..oHHHHHho.oGo",
  "..oHssssho..oo",
  "..oHseHsho..ow",
  "...oHccHo...ow",
  "..oorCCroo..ow",
  ".okdCCCCdko.ow",
  ".okdCCbCdko.ow",
  ".okdCCCCdoo.ow",
  ".ookCCCCcoo.ow",
  "..ooCCCCcoooow",
  "...oCCCCco..ow",
  "...oCCCcco..ow",
  "...oPPooPo..ow",
  "...oPPooPo..ow",
  "...oPP..Po..ow",
  "...oPP..Po..ow",
  "...oPP..Po..ow",
  "...odd..do..ow",
  "..oddo.oddo.oo",
  "..ooo...ooo...",
];

const SEATED_TRAVELER_MAP = [
  "....oooo......",
  "...orHHro.....",
  "..oHHHHHho....",
  "..oHssssho....",
  "..oHseHsho....",
  "..oorCCroo....",
  ".okdCCCCdko...",
  ".okdCCbCdko...",
  ".okdCCCCdoo...",
  "..ooCCCCcoo...",
  "...oPPPPPPoo..",
  "...oPPPPPPPo..",
  "...odddooodo..",
  "...oooo..ooo..",
];

const IRSA_STAND_MAP = [
  ".....ooo......",
  "...ooSSSoo....",
  "..oSSSHSSSo...",
  "..oSSHssSSo...",
  ".oSSSsseSSo...",
  ".oSSSoHHSoo...",
  ".oSSorCCro....",
  ".oSSoCCCCo....",
  ".oSSoCbbCo....",
  ".oSSoCCCCo....",
  ".oSSoCCCCo....",
  ".oSIoCCCCo....",
  "..oSoCCCCo....",
  "..o.oCCCco....",
  "....oPPoPo....",
  "....oPPoPo....",
  "....oPP.Po....",
  "....oPP.Po....",
  "....oPP.Po....",
  "....odd.do....",
  "...oddo.ddo...",
  "...ooo..ooo...",
];

const IRSA_DOWN_MAP = [
  ".....ooo......",
  "...ooSSSoo....",
  "..oSSSHSSSo...",
  "..oSSHssSSo...",
  ".oSSSsseSSo...",
  ".oSSorCCroo...",
  ".oSSoCCCCCo...",
  ".oSSoCCbCCo...",
  ".oSSoCCCCCo...",
  ".oSIoCCCCco...",
  "..oSoCCCCco...",
  "...ooPPPPPoo..",
  "...oPPPPPPPo..",
  "...odddooodo..",
  "...oooo..ooo..",
  "..............",
];

function travelerPalette(night: boolean): PixelPalette {
  return night
    ? {
        o: "#0f2216",
        h: "#152e1e",
        H: "#244930",
        r: "#60906a",
        s: "#79a87e",
        e: "#152e1e",
        c: "#152e1e",
        C: "#244930",
        d: "#0f2216",
        k: "#2b3821",
        b: "#805a22",
        P: "#152e1e",
        w: "#3d4d30",
        Y: "#ffe282",
        G: "#bd8630",
      }
    : {
        o: "#1c3b27",
        h: "#244930",
        H: "#3b6948",
        r: "#96bf95",
        s: "#96bf95",
        e: "#1c3b27",
        c: "#244930",
        C: "#3b6948",
        d: "#1c3b27",
        k: "#3d4d30",
        b: "#805a22",
        P: "#244930",
        w: "#4b5c3a",
        Y: "#cbe4bf",
        G: "#79a87e",
      };
}

/** 07.5 화풍 나그네 실루엣 (발밑 중심 x, y 기준 — 배경 숲 톤과 자연스럽게 섞이는 부드러운 명암) */
export function travelerDotSprite(x: number, y: number, night: boolean): string {
  const pal = travelerPalette(night);
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 21);
  const shadowFill = night ? "#0f2216" : "#60906a";
  const shadowOp = night ? "0.48" : "0.38";
  const lanternHalo = night
    ? `<rect x="${ox + 10}" y="${oy - 1}" width="5" height="5" fill="#e8b648" opacity="0.22"/>`
    : "";
  return `
    <g class="player-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="12" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
      <rect x="${x - 4}" y="${y + 2}" width="8" height="1" fill="${shadowFill}" opacity="${night ? "0.32" : "0.24"}"/>
      ${lanternHalo}
      ${renderPixelRows(TRAVELER_DOT_MAP, pal, ox, oy, 1)}
    </g>
  `;
}

/** 07.5 화풍 모닥불 앞 앉은 나그네 */
export function seatedTravelerDotSprite(x: number, y: number, night: boolean): string {
  const pal = travelerPalette(night);
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 13);
  const shadowFill = night ? "#0f2216" : "#60906a";
  return `
    <g class="player-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="13" height="2" fill="${shadowFill}" opacity="${night ? "0.48" : "0.38"}"/>
      ${renderPixelRows(SEATED_TRAVELER_MAP, pal, ox, oy, 1)}
    </g>
  `;
}

/** 07.5 화풍 이르사 실루엣 (발밑 중심 x, y 기준, 지침 상태 포함 — 배경에 자연스럽게 녹아드는 톤) */
export function irsaDotSprite(x: number, y: number, down: boolean, night: boolean): string {
  const pal: PixelPalette = night
    ? {
        o: "#0f2216",
        S: "#96bf95",
        H: "#60906a",
        I: "#b3d3ac",
        P: "#152e1e",
        s: "#79a87e",
        e: "#152e1e",
        r: "#60906a",
        c: "#152e1e",
        C: "#2e573b",
        b: "#4b7b57",
        d: "#0f2216",
      }
    : {
        o: "#1c3b27",
        S: "#b3d3ac",
        H: "#79a87e",
        I: "#cbe4bf",
        P: "#244930",
        s: "#96bf95",
        e: "#1c3b27",
        r: "#79a87e",
        c: "#244930",
        C: "#3b6948",
        b: "#60906a",
        d: "#1c3b27",
      };
  const shadowFill = night ? "#0f2216" : "#60906a";
  const shadowOp = night ? "0.48" : "0.38";
  if (down) {
    const ox = Math.round(x - 6);
    const oy = Math.round(y - 14);
    return `
      <g class="ally-sprite down" opacity="${night ? "0.92" : "0.89"}">
        <rect x="${x - 7}" y="${y}" width="14" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
        ${renderPixelRows(IRSA_DOWN_MAP, pal, ox, oy, 1)}
        <rect class="scene-breath" x="${ox + 10}" y="${oy + 2}" width="2" height="1" fill="#bceef7" opacity="0.62"/>
        <rect class="scene-breath" x="${ox + 12}" y="${oy + 1}" width="1" height="1" fill="#e2f2d6" opacity="0.44"/>
      </g>
    `;
  }
  const ox = Math.round(x - 6);
  const oy = Math.round(y - 21);
  return `
    <g class="ally-sprite" opacity="${night ? "0.94" : "0.91"}">
      <rect x="${x - 6}" y="${y}" width="12" height="2" fill="${shadowFill}" opacity="${shadowOp}"/>
      <rect x="${x - 4}" y="${y + 2}" width="8" height="1" fill="${shadowFill}" opacity="${night ? "0.32" : "0.24"}"/>
      ${renderPixelRows(IRSA_STAND_MAP, pal, ox, oy, 1)}
    </g>
  `;
}
