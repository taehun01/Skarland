// 싸우는 적의 도트 그림: 07.5 화풍(24x22~32x28 정밀 도트, 녹색 명암 + 외곽선 + 림라이트 + 포인트 색)으로
// 전체 원형(까마귀·늑대·곰·트롤·정령·망자·토랄프·인간·이빨상자)과 정예/우두머리 변형을 그린다.

import type { Battle } from "../core/battle";

type Palette = Record<string, string>;

/** 문자열 픽셀맵을 SVG <rect> 묶음으로 변환 (연속된 같은 색 가로 픽셀은 한 rect 로 합쳐 DOM 을 가볍게 유지) */
function pxMap(rows: readonly string[], pal: Palette, ox: number, oy: number, s = 2): string {
  let out = "";
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || ch === " ") {
        x++;
        continue;
      }
      const fill = pal[ch];
      if (!fill) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      out += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${run * s}" height="${s}" fill="${fill}"/>`;
      x += run;
    }
  }
  return out;
}

// ── 07.5 전체 리뉴얼 적 스프라이트 원형 (24×22 ~ 32×28) ──

/** 1. 바다 까마귀 떼 (28×20): 날개를 펼치고 내려꽂히는 세 마리. o=외곽 d=검은깃 m=짙은깃 l=림깃 y=눈 b=부리 */
const CROWS_MAP = [
  "....oo............oo........",
  "...olmo..........olmo.......",
  "..olmmmo........olmmmo......",
  ".olmmddmo..oo..olmmddmo.....",
  "oooodddmmoollo.oooodddmmo...",
  "..obymddddmmmo....obymddmo..",
  "...oodddddmmo......oodddmo..",
  "....oodddmoo........oodmoo..",
  ".....odmmo...........odmo...",
  "......ooo.............oo....",
  ".............oo.............",
  "............olmo............",
  "..oo.......olmmmo...........",
  ".olmo.....olmmddmo....oo....",
  "olmmmo...oooodddmmo..olmo...",
  "olmdmmo....obymddmoolmmmo...",
  "oodddmmo....oodddmmddddmo...",
  ".obymddo.....oodddddmmoo....",
  "..oodddo......oodddmoo......",
  "...oooo........oooo.........",
];

/** 2. 늑대 원형 (28×22): 가슴 털이 두껍고 네 발로 버틴 북방 늑대 사냥 자세. */
const WOLF_MAP = [
  ".....oo..oo.................",
  "....ohloohlo................",
  "....omloomlo................",
  "....odlllllo................",
  "...oohllmmlloo..............",
  "..oomllmlmllmo........ooo...",
  ".oomlylmlyllmmo....ooohhlo..",
  "oonmmlllmmlllmmmoohhhllmmlo.",
  "oonnlllmddmllllmmhllmmmmddo.",
  ".ooofmmddddmlllllmmmmmdddmo.",
  "...ooofodddmmllllmmmmmddmmo.",
  "....ooooohllmmmmmmmmdddmmlo.",
  ".....ooohllmmddmmmmmddmmdoo.",
  ".....odllmmmddddmmmmmddmdo..",
  ".....odlmddmmddmmmmdddmdo...",
  "....oodlmddmmooodmmddmmdo...",
  "....odlmddmo....odmddmmdo...",
  "....odmmdoo.....odmddmmdo...",
  "...oodmmdo......odmmdmmdo...",
  "...odmmddo......odmmdmdo....",
  "..oofddoo.......oofddoo.....",
  "..ooooo.........ooooo.......",
];

