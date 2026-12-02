// 화면에 보이는 공통 글 (지역마다 다른 글은 data/regions.ts, 이벤트는 data/events/).
// 세계관은 docs/world/ 를 따른다. 글은 Claude가 완성본으로 쓰고 Taehun이 플레이하며 판단한다 (CLAUDE.md).
// 아직 다듬지 않은 글이 있어도 화면에 [임시]를 붙이지 않는다.

import { FOE_KINDS, type EnemyKind } from "../data/foes";
import type { RegionId } from "../data/regions";
import type { RoomKind } from "../core/dungeon";
import type { SkillId } from "../core/skills";

/** 받침을 보고 조사를 붙인다. josa("늑대", "이/가") → "늑대가", josa("서리항", "으로/로") → "서리항으로" */
export function josa(word: string, pair: "이/가" | "을/를" | "은/는" | "과/와" | "으로/로"): string {
  const [withFinal, without] = pair.split("/");
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return word + without;
  const final = code % 28;
  // "로"는 받침이 없거나 ㄹ(8) 받침일 때
  if (pair === "으로/로") return word + (final === 0 || final === 8 ? without : withFinal);
  return word + (final === 0 ? without : withFinal);
}

/**
 * 반복 문구 변주. core RNG를 건드리지 않게, 이름·숫자로 정해지는 결정적 선택이다 (04 공유 계약 3).
 * 같은 입력이면 늘 같은 문장이 나와 테스트·시뮬레이션 재현성이 지켜진다.
 */
