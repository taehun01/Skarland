// 상점·룬새김이 안의 행동: 사기, 팔기, 룬 새기기, 나가기. 값 계산은 core/items.ts·core/skills.ts.

import { RUNE_TEXT, SHOP_TEXT } from "../../content/character";
import { TOWN_TEXT } from "../../content/explore";
import { itemDef } from "../../data/items";
import { RUNE_IDS, RUNES, type RuneId } from "../../data/runes";
import { nextStep } from "../flow";
import { buyPrice, sellPrice, shopPrice } from "../character/items";
import { emitBroken, practice, type Run } from "../run";
import { clearStory, pushLine } from "../timeline";
import { sellRate, speechPractice } from "../character/skills";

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
      pushLine(run, SHOP_TEXT.bought(itemDef(id).name));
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
      pushLine(run, SHOP_TEXT.sold(itemDef(id).name, gold));
      emitBroken(run);
      practice(run, "speech", speechPractice(gold));
    },

    leaveShop() {
      if (state.dead || !state.shop) return;
      const town = state.shop.town;
      state.shop = null;
      clearStory(run);
      pushLine(run, town ? TOWN_TEXT.shopLeave : SHOP_TEXT.leave);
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
      pushLine(run, RUNE_TEXT.learned(r.name));
      practice(run, "speech", speechPractice(price));
    },

    leaveRunes() {
      if (state.dead || !state.runeShop) return;
      state.runeShop = false;
      clearStory(run);
      pushLine(run, RUNE_TEXT.leave);
    },
  };
}
