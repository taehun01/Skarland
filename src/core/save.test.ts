// 저장 (F6, core/save.ts): 쓰고 읽기, 옛 버전 옮기기, 깨진 저장 거르기, 이어 하기.

import { describe, expect, it } from "vitest";
import { newGame, resumeGame } from "./game";
import { innPrice } from "./play-town";
import { deserialize, SAVE_VERSION, serialize } from "./save";
import { reach, stepOnce } from "./testkit";
import type { GameState } from "./state";

/** 저장될 때마다 상태 사본을 모아 두는 판 */
function recorded(seed: number) {
  const saves: GameState[] = [];
  const g = newGame(seed, "northman", { onSave: (s) => saves.push(structuredClone(s)) });
  return { g, saves };
}

describe("저장 형식", () => {
  it("상태를 적고 다시 읽으면 같다", () => {
    const g = newGame(1);
    const file = deserialize(serialize(g.state, 1234))!;
    expect(file.version).toBe(SAVE_VERSION);
    expect(file.savedAt).toBe(1234);
    expect(file.state).toEqual(g.state);
  });

  it("옛 버전(v5) 저장은 clock 을 0(낮), weather 를 snow 로 고쳐 읽는다", () => {
    const g = newGame(1);
    const oldState = structuredClone(g.state) as Partial<GameState>;
    delete oldState.clock;
    delete oldState.weather;
    const v5 = JSON.stringify({ version: 5, savedAt: 99, state: oldState });
    const loaded = deserialize(v5)!;
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.state.clock).toBe(0);
    expect(loaded.state.weather).toBe("snow");
  });

  it("옛 버전(v7) 저장은 weather 를 snow 로 고쳐 읽는다", () => {
    const g = newGame(1);
    const oldState = structuredClone(g.state) as Partial<GameState>;
    delete oldState.weather;
    const v7 = JSON.stringify({ version: 7, savedAt: 101, state: oldState });
    const loaded = deserialize(v7)!;
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.state.weather).toBe("snow");
  });

  it("버전이 다르거나 깨진 저장은 읽지 않는다", () => {
    const g = newGame(1);
    const other = JSON.stringify({ version: SAVE_VERSION + 1, savedAt: 0, state: g.state });
    expect(deserialize(other)).toBeNull();
    expect(deserialize("{깨진")).toBeNull();
    expect(deserialize(null)).toBeNull();
    expect(deserialize(JSON.stringify({ version: SAVE_VERSION, savedAt: 0, state: { player: null } }))).toBeNull();
  });

  it("v6 던전 저장은 진행과 전리품을 유지하고 전투를 닫아 길 위로 돌려보낸다", () => {
    const { state } = reach("dungeon");
    const travel = { ...state.travel!, total: state.travel!.walked + 2 };
    const legacy = {
      ...state,
      travel,
      choices: [],
      dungeon: { region: state.here, rooms: 4, cleared: 1, choices: [] },
      battle: { chief: true },
      event: { id: "knight" },
    };
    const saved = deserialize(JSON.stringify({ version: 6, savedAt: 0, state: legacy }))!;
    const g = resumeGame(saved.state, 17);
    expect(g.state.dungeon).toBeNull();
    expect(g.state.battle).toBeNull();
    expect(g.state.event).toBeNull();
    expect(g.state.travel).toEqual(travel);
    expect(g.state.player).toEqual(state.player);
    expect(g.state.step).toBe(state.step);
    expect(g.state.flags).toEqual(state.flags);
    expect(g.state.choices.length).toBeGreaterThan(0);
  });
});

describe("자동 저장", () => {
  it("마을에 닿으면 저장한다 (처음 서리항 도착 포함)", () => {
    const { g, saves } = recorded(2);
    expect(saves.length).toBe(1);
    expect(saves[0].at).toBe("harbor");
    g.state.player.hp = g.state.player.maxHp = 999;
    g.depart("pines");
    for (let n = 0; n < 300 && g.state.travel; n++) stepOnce(g, n);
    expect(g.state.at).toBe("pines");
    expect(saves.length).toBe(2);
    expect(saves[1].at).toBe("pines");
    expect(saves[1].travel).toBeNull();
  });

  it("여관에서 자면 저장한다. 길 위에서는 저장하지 않는다", () => {
    const { g, saves } = recorded(3);
    g.state.player.gold = innPrice(1);
    g.state.player.hp = 1;
    g.inn();
    expect(saves.length).toBe(2);
    g.depart("pines");
    g.choose(0);
    expect(saves.length).toBe(2);
  });
});

describe("이어 하기", () => {
  it("저장된 상태 그대로 마을에서 다시 시작하고, 무작위는 새 시드로 굴린다", () => {
    const { g, saves } = recorded(4);
    g.state.player.gold = innPrice(1) + 77;
    g.inn();
    const saved = saves[saves.length - 1];
    // 죽을 때까지 진행
    g.depart("pines");
    for (let n = 0; n < 20000 && !g.state.dead; n++) stepOnce(g, n);
    expect(g.state.dead).toBe(true);

    const r = resumeGame(saved, 999, {}, true);
    expect(r.state.dead).toBe(false);
    expect(r.state.seed).toBe(999);
    expect(r.state.at).toBe(saved.at);
    expect(r.state.travel).toBeNull();
    expect(r.state.player).toEqual(saved.player);
    expect(r.state.story.length).toBeGreaterThan(0);
    // 저장본은 이어 해도 바뀌지 않는다 (다시 죽어도 같은 곳에서)
    r.depart("pines");
    expect(saved.travel).toBeNull();
  });

  it("같은 저장에서 다른 시드로 이어 하면 다른 일이 벌어진다", () => {
    const { saves } = recorded(5);
    const seen = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const r = resumeGame(saves[0], seed);
      r.depart("pines");
      seen.add(r.state.choices.map((c) => c.hint).join("|"));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("이어 한 판도 자동 저장한다", () => {
    const { saves } = recorded(6);
    const more: GameState[] = [];
    const r = resumeGame(saves[0], 7, { onSave: (s) => more.push(s) });
    r.state.player.gold = innPrice(1);
    r.inn();
    expect(more.length).toBe(1);
  });
});
