// 아이템 데이터 (F2). 쓰는 물건, 무기, 갑옷, 잡동사니. 모든 물건에 무게와 값이 있다.
// 값(price)은 살 때 가격이고, 팔면 값의 일부를 받는다 (core/items.ts SELL_RATE).
// 숫자는 모두 [임시값]. 이 파일만 고치면 물건을 더하고 빼고 바꿀 수 있다. 쓰는 효과는 core/items.ts.

import { keysOf } from "../core/infra/keys";

/** quest: 배달 의뢰 물건 (F5). 버리거나 팔면 그 의뢰가 실패한다 */
export type ItemKind = "use" | "weapon" | "armor" | "junk" | "quest";

export interface ItemDef {
  name: string;
  /** 상점·소지품에 보이는 한 줄 설명 */
  desc: string;
  kind: ItemKind;
  price: number;
  weight: number;
  /** 상점에 진열되나. 쓰는 물건은 어느 상인이나, 장비는 마을 상인만 판다. 잡동사니는 팔기만 한다 */
  shop?: boolean;
  /** 쓰는 물건: 전투 중에 쓸 수 있나 / 전투 밖에서 쓸 수 있나 */
  battle?: boolean;
  field?: boolean;
  /** 무기: 한손 / 양손. 한손은 방어 행동이 잘 통하고, 양손은 세고 무겁다 */
  hand?: "one" | "two";
  atk?: number;
  /** 갑옷 */
  def?: number;
  /** 무거운 갑옷 (은신이 어려워진다, F4) */
  heavy?: boolean;
  /** 장비 등급 0 낡은 · 1 철 · 2 강철. 상점과 드롭은 강해질수록 높은 등급이 나온다 */
  tier?: number;
  /** 이름 있는 물건 (03 G3). 한 판에 하나뿐이고 상점·드롭·보상 궤짝에는 나오지 않는다 */
  named?: true;
}