/** 3a. 갈색 곰 원형 (28×26): 둥근 머리·굵은 굽은 어깨·자연스러운 앞발의 북방 숲 곰. */
const BEAR_MAP = [
  "........ooo......ooo........",
  ".......ohllo....ollho.......",
  ".......olmlooooooolmo.......",
  "......oomllhhhhhhllmoo......",
  "......odmlllmmmmllmdo.......",
  ".....oohlmmmdmmdmmmlho......",
  ".....odlmmdoymmyodmmdo......",
  "....oohlmmddmssmddmmlho.....",
  "...oohllmmddmssmddmmllho....",
  "..oohllmmmddsnnsddmmmllho...",
  "..odlmmmmdddmssmdddmmmmldo..",
  ".oohlmmmmddddddddddmmmmmlho.",
  ".odlmmmmddmmllllmmddmmmmldo.",
  ".odlmmmddmmlmmmmmlmmddmmldo.",
  "oohlmmddmmlmmddmmlmmddmmlhho",
  "odlmmmddmmmmddddmmmmddmmmldo",
  "odlmmddmmmmddddddmmmmddmmldo",
  "oodmmddmmmddddddddmmmddmmdoo",
  ".odmmddmmmddddddddmmmddmmdo.",
  ".oocmddmmmdddoooddmmmddmcoo.",
  "..oooddmmmddo..oodmmmddooo..",
  "....odmmmmddo..oodmmmmdo....",
  "....odmmmddo....odmmmmdo....",
  "....odddmddo....odmmdddo....",
  "...occcddddo....oddddccco...",
  "...oooooooo......oooooooo...",
];

/** 3b. 정예 귀 찢긴 검은 곰 (32×28): 왼쪽 귀 찢김·붉은 상처·송진 엉긴 털·거구. */
const BLACK_BEAR_MAP = [
  ".......oo.............ooo.......",
  "......oaho...........ollho......",
  "......oaoo...ooooo...olmlo......",
  ".......oaooohhhhhhhoooolmmo.....",
  "......ooaohllmmmmllhhoolmmdo....",
  ".....oohllmmmddddmmmllhhlmdo....",
  "....oohllmmddddddddmmllhhmmdo...",
  "...oohlmmddoymllmoyddmmllhmmdo..",
  "...odlmmdddmmdhhdmmmddmmllmmdo..",
  "..oohlmmddmmddooddmmddmmllhmmdo.",
  "..odlmmddmmdfoffofdmddmmmllmmdo.",
  ".oohlmmdddmmddddddmmddRmmllhmmdo",
  ".odlmmmddddmmmmmmmdddRRmmmllmmdo",
  "oohlmmddmmdRRmmdamdddrRmmmmllhdo",
  "odlmmmddmmRRrmddaamddmmmmmllmmdo",
  "odlmmddmmmrrmdddaammddmmmmllmmdo",
  "odlmmddmmmmdddmmddamddmmmmmddmdo",
  "oodmddmmmmmddmmmmdddddmmmmmdddoo",
  ".occdmmmmmdddmmmmddddmmmmmdccoo.",
  ".oooodmmmmdddmmmmddddmmmmdoooo..",
  "....odmmmmdddmmmmddddmmmmdo.....",
  "....odmmmdddmmddmmdddmmmmdo.....",
  "...oodmmmddmmddoommddmmmmdoo....",
  "...odmmmddmmddo..odmddmmmmdo....",
  "...odmmdddmmddo..odmdddmmmdo....",
  "..oodmmddmmmddo..odmmmddmmdoo...",
  "..occcdddddmdo....odmdddddccco..",
  "..ooooooooooo......ooooooooooo..",
];

