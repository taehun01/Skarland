// 아이템·상점·룬·기술·레벨·짐·옛 글자 공통 글.

import type { SkillId } from "../core/character/skills";
import { josa } from "./format";

export const ITEM_TEXT = {
  potion: (heal: number) =>
    heal > 0
      ? `약초 물약을 마셨다. 쓰고 텁텁하다. <span class="dim">[체력 +${heal}]</span>`
      : "약초 물약을 마셨다. 쓰고 텁텁하지만 더 나을 상처가 없다.",
  bomb: (name: string, dmg: number) => `기름 단지에 불을 붙여 ${josa(name, "을/를")} 향해 던졌다. <span class="dim">[적 체력 -${dmg}]</span>`,
  smoke: "연기 주머니를 터뜨리고, 연기 속으로 몸을 숨겨 빠져나왔다.",
  whetstone: (atk: number) => `숫돌에 날을 세웠다. <span class="dim">[공격 +${atk}]</span>`,
  heart: (n: number) => `하트스톤을 가슴에 대자 돌이 녹아 살 속으로 스며든다. <span class="dim">[최대 체력 +${n}]</span>`,
  charm: (hp: number) => `뼈 부적이 가루가 되어 흩어지고, 무너지던 몸이 버텨 냈다. <span class="dim">[체력 ${hp}]</span>`,
};

export const SHOP_TEXT = {
  enter: "떠돌이 상인이 길가에 짐을 푼다.",
  bought: (name: string) => `${josa(name, "을/를")} 샀다.`,
  sold: (name: string, gold: number) => `${josa(name, "을/를")} 팔았다. <span class="dim">[골드 +${gold}]</span>`,
  poor: "골드가 모자란다.",
  leave: "상인과 헤어졌다.",
  sellMenu: "판다",
  sellBack: "사는 쪽으로 돌아간다",
  nothingToSell: "팔 물건이 없다.",
};

export const RUNE_TEXT = {
  heal: (hp: number) =>
    hp > 0
      ? `손등의 치유 룬이 따뜻하게 빛난다. 상처가 아문다. <span class="dim">[체력 +${hp}]</span>`
      : "손등의 치유 룬이 따뜻하게 빛나다 가라앉는다. 더 아물 상처가 없다.",
  fire: (name: string, dmg: number) => `불꽃 룬에서 불길이 뿜어져 ${josa(name, "을/를")} 덮친다. <span class="dim">[적 체력 -${dmg}]</span>`,
  frost: (name: string, dmg: number) => `서리 룬이 하얗게 번쩍인다. ${josa(name, "이/가")} 얼음에 갇힌다. <span class="dim">[적 체력 -${dmg}]</span>`,
  noMagicka: "룬이 희미하게 깜빡이다 꺼진다. 마력이 모자란다.",
  fieldOnly: "이 룬은 싸울 때만 쓴다.",
  shop: "룬새김이에게 간다",
  shopEnter: "늙은 룬새김이가 바늘과 먹을 늘어놓는다. \"어디에 새길 텐가.\"",
  learn: (name: string, price: number) => `${josa(name, "을/를")} 새긴다 <span class="gold">${price}골드</span>`,
  learned: (name: string) => `바늘이 살갗을 파고든다. 먹물이 피와 섞여 번진다. 한참 뒤, 팔뚝에 ${josa(name, "이/가")} 자리 잡았다.`,
  allLearned: "새길 룬이 더 없다.",
  leave: "룬새김이 집을 나섰다. 등 뒤에서 늙은이가 바늘을 헝겊에 닦는 소리가 난다.",
  back: "나간다",
};

export const SKILL_NAMES: Record<SkillId, string> = {
  weapon: "무기술",
  block: "방어",
  destruction: "파괴",
  restoration: "회복",
  sneak: "기민함",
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

export const BAG_TEXT = {
  equipped: (name: string) => `${josa(name, "을/를")} 장착했다.`,
  unequipped: (name: string) => `${josa(name, "을/를")} 벗어 짐에 넣었다.`,
  dropped: (name: string) => `${josa(name, "을/를")} 길가에 버렸다.`,
  overloaded: "짐이 너무 무겁다. 이대로는 한 걸음도 못 뗀다. 무언가 버리거나 팔아야 한다.",
  loot: (names: string[]) => `챙긴 것: ${names.join(", ")}`,
};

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
    `불과 멈춤을 엮는다. 불붙은 빗장이 ${name}의 팔다리를 휘감는다. <span class="dim">[적 체력 -${burn}]</span>`,
  bound: (name: string, burn: number) => `${josa(name, "이/가")} 불타는 족쇄에 묶여 몸부림친다. <span class="dim">[적 체력 -${burn}]</span>`,
  boil: (name: string, dmg: number) => `불과 피를 엮는다. ${name}의 핏줄이 안에서부터 끓어오른다. <span class="dim">[적 체력 -${dmg}]</span>`,
  share: (name: string, dmg: number, heal: number) =>
    heal > 0
      ? `피와 숨을 엮는다. ${name}의 숨이 끊기듯 짧아지고, 그만큼이 가슴으로 스며든다. <span class="dim">[적 체력 -${dmg} · 체력 +${heal}]</span>`
      : `피와 숨을 엮는다. ${name}의 숨이 끊기듯 짧아진다. <span class="dim">[적 체력 -${dmg}]</span>`,
  still: (n: number) => `멈춤과 숨을 엮는다. 숨을 멈추자 둘레가 느려진다. 적의 공격이 ${n}번 비껴갈 것이다. 기력이 다 찼다.`,
  slipped: (name: string) => `${name}의 공격이 멎은 숨 앞에서 비껴간다.`,
};