const ITEMS = {
  // ── 쓰는 물건 ──
  potion: { name: "약초 물약", desc: "체력 회복", kind: "use", price: 6, weight: 1, shop: true, battle: true, field: true },
  bomb: { name: "기름 단지", desc: "불을 붙여 던진다. 큰 피해", kind: "use", price: 8, weight: 2, shop: true, battle: true },
  smoke: { name: "연기 주머니", desc: "전투에서 반드시 달아남", kind: "use", price: 5, weight: 1, shop: true, battle: true },
  whetstone: { name: "숫돌", desc: "공격력이 영구히 오름", kind: "use", price: 12, weight: 2, shop: true, battle: true, field: true },
  // 쓰는 물건이 아니다. 들고 있으면 체력이 0이 될 때 저절로 부서지며 버틴다 (core/run.ts checkDeath)
  charm: { name: "뼈 부적", desc: "쓰러질 때 한 번 버팀", kind: "use", price: 25, weight: 1, shop: true },
  // 던전 보상 전용
  heart: { name: "배로우 하트스톤", desc: "최대 체력이 영구히 오름", kind: "use", price: 40, weight: 1, battle: true, field: true },

  // ── 한손 무기 ──
  rusty_axe: { name: "낡은 손도끼", desc: "한손", kind: "weapon", price: 10, weight: 4, shop: true, hand: "one", atk: 3, tier: 0 },
  iron_sword: { name: "철 검", desc: "한손", kind: "weapon", price: 45, weight: 6, shop: true, hand: "one", atk: 5, tier: 1 },
  steel_sword: { name: "강철 검", desc: "한손", kind: "weapon", price: 110, weight: 8, shop: true, hand: "one", atk: 7, tier: 2 },
  // ── 양손 무기 ──
  old_greataxe: { name: "낡은 양손 도끼", desc: "양손", kind: "weapon", price: 20, weight: 10, shop: true, hand: "two", atk: 5, tier: 0 },
  iron_greatsword: { name: "철 대검", desc: "양손", kind: "weapon", price: 70, weight: 14, shop: true, hand: "two", atk: 8, tier: 1 },
  steel_greataxe: { name: "강철 대도끼", desc: "양손", kind: "weapon", price: 150, weight: 18, shop: true, hand: "two", atk: 11, tier: 2 },
  // ── 이름 있는 무기 (사슬 보상). 철 검과 강철 검 사이: 사슬 끝 보상이 상점 장비를 단번에 넘지 않게 ──
  saltfang: { name: "솔트바이트", desc: "한손 · 크누트가 쓰던 도끼. 날에 소금꽃이 앉아 있다", kind: "weapon", price: 90, weight: 5, hand: "one", atk: 6, named: true },
  // 사슬 보상 (03 G4)
  frost_oath: { name: "프로스트오스", desc: "양손 · 옛 순찰대장 토르스테인의 대검. 칼집에 순찰대원 열두 이름이 새겨져 있다", kind: "weapon", price: 120, weight: 12, hand: "two", atk: 9, named: true },
  // 숨은 장소 보상 (03 G5). 상점 장비보다 조금 세고 사연 한 줄이 붙는다
  captain_blade: { name: "선장의 휜 칼", desc: "한손 · '그레이 걸'호 선장이 끝까지 쥐고 있던 칼. 소금물에도 녹슬지 않았다", kind: "weapon", price: 85, weight: 4, hand: "one", atk: 6, named: true },
  thunder_axe: { name: "벼락 그은 도끼", desc: "양손 · 사냥꾼들이 선더파인에 바친 도끼. 벼락이 신목을 가른 밤에도 날은 그대로였다", kind: "weapon", price: 115, weight: 13, hand: "two", atk: 9, named: true },
  kiln_hammer: { name: "숯쟁이의 쇠망치", desc: "한손 · 식구를 두고 떠난 숯쟁이가 걸어 두고 간 망치. 손잡이에 아이 이빨 자국이 있다", kind: "weapon", price: 100, weight: 9, hand: "one", atk: 7, named: true },
  nameless_sword: { name: "할로우 크라운 블레이드", desc: "한손 · 이름이 지워진 왕의 무덤에서 나온 검. 칼자루의 이름도 긁혀 있다", kind: "weapon", price: 105, weight: 7, hand: "one", atk: 7, named: true },
  ice_harpoon: { name: "얼음 낚시꾼의 작살", desc: "한손 · 마지막 고기를 기다리다 언 낚시꾼의 작살. 끝이 아직 물을 향해 있다", kind: "weapon", price: 85, weight: 5, hand: "one", atk: 6, named: true },
  rift_axe: { name: "서리 먹은 쐐기도끼", desc: "양손 · 빙하 틈에서 거인 두개골에 박혀 있던 도끼. 쥐면 손바닥이 시리다", kind: "weapon", price: 135, weight: 15, hand: "two", atk: 10, named: true },
  // 브라더후드 배로우워든 자리 (03 G6)
  bar_blade: { name: "배로우록", desc: "한손 · 배로우워든 우두머리가 대대로 물려 온 검. 손잡이가 거인 뼈다", kind: "weapon", price: 140, weight: 7, hand: "one", atk: 8, named: true },
  // ── 갑옷 ──
  worn_furs: { name: "해진 털옷", desc: "가벼움", kind: "armor", price: 8, weight: 4, shop: true, def: 1, tier: 0 },
  leather: { name: "가죽 갑옷", desc: "가벼움", kind: "armor", price: 35, weight: 8, shop: true, def: 2, tier: 1 },
  chainmail: { name: "사슬 갑옷", desc: "무거움", kind: "armor", price: 80, weight: 18, shop: true, def: 4, heavy: true, tier: 1 },
  steel_plate: { name: "강철 판금", desc: "무거움", kind: "armor", price: 160, weight: 26, shop: true, def: 6, heavy: true, tier: 2 },
  // ── 이름 있는 갑옷 (사슬·숨은 장소 보상) ──
  grey_cloak: { name: "회색발의 털망토", desc: "가벼움 · 울프본 사냥꾼 베른의 망토. 늑대 냄새가 빠지지 않는다", kind: "armor", price: 70, weight: 5, def: 3, named: true },
  grave_mail: { name: "검은 흙 사슬옷", desc: "무거움 · 군나르가 여러 무덤에서 벗겨 기운 사슬옷. 고리마다 다른 집 솜씨다", kind: "armor", price: 110, weight: 20, def: 5, heavy: true, named: true },
  keeper_coat: { name: "등대지기 외투", desc: "가벼움 · 마지막 기름까지 불을 지킨 등대지기의 기름 먹인 외투", kind: "armor", price: 65, weight: 6, def: 3, named: true },
  bone_scale: { name: "뼈 미늘 조끼", desc: "가벼움 · 요툰립 동굴의 드라우거가 입고 있던 조끼. 뼛조각을 비늘처럼 엮었다", kind: "armor", price: 95, weight: 10, def: 4, named: true },

  // ── 잡동사니 (전투 드롭, 팔기만 한다) ──
  feather: { name: "까마귀 깃털", desc: "팔 물건 · 검고 윤이 나는 긴 깃", kind: "junk", price: 4, weight: 1 },
  brass_ring: { name: "싸구려 반지", desc: "팔 물건 · 놋쇠에 금칠한 반지. 칠이 벗겨진다", kind: "junk", price: 10, weight: 1 },
  spice: { name: "밀수 향신료", desc: "팔 물건 · 남쪽 배로 들어온 향신료. 세금 도장이 없다", kind: "junk", price: 20, weight: 2 },
  wolf_pelt: { name: "늑대 가죽", desc: "팔 물건 · 아직 짐승 냄새가 나는 회색 가죽", kind: "junk", price: 14, weight: 4 },
  bear_pelt: { name: "곰 가죽", desc: "팔 물건 · 무겁고 두꺼운 가죽. 겨울 한 철을 난다", kind: "junk", price: 30, weight: 8 },
  silver_cup: { name: "훔친 은잔", desc: "팔 물건 · 남의 집 문장이 긁혀 나간 은잔", kind: "junk", price: 24, weight: 2 },
  trinket: { name: "녹슨 장신구", desc: "팔 물건 · 무덤 흙이 낀 장신구", kind: "junk", price: 10, weight: 1 },
  miner_tools: { name: "광부의 공구", desc: "팔 물건 · 손때 묻은 곡괭이와 정", kind: "junk", price: 8, weight: 3 },
  grave_ring: { name: "옛 전사의 은 고리", desc: "팔 물건 · 돌널에 함께 묻은 은 고리", kind: "junk", price: 12, weight: 1 },
  bronze_band: { name: "옛 청동 팔찌", desc: "팔 물건 · 고분에서 나온 청동 팔찌. 푸른 녹이 슬었다", kind: "junk", price: 22, weight: 1 },
  giant_bone: { name: "거인 뼈 조각", desc: "팔 물건 · 누렇고 묵직한 뼛조각. 남쪽 약방이 사들인다", kind: "junk", price: 26, weight: 5 },
  white_pelt: { name: "흰 늑대 가죽", desc: "팔 물건 · 눈처럼 흰 가죽. 고원 사람들이 값을 쳐 준다", kind: "junk", price: 18, weight: 4 },
  troll_fat: { name: "트롤 기름", desc: "팔 물건 · 냄새는 고약해도 등잔 기름으로 그만이다", kind: "junk", price: 24, weight: 3 },
  frost_core: { name: "얼음 정수", desc: "팔 물건 · 쥐고 있으면 손바닥이 얼어붙는 푸른 덩이", kind: "junk", price: 28, weight: 1 },

  // ── 배달 물건 (F5 의뢰, 버리거나 팔면 의뢰 실패) ──
  sealed_letter: { name: "봉인된 편지", desc: "배달할 물건", kind: "quest", price: 2, weight: 1 },
  fish_barrel: { name: "소금 절인 생선 통", desc: "배달할 물건", kind: "quest", price: 4, weight: 6 },
  herb_bundle: { name: "약초 꾸러미", desc: "배달할 물건", kind: "quest", price: 3, weight: 2 },
  // 사슬에서 이르사의 책을 내가 가지면 (팔 수도 있다)
  irsa_book: { name: "이르사 집안의 책", desc: "닳은 표지, 여백에 아이 글씨", kind: "junk", price: 30, weight: 1, named: true },
  hild_axe: { name: "천에 싼 도끼", desc: "힐드가 맡긴 물건", kind: "quest", price: 15, weight: 5 },
} satisfies Record<string, ItemDef>;

