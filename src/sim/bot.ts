// 밸런스 시뮬레이션용 봇 (F8). 화면 없이 게임 로직만 돌린다.
// "무난하게 하는 플레이어"를 흉내 낸다: 다치면 쉬고, 의뢰를 맡아 그쪽으로 가고, 잡동사니는 팔고, 더 좋은 장비는 낀다.
// 봇의 판단은 일부러 단순하다. 숫자를 맞출 기준선이지 최선의 플레이가 아니다.
// 동료 (03 G7): 이르사가 합류하면 늘 데리고 다니고, 권한 것을 가끔(FOLLOW) 따른다. 떠나면 그 마을에 들를 때 찾아간다.
//   noAlly 면 합류하자마자 마을에 두고 다닌다 (동료 없는 판과 비교하려고).
// 숨은 장소 (03 G5): 찾은 곳 가운데 아직 다 안 본 곳이 있으면 몸이 성할 때 곁길로 다녀온다.
// 세력 (03 G6): 뼈울타리에 들르면 회관에 들어가 할 일을 묻고, 다쳤으면 숙소(공짜)에서 쉬고, 봉분지기면 무기고도 본다.
// 메인 첫 장 (03 G8): 마을에 이야기 장면 버튼이 있으면 찾아가고, 장면에서는 아무거나 고른다 (이르사가 권하면 가끔 따른다).
// 옛 글자 (03 G9): 우두머리전이면 첫 턴에, 아니면 다쳤을 때 엮는다. 능력은 아무거나.

import { eventById, townEvents } from "../data/events/registry";
import { currentRoom, TRAP_DAMAGE, type Dungeon } from "../core/dungeon";
import { SAGA_ENTRIES, sagaScene } from "../data/main";
import { meets } from "../core/flags";
import { wovenOf } from "../core/letters";
import { knownPlaces, placeDone } from "../data/places";
import { canUse, hallEvents, RANK_ARMORY, RANK_FREE_REST } from "../core/brotherhood";
import { itemDef, type ItemId } from "../data/items";
import { RUNES } from "../data/runes";
import { AMBUSH_COST, bossOf, FLEE_COST, POWER_COST } from "../core/battle";
import { isNight } from "../core/time";
import { canChoose, shownOptions } from "../core/events";
import { needsRest, townAction } from "../core/companion";
import type { Game } from "../core/game";
import { innPrice } from "../core/play-town";
import { buyPrice } from "../core/items";
import { distance, neighbors } from "../core/travel";
import { loadOf, overloaded } from "../core/player";
import { MAX_QUESTS } from "../core/quests";
import { sceneCtx, trickOf } from "../core/scene";
import { pendingLevels, sneakChance } from "../core/skills";
import type { Rng } from "../core/rng";
import type { RegionId } from "../data/regions";

/** [임시값] 봇이 이르사가 권한 것을 따를 확률 */
const FOLLOW = 0.4;

export interface BotOptions {
  /** 이르사를 데리고 다니지 않는다 */
  noAlly?: boolean;
}