function vary<T>(list: readonly T[], key: string, n = 0): T {
  let h = n;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

/** 던전 갈림길 단서. 이벤트 단서는 이벤트마다 data/events/ 에 있다 */
export const ROOM_HINTS: Record<Exclude<RoomKind, "event" | "chief">, readonly string[]> = {
  battle: [
    "뼈 부스러기가 흩어진 통로",
    "어둠 속에서 숨소리가 난다",
    "벽에 긁힌 자국이 길다",
    "바닥 먼지에 새 발자국이 찍혀 있다",
    "썩은 냄새가 고여 빠지지 않는다",
  ],
  empty: [
    "먼지만 쌓인 좁은 방",
    "물방울 떨어지는 소리뿐",
    "무너진 선반이 보인다",
    "거미줄이 문틀을 다 덮었다",
    "벽 틈으로 찬 바람이 새어 든다",
  ],
  shelter: ["희미한 숯 냄새가 난다", "따뜻한 기운이 새어 나온다", "돌바닥에 식은 재가 흩어져 있다"],
};

export const DUNGEON_TEXT = {
  empty: "먼지가 가라앉은 빈 방이다.",
  back: "왔던 통로를 따라 한 방 물러났다.",
  revisit: "이미 지나온 방에 다시 들어섰다.",
  retreat: "직전 방으로 물러났다. 적은 안쪽에 남아 있다.",
  enemyRemains: (name: string) => `${josa(name, "이/가")} 아직 방을 지키고 있다.`,
  shelter: "돌을 둘러 쌓은 화덕이 있다. 잠깐 불을 피울 만하다.",
  chest: "벽에 붙여 둔 궤짝이 보인다.",
  trap: "궤짝 밑에서 팽팽한 실이 뻗어 나온다. 먼지 위에 바늘 자국이 여럿 있다.",
  disarmed: "실을 누른 채 걸쇠를 빼자 바늘이 움직이지 않는다.",
  trapHit: (hp: number) => `걸쇠가 튕기며 바늘이 손등을 꿰뚫었다. 체력 -${hp}`,
  abandon: "궤짝에 손대지 않고 왔던 방으로 돌아왔다.",
  leave: "발길을 돌려 밖으로 나왔다. 찬 바람이 반갑다.",
  /** 우두머리를 쓰러뜨린 뒤 */
  treasure: "우두머리가 지키던 자리 뒤에 묵직한 궤짝이 있다.",
  reward: (gold: number, item: string) => `궤짝을 열었다. 골드 +${gold}, ${item} +1`,
  rewardFull: (gold: number, item: string) => `궤짝을 열었다. 골드 +${gold}. ${josa(item, "은/는")} 들 곳이 없어 두고 간다.`,
  out: "궤짝 뒤편의 좁은 틈으로 기어 나오니 다시 바깥이다.",
};

/** 지도와 여행 (F1) */
export const TRAVEL_TEXT = {
  /** 지도에서 목적지 버튼 */
  go: (name: string, steps: number) => `${josa(name, "으로/로")} 간다 <span class="dim">(${steps}걸음)</span>`,
  /** 길 위에서 남은 걸음 표시 */
  left: (name: string, steps: number) => (steps > 0 ? `${name}까지 ${steps}걸음` : `${name} 어귀`),
  turnBack: (name: string) => `되돌아간다 <span class="dim">(${josa(name, "으로/로")})</span>`,
  turnedBack: (name: string) => `발길을 돌렸다. 다시 ${josa(name, "으로/로")} 향한다.`,
  /** 길을 다 걷고 마을이 보일 때. 마을마다 먼저 보이고 들리는 것이 다르다 */
  arriving: (town: string) => ARRIVING[town] ?? `멀리 ${town}의 연기가 보인다.`,
};

/** 길 끝에서 마을이 보일 때 (마을 이름으로 고른다) */
const ARRIVING: Record<string, string> = {
  서리항: "언덕 너머로 돛대들이 솟아 있다. 갈매기 소리가 바람을 타고 온다.",
  송진골: "나무 사이로 도끼 소리가 울린다. 송진 타는 연기가 숲 위로 낮게 깔린다.",
  뼈울타리: "골짜기 아래, 누런 뼈 기둥들이 울타리처럼 줄지어 서 있다.",
  "바람막이 초소": "눈보라 너머로 봉화 불빛 하나가 깜빡인다.",
};

/** 마을 (F1 임시 마을. 게시판은 F5) */
export const TOWN_TEXT = {
  inn: (name: string, price: number) => `여관 '${name}'에서 묵는다 <span class="gold">${price}골드</span>`,
  slept: (name: string, price: number) => `'${name}'의 짚 침대에서 푹 잤다. 몸이 다 풀렸다. 골드 -${price}`,
  innPoor: "주인이 고개를 젓는다. 돈이 모자란다.",
  shop: "상인에게 간다",
  shopEnter: "상인이 카운터 너머로 고개를 든다. \"보고 가시오.\"",
  shopLeave: "상점 문을 닫고 나왔다.",
  map: "지도를 펼친다 (길을 떠난다)",
  mapTitle: "어디로 갈까.",
  mapBack: "지도를 접는다",
  /** 말 섞기 (03 G2) */
  talk: "사람들과 말을 섞는다",
  talkIntro: (inn: string) => `'${inn}' 난롯가에 끼어 앉아, 오가는 말에 귀를 기울인다.`,
};

/**
 * 마을마다 다른 상인·여관 주인·룬새김이의 말 (TOWN_TEXT.shopEnter·innPoor, RUNE_TEXT.shopEnter 의 지역판).
 * 서리항은 뱃사람 반말, 송진골은 하오체, 뼈울타리는 짧은 "~다", 초소는 군대식 명령조.
 */
const TOWN_VOICE: Record<RegionId, { shop: string; innPoor: string; rune: string }> = {
  harbor: {
    shop: "상인이 생선 기름 묻은 장부를 덮고 턱을 든다. \"배 들어오기 전이라 이게 다야. 볼 테면 봐.\"",
    innPoor: "'젖은 닻' 주인이 잔을 닦다 말고 고개를 젓는다. \"외상은 뱃놈한테도 안 줘.\"",
    rune: "룬새김이가 그물 깁던 바늘을 내려놓는다. \"뱃놈들은 닻만 새겨 달라더군. 넌 뭘 새길 거야.\"",
  },
  pines: {
    shop: "상인이 송진 묻은 손을 앞치마에 닦는다. \"가죽이든 날붙이든, 숲에서 쓸 건 다 있소.\"",
    innPoor: "'송진 단지' 주인이 술 단지 뚜껑을 도로 덮는다. \"값부터 내시오. 숲에서 자는 건 공짜요.\"",
    rune: "룬새김이가 송진 등잔 심지를 돋운다. \"숲 사람은 손등 하나로 버티오. 그래도 더 새기겠소?\"",
  },
  bones: {
    shop: "뼈 장신구 사이에서 상인이 고개를 든다. \"무덤에서 나온 건 없다. 그건 믿어도 된다.\"",
    innPoor: "'갈비뼈 지붕' 주인이 뼈 기둥에 기댄 채 고개를 젓는다. \"값은 먼저다. 여기선 외상이 없다.\"",
    rune: "룬새김이가 뼈바늘을 불에 달군다. \"망자 앞에서 안 떨릴 팔이면 새긴다. 어디냐.\"",
  },
  plateau: {
    shop: "털가죽을 뒤집어쓴 보급관이 상자 뚜껑을 연다. \"보급이 늦다. 있는 것만 판다. 골라.\"",
    innPoor: "'푸른 불' 움막지기가 화로 앞을 막아선다. \"땔감 값은 내. 여기선 불이 목숨이다.\"",
    rune: "룬새김이가 언 손을 화로에 녹이고서야 바늘을 집는다. \"손 굳기 전에 정해.\"",
  },
};

/** 그 마을 상인이 맞을 때 */
export const shopEnterAt = (region: RegionId) => TOWN_VOICE[region]?.shop ?? TOWN_TEXT.shopEnter;
/** 그 마을 여관에서 돈이 모자랄 때 */
export const innPoorAt = (region: RegionId) => TOWN_VOICE[region]?.innPoor ?? TOWN_TEXT.innPoor;
/** 그 마을 룬새김이에게 갔을 때 */
export const runeShopEnterAt = (region: RegionId) => TOWN_VOICE[region]?.rune ?? RUNE_TEXT.shopEnter;

/** 적의 남은 체력 비율에 따른 묘사. 위에서부터 보고 비율이 min 이상인 첫 줄을 쓴다. 사람 기준이고, 종류별은 enemyStatus() */
const ENEMY_STATUS: readonly { min: number; text: string }[] = [
  { min: 1, text: "멀쩡하다" },
  { min: 0.6, text: "상처를 입었다" },
  { min: 0.3, text: "비틀거린다" },
  { min: 0, text: "곧 쓰러질 것 같다" },
];

const STATUS_BY_KIND: Record<EnemyKind, readonly { min: number; text: string }[]> = {
  human: ENEMY_STATUS,
  beast: [
    { min: 1, text: "기세가 사납다" },
    { min: 0.6, text: "피를 흘린다" },
    { min: 0.3, text: "움직임이 눈에 띄게 굼뜨다" },
    { min: 0, text: "숨이 넘어갈 듯 헐떡인다" },
  ],
  undead: [
    { min: 1, text: "눈구멍의 빛이 또렷하다" },
    { min: 0.6, text: "뼈마디에 금이 갔다" },
    { min: 0.3, text: "뼈마디가 덜걱거린다" },
    { min: 0, text: "눈구멍의 빛이 꺼져 간다" },
  ],
  frost: [
    { min: 1, text: "냉기가 거세다" },
    { min: 0.6, text: "서리가 부스러져 떨어진다" },
    { min: 0.3, text: "몸 곳곳이 쩍쩍 갈라졌다" },
    { min: 0, text: "곧 무너질 것 같다" },
  ],
};

/** 적 id 와 남은 체력 비율에 맞는 상태 묘사 */
export function enemyStatus(id: string, ratio: number): string {
  return STATUS_BY_KIND[FOE_KINDS[id] ?? "human"].find((st) => ratio >= st.min)!.text;
}

export const BATTLE_TEXT = {
  /** 이벤트 끝에 마주친 싸움 */
  start: (name: string) =>
    vary([`${josa(name, "이/가")} 길을 막는다.`, `${josa(name, "이/가")} 앞을 가로막고 선다.`, `${josa(name, "이/가")} 곧장 덤벼든다.`], name),
  /** 길·던전에서 먼저 발견했을 때 (은신 고르기 전) */
  spot: (name: string) =>
    vary([`앞쪽에 ${josa(name, "이/가")} 보인다.`, `저만치 ${josa(name, "이/가")} 있다.`, `걸음을 멈춘다. 앞에 ${josa(name, "이/가")} 있다.`], name),
  attack: (name: string, dmg: number) =>
    vary(
      [
        `${josa(name, "을/를")} 베었다. (${dmg})`,
        `빈틈을 보고 ${josa(name, "을/를")} 내리그었다. (${dmg})`,
        `한 걸음 파고들어 ${josa(name, "을/를")} 쳤다. (${dmg})`,
        `날이 ${name}에게 박혔다가 빠져나온다. (${dmg})`,
      ],
      name,
      dmg,
    ),
  hit: (name: string, dmg: number) =>
    vary(
      [
        `${name}의 공격. 체력 -${dmg}`,
        `피하지 못했다. ${josa(name, "이/가")} 몸에 부딪쳐 온다. 체력 -${dmg}`,
        `${name}에게 한 대 맞았다. 이가 맞부딪친다. 체력 -${dmg}`,
        `몸이 휘청인다. ${name}의 공격이 들어왔다. 체력 -${dmg}`,
      ],
      name,
      dmg,
    ),
  guard: "몸을 웅크려 막는다.",
  noItem: "쓸 만한 것이 없다.",
  power: (name: string, dmg: number) =>
    vary(
      [
        `온몸을 실어 ${josa(name, "을/를")} 내리쳤다. (${dmg})`,
        `숨을 들이켜고, 있는 힘껏 ${josa(name, "을/를")} 후려쳤다. (${dmg})`,
        `발을 박고 어깨째 ${josa(name, "을/를")} 내려찍었다. (${dmg})`,
      ],
      name,
      dmg,
    ),
  noStamina: "숨이 차서 힘을 실을 수 없다. 기력이 모자란다.",
  fleeNoStamina: "다리가 풀려 달아날 수 없다. 기력이 모자란다.",
  frozen: (name: string) => `${josa(name, "이/가")} 얼어붙어 꼼짝 못 한다.`,
  fled: "등을 돌려 달아났다.",
  fleeFailed: "달아나려 했지만 붙잡혔다.",
  won: (name: string, gold: number) =>
    vary(
      [
        `${josa(name, "을/를")} 쓰러뜨렸다. 골드 +${gold}`,
        `${josa(name, "이/가")} 쓰러져 다시 일어나지 않는다. 골드 +${gold}`,
        `${josa(name, "이/가")} 무너진다. 그제야 숨을 고른다. 골드 +${gold}`,
      ],
      name,
      gold,
    ),
};

export const ITEM_TEXT = {
  potion: (heal: number) => `약초 물약을 마셨다. 쓰고 텁텁하다. 체력 +${heal}`,
  bomb: (name: string, dmg: number) => `기름 단지에 불을 붙여 ${josa(name, "을/를")} 향해 던졌다. (${dmg})`,
  smoke: "연기 주머니를 터뜨리고, 연기 속으로 몸을 숨겨 빠져나왔다.",
  whetstone: (atk: number) => `숫돌에 날을 세웠다. 공격 +${atk}`,
  heart: (n: number) => `심장석을 가슴에 대자 돌이 녹아 살 속으로 스며든다. 최대 체력 +${n}`,
  charm: (hp: number) => `뼈 부적이 가루가 되어 흩어지고, 무너지던 몸이 버텨 냈다. 체력 ${hp}`,
};

export const SHOP_TEXT = {
  enter: "떠돌이 상인이 길가에 짐을 푼다.",
  bought: (name: string) => `${josa(name, "을/를")} 샀다.`,
  sold: (name: string, gold: number) => `${josa(name, "을/를")} 팔았다. 골드 +${gold}`,
  poor: "골드가 모자란다.",
  leave: "상인과 헤어졌다.",
  sellMenu: "판다",
  sellBack: "사는 쪽으로 돌아간다",
  nothingToSell: "팔 물건이 없다.",
};

/** 룬 (F3) */
export const RUNE_TEXT = {
  heal: (hp: number) => `손등의 치유 룬이 따뜻하게 빛난다. 상처가 아문다. 체력 +${hp}`,
  fire: (name: string, dmg: number) => `불꽃 룬에서 불길이 뿜어져 ${josa(name, "을/를")} 덮친다. (${dmg})`,
  frost: (name: string, dmg: number) => `서리 룬이 하얗게 번쩍인다. ${josa(name, "이/가")} 얼음에 갇힌다. (${dmg})`,
  noMagicka: "룬이 희미하게 깜빡이다 꺼진다. 마력이 모자란다.",
  fieldOnly: "이 룬은 싸울 때만 쓴다.",
  /** 룬새김이 */
  shop: "룬새김이에게 간다",
  shopEnter: "늙은 룬새김이가 바늘과 먹을 늘어놓는다. \"어디에 새길 텐가.\"",
  learn: (name: string, price: number) => `${josa(name, "을/를")} 새긴다 <span class="gold">${price}골드</span>`,
  learned: (name: string) => `바늘이 살갗을 파고든다. 먹물이 피와 섞여 번진다. 한참 뒤, 팔뚝에 ${josa(name, "이/가")} 자리 잡았다.`,
  allLearned: "새길 룬이 더 없다.",
  // 새겼든 안 새겼든 나올 때 늘 보인다. 새긴 뒤의 아픔은 learned 에서 말한다
  leave: "룬새김이 집을 나섰다. 등 뒤에서 늙은이가 바늘을 헝겊에 닦는 소리가 난다.",
  back: "나간다",
};

/** 기술과 레벨 (F4) */
export const SKILL_NAMES: Record<SkillId, string> = {
  weapon: "무기술",
  block: "방어",
  destruction: "파괴",
  restoration: "회복",
  sneak: "은신",
  speech: "흥정",
};

export const SKILL_TEXT = {
  rose: (skill: SkillId, n: number) => `<span class="skill">${SKILL_NAMES[skill]} ${n}</span>`,
  levelTitle: (level: number) => `몸에 익은 것들이 쌓여 한 단계 올라섰다. 레벨 ${level}.`,
  levelAsk: "무엇을 키울까.",
  hp: (n: number) => `체력 <span class="dim">(최대 체력 +${n})</span>`,
  st: (n: number, carry: number) => `기력 <span class="dim">(최대 기력 +${n}, 들 수 있는 무게 +${carry})</span>`,
  mp: (n: number) => `마력 <span class="dim">(최대 마력 +${n})</span>`,
  grew: (what: string, level: number) => `${josa(what, "이/가")} 늘었다. 이제 레벨 ${level}이다.`,
};

/** 낮밤 시간대 안내 */
export const TIME_TEXT = {
  day: "낮",
  night: "밤",
  toNight: "해가 기울고 북쪽 하늘이 어두워진다. 밤이 내렸다.",
  toDay: "차가운 빛이 능선 너머로 번진다. 날이 밝았다.",
  campToDay: "불씨가 사그라들 무렵 동이 텄다.",
  campToNight: "불 곁에서 쉬는 사이 해가 져 밤이 내렸다.",
};

/** 눈 날씨 표시와 변화 안내 */
export const WEATHER_TEXT = {
  label: {
    clear: "맑음",
    snow: "잔눈",
    blizzard: "눈보라",
    snowstorm: "눈폭풍",
  },
  change: {
    clear: {
      snow: "하늘이 흐려지더니 눈송이가 하나둘 떨어지기 시작한다.",
      blizzard: "매서운 돌풍과 함께 사선으로 눈보라가 몰아친다.",
      snowstorm: "하늘이 순식간에 하얗게 잠기며 거센 눈폭풍이 덮쳐 온다.",
    },
    snow: {
      clear: "흩날리던 눈발이 잦아들고 하늘이 트였다.",
      blizzard: "바람이 거세지며 눈발이 사선으로 몰아치는 눈보라로 변한다.",
      snowstorm: "돌풍이 울부짖으며 잔눈이 순식간에 앞을 가리는 눈폭풍으로 바뀐다.",
    },
    blizzard: {
      clear: "몰아치던 눈보라가 멎고 차가운 하늘이 드러났다.",
      snow: "거센 바람이 한풀 꺾이며 눈보라가 잔잔한 눈발로 잦아든다.",
      snowstorm: "바람이 한층 사나워지며 눈보라가 시야를 삼키는 눈폭풍으로 커진다.",
    },
    snowstorm: {
      clear: "휘몰아치던 눈폭풍이 거짓말처럼 멎고 찬 하늘이 열렸다.",
      snow: "폭풍 같은 바람이 가라앉으며 거친 눈발이 잔잔한 눈으로 바뀐다.",
      blizzard: "가장 거센 돌풍은 지나갔지만, 매서운 눈보라가 여전히 사선으로 들이친다.",
    },
  },
} as const;

/** 전투 시작 전 은신 (F4). 길과 던전에서 적을 만나면 먼저 고른다 */
export const SNEAK_TEXT = {
  sneakLabel: "몰래 지나간다",
  ambushLabel: (cost: number) => `기습한다 <span class="st">기력 -${cost}</span>`,
  ambushNoStamina: "숨이 차서 기습할 수 없다. 기력이 모자란다.",
  fightLabel: (gain: number) => `맞선다 <span class="st">기력 +${gain}</span>`,
  notice: (name: string) => `${josa(name, "은/는")} 아직 당신을 보지 못했다.`,
  /** 우두머리는 몰래 지나갈 수 없다 */
  chiefNotice: (name: string) => `${josa(name, "은/는")} 아직 당신을 보지 못했다. 비켜 갈 길은 없다.`,
  sneaked: (name: string) =>
    vary(
      [`숨을 죽이고 ${josa(name, "을/를")} 비켜 지나갔다. 끝내 들키지 않았다.`, `몸을 낮추고 바람 아래로 돌았다. ${josa(name, "은/는")} 끝내 돌아보지 않았다.`],
      name,
    ),
  ambushed: (name: string, dmg: number) =>
    vary([`등 뒤로 다가가 ${josa(name, "을/를")} 덮쳤다. (${dmg})`, `소리 없이 다가가 ${name}의 뒤를 쳤다. (${dmg})`], name, dmg),
  spotted: (name: string) =>
    vary(
      [`발밑에서 무언가 바스락거렸다. ${josa(name, "이/가")} 고개를 돌린다.`, `발끝에 채인 돌이 데구루루 굴렀다. ${josa(name, "이/가")} 이쪽을 본다.`],
      name,
    ),
  ambushSpotted: (name: string) =>
    vary(
      [`기습하려다 발이 미끄러졌다. ${josa(name, "이/가")} 빈틈을 놓치지 않고 덮친다.`, `다가서던 찰나 들켰다. ${josa(name, "이/가")} 매섭게 반격한다.`],
      name,
    ),
  fight: (name: string, gain = 0) =>
    gain > 0 ? `숨을 고르고 ${josa(name, "을/를")} 정면으로 마주 본다. 기력 +${gain}` : `${josa(name, "을/를")} 마주 본다.`,
};

/** 일반 싸움 장면 (05 S1, core/scene.ts). 확률은 보이지 않는다 */
export const SCENE_TEXT = {
  sneakLabel: "몰래 지나간다",
  ambushLabel: (cost: number) => `먼저 덮친다 <span class="st">기력 -${cost}</span>`,
  fightLabel: (gain: number) => `맞선다 <span class="st">기력 +${gain}</span>`,
  pressLabel: "밀어붙인다",
  fleeLabel: (cost: number) => `물러선다 <span class="st">기력 -${cost}</span>`,
  runeLabel: "룬을 쓴다",
  itemLabel: "아이템을 쓴다",
  ambushNoStamina: "숨이 차서 덮칠 수 없다. 기력이 모자란다.",
  /** 이미 마주쳤다 */
  faced: (name: string) => `${josa(name, "이/가")} 당신을 노려본다. 비켜 갈 틈은 없다.`,
  loss: (n: number) => `체력 -${n}`,
  goldLoss: (n: number) => `골드 -${n}`,
  cannotPay: "낼 것이 없다.",
  /** 넷째 줄에 붙는 대가 */
  pay: (p: { gold?: number; item?: string; st?: number; mp?: number }) =>
    [
      p.gold ? `<span class="gold">골드 ${p.gold}</span>` : "",
      p.item ? `<span class="dim">${p.item}</span>` : "",
      p.st ? `<span class="st">기력 -${p.st}</span>` : "",
      p.mp ? `<span class="mp">마력 -${p.mp}</span>` : "",
    ]
      .filter(Boolean)
      .join(" "),
  sneaked: (name: string) =>
    vary(
      [`숨을 죽이고 ${josa(name, "을/를")} 비켜 지나갔다. 끝내 들키지 않았다.`, `몸을 낮추고 바람 아래로 돌았다. ${josa(name, "은/는")} 끝내 돌아보지 않았다.`],
      name,
    ),
  sneakSpotted: (name: string) =>
    vary(
      [`발밑에서 무언가 바스락거렸다. ${josa(name, "이/가")} 고개를 돌리더니 곧장 달려든다.`, `발끝에 채인 돌이 굴렀다. ${josa(name, "이/가")} 먼저 덮쳐 온다.`],
      name,
    ),
  ambushSpotted: (name: string) =>
    vary(
      [`덮치려다 발이 미끄러졌다. ${josa(name, "이/가")} 빈틈을 놓치지 않고 파고든다.`, `다가서던 찰나 들켰다. ${josa(name, "이/가")} 매섭게 되받아친다.`],
      name,
    ),
  ambushClean: (name: string) =>
    vary([`등 뒤로 다가가 단숨에 ${josa(name, "을/를")} 덮쳤다. 돌아볼 틈도 없었다.`, `소리 없이 다가가 ${name}의 뒤를 쳤다. 그것으로 끝이었다.`], name),
  ambushHit: (name: string) =>
    vary([`등 뒤를 크게 베었다. ${josa(name, "이/가")} 비틀거리며 돌아선다.`, `첫 칼이 깊이 들어갔다. ${josa(name, "이/가")} 피를 흘리며 덤벼든다.`], name),
  fightClean: (name: string) =>
    vary(
      [
        `${josa(name, "이/가")} 달려들 때 반 걸음 비켜 섰다. 날이 먼저 닿았다.`,
        `몇 번 맞부딪친 끝에 ${josa(name, "이/가")} 쓰러졌다. 숨만 조금 찼다.`,
        `빈틈이 보였다. 망설이지 않고 파고들었다. ${josa(name, "은/는")} 다시 일어나지 못했다.`,
      ],
      name,
    ),
  fightHurt: (name: string) =>
    vary(
      [
        `${josa(name, "과/와")} 한참을 엉켜 싸웠다. 끝내 쓰러뜨렸지만 몸 여기저기가 욱신거린다.`,
        `몇 번을 맞고서야 ${josa(name, "을/를")} 눕혔다. 숨이 거칠다.`,
        `피가 튀었다. 반은 ${name}의 것, 반은 당신의 것이다.`,
      ],
      name,
    ),
  fightPushed: (name: string) =>
    vary(
      [`${josa(name, "이/가")} 생각보다 세다. 한 대 크게 맞고 뒤로 밀렸다.`, `발이 미끄러졌다. ${josa(name, "이/가")} 그 틈을 파고들어 당신을 몰아붙인다.`],
      name,
    ),
  /** 밀렸다: 둘째 화면 */
  secondAsk: (name: string) => `${josa(name, "이/가")} 다시 다가온다. 어떻게 할까.`,
  press: {
    clean: (name: string) =>
      vary([`이를 악물고 다시 파고들었다. 이번에는 날이 먼저 닿았다. ${josa(name, "이/가")} 쓰러진다.`, `물러서지 않았다. 되받아친 칼에 ${josa(name, "이/가")} 무너졌다.`], name),
    hurt: (name: string) =>
      vary([`맞고, 또 맞으면서도 밀어붙였다. 끝내 ${josa(name, "이/가")} 먼저 쓰러졌다.`, `몇 번을 휘청이면서도 끝까지 버텼다. 마지막에 서 있는 것은 당신이다.`], name),
    pushed: (name: string) =>
      vary(
        [`${josa(name, "은/는")} 끈질겼다. 피투성이가 되어서야 겨우 숨통을 끊었다.`, `몇 번이나 쓰러질 뻔했다. 마지막 한 번을 버틴 쪽이 당신이었을 뿐이다.`],
        name,
      ),
  } as Record<"clean" | "hurt" | "pushed", (name: string) => string>,
  fled: (name: string) => vary([`등을 돌려 내달렸다. ${josa(name, "은/는")} 쫓아오지 않았다.`, `뒷걸음질 치다 몸을 돌려 달렸다. 숨이 턱에 닿을 때까지.`], name),
  fledHurt: (name: string) =>
    vary([`돌아서는 등에 ${name}의 공격이 꽂혔다. 그래도 멈추지 않고 달렸다.`, `달아나다 한 대 맞았다. 비틀거리면서도 끝내 떨쳐 냈다.`], name),
};

/** 우두머리의 예고·고유 행동·약점 (05 S3, data/bosses.ts) */
export const BOSS_TEXT = {
  /** 고유 행동 예고 (우두머리마다 따로 쓴 글이 없을 때) */
  warn: {
    heavy: (name: string) => `${josa(name, "이/가")} 크게 숨을 들이켠다. 다음 일격은 무거울 것이다.`,
    double: (name: string) => `${josa(name, "이/가")} 몸을 낮추고 두 손에 힘을 모은다.`,
    summon: (name: string) => `${josa(name, "이/가")} 뒤쪽 어둠을 향해 소리친다.`,
    brace: (name: string) => `${josa(name, "이/가")} 몸을 웅크리고 버틸 자세를 잡는다.`,
  } as Record<"heavy" | "double" | "summon" | "brace", (name: string) => string>,
  heavy: (name: string, dmg: number) => `${name}의 일격이 내리꽂힌다. 뼈까지 울린다. 체력 -${dmg}`,
  double: (name: string, a: number, b: number) => `${josa(name, "이/가")} 연달아 두 번 친다. 체력 -${a}, -${b}`,
  summon: (minion: string) => `어둠 속에서 ${josa(minion, "이/가")} 뛰쳐나와 곁을 에워싼다.`,
  minionHit: (minion: string, dmg: number) => `${josa(minion, "이/가")} 옆에서 찔러 온다. 체력 -${dmg}`,
  brace: (name: string) => `${josa(name, "이/가")} 몸을 굳혔다. 다음 공격은 잘 들어가지 않을 것이다.`,
  /** 예고한 일격을 막아 냈다 */
  opened: (name: string) => `받아 낸 일격의 반동으로 ${josa(name, "이/가")} 휘청인다. 빈틈이 보인다.`,
  braced: (name: string) => `${josa(name, "이/가")} 굳힌 몸으로 받아 낸다. 피해가 크게 줄었다.`,
  /** 예고한 행동이 얼음·족쇄·멎은 숨에 꺾였다 */
  broken: (name: string) => `${name}의 기세가 꺾였다. 준비하던 일격은 나오지 않았다.`,
  weak: {
    fire: (name: string, more: number) => `불길이 ${name}에게 옮겨붙어 번진다. (${more})`,
    frost: (name: string) => `${josa(name, "이/가")} 얼음 속에 깊이 갇혔다. 한동안 움직이지 못한다.`,
    ambush: (name: string) => `${name}의 등 뒤가 완전히 비어 있었다. 깊이 들어갔다.`,
    power: (name: string) => `묵직한 일격에 ${name}의 몸이 크게 흔들린다.`,
  },
};

/** 저장과 이어 하기 (F6) */
export const RESUME_TEXT = {
  /** 죽은 뒤 이어 할 때 */
  woke: ["눈을 뜬다. 여관 천장이다. 어디까지가 꿈이었는지 잘 모르겠다.", "마지막으로 머문 마을이다."],
  /** 처음 화면에서 이어 할 때 */
  back: ["짐을 다시 꾸린다. 마을은 떠날 때 그대로다."],
  continue: "마지막 저장에서 이어 한다",
  newGame: "새로 시작한다",
  saved: "저장됨",
  titleLines: ["스카르란드.", "거인의 뼈가 산이 된 북쪽 땅."],
  savedAt: (town: string, level: number, when: string) => `<span class="dim">${town} · 레벨 ${level} · ${when}</span>`,
  deathAsk: "다시 일어설 것인가.",
  /** 새로 시작할 때 거치는 짧은 세계 도입 (프롤로그) 카드 */
  prologue: [
    {
      caption: "서막 · 스카르란드",
      lines: [
        "겨울이 길고 바람이 매운 북쪽 땅, 스카르란드.",
        "대왕이 죽은 뒤 왕좌는 비어 있고, 영주들은 저마다 칼자루에 손을 올렸다. 사방이 흉흉한 이 겨울, 북쪽 바다는 얼어붙고 있다.",
      ],
    },
    {
      caption: "서막 · 서리 바다",
      lines: [
        "한겨울 바다는 유빙으로 막혀 가는데, 죄수들을 실은 배 한 척이 서리항을 향해 북쪽으로 거슬러 오른다.",
        "배 밑창엔 쇠사슬에 묶인 자들이 웅크려 있다. 당신도 그중 하나다.",
      ],
    },
    {
      caption: "서막 · 출항",
      lines: [
        "갑판 위에서 닻줄 끄는 소리가 울린다. 찬 바닷바람과 함께 사다리 쪽으로 등불 하나가 다가온다.",
        "이제 배 밑창으로 내려갈 차례다.",
      ],
    },
  ] as readonly { caption: string; lines: readonly string[] }[],
  prologueNext: "다음",
  prologueBegin: "배 밑창으로 내려간다",
};

/** 게시판과 의뢰, 일지 (F5) */
export const QUEST_TEXT = {
  boardButton: "게시판을 본다",
  boardTitle: "게시판에 쪽지가 몇 장 박혀 있다. 칼끝으로 꽂아 둔 것도 있다.",
  boardEmpty: "남은 쪽지가 없다.",
  boardBack: "게시판에서 물러난다",
  full: (max: number) => `이미 의뢰를 ${max}개 맡았다. 하나를 끝내거나 포기해야 더 받을 수 있다.`,
  reward: (gold: number, item: string | null) => `<span class="gold">${gold}골드${item ? ` + ${item}` : ""}</span>`,
  // 의뢰 제목
  hunt: (region: string, enemy: string, n: number) => `${region}의 ${enemy} ${n}마리를 처치`,
  deliver: (item: string, town: string) => `${josa(item, "을/를")} ${town}에 전달`,
  clear: (region: string, dungeon: string, chief: string) => `${region} ${dungeon}의 ${josa(chief, "을/를")} 처치`,
  // 진행
  taken: (title: string) => `의뢰를 맡았다: ${title}`,
  gotParcel: (item: string) => `${josa(item, "을/를")} 짐에 넣었다.`,
  huntProgress: (n: number, total: number) => `<span class="quest">의뢰 ${n}/${total}</span>`,
  huntDone: (title: string, town: string) => `<span class="quest">의뢰를 해냈다: ${title}. ${town}에 알리러 가자.</span>`,
  clearDone: (title: string, town: string) => `<span class="quest">의뢰를 해냈다: ${title}. ${town}에 알리러 가자.</span>`,
  completed: (title: string, gold: number, item: string | null) =>
    `<span class="quest">의뢰를 마쳤다: ${title}.</span> 골드 +${gold}${item ? `, ${item} +1` : ""}`,
  abandoned: (title: string) => `의뢰를 접었다: ${title}`,
  failed: (title: string) => `<span class="quest">맡은 물건이 없어졌다. 의뢰는 끝났다: ${title}</span>`,
  // 일지
  journal: "일지",
  journalActive: "맡은 의뢰",
  journalNone: "맡은 의뢰가 없다.",
  journalPast: "지난 일",
  journalPastNone: "아직 적어 둔 일이 없다.",
  abandon: "포기",
  reportTo: (town: string) => `${town}에 알리기`,
  carryTo: (town: string) => `${josa(town, "으로/로")} 가져가기`,
  notYet: "아직",
  // 지난 일은 모두 "~했다." 한 문장 회고체 (data/places.ts·data/main.ts 의 log 도 같은 꼴)
  logDone: (title: string) => `'${title}' 의뢰를 완료했다.`,
  logAbandoned: (title: string) => `'${title}' 의뢰를 포기했다.`,
  logFailed: (title: string) => `'${title}' 의뢰에 실패했다.`,
  logChief: (chief: string, dungeon: string) => `${dungeon}에서 ${josa(chief, "을/를")} 쓰러뜨렸다.`,
  // 실마리 (03 G3)
  clues: "실마리",
  clueNew: `<span class="quest">일지에 실마리가 적혔다.</span>`,
};

/** 짐과 장비 (F2) */
export const BAG_TEXT = {
  equipped: (name: string) => `${josa(name, "을/를")} 장착했다.`,
  unequipped: (name: string) => `${josa(name, "을/를")} 벗어 짐에 넣었다.`,
  dropped: (name: string) => `${josa(name, "을/를")} 길가에 버렸다.`,
  /** 무게를 넘어 걸을 수 없을 때 */
  overloaded: "짐이 너무 무겁다. 이대로는 한 걸음도 못 뗀다. 무언가 버리거나 팔아야 한다.",
  /** 전투에서 얻은 것 */
  loot: (names: string[]) => `챙긴 것: ${names.join(", ")}`,
};

/** 오프닝 (F7). 장면 글은 data/opening.ts */
export const OPENING_TEXT = {
  skip: "바로 시작 (개발)",
};

export const CAMP_TEXT = {
  enter: "바람을 피할 만한 곳이다. 마른 나뭇가지도 조금 있다.",
  campfireLabel: "모닥불을 피우고 쉰다",
  campfire: (heal: number) => `모닥불 곁에서 잠깐 눈을 붙였다. 숨이 고르게 돌아온다. 체력 +${heal}`,
};

/** 단서와 다른 일이 벌어졌을 때 가끔 맨 앞에 붙는 문장 (core/run.ts DECEIVED_SHOW) */
export const DECEIVED: readonly string[] = [
  "멀리서 본 것과는 다르다.",
  "보이던 것이 전부가 아니었다.",
  "가까이 가니 모양이 달라진다.",
  "본 것과 있는 것이 다르다.",
  "보이는 대로 있는게 아니었다.",
];

export const DEATH = "쓰러졌다. 눈앞이 천천히 어두워지고, 추위도 더는 느껴지지 않는다. 여행은 여기서 끝난다.";

/** 숨은 장소와 곁길 (03 G5) */
export const PLACE_TEXT = {
  /** 마을 지도의 알려진 곳 */
  knownTitle: "알려진 곳 (곁길로 다녀온다)",
  go: (name: string) => `${josa(name, "으로/로")} 곁길을 간다`,
  goEmpty: (name: string) => `${josa(name, "으로/로")} 곁길을 간다 <span class="dim">(다 둘러본 곳)</span>`,
  left: (town: string) => `${josa(town, "을/를")} 나서 곁길로 빠진다.`,
  /** 지키는 것 없는 숨은 장소를 끝까지 봤을 때 */
  got: (gold: number, item: string | null) => (item ? `챙겼다. 골드 +${gold}, ${item} +1` : `골드 +${gold}`),
  /** 다 본 숨은 장소에 다시 왔을 때 */
  hollowEnter: (name: string) => `${name}. 전에 다 둘러본 곳이다. 사연은 끝났고, 이제는 짐승과 떠돌이만 드나든다.`,
  hollowHint: "텅 빈 안쪽으로 더 들어간다",
  hollowOut: "더 볼 것이 없다. 왔던 길로 나온다.",
  /** 끝 장면 없는 고정 장소를 마치고 나올 때 */
  out: "왔던 길을 되짚어 밖으로 나온다.",
  shortcut: "안쪽 통로를 빠져나오니 다시 바깥이다.",
  /** 찾은 숨은 장소를 지도에 적었을 때 */
  found: (name: string) => `<span class="quest">지도에 적었다: ${name}. 그 지역 마을에서 곁길로 다녀올 수 있다.</span>`,
};

/** 고분지기 형제단 (03 G6) */
export const BROTHER_TEXT = {
  hallButton: "고분지기 형제단 회관에 들른다",
  hallFirst: "갈비뼈 대들보 아래 화로 하나. 벽에 형제들의 이름패가 빼곡하다. 낯선 얼굴을 보고 몇이 고개를 든다.",
  hallTrial: "형제 하나가 턱으로 남쪽을 가리킨다. 일곱 돌 봉분은 아직 지켜지지 않았다.",
  hallTrialDone: "화로 앞의 아슬라크가 고개를 든다. 능선 일을 들었다는 얼굴이다.",
  hallMember: (rank: string) => `형제들이 고개를 끄덕여 맞는다. ${rank}의 자리가 화로 가에 있다.`,
  hallOut: "문지기가 문을 막아선다. \"형제단은 무덤을 턴 사람을 들이지 않는다.\" 안쪽에서 아무도 고개를 들지 않는다.",
  hallOutOpen: "문지기가 잠깐 망설이다 옆으로 비켜선다. 골짜기에서 들리는 얘기가 있다는 얼굴이다.",
  rest: "형제단 숙소에서 쉰다 <span class=\"dim\">(공짜)</span>",
  slept: "형제단 숙소의 거친 모포 아래에서 잤다. 무덤을 지키는 사람들의 코 고는 소리가 이상하게 든든하다.",
  armory: "형제단 무기고를 연다 <span class=\"dim\">(싸게 산다)</span>",
  armoryEnter: "무기고 형제가 열쇠를 돌린다. \"무덤 앞에서만 뽑아라. 값은 그 약속이다.\"",
  leave: "회관을 나선다",
  left: "회관 문을 나섰다. 골짜기 바람에 흙냄새가 섞여 있다.",
  ranked: (rank: string) => `<span class="quest">형제단 자리: ${rank}</span>`,
  back: (rank: string) => `<span class="quest">형제단에 다시 들었다. 자리는 그대로 ${rank}다.</span>`,
  warn: "<span class=\"quest\">이 일은 형제단 귀에 들어갈 것이다.</span>",
  lastWarn: "<span class=\"quest\">형제단 귀에 또 들어갈 것이다. 다음은 없을지 모른다.</span>",
  expelled: "<span class=\"quest\">형제단이 이 일을 알았다. 회관 문은 이제 닫혔다.</span>",
  // 일지의 세력 칸
  title: "세력",
  lineTrial: "고분지기 형제단: 시험 중 (뼈의 골짜기 남쪽 능선의 일곱 돌 봉분)",
  lineTrialDone: "고분지기 형제단: 시험을 마쳤다. 뼈울타리 회관에 알리러 가자.",
  line: (rank: string, eye: string) => `고분지기 형제단: ${rank} · ${eye}`,
  lineOut: (rank: string) => `고분지기 형제단: 쫓겨났다 (자리는 ${rank}로 남아 있다). 무덤을 지키는 일을 쌓으면 다시 받아 줄지 모른다.`,
  eyeGood: "형제들이 믿는다",
  eyeFair: "형제들이 지켜본다",
  eyeBad: "형제들이 미심쩍어한다",
};

/** 형제단 자리 의뢰의 조건 (03 G10) */
export const BROTHER_NEED_TEXT = {
  next: (kept: number, needKept: number, level: number) => `다음 의뢰까지: 무덤을 지킨 일 ${Math.min(kept, needKept)}/${needKept} · 레벨 ${level}`,
};

/** 옛 글자 (03 G9) */
export const WORD_TEXT = {
  button: "옛 글자",
  slot: "옛 글자",
  slotNone: "아직 읽은 글자가 없다",
  woveTitle: "엮은 것",
  back: "돌아가기",
  once: "싸움마다 한 번",
  usedTag: "이번 싸움에는 이미 엮었다",
  used: "이번 싸움에서는 이미 글자를 엮었다. 손끝이 아직 저리다.",
  learned: (names: string) => `<span class="quest">옛 글자를 익혔다: ${names}</span>`,
  woven: (name: string) => `<span class="quest">두 글자를 엮을 수 있다: ${name} (싸움마다 한 번)</span>`,
  shackle: (name: string, burn: number) =>
    `불과 멈춤을 엮는다. 불붙은 빗장이 ${name}의 팔다리를 휘감는다. (${burn})`,
  bound: (name: string, burn: number) => `${josa(name, "이/가")} 불타는 족쇄에 묶여 몸부림친다. (${burn})`,
  boil: (name: string, dmg: number) => `불과 피를 엮는다. ${name}의 핏줄이 안에서부터 끓어오른다. (${dmg})`,
  share: (name: string, dmg: number, heal: number) =>
    `피와 숨을 엮는다. ${name}의 숨이 끊기듯 짧아지고, 그만큼이 당신 가슴으로 들어온다. (${dmg}) 체력 +${heal}`,
  still: (n: number) => `멈춤과 숨을 엮는다. 숨을 멈추자 둘레가 느려진다. 적의 공격이 ${n}번 비껴갈 것이다. 기력이 다 찼다.`,
  slipped: (name: string) => `${name}의 공격이 멎은 숨 앞에서 비껴간다.`,
};

/** 메인 이야기 (03 G8) */
export const MAIN_TEXT = {
  title: "큰 줄기",
};