/** 4a. 서리 트롤 원형 (28×26): 긴 팔과 구부정한 등, 서리 털과 고드름. o=외곽 d=어두운털 m=중간털 l=밝은털 h=서리림 i=얼음 e=눈 f=이빨 c=발톱 */
const TROLL_MAP = [
  ".........oooooooooo.........",
  ".......oohhhllllhhhoo.......",
  "......ohllmmmmmmmmllho......",
  ".....ohlmmdmmmmmmddmlho.....",
  "....ohlmmdeemmmeedmmlho.....",
  "....odlmmmddddddddmmldo.....",
  "...oohlmmddffddffddmmlho....",
  "..oohllmmmddddddddmmmllho...",
  ".oohlmmmmmdmmmmmmmdmmmmlho..",
  "oohlmmddmmmmllllmmmmddmmlho.",
  "odlmmddmmlmmmmmmmmlmmddmmldo",
  "odlmddmmlmmddddddmmlmmddmldo",
  "odlmddmmmmddddddddmmmmddmldo",
  "odlmddmmmmddmmmmddmmmmddmldo",
  "odlmddmmdmddmmmmddmdmmddmldo",
  "odlmddmmoo.dmmmmdd.oomddmldo",
  "odlmddmo...dmmmmdd...omddmldo",
  "odlmddmo...dmddmmd...omddmldo",
  "occmddo....dmddmmd....oddmcco",
  "occcdo....odmddmmdo....odccco",
  ".oooo.....odmdodmdo.....oooo",
  "..........odmo.omdo.........",
  ".........odmdo.odmdo........",
  ".........odddo.odddo........",
  "........occddo.oddcco.......",
  "........ooooo...ooooo.......",
];

/** 4b. 정예 얼음뿔 트롤 (30×28): 이마에 솟은 푸른 얼음 뿔과 어깨 고드름. i=어두운얼음 I=밝은얼음 W=얼음빛 */
const ICEHORN_TROLL_MAP = [
  "......oo..............oo......",
  ".....oWio............oiWo.....",
  ".....oWIio...oooo...oiIWo.....",
  "......oWIioohhhhhhooiIWo......",
  ".......oIIhllmmmmllhIIo.......",
  "......oohlmmddddddmmlhoo......",
  ".....oohlmmdeemmeedmmlho......",
  ".....odlmmmddddddddmmldo......",
  "...oiohlmmddffddffddmmlhoio...",
  "..oWihllmmmddddddddmmmllhiWo..",
  ".oWIlmmmmmdmmmmmmmdmmmmmlIWo..",
  "oohlmmddmmmmllllmmmmddmmlhho..",
  "odlmmddmmlmmmmmmmmlmmddmmldo..",
  "odlmddmmlmmddddddmmlmmddmldo..",
  "odlmddmmmmddddddddmmmmddmldo..",
  "odlmddmmmmddmmmmddmmmmddmldo..",
  "odlmddmmdmddmmmmddmdmmddmldo..",
  "odlmddmmoo.dmmmmdd.oomddmldo..",
  "odlmddmo...dmmmmdd...omddmldo.",
  "odlmddmo...dmddmmd...omddmldo.",
  "occmddo....dmddmmd....oddmcco.",
  "occcdo....odmddmmdo....odccco.",
  ".oooo.....odmdodmdo.....oooo..",
  "..........odmo.omdo...........",
  ".........odmdo.odmdo..........",
  ".........odddo.odddo..........",
  "........occddo.oddcco.........",
  "........ooooo...ooooo.........",
];

/** 5. 얼음 정령 원형 (24×24): 공중에 떠서 푸르게 빛나는 결정핵과 얼음 파편. o=어두운테두리 d=청록어둠 m=청록 l=하늘빛 W=백색핵 e=눈 */
const WISP_MAP = [
  "...........oo...........",
  "..........oWmo..........",
  "....oo...oWllWo...oo....",
  "...oWmo.oWllllWo.omWo...",
  "....oo.oWllWWllWo.oo....",
  "......oWllWWWWllWo......",
  ".....oWllWWWWWWllWo.....",
  "....oWllWWeWWWeWWllWo...",
  "...oWllWWeeWWeeWWllWo...",
  "...oWllWWWWWWWWWWllWo...",
  "....oWllWWWWWWWWllWo....",
  "....omWllWWWWWWllWmo....",
  ".....omWllWWWWllWmo.....",
  "..oo..odmWllllWmdo..oo..",
  ".oWmo..odmWllWmdo..omWo.",
  "..oo....odmWWmdo....oo..",
  ".........odmmdo.........",
  ".......oo.oddo.oo.......",
  "......oWmo.oo.omWo......",
  ".......oo..oo..oo.......",
  "..........ommo..........",
  "...........oo...........",
  "..........oWo...........",
  "...........o............",
];

