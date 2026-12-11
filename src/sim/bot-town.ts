// 시뮬레이션 봇의 마을·브라더후드 회관·상점·경로 선택 로직.

import { innPrice } from "../core/actions/town";
import { buyPrice } from "../core/character/items";
import { loadOf } from "../core/character/player";
import { distance, neighbors } from "../core/explore/travel";
import type { Game } from "../core/game";
import type { Rng } from "../core/infra/rng";
import { canUse, hallEvents, RANK_ARMORY, RANK_FREE_REST } from "../core/world/brotherhood";
import { needsRest, townAction } from "../core/world/companion-ops";
import { MAX_QUESTS } from "../core/world/quests";
import { townEvents } from "../data/events/registry";
import { itemDef } from "../data/items";
import { SAGA_ENTRIES } from "../data/main";
import { knownPlaces, placeDone } from "../data/places";
import { meets } from "../shared/flags";
import type { ItemId, RegionId } from "../shared/ids";

export interface BotOptions {
  /** 이르사를 데리고 다니지 않는다 */
  noAlly?: boolean;
}

/** 마을: 여관 → 장비 정리 → 상점 → 룬 → 의뢰 → 떠나기. 한 번에 한 가지씩 한다 */
export function town(g: Game, rng: Rng, opts: BotOptions) {
  const s = g.state;
  const p = s.player;
  const flags = visit(s);
  // 동료: 데리고 다닌다 (noAlly 면 두고 다닌다)
  const act = townAction(s);
  if (act && !flags.ally && (opts.noAlly ? act === "send" : act !== "send")) {
    flags.ally = true;
    return g.companion();
  }
  if ((p.hp < p.maxHp * 0.8 || needsRest(s)) && p.gold >= innPrice(p.level) && !flags.slept) {
    flags.slept = true;
    return g.inn();
  }
  // 더 좋은 장비가 짐에 있으면 낀다
  const better = p.bag.findIndex((id) => {
    const d = itemDef(id);
    if (d.kind === "weapon") return d.atk! > (p.weapon ? itemDef(p.weapon).atk! : 0);
    if (d.kind === "armor") return d.def! > (p.armor ? itemDef(p.armor).def! : 0) && (!d.heavy || p.race !== "wolfblood");
    return false;
  });
  if (better >= 0) return g.equip(better);
  if (!flags.shopped) {
    flags.shopped = true;
    return g.openShop();
  }
  if (!flags.runes && p.gold > 60) {
    flags.runes = true;
    return g.openRunes();
  }
  // 사슬의 마을 장면이 있으면 찾아간다 (03 G3)
  const scene = townEvents(s.at, s.flags)[0];
  if (scene && !flags.visited) {
    flags.visited = true;
    return g.visit(scene.id);
  }
  // 메인 이야기의 다음 장면 (03 G8)
  const saga = SAGA_ENTRIES.find((e) => e.town === s.at && meets(e, s.flags));
  if (saga) return g.beginSaga(saga.id);
  // 형제단 회관 (뼈울타리): 한 번 들른다
  if (s.at === "bones" && !flags.hall) {
    flags.hall = true;
    return g.openHall();
  }
  // 찾은 숨은 장소 가운데 아직 다 안 본 곳이 있으면 곁길로 (몸이 성할 때)
  const spot = knownPlaces(s.at, s.flags).find((pl) => !placeDone(pl, s.flags));
  if (spot && !flags.side && p.hp >= p.maxHp * 0.8) {
    flags.side = true;
    return g.sidetrip(spot.id);
  }
  if (s.quests.length < MAX_QUESTS && s.board.length > 0) {
    // 배달은 가까운 곳, 처치·던전은 아무거나
    const i = s.board.findIndex((q) => q.kind !== "deliver" || distance(s.at, q.region) <= 14);
    if (i >= 0) return g.takeQuest(i);
  }
  g.depart(nextTown(s.at, s, rng));
}

