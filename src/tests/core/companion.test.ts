// 08 개편 동료 이르사: 합류, 서리피 룬 2종(생기 흡수·서리 속박), 쓰러짐·여관, 보내기/데려오기,
// 자유·의리 신뢰 축, 설득/의리 재합류, 4단계 감정선과 모닥불·여관 전용 장면 6개, 4마을·날씨·던전 한마디.

import { describe, expect, it } from "vitest";
import { DUNGEON_EVENTS, eventById, EVENTS, FIELD_EVENTS } from "../../data/events/registry";
import { IRSA_AMBIENT } from "../../data/irsa/ambient";
import { IRSA_CAMP_EVENTS } from "../../data/irsa/camp";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { IRSA_FROWN, IRSA_IGNORED, IRSA_LIKED } from "../../data/irsa/reactions";
import { IRSA_LATE_EVENTS } from "../../data/irsa/scenes-late";
import { battleTurn } from "../../core/combat/battle";
import { startBattleWith } from "../../core/combat/enemy";
import { bondScore, campScene, FIRST_CAMP_SCENE, innScene, IRSA, newCompanion, onDeed, onFollow, onIgnore, REACT_CHANCE, stageOf, STAGE, TRUST } from "../../core/world/companion";
import { allyOf } from "../../core/world/companion-ops";
import { mark } from "../../core/world/flags";
import type { Game } from "../../core/game";
import { neighbors } from "../../core/explore/travel";
import { createRng } from "../../core/infra/rng";
import { deserialize, serialize } from "../../core/infra/save";
import { stepOnce, sturdy, fixedRng } from "../testkit";

const fixed = (x: number) => fixedRng(x, { int: (a, b) => Math.floor((a + b) / 2), pick: (xs) => xs[0] });

function withIrsa(seed = 1): Game {
  const g = sturdy(seed);
  mark(g.state.flags, "irsa:joined");
  g.state.companion = newCompanion("harbor");
  return g;
}

function openOnRoad(id: string): Game {
  const g = withIrsa();
  g.depart(neighbors("harbor")[0].to);
  g.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: id }];
  g.choose(0);
  return g;
}

describe("합류", () => {
  it("호어클리프 굴 끝 장면에서 정체를 받아들이면 초기 신뢰 +1로 합류하고, 경계해도 합류한다", () => {
    const g1 = sturdy(1);
    expect(g1.state.companion).toBeNull();
    g1.state.event = { id: "hoar_end" };
    g1.answer(0);
    expect(g1.state.flags).toContain("hoar:accepted");
    expect(g1.state.companion?.mode).toBe("with");
    expect(g1.state.companion?.trust).toBe(TRUST.start + 1);

    const g2 = sturdy(2);
    g2.state.event = { id: "hoar_end" };
    g2.answer(1);
    expect(g2.state.flags).toContain("hoar:wary");
    expect(g2.state.companion?.mode).toBe("with");
    expect(g2.state.companion?.trust).toBe(TRUST.start);
  });
});

