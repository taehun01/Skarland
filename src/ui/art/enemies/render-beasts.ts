// 짐승·괴수·정령 적 스프라이트 팔레트·렌더러.

import { renderPixelRows, type PixelPalette } from "../pixel";
import { BEAR_MAP, BLACK_BEAR_MAP, CROWS_MAP, ICEHORN_TROLL_MAP, TROLL_MAP, WISP_MAP, WOLF_MAP } from "./maps-beasts";

export function buildBeastSprite(id: string, cx: number, baseY: number, sc: number): string | null {
  // 1. 바다 까마귀 떼 (28×20, 공중 비행)
  if (id === "crows") {
    const pal: PixelPalette = {
      o: "#06120b",
      d: "#101e16",
      m: "#223b2c",
      l: "#79a87e",
      y: "#ffe282",
      b: "#bd8630",
    };
    return renderPixelRows(CROWS_MAP, pal, cx - (28 * sc) / 2, 26, sc);
  }

  // 2. 늑대 (28×22)
  if (id === "wolf" || id === "snow_wolf") {
    const snow = id === "snow_wolf";
    const pal: PixelPalette = snow
      ? {
          o: "#06120b",
          d: "#274a4f",
          m: "#53858a",
          l: "#8ec4c9",
          h: "#d4f2f0",
          y: "#78c2d4",
          f: "#eef8f2",
          n: "#0f2216",
        }
      : {
          o: "#06120b",
          d: "#193022",
          m: "#2f523b",
          l: "#567d5e",
          h: "#b3d3ac",
          y: "#ffe282",
          f: "#e2f2d6",
          n: "#0a180f",
        };
    return renderPixelRows(WOLF_MAP, pal, cx - (28 * sc) / 2, baseY - 22 * sc, sc);
  }

  // 3a. 정예: 귀 찢긴 검은 곰 (32×28)
  if (id === "black_bear") {
    const pal: PixelPalette = {
      o: "#040a07",
      d: "#101d15",
      m: "#1d3225",
      l: "#32523d",
      h: "#96bf95",
      r: "#805a22",
      R: "#e8b648",
      a: "#c95a3c",
      y: "#ffe282",
      f: "#e2f2d6",
      c: "#cbe4bf",
    };
    return renderPixelRows(BLACK_BEAR_MAP, pal, cx - (32 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 3b. 곰 (28×26)
  if (id === "bear" || id === "mother_bear") {
    const old = id === "mother_bear";
    const pal: PixelPalette = old
      ? {
          o: "#06120b",
          d: "#1b2416",
          m: "#314226",
          l: "#4d633b",
          h: "#96bf95",
          s: "#6d8055",
          n: "#0a140d",
          y: "#bceef7",
          c: "#e2f2d6",
        }
      : {
          o: "#06120b",
          d: "#1e2918",
          m: "#384a2b",
          l: "#576e43",
          h: "#9db88a",
          s: "#738a5b",
          n: "#0b140d",
          y: "#ffe282",
          c: "#cbe4bf",
        };
    return renderPixelRows(BEAR_MAP, pal, cx - (28 * sc) / 2, baseY - 26 * sc, sc);
  }

  // 4a. 정예: 얼음뿔 트롤 (30×28)
  if (id === "icehorn_troll") {
    const pal: PixelPalette = {
      o: "#06120b",
      d: "#183338",
      m: "#2a565e",
      l: "#488fa0",
      h: "#b3d3ac",
      i: "#488fa0",
      I: "#78c2d4",
      W: "#bceef7",
      e: "#ffe282",
      f: "#e2f2d6",
      c: "#cbe4bf",
    };
    return renderPixelRows(ICEHORN_TROLL_MAP, pal, cx - (30 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 4b. 트롤 (28×26)
  if (id === "troll" || id === "old_troll") {
    const old = id === "old_troll";
    const pal: PixelPalette = old
      ? {
          o: "#06120b",
          d: "#1b363b",
          m: "#2e5e66",
          l: "#55949e",
          h: "#bceef7",
          i: "#78c2d4",
          e: "#e88c38",
          f: "#e2f2d6",
          c: "#cbe4bf",
        }
      : {
          o: "#06120b",
          d: "#1a3329",
          m: "#2d5749",
          l: "#4b8572",
          h: "#96bf95",
          i: "#78c2d4",
          e: "#ffe282",
          f: "#e2f2d6",
          c: "#cbe4bf",
        };
    return renderPixelRows(TROLL_MAP, pal, cx - (28 * sc) / 2, baseY - 26 * sc, sc);
  }

  // 5. 얼음 정령 (24×24, 공중 부유)
  if (id === "wisp" || id === "rift_wisp") {
    const rift = id === "rift_wisp";
    const pal: PixelPalette = rift
      ? {
          o: "#0b1e24",
          d: "#183c47",
          m: "#2a6170",
          l: "#78c2d4",
          W: "#e2f7fc",
          e: "#ffe282",
        }
      : {
          o: "#0b1e24",
          d: "#183c47",
          m: "#488fa0",
          l: "#78c2d4",
          W: "#bceef7",
          e: "#0a180f",
        };
    return renderPixelRows(WISP_MAP, pal, cx - (24 * sc) / 2, 24, sc);
  }

  return null;
}
