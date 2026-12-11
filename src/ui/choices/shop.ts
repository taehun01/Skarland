// 상점(사기·팔기 목록)과 룬새김이 선택지.

import { RUNE_TEXT, SHOP_TEXT } from "../../content/character";
import { buyPrice, sellPrice, shopPrice } from "../../core/character/items";
import { loadOf, overloaded } from "../../core/character/player";
import { sellRate } from "../../core/character/skills";
import { RUNE_IDS, RUNES } from "../../data/runes";
import type { GameState, Player } from "../../shared/state";
import { itemLabel } from "../item-label";
import type { Handlers, UiState } from "../ui-state";
import type { ChoiceList } from "../widgets";

export function shopChoices(c: ChoiceList, s: GameState, p: Player, ui: UiState, h: Handlers): void {
  const { add, note } = c;
  const shop = s.shop!;
  const heavyTag = overloaded(p) ? " (! 과적)" : "";
  note(`보유 골드 <span class="gold">${p.gold}골드</span> · 무게 ${loadOf(p)}/${p.carry}${heavyTag}`);
  if (ui.subMenu === "sell") {
    if (p.bag.length === 0) note(SHOP_TEXT.nothingToSell);
    p.bag.forEach((id, i) => {
      add(`${itemLabel(id, p, false)} <span class="gold">+${sellPrice(id, sellRate(p))}골드</span>`, () => h.keep((g) => g.sell(i)));
    });
    add(SHOP_TEXT.sellBack, () => h.nav.subMenu(null));
    return;
  }
  shop.stock.forEach((id, i) => {
    const price = shopPrice(p, id, shop.discount);
    add(`${itemLabel(id, p, true)} <span class="gold">${price}골드</span>`, () => h.keep((g) => g.buy(i)), p.gold < price, "골드 부족");
  });
  add(SHOP_TEXT.sellMenu, () => h.nav.subMenu("sell"));
  add("나간다", h.nav.leaveShop);
}

export function runeShopChoices(c: ChoiceList, p: Player, h: Handlers): void {
  const { add, note } = c;
  note(`보유 골드 <span class="gold">${p.gold}골드</span>`);
  const left = RUNE_IDS.filter((id) => !p.runes.includes(id));
  if (left.length === 0) note(RUNE_TEXT.allLearned);
  for (const id of left) {
    const r = RUNES[id];
    const price = buyPrice(p, r.price);
    add(`${RUNE_TEXT.learn(r.name, price)} <span class="dim">${r.desc} · 마력 ${r.cost}</span>`, () => h.keep((g) => g.learnRune(id)), p.gold < price, "골드 부족");
  }
  add(RUNE_TEXT.back, () => h.play((g) => g.leaveRunes()));
}
