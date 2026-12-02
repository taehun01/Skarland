// 테스트에서 판을 진행시키는 도우미. 게임 코드는 이 파일을 쓰지 않는다.
// 화면마다 무난한 행동 하나를 골라 한 번 움직인다. 규칙이 바뀌면 여기만 고치면 된다.

import { eventById } from "../data/events/registry";
import { currentRoom, roomDoor } from "../core/explore/dungeon";
import { sagaScene } from "../data/main";
import { meets, mark } from "../core/world/flags";
import { shownOptions } from "../core/world/events";
import { newGame, type Game } from "../core/game";
import { newPlayer, overloaded, type Player } from "../core/character/player";
import { createRng, type Rng } from "../core/infra/rng";
import type { RegionId } from "../data/regions";
import { neighbors } from "../core/explore/travel";
import { pendingLevels } from "../core/character/skills";
import type { SceneKind } from "../core/explore/choices";

/** 이벤트에서 지금 보이는 마지막 고를 거리 (길 이벤트는 늘 "지나간다", 조건 없음) */
export const lastOption = (g: Game) => {
  const shown = shownOptions(eventById(g.state.event!.id), g.state.flags);
  return shown[shown.length - 1];
};

/** 전투 한 번 진행: 장면이면 맞서거나(첫 화면) 밀어붙이고(둘째 화면), 턴제면 맞선 뒤 공격 */
export function fightOnce(g: Game) {
  const b = g.state.battle;
  if (b?.scene) g.act(b.scene === 2 ? "press" : "fight");
  else g.act(b?.opening ? "fight" : "attack");
}

/** 턴제 전투 시작 전 은신 고르기를 건너뛰고 맞선다 (이미 맞섰거나 장면 싸움이면 아무 일도 없다: 장면은 맞서면 끝난다) */
export function engage(g: Game) {
  if (g.state.battle?.opening && !g.state.battle.scene) g.act("fight");
}

/** 지금 싸움을 턴제로 바꿔 이미 맞선 상태로 둔다 (턴제 동작을 보는 테스트용) */
export function asTurns(g: Game) {
  const b = g.state.battle!;
  delete b.scene;
  delete b.opening;
}

/** 마을도 길 위 선택지도 아닌 장면 중인가 */
export const inScene = (g: Game) => {
  const s = g.state;
  return s.battle !== null || s.shop !== null || s.camp || s.event !== null || s.dungeon !== null || s.saga !== null;
};

export function nextDungeonDoor(g: Game) {
  const d = g.state.dungeon!;
  return roomDoor(d, currentRoom(d).children[0], g.state.flags);
}

export function exitDungeonStep(g: Game) {
  if (currentRoom(g.state.dungeon!).parent === null) g.leaveDungeon();
  else g.backRoom();
}

/**
 * 한 번 움직인다. 전투는 공격, 상점은 떠남, 쉴 곳은 모닥불, 이벤트는 지나감, 이야기 장면은 첫 고를 거리,
 * 던전 갈림길은 index 번 방, 길 위면 index 번 선택지, 마을이면 index 번 이웃으로 떠난다.
 */
export function stepOnce(g: Game, index = 0) {
  const s = g.state;
  if (s.dead) return;
  // 너무 무거우면 걷기 전에 짐을 앞에서부터 버린다
  if (!s.battle && !s.event && overloaded(s.player)) {
    while (overloaded(s.player) && s.player.bag.length) g.drop(0);
  }
  if (pendingLevels(s.player) > 0 && !s.battle && !s.event) g.levelUp("hp");
  else if (s.battle) fightOnce(g);
  else if (s.saga) g.sagaChoose(sagaScene(s.saga.scene).options.findIndex((o) => meets(o.when, s.flags)));
  else if (s.shop) g.leaveShop();
  else if (s.camp) g.rest();
  else if (s.event) g.answer(lastOption(g));
  else if (s.dungeon) {
    const room = currentRoom(s.dungeon);
    const i = room.children.findIndex((id) => !s.dungeon!.rooms[id].visited);
    if (i >= 0) g.enterRoom(i);
    else exitDungeonStep(g);
  }
  else if (s.travel) g.choose(index % s.choices.length);
  else {
    const n = neighbors(s.at);
    g.depart(n[index % n.length].to);
  }
}

/** 죽지 않게 체력을 크게 두고, 전리품이 쌓여도 걸을 수 있게 들 수 있는 무게도 크게 둔 판 */
export function sturdy(seed: number): Game {
  const g = newGame(seed);
  g.state.player.hp = g.state.player.maxHp = 9999;
  g.state.player.carry = 99999;
  return g;
}

/**
 * kind 장면이 벌어지는 선택지를 골라 그 장면 안에 들어선 판. 가는 길의 다른 일은 무난히 넘긴다.
 * 던전은 들어가지 않고 나온다 (kind 가 dungeon 이 아니면).
 */
export function reach(kind: SceneKind, seed = 1): Game {
  for (let s = seed; s < seed + 500; s++) {
    const g = sturdy(s);
    for (let n = 0; n < 300 && !g.state.dead; n++) {
      const st = g.state;
      if (st.travel && !inScene(g)) {
        const i = st.choices.findIndex((c) => c.kind === kind);
        g.choose(Math.max(0, i));
        if (i >= 0) {
          engage(g);
          if (g.state.battle || kind !== "battle") return g;
          break; // 턴제에서 맞서자마자 끝나는 일은 없지만, 혹시 끝났으면 다른 시드로
        }
      } else if (st.dungeon && !st.battle && !st.event) exitDungeonStep(g);
      else stepOnce(g);
    }
  }
  throw new Error(`${kind} 에 닿지 못함`);
}

/** 길 위 선택지 화면에 선 판 (출발 직후) */
export function onRoad(seed = 1): Game {
  const g = sturdy(seed);
  g.depart(neighbors(g.state.at)[0].to);
  return g;
}

/** 북방인 플레이어에 over 를 덮은 것 (테스트마다 필요한 수치만 준다) */
export const testPlayer = (over: Partial<Player> = {}): Player => ({ ...newPlayer("northman"), ...over });

/** next() 가 늘 x 인 난수. int·pick 도 바꿀 수 있고, 안 주면 시드 1 난수의 것을 쓴다 */
export const fixedRng = (x: number, over: Partial<Rng> = {}): Rng => ({ ...createRng(1), next: () => x, ...over });

/** 싸움이 끝날 때까지 친다 */
export function finishBattle(g: Game) {
  for (let n = 0; n < 200 && g.state.battle; n++) fightOnce(g);
}

/** region 마을에 있는 판 (표식을 바로 붙여 시작한다) */
export function atTown(region: RegionId, flags: string[] = [], seed = 1): Game {
  const g = sturdy(seed);
  g.state.at = region;
  g.state.here = region;
  mark(g.state.flags, ...flags);
  return g;
}

/** 마을에서 길을 나서 placeId 샛길이 보일 때까지 걷고 들어간다 (반쯤 걸으면 되돌아가 다시 찾는다) */
export function walkInto(g: Game, placeId: string) {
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
