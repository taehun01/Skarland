// 07.5 전체 하이브리드 장면(마을·길·던전·고정 장소·실내·야영·이야기·메인/프롤로그), 적 스프라이트, 지도 단위 테스트.

import { describe, expect, it } from "vitest";
import type { Companion } from "../../core/world/companion";
import { makeEnemy, startBattleWith, startElite } from "../../core/combat/enemy";
import { newDungeon } from "../../core/explore/dungeon";
import { createRng } from "../../core/infra/rng";
import { newState } from "../../core/state";
import type { GameState } from "../../core/state";
import { BOSSES } from "../../data/bosses";
import { openingScene } from "../../data/opening";
import { REGIONS, REGION_IDS } from "../../data/regions";
import { sceneSvg } from "../../ui/art/scene";
import { enemySpriteSvg } from "../../ui/art/enemies/enemy";
import { prologueArtSvg, titleArtSvg } from "../../ui/art/story";
import { dungeonMap } from "../../ui/art/dungeon-map";
import { mapSvg } from "../../ui/art/world-map";

function irsa(down: boolean): Companion {
  return { mode: "with", town: "pines", hp: down ? 0 : 22, maxHp: 22, down, trust: 5, warned: 0, steps: 4, battles: 1, amends: 0 };
}

function baseState(patch: Partial<GameState> = {}): GameState {
  const s = newState(1, "northman");
  s.opening = null;
  s.at = "pines";
  s.here = "pines";
  s.clock = 0; // 낮 (0~5 낮, 6~11 밤)
  return { ...s, ...patch };
}

