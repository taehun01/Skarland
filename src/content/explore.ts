// 탐험·여행·마을·던전·야영·낮밤·날씨·숨은 장소 공통 글.

import type { RoomKind } from "../core/explore/dungeon";
import type { RegionId } from "../data/regions";
import { RUNE_TEXT, SHOP_TEXT } from "./character";
import { josa } from "./format";

/** 던전 갈림길 단서 */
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
  trapHit: (hp: number) => `걸쇠가 튕기며 바늘이 손등을 꿰뚫었다. <span class="dim">[체력 -${hp}]</span>`,
  abandon: "궤짝에 손대지 않고 왔던 방으로 돌아왔다.",
  leave: "발길을 돌려 밖으로 나왔다. 찬 바람이 반갑다.",
  treasure: "우두머리가 지키던 자리 뒤에 묵직한 궤짝이 있다.",
  reward: (gold: number, item: string) => `궤짝을 열었다. <span class="dim">[골드 +${gold} · ${item} +1]</span>`,
  rewardFull: (gold: number, item: string) => `궤짝을 열었다. ${josa(item, "은/는")} 들 곳이 없어 두고 간다. <span class="dim">[골드 +${gold}]</span>`,
  out: "궤짝 뒤편의 좁은 틈으로 기어 나오니 다시 바깥이다.",
};

const ARRIVING: Record<string, string> = {
  프로스트비크: "언덕 너머로 돛대들이 솟아 있다. 갈매기 소리가 바람을 타고 온다.",
  파인쉐이드: "나무 사이로 도끼 소리가 울린다. 송진 타는 연기가 숲 위로 낮게 깔린다.",
  본베일: "골짜기 아래, 누런 뼈 기둥들이 울타리처럼 줄지어 서 있다.",
  윈드워치: "눈보라 너머로 봉화 불빛 하나가 깜빡인다.",
};

const CROSSING: Record<RegionId, string> = {
  harbor: "바람에 짠 내와 비린내가 섞이기 시작한다. 프로스트비크 땅으로 들어섰다.",
  pines: "길 양옆으로 빽빽한 소나무 숲이 솟아오른다. 파인쉐이드 땅으로 들어섰다.",
  bones: "눈 사이로 누런 뼈 조각과 낮은 봉분이 눈에 띄기 시작한다. 본베일 땅으로 들어섰다.",
  plateau: "나무가 뚝 끊기고 매서운 바람이 몰아치는 설원이 열린다. 윈드워치 땅으로 들어섰다.",
};

export const TRAVEL_TEXT = {
  go: (name: string) => `${josa(name, "으로/로")} 간다`,
  stage: (town: string, zone: "near" | "outskirts") => `${town} ${zone === "near" ? "근처" : "외곽"}`,
  crossing: (region: RegionId) => CROSSING[region],
  turnBack: (name: string) => `${josa(name, "으로/로")} 발길을 돌린다`,
  turnedBack: (name: string) => `발길을 돌렸다. 다시 ${josa(name, "으로/로")} 향한다.`,
  arriving: (town: string) => ARRIVING[town] ?? `멀리 ${town}의 연기가 보인다.`,
};

export const TOWN_TEXT = {
  inn: (name: string, price: number) => `여관 '${name}'에서 묵는다 <span class="gold">${price}골드</span>`,
  slept: (name: string, price: number) => `'${name}'의 짚 침대에서 푹 잤다. 몸이 다 풀렸다. <span class="dim">[골드 -${price}]</span>`,
  innPoor: "주인이 고개를 젓는다. 돈이 모자란다.",
  shop: "상인에게 간다",
  shopEnter: "상인이 탁자 너머로 고개를 든다. \"보고 가시오.\"",
  shopLeave: "상점 문을 닫고 나왔다.",
  map: "지도를 펼친다",
  mapTitle: "어디로 갈까.",
  mapBack: "지도를 접는다",
  talk: "사람들과 말을 섞는다",
  talkIntro: (inn: string) => `'${inn}' 난롯가에 끼어 앉아, 오가는 말에 귀를 기울인다.`,
};

interface TownVoice {
  shop: string;
  shopBought: (name: string) => string;
  shopSold: (name: string, gold: number) => string;
  shopLeave: string;
  innPoor: string;
  rune: string;
  runeLearned: (name: string) => string;
  runeLeave: string;
}

