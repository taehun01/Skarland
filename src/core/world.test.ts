// 03 G4~G6: 네 지역 사슬, 숨은 장소, 고분지기 형제단.
import { describe, expect, it } from "vitest";
import { EVENTS, eventById, fieldEvents, townEvents } from "../data/events";
import { itemDef } from "../data/items";
import { knownPlaces, PLACES, placeById } from "../data/places";
import { RUMORS } from "../data/rumors";
import { activeClues } from "./clues";
import { hallEvents, onBarrow, RANK_NEEDS, STANDING } from "./brotherhood";
import { shownOptions } from "./events";
import { mark } from "./flags";
import { resumeGame, type Game } from "./game";
import { GEAR_IDS, shopPrice } from "./items";
import { neighbors } from "./map";
import { deserialize, serialize } from "./save";
import { fightOnce, inScene, stepOnce, sturdy } from "./testkit";
import type { RegionId } from "./types";

function finishBattle(g: Game) {
  for (let n = 0; n < 200 && g.state.battle; n++) fightOnce(g);
}

/** region 마을에 있는 판 (사슬 표식을 바로 붙여 시작한다) */
function at(region: RegionId, flags: string[] = [], seed = 1): Game {
  const g = sturdy(seed);
  g.state.at = region;
  g.state.here = region;
  g.state.player.gold = 200;
  mark(g.state.flags, ...flags);
  return g;
}

/** 마을에서 길을 나서 placeId 샛길이 보일 때까지 걷고 들어간다 */
function walkInto(g: Game, placeId: string) {
  g.depart(neighbors(g.state.at)[0].to);
  for (let n = 0; n < 300; n++) {
    const s = g.state;
    if (s.travel && !inScene(g)) {
      const i = s.choices.findIndex((c) => c.placeId === placeId);
      if (i >= 0) return g.choose(i);
      if (s.travel.walked >= s.travel.total / 2) g.turnBack();
    }
    stepOnce(g, n);
  }
  throw new Error(`샛길을 못 찾음: ${placeId}`);
}

/** 고정 장소를 끝까지: 방마다 pick 번(보이는 것 중) 고를 거리, 싸움은 친다. 끝 장면 직전이거나 밖으로 나오면 멈춘다 */
function clearPlace(g: Game, pick = 0) {
  for (let n = 0; n < 300 && g.state.dungeon && !g.state.dungeon.ending; n++) {
    const s = g.state;
    if (s.battle) finishBattle(g);
    else if (s.event) {
      const shown = shownOptions(eventById(s.event.id), s.flags);
      g.answer(shown[Math.min(pick, shown.length - 1)]);
    } else g.enterRoom(0);
  }
}

/** 떠난 마을(또는 곁길을 나선 마을)로 돌아와 닿을 때까지 걷는다 */
function reachTown(g: Game) {
  const home = g.state.travel?.from ?? g.state.at;
  for (let n = 0; n < 300 && (g.state.travel || inScene(g)); n++) {
    const t = g.state.travel;
    if (t && t.to !== home && !inScene(g)) g.turnBack();
    stepOnce(g, n);
  }
  expect(g.state.at).toBe(home);
}

