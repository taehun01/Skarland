// 상점(사기·팔기 목록)과 룬새김이 선택지.

import { RUNE_TEXT, SHOP_TEXT } from "../content/text";
import { buyPrice, sellPrice, shopPrice } from "../core/items";
import type { Player } from "../core/player";
import { sellRate } from "../core/skills";
import type { GameState } from "../core/state";
import { itemDef } from "../data/items";
import { RUNE_IDS, RUNES } from "../data/runes";
import { itemIcon, runeIcon } from "./icons";
import { itemLabel } from "./item-label";
import type { Handlers, UiState } from "./ui-state";
import type { ChoiceList } from "./widgets";

export function shopChoices(c: ChoiceList, s: GameState, p: Player, ui: UiState, h: Handlers): void {
  const { add, note } = c;
  const shop = s.shop!;
  if (ui.sellMenu) {
    if (p.bag.length === 0) note(SHOP_TEXT.nothingToSell);
    p.bag.forEach((id, i) => {
      const d = itemDef(id);
      add(`${itemLabel(id, p, false)} <span class="gold">+${sellPrice(id, sellRate(p))}골드</span>`, () => h.keep((g) => g.sell(i)), false, itemIcon(id, d));
    });
    add(SHOP_TEXT.sellBack, () => h.onSellMenu(false), false, "back");
    return;
  }
  shop.stock.forEach((id, i) => {
    const d = itemDef(id);
    const price = shopPrice(p, id, shop.discount);
    add(`${itemLabel(id, p, true)} <span class="gold">${price}골드</span>`, () => h.keep((g) => g.buy(i)), p.gold < price, itemIcon(id, d));
  });
  add(SHOP_TEXT.sellMenu, () => h.onSellMenu(true), false, "gold");
  add("떠난다", h.onLeaveShop, false, "back");
}

export function runeShopChoices(c: ChoiceList, p: Player, h: Handlers): void {
  const { add, note } = c;
  const left = RUNE_IDS.filter((id) => !p.runes.includes(id));
  if (left.length === 0) note(RUNE_TEXT.allLearned);
  for (const id of left) {
    const r = RUNES[id];
    const price = buyPrice(p, r.price);
    add(`${RUNE_TEXT.learn(r.name, price)} <span class="dim">${r.desc} · 마력 ${r.cost}</span>`, () => h.keep((g) => g.learnRune(id)), p.gold < price, runeIcon(id));
  }
  add(RUNE_TEXT.back, () => h.play((g) => g.leaveRunes()), false, "back");
}