export type ItemId = keyof typeof ITEMS;

export const ITEM_IDS = keysOf(ITEMS);

export function itemDef(id: ItemId): ItemDef {
  return ITEMS[id];
}

/** 적마다 떨어뜨리는 잡동사니와 확률 [임시값]. 사람 적(armed)은 가끔 장비도 떨어뜨린다 (core/items.ts) */
export const DROPS: Record<string, { item: ItemId; chance: number }[]> = {
  crows: [{ item: "feather", chance: 0.6 }],
  thug: [{ item: "brass_ring", chance: 0.4 }],
  smuggler: [{ item: "spice", chance: 0.5 }],
  wolf: [{ item: "wolf_pelt", chance: 0.6 }],
  bear: [{ item: "bear_pelt", chance: 0.7 }],
  bandit: [{ item: "silver_cup", chance: 0.4 }],
  robber: [{ item: "trinket", chance: 0.5 }],
  draugr: [{ item: "bronze_band", chance: 0.5 }],
  collector: [{ item: "giant_bone", chance: 0.6 }],
  snow_wolf: [{ item: "white_pelt", chance: 0.6 }],
  troll: [{ item: "troll_fat", chance: 0.6 }],
  wisp: [{ item: "frost_core", chance: 0.5 }],
  mother_bear: [{ item: "bear_pelt", chance: 1 }],
  old_troll: [{ item: "troll_fat", chance: 1 }],
};

/** 장비를 떨어뜨릴 수 있는 적 (무기를 든 사람·망자) */
export const ARMED = new Set(["smuggler_boss", "pirate_heir", "pirate_upstart", "thug", "smuggler", "bandit", "robber", "draugr", "collector", "pirate_chief", "barrow_warrior", "bonejoiner", "rusted_knight", "rope_toralf"]);
