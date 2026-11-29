// 선택지·짐·룬·옛 글자용 14×14 도트 SVG 아이콘 세트 (src/ui 전용)

import type { ItemDef, ItemId } from "../data/items";
import type { RuneId, SceneKind } from "../core/types";

export type IconId =
  | "inn"
  | "shop"
  | "rune"
  | "board"
  | "talk"
  | "hall"
  | "quest"
  | "ally"
  | "map"
  | "sword"
  | "power"
  | "shield"
  | "potion"
  | "flee"
  | "sneak"
  | "ambush"
  | "word"
  | "camp"
  | "back"
  | "road"
  | "dungeon"
  | "event"
  | "heart"
  | "stamina"
  | "magicka"
  | "gold"
  | "skull"
  | "home"
  | "weapon"
  | "armor"
  | "use"
  | "junk"
  | "parcel"
  | "fire"
  | "frost"
  | "heal"
  | "letter"
  | "compass"
  | "trail"
  | "cursor"
  | "next"
  | "sun"
  | "moon";

const PATHS: Record<IconId, string> = {
  // 여관 (지붕 + 따뜻한 창문)
  inn: `<polygon points="7,1 1,6 13,6" fill="#d9a441"/><rect x="3" y="6" width="8" height="7" fill="#6b5647"/><rect x="5" y="8" width="4" height="3" fill="#ffd97d"/>`,
  // 상인 (동전 주머니)
  shop: `<rect x="5" y="2" width="4" height="2" fill="#c79542"/><rect x="3" y="4" width="8" height="8" fill="#a87634"/><rect x="5" y="6" width="4" height="4" fill="#f0c862"/>`,
  // 룬 (푸른 룬석)
  rune: `<polygon points="7,1 11,4 10,13 4,13 3,4" fill="#3a4c6e"/><rect x="6" y="4" width="2" height="7" fill="#8fd4ff"/><rect x="4" y="6" width="6" height="2" fill="#8fd4ff"/>`,
  // 게시판 (나무판 + 쪽지)
  board: `<rect x="2" y="2" width="10" height="10" fill="#6e5038"/><rect x="4" y="4" width="6" height="6" fill="#e8dec8"/><rect x="5" y="5" width="4" height="1" fill="#6e5038"/><rect x="5" y="7" width="3" height="1" fill="#6e5038"/>`,
  // 말 섞기 (말풍선)
  talk: `<rect x="2" y="2" width="10" height="7" fill="#c4ccd9"/><rect x="4" y="9" width="3" height="3" fill="#c4ccd9"/><rect x="4" y="5" width="2" height="1" fill="#232838"/><rect x="8" y="5" width="2" height="1" fill="#232838"/>`,
  // 형제단 회관 (갈비뼈 문/방패)
  hall: `<rect x="3" y="2" width="8" height="10" fill="#8c8373"/><rect x="5" y="4" width="4" height="8" fill="#26232e"/><rect x="4" y="2" width="6" height="2" fill="#e0d6c0"/>`,
  // 이야기/의뢰 (보라 별)
  quest: `<polygon points="7,1 9,5 13,5 10,8 11,13 7,10 3,13 4,8 1,5 5,5" fill="#d991d3"/>`,
  // 동료 이르사 (은빛 핀/인물)
  ally: `<rect x="5" y="2" width="4" height="4" fill="#e6cfa3"/><rect x="3" y="7" width="8" height="5" fill="#7c8fa8"/><rect x="9" y="2" width="2" height="2" fill="#e8eef7"/>`,
  // 지도 (접힌 양피지)
  map: `<rect x="1" y="3" width="4" height="9" fill="#c7b28a"/><rect x="5" y="2" width="4" height="9" fill="#dfd0b0"/><rect x="9" y="3" width="4" height="9" fill="#b8a179"/><rect x="6" y="5" width="2" height="2" fill="#dc6363"/>`,
  // 공격 / 검
  sword: `<rect x="9" y="2" width="3" height="3" fill="#dce6f2"/><rect x="7" y="4" width="3" height="3" fill="#c3d0e0"/><rect x="5" y="6" width="3" height="3" fill="#b0bfcf"/><rect x="3" y="8" width="4" height="2" fill="#e0ad48"/><rect x="2" y="10" width="3" height="2" fill="#7a5838"/>`,
  // 강타 (양손 도끼)
  power: `<rect x="6" y="2" width="2" height="11" fill="#8c6745"/><polygon points="2,3 6,2 6,7 2,6" fill="#d9e4f0"/><polygon points="12,3 8,2 8,7 12,6" fill="#e06262"/>`,
  // 방어 / 방패
  shield: `<polygon points="7,1 12,3 11,9 7,13 3,9 2,3" fill="#5e7294"/><polygon points="7,3 10,4 9,8 7,11 5,8 4,4" fill="#9cb3d1"/>`,
  // 물약 / 아이템
  potion: `<rect x="5" y="1" width="4" height="2" fill="#c7b28a"/><rect x="6" y="3" width="2" height="2" fill="#8fa0b5"/><rect x="3" y="5" width="8" height="7" fill="#dc6363"/><rect x="5" y="7" width="2" height="2" fill="#ffb0b0"/>`,
  // 도망 (발자국/화살표)
  flee: `<polygon points="2,7 7,3 7,6 12,6 12,8 7,8 7,11" fill="#7ed186"/>`,
  // 은신 (눈/그림자)
  sneak: `<polygon points="1,7 7,3 13,7 7,11" fill="#4f5a75"/><rect x="6" y="6" width="2" height="2" fill="#dce8f5"/>`,
  // 기습 (단검)
  ambush: `<polygon points="11,2 12,4 6,10 4,8" fill="#e06262"/><rect x="3" y="9" width="3" height="3" fill="#e0ad48"/>`,
  // 옛 글자 (빛나는 각인)
  word: `<rect x="2" y="2" width="10" height="10" fill="#252c40"/><rect x="4" y="4" width="6" height="2" fill="#ffd97d"/><rect x="6" y="6" width="2" height="4" fill="#ff7a33"/><rect x="4" y="10" width="6" height="1" fill="#7eb8e6"/>`,
  // 야영 / 모닥불
  camp: `<rect x="3" y="10" width="8" height="2" fill="#734c33"/><polygon points="7,2 10,7 9,10 5,10 4,7" fill="#e06438"/><polygon points="7,5 9,9 5,9" fill="#ffd97d"/>`,
  // 돌아가기 / 나가기
  back: `<polygon points="2,7 6,3 6,6 12,6 12,8 6,8 6,11" fill="#9296ab"/>`,
  // 길 / 출발
  road: `<polygon points="5,2 9,2 12,12 2,12" fill="#6c748a"/><rect x="6" y="4" width="2" height="2" fill="#e3af49"/><rect x="6" y="8" width="2" height="2" fill="#e3af49"/>`,
  // 던전 (아치 입구)
  dungeon: `<rect x="2" y="2" width="10" height="10" fill="#525a70"/><rect x="4" y="5" width="6" height="7" fill="#10131c"/><rect x="5" y="4" width="4" height="2" fill="#10131c"/>`,
  // 이벤트 (등불/물음표)
  event: `<rect x="5" y="2" width="4" height="2" fill="#e3af49"/><rect x="8" y="4" width="2" height="2" fill="#e3af49"/><rect x="6" y="6" width="2" height="2" fill="#e3af49"/><rect x="6" y="10" width="2" height="2" fill="#e3af49"/>`,
  // 체력 (하트)
  heart: `<rect x="3" y="3" width="3" height="3" fill="#e06262"/><rect x="8" y="3" width="3" height="3" fill="#e06262"/><rect x="2" y="5" width="10" height="3" fill="#e06262"/><rect x="4" y="8" width="6" height="2" fill="#e06262"/><rect x="6" y="10" width="2" height="2" fill="#e06262"/>`,
  // 기력 (초록 번개/깃털)
  stamina: `<polygon points="8,1 3,8 7,8 6,13 11,6 7,6" fill="#7ed186"/>`,
  // 마력 (푸른 별/결정)
  magicka: `<polygon points="7,1 11,7 7,13 3,7" fill="#7eb8e6"/><polygon points="7,4 9,7 7,10 5,7" fill="#d9f0ff"/>`,
  // 골드 (동전)
  gold: `<rect x="4" y="2" width="6" height="10" fill="#e3af49"/><rect x="2" y="4" width="10" height="6" fill="#e3af49"/><rect x="5" y="4" width="4" height="6" fill="#ffd97d"/>`,
  // 해골 / 죽음
  skull: `<rect x="3" y="2" width="8" height="7" fill="#d9d2c0"/><rect x="5" y="9" width="4" height="3" fill="#b8b09c"/><rect x="4" y="5" width="2" height="2" fill="#151924"/><rect x="8" y="5" width="2" height="2" fill="#151924"/>`,
  // 메인화면 (집/문)
  home: `<polygon points="7,1 1,7 13,7" fill="#9296ab"/><rect x="3" y="7" width="8" height="6" fill="#636c85"/><rect x="6" y="9" width="2" height="4" fill="#151924"/>`,
  // 무기
  weapon: `<rect x="9" y="2" width="3" height="3" fill="#dce6f2"/><rect x="7" y="4" width="3" height="3" fill="#c3d0e0"/><rect x="5" y="6" width="3" height="3" fill="#9eb0c4"/><rect x="3" y="8" width="4" height="2" fill="#e3af49"/><rect x="2" y="10" width="3" height="2" fill="#7a5838"/>`,
  // 갑옷
  armor: `<polygon points="4,2 10,2 12,5 10,7 10,12 4,12 4,7 2,5" fill="#6c7c96"/><rect x="6" y="4" width="2" height="6" fill="#9cb3d1"/>`,
  // 소모품
  use: `<rect x="5" y="1" width="4" height="2" fill="#c7b28a"/><rect x="3" y="4" width="8" height="8" fill="#7ed186"/><rect x="5" y="6" width="2" height="2" fill="#d4ffe0"/>`,
  // 잡동사니 (전리품/보석)
  junk: `<polygon points="4,3 10,3 12,7 7,12 2,7" fill="#c9a86b"/><polygon points="5,5 9,5 7,9" fill="#f0d9a3"/>`,
  // 의뢰 배달 물품 (봉인 꾸러미)
  parcel: `<rect x="2" y="3" width="10" height="8" fill="#c9b28a"/><rect x="2" y="6" width="10" height="2" fill="#8c6244"/><rect x="6" y="5" width="2" height="4" fill="#d991d3"/>`,
  // 불꽃 룬
  fire: `<polygon points="7,1 11,6 10,12 4,12 3,6" fill="#e06438"/><polygon points="7,5 9,10 5,10" fill="#ffd97d"/>`,
  // 서리 룬
  frost: `<rect x="6" y="1" width="2" height="12" fill="#8fd4ff"/><rect x="1" y="6" width="12" height="2" fill="#8fd4ff"/><rect x="3" y="3" width="2" height="2" fill="#d9f4ff"/><rect x="9" y="3" width="2" height="2" fill="#d9f4ff"/><rect x="3" y="9" width="2" height="2" fill="#d9f4ff"/><rect x="9" y="9" width="2" height="2" fill="#d9f4ff"/>`,
  // 치유 룬
  heal: `<rect x="5" y="2" width="4" height="10" fill="#7ed186"/><rect x="2" y="5" width="10" height="4" fill="#7ed186"/><rect x="6" y="6" width="2" height="2" fill="#d9ffdf"/>`,
  // 옛 글자
  letter: `<rect x="2" y="2" width="10" height="10" fill="#2c334a"/><rect x="4" y="4" width="6" height="2" fill="#e3af49"/><rect x="6" y="6" width="2" height="4" fill="#e3af49"/>`,
  // 나침반/알려진 곁길
  compass: `<polygon points="7,1 10,7 7,13 4,7" fill="#7eb8e6"/><polygon points="7,1 10,7 4,7" fill="#e3af49"/>`,
  // 중립 길잡이/발자국 (길 위 미지의 단서)
  trail: `<rect x="3" y="3" width="3" height="4" fill="#9ea8bf"/><rect x="4" y="7" width="2" height="2" fill="#798399"/><rect x="8" y="6" width="3" height="4" fill="#c3cde0"/><rect x="9" y="10" width="2" height="2" fill="#8b96ad"/>`,
  // 선택 커서 화살표
  cursor: `<polygon points="3,2 11,7 3,12" fill="#e3af49"/>`,
  // 다음 화살표
  next: `<polygon points="3,4 11,4 7,10" fill="#e3af49"/>`,
  // 낮 (해)
  sun: `<rect x="5" y="5" width="4" height="4" fill="#e3a634"/><rect x="6" y="1" width="2" height="2" fill="#e3a634"/><rect x="6" y="11" width="2" height="2" fill="#e3a634"/><rect x="1" y="6" width="2" height="2" fill="#e3a634"/><rect x="11" y="6" width="2" height="2" fill="#e3a634"/><rect x="3" y="3" width="2" height="2" fill="#f0c862"/><rect x="9" y="3" width="2" height="2" fill="#f0c862"/><rect x="3" y="9" width="2" height="2" fill="#f0c862"/><rect x="9" y="9" width="2" height="2" fill="#f0c862"/>`,
  // 밤 (초승달과 별)
  moon: `<path d="M9 2 A5 5 0 1 0 12 9 A4 4 0 1 1 9 2 Z" fill="#9fd0f5"/><rect x="10" y="3" width="2" height="2" fill="#ffe89c"/>`,
};

