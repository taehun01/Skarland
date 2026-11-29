// 전투 시 적 도트 스프라이트 (A2). 모든 적 ID를 src/ui 안에서 매핑해 픽셀 아트로 그린다.

import type { Battle } from "../core/types";

type Palette = Record<string, string>;

/** 문자열 픽셀맵을 SVG <rect> 묶음으로 변환 */
function pxMap(rows: readonly string[], pal: Palette, ox: number, oy: number, s = 3): string {
  let out = "";
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === "." || ch === " ") continue;
      const fill = pal[ch];
      if (!fill) continue;
      out += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="${fill}"/>`;
    }
  }
  return out;
}

// ── 도트 스프라이트 템플릿 (16×16 ~ 20×18) ──

const CROWS_MAP = [
  "....kk..........",
  "..kkkbkk........",
  ".k..ykk.........",
  ".....k....kk....",
  "........kkkbkk..",
  ".......k..ykk...",
  "..kk.......k....",
  "kkkbkk..........",
  "k..ykk....kk....",
  "....k...kkkbkk..",
  ".......k..ykk...",
  "...........k....",
];

const WOLF_MAP = [
  "..........cc..cc",
  ".........cWWccWc",
  ".........cWyWWyc",
  "........ccWWWWWW",
  "....ccccWWWWwbb.",
  "..ccWWWWWWWWcc..",
  ".cWWWWWWWWWWc...",
  "cW.cWWWWWWWWc...",
  "...cWWcc..cWWc..",
  "...cWc....cWc...",
  "...bb.....bb....",
];

const BEAR_MAP = [
  "...bb......bb...",
  "..bBBbbbbbbBBb..",
  "..bBBBBBBBBBBb..",
  ".bBBeBBBBBeBBBb.",
  ".bBBBBsBBsBBBBb.",
  ".bBBBBBnnBBBBBb.",
  "bBBBBBBBBBBBBBBb",
  "bBBBBBBBBBBBBBBb",
  "bBBBBBBBBBBBBBBb",
  ".bBBBBBBBBBBBBb.",
  ".bBBBBbbbbBBBBb.",
  ".bBBBb....bBBBb.",
  "..ccc......ccc..",
];

const TROLL_MAP = [
  "....hh....hh....",
  "...hTTttttTTh...",
  "...tTTeeTTeeT...",
  "..ttTTTTTTTTtt..",
  ".tTTTTTTTTTTTTt.",
  "tTTtTTTTTTTTtTTt",
  "tTTtTTTTTTTTtTTt",
  "tTT.tTTTTTTt.TTt",
  ".cc..tTTTTt..cc.",
  ".....tTTtTT.....",
  "....tTTt.tTT....",
  "....ccc...ccc...",
];

const WISP_MAP = [
  "......iiii......",
  "....iiCCCCii....",
  "...iCCWWWWCCi...",
  "..iCWWeeWWeeCi..",
  "..iCWWWWWWWWCi..",
  "...iCCWWWWCCi...",
  "....iiCCCCii....",
  "...i..iCCi..i...",
  "......iCCi......",
  ".....i.ii.i.....",
  ".......i........",
];

const DRAUGR_MAP = [
  ".....hhhhhh.....",
  "....hHHHHHHh....",
  "....hbbggbbh....",
  ".....bbbbbb.....",
  "...aaBBBBBBaa..w",
  "..aAABBBBBBAa.ww",
  "..aA.BBBBBB.Aww.",
  "..a..BBBBBB..w..",
  ".....BBaaBB.....",
  "....BBB..BBB....",
  "....BB....BB....",
  "...ddd....ddd...",
];

const HUMAN_MAP = [
  ".....hhhhhh.....",
  "....hssssssh....",
  "....hsessesh....",
  ".....ssssss.....",
  "...ccCCCCCCcc..w",
  "..cCCCCCCCCCCcww",
  "..cC.CCCCCC.Cww.",
  "..s..CCbbCC..s..",
  ".....PP..PP.....",
  "....PP....PP....",
  "....PP....PP....",
  "...ddd....ddd...",
];

const TORALF_MAP = [
  "......hhhh......",
  ".....hsssss.....",
  ".....hsesss.....",
  "....cCCCCCCc....",
  "...cCCCCCCCCc...",
  "..cC.CCCCCC.Cc..",
  "..s..CCrrCC..s..",
  "....rCCCCCC..BBB",
  "...r.PP..PP.BBBB",
  "..r..PP..PP.BnnB",
  ".r..ddd..dddBBBB",
  "r...........BBBB",
];

function buildSprite(id: string, chief: boolean): string {
  const s = chief ? 4 : 3;
  const cx = 160;
  const baseY = chief ? 86 : 84;

  // 1. 까마귀
  if (id === "crows") {
    return pxMap(CROWS_MAP, { k: "#181a24", b: "#38415a", y: "#e0ad48" }, cx - 24, 34, 3);
  }
  // 2. 늑대
  if (id === "wolf" || id === "snow_wolf") {
    const snow = id === "snow_wolf";
    const pal: Palette = snow
      ? { c: "#687a94", W: "#dce8f5", w: "#9eb6d1", y: "#7eb4e0", b: "#263042" }
      : { c: "#3a3942", W: "#7b7885", w: "#a8a3b2", y: "#e0ad48", b: "#1e1c24" };
    return pxMap(WOLF_MAP, pal, cx - 26, baseY - 36, 3);
  }
  // 3. 곰
  if (id === "bear" || id === "mother_bear") {
    const old = id === "mother_bear";
    const sc = old ? 4 : 3;
    const pal: Palette = old
      ? { b: "#2a201b", B: "#594438", e: "#dce8f5", s: "#a85656", n: "#1d1512", c: "#d9cfc0" }
      : { b: "#2e1f17", B: "#6e4b36", e: "#16110e", s: "#8a6349", n: "#1f1510", c: "#c7bba6" };
    return pxMap(BEAR_MAP, pal, cx - (16 * sc) / 2, baseY - 13 * sc + 4, sc);
  }
  // 4. 트롤
  if (id === "troll" || id === "old_troll") {
    const old = id === "old_troll";
    const sc = old ? 4 : 3;
    const pal: Palette = old
      ? { h: "#a8e0ff", t: "#41546b", T: "#7b98b8", e: "#e06262", c: "#d9e8f5" }
      : { h: "#85a6c7", t: "#39485c", T: "#6a809c", e: "#e0ad48", c: "#c4d1de" };
    return pxMap(TROLL_MAP, pal, cx - (16 * sc) / 2, baseY - 12 * sc + 4, sc);
  }
  // 5. 얼음 정령
  if (id === "wisp" || id === "rift_wisp") {
    const rift = id === "rift_wisp";
    const pal: Palette = rift
      ? { i: "#4d86c2", C: "#8fd4ff", W: "#eef8ff", e: "#e06262" }
      : { i: "#3d7ab5", C: "#7eb4e0", W: "#dcefff", e: "#162436" };
    return pxMap(WISP_MAP, pal, cx - 24, 30, 3);
  }
  // 6. 메인 첫 장 보스: 밧줄손 토랄프 (거인 팔뼈 끌기)
  if (id === "rope_toralf") {
    const pal: Palette = {
      h: "#3b2c23",
      s: "#cfa888",
      e: "#1f1714",
      c: "#4f3a2e",
      C: "#754c38",
      r: "#d9b372",
      P: "#303340",
      d: "#1c1c24",
      B: "#dcd4c0",
      n: "#7e8799",
    };
    return pxMap(TORALF_MAP, pal, cx - 32, baseY - 48, 4);
  }
  // 7. 망자 / 고분 전사 / 순찰대장 / 선원 계열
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
    id === "frost_captain"
  ) {
    const crown = id === "barrow_lord" || id === "nameless_king";
    const frost = id === "frost_captain" || id === "drowned_sailor";
    const pal: Palette = {
      h: crown ? "#d9a441" : frost ? "#6d92b5" : "#4b5263",
      H: crown ? "#f0c96e" : frost ? "#8fb3d9" : "#6c748a",
      b: "#545d66",
      g: frost ? "#9ef0ff" : "#5bc0ff",
      a: "#736c5f",
      A: "#b8ae99",
      B: id === "rib_draugr" ? "#c9bfa8" : "#3a3f4d",
      w: "#b8c7d9",
      d: "#242733",
    };
    return pxMap(DRAUGR_MAP, pal, cx - (16 * s) / 2, baseY - 12 * s + 4, s);
  }

  // 8. 인간형 (해적, 도적, 도굴꾼, 사냥꾼, 뼈잇는 자 등)
  const paletteByHuman: Record<string, Palette> = {
    pirate_chief: { h: "#7a2c2c", s: "#d1a788", e: "#1b1616", c: "#3c2727", C: "#6e3434", b: "#e0ad48", P: "#272b38", d: "#1c191c", w: "#d9dfe8" },
    pirate_heir: { h: "#5e332c", s: "#d1a788", e: "#1b1616", c: "#342a33", C: "#5d3b42", b: "#e0ad48", P: "#262b38", d: "#1c191c", w: "#d9dfe8" },
    pirate_upstart: { h: "#33394a", s: "#cfa588", e: "#1b1616", c: "#2b3242", C: "#4d5970", b: "#d9a441", P: "#242833", d: "#191b22", w: "#cfd8e3" },
    smuggler_boss: { h: "#4a3326", s: "#cfa588", e: "#1b1616", c: "#2f3d47", C: "#4c6270", b: "#c99b52", P: "#2b2c36", d: "#191b22", w: "#d9e3eb" },
    wolfkin_hunter: { h: "#7d828f", s: "#cfac90", e: "#e0ad48", c: "#4d525e", C: "#6d7485", b: "#9e7b56", P: "#2c2f38", d: "#1c1e24", w: "#dce4ed" },
    spade_gunnar: { h: "#3b352c", s: "#caa182", e: "#1a1715", c: "#3d3328", C: "#63523f", b: "#8a7558", P: "#2d2a28", d: "#1d1a18", w: "#b5bcc7" },
    dirt_hand: { h: "#2e2925", s: "#c49b7c", e: "#1a1715", c: "#38302b", C: "#594b42", b: "#99856c", P: "#292624", d: "#1a1816", w: "#a8b2bd" },
    bonemonger: { h: "#5c4c3c", s: "#d4ac8c", e: "#1c1714", c: "#6b5b49", C: "#917d66", b: "#e0ad48", P: "#3d3630", d: "#211d1a", w: "#e8e0cf" },
    bonejoiner: { h: "#dbd3c1", s: "#bfa28a", e: "#7eb4e0", c: "#3c3942", C: "#585361", b: "#dbd3c1", P: "#2b2933", d: "#1a1821", w: "#e6dec8" },
  };
  const pal = paletteByHuman[id] ?? {
    h: "#3b3847",
    s: "#cfa888",
    e: "#1a1718",
    c: "#343747",
    C: "#545a70",
    b: "#b88e4a",
    P: "#282b38",
    d: "#1a1c24",
    w: "#ccd6e0",
  };
  return pxMap(HUMAN_MAP, pal, cx - (16 * s) / 2, baseY - 12 * s + 4, s);
}

/** 전투 상태에 맞춰 적 스프라이트 + 상태이상 오버레이를 반환 */
export function enemySpriteSvg(battle: Battle): string {
  const e = battle.enemy;
  const chief = Boolean(battle.chief);
  const sprite = buildSprite(e.id, chief);

  const shadow = `<ellipse cx="160" cy="88" rx="${chief ? 34 : 24}" ry="6" fill="#090a0f" opacity="0.65"/>`;
  const aura = chief
    ? `<rect x="122" y="84" width="76" height="4" fill="#d9534f" opacity="0.45"/><rect x="128" y="88" width="64" height="3" fill="#e0ad48" opacity="0.35"/>`
    : "";

  // 상태 이상 오버레이
  let fx = "";
  if (battle.frozen && battle.frozen > 0) {
    fx += `
      <rect x="130" y="30" width="60" height="58" fill="#7eb4e0" opacity="0.22" stroke="#b5e3ff" stroke-width="2"/>
      <rect x="136" y="26" width="6" height="10" fill="#d4f0ff" opacity="0.8"/>
      <rect x="178" y="28" width="6" height="12" fill="#d4f0ff" opacity="0.8"/>
    `;
  }
  if (battle.bound && battle.bound > 0) {
    fx += `
      <rect x="132" y="54" width="56" height="4" fill="#ff7a33" opacity="0.85"/>
      <rect x="136" y="68" width="48" height="4" fill="#ffae42" opacity="0.85"/>
      <rect x="142" y="48" width="4" height="26" fill="#e05336" opacity="0.75"/>
      <rect x="174" y="48" width="4" height="26" fill="#e05336" opacity="0.75"/>
    `;
  }
  if (battle.opening) {
    fx += `
      <rect x="150" y="14" width="20" height="10" fill="#10121a" stroke="#928da3" stroke-width="1"/>
      <rect x="154" y="18" width="2" height="2" fill="#e0ad48"/>
      <rect x="159" y="18" width="2" height="2" fill="#e0ad48"/>
      <rect x="164" y="18" width="2" height="2" fill="#e0ad48"/>
    `;
  }

  return `
    <g class="enemy-sprite${battle.opening ? " unaware" : ""}">
      ${shadow}
      ${aura}
      ${sprite}
      ${fx}
    </g>
  `;
}