describe("07.5 전체 하이브리드 장면(마을·길·던전·실내·이야기)", () => {
  it("4개 지역 마을과 길 모두 낮/밤 하이브리드 PNG+SVG로 렌더한다", () => {
    for (const region of REGION_IDS) {
      for (const clock of [1, 8]) {
        const town = sceneSvg(baseState({ at: region, here: region, clock }));
        expect(town).toContain('class="scene-layer"');
        expect(town).toContain('class="scene-bg"');
        expect(town).toContain("overlay-smoke");
        expect(town).toContain("overlay-snow");
        if (region !== "plateau") {
          if (clock >= 6) expect(town).toContain("overlay-windows");
          else expect(town).not.toContain("overlay-windows");
        }

        const road = sceneSvg(
          baseState({
            at: region,
            here: region,
            clock,
            travel: { from: "harbor", to: region, walked: 2, total: 6 },
          })
        );
        expect(road).toContain('class="scene-layer"');
        expect(road).toContain("player-sprite");
        expect(road).toContain("overlay-snow");
      }
    }
  });

  it("솔그늘 길에서 나그네·이르사(평소 무룬/지침)가 하이브리드 투명 PNG 스프라이트로 표시된다", () => {
    const travel = { from: "harbor" as const, to: "pines" as const, walked: 3, total: 6 };
    const withIrsaDay = sceneSvg(baseState({ here: "pines", travel, clock: 2, companion: irsa(false) }));
    const irsaDown = sceneSvg(baseState({ here: "pines", travel, clock: 8, companion: irsa(true) }));

    expect(withIrsaDay).toContain('class="player-sprite" data-sprite="player-stand"');
    expect(withIrsaDay).toContain('class="ally-sprite" data-sprite="irsa-stand"');
    expect(withIrsaDay).toContain('class="scene-sprite-img"');
    expect(withIrsaDay).toContain("scene-win-glow");
    expect(withIrsaDay).toContain("scene-spark");
    expect(withIrsaDay).not.toContain("irsa-rune-pulse");
    expect(irsaDown).toContain('class="ally-sprite down" data-sprite="irsa-down"');
    expect(irsaDown).toContain("scene-breath");
  });

  it("눈 날씨(맑음·잔눈·눈보라·눈폭풍)에 따라 야외 장면 오버레이가 달라지고 실내는 영향을 받지 않는다", () => {
    const clearTown = sceneSvg(baseState({ at: "harbor", here: "harbor", weather: "clear" }));
    const snowTown = sceneSvg(baseState({ at: "pines", here: "pines", weather: "snow" }));
    const blizzardRoad = sceneSvg(
      baseState({
        at: "plateau",
        here: "plateau",
        weather: "blizzard",
        travel: { from: "bones", to: "plateau", walked: 4, total: 6 },
      })
    );
    const stormRoad = sceneSvg(
      baseState({
        at: "plateau",
        here: "plateau",
        weather: "snowstorm",
        travel: { from: "bones", to: "plateau", walked: 4, total: 6 },
      })
    );
    const indoorShop = sceneSvg(baseState({ shop: { town: true, stock: [] }, weather: "snowstorm" }));

    expect(clearTown).not.toContain("overlay-snow");
    expect(snowTown).toContain("overlay-snow-light");
    expect(blizzardRoad).toContain("overlay-snow-blizzard");
    expect(blizzardRoad).toContain("scene-blizzard-wind");
    expect(stormRoad).toContain("overlay-snow-storm");
    expect(stormRoad).toContain("scene-storm-wind");
    expect(indoorShop).not.toContain("overlay-snow");
  });

  it("던전 4곳·고정 장소 3곳·실내 3곳·야영·길가 상인·메인/프롤로그/오프닝/이야기 모두 하이브리드 PNG로 렌더한다", () => {
    const rng = createRng(7);
    for (const region of REGION_IDS) {
      const dun = sceneSvg(baseState({ at: region, here: region, dungeon: newDungeon(rng, region) }));
      expect(dun).toContain('class="scene-layer"');
    }
    for (const place of ["hoarcliff_cave", "sunken_light", "struck_pine", "skull_rift"] as const) {
      const d = newDungeon(rng, "pines");
      d.place = place;
      expect(sceneSvg(baseState({ dungeon: d }))).toContain('class="scene-layer"');
    }
    const campDay = sceneSvg(baseState({ camp: true, clock: 1, companion: irsa(false) }));
    const campNight = sceneSvg(baseState({ camp: true, clock: 8, companion: irsa(true) }));
    const campSpecial = sceneSvg(baseState({ event: { id: "irsa_scene_0" }, clock: 8, companion: irsa(false) }));
    const innPlain = sceneSvg(baseState({ event: { id: "irsa_scene_1" }, clock: 8, companion: irsa(false) }));
    const innFinalRune = sceneSvg(baseState({ event: { id: "irsa_scene_5" }, clock: 8, companion: irsa(false) }));
    expect(campDay).toContain('class="scene-layer"');
    expect(campDay).toContain("overlay-camp");
    expect(campDay).toContain('data-sprite="player-sit"');
    expect(campDay).toContain('data-sprite="irsa-stand"');
    expect(campDay).not.toContain("irsa-rune-pulse");
    expect(campDay).not.toContain("<polygon");
    expect(campNight).toContain('data-sprite="irsa-down"');
    expect(campSpecial).toContain('data-sprite="irsa-rune"');
    expect(campSpecial).toContain("irsa-rune-pulse");
    expect(innPlain).toContain("overlay-inn-irsa");
    expect(innPlain).toContain('data-sprite="irsa-stand"');
    expect(innPlain).not.toContain("irsa-rune-pulse");
    expect(innFinalRune).toContain("overlay-inn-irsa");
    expect(innFinalRune).toContain('data-sprite="irsa-rune"');
    expect(innFinalRune).toContain("irsa-rune-pulse");
    expect(sceneSvg(baseState({ shop: { town: true, stock: [] } }))).toContain('class="scene-layer"');
    const roadShopDay = sceneSvg(baseState({ shop: { town: false, stock: [] }, clock: 1 }));
    const roadShopNight = sceneSvg(baseState({ shop: { town: false, stock: [] }, clock: 8 }));
    expect(roadShopDay).toContain('class="scene-layer"');
    expect(roadShopDay).toContain("overlay-road-shop");
    expect(roadShopDay).not.toContain("<circle");
    expect(roadShopDay).not.toContain("<polygon");
    expect(roadShopNight).toContain("overlay-road-shop");
    expect(sceneSvg(baseState({ runeShop: true }))).toContain('class="scene-layer"');
    expect(sceneSvg(baseState({ hall: true }))).toContain('class="scene-layer"');
    expect(titleArtSvg()).toContain('class="scene-layer"');
    for (const step of [0, 1, 2]) expect(prologueArtSvg(step)).toContain('class="scene-layer"');
    for (const sc of ["hold", "wreck", "ice", "out", "sleeper"]) {
      expect(sceneSvg(baseState({ opening: { scene: sc } }))).toContain('class="scene-layer"');
    }
    for (const sc of ["m_rumor", "m_fallen", "m_choice"]) {
      expect(sceneSvg(baseState({ saga: { scene: sc } }))).toContain('class="scene-layer"');
    }
  });

  it("전체 적 원형과 정예/우두머리 변형이 서로 구분되고 상태이상 연출이 동작한다", () => {
    const ids = ["crows", "wolf", "bear", "bandit", "black_bear", "troll", "icehorn_troll", "wisp", "draugr", "bone_armored", "rope_toralf", "mimic"];
    const sprites = ids.map((id) =>
      enemySpriteSvg({
        enemy: { id, name: id, hp: 20, maxHp: 20, atk: 5, def: 1, gold: [4, 8] },
      })
    );
    expect(new Set(sprites).size).toBe(ids.length);
    expect(sprites[0]).toContain('class="enemy-body is-airborne"'); // crows
    expect(sprites[1]).toContain('class="enemy-body"'); // wolf
    expect(sprites[7]).toContain('class="enemy-body is-airborne"'); // wisp

    const unawareWolf = enemySpriteSvg({
      enemy: { id: "wolf", name: "늑대", hp: 16, maxHp: 16, atk: 4, def: 0, gold: [3, 6] },
      opening: true,
    });
    expect(unawareWolf).toContain('class="enemy-sprite unaware"');
    expect(unawareWolf).toContain("enemy-shadow-grad");
    expect(unawareWolf).not.toContain("enemy-unaware-bubble");

    const travel = { from: "harbor" as const, to: "pines" as const, walked: 4, total: 6 };
    const fxScene = sceneSvg(
      baseState({
        here: "pines",
        travel,
        battle: {
          enemy: { id: "black_bear", name: "귀 찢긴 검은 곰", hp: 26, maxHp: 26, atk: 6, def: 1, gold: [6, 12] },
          elite: true,
          frozen: 1,
          still: 1,
        },
      })
    );
    expect(fxScene).not.toContain("player-sprite");
    expect(fxScene).toContain("enemy-sprite is-frozen");
    expect(fxScene).toContain('data-sprite="black_bear"');
    expect(fxScene).toContain("#bd8630");
    expect(fxScene).toContain("#78c2d4");
    expect(fxScene).toContain("#bceef7");
  });

  it("모든 일반 적은 장면 싸움과 턴제 전투 구분 없이 전용 PNG를 쓴다", () => {
    const ids = REGION_IDS.flatMap((region) => REGIONS[region].enemies.map(({ id }) => id));
    ids.push("bonejoiner", "rusted_knight", "mimic");
    for (const id of ids) {
      const battle = startBattleWith(id);
      const marker = `data-sprite="${id}"`;
      expect(enemySpriteSvg(battle)).toContain(marker);
      expect(enemySpriteSvg({ ...battle, scene: 2 })).toContain(marker);
      expect(enemySpriteSvg({ ...battle, scene: undefined })).toContain(marker);
    }
  });

  it("적의 실루엣 보정은 시간대 대신 실제로 표시할 장면의 밝기를 따른다", () => {
    const travel = { from: "bones" as const, to: "plateau" as const, walked: 2, total: 6 };
    const battle = startBattleWith("snow_wolf");
    const dayRoad = sceneSvg(baseState({ here: "plateau", travel, clock: 1, battle }));
    const nightRoad = sceneSvg(baseState({ here: "plateau", travel, clock: 8, battle }));
    const dungeon = newDungeon(createRng(7), "plateau");
    const dayDungeon = sceneSvg(baseState({ dungeon, clock: 1, battle }));
    expect(dayRoad).toContain('filter="url(#enemy-edge-shade)"');
    expect(nightRoad).toContain('filter="url(#enemy-edge-light)"');
    expect(dayDungeon).toContain('filter="url(#enemy-edge-light)"');
  });

  it("지역 정예·모든 우두머리·오프닝 적 3종이 전용 PNG를 쓰고 잠든 드라우거는 교전 시 일어선다", () => {
    for (const region of REGION_IDS) {
      const battle = startElite(region);
      const image = enemySpriteSvg(battle);
      expect(image).toContain(`data-sprite="${battle.enemy.id}"`);
      expect(image).toContain('class="enemy-sprite unaware"');
    }
    for (const id of Object.keys(BOSSES)) {
      const enemy = { ...startBattleWith("draugr").enemy, id };
      const image = enemySpriteSvg({ enemy, chief: true });
      expect(image).toContain(`data-sprite="${id}"`);
      expect(image).toContain("#c95a3c");
    }

    const sleeper = openingScene("sleeper").battle;
    if (!sleeper) throw new Error("잠든 드라우거 전투 없음");
    const sleeperAsleep = sceneSvg(baseState({
      opening: { scene: "sleeper" },
      battle: { enemy: makeEnemy(sleeper.enemy, 1), opening: true },
    }));
    expect(sleeperAsleep).toContain('data-sprite="tut_sleeper"');
    expect(sleeperAsleep).toContain('class="enemy-sprite unaware"');
    expect(sleeperAsleep).toContain('filter="url(#enemy-edge-light)"');

    const sleeperAwake = sceneSvg(baseState({
      opening: { scene: "sleeper" },
      battle: { enemy: makeEnemy(sleeper.enemy, 1) },
    }));
    expect(sleeperAwake).toContain('data-sprite="draugr"');
    expect(sleeperAwake).not.toContain("unaware");

    const doorward = openingScene("door").battle;
    if (!doorward) throw new Error("문을 막은 드라우거 전투 없음");
    const doorScene = sceneSvg(baseState({
      opening: { scene: "door" },
      battle: { enemy: makeEnemy(doorward.enemy, 1) },
    }));
    expect(doorScene).toContain('data-sprite="tut_doorward"');
    expect(doorScene).toContain('filter="url(#enemy-edge-light)"');

    const keeper = openingScene("keeper").battle;
    expect(keeper?.chief).toBe(true);
    if (!keeper) throw new Error("배로우 수호자 전투 없음");
    const opening = sceneSvg(baseState({
      opening: { scene: "keeper" },
      battle: { enemy: makeEnemy(keeper.enemy, 1), chief: true, opening: true },
    }));
    expect(opening).toContain('data-sprite="tut_keeper"');
    expect(opening).toContain('filter="url(#enemy-edge-light)"');
  });

  it("세계 지도(낮/밤)와 던전 지도가 07.5 하이브리드 지형 PNG + 녹색·포인트 오버레이로 정상 렌더한다", () => {
    const dayMap = mapSvg(baseState({ clock: 1 }), true);
    const nightMap = mapSvg(baseState({ clock: 8 }), true);
    expect(dayMap).toContain('class="map-layer"');
    expect(dayMap).toContain('class="map-bg"');
    expect(dayMap).toContain('class="map map-overlay"');
    expect(nightMap).toContain('class="map-layer"');
    expect(nightMap).toContain("#488fa0"); // 밤 오로라 미세 숨결
    expect(dayMap).not.toContain("#488fa0");

    const onRoadState = baseState({ travel: { from: "pines", to: "bones", total: 16, walked: 3 } });
    const roadMap = mapSvg(onRoadState, false, true);
    expect(roadMap).not.toContain("data-turnback=");
    expect(roadMap).not.toContain("data-depart=");
    expect(roadMap).toContain('data-map-turnback-road="1"');
    expect(roadMap).toContain('class="road active"');
    expect(roadMap).toContain('class="map-node dest" data-map-node="bones"');
    expect(roadMap).toContain('class="focus-arrow"');

    // 마을(pines) 출발 지도에는 이웃(harbor·bones) 노드·곡선 길·배지 포커스 속성과 화살표가 붙는다
    expect(dayMap).toContain('data-map-node="harbor"');
    expect(dayMap).toContain('data-map-depart-road="harbor"');
    expect(dayMap).toContain('data-map-depart-road="bones"');
    expect(dayMap).toContain('class="focus-arrow"');
    expect(dayMap).not.toContain("data-depart=");
    expect(dayMap).not.toContain("dist-badge");

    const dun = newDungeon(createRng(3), "pines");
    const firstChild = dun.rooms[0].children[0];
    if (firstChild !== undefined) dun.rooms[firstChild].visited = true;
    const dMap = dungeonMap(dun);
    expect(dMap).toContain("dungeon-map");
    expect(dMap).toContain("dungeon-map-link-wall");
    expect(dMap).not.toContain("dungeon-map-legend");
    expect(dMap).toContain("#e8b648"); // 07.5 포인트 색 아이콘·현재 방 강조
  });
});