/** 지금 화면에서 한 번 움직인다 */
export function botStep(g: Game, rng: Rng, opts: BotOptions = {}) {
  const s = g.state;
  const p = s.player;
  const hpRate = p.hp / p.maxHp;

  if (pendingLevels(p) > 0 && !s.battle && !s.event) {
    // 눈요정은 마력, 나머지는 체력·기력을 번갈아
    const stat = p.race === "snowelf" ? (p.level % 2 ? "mp" : "hp") : p.level % 2 ? "hp" : "st";
    g.levelUp(stat);
    return;
  }

  if (s.battle) {
    const b = s.battle;
    if (b.scene) {
      // 장면 싸움 (05 S1): 확률은 보지 않고, 사람이 볼 수 있는 것(체력·기력·마력·은신)으로 고른다
      const c = sneakChance(p, isNight(s));
      const heal = p.runes.indexOf("heal");
      const fire = p.runes.findIndex((r) => r === "fire" || r === "frost");
      const potion = p.bag.indexOf("potion");
      const canHeal = heal >= 0 && p.mp >= RUNES.heal.cost;
      if (b.scene === 2) {
        if (hpRate < 0.2 && p.st >= FLEE_COST) g.act("flee");
        else if (hpRate < 0.4 && canHeal) g.act("spell", heal);
        else if (hpRate < 0.4 && potion >= 0) g.act("item", potion);
        else g.act("press");
        return;
      }
      // 넷째 줄 (05 S2): 조건형은 늘, 대가형은 낼 만할 때, 판정형은 다쳤을 때
      const trick = trickOf(b, p, sceneCtx(s));
      const t = trick?.usable ? trick.trick : null;
      // 처치 의뢰 대상이면 지나가지 않는다
      const hunted = s.quests.some((q) => q.kind === "hunt" && q.enemy === b.enemy.id && q.progress < (q.count ?? 0));
      const worth =
        t !== null &&
        !(hunted && t.end === "passed") &&
        (t.kind === "cond" ||
          (t.kind === "cost" && (t.pay?.item !== undefined || (t.pay?.gold ?? 0) * 4 <= p.gold || (t.pay?.st ?? 0) + AMBUSH_COST <= p.st)) ||
          (t.kind === "check" && hpRate < 0.6));
      if (worth) g.act("trick");
      else if (b.opening && hpRate < 0.5 && c > 0.4) g.act("sneak");
      else if (!b.opening && hpRate < 0.25 && p.st >= FLEE_COST) g.act("flee");
      else if (hpRate < 0.4 && canHeal) g.act("spell", heal);
      else if (b.opening && c >= 0.5 && p.st >= AMBUSH_COST) g.act("ambush");
      else if (fire >= 0 && p.mp >= RUNES[p.runes[fire]].cost + RUNES.heal.cost) g.act("spell", fire);
      else g.act("fight");
      return;
    }
    if (b.opening) {
      const c = sneakChance(p, isNight(s));
      if (!b.chief && hpRate < 0.5 && c > 0.5) g.act("sneak");
      else if (c >= 0.5 && p.st >= AMBUSH_COST) g.act("ambush");
      else g.act("fight");
      return;
    }
    // 옛 글자: 우두머리면 바로, 아니면 다쳤을 때 (싸움마다 한 번)
    const woven = wovenOf(s.flags);
    if (woven.length && !b.word && (b.chief || hpRate < 0.5)) return g.act("word", rng.int(0, woven.length - 1));
    const heal = p.runes.indexOf("heal");
    const fire = p.runes.findIndex((r) => r === "fire" || r === "frost");
    const potion = p.bag.indexOf("potion");
    // 우두머리가 큰 기술을 예고했다 (05 S3): 서리로 꺾거나, 몸을 굳히는 것이 아니면 막는다
    const frost = p.runes.indexOf("frost");
    if (b.charge && bossOf(b)?.move !== "brace") {
      if (frost >= 0 && p.mp >= RUNES.frost.cost) return g.act("spell", frost);
      if (bossOf(b)?.move !== "summon") return g.act("guard");
    }
    if (hpRate < 0.4 && heal >= 0 && p.mp >= RUNES.heal.cost) g.act("spell", heal);
    else if (hpRate < 0.3 && potion >= 0) g.act("item", potion);
    else if (hpRate < 0.2 && p.st >= FLEE_COST && !b.chief) g.act("flee");
    else if (fire >= 0 && p.mp >= RUNES[p.runes[fire]].cost + RUNES.heal.cost) g.act("spell", fire);
    else if (p.st >= POWER_COST) g.act("power");
    else g.act("attack");
    return;
  }

  if (!s.event && overloaded(p)) {
    // 가장 싼 잡동사니(무게당 값)부터 버린다. 배달 물건은 버리지 않는다
    const order = p.bag
      .map((id, i) => ({ id, i, v: itemDef(id).price / itemDef(id).weight }))
      .filter((x) => itemDef(x.id).kind !== "quest")
      .sort((a, b) => a.v - b.v);
    if (order.length) g.drop(order[0].i);
    else g.drop(0);
    return;
  }

  if (s.event) {
    const ev = eventById(s.event.id);
    const options = ev.options;
    const ok = shownOptions(ev, s.flags).filter((i) => canChoose(options[i], p));
    // 이르사가 권하면 가끔 따른다
    const pick = ev.irsa?.pick;
    if (s.companion?.mode === "with" && pick !== undefined && ok.includes(pick) && rng.next() < FOLLOW) return g.answer(pick);
    // 다쳤으면 마지막(지나가기), 아니면 아무거나
    g.answer(hpRate < 0.35 ? ok[ok.length - 1] : rng.pick(ok));
    return;
  }
  if (s.saga) {
    const sc = sagaScene(s.saga.scene);
    const ok = sc.options.map((_, i) => i).filter((i) => meets(sc.options[i].when, s.flags));
    const pick = sc.irsa?.pick;
    if (s.companion?.mode === "with" && pick !== undefined && ok.includes(pick) && rng.next() < FOLLOW) return g.sagaChoose(pick);
    return g.sagaChoose(rng.pick(ok));
  }
  if (s.camp) return g.rest();
  if (s.shop) return shop(g);
  if (s.hall) return hall(g);
  if (s.runeShop) {
    const want = (["fire", "frost"] as const).find((r) => !p.runes.includes(r) && p.gold >= buyPrice(p, RUNES[r].price) + 30);
    if (want) g.learnRune(want);
    else g.leaveRunes();
    return;
  }
  if (s.dungeon) {
    const d = s.dungeon;
    const room = currentRoom(d);
    if (room.kind === "shelter" && !room.shelterUsed && (hpRate < 0.9 || p.st < p.maxSt || p.mp < p.maxMp)) return g.restDungeon();
    if (room.settled && room.chest) {
      if (room.chest === "trapped" && p.hp <= TRAP_DAMAGE * 2) return g.abandonDungeonChest();
      return g.openDungeonChest();
    }
    if (hpRate >= 0.55) {
      const doors = room.children.map((id, index) => ({ id, index })).filter(({ id }) => canExplore(d, id));
      if (doors.length) {
        // 고정 장소에서는 이야기 방을 나서기 전에 보이는 곁가지를 둘러본다.
        const side = d.place && doors.find(({ id }) => d.rooms[id].kind === "shelter" || d.rooms[id].chest);
        return g.enterRoom((side || rng.pick(doors)).index);
      }
    }
    return room.parent === null ? g.leaveDungeon() : g.backRoom();
  }
  if (s.travel) {
    const cs = s.choices;
    // 다쳤으면 쉴 곳·상인을 찾고 싸움·던전을 피한다. 멀쩡하면 아무거나 (던전은 넉넉할 때만)
    const safe = cs.findIndex((c) => c.hintKind === "rest" || c.hintKind === "shop");
    const calm = cs.findIndex((c) => c.hintKind !== "battle" && c.hintKind !== "dungeon");
    if (hpRate < 0.4 && p.mp >= RUNES.heal.cost) return g.cast(p.runes.indexOf("heal"));
    if (hpRate < 0.45) return g.choose(safe >= 0 ? safe : calm >= 0 ? calm : 0);
    // 강한 기척(정예, 05 S4)은 넉넉할 때만 맞선다
    const pool = cs
      .map((_, i) => i)
      .filter((i) => (cs[i].hintKind !== "dungeon" && !cs[i].elite) || hpRate > 0.75);
    return g.choose(rng.pick(pool.length ? pool : [0]));
  }
  town(g, rng, opts);
}

function canExplore(d: Dungeon, id: number): boolean {
  const room = d.rooms[id];
  return !room.visited || (!room.encounter && room.children.some((child) => canExplore(d, child)));
}

/** 마을: 여관 → 장비 정리 → 상점 → 룬 → 의뢰 → 떠나기. 한 번에 한 가지씩 한다 */
function town(g: Game, rng: Rng, opts: BotOptions) {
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
    const i = s.board.findIndex((q) => q.kind !== "deliver" || distance(s.at, q.region) <= 9);
    if (i >= 0) return g.takeQuest(i);
  }
  g.depart(nextTown(s.at, s, rng));
}

/** 형제단 회관: 할 일(장면)을 묻고, 다쳤으면 숙소에서 쉬고, 봉분지기면 무기고를 본 뒤 나선다 */
function hall(g: Game) {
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
function shop(g: Game) {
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