describe("서리피 룬 2종 자동 협공", () => {
  it("주기적으로 생기 흡수를 발동해 적에게 냉기 피해를 주고 이르사 자신만 소량 회복한다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const p = g.state.player;
    p.maxHp = 100;
    p.hp = 80;
    c.hp = 10;
    const b = startBattleWith("thug");
    delete b.scene;
    b.enemy.hp = b.enemy.maxHp = 100;
    const ally = allyOf(g.state)!;
    const rng = fixed(0.9);
    for (let n = 1; n < IRSA.drainEvery; n++) {
      expect(battleTurn(b, p, "guard", rng, 0, ally).lines.join(" ")).not.toContain("이르사");
    }
    const beforeEnemy = b.enemy.hp;
    const beforePlayer = p.hp;
    const res = battleTurn(b, p, "guard", rng, 0, ally);
    const joined = res.lines.join(" ");
    expect(joined).toContain("서리 룬");
    expect(joined).not.toMatch(/(?<!이르사 )체력 \+/);
    expect(b.enemy.hp).toBeLessThan(beforeEnemy);
    expect(p.hp).toBeLessThanOrEqual(beforePlayer);
    expect(c.hp).toBeGreaterThan(10);
  });

  it("서리 속박: 강적 예고 턴에는 적을 얼려 방해하고, 위기 체력에서는 공격을 약화한다", () => {
    const g = withIrsa();
    const p = g.state.player;
    p.maxHp = 100;
    p.hp = 90;
    const b = startBattleWith("thug");
    delete b.scene;
    b.chief = true;
    b.charge = true;
    b.enemy.hp = b.enemy.maxHp = 100;
    const r1 = battleTurn(b, p, "guard", fixed(0.9), 0, allyOf(g.state));
    expect(r1.lines.join(" ")).toContain("묶");
    expect(b.charge).toBeUndefined();

    // 위기 시 피해 약화
    const g2 = withIrsa();
    const p2 = g2.state.player;
    p2.maxHp = 100;
    p2.hp = 30;
    const b2 = startBattleWith("thug");
    delete b2.scene;
    b2.enemy.hp = b2.enemy.maxHp = 100;
    const r2 = battleTurn(b2, p2, "guard", fixed(0.9), 0, allyOf(g2.state));
    expect(r2.lines.join(" ")).toContain("서리 룬");
    expect(b2.irsaBindCd).toBe(IRSA.bindCd);
  });

  it("적은 낮은 확률로 이르사를 친다. 쓰러지면 싸움 뒤 일어나지만 여관에서 쉬기 전엔 거들지 못한다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const p = g.state.player;
    const b = startBattleWith("smuggler");
    delete b.scene;
    b.enemy.hp = b.enemy.maxHp = 999;
    const hp = p.hp;
    battleTurn(b, p, "guard", fixed(IRSA.hitChance / 2), 0, allyOf(g.state));
    expect(p.hp).toBe(hp);
    expect(c.hp).toBeLessThan(IRSA.maxHp);
    for (let n = 0; n < 30 && !c.down; n++) battleTurn(b, p, "guard", fixed(0), 0, allyOf(g.state));
    expect(c.down).toBe(true);
    expect(c.hp).toBe(0);
    p.hp = 1;
    b.turns = IRSA.drainEvery - 1;
    const lines = battleTurn(b, p, "guard", fixed(0), 0, allyOf(g.state)).lines.join(" ");
    expect(lines).not.toContain("이르사");

    // 실제 판: 싸움이 끝나면 일어나 따라오고, 여관에서 다시 거든다
    p.hp = p.maxHp;
    g.state.player.gold = 100;
    g.depart(neighbors("harbor")[0].to);
    g.state.battle = startBattleWith("crows");
    g.state.battle.enemy.hp = 1;
    g.act("fight");
    expect(g.state.story.join()).toContain(IRSA_TEXT.rise);
    expect(c.hp).toBe(1);
    expect(c.down).toBe(true);
    g.turnBack();
    for (let n = 0; n < 300 && g.state.travel; n++) stepOnce(g);
    g.inn();
    expect(c.down).toBe(false);
    expect(c.hp).toBe(c.maxHp);
    expect(g.state.story.join()).toContain(IRSA_TEXT.rested);
  });

  it("함께 넘긴 싸움을 센다", () => {
    const g = withIrsa();
    g.depart(neighbors("harbor")[0].to);
    g.state.battle = startBattleWith("crows");
    g.state.battle.enemy.hp = 1;
    g.act("fight");
    expect(g.state.companion!.battles).toBe(1);
  });

  it("장면 싸움 연계: 피격 시 서리 방해로 피해를 줄이고, 생기 흡수는 이르사가 다쳤을 때만 자기 체력을 회복한다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const foe = startBattleWith("wolf").enemy;
    const ally = allyOf(g.state)!;
    c.hp = c.maxHp;
    expect(ally.siphonSelf(foe)).toEqual([]);

    const chilled = ally.chillHit(foe, 6);
    expect(chilled.reduced).toBeLessThan(6);
    expect(chilled.lines.length).toBe(1);
    expect(ally.chillHit(foe, 1)).toEqual({ reduced: 1, lines: [] });

    c.hp = c.maxHp - 4;
    const selfOnly = ally.siphonSelf(foe);
    expect(selfOnly.length).toBe(1);
    expect(selfOnly[0]).toContain("이르사 체력 +");
    expect(c.hp).toBe(c.maxHp - 4 + IRSA.sceneHeal);
  });
});

describe("보낸다 / 데려간다", () => {
  it("보내면 그 마을에서 기다리고, 그 마을에 가야 데려온다. 신뢰는 그대로다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const trust = c.trust;
    g.companion();
    expect(c.mode).toBe("waiting");
    expect(c.town).toBe("harbor");
    expect(c.trust).toBe(trust);
    g.state.at = "pines";
    g.companion();
    expect(c.mode).toBe("waiting");
    g.state.at = "harbor";
    g.companion();
    expect(c.mode).toBe("with");
  });

  it("기다리는 동안은 싸움에서 거들지 않고, 걸음도 세지 않는다", () => {
    const g = withIrsa();
    g.companion();
    expect(allyOf(g.state)).toBeUndefined();
    g.depart(neighbors("harbor")[0].to);
    g.choose(0);
    expect(g.state.companion!.steps).toBe(0);
  });
});

