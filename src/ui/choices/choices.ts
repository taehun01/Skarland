// 아래 선택지 칸: 지금 화면에 맞는 선택지를 고른다. 화면이 겹치면 위에 적은 것이 먼저다.

import { BAG_TEXT, SKILL_NAMES, SKILL_TEXT } from "../../content/character";
import { CAMP_TEXT, TOWN_TEXT, TRAVEL_TEXT } from "../../content/explore";
import { RESUME_TEXT } from "../../content/world";
import { overloaded } from "../../core/character/player";
import { LEVEL_GAIN, pendingLevels, skillCheckChance } from "../../core/character/skills";
import { filledSaveEntries } from "../../core/infra/save";
import { canChoose, shownOptions } from "../../core/world/events";
import { eventById } from "../../data/events/registry";
import { itemDef } from "../../data/items";
import { sagaScene } from "../../data/main";
import { openingScene } from "../../data/opening";
import { RACES } from "../../data/races";
import { REGIONS } from "../../data/regions";
import { meets } from "../../shared/flags";
import type { GameState, Player } from "../../shared/state";
import { battleChoices } from "./battle";
import { dungeonChoices } from "./dungeon";
import { shopChoices, runeShopChoices } from "./shop";
import { hallChoices, townChoices } from "./town";
import { formatSaveSlot } from "../title";
import type { Handlers, UiState } from "../ui-state";
import { choiceList } from "../widgets";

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
        add(o.label + desc, () => h.play((g) => g.openingChoose(i)));
      });
      return;
    }
  }

  if (s.dead) {
    note(RESUME_TEXT.deathAsk);
    for (const entry of filledSaveEntries(ui.saves)) {
      add(formatSaveSlot(entry.id, entry.file), () => h.title.load(entry.id));
    }
    add(RESUME_TEXT.newGame, h.title.startPrologue);
    return;
  }

  // 레벨업
  if (pendingLevels(p) > 0 && !s.battle && !s.event) {
    note(`${SKILL_TEXT.levelTitle(p.level + 1)} ${SKILL_TEXT.levelAsk}`);
    add(SKILL_TEXT.hp(LEVEL_GAIN.hp), () => h.keep((g) => g.levelUp("hp")));
    add(SKILL_TEXT.st(LEVEL_GAIN.st, LEVEL_GAIN.carry), () => h.keep((g) => g.levelUp("st")));
    add(SKILL_TEXT.mp(LEVEL_GAIN.mp), () => h.keep((g) => g.levelUp("mp")));
    return;
  }

  // 메인 이야기 고정 장면 (03 G8)
  if (s.saga) {
    const sc = sagaScene(s.saga.scene);
    sc.options.forEach((o, i) => {
      if (meets(o.when, s.flags)) add(o.label, () => h.play((g) => g.sagaChoose(i)));
    });
    return;
  }

  if (s.battle) return battleChoices(c, s, p, ui, h);
  if (s.shop) return shopChoices(c, s, p, ui, h);

  if (s.camp) {
    add(CAMP_TEXT.campfireLabel, () => h.play((g) => g.rest()));
    return;
  }

  if (s.runeShop) return runeShopChoices(c, p, h);

  // 브라더후드 회관 (03 G6)
  if (s.hall && !s.event) return hallChoices(c, s, p, h);

  if (s.event) {
    const ev = eventById(s.event.id);
    shownOptions(ev, s.flags).forEach((i) => {
      const opt = ev.options[i];
      const r = opt.require;
      const tag = r?.gold ? ` <span class="gold">${r.gold}골드</span>` : r?.item ? ` <span class="dim">(${itemDef(r.item).name} 필요)</span>` : "";
      const chk =
        ui.devMode && opt.check
          ? ` <span class="dim debug">[${SKILL_NAMES[opt.check.skill]} ${Math.round(skillCheckChance(p, opt.check.skill, opt.check.base, opt.check.perSkill) * 100)}%]</span>`
          : "";
      const blocked = !canChoose(opt, p);
      const reason =
        r?.gold !== undefined && p.gold < r.gold
          ? "골드 부족"
          : r?.item !== undefined && !p.bag.includes(r.item)
            ? "물건 부족"
            : undefined;
      add(opt.label + tag + chk, () => h.play((g) => g.answer(i)), blocked, reason);
    });
    return;
  }

  // 과적 안내
  const heavy = overloaded(p);
  if (heavy) note(`! ${BAG_TEXT.overloaded}`);

  // 던전 갈림길
  if (s.dungeon) return dungeonChoices(c, s.dungeon, s.flags, heavy, h);

  // 길 위: 지도 보기를 열면 방향 전환 선택지, 평소에는 앞길 단서만 표시
  if (s.travel) {
    if (ui.artView === "map") {
      add(TOWN_TEXT.mapBack, () => h.nav.artView("scene"));
      const btn = add(TRAVEL_TEXT.turnBack(REGIONS[s.travel.from].town), () => h.nav.turnBack(), heavy, "과적");
      btn.dataset.mapTarget = `turnback:${s.travel.from}`;
      return;
    }
    s.choices.forEach((ch, i) => add(ch.hint, () => h.play((g) => g.choose(i)), heavy, "과적"));
    return;
  }

  townChoices(box, c, s, p, ui, h, heavy);
}