export function iconSvg(id: IconId, extraClass = ""): string {
  return `<svg viewBox="0 0 14 14" class="px-icon${extraClass ? ` ${extraClass}` : ""}" aria-hidden="true">${PATHS[id]}</svg>`;
}

/** 아이템 카테고리/종류별 아이콘 매핑 */
export function itemIcon(id: ItemId, def: ItemDef): IconId {
  if (def.kind === "weapon") return def.hand === "two" ? "power" : "weapon";
  if (def.kind === "armor") return "armor";
  if (def.kind === "quest") return "parcel";
  if (def.kind === "junk") return "junk";
  // use 세부 구분
  if (id === "potion") return "potion";
  if (id === "bomb") return "fire";
  if (id === "smoke") return "flee";
  if (id === "whetstone") return "sword";
  if (id === "heart") return "heart";
  if (id === "charm") return "shield";
  return "use";
}

/** 룬별 아이콘 */
export function runeIcon(id: RuneId): IconId {
  if (id === "fire") return "fire";
  if (id === "frost") return "frost";
  return "heal";
}

/** 길 위 단서(SceneKind)별 아이콘 */
export function hintIcon(kind: SceneKind): IconId {
  if (kind === "battle") return "sword";
  if (kind === "rest") return "camp";
  if (kind === "shop") return "shop";
  if (kind === "dungeon") return "dungeon";
  return "event";
}