describe("길 위에서 권하기와 자유·의리 신뢰 축", () => {
  it("합류 후 만나는 길·던전 이벤트마다 이르사의 한마디가 있고, 0·1단계엔 우리를 쓰지 않는다", () => {
    const road = [...FIELD_EVENTS, ...DUNGEON_EVENTS].filter((e) => e.id !== "hoar_ambush");
    expect(road.length).toBeGreaterThanOrEqual(18);
    for (const ev of road) {
      expect(ev.irsa, ev.id).toBeDefined();
      expect(ev.options[ev.irsa!.pick], ev.id).toBeDefined();
      expect(ev.irsa!.say, ev.id).not.toContain("우리");
      expect(ev.irsa!.near, ev.id).toContain("우리");
    }
  });

  it("이벤트를 열면 한마디 하고, 권한 것을 따르면 숨은 신뢰가 오른다", () => {
    const g = openOnRoad("gambler");
    expect(g.state.story).toContain(eventById("gambler").irsa!.say);
    const trust = g.state.companion!.trust;
    g.answer(2);
    expect(g.state.companion!.trust).toBe(trust + TRUST.follow);
  });

  it("권한 것을 따르지 않으면 오르지 않을 뿐 깎이지도 않는다", () => {
    const g = openOnRoad("gambler");
    const trust = g.state.companion!.trust;
    g.answer(1);
    expect(g.state.companion!.trust).toBe(trust);
  });

  it("함께가 아니면 한마디도 없고 신뢰도 그대로다", () => {
    const g = openOnRoad("gambler");
    g.state.event = null;
    g.state.companion!.mode = "waiting";
    g.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: "gambler" }];
    g.choose(0);
    expect(g.state.story.join()).not.toContain("이르사");
  });

  it("의리·속박 깨기 선택에 오르고, 배신·비겁한 짓밟기 선택에 깎인다", () => {
    const g = openOnRoad("net");
    const c = g.state.companion!;
    const t = c.trust;
    g.answer(0);
    expect(c.trust).toBe(t + TRUST.follow + TRUST.kind);
    const h = openOnRoad("net");
    const t2 = h.state.companion!.trust;
    h.answer(1);
    expect(h.state.companion!.trust).toBe(t2 + TRUST.cruel);
  });

  it("배달 물건을 버리면 약속을 어긴 것으로 본다", () => {
    const g = withIrsa();
    g.state.quests.push({ id: 99, kind: "deliver", giver: "harbor", region: "pines", progress: 0, item: "sealed_letter", reward: { gold: 1 } });
    g.state.player.bag.push("sealed_letter");
    const t = g.state.companion!.trust;
    g.drop(g.state.player.bag.indexOf("sealed_letter"));
    expect(g.state.companion!.trust).toBe(t + TRUST.cruel);
  });
});

