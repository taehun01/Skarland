// 마을 선택지: 브라더후드 회관 안, 게시판, 지도(떠날 곳·곁길), 마을 가로 카테고리 탭(출발 / 마을 / 이야기).

import { BROTHER_TEXT, QUEST_TEXT } from "../../content/world";
import { PLACE_TEXT, TOWN_TEXT, TRAVEL_TEXT } from "../../content/explore";
import { RUNE_TEXT } from "../../content/character";
import { canUse, hallEvents, RANK_ARMORY, RANK_FREE_REST } from "../../core/world/brotherhood";
import { needsRest, townAction } from "../../core/world/companion-ops";
import { meets } from "../../core/world/flags";
import { innPrice } from "../../core/actions/town";
import type { Player } from "../../core/character/player";
import { MAX_QUESTS, questTitle } from "../../core/world/quests";
import type { GameState } from "../../core/state";
import { hasTalk } from "../../core/world/talk";
import { neighbors } from "../../core/explore/travel";
import { townEvents } from "../../data/events/registry";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { itemDef } from "../../data/items";
import { SAGA_ENTRIES } from "../../data/main";
import { knownPlaces, placeDone } from "../../data/places";
import { REGIONS } from "../../data/regions";
import type { Handlers, UiState } from "../ui-state";
import type { ChoiceList } from "../widgets";

export function hallChoices(c: ChoiceList, s: GameState, p: Player, h: Handlers): void {
  const { add } = c;
  for (const ev of hallEvents(s)) add(`<span class="quest">${ev.hints[0]}</span>`, () => h.play((g) => g.visit(ev.id)));
  if (canUse(s, RANK_FREE_REST)) {
    const full = p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s);
    add(BROTHER_TEXT.rest, () => h.play((g) => g.hallRest()), full, "이미 다 참");
  }
  if (canUse(s, RANK_ARMORY)) add(BROTHER_TEXT.armory, () => h.play((g) => g.hallArmory()));
  add(BROTHER_TEXT.leave, () => h.play((g) => g.leaveHall()));
}

interface TownTabEntry {
  label: string;
  render: (list: ChoiceList) => void;
}

export function townChoices(box: HTMLElement, c: ChoiceList, s: GameState, p: Player, ui: UiState, h: Handlers, heavy: boolean): void {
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
        "의뢰 가득 참"
      );
    });
    add(QUEST_TEXT.boardBack, () => h.onBoardMenu(false));
    return;
  }
  if (ui.mapMenu) {
    note(TOWN_TEXT.mapTitle);
    for (const n of neighbors(s.at)) {
      const btn = add(TRAVEL_TEXT.go(REGIONS[n.to].name), () => h.onDepart(n.to), heavy, "과적");
      btn.dataset.mapTarget = `depart:${n.to}`;
    }
    const known = knownPlaces(s.at, s.flags);
    if (known.length) {
      note(PLACE_TEXT.knownTitle);
      for (const pl of known) {
        const btn = add((placeDone(pl, s.flags) ? PLACE_TEXT.goEmpty : PLACE_TEXT.go)(pl.name), () => h.onSidetrip(pl.id), heavy, "과적");
        btn.dataset.mapTarget = `spot:${pl.id}`;
      }
    }
    add(TOWN_TEXT.mapBack, () => h.onMapMenu(false));
    return;
  }

  // 마을 선택지 가로 카테고리 탭 (출발 / 마을 / 이야기) — A / D 로 좌우 이동, 기본값은 마을
  const town = REGIONS[s.at];
  const inn = innPrice(p.level);
  const alreadyFull = p.hp >= p.maxHp && p.st >= p.maxSt && p.mp >= p.maxMp && !needsRest(s);
  const innReason = alreadyFull ? "이미 다 참" : p.gold < inn ? "골드 부족" : undefined;

  const tabs: TownTabEntry[] = [
    {
      label: "출발",
      render(list) {
        list.add(TOWN_TEXT.map, () => h.onMapMenu(true));
      },
    },
    {
      label: "마을",
      render(list) {
        list.add(TOWN_TEXT.inn(town.inn, inn), () => h.play((g) => g.inn()), Boolean(innReason), innReason);
        list.add(TOWN_TEXT.shop, () => h.play((g) => g.openShop()));
        list.add(RUNE_TEXT.shop, () => h.play((g) => g.openRunes()));
        list.add(QUEST_TEXT.boardButton, () => h.onBoardMenu(true));
        if (s.at === "bones") list.add(BROTHER_TEXT.hallButton, () => h.play((g) => g.openHall()));
      },
    },
  ];

  const sagaEntries = SAGA_ENTRIES.filter((e) => e.town === s.at && meets(e, s.flags));
  const visits = townEvents(s.at, s.flags);
  const act = townAction(s);
  const canTalk = hasTalk(s.at);
  if (canTalk || sagaEntries.length || visits.length || act) {
    tabs.push({
      label: "이야기",
      render(list) {
        if (canTalk) list.add(TOWN_TEXT.talk, () => h.play((g) => g.talk()));
        for (const e of sagaEntries) list.add(`<span class="quest">${e.label}</span>`, () => h.play((g) => g.beginSaga(e.id)));
        for (const ev of visits) list.add(`<span class="quest">${ev.hints[0]}</span>`, () => h.play((g) => g.visit(ev.id)));
        if (act)
          list.add(
            `<span class="ally">${{ send: IRSA_TEXT.sendLabel, bring: IRSA_TEXT.bringLabel, seek: IRSA_TEXT.seekLabel }[act]}</span>`,
            () => h.play((g) => g.companion())
          );
      },
    });
  }

  const activeIdx = Math.max(0, Math.min(ui.townTab, tabs.length - 1));
  ui.townTab = activeIdx;

  const tabBar = document.createElement("div");
  tabBar.className = "choice-tabs";
  tabBar.setAttribute("role", "tablist");
  tabBar.setAttribute("aria-label", "행동 분류");
  tabBar.dataset.tabCount = String(tabs.length);

  tabBar.insertAdjacentHTML("beforeend", `<span class="tab-key dim" aria-hidden="true">A</span>`);
  tabs.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.role = "tab";
    b.className = `choice-tab${i === activeIdx ? " active" : ""}`;
    b.setAttribute("aria-selected", String(i === activeIdx));
    b.dataset.townTab = String(i);
    b.textContent = t.label;
    b.addEventListener("click", () => h.onTownTab(i));
    tabBar.append(b);
  });
  tabBar.insertAdjacentHTML("beforeend", `<span class="tab-key dim" aria-hidden="true">D</span>`);
  box.append(tabBar);

  tabs[activeIdx].render(c);
}