const TOWN_VOICE: Record<RegionId, TownVoice> = {
  harbor: {
    shop: "상인이 생선 기름 묻은 장부를 덮고 턱을 든다. \"배 들어오기 전이라 이게 다야. 볼 테면 봐.\"",
    shopBought: (name) => `${josa(name, "을/를")} 샀다. 상인이 동전을 물어 보더니 턱을 끄덕인다. "잘 골랐어."`,
    shopSold: (name, gold) => `${josa(name, "을/를")} 팔았다. "배에 실을 만하군." <span class="dim">[골드 +${gold}]</span>`,
    shopLeave: "상인이 장부를 도로 펼친다. \"바람 좋으면 또 들러.\"",
    innPoor: "'블랙 앵커' 주인이 잔을 닦다 말고 고개를 젓는다. \"외상은 뱃놈한테도 안 줘.\"",
    rune: "룬새김이가 그물 깁던 바늘을 내려놓는다. \"뱃놈들은 닻만 새겨 달라더군. 넌 뭘 새길 거야.\"",
    runeLearned: (name) => `바늘이 살갗을 파고든다. 팔뚝에 ${josa(name, "이/가")} 자리 잡았다. "바닷물엔 며칠 담그지 마."`,
    runeLeave: "룬새김이가 그물 바늘을 다시 집는다. \"파도 조심해.\"",
  },
  pines: {
    shop: "상인이 송진 묻은 손을 앞치마에 닦는다. \"가죽이든 날붙이든, 숲에서 쓸 건 다 있소.\"",
    shopBought: (name) => `${josa(name, "을/를")} 샀다. 상인이 물건을 천에 싸 건넨다. "숲에서 요긴할 거요."`,
    shopSold: (name, gold) => `${josa(name, "을/를")} 팔았다. "값을 넉넉히 쳐 드렸소." <span class="dim">[골드 +${gold}]</span>`,
    shopLeave: "상인이 앞치마를 털며 고개를 끄덕인다. \"숲길 조심하시오.\"",
    innPoor: "'파인 배럴' 주인이 술통 뚜껑을 도로 덮는다. \"값부터 내시오. 숲에서 자는 건 공짜요.\"",
    rune: "룬새김이가 송진 등잔 심지를 돋운다. \"숲 사람은 손등 하나로 버티오. 그래도 더 새기겠소?\"",
    runeLearned: (name) => `바늘이 살갗을 파고든다. 팔뚝에 ${josa(name, "이/가")} 자리 잡았다. "송진 기름을 좀 발라 두시오."`,
    runeLeave: "룬새김이가 등잔 심지를 낮춘다. \"무탈히 다녀오시오.\"",
  },
  bones: {
    shop: "뼈 장신구 사이에서 상인이 고개를 든다. \"무덤에서 나온 건 없다. 그건 믿어도 된다.\"",
    shopBought: (name) => `${josa(name, "을/를")} 샀다. 상인이 동전을 상자에 털어 넣는다. "값을 치렀다. 네 것이다."`,
    shopSold: (name, gold) => `${josa(name, "을/를")} 팔았다. "어디서 났는지는 안 묻는다." <span class="dim">[골드 +${gold}]</span>`,
    shopLeave: "상인이 뼈 장신구를 도로 챙긴다. \"다음에도 값은 먼저다.\"",
    innPoor: "'본 하스' 주인이 뼈 기둥에 기댄 채 고개를 젓는다. \"값은 먼저다. 여기선 외상이 없다.\"",
    rune: "룬새김이가 뼈바늘을 불에 달군다. \"드라우거 앞에서 안 떨릴 팔이면 새긴다. 어디냐.\"",
    runeLearned: (name) => `뼈바늘이 살갗을 파고든다. 팔뚝에 ${josa(name, "이/가")} 자리 잡았다. "피가 멎으면 쓸 수 있다."`,
    runeLeave: "룬새김이가 뼈바늘을 헝겊에 닦는다. \"드라우거 앞에서 떨지 않으면 된다.\"",
  },
  plateau: {
    shop: "털가죽을 뒤집어쓴 보급관이 상자 뚜껑을 연다. \"보급이 늦다. 있는 것만 판다. 골라라.\"",
    shopBought: (name) => `${josa(name, "을/를")} 샀다. 보급관이 장부에 줄을 긋는다. "챙겨라. 무르기는 없다."`,
    shopSold: (name, gold) => `${josa(name, "을/를")} 팔았다. "초소에 보탬이 되겠군. 받아라." <span class="dim">[골드 +${gold}]</span>`,
    shopLeave: "보급관이 상자 뚜껑을 닫는다. \"눈보라 치기 전에 움직여라.\"",
    innPoor: "'콜드 엠버' 움막지기가 화로 앞을 막아선다. \"땔감 값은 내라. 여기선 불이 목숨이다.\"",
    rune: "룬새김이가 언 손을 화로에 녹이고서야 바늘을 집는다. \"손 굳기 전에 정해라.\"",
    runeLearned: (name) => `바늘이 살갗을 파고든다. 팔뚝에 ${josa(name, "이/가")} 자리 잡았다. "얼지 않게 감싸 두어라."`,
    runeLeave: "룬새김이가 언 손을 화로에 쬔다. \"살아서 돌아와라.\"",
  },
};