describe("신뢰 바닥 · 경고 · 설득/의리 재합류", () => {
  it("깎이는 선택이 이어지면 경고를 두 번 하고, 그다음에 떠난다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    const said: string[][] = [];
    for (let n = 0; n < 10 && c.mode === "with"; n++) said.push(onDeed(g.state, "cruel"));
    const all = said.flat().join("\n");
    expect(all.indexOf(IRSA_TEXT.warn[0])).toBeGreaterThanOrEqual(0);
    expect(all.indexOf(IRSA_TEXT.warn[1])).toBeGreaterThan(all.indexOf(IRSA_TEXT.warn[0]));
    expect(all.indexOf("여기까지야")).toBeGreaterThan(all.indexOf(IRSA_TEXT.warn[1]));
    expect(c.mode).toBe("left");
    expect(c.town).toBe("harbor");
  });

  it("한 번에 크게 깎여도 경고 두 번 없이 떠나지는 않는다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    c.trust = TRUST.floor + 1;
    onDeed(g.state, "cruel");
    expect(c.mode).toBe("with");
    expect(c.warned).toBe(1);
  });

  it("경고 뒤에 의리 있는 선택으로 다시 오르면 경고를 잊는다", () => {
    const g = withIrsa();
    const c = g.state.companion!;
    onDeed(g.state, "cruel");
    expect(c.warned).toBe(1);
    expect(stageOf(c, g.state.flags)).toBe(0);
    onDeed(g.state, "kind");
    expect(c.warned).toBe(0);
  });

  it("떠난 뒤 찾아가면 직접 대화·설득으로 재합류하거나, 의리를 쌓아 확정 재합류할 수 있다", () => {
    // 1) 의리를 쌓아 확정 재합류
    const g = withIrsa();
    const c = g.state.companion!;
    for (let n = 0; n < 10 && c.mode === "with"; n++) onDeed(g.state, "cruel");
    expect(allyOf(g.state)).toBeUndefined();
    for (let n = 0; n < TRUST.amends; n++) onDeed(g.state, "kind");
    expect(g.state.flags).toContain("irsa:amends_ready");
    g.companion();
    expect(g.state.event?.id).toBe("irsa_rejoin");
    g.answer(0);
    expect(c.mode).toBe("with");
    expect(c.trust).toBe(TRUST.rejoin);

    // 2) 의리를 안 쌓았더라도 높은 흥정/설득으로 직접 설득 재합류 가능
    const g2 = withIrsa(2);
    const c2 = g2.state.companion!;
    for (let n = 0; n < 10 && c2.mode === "with"; n++) onDeed(g2.state, "cruel");
    g2.state.player.skills.speech = 40;
    g2.companion();
    expect(g2.state.event?.id).toBe("irsa_rejoin");
    g2.answer(1);
    expect(c2.mode).toBe("with");
    expect(c2.trust).toBe(TRUST.rejoin);
  });
});

describe("4단계 감정선과 모닥불·여관 전용 장면 6개", () => {
  it("신뢰 + 걸음·싸움 + 장면 표식을 합쳐 4단계(0~3)가 오른다", () => {
    const c = newCompanion("harbor");
    expect(stageOf(c, [])).toBe(0);
    c.steps = STAGE.stepsPer * 10;
    expect(bondScore(c, [])).toBe(c.trust + 10);
    c.battles = STAGE.battlesPer * 2;
    expect(stageOf(c, [])).toBe(1);
    expect(bondScore(c, ["hoar:accepted"])).toBe(bondScore(c, []) + 2);
    c.trust = STAGE.at[2];
    expect(stageOf(c, [])).toBe(2);
    c.trust = STAGE.at[3];
    expect(stageOf(c, [])).toBe(3);
  });

  it("가까워지면(2단계 이상) 길 위의 말이 \"우리\"로 바뀐다", () => {
    const g = openOnRoad("well");
    expect(g.state.story).toContain(eventById("well").irsa!.say);
    const h = withIrsa();
    h.state.companion!.trust = STAGE.at[2];
    h.depart(neighbors("harbor")[0].to);
    h.state.choices = [{ hint: "x", hintKind: "event", kind: "event", eventId: "well" }];
    h.choose(0);
    expect(h.state.story.join(" ")).toContain(eventById("well").irsa!.near);
    expect(h.state.story.join(" ")).toContain(IRSA_TEXT.speaks);
  });

  it("모닥불과 여관에서 총 6개의 전용 장면이 단계·메인 공명에 맞춰 순서대로 열린다", () => {
    const g = withIrsa();
    // 합류 직후 첫 야영에서는 바로 열리지 않고, 일정 걸음·전투를 함께한 뒤 열린다
    expect(campScene(g.state)).toBeNull();
    expect(innScene(g.state)).toBeNull();
    const gBattle = withIrsa(2);
    gBattle.state.companion!.battles = FIRST_CAMP_SCENE.battles;
    expect(campScene(gBattle.state)).toBe("irsa_scene_0");

    // 장면 0: 모닥불(단계 0, 최소 동행 걸음 충족)
    g.state.companion!.steps = FIRST_CAMP_SCENE.steps;
    expect(campScene(g.state)).toBe("irsa_scene_0");
    expect(innScene(g.state)).toBeNull();
    g.depart(neighbors("harbor")[0].to);
    g.state.choices = [{ hint: "x", hintKind: "rest", kind: "rest" }];
    g.choose(0);
    g.rest();
    expect(g.state.event?.id).toBe("irsa_scene_0");
    g.answer(0);
    expect(g.state.flags).toContain("irsa:s0_fire");

    // 장면 1: 여관(단계 1)
    g.state.companion!.trust = STAGE.at[1];
    expect(innScene(g.state)).toBe("irsa_scene_1");
    mark(g.state.flags, "irsa:s1_same");

    // 장면 2: 모닥불(단계 1 + 메인 소문 공명)
    mark(g.state.flags, "main:rumor");
    expect(campScene(g.state)).toBe("irsa_scene_2");
    mark(g.state.flags, "irsa:s2_vow");

    // 장면 3: 여관(단계 2)
    g.state.companion!.trust = STAGE.at[2];
    expect(innScene(g.state)).toBe("irsa_scene_3");
    mark(g.state.flags, "irsa:s3_drink");

    // 장면 4: 모닥불(단계 2 + 메인 첫 장 완료)
    mark(g.state.flags, "main:done");
    expect(campScene(g.state)).toBe("irsa_scene_4");
    mark(g.state.flags, "irsa:s4_warmth");

    // 장면 5: 모닥불·여관 공용(단계 3 유일한 온기, 멈칫하던 손을 건네는 회수)
    g.state.companion!.trust = STAGE.at[3];
    expect(campScene(g.state)).toBe("irsa_scene_5");
    expect(innScene(g.state)).toBe("irsa_scene_5");
    mark(g.state.flags, "irsa:s5_hold");
    expect(campScene(g.state)).toBeNull();
    expect(innScene(g.state)).toBeNull();
  });

  it("전용 장면은 총 6개이고 모든 선택이 고유 표식을 남기며 연애/사랑·옛 설정 단어가 없다", () => {
    const scenes = [...IRSA_CAMP_EVENTS.filter((e) => e.id.startsWith("irsa_scene_")), ...IRSA_LATE_EVENTS];
    expect(scenes.map((e) => e.id)).toEqual([
      "irsa_scene_0",
      "irsa_scene_1",
      "irsa_scene_2",
      "irsa_scene_3",
      "irsa_scene_4",
      "irsa_scene_5",
    ]);
    for (const ev of scenes) for (const o of ev.options) expect(o.outcomes[0].effect?.mark?.[0]).toMatch(/^irsa:s\d_/);
    const all = JSON.stringify([IRSA_TEXT, IRSA_AMBIENT, IRSA_CAMP_EVENTS, IRSA_LATE_EVENTS, EVENTS.map((e) => e.irsa)]);
    expect(all).not.toMatch(/연애|사랑|머리핀|약 주머니/);
  });
});

