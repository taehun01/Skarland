// 망자·토랄프·이빨상자·인간형 적 스프라이트 팔레트·렌더러.

import { renderPixelRows, type PixelPalette } from "../pixel";
import { BONE_ARMORED_MAP, DRAUGR_MAP, HUMAN_MAP, MIMIC_MAP, TORALF_MAP } from "./maps-foes";

export function buildFoeSprite(id: string, cx: number, baseY: number, sc: number): string {
  // 6. 메인 첫 장 우두머리: 밧줄손 토랄프 (32×28)
  if (id === "rope_toralf") {
    const pal: PixelPalette = {
      o: "#06120b",
      h: "#2b3821",
      s: "#a8bfa0",
      e: "#ffe282",
      c: "#1c2b1e",
      C: "#384d33",
      r: "#805a22",
      R: "#e8b648",
      P: "#15241b",
      d: "#0a140d",
      B: "#96bf95",
      L: "#e2f2d6",
      n: "#4b7b57",
    };
    return renderPixelRows(TORALF_MAP, pal, cx - (32 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 7a. 정예: 거인 뼈 갑옷의 망자 (28×28)
  if (id === "bone_armored") {
    const pal: PixelPalette = {
      o: "#06120b",
      h: "#4b7b57",
      r: "#e2f2d6",
      b: "#3b5442",
      g: "#78c2d4",
      a: "#243b2c",
      B: "#1c3324",
      L: "#cbe4bf",
      n: "#60906a",
      w: "#78c2d4",
      W: "#bceef7",
      d: "#0f1e14",
    };
    return renderPixelRows(BONE_ARMORED_MAP, pal, cx - (28 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 7b. 망자 / 고분 전사 / 선원 / 녹슨 기사 계열 (26×26)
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
    id === "frost_captain" ||
    id === "rusted_knight"
  ) {
    const crown = id === "barrow_lord" || id === "nameless_king";
    const frost = id === "frost_captain" || id === "drowned_sailor";
    const rusted = id === "rusted_knight";
    const pal: PixelPalette = {
      o: "#06120b",
      h: crown ? "#805a22" : frost ? "#2a6170" : rusted ? "#3d4d30" : "#1c3b27",
      H: crown ? "#e8b648" : frost ? "#488fa0" : rusted ? "#62744d" : "#3b6948",
      r: crown ? "#ffe282" : frost ? "#bceef7" : "#96bf95",
      b: "#4b6652",
      g: rusted ? "#e8b648" : frost ? "#bceef7" : "#78c2d4",
      a: "#24402f",
      A: id === "rib_draugr" ? "#cbe4bf" : "#60906a",
      B: id === "rib_draugr" ? "#96bf95" : "#182e1f",
      w: "#79a87e",
      W: "#e2f2d6",
      d: "#0f2216",
    };
    return renderPixelRows(DRAUGR_MAP, pal, cx - (26 * sc) / 2, baseY - 25 * sc, sc);
  }

  // 8. 이빨 상자 (24×22)
  if (id === "mimic") {
    const pal: PixelPalette = {
      o: "#06120b",
      b: "#2b3821",
      r: "#96bf95",
      W: "#546642",
      m: "#3d4d30",
      d: "#0a180f",
      f: "#e2f2d6",
      y: "#ffe282",
      g: "#e8b648",
    };
    return renderPixelRows(MIMIC_MAP, pal, cx - (24 * sc) / 2, baseY - 21 * sc, sc);
  }

  // 9. 인간형 (24×26)
  const baseOutline = { o: "#06120b", g: "#805a22" };
  const paletteByHuman: Record<string, PixelPalette> = {
    bandit: {
      ...baseOutline,
      h: "#182e1f",
      H: "#2f573b",
      r: "#96bf95",
      s: "#9eb895",
      e: "#ffe282",
      c: "#152b1c",
      C: "#2a4e36",
      b: "#e8b648",
      P: "#1c3324",
      d: "#0f1e14",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    pirate_chief: {
      ...baseOutline,
      h: "#4a271c",
      H: "#7a402c",
      r: "#d4b38a",
      s: "#b8c7a3",
      e: "#ffe282",
      c: "#24211b",
      C: "#4d3828",
      b: "#e8b648",
      P: "#1a2921",
      d: "#0f1a14",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    pirate_heir: {
      ...baseOutline,
      h: "#3b2c20",
      H: "#634632",
      r: "#c4b08e",
      s: "#b8c7a3",
      e: "#ffe282",
      c: "#1f2922",
      C: "#3d4d3b",
      b: "#e8b648",
      P: "#192620",
      d: "#0f1a14",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    pirate_upstart: {
      ...baseOutline,
      h: "#1c3336",
      H: "#2e5459",
      r: "#96bfbe",
      s: "#b3c4a3",
      e: "#ffe282",
      c: "#192b2e",
      C: "#2f4f52",
      b: "#e8b648",
      P: "#162426",
      d: "#0d1719",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    brand_pirate: {
      ...baseOutline,
      h: "#36221a",
      H: "#633827",
      r: "#e8b648",
      s: "#b3c4a3",
      e: "#ffe282",
      c: "#1a241d",
      C: "#384735",
      b: "#e8b648",
      P: "#15211a",
      d: "#0b140f",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    smuggler_boss: {
      ...baseOutline,
      h: "#2b3821",
      H: "#4b5c3a",
      r: "#b3c79e",
      s: "#b3c4a3",
      e: "#ffe282",
      c: "#1a2e28",
      C: "#32544a",
      b: "#e8b648",
      P: "#182622",
      d: "#0d1714",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    wolfkin_hunter: {
      ...baseOutline,
      h: "#3b4d42",
      H: "#607d6b",
      r: "#b3d3ac",
      s: "#b3c4a3",
      e: "#ffe282",
      c: "#24362c",
      C: "#425e4d",
      b: "#bd8630",
      P: "#1a2921",
      d: "#0f1a14",
      w: "#96bf95",
      W: "#e2f2d6",
    },
    spade_gunnar: {
      ...baseOutline,
      h: "#292e1e",
      H: "#475232",
      r: "#a3b588",
      s: "#b0bf9b",
      e: "#e8b648",
      c: "#222b1b",
      C: "#3d4d30",
      b: "#bd8630",
      P: "#192117",
      d: "#0f170e",
      w: "#79a87e",
      W: "#cbe4bf",
    },
    dirt_hand: {
      ...baseOutline,
      h: "#21291c",
      H: "#3a4730",
      r: "#94ad84",
      s: "#abb897",
      e: "#e8b648",
      c: "#1f261b",
      C: "#36452e",
      b: "#805a22",
      P: "#182117",
      d: "#0e140d",
      w: "#79a87e",
      W: "#cbe4bf",
    },
    bonemonger: {
      ...baseOutline,
      h: "#3b422d",
      H: "#606b47",
      r: "#cbe4bf",
      s: "#b3c4a3",
      e: "#ffe282",
      c: "#363d29",
      C: "#576342",
      b: "#e8b648",
      P: "#242b1c",
      d: "#12170e",
      w: "#b3d3ac",
      W: "#e2f2d6",
    },
    bonejoiner: {
      ...baseOutline,
      h: "#78947a",
      H: "#b3d3ac",
      r: "#e2f2d6",
      s: "#96b598",
      e: "#78c2d4",
      c: "#1c2e24",
      C: "#324f3e",
      b: "#cbe4bf",
      P: "#15241c",
      d: "#0a1710",
      w: "#78c2d4",
      W: "#bceef7",
    },
  };

  const pal = paletteByHuman[id] ?? {
    ...baseOutline,
    h: "#1c3324",
    H: "#335940",
    r: "#96bf95",
    s: "#a8bfa0",
    e: "#ffe282",
    c: "#182b1f",
    C: "#2d4f39",
    b: "#e8b648",
    P: "#1a2b20",
    d: "#0f1a13",
    w: "#96bf95",
    W: "#e2f2d6",
  };
  return renderPixelRows(HUMAN_MAP, pal, cx - (24 * sc) / 2, baseY - 26 * sc, sc);
}
