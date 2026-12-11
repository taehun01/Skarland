// 일반 싸움 장면 (05 S1·S2, core/combat/scene.ts): 세 단계 판정, 둘째 화면, 적마다 다른 넷째 줄.

import { describe, expect, it } from "vitest";
import { startBattle, startBattleWith } from "../../core/combat/enemy";
import type { Ally } from "../../core/combat/rules";
import { sceneTurn } from "../../core/combat/scene";
import { fightOdds, readFight, sceneOdds, trickOdds, trickOf } from "../../core/combat/scene-odds";
import { createRng, type Rng } from "../../core/infra/rng";
import { FOES } from "../../data/foes";
import { REGIONS } from "../../data/regions";
import type { BattleAction } from "../../shared/ids";
import type { Battle, Player } from "../../shared/state";
import { fixedRng, testPlayer } from "../testkit";

const player = (over: Partial<Player> = {}) => testPlayer({ hp: 30, maxHp: 30, bag: ["potion", "smoke"], ...over });

const fixed = (x: number) => fixedRng(x);

const scene = (over: Partial<Battle["enemy"]> = {}, opening = true): Battle => ({
  enemy: { id: "thug", name: "부두 깡패", hp: 14, maxHp: 14, atk: 4, def: 2, gold: [3, 6], ...over },
  scene: 1,
  ...(opening ? { opening: true as const } : {}),
});

/** 한 싸움을 끝까지: 첫 화면에서 first 를 고르고, 밀리면 second */
function play(b: Battle, p: Player, first: BattleAction, second: BattleAction, rng: Rng) {
  const screens: string[][] = [];
  let r = sceneTurn(b, p, first, rng);
  screens.push(r.lines);
  if (r.outcome === "ongoing" && p.hp > 0) {
    r = sceneTurn(b, p, second, rng);
    screens.push(r.lines);
  }
  return { outcome: r.outcome, screens };
}

