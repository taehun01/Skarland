// 상점·룬새김이 안의 행동: 사기, 팔기, 룬 새기기, 나가기. 값 계산은 core/character/items.ts·core/character/skills.ts.

import { SHOP_TEXT } from "../../content/character";
import { runeLearnedAt, runeLeaveAt, shopBoughtAt, shopLeaveAt, shopSoldAt } from "../../content/explore";
import { BROTHER_TEXT } from "../../content/world";
import { itemDef } from "../../data/items";
import { RUNE_IDS, RUNES } from "../../data/runes";
import type { RuneId } from "../../shared/ids";
import { buyPrice, sellPrice, shopPrice } from "../character/items";
import { sellRate, speechPractice } from "../character/skills";
import type { Run } from "../context";
import { nextStep } from "../flow";
import { emitBroken, practice } from "../run";
import { clearStory, pushLine } from "../timeline";

export interface TradeActions {
  /** 상점 진열 index 번을 산다. 무게를 넘어도 살 수 있다 (넘으면 걷지 못한다). */
  buy(index: number): void;
  /** 상점에서 짐 index 번을 판다. */
  sell(index: number): void;
  /** 상점을 떠난다. 길 위 떠돌이 상인이면 다음 걸음으로. */
  leaveShop(): void;
  /** 룬새김이에게 룬을 새긴다. */
  learnRune(id: RuneId): void;
  /** 룬새김이 집을 나선다. */
  leaveRunes(): void;
}

export function tradeActions(run: Run): TradeActions {
  const { state, p } = run;
  return {
    buy(index) {
      if (state.dead || !state.shop) return;
      const id = state.shop.stock[index];
      if (!id) return;
      const price = shopPrice(p, id, state.shop.discount);
      if (p.gold < price) {
        clearStory(run);
        pushLine(run, SHOP_TEXT.poor);
        return;
      }
      p.gold -= price;
      p.bag.push(id);
      state.shop.stock.splice(index, 1);
      clearStory(run);
      const name = itemDef(id).name;
      pushLine(run, state.hall ? BROTHER_TEXT.armoryBought(name) : state.shop.town ? shopBoughtAt(state.at, name) : SHOP_TEXT.bought(name));
      practice(run, "speech", speechPractice(price));
    },

    sell(index) {
      if (state.dead || !state.shop) return;
      const id = p.bag[index];
      if (!id) return;
      const gold = sellPrice(id, sellRate(p));
      p.bag.splice(index, 1);
      p.gold += gold;
      clearStory(run);
      const name = itemDef(id).name;
      pushLine(run, state.hall ? BROTHER_TEXT.armorySold(name, gold) : state.shop.town ? shopSoldAt(state.at, name, gold) : SHOP_TEXT.sold(name, gold));
      emitBroken(run);
      practice(run, "speech", speechPractice(gold));
    },

    leaveShop() {
      if (state.dead || !state.shop) return;
      const town = state.shop.town;
      state.shop = null;
      clearStory(run);
      pushLine(run, state.hall ? BROTHER_TEXT.armoryLeave : town ? shopLeaveAt(state.at) : SHOP_TEXT.leave);
      if (!town) nextStep(run);
    },

    learnRune(id) {
      if (state.dead || !state.runeShop || p.runes.includes(id) || !RUNE_IDS.includes(id)) return;
      const r = RUNES[id];
      const price = buyPrice(p, r.price);
      if (p.gold < price) {
        clearStory(run);
        pushLine(run, SHOP_TEXT.poor);
        return;
      }
      p.gold -= price;
      p.runes.push(id);
      clearStory(run);
      pushLine(run, runeLearnedAt(state.at, r.name));
      practice(run, "speech", speechPractice(price));
    },

    leaveRunes() {
      if (state.dead || !state.runeShop) return;
      state.runeShop = false;
      clearStory(run);
      pushLine(run, runeLeaveAt(state.at));
    },
  };
}
