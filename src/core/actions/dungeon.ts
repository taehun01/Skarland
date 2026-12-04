// 던전에서 이동하고 방 사건, 쉼터, 궤짝, 우두머리를 처리한다.

import { BATTLE_TEXT } from "../../content/combat";
import { CAMP_TEXT, DUNGEON_TEXT, PLACE_TEXT } from "../../content/explore";
import { BOSSES } from "../../data/bosses";
import { eventById } from "../../data/events/registry";
import { itemDef } from "../../data/items";
import { placeById, placeChief } from "../../data/places";
import { chiefOf, REGIONS } from "../../data/regions";
import type { Battle } from "../combat/battle";
import { activeClues } from "../world/clues";
import { onDungeonEnter, onDungeonRoom } from "../world/companion-ops";
import { currentRoom, newDungeon, newPlace, rollChest, rollReward, roomDoor, TRAP_DAMAGE } from "../explore/dungeon";
import { makeEnemy, startBattle } from "../combat/enemy";
import { mark } from "../world/flags";
import { leaveToRoad } from "../flow";
import { openEvent } from "./event";
import { CAMPFIRE_HEAL, CAMPFIRE_RESOURCE } from "./road";
import { enterSaga } from "./story";
import { regen } from "../character/player";
import { logPast, onChief, onPlaceChief } from "../world/quests";
import { atFork, blocked, checkDeath, markBeat, noteClue, noteDeceived, practice, tier, walk, type Run } from "../run";
import { sneakChance } from "../character/skills";
import { advanceClock, CAMP_STEPS, isNight } from "../explore/time";
import { changeWeather } from "../explore/weather";

export interface DungeonActions {
  /** 현재 방에서 index 번째 문으로 간다. */
  enterRoom(index: number): void;
  backRoom(): void;
  leaveDungeon(): void;
  restDungeon(): void;
  openDungeonChest(): void;
  abandonDungeonChest(): void;
}

export function enterDungeon(run: Run, placeId?: string) {
  const { state, rng } = run;
  if (placeId) {
    const place = placeById(placeId);
    const d = newPlace(placeId, state.flags, rng);
    state.dungeon = d;
    state.story = d.hollow ? [PLACE_TEXT.hollowEnter(place.name)] : [...place.enter];
    state.story.push(...onDungeonEnter(state, place.region, rng));
    return;
  }
  state.dungeon = newDungeon(rng, state.here, state.flags, state.seenEvents, state.step);
  state.story = [...REGIONS[state.here].dungeon.enter, ...onDungeonEnter(state, state.here, rng)];
}

export function roomDone(run: Run) {
  const { state } = run;
  const room = currentRoom(state.dungeon!);
  room.settled = true;
  if (room.finishesPlace) return placeChiefDone(run);
  if (room.chest) state.story.push(room.chest === "trapped" ? DUNGEON_TEXT.trap : DUNGEON_TEXT.chest);
}

function startChief(run: Run) {
  const { state, p } = run;
  const d = state.dungeon!;
  const fixed = d.place ? placeChief(placeById(d.place), state.flags) : undefined;
  const regional = chiefOf(d.region, state.flags);
  const chief = fixed?.enemy ?? regional;
  state.battle = { enemy: makeEnemy(chief, p.level, true), chief: true };
  if (!fixed || fixed.sneak) state.battle.opening = true;
  state.story.push(...(fixed?.intro ?? regional.intro));
  const hint = BOSSES[chief.id]?.hint;
  if (hint) state.story.push(hint);
}

/** 달아난 적은 처음 만난 방에 남고, 직전 방으로 물러난다. */
export function retreatFromBattle(run: Run, battle: Battle) {
  const { state } = run;
  const d = state.dungeon!;
  const room = currentRoom(d);
  room.encounter = battle;
  d.current = room.parent!;
  state.story.push(DUNGEON_TEXT.retreat);
}

/** 고정 장소의 우두머리전이 끝났다. 이기면 정해진 보상과 표식, 끝 장면이 있으면 그것을 연다 */
function placeChiefDone(run: Run) {
  const { state, p } = run;
  const d = state.dungeon!;
  const place = placeById(d.place!);
  const c = placeChief(place, state.flags);
  const clues = activeClues(state.flags);
  const item = place.reward.item;
  p.gold += place.reward.gold;
  if (item) p.bag.push(item);
  const name = item ? itemDef(item).name : null;
  if (c) state.story.push(c.won);
  state.story.push(place.chest && name ? DUNGEON_TEXT.reward(place.reward.gold, name) : PLACE_TEXT.got(place.reward.gold, name));
  if (c) onPlaceChief(state, c.enemy);
  mark(state.flags, ...place.done);
  logPast(state, place.log);
  if (place.saga) {
    // 메인 이야기의 끝 장면은 고정 장면 틀로 (03 G8)
    markBeat(run);
    d.ending = true;
    enterSaga(run, place.saga, state.story, clues);
    return;
  }
  if (place.ending) {
    markBeat(run);
    d.ending = true;
    openEvent(run, eventById(place.ending), state.story);
    return;
  }
  noteClue(run, clues);
  markBeat(run);
  state.story.push(c ? PLACE_TEXT.shortcut : PLACE_TEXT.out);
  leaveToRoad(run);
}

