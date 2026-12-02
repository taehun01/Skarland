// 선택지·짐·룬·옛 글자용 14×14 도트 SVG 아이콘 세트 (07.5 녹색 명암 + 따뜻한 호박빛 + 차가운 마법빛 팔레트)

import type { ItemDef, ItemId } from "../data/items";
import type { RuneId } from "../data/runes";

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
  // 여관 (눈 덮인 지붕 + 따뜻한 창불)
  inn: `<polygon points="7,1 1,6 13,6" fill="#cbe4bf"/><rect x="3" y="6" width="8" height="7" fill="#3b6948"/><rect x="5" y="8" width="4" height="3" fill="#ffe282"/>`,
  // 상인 (호박빛 동전 주머니)
  shop: `<rect x="5" y="2" width="4" height="2" fill="#805a22"/><rect x="3" y="4" width="8" height="8" fill="#bd8630"/><rect x="5" y="6" width="4" height="4" fill="#ffe282"/>`,
  // 룬 (푸른 룬석)
  rune: `<polygon points="7,1 11,4 10,13 4,13 3,4" fill="#244930"/><rect x="6" y="4" width="2" height="7" fill="#78c2d4"/><rect x="4" y="6" width="6" height="2" fill="#bceef7"/>`,
  // 게시판 (나무판 + 종이)
  board: `<rect x="2" y="2" width="10" height="10" fill="#3d4d30"/><rect x="4" y="4" width="6" height="6" fill="#cbe4bf"/><rect x="5" y="5" width="4" height="1" fill="#1c3b27"/><rect x="5" y="7" width="3" height="1" fill="#1c3b27"/>`,
  // 말 섞기 (말풍선)
  talk: `<rect x="2" y="2" width="10" height="7" fill="#b3d3ac"/><rect x="4" y="9" width="3" height="3" fill="#b3d3ac"/><rect x="4" y="5" width="2" height="1" fill="#0f2216"/><rect x="8" y="5" width="2" height="1" fill="#0f2216"/>`,
  // 형제단 회관 (갈비뼈 문)
  hall: `<rect x="3" y="2" width="8" height="10" fill="#79a87e"/><rect x="5" y="4" width="4" height="8" fill="#0f2216"/><rect x="4" y="2" width="6" height="2" fill="#e2f2d6"/>`,
  // 이야기/의뢰 (호박빛 별)
  quest: `<polygon points="7,1 9,5 13,5 10,8 11,13 7,10 3,13 4,8 1,5 5,5" fill="#e8b648"/>`,
  // 동료 이르사 (은빛 머리핀/실루엣)
  ally: `<rect x="5" y="2" width="4" height="4" fill="#cbe4bf"/><rect x="3" y="7" width="8" height="5" fill="#4b7b57"/><rect x="9" y="2" width="2" height="2" fill="#bceef7"/>`,
  // 지도 (접힌 녹색 양피지 + 표식)
  map: `<rect x="1" y="3" width="4" height="9" fill="#79a87e"/><rect x="5" y="2" width="4" height="9" fill="#b3d3ac"/><rect x="9" y="3" width="4" height="9" fill="#60906a"/><rect x="6" y="5" width="2" height="2" fill="#e8b648"/>`,
  // 공격 / 검
  sword: `<rect x="9" y="2" width="3" height="3" fill="#e2f2d6"/><rect x="7" y="4" width="3" height="3" fill="#cbe4bf"/><rect x="5" y="6" width="3" height="3" fill="#96bf95"/><rect x="3" y="8" width="4" height="2" fill="#e8b648"/><rect x="2" y="10" width="3" height="2" fill="#546642"/>`,
  // 강타 (양손 도끼)
  power: `<rect x="6" y="2" width="2" height="11" fill="#546642"/><polygon points="2,3 6,2 6,7 2,6" fill="#cbe4bf"/><polygon points="12,3 8,2 8,7 12,6" fill="#e8b648"/>`,
  // 방어 / 방패
  shield: `<polygon points="7,1 12,3 11,9 7,13 3,9 2,3" fill="#3b6948"/><polygon points="7,3 10,4 9,8 7,11 5,8 4,4" fill="#96bf95"/>`,
  // 물약 / 아이템
  potion: `<rect x="5" y="1" width="4" height="2" fill="#805a22"/><rect x="6" y="3" width="2" height="2" fill="#96bf95"/><rect x="3" y="5" width="8" height="7" fill="#60906a"/><rect x="5" y="7" width="2" height="2" fill="#e2f2d6"/>`,
  // 도망 (발자국/화살표)
  flee: `<polygon points="2,7 7,3 7,6 12,6 12,8 7,8 7,11" fill="#96bf95"/>`,
  // 은신 (어둠 속 눈)
  sneak: `<polygon points="1,7 7,3 13,7 7,11" fill="#2e573b"/><rect x="6" y="6" width="2" height="2" fill="#e2f2d6"/>`,
  // 기습 (단검)
  ambush: `<polygon points="11,2 12,4 6,10 4,8" fill="#e2f2d6"/><rect x="3" y="9" width="3" height="3" fill="#e8b648"/>`,
  // 옛 글자 (빛나는 각인)
  word: `<rect x="2" y="2" width="10" height="10" fill="#152e1e"/><rect x="4" y="4" width="6" height="2" fill="#ffe282"/><rect x="6" y="6" width="2" height="4" fill="#e8b648"/><rect x="4" y="10" width="6" height="1" fill="#78c2d4"/>`,
  // 야영 / 모닥불
  camp: `<rect x="3" y="10" width="8" height="2" fill="#546642"/><polygon points="7,2 10,7 9,10 5,10 4,7" fill="#bd8630"/><polygon points="7,5 9,9 5,9" fill="#ffe282"/>`,
  // 돌아가기 / 나가기
  back: `<polygon points="2,7 6,3 6,6 12,6 12,8 6,8 6,11" fill="#79a87e"/>`,
  // 길 / 출발
  road: `<polygon points="5,2 9,2 12,12 2,12" fill="#4b7b57"/><rect x="6" y="4" width="2" height="2" fill="#e8b648"/><rect x="6" y="8" width="2" height="2" fill="#e8b648"/>`,
  // 던전 (돌 아치 입구)
  dungeon: `<rect x="2" y="2" width="10" height="10" fill="#4b7b57"/><rect x="4" y="5" width="6" height="7" fill="#0a180f"/><rect x="5" y="4" width="4" height="2" fill="#0a180f"/>`,
  // 이벤트 (등불)
  event: `<rect x="5" y="2" width="4" height="2" fill="#79a87e"/><rect x="4" y="4" width="6" height="7" fill="#2e573b"/><rect x="6" y="6" width="2" height="3" fill="#ffe282"/>`,
  // 체력 (하트)
  heart: `<rect x="3" y="3" width="3" height="3" fill="#b3d3ac"/><rect x="8" y="3" width="3" height="3" fill="#b3d3ac"/><rect x="2" y="5" width="10" height="3" fill="#b3d3ac"/><rect x="4" y="8" width="6" height="2" fill="#96bf95"/><rect x="6" y="10" width="2" height="2" fill="#79a87e"/>`,
  // 기력 (번개)
  stamina: `<polygon points="8,1 3,8 7,8 6,13 11,6 7,6" fill="#cbe4bf"/>`,
  // 마력 (푸른 결정)
  magicka: `<polygon points="7,1 11,7 7,13 3,7" fill="#78c2d4"/><polygon points="7,4 9,7 7,10 5,7" fill="#bceef7"/>`,
  // 골드 (동전)
  gold: `<rect x="4" y="2" width="6" height="10" fill="#bd8630"/><rect x="2" y="4" width="10" height="6" fill="#e8b648"/><rect x="5" y="4" width="4" height="6" fill="#ffe282"/>`,
  // 해골 / 죽음
  skull: `<rect x="3" y="2" width="8" height="7" fill="#cbe4bf"/><rect x="5" y="9" width="4" height="3" fill="#96bf95"/><rect x="4" y="5" width="2" height="2" fill="#0a180f"/><rect x="8" y="5" width="2" height="2" fill="#0a180f"/>`,
  // 메인화면 (집/문)
  home: `<polygon points="7,1 1,7 13,7" fill="#96bf95"/><rect x="3" y="7" width="8" height="6" fill="#4b7b57"/><rect x="6" y="9" width="2" height="4" fill="#0a180f"/>`,
  // 무기
  weapon: `<rect x="9" y="2" width="3" height="3" fill="#e2f2d6"/><rect x="7" y="4" width="3" height="3" fill="#cbe4bf"/><rect x="5" y="6" width="3" height="3" fill="#96bf95"/><rect x="3" y="8" width="4" height="2" fill="#e8b648"/><rect x="2" y="10" width="3" height="2" fill="#546642"/>`,
  // 갑옷
  armor: `<polygon points="4,2 10,2 12,5 10,7 10,12 4,12 4,7 2,5" fill="#3b6948"/><rect x="6" y="4" width="2" height="6" fill="#96bf95"/>`,
  // 소모품
  use: `<rect x="5" y="1" width="4" height="2" fill="#805a22"/><rect x="3" y="4" width="8" height="8" fill="#60906a"/><rect x="5" y="6" width="2" height="2" fill="#e2f2d6"/>`,
  // 잡동사니 (전리품/보석)
  junk: `<polygon points="4,3 10,3 12,7 7,12 2,7" fill="#bd8630"/><polygon points="5,5 9,5 7,9" fill="#ffe282"/>`,
  // 의뢰 배달 물품 (봉인 꾸러미)
  parcel: `<rect x="2" y="3" width="10" height="8" fill="#79a87e"/><rect x="2" y="6" width="10" height="2" fill="#3d4d30"/><rect x="6" y="5" width="2" height="4" fill="#e8b648"/>`,
  // 불꽃 룬
  fire: `<polygon points="7,1 11,6 10,12 4,12 3,6" fill="#bd8630"/><polygon points="7,5 9,10 5,10" fill="#ffe282"/>`,
  // 서리 룬
  frost: `<rect x="6" y="1" width="2" height="12" fill="#78c2d4"/><rect x="1" y="6" width="12" height="2" fill="#78c2d4"/><rect x="3" y="3" width="2" height="2" fill="#bceef7"/><rect x="9" y="3" width="2" height="2" fill="#bceef7"/><rect x="3" y="9" width="2" height="2" fill="#bceef7"/><rect x="9" y="9" width="2" height="2" fill="#bceef7"/>`,
  // 치유 룬
  heal: `<rect x="5" y="2" width="4" height="10" fill="#96bf95"/><rect x="2" y="5" width="10" height="4" fill="#96bf95"/><rect x="6" y="6" width="2" height="2" fill="#e2f2d6"/>`,
  // 옛 글자
  letter: `<rect x="2" y="2" width="10" height="10" fill="#1c3b27"/><rect x="4" y="4" width="6" height="2" fill="#e8b648"/><rect x="6" y="6" width="2" height="4" fill="#ffe282"/>`,
  // 나침반/알려진 곁길
  compass: `<polygon points="7,1 10,7 7,13 4,7" fill="#78c2d4"/><polygon points="7,1 10,7 4,7" fill="#e8b648"/>`,
  // 중립 길잡이/발자국
  trail: `<rect x="3" y="3" width="3" height="4" fill="#79a87e"/><rect x="4" y="7" width="2" height="2" fill="#4b7b57"/><rect x="8" y="6" width="3" height="4" fill="#b3d3ac"/><rect x="9" y="10" width="2" height="2" fill="#60906a"/>`,
  // 선택 커서 화살표
  cursor: `<polygon points="3,2 11,7 3,12" fill="#e8b648"/>`,
  // 다음 화살표
  next: `<polygon points="3,4 11,4 7,10" fill="#e8b648"/>`,
  // 낮 (해)
  sun: `<rect x="5" y="5" width="4" height="4" fill="#e8b648"/><rect x="6" y="1" width="2" height="2" fill="#e8b648"/><rect x="6" y="11" width="2" height="2" fill="#e8b648"/><rect x="1" y="6" width="2" height="2" fill="#e8b648"/><rect x="11" y="6" width="2" height="2" fill="#e8b648"/><rect x="3" y="3" width="2" height="2" fill="#ffe282"/><rect x="9" y="3" width="2" height="2" fill="#ffe282"/><rect x="3" y="9" width="2" height="2" fill="#ffe282"/><rect x="9" y="9" width="2" height="2" fill="#ffe282"/>`,
  // 밤 (초승달과 별)
  moon: `<path d="M9 2 A5 5 0 1 0 12 9 A4 4 0 1 1 9 2 Z" fill="#78c2d4"/><rect x="10" y="3" width="2" height="2" fill="#ffe282"/>`,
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