describe("장면 싸움", () => {
  it("길·던전·이벤트의 일반 싸움은 장면으로 열린다", () => {
    expect(startBattle(createRng(1), "harbor").scene).toBe(1);
    expect(startBattleWith("bonejoiner").scene).toBe(1);
  });

  it("한 싸움은 최대 두 화면 안에 끝난다 (어느 고를 거리든)", () => {
    const rng = createRng(7);
    const firsts: BattleAction[] = ["sneak", "ambush", "fight", "spell"];
    const seconds: BattleAction[] = ["press", "flee", "spell", "item"];
    for (let i = 0; i < 400; i++) {
      const p = player({ hp: 999, maxHp: 999 });
      const b = scene();
      const { outcome } = play(b, p, firsts[i % 4], seconds[(i >> 2) % 4], rng);
      expect(outcome).not.toBe("ongoing");
    }
  });

  it("세 단계로 갈린다: 깔끔히 이기면 다치지 않고, 다치면 체력을 잃고, 밀리면 둘째 화면으로 간다", () => {
    const o = fightOdds(player(), readFight(player(), scene().enemy));
    const clean = player();
    expect(sceneTurn(scene(), clean, "fight", fixed(0)).outcome).toBe("won");
    expect(clean.hp).toBe(30);

    const hurt = player();
    expect(sceneTurn(scene(), hurt, "fight", fixed(o.clean + o.hurt / 2)).outcome).toBe("won");
    expect(hurt.hp).toBeLessThan(30);

    const pushed = player();
    const b = scene();
    expect(sceneTurn(b, pushed, "fight", fixed(0.999)).outcome).toBe("ongoing");
    expect(b.scene).toBe(2);
    expect(pushed.hp).toBeLessThan(30);
    // 둘째 화면에서는 맞서기·몰래 지나가기를 받지 않는다
    expect(sceneTurn(b, pushed, "fight", fixed(0)).lines).toEqual(["쓸 만한 것이 없다."]);
  });

  it("세고 단단한 장비일수록, 약한 적일수록 깔끔히 이기기 쉽다", () => {
    const weak = fightOdds(player(), readFight(player(), scene().enemy));
    const armed = player({ weapon: "iron_sword", armor: "chainmail" });
    const strong = fightOdds(armed, readFight(armed, scene().enemy));
    expect(strong.clean).toBeGreaterThan(weak.clean);
    const easy = fightOdds(player(), readFight(player(), scene({ hp: 4, atk: 2, def: 0 }).enemy));
    expect(easy.clean).toBeGreaterThan(weak.clean);
  });

  it("물러서면 싸움이 끝나고 보상이 없다", () => {
    const p = player();
    const b = scene();
    sceneTurn(b, p, "fight", fixed(0.999));
    const gold = p.gold;
    expect(sceneTurn(b, p, "flee", fixed(0)).outcome).toBe("fled");
    expect(p.gold).toBe(gold);
  });

  it("몰래 지나가면 싸움 없이, 들키면 밀린다. 고른 방식에 맞는 기술이 오른다", () => {
    const ok = sceneTurn(scene(), player(), "sneak", fixed(0));
    expect(ok.outcome).toBe("sneaked");
    expect(ok.train.sneak).toBeGreaterThan(0);
    const b = scene();
    expect(sceneTurn(b, player(), "sneak", fixed(0.999)).outcome).toBe("ongoing");
    expect(b.scene).toBe(2);
    const fought = sceneTurn(scene(), player(), "fight", fixed(0));
    expect(fought.train.weapon).toBeGreaterThan(0);
    expect(fought.train.block).toBeGreaterThan(0);
  });

  it("덮치다 들키면 맞서다 밀릴 때보다 크게 다친다", () => {
    const a = player();
    const f = player();
    sceneTurn(scene(), a, "ambush", fixed(0.999));
    sceneTurn(scene(), f, "fight", fixed(0.999));
    expect(a.hp).toBeLessThan(f.hp);
  });

  it("이미 마주친 싸움은 몰래 지나가거나 덮칠 수 없고, 물러설 수는 있다", () => {
    const b = scene({}, false);
    expect(sceneTurn(b, player(), "sneak", fixed(0)).lines).toEqual(["쓸 만한 것이 없다."]);
    expect(sceneTurn(b, player(), "flee", fixed(0)).outcome).toBe("fled");
  });

  it("룬·아이템을 쓰고 이어서 판정한다. 불꽃 룬으로 쓰러뜨리면 그대로 이긴다, 연기 주머니는 달아난다", () => {
    const p = player({ runes: ["heal", "fire"] });
    const r = sceneTurn(scene({ hp: 3 }), p, "spell", fixed(0.999), 1);
    expect(r.outcome).toBe("won");
    expect(r.train.destruction).toBeGreaterThan(0);
    expect(p.mp).toBeLessThan(p.maxMp);
    expect(sceneTurn(scene(), player(), "item", fixed(0.5), 1).outcome).toBe("fled");
    // 옛 글자는 턴제 전용
    expect(sceneTurn(scene(), player(), "word", fixed(0)).outcome).toBe("ongoing");
  });

  it("이르사가 곁에 있으면 다칠 때 서리 방해로 애초에 받는 피해를 줄여 준다", () => {
    let blocked = 0;
    const ally: Ally = {
      help: () => [],
      takeHit: () => null,
      sceneBonus: () => 0,
      siphonSelf: () => [],
      chillHit: (_e, lost) => {
        const reduced = Math.max(1, lost - 2);
        blocked = lost - reduced;
        return { reduced, lines: ["이르사"] };
      },
    };
    const o = fightOdds(player(), readFight(player(), scene().enemy));
    const alone = player();
    const withIrsa = player();
    sceneTurn(scene(), alone, "fight", fixed(o.clean + o.hurt / 2));
    const r = sceneTurn(scene(), withIrsa, "fight", fixed(o.clean + o.hurt / 2), 0, ally);
    expect(r.lines).toContain("이르사");
    expect(withIrsa.hp).toBe(alone.hp + blocked);
  });

  it("개발 모드용 확률은 고를 수 있는 줄마다 있고, 합이 1이다", () => {
    const p = player();
    const first = sceneOdds(scene(), p);
    expect(Object.keys(first).sort()).toEqual(["ambush", "fight", "sneak", "trick"]);
    const b = scene();
    sceneTurn(b, p, "fight", fixed(0.999));
    const second = sceneOdds(b, p);
    expect(Object.keys(second).sort()).toEqual(["flee", "press"]);
    for (const o of [...Object.values(first), ...Object.values(second)]) expect(o.clean + o.hurt + o.pushed).toBeCloseTo(1);
  });
});