/** 6. 메인 첫 장 우두머리: 밧줄손 토랄프 (32×28): 거친 털외투·어깨에 감긴 황금 밧줄·오른쪽에 끄는 거인 팔뼈.
 *  o=외곽 h=머리털 s=얼굴 e=눈 c=외투어둠 C=외투밝음 r=밧줄어둠 R=밧줄밝음 P=바지 d=장화 B=거인뼈 L=뼈빛 n=뼈음영 */
const TORALF_MAP = [
  ".........oooooo.................",
  "........ohhhhhho................",
  ".......ohssssssho...............",
  ".......ohseseseho...............",
  ".......ohsddddsho...............",
  "......oocCCCCCCcoo..............",
  ".....oocCRCCCCRCcoo.............",
  "....oocCCRRCCRRCCcoo............",
  "...oocCCcCRRRRccCCcoo...........",
  "...ocCCcCCCRRCCcCCCco...........",
  "..oocCcCCCCRRCCCcCCcoo..........",
  "..osocCCCCrRRrCCCcCsoo..........",
  "..oo.oCCCrRRRRrCCCcoo...oooo....",
  ".....oCCrRCCCCRrCCo...ooLLLLoo..",
  ".....oCrRCCCCCCRrCo..oLLBBBBLLo.",
  "....ooRrCCCCCCCCrRo.oLBBnnnnBBLo",
  "...oRrroCCCCCCCCoo.oLBBnBBBBnBBo",
  "..oRro.oPPPooPPPo.oLBBnBBBBBBLo.",
  ".oRro..oPPPo.oPPPoLBBnBBBBBBBo..",
  "oRro...oPPPo.oPPPoBBnBBBBBBBo...",
  "oRo....oPPPo.oPPPoBnBBBBBBBo....",
  "oo.....odddo.odddoBBBBBBBLo.....",
  "......oddddo.odddoBBBBBBBo......",
  "......oddddo.odddoBBnnnBBo......",
  "......odddo...oddoLBBBBBLo......",
  "......oooo.....oooLLBBBLLo......",
  "..................ooLLLoo.......",
  "....................ooo.........",
];

/** 7a. 고분 망자 / 옛 전사 원형 (26×26): 뿔 투구·푸른 눈구멍·녹슨 갑옷·방패와 도끼.
 *  o=외곽 h=투구어둠 H=투구밝음 r=림빛 b=해골 g=푸른눈 a=갑옷어둠 A=갑옷밝음 B=몸통 w=무기칼날 W=칼날빛 d=장화 */
const DRAUGR_MAP = [
  ".....oo............oo.....",
  "....oHro..oooooo..orHo....",
  "....oHhoohHHHHHHhoohHo....",
  ".....oHhhHHHHHHHHhhHo.....",
  "......oHbbbbbbbbbbHo......",
  "......oHbbggbbggbbHo......",
  ".......obbbboobbbbo.......",
  "......ooorAAAAAArooo...ooo",
  "....ooaAAABBBBBBAAAao.oWWo",
  "...oaaAAABBBBBBBBAAaaoWwo.",
  "..oaAAAaABBBBBBBBaAAAaWwo.",
  "..oaAAaAaaBBBBBBaaAAaWwo..",
  "..oaAAaABBBBBBBBBBaAawo...",
  "..oaAAaABBaaBBaaBBaAao....",
  "..oaAAaABBBBBBBBBBaAo.....",
  "...oaAaABBBBBBBBBBaAo.....",
  "....oo.oBBBBBBBBBBoo......",
  ".......oBBBooooBBBo.......",
  ".......oBBBo..oBBBo.......",
  "......oBBBo....oBBBo......",
  "......oBBBo....oBBBo......",
  "......odddo....odddo......",
  ".....oddddo....oddddo.....",
  ".....odddo......odddo.....",
  ".....oooo........oooo.....",
  "..........................",
];

