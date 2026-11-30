// 마을 선택지: 형제단 회관 안, 게시판, 지도(떠날 곳·곁길), 마을 기본 메뉴 묶음(시설 / 이야기·사람·동료 / 출발).

import { BROTHER_TEXT, PLACE_TEXT, QUEST_TEXT, RUNE_TEXT, TOWN_TEXT, TRAVEL_TEXT } from "../content/text";
import { canUse, hallEvents, RANK_ARMORY, RANK_FREE_REST } from "../core/brotherhood";
import { needsRest, townAction } from "../core/companion";
import { meets } from "../core/flags";
import { innPrice } from "../core/play-town";
import type { Player } from "../core/player";
import { MAX_QUESTS, questTitle } from "../core/quests";
import type { GameState } from "../core/state";
import { hasTalk } from "../core/talk";
import { neighbors } from "../core/travel";
import { townEvents } from "../data/events/registry";
import { IRSA_TEXT } from "../data/irsa/lines";
import { itemDef } from "../data/items";
import { SAGA_ENTRIES } from "../data/main";
import { knownPlaces, placeDone } from "../data/places";
import { REGIONS } from "../data/regions";
import type { Handlers, UiState } from "./ui-state";
import type { ChoiceList } from "./widgets";

export function hallChoices(c: ChoiceList, s: GameState, p: Player, h: Handlers): void {
  const { add } = c;
  for (const ev of hallEvents(s)) add(`<span class="quest">${ev.hints[0]}</span>`, () => h.play((g) => g.visit(ev.id)), false, "quest");
  if (canUse(s, RANK_FREE_REST))
    add(BROTHER_TEXT.rest, () => h.play((g) => g.hallRest()), p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s), "inn");
  if (canUse(s, RANK_ARMORY)) add(BROTHER_TEXT.armory, () => h.play((g) => g.hallArmory()), false, "shop");
  add(BROTHER_TEXT.leave, () => h.play((g) => g.leaveHall()), false, "back");
}

export function townChoices(c: ChoiceList, s: GameState, p: Player, ui: UiState, h: Handlers, heavy: boolean): void {
  const { add, note } = c;
  // 마을: 게시판 / 지도 / 기본 메뉴
  if (ui.boardMenu) {
    note(QUEST_TEXT.boardTitle);
    if (s.board.length === 0) note(QUEST_TEXT.boardEmpty);
    if (s.quests.length >= MAX_QUESTS) note(QUEST_TEXT.full(MAX_QUESTS));
    s.board.forEach((q, i) => {
      const reward = QUEST_TEXT.reward(q.reward.gold, q.reward.item ? itemDef(q.reward.item).name : null);
      add(
        `${q.unique ? `<span class="quest">★</span> ` : ""}${questTitle(q, s.flags)} ${reward}`,
        () => h.keep((g) => g.takeQuest(i)),
        s.quests.length >= MAX_QUESTS,
        q.unique ? "quest" : "board"
      );
    });
    add(QUEST_TEXT.boardBack, () => h.onBoardMenu(false), false, "back");
    return;
  }
  if (ui.mapMenu) {
    note(TOWN_TEXT.mapTitle);
    for (const n of neighbors(s.at)) add(TRAVEL_TEXT.go(REGIONS[n.to].name, n.steps), () => h.onDepart(n.to), heavy, "road");
    const known = knownPlaces(s.at, s.flags);
    if (known.length) {
      note(PLACE_TEXT.knownTitle);
      for (const pl of known) add((placeDone(pl, s.flags) ? PLACE_TEXT.goEmpty : PLACE_TEXT.go)(pl.name), () => h.onSidetrip(pl.id), heavy, "compass");
    }
    add(TOWN_TEXT.mapBack, () => h.onMapMenu(false), false, "back");
    return;
  }

  // 마을 선택지 그룹핑 (시설 / 이야기·사람·동료 / 출발)
  const town = REGIONS[s.at];
  const inn = innPrice(p.level);

  const facilities = c.group("시설");
  facilities.add(
    TOWN_TEXT.inn(town.inn, inn),
    () => h.play((g) => g.inn()),
    p.gold < inn || (p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s)),
    "inn"
  );
  facilities.add(TOWN_TEXT.shop, () => h.play((g) => g.openShop()), false, "shop");
  facilities.add(RUNE_TEXT.shop, () => h.play((g) => g.openRunes()), false, "rune");
  facilities.add(QUEST_TEXT.boardButton, () => h.onBoardMenu(true), false, "board");
  if (s.at === "bones") facilities.add(BROTHER_TEXT.hallButton, () => h.play((g) => g.openHall()), false, "hall");

  const sagaEntries = SAGA_ENTRIES.filter((e) => e.town === s.at && meets(e, s.flags));
  const visits = townEvents(s.at, s.flags);
  const act = townAction(s);
  const canTalk = hasTalk(s.at);
  if (canTalk || sagaEntries.length || visits.length || act) {
    const people = c.group("이야기 · 사람 · 동료");
    if (canTalk) people.add(TOWN_TEXT.talk, () => h.play((g) => g.talk()), false, "talk");
    for (const e of sagaEntries) people.add(`<span class="quest">${e.label}</span>`, () => h.play((g) => g.beginSaga(e.id)), false, "quest");
    for (const ev of visits) people.add(`<span class="quest">${ev.hints[0]}</span>`, () => h.play((g) => g.visit(ev.id)), false, "quest");
    if (act)
      people.add(
        `<span class="ally">${{ send: IRSA_TEXT.sendLabel, bring: IRSA_TEXT.bringLabel, seek: IRSA_TEXT.seekLabel }[act]}</span>`,
        () => h.play((g) => g.companion()),
        false,
        "ally"
      );
  }

  const depart = c.group("출발");
  depart.add(TOWN_TEXT.map, () => h.onMapMenu(true), false, "map");
}