export const shopEnterAt = (region: RegionId) => TOWN_VOICE[region]?.shop ?? TOWN_TEXT.shopEnter;
export const shopBoughtAt = (region: RegionId, name: string) => TOWN_VOICE[region]?.shopBought(name) ?? SHOP_TEXT.bought(name);
export const shopSoldAt = (region: RegionId, name: string, gold: number) => TOWN_VOICE[region]?.shopSold(name, gold) ?? SHOP_TEXT.sold(name, gold);
export const shopLeaveAt = (region: RegionId) => TOWN_VOICE[region]?.shopLeave ?? TOWN_TEXT.shopLeave;
export const innPoorAt = (region: RegionId) => TOWN_VOICE[region]?.innPoor ?? TOWN_TEXT.innPoor;
export const runeShopEnterAt = (region: RegionId) => TOWN_VOICE[region]?.rune ?? RUNE_TEXT.shopEnter;
export const runeLearnedAt = (region: RegionId, name: string) => TOWN_VOICE[region]?.runeLearned(name) ?? RUNE_TEXT.learned(name);
export const runeLeaveAt = (region: RegionId) => TOWN_VOICE[region]?.runeLeave ?? RUNE_TEXT.leave;

export const TIME_TEXT = {
  day: "낮",
  night: "밤",
  toNight: "해가 기울고 북쪽 하늘이 어두워진다. 밤이 내렸다.",
  toDay: "차가운 빛이 능선 너머로 번진다. 날이 밝았다.",
  campToDay: "불씨가 사그라들 무렵 동이 텄다.",
  campToNight: "불 곁에서 쉬는 사이 해가 져 밤이 내렸다.",
};

export const WEATHER_TEXT = {
  label: { clear: "맑음", snow: "잔눈", blizzard: "눈보라", snowstorm: "눈폭풍" },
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
      clear: "휘몰아치던 눈폭풍이 뚝 멎고 찬 하늘이 열렸다.",
      snow: "폭풍 같은 바람이 가라앉으며 거친 눈발이 잔잔한 눈으로 바뀐다.",
      blizzard: "가장 거센 돌풍은 지나갔지만, 매서운 눈보라가 여전히 사선으로 들이친다.",
    },
  },
} as const;

export const CAMP_TEXT = {
  enter: "바람을 피할 만한 곳이다. 마른 나뭇가지도 조금 있다.",
  campfireLabel: "모닥불을 피우고 쉰다",
  campfire: (heal: number, st = 0, mp = 0) => {
    const gains = [
      ...(heal > 0 ? [`체력 +${heal}`] : []),
      ...(st > 0 ? [`기력 +${st}`] : []),
      ...(mp > 0 ? [`마력 +${mp}`] : []),
    ];
    return gains.length
      ? `불 곁에서 잠깐 눈을 붙였다. 숨이 한결 돌아온다. <span class="dim">[${gains.join(" · ")}]</span>`
      : "불 곁에서 잠깐 눈을 붙였다. 몸이 한결 가볍다.";
  },
};