export function chiefDone(run: Run) {
  const { state, p, rng } = run;
  const d = state.dungeon!;
  if (d.place) return placeChiefDone(run);
  const { gold, item } = rollReward(rng, tier(run));
  const chief = chiefOf(d.region, state.flags);
  p.gold += gold;
  p.bag.push(item);
  state.story.push(chief.won, DUNGEON_TEXT.treasure, DUNGEON_TEXT.reward(gold, itemDef(item).name), ...onChief(state, d.region, chief));
  markBeat(run);
  state.story.push(DUNGEON_TEXT.out);
  leaveToRoad(run);
}

export function dungeonActions(run: Run): DungeonActions {
  const { state, p, rng, weatherRng } = run;
  const canMove = () => !state.dead && atFork(run);

  function backRoom() {
    if (!canMove()) return;
    const d = state.dungeon!;
    const parent = currentRoom(d).parent;
    if (parent === null) return;
    d.current = parent;
    state.story = [DUNGEON_TEXT.back];
  }

  return {
    enterRoom(index) {
      if (!canMove()) return;
      const d = state.dungeon!;
      const id = currentRoom(d).children[index];
      const room = d.rooms[id];
      if (!room || (!room.visited && blocked(run))) return;
      d.current = id;
      if (room.visited) {
        if (room.encounter) {
          state.battle = room.encounter;
          delete room.encounter;
          state.story = [DUNGEON_TEXT.enemyRemains(state.battle.enemy.name)];
        } else {
          state.story = [DUNGEON_TEXT.revisit];
        }
        return;
      }

      room.visited = true;
      const wasNight = isNight(state);
      walk(run);
      if (wasNight !== isNight(state)) changeWeather(state, weatherRng, d.region, true);
      switch (room.kind) {
        case "chief":
          state.story = [];
          startChief(run);
          break;
        case "battle":
          state.battle = startBattle(rng, d.region, p.level);
          state.story = [BATTLE_TEXT.spot(state.battle.enemy.name)];
          break;
        case "event": {
          const door = roomDoor(d, id, state.flags);
          room.hint = door.hint;
          room.eventId = door.eventId;
          openEvent(run, eventById(door.eventId!));
          break;
        }
        case "shelter":
          state.story = [DUNGEON_TEXT.shelter, ...onDungeonRoom(state, rng)];
          roomDone(run);
          break;
        case "empty":
          state.story = [DUNGEON_TEXT.empty, ...onDungeonRoom(state, rng)];
          roomDone(run);
          break;
      }
      if (room.deceives) noteDeceived(run);
    },
    backRoom,
    leaveDungeon() {
      if (!canMove() || currentRoom(state.dungeon!).parent !== null) return;
      state.story = [state.dungeon!.hollow ? PLACE_TEXT.hollowOut : DUNGEON_TEXT.leave];
      leaveToRoad(run);
    },
    restDungeon() {
      if (!canMove()) return;
      const room = currentRoom(state.dungeon!);
      if (room.kind !== "shelter" || room.shelterUsed) return;
      room.shelterUsed = true;
      const heal = Math.min(p.maxHp - p.hp, Math.ceil(p.maxHp * CAMPFIRE_HEAL));
      const stGain = Math.min(p.maxSt - p.st, Math.ceil(p.maxSt * CAMPFIRE_RESOURCE));
      const mpGain = Math.min(p.maxMp - p.mp, Math.ceil(p.maxMp * CAMPFIRE_RESOURCE));
      p.hp += heal;
      regen(p, stGain, mpGain);
      const wasNight = isNight(state);
      state.clock = advanceClock(state.clock, CAMP_STEPS);
      if (wasNight !== isNight(state)) changeWeather(state, weatherRng, state.dungeon!.region, true);
      state.story = [CAMP_TEXT.campfire(heal, stGain, mpGain)];
    },
    openDungeonChest() {
      if (!canMove()) return;
      const room = currentRoom(state.dungeon!);
      if (!room.settled || !room.chest) return;
      const trapped = room.chest === "trapped";
      delete room.chest;
      state.story = [];
      if (trapped) {
        const safe = rng.next() < sneakChance(p);
        if (!safe) p.hp -= TRAP_DAMAGE;
        state.story.push(safe ? DUNGEON_TEXT.disarmed : DUNGEON_TEXT.trapHit(TRAP_DAMAGE));
        practice(run, "sneak", safe ? 3 : 1);
        if (checkDeath(run)) return;
      }
      const { gold, item } = rollChest(rng, room.depth, tier(run));
      p.gold += gold;
      p.bag.push(item);
      state.story.push(DUNGEON_TEXT.reward(gold, itemDef(item).name));
    },
    abandonDungeonChest() {
      if (!canMove()) return;
      const room = currentRoom(state.dungeon!);
      if (!room.settled || room.chest !== "trapped") return;
      delete room.chest;
      backRoom();
      state.story = [DUNGEON_TEXT.abandon];
    },
  };
}