describe("데이터 (03 G4·G5)", () => {
  it("고정 장소의 방·끝 장면은 모두 있는 장면이다", () => {
    for (const p of PLACES) {
      for (const room of p.rooms) for (const id of room) expect(eventById(id).place).toBe("scene");
      if (p.ending) expect(eventById(p.ending).place).toBe("scene");
    }
  });

  it("숨은 장소는 지역마다 둘이고, 샛길 이벤트가 하나씩 있다", () => {
    const hidden = PLACES.filter((p) => p.hidden);
    expect(hidden.length).toBe(8);
    for (const r of ["harbor", "pines", "bones", "plateau"] as RegionId[]) expect(hidden.filter((p) => p.region === r).length).toBe(2);
    for (const p of hidden) {
      const path = EVENTS.filter((e) => e.place === "field" && e.options.some((o) => o.outcomes.some((x) => x.effect?.enter === p.id)));
      expect(path.length).toBe(1);
      expect(path[0].marks).toContain(`found:${p.id}`);
      expect(path[0].region).toBe(p.region);
      // 보상은 이름 있는 물건, 상점·드롭에는 없다
      expect(itemDef(p.reward.item!).named).toBe(true);
      expect(GEAR_IDS).not.toContain(p.reward.item);
    }
  });

  it("흠집 난 거인 뼈 장면은 숨은 장소 2~3곳에 있다", () => {
    const withBone = PLACES.filter((p) => p.hidden && p.rooms.flat().some((id) => eventById(id).intro.join("").includes("흠집")));
    expect(withBone.length).toBeGreaterThanOrEqual(2);
    expect(withBone.length).toBeLessThanOrEqual(3);
  });

  it("네 마을 모두 말 섞기가 있고, 다시 찾아간 고유 인물의 말이 있다", () => {
    for (const [town, person] of [["pines", "einar"], ["bones", "hild"], ["plateau", "ulf"]] as const) {
      expect(RUMORS.some((r) => r.town === town && r.person === person)).toBe(true);
      expect(RUMORS.filter((r) => r.town === town && !r.person && !r.needs).length).toBeGreaterThanOrEqual(3);
    }
  });

  it("늘린 이벤트에 이르사 호감이 깎이는 선택이 있다", () => {
    for (const r of ["pines", "bones", "plateau"] as RegionId[]) {
      const cruel = EVENTS.filter((e) => e.region === r && e.options.some((o) => o.deed === "cruel"));
      expect(cruel.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("솔그늘 사슬: 사람을 무는 늑대", () => {
  it("덫 사냥꾼을 만나면 시그리드가 생기고, 처음에만 늑대 얘기를 한다", () => {
    const g = at("pines");
    expect(townEvents("pines", g.state.flags).map((e) => e.id)).not.toContain("sigrid");
    expect(fieldEvents("pines", []).map((e) => e.id)).toContain("trap");
    mark(g.state.flags, "biter:seen");
    expect(townEvents("pines", g.state.flags).map((e) => e.id)).toContain("sigrid");
    expect(activeClues(g.state.flags).join()).toContain("시그리드");
  });

  it("약속하고 들어가 끝을 내면 표식이 남고 털망토를 받는다", () => {
    const g = at("pines", ["biter:seen"]);
    g.visit("sigrid");
    g.answer(2);
    expect(g.state.flags).toContain("biter:promised");
    walkInto(g, "resin_lodge");
    clearPlace(g);
    expect(g.state.dungeon?.ending).toBe(true);
    expect(g.state.story.join()).toContain("약속");
    g.answer(1);
    expect(g.state.flags).toEqual(expect.arrayContaining(["biter:done", "biter:killed"]));
    expect(g.state.player.bag).toContain("grey_cloak");
    expect(g.state.dungeon).toBeNull();
  });

  it("돈을 주고 사냥길을 들으면 베른이 아직 나를 못 봤다", () => {
    const g = at("pines", ["biter:seen"]);
    g.visit("sigrid");
    g.answer(1);
    walkInto(g, "resin_lodge");
    for (let n = 0; n < 50 && !g.state.battle?.chief; n++) {
      if (g.state.battle) finishBattle(g);
      else if (g.state.event) g.answer(0);
      else g.enterRoom(0);
    }
    expect(g.state.battle?.opening).toBe(true);
  });
});

describe("하얀 고원 사슬: 얼음 속의 옛 순찰대", () => {
  it("약속했으면 끝 장면에서 '약속은 했지만' 쪽만 보이고, 고르면 이르사가 보는 나쁜 선택이다", () => {
    const g = at("plateau", ["patrol:letter"]);
    g.visit("hogni");
    g.answer(0);
    walkInto(g, "weeping_wall");
    clearPlace(g);
    const ev = eventById(g.state.event!.id);
    const shown = shownOptions(ev, g.state.flags).map((i) => ev.options[i]);
    expect(shown.map((o) => o.label)).toEqual(["봉급 주머니를 회그니에게 가져간다", "약속은 했지만, 봉급 주머니를 챙긴다"]);
    expect(shown[1].deed).toBe("cruel");
    g.answer(0);
    expect(g.state.flags).toEqual(expect.arrayContaining(["patrol:done", "patrol:returned"]));
    expect(g.state.player.bag).toContain("frost_oath");
  });
});

describe("뼈의 골짜기 사슬: 과부의 반지", () => {
  it("한패인 척하면 문지기가 문을 열고, 반지를 팔 수 있다", () => {
    const g = at("bones", ["grave:seen"]);
    g.visit("odd");
    g.answer(2);
    walkInto(g, "crow_hill");
    expect(g.state.dungeon?.choices[0].eventId).toBe("ch_gate_lied");
    clearPlace(g);
    const ev = eventById(g.state.event!.id);
    expect(shownOptions(ev, g.state.flags).map((i) => ev.options[i].label)).toContain("반지를 판다");
    const gold = g.state.player.gold;
    g.answer(1);
    expect(g.state.flags).toContain("grave:ring_sold");
    expect(g.state.player.gold).toBe(gold + 18);
    expect(g.state.player.bag).toContain("grave_mail");
  });
});

describe("숨은 장소 (03 G5)", () => {
  it("샛길 이벤트를 만나면 지도에 적히고, 그 자리에서 들어갈 수 있다", () => {
    const g = at("pines", [], 2); // 시드 1 은 DECEIVE_CHANCE 15% 이후 400걸음 안에 샛길이 안 나온다
    g.depart("harbor");
    for (let n = 0; n < 400; n++) {
      const s = g.state;
      if (s.travel && !inScene(g)) {
        const i = s.choices.findIndex((c) => c.eventId === "path_kiln" && c.kind === "event");
        if (i >= 0) {
          g.choose(i);
          break;
        }
        if (s.travel.walked >= s.travel.total / 2) g.turnBack();
      }
      stepOnce(g, n);
    }
    expect(g.state.event?.id).toBe("path_kiln");
    expect(g.state.flags).toContain("found:kiln");
    expect(g.state.story.join()).toContain("지도에 적었다");
    g.answer(0);
    expect(g.state.dungeon?.place).toBe("kiln");
    // 한 번 찾으면 샛길 이벤트는 다시 안 나온다
    expect(fieldEvents("pines", g.state.flags).map((e) => e.id)).not.toContain("path_kiln");
  });

  it("마을에서 곁길로 다녀오면 보상을 받고 마을로 돌아온다. 다시 가면 빈 곳이다", () => {
    const g = at("pines", ["found:kiln"]);
    expect(knownPlaces("pines", g.state.flags).map((p) => p.id)).toEqual(["kiln"]);
    g.sidetrip("kiln");
    expect(g.state.dungeon?.place).toBe("kiln");
    clearPlace(g);
    expect(g.state.player.bag).toContain("kiln_hammer");
    expect(g.state.flags).toContain("place:kiln");
    reachTown(g);
    expect(g.state.at).toBe("pines");
    expect(g.state.travel).toBeNull();

    const bag = g.state.player.bag.length;
    g.sidetrip("kiln");
    expect(g.state.dungeon?.hollow).toBe(true);
    clearPlace(g);
    reachTown(g);
    expect(g.state.player.bag.filter((x) => x === "kiln_hammer").length).toBe(1);
    expect(g.state.player.bag.length).toBeGreaterThanOrEqual(bag);
    expect(g.state.at).toBe("pines");
  });

  it("찾지 않은 곳, 다른 지역의 곳으로는 곁길을 갈 수 없다", () => {
    const g = at("pines", ["found:ice_lake"]);
    g.sidetrip("kiln");
    g.sidetrip("ice_lake");
    expect(g.state.dungeon).toBeNull();
    expect(g.state.travel).toBeNull();
  });

  it("지키는 것이 있는 숨은 장소는 우두머리를 쓰러뜨려야 보상을 받는다", () => {
    const g = at("bones", ["found:rib_hollow"]);
    g.sidetrip("rib_hollow");
    clearPlace(g, 2);
    reachTown(g);
    expect(g.state.player.bag).toContain("bone_scale");
    expect(g.state.flags).toContain("chief:rib_draugr");
  });
});

describe("고분지기 형제단 (03 G6)", () => {
  /** 시험을 받고 일곱 돌 봉분을 지켜 내고 문지기가 된 판 */
  function member(): Game {
    const g = at("bones");
    g.openHall();
    expect(g.state.hall).toBe(true);
    g.visit("bro_first");
    g.answer(0);
    g.leaveHall();
    walkInto(g, "seven_stones");
    clearPlace(g);
    reachTown(g);
    expect(g.state.flags).toContain("brother:trial_done");
    g.openHall();
    g.visit("bro_trial_report");
    g.answer(0);
    return g;
  }

  it("시험을 마치고 알리면 문지기가 되고, 회관 숙소에서 공짜로 쉰다", () => {
    const g = member();
    expect(g.state.brotherhood?.rank).toBe(1);
    expect(g.state.brotherhood?.standing).toBe(STANDING.start);
    g.state.player.hp = 1;
    const gold = g.state.player.gold;
    g.hallRest();
    expect(g.state.player.hp).toBe(g.state.player.maxHp);
    expect(g.state.player.gold).toBe(gold);
    // 문지기는 무기고를 못 연다
    g.hallArmory();
    expect(g.state.shop).toBeNull();
  });

  it("봉분지기는 무기고에서 싸게 산다", () => {
    const g = member();
    g.state.brotherhood!.rank = 2;
    g.hallArmory();
    const shop = g.state.shop!;
    expect(shop.discount).toBeGreaterThan(0);
    const id = shop.stock[1];
    expect(shopPrice(g.state.player, id, shop.discount)).toBeLessThan(shopPrice(g.state.player, id));
    g.leaveShop();
    expect(g.state.hall).toBe(true);
  });

  it("털기를 거듭하면 쫓겨나고, 지키는 일을 쌓으면 돌아온다", () => {
    const g = member();
    const s = g.state;
    for (let i = 0; i < STANDING.start; i++) onBarrow(s, "rob");
    expect(s.brotherhood!.out).toBe(true);
    expect(hallEvents(s)).toEqual([]);
    g.state.player.hp = 1;
    g.hallRest();
    expect(g.state.player.hp).toBe(1);
    for (let i = 0; i < STANDING.back; i++) onBarrow(s, "keep");
    expect(hallEvents(s).map((e) => e.id)).toEqual(["bro_return"]);
    g.visit("bro_return");
    g.answer(0);
    expect(s.brotherhood!.out).toBe(false);
    expect(s.brotherhood!.rank).toBe(1);
  });

  it("들기 전의 털기는 자리 점수를 바꾸지 않는다", () => {
    const g = at("bones");
    expect(onBarrow(g.state, "rob")).toEqual([]);
    expect(g.state.brotherhood).toBeNull();
  });

  it("자리 의뢰는 레벨과 지킨 일이 차야 받는다 (03 G10)", () => {
    const g = member();
    const ids = () => hallEvents(g.state).map((e) => e.id);
    expect(ids()).toContain("bro_t2_wait");
    expect(ids()).not.toContain("bro_t2_offer");
    g.state.player.level = RANK_NEEDS[2].level;
    for (let i = 0; i < RANK_NEEDS[2].kept; i++) onBarrow(g.state, "keep");
    expect(ids()).toContain("bro_t2_offer");
    expect(ids()).not.toContain("bro_t2_wait");
  });

  it("세 의뢰를 마치면 고분지기가 되어 빗장을 받는다", () => {
    const g = member();
    g.state.player.level = RANK_NEEDS[3].level;
    g.state.brotherhood!.kept = RANK_NEEDS[3].kept;
    mark(g.state.flags, "main:rumor"); // 레벨이 올라 메인 계기 장면이 마을 도착을 막지 않게
    g.visit("bro_t2_offer");
    g.answer(0);
    g.leaveHall();
    walkInto(g, "robber_camp");
    clearPlace(g, 1);
    reachTown(g);
    g.openHall();
    g.visit("bro_t2_report");
    g.answer(0);
    expect(g.state.brotherhood?.rank).toBe(2);
    g.visit("bro_t3_offer");
    g.answer(0);
    g.leaveHall();
    walkInto(g, "bone_market");
    clearPlace(g, 1);
    reachTown(g);
    g.openHall();
    g.visit("bro_t3_report");
    g.answer(0);
    expect(g.state.brotherhood?.rank).toBe(3);
    expect(g.state.player.bag).toContain("bar_blade");
  });
});

describe("저장 (03 G6)", () => {
  it("버전 3 저장은 형제단 칸이 빈 채로 읽힌다", () => {
    const g = at("bones");
    const file = JSON.parse(serialize(g.state));
    file.version = 3;
    delete file.state.brotherhood;
    delete file.state.hall;
    const back = deserialize(JSON.stringify(file))!;
    expect(back.state.brotherhood).toBeNull();
    expect(back.state.hall).toBe(false);
  });

  it("회관 안에서 저장돼도 이어 하면 마을 화면이다", () => {
    const g = at("bones", ["brother:trial_done"]);
    g.openHall();
    g.visit("bro_trial_report");
    g.answer(0);
    expect(g.state.hall).toBe(true);
    const back = resumeGame(deserialize(serialize(g.state))!.state, 2);
    expect(back.state.hall).toBe(false);
    expect(back.state.brotherhood?.rank).toBe(1);
  });

  it("형제단 상태가 저장·불러오기에서 그대로 남는다", () => {
    const g = at("bones", ["brother:trial_done"]);
    g.openHall();
    g.visit("bro_trial_report");
    g.answer(0);
    const back = deserialize(serialize(g.state))!;
    expect(back.state.brotherhood?.rank).toBe(1);
    expect(placeById("seven_stones").name).toBe("일곱 돌 봉분");
  });
});
