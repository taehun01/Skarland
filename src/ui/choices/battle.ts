// 싸움 중 선택지: 장면 싸움(05 S1)의 맞서기·덮치기·넷째 줄, 턴제의 은신 고르기와 공격·룬·옛 글자·아이템 메뉴.

import { SCENE_TEXT, SNEAK_TEXT } from "../../content/combat";
import { WORD_TEXT } from "../../content/character";
import { AMBUSH_COST, FIGHT_ST_GAIN, FLEE_COST, POWER_COST, type BattleAction } from "../../core/combat/battle";
import { wovenOf } from "../../core/character/letters";
import type { Player } from "../../core/character/player";
import { sceneCtx, sceneOdds, trickOf } from "../../core/combat/scene-odds";
import { sneakChance } from "../../core/character/skills";
import type { GameState } from "../../core/state";
import { isNight } from "../../core/explore/time";
import { itemDef } from "../../data/items";
import { WEAVES } from "../../data/letters";
import { RUNES } from "../../data/runes";
import { itemLabel } from "../item-label";
import type { Handlers, UiState } from "../ui-state";
import type { ChoiceList } from "../widgets";

export function battleChoices(c: ChoiceList, s: GameState, p: Player, ui: UiState, h: Handlers): void {
  const { add, note } = c;
  const canCastAny = p.runes.some((id) => p.mp >= RUNES[id].cost);
  const runeReason = p.runes.length === 0 ? "새긴 룬 없음" : "마력 부족";
  const hasBattleItem = p.bag.some((id) => itemDef(id).kind === "use" && itemDef(id).battle);

  // 일반 싸움 장면 (05 S1). 룬·아이템 메뉴는 아래 턴제와 같이 쓴다
  if (s.battle?.scene && !ui.itemMenu && !ui.runeMenu) {
    const b = s.battle;
    const e = b.enemy;
    // 확률은 개발 모드에서만 보인다
    const ctx = sceneCtx(s);
    const odds = ui.devMode ? sceneOdds(b, p, isNight(s), ctx) : {};
    const tag = (a: BattleAction) => {
      const o = odds[a];
      if (!o) return "";
      const pct = (x: number) => Math.round(x * 100);
      return ` <span class="dim debug">[깔끔 ${pct(o.clean)} · 다침 ${pct(o.hurt)} · 밀림 ${pct(o.pushed)}]</span>`;
    };
    if (b.scene === 2) {
      add(SCENE_TEXT.pressLabel + tag("press"), () => h.play((g) => g.act("press")));
      add(SCENE_TEXT.fleeLabel(FLEE_COST) + tag("flee"), () => h.play((g) => g.act("flee")));
    } else if (b.opening) {
      note(SNEAK_TEXT.notice(e.name));
      add(SCENE_TEXT.sneakLabel + tag("sneak"), () => h.play((g) => g.act("sneak")));
      add(SCENE_TEXT.ambushLabel(AMBUSH_COST) + tag("ambush"), () => h.play((g) => g.act("ambush")), p.st < AMBUSH_COST, "기력 부족");
      add(SCENE_TEXT.fightLabel(FIGHT_ST_GAIN) + tag("fight"), () => h.play((g) => g.act("fight")));
    } else {
      note(SCENE_TEXT.faced(e.name));
      add(SCENE_TEXT.fightLabel(FIGHT_ST_GAIN) + tag("fight"), () => h.play((g) => g.act("fight")));
      add(SCENE_TEXT.fleeLabel(FLEE_COST) + tag("flee"), () => h.play((g) => g.act("flee")));
    }
    // 적마다 다른 넷째 줄 (05 S2)
    const trick = trickOf(b, p, ctx);
    if (trick) {
      const t = trick.trick;
      const pay = t.pay ? SCENE_TEXT.pay({ ...t.pay, item: t.pay.item && itemDef(t.pay.item).name }) : "";
      const payInfo = t.pay ?? {};
      const trickReason =
        payInfo.gold && p.gold < payInfo.gold
          ? "골드 부족"
          : payInfo.st && p.st < payInfo.st
            ? "기력 부족"
            : payInfo.mp && p.mp < payInfo.mp
              ? "마력 부족"
              : payInfo.item && !p.bag.includes(payInfo.item)
                ? "물건 부족"
                : undefined;
      add(`${t.label}${pay ? ` ${pay}` : ""}${tag("trick")}`, () => h.play((g) => g.act("trick")), !trick.usable, trickReason);
    }
    add(SCENE_TEXT.runeLabel, () => h.onRuneMenu(true), !canCastAny, runeReason);
    add(SCENE_TEXT.itemLabel, () => h.onItemMenu(true), !hasBattleItem, "쓸 아이템 없음");
    return;
  }

  // 우두머리가 아직 나를 못 봤다 (턴제). 확률은 개발 모드에서만 보인다
  if (s.battle?.opening) {
    const e = s.battle.enemy;
    const pctVal = Math.round(sneakChance(p, isNight(s)) * 100);
    const pct = ui.devMode ? ` <span class="dim debug">[${pctVal}%]</span>` : "";
    note(s.battle.chief ? SNEAK_TEXT.chiefNotice(e.name) : SNEAK_TEXT.notice(e.name));
    if (!s.battle.chief) add(SNEAK_TEXT.sneakLabel + pct, () => h.play((g) => g.act("sneak")));
    add(SNEAK_TEXT.ambushLabel(AMBUSH_COST) + pct, () => h.play((g) => g.act("ambush")), p.st < AMBUSH_COST, "기력 부족");
    add(SNEAK_TEXT.fightLabel(FIGHT_ST_GAIN), () => h.play((g) => g.act("fight")));
    return;
  }

  if (s.battle) {
    if (ui.itemMenu) {
      p.bag.forEach((id, i) => {
        const d = itemDef(id);
        if (d.kind === "use" && d.battle) add(itemLabel(id, p), () => h.play((g) => g.act("item", i)));
      });
      add("돌아가기", () => h.onItemMenu(false));
      return;
    }
    if (ui.runeMenu) {
      p.runes.forEach((id, i) => {
        const r = RUNES[id];
        add(`${r.name} <span class="dim">${r.desc}</span> <span class="mp">마력 ${r.cost}</span>`, () => h.play((g) => g.act("spell", i)), p.mp < r.cost, "마력 부족");
      });
      add("돌아가기", () => h.onRuneMenu(false));
      return;
    }
    if (ui.wordMenu) {
      wovenOf(s.flags).forEach((id, i) => {
        const w = WEAVES[id];
        add(`${w.name} <span class="dim">${w.desc}</span>`, () => h.play((g) => g.act("word", i)), s.battle!.word === true, "이미 사용함");
      });
      add(WORD_TEXT.back, () => h.onWordMenu(false));
      return;
    }
    add("공격", () => h.play((g) => g.act("attack")));
    add(`강타 <span class="st">기력 -${POWER_COST}</span>`, () => h.play((g) => g.act("power")), p.st < POWER_COST, "기력 부족");
    add("방어", () => h.play((g) => g.act("guard")));
    add("룬", () => h.onRuneMenu(true), !canCastAny, runeReason);
    if (wovenOf(s.flags).length && !s.opening)
      add(
        `${WORD_TEXT.button} <span class="dim">${s.battle.word ? WORD_TEXT.usedTag : WORD_TEXT.once}</span>`,
        () => h.onWordMenu(true),
        s.battle.word === true,
        "이미 사용함"
      );
    add("아이템", () => h.onItemMenu(true), !hasBattleItem, "쓸 아이템 없음");
    add(`도망 <span class="st">기력 -${FLEE_COST}</span>`, () => h.play((g) => g.act("flee")), p.st < FLEE_COST, "기력 부족");
    return;
  }
}