/** 7b. 정예 거인 뼈 갑옷의 망자 (28×28): 거대한 표백 거인 갈비뼈 어깨갑옷·흉갑·뼈 도끼. */
const BONE_ARMORED_MAP = [
  "......oo............oo......",
  ".....oLro..oooooo..orLo.....",
  ".....oLboohLLLLLLhoobLo.....",
  "......oLbbLLLLLLLLbbLo......",
  ".......oLbbbbbbbbbbLo.......",
  ".......oLbbggbbggbbLo.......",
  ".....oooobbbboobbbboooo.....",
  "...ooLLLLLLBBBBBBLLLLLLoo.oo",
  "..oLLBBBBLLBBBBBBLLBBBBLLoWo",
  ".oLBnnnnBBLBBBBBBBLBnnnnBLWo",
  ".oLBBBBBBLLLLLLLLLLBBBBBBLwo",
  ".oLBBnnBBBBBBBBBBBBBBnnBBLwo",
  "..oLLBBLLLLBBBBBBLLLLBBLLwo.",
  "..ooaLLBBBBLLLLLLBBBBLLaao..",
  "....oaBBBBBBBBBBBBBBBBao....",
  "....oaBBLLLLBBBBLLLLBBao....",
  ".....oBBLLLLLLLLLLLLBBo.....",
  "......oBBBBBBBBBBBBBBo......",
  ".......oBBBBooooBBBBo.......",
  ".......oBBBo....oBBBo.......",
  "......oBBBo......oBBBo......",
  "......oBBBo......oBBBo......",
  "......oLLBo......oBLLo......",
  "......odddo......odddo......",
  ".....oddddo......oddddo.....",
  ".....odddo........odddo.....",
  ".....oooo..........oooo.....",
  "............................",
];

/** 8. 인간형 원형 (24×26): 두건 망토·복면·허리띠 장식·치켜든 단검/무기. */
const HUMAN_MAP = [
  "........ooooooo.........",
  ".......ohrrrrrho........",
  "......ohHHHHHHho........",
  ".....ohHHhhhhHHho.......",
  ".....ohHssssssHho.......",
  ".....ohHsesseHHho.......",
  "......oHccccccHo........",
  ".....oohccbbccHhoo....oo",
  "....oorcCCCCCCcroo...oWo",
  "...oocCCCCCCCCCCcoo.oWwo",
  "...ocCCcCCCCCCcCCcooWwo.",
  "..oocCcCccccccCcCCoWwo..",
  "..ocCccCCCCCCCCccCWwo...",
  "..ocCcCCccbbccCCcCgo....",
  "..osocCCcbbbbccCCogo....",
  "..oo.ocCCccccCCcCoo.....",
  ".....ocCCCCCCCCCo.......",
  ".....oocCCCCCCcoo.......",
  "......oPPPooPPPo........",
  "......oPPPo.oPPPo.......",
  ".....oPPPo..oPPPo.......",
  ".....oPPPo..oPPPo.......",
  ".....odddo..odddo.......",
  "....oddddo..oddddo......",
  "....odddo....odddo......",
  "....ooooo....ooooo......",
];