/** 형제단 회관: 할 일(장면)을 묻고, 다쳤으면 숙소에서 쉬고, 봉분지기면 무기고를 본 뒤 나선다 */
export function hall(g: Game) {
  const s = g.state;
  const p = s.player;
  const v = visit(s);
  const scene = hallEvents(s).find((e) => !v.halls.includes(e.id));
  if (scene) {
    v.halls.push(scene.id);
    return g.visit(scene.id);
  }
  if (canUse(s, RANK_FREE_REST) && (p.hp < p.maxHp || needsRest(s)) && !v.hallRest) {
    v.hallRest = true;
    return g.hallRest();
  }
  if (canUse(s, RANK_ARMORY) && !v.armory) {
    v.armory = true;
    return g.hallArmory();
  }
  g.leaveHall();
}

/** 의뢰가 가리키는 곳 쪽으로, 없으면 아무 이웃으로 */
function nextTown(at: RegionId, s: Game["state"], rng: Rng): RegionId {
  const targets: RegionId[] = [];
  for (const q of s.quests) {
    if (q.kind === "deliver") targets.push(q.region);
    else if (q.progress >= (q.kind === "hunt" ? q.count! : 1)) targets.push(q.giver);
    else targets.push(q.region);
  }
  const ns = neighbors(at);
  const goal = targets.find((t) => t !== at);
  if (goal) return ns.reduce((a, b) => (distance(b.to, goal) + b.steps < distance(a.to, goal) + a.steps ? b : a)).to;
  return rng.pick(ns).to;
}

/** 상점: 잡동사니·안 쓰는 장비를 팔고, 물약을 채우고, 살 수 있는 더 좋은 장비를 산다 */
export function shop(g: Game) {
  const s = g.state;
  const p = s.player;
  const sellable = p.bag.findIndex((id) => {
    const d = itemDef(id);
    if (d.kind === "junk") return true;
    if (d.kind === "weapon") return d.atk! <= (p.weapon ? itemDef(p.weapon).atk! : 0);
    if (d.kind === "armor") return d.def! <= (p.armor ? itemDef(p.armor).def! : 0);
    return false;
  });
  if (sellable >= 0) return g.sell(sellable);
  const potions = p.bag.filter((x) => x === "potion").length;
  const pot = s.shop!.stock.indexOf("potion");
  if (pot >= 0 && potions < 3 && p.gold >= buyPrice(p, itemDef("potion").price) + 10) return g.buy(pot);
  const gear = s.shop!.stock.findIndex((id: ItemId) => {
    const d = itemDef(id);
    const price = buyPrice(p, d.price);
    if (p.gold < price + 15) return false;
    if (d.kind === "weapon") return d.atk! > (p.weapon ? itemDef(p.weapon).atk! : 0);
    if (d.kind === "armor") {
      const heavyOk = !d.heavy || p.race !== "wolfblood";
      return heavyOk && d.def! > (p.armor ? itemDef(p.armor).def! : 0) && loadOf(p) + d.weight <= p.carry;
    }
    return false;
  });
  if (gear >= 0) return g.buy(gear);
  g.leaveShop();
}

/** 마을에 머무는 동안 한 일 (같은 마을 방문 안에서만 기억) */
interface Visit {
  key: string;
  slept: boolean;
  shopped: boolean;
  runes: boolean;
  visited: boolean;
  ally: boolean;
  hall: boolean;
  side: boolean;
  halls: string[];
  hallRest: boolean;
  armory: boolean;
}
const visits = new WeakMap<object, Visit>();
function visit(s: Game["state"]) {
  const key = `${s.at}:${s.questSeq}`; // 마을에 닿을 때마다 게시판이 새로 붙어 questSeq 가 바뀐다
  let v = visits.get(s);
  if (!v || v.key !== key) {
    v = { key, slept: false, shopped: false, runes: false, visited: false, ally: false, hall: false, side: false, halls: [], hallRest: false, armory: false };
    visits.set(s, v);
  }
  return v;
}