/** 조용한 길(walk)을 걸었을 때의 지역별 이동 지문 */
export const WALK_LINES: Record<RegionId, readonly string[]> = {
  harbor: [
    "자갈을 밟으며 해안가를 따라 걸었다. 갈매기만 몇 마리 지나갔다.",
    "짭짤한 바닷바람이 옷깃을 스친다. 앞길에는 아무도 없다.",
    "파도 소리가 일정하게 밀려왔다 빠진다. 발걸음이 한결 가볍다.",
    "젖은 바위 사이를 지나 한참 걸었다. 길은 고요하다.",
  ],
  pines: [
    "솔잎이 푹신하게 밟힌다. 바람에 가지 흔들리는 소리뿐이다.",
    "송진 냄새를 맡으며 숲길을 지나갔다. 들짐승 기척은 없다.",
    "소나무 그늘 아래로 한 걸음 더 들어갔다. 숲이 깊고 조용하다.",
    "부러진 잔가지 몇 개만 밟힐 뿐, 길은 무사히 이어진다.",
  ],
  bones: [
    "봉분들 사이로 찬 바람만 흐른다. 오래된 골짜기는 말이 없다.",
    "누런 뼈 기둥들을 지나 언덕을 넘었다. 돌아보는 사람은 없다.",
    "마른 흙길을 따라 조용히 걸었다. 까마귀 한 마리만 멀리서 울었다.",
    "이정표 없는 옛길을 따라 한참을 걸었다. 별일은 없었다.",
  ],
  plateau: [
    "눈을 밟는 뽀드득 소리만 이어진다. 시야 끝까지 하얗다.",
    "바람을 등지고 능선을 넘었다. 숨결이 하얗게 흩어진다.",
    "얼어붙은 눈밭을 조심스레 건넜다. 짐승 발자국 하나 보이지 않는다.",
    "고원의 찬 공기 속을 묵묵히 걸었다. 길은 잠잠하다.",
  ],
};

/** 조용한 길을 걷다 아주 가끔 마주치는 사소한 발견 */
export const WALK_FIND_TEXT = {
  coin: (gold: number) => `길가 눈에 반쯤 묻힌 동전 몇 닢을 주웠다. <span class="dim">[골드 +${gold}]</span>`,
  spring: (hp: number) => `바위 틈에서 솟은 찬 물로 목을 축였다. <span class="dim">[체력 +${hp}]</span>`,
  potion: `이정표 밑에 천으로 싼 작은 약병이 놓여 있다. <span class="dim">[회복약 +1]</span>`,
};

export const DECEIVED: readonly string[] = [
  "멀리서 본 것과는 다르다.",
  "보이던 것이 전부가 아니었다.",
  "가까이 가니 모양이 달라진다.",
  "본 것과 있는 것이 다르다.",
  "보이는 그대로가 아니었다.",
];

export const PLACE_TEXT = {
  knownTitle: "곁길로 다녀올 곳",
  go: (name: string) => `${josa(name, "으로/로")} 간다`,
  goEmpty: (name: string) => `${josa(name, "으로/로")} 간다 <span class="dim">(다 둘러본 곳)</span>`,
  left: (town: string) => `${josa(town, "을/를")} 나서 곁길로 빠진다.`,
  got: (gold: number, item: string | null) =>
    item ? `챙겼다. <span class="dim">[골드 +${gold} · ${item} +1]</span>` : `<span class="dim">[골드 +${gold}]</span>`,
  hollowEnter: (name: string) => `${name}. 전에 다 둘러본 곳이다. 사연은 끝났고, 이제는 짐승과 떠돌이만 드나든다.`,
  hollowHint: "텅 빈 안쪽으로 더 들어간다",
  hollowOut: "더 볼 것이 없다. 왔던 길로 나온다.",
  out: "왔던 길을 되짚어 밖으로 나온다.",
  shortcut: "안쪽 통로를 빠져나오니 다시 바깥이다.",
  found: (name: string) => `<span class="quest">지도에 적었다: ${name}. 그 지역 마을에서 곁길로 다녀올 수 있다.</span>`,
};

/** 장면(전투·이벤트·야영·이야기)이 끝나고 선택지 화면으로 돌아올 때의 짧은 상황 전환 문장 */
export const RETURN_TEXT = {
  road: "숨을 고르고 다시 길 위에 선다.",
  town: (town: string) => `${town} 거리로 발길을 돌린다.`,
  dungeon: "숨을 고르고 어두운 갈림길을 살핀다.",
  hall: "화로 곁을 지나 회관 한가운데로 돌아선다.",
};