/** 9. 이빨 상자 (24×22): 입을 벌린 나무 궤짝·날카로운 하얀 이빨·어둠 속 노란 눈. */
const MIMIC_MAP = [
  "....oooooooooooooooo....",
  "...orbbbbbbbbbbbbbbr....",
  "..obbbWWWWbbbbWWWWbbbo..",
  ".obbbWmmmmWbbWmmmmWbbbo.",
  ".obbbWmmmmWWWWmmmmWbbbo.",
  ".obbbWWWWWWWWWWWWWWbbbo.",
  ".oooooooooooooooooooooo.",
  ".oddddddddddddddddddddo.",
  ".odffdfddyyddyyddfdffdo.",
  ".odffdfddddddddddfdffdo.",
  ".odddffddffddffddffdddo.",
  ".odddffddffddffddffdddo.",
  ".odddddffddffddffdddddo.",
  ".oooooooooooooooooooooo.",
  ".obbbWWWWbbggbbWWWWbbbo.",
  ".obbbWmmWbbggbbWmmWbbbo.",
  ".obbbWmmWbbbbbbWmmWbbbo.",
  ".obbbWWWWWWWWWWWWWWbbbo.",
  "..obbbbbbbbbbbbbbbbbbo..",
  "..ooobbbboooooobbbbooo..",
  "....ooooo......ooooo....",
  "........................",
];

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
  const pal: Palette = {
    o: "#06120b",
    r: "#79a87e",
    B: "#102117",
  };
  const dotY = oy + 3 * sc;
  return `
    <g class="enemy-unaware-bubble">
      ${pxMap(UNAWARE_BUBBLE_MAP, pal, ox, oy, sc)}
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

  // 1. 바다 까마귀 떼 (28×20, 공중 비행)
  if (id === "crows") {
    const pal: Palette = {
      o: "#06120b",
      d: "#101e16",
      m: "#223b2c",
      l: "#79a87e",
      y: "#ffe282",
      b: "#bd8630",
    };
    return pxMap(CROWS_MAP, pal, cx - (28 * sc) / 2, 26, sc);
  }

  // 2. 늑대 (28×22)
  if (id === "wolf" || id === "snow_wolf") {
    const snow = id === "snow_wolf";
    const pal: Palette = snow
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
    return pxMap(WOLF_MAP, pal, cx - (28 * sc) / 2, baseY - 22 * sc, sc);
  }

  // 3a. 정예: 귀 찢긴 검은 곰 (32×28)
  if (id === "black_bear") {
    const pal: Palette = {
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
    return pxMap(BLACK_BEAR_MAP, pal, cx - (32 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 3b. 곰 (28×26)
  if (id === "bear" || id === "mother_bear") {
    const old = id === "mother_bear";
    const pal: Palette = old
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
    return pxMap(BEAR_MAP, pal, cx - (28 * sc) / 2, baseY - 26 * sc, sc);
  }

  // 4a. 정예: 얼음뿔 트롤 (30×28)
  if (id === "icehorn_troll") {
    const pal: Palette = {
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
    return pxMap(ICEHORN_TROLL_MAP, pal, cx - (30 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 4b. 트롤 (28×26)
  if (id === "troll" || id === "old_troll") {
    const old = id === "old_troll";
    const pal: Palette = old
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
    return pxMap(TROLL_MAP, pal, cx - (28 * sc) / 2, baseY - 26 * sc, sc);
  }

  // 5. 얼음 정령 (24×24, 공중 부유)
  if (id === "wisp" || id === "rift_wisp") {
    const rift = id === "rift_wisp";
    const pal: Palette = rift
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
    return pxMap(WISP_MAP, pal, cx - (24 * sc) / 2, 24, sc);
  }

  // 6. 메인 첫 장 우두머리: 밧줄손 토랄프 (32×28)
  if (id === "rope_toralf") {
    const pal: Palette = {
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
    return pxMap(TORALF_MAP, pal, cx - (32 * sc) / 2, baseY - 28 * sc, sc);
  }

  // 7a. 정예: 거인 뼈 갑옷의 망자 (28×28)
  if (id === "bone_armored") {
    const pal: Palette = {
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
    return pxMap(BONE_ARMORED_MAP, pal, cx - (28 * sc) / 2, baseY - 28 * sc, sc);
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
    const pal: Palette = {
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
    return pxMap(DRAUGR_MAP, pal, cx - (26 * sc) / 2, baseY - 25 * sc, sc);
  }

  // 8. 이빨 상자 (24×22)
  if (id === "mimic") {
    const pal: Palette = {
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
    return pxMap(MIMIC_MAP, pal, cx - (24 * sc) / 2, baseY - 21 * sc, sc);
  }

  // 9. 인간형 (24×26)
  const baseOutline = { o: "#06120b", g: "#805a22" };
  const paletteByHuman: Record<string, Palette> = {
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
  return pxMap(HUMAN_MAP, pal, cx - (24 * sc) / 2, baseY - 26 * sc, sc);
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