describe("적마다 다른 넷째 줄 (05 S2)", () => {
  const ids = [...Object.values(REGIONS).flatMap((r) => r.enemies.map((e) => e.id)), "bonejoiner", "rusted_knight", "mimic"];
  const foe = (id: string) => ({ ...startBattleWith(id), opening: true as const });

  it("지역 적 12종과 이야기 적 셋 모두 넷째 줄과 결과 글이 있고, 세 틀이 고루 섞인다", () => {
    expect(ids.length).toBe(15);
    const kinds = { cost: 0, check: 0, cond: 0 };
    for (const id of ids) {
      expect(FOES[id], id).toBeDefined();
      kinds[FOES[id].trick.kind]++;
    }
    expect(kinds).toEqual({ cost: 5, check: 5, cond: 5 });
  });

  it("조건형은 조건이 맞아야 보인다 (종족·룬·이르사·형제단 자리)", () => {
    expect(trickOf(foe("wolf"), player())).toBeNull();
    expect(trickOf(foe("wolf"), player({ race: "wolfblood" }))).not.toBeNull();
    expect(trickOf(foe("draugr"), player())).toBeNull();
    expect(trickOf(foe("draugr"), player({ runes: ["heal", "fire"] }))!.usable).toBe(true);
    expect(trickOf(foe("smuggler"), player())).toBeNull();
    expect(trickOf(foe("smuggler"), player(), { irsa: true })).not.toBeNull();
    // 불꽃 룬·아이스엘프가 없어도 이르사 동행 시 서리 룬 보조 해법이 열린다
    expect(trickOf(foe("draugr"), player(), { irsa: true })!.trick.label).toContain("서리 룬");
    expect(trickOf(foe("wisp"), player(), { irsa: true })!.trick.label).toContain("서리 룬");
    expect(trickOf(foe("robber"), player(), { rank: 0 })).toBeNull();
    expect(trickOf(foe("robber"), player(), { rank: 1 })).not.toBeNull();
  });

  it("대가형은 낼 것이 없으면 보이되 고를 수 없고, 내면 빠진다", () => {
    const poor = player({ gold: 0 });
    expect(trickOf(foe("crows"), poor)!.usable).toBe(false);
    expect(sceneTurn(foe("crows"), poor, "trick", fixed(0)).lines).toEqual(["낼 것이 없다."]);
    const p = player({ gold: 10, bag: ["bomb"] });
    expect(sceneTurn(foe("crows"), p, "trick", fixed(0)).outcome).toBe("sneaked");
    expect(p.gold).toBe(7);
    expect(sceneTurn(foe("troll"), p, "trick", fixed(0)).outcome).toBe("won");
    expect(p.bag).not.toContain("bomb");
  });

  it("지나가는 줄은 보상이 없고, 쓰러뜨리는 줄은 골드를 준다. 판정형은 그 기술이 오른다", () => {
    const p = player({ gold: 0 });
    const passed = sceneTurn(foe("bear"), p, "trick", fixed(0));
    expect(passed.outcome).toBe("sneaked");
    expect(passed.train.sneak).toBeGreaterThan(0);
    expect(p.gold).toBe(0);
    const won = sceneTurn(foe("rusted_knight"), p, "trick", fixed(0));
    expect(won.outcome).toBe("won");
    expect(won.train.weapon).toBeGreaterThan(0);
    expect(p.gold).toBeGreaterThan(0);
  });

  it("흥정이 반쯤 통하면 다치는 대신 골드를 낸다. 밀리면 둘째 화면", () => {
    const p = player({ gold: 20 });
    const o = trickOdds(p, FOES.thug.trick);
    sceneTurn(foe("thug"), p, "trick", fixed(o.clean + o.hurt / 2));
    expect(p.gold).toBe(20 - FOES.thug.trick.hurtGold!);
    expect(p.hp).toBe(30);
    const b = foe("thug");
    sceneTurn(b, p, "trick", fixed(0.999));
    expect(b.scene).toBe(2);
    expect(trickOf(b, p)).toBeNull();
  });

  it("판정형은 기술이 높을수록 잘 된다", () => {
    const lo = trickOdds(player(), FOES.thug.trick);
    const hi = trickOdds(player({ skills: { ...player().skills, speech: 30 } }), FOES.thug.trick);
    expect(hi.clean).toBeGreaterThan(lo.clean);
  });
});
