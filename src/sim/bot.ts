// 밸런스 시뮬레이션용 봇(전투·길·던전·이벤트 의사결정). 마을·회관·상점은 sim/bot-town.ts.

import { AMBUSH_COST, FLEE_COST, POWER_COST } from "../core/combat/battle";
import { bossOf } from "../core/combat/boss-turn";
import { sceneCtx, trickOf } from "../core/combat/scene-odds";
import { buyPrice } from "../core/character/items";
import { wovenOf } from "../core/character/letters";
import { overloaded } from "../core/character/player";
import { pendingLevels, sneakChance } from "../core/character/skills";
import { currentRoom, TRAP_DAMAGE, type Dungeon } from "../core/explore/dungeon";
import { isNight } from "../core/explore/time";
import type { Game } from "../core/game";
import type { Rng } from "../core/infra/rng";
import { canChoose, shownOptions } from "../core/world/events";
import { meets } from "../core/world/flags";
import { eventById } from "../data/events/registry";
import { itemDef } from "../data/items";
import { sagaScene } from "../data/main";
import { RUNES } from "../data/runes";
import { hall, shop, town } from "./bot-town";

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
    // 아이스엘프는 마력, 나머지는 체력·기력을 번갈아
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
