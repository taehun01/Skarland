// 아래 선택지 칸: 지금 화면에 맞는 선택지를 고른다. 화면이 겹치면 위에 적은 것이 먼저다.

import { BAG_TEXT, CAMP_TEXT, RESUME_TEXT, SKILL_TEXT, TRAVEL_TEXT } from "../content/text";
import { canChoose, shownOptions } from "../core/events";
import { meets } from "../core/flags";
import { overloaded, type Player } from "../core/player";
import { LEVEL_GAIN, pendingLevels } from "../core/skills";
import type { GameState } from "../core/state";
import { eventById } from "../data/events/registry";
import { itemDef } from "../data/items";
import { sagaScene } from "../data/main";
import { openingScene } from "../data/opening";
import { RACES } from "../data/races";
import { REGIONS } from "../data/regions";
import { battleChoices } from "./choices-battle";
import { dungeonChoices } from "./choices-dungeon";
import { shopChoices, runeShopChoices } from "./choices-shop";
import { hallChoices, townChoices } from "./choices-town";
import type { IconId } from "./icons";
import type { Handlers, UiState } from "./ui-state";
import { choiceList } from "./widgets";

export function renderChoices(box: HTMLElement, s: GameState, p: Player, ui: UiState, h: Handlers): void {
  const c = choiceList(box, h);
  const { add, note } = c;
  // 오프닝 (F7)
  if (s.opening && !s.dead) {
    const sc = openingScene(s.opening.scene);
    if (sc.tip && (!s.battle || s.battle.opening || !sc.battle?.sneak)) note(sc.tip);
    if (!s.battle) {
      sc.options.forEach((o, i) => {
        const desc = o.race ? ` <span class="dim">${RACES[o.race].desc}</span>` : "";
        const ic: IconId = o.race ? "ally" : o.castHeal ? "heal" : o.lootKit ? "weapon" : "road";
        add(o.label + desc, () => h.play((g) => g.openingChoose(i)), false, ic);
      });
      return;
    }
  }

  if (s.dead) {
    note(RESUME_TEXT.deathAsk);
    if (ui.hasSave) add(RESUME_TEXT.continue, h.onContinue, false, "camp");
    add(RESUME_TEXT.newGame, h.onStartPrologue, false, "skull");
    return;
  }

  // 레벨업
  if (pendingLevels(p) > 0 && !s.battle && !s.event) {
    note(`${SKILL_TEXT.levelTitle(p.level + 1)} ${SKILL_TEXT.levelAsk}`);
    add(SKILL_TEXT.hp(LEVEL_GAIN.hp), () => h.keep((g) => g.levelUp("hp")), false, "heart");
    add(SKILL_TEXT.st(LEVEL_GAIN.st, LEVEL_GAIN.carry), () => h.keep((g) => g.levelUp("st")), false, "stamina");
    add(SKILL_TEXT.mp(LEVEL_GAIN.mp), () => h.keep((g) => g.levelUp("mp")), false, "magicka");
    return;
  }

  // 메인 이야기 고정 장면 (03 G8)
  if (s.saga) {
    const sc = sagaScene(s.saga.scene);
    sc.options.forEach((o, i) => {
      if (meets(o.when, s.flags)) add(o.label, () => h.play((g) => g.sagaChoose(i)), false, "quest");
    });
    return;
  }

  if (s.battle) return battleChoices(c, s, p, ui, h);
  if (s.shop) return shopChoices(c, s, p, ui, h);

  if (s.camp) {
    add(CAMP_TEXT.campfireLabel, () => h.play((g) => g.rest()), false, "camp");
    return;
  }

  if (s.runeShop) return runeShopChoices(c, p, h);

  // 형제단 회관 (03 G6)
  if (s.hall && !s.event) return hallChoices(c, s, p, h);

  if (s.event) {
    const ev = eventById(s.event.id);
    shownOptions(ev, s.flags).forEach((i) => {
      const opt = ev.options[i];
      const r = opt.require;
      const tag = r?.gold ? ` <span class="gold">${r.gold}골드</span>` : r?.item ? ` <span class="dim">(${itemDef(r.item).name} 필요)</span>` : "";
      const ic: IconId = r?.gold ? "gold" : r?.item ? "parcel" : "talk";
      add(opt.label + tag, () => h.play((g) => g.answer(i)), !canChoose(opt, p), ic);
    });
    return;
  }

  // 과적 안내
  const heavy = overloaded(p);
  if (heavy) note(BAG_TEXT.overloaded);

  // 던전 갈림길: 스포일러 방지를 위해 중립 통로 아이콘으로 통일
  if (s.dungeon) return dungeonChoices(c, s.dungeon, s.flags, heavy, h);

  // 길 위: 미지의 단서는 중립 발자국 아이콘으로 통일, 이미 알고 가는 고정 장소 샛길만 나침반 표시
  if (s.travel) {
    s.choices.forEach((c, i) => add(c.hint, () => h.play((g) => g.choose(i)), heavy, c.placeId ? "compass" : "trail"));
    add(TRAVEL_TEXT.turnBack(REGIONS[s.travel.from].town), () => h.play((g) => g.turnBack()), heavy, "back");
    return;
  }

  townChoices(c, s, p, ui, h, heavy);
}