describe("반응", () => {
  it("따랐을 때·안 따랐을 때·깎이는 선택에 가끔(REACT_CHANCE) 반응한다", () => {
    const rng = createRng(3);
    const n = 2000;
    const count = (f: (g: Game) => string[]) => {
      let k = 0;
      for (let i = 0; i < n; i++) {
        const g = withIrsa();
        if (f(g).length) k++;
      }
      return k / n;
    };
    for (const rate of [
      count((g) => onFollow(g.state, rng)),
      count((g) => onIgnore(g.state, rng)),
      count((g) => {
        g.state.companion!.trust = 12;
        return onDeed(g.state, "cruel", rng);
      }),
    ]) {
      expect(rate).toBeGreaterThan(REACT_CHANCE - 0.05);
      expect(rate).toBeLessThan(REACT_CHANCE + 0.05);
    }
  });

  it("경고는 확률과 상관없이 늘 나온다", () => {
    const g = withIrsa();
    expect(onDeed(g.state, "cruel", fixed(0.99))).toEqual([IRSA_TEXT.warn[0]]);
  });

  it("반응은 4단계마다 여럿이고, 0·1단계에는 \"우리\"라고 하지 않는다", () => {
    for (const pools of [IRSA_LIKED, IRSA_IGNORED, IRSA_FROWN]) {
      expect(pools.length).toBe(4);
      for (const pool of pools) expect(pool.length).toBeGreaterThanOrEqual(5);
      for (const line of [...pools[0], ...pools[1]]) expect(line).not.toContain("우리");
    }
    expect(JSON.stringify([IRSA_LIKED, IRSA_IGNORED, IRSA_FROWN])).not.toMatch(/연애|사랑|머리핀/);
  });

  it("깎이는 선택이면 따르지 않은 반응은 겹치지 않는다", () => {
    for (let seed = 1; seed < 40; seed++) {
      const g = openOnRoad("net");
      g.answer(1);
      const said = g.state.story.join(" ");
      expect(IRSA_IGNORED.flat().some((l) => said.includes(l))).toBe(false);
    }
  });
});

describe("저장", () => {
  it("현재 저장 형식에서 동료를 그대로 읽는다", () => {
    const g = withIrsa();
    g.state.companion!.trust = 9;
    const file = deserialize(serialize(g.state, 1))!;
    expect(file.state.companion?.trust).toBe(9);
  });
});
