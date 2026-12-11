// 던전에서 이동하고 방 사건, 쉼터, 궤짝, 우두머리를 처리한다.

import { BATTLE_TEXT } from "../../content/combat";
import { CAMP_TEXT, DUNGEON_TEXT, PLACE_TEXT } from "../../content/explore";
import { BOSSES } from "../../data/bosses";
import { eventById } from "../../data/events/registry";
import { itemDef } from "../../data/items";
import { placeById, placeChief } from "../../data/places";
import { chiefOf, REGIONS } from "../../data/regions";
import { mark } from "../../shared/flags";
import type { Battle } from "../../shared/state";
import { regen } from "../character/player";
import { sneakChance } from "../character/skills";
import { makeEnemy, startBattle } from "../combat/enemy";
import type { Run } from "../context";
import { currentRoom, newDungeon, newPlace, rollChest, rollReward, roomDoor, TRAP_DAMAGE } from "../explore/dungeon";
import { advanceClock, CAMP_STEPS, CAMPFIRE_HEAL, CAMPFIRE_RESOURCE, isNight } from "../explore/time";
import { changeWeather } from "../explore/weather";
import { nextStep } from "../flow";
import { atFork, blocked, checkDeath, noteClue, practice, rollDeceived, tier, walk } from "../run";
import { captureFrames, clearStory, emitReturn, emitSnapshotFrame, pushLine, pushLines, replayFrames } from "../timeline";
import { activeClues } from "../world/clues";
import { onDungeonEnter, onDungeonRoom } from "../world/companion-ops";
import { openEvent } from "../world/events";
import { logPast, onChief, onPlaceChief } from "../world/quests";
import { openSaga } from "../world/saga";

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
  clearStory(run);
  if (placeId) {
    const place = placeById(placeId);
    const d = newPlace(placeId, state.flags, rng);
    state.dungeon = d;
    pushLines(run, d.hollow ? [PLACE_TEXT.hollowEnter(place.name)] : place.enter);
    pushLines(run, onDungeonEnter(state, place.region, rng));
    return;
  }
  state.dungeon = newDungeon(rng, state.here, state.flags, state.seenEvents, state.step);
  pushLines(run, REGIONS[state.here].dungeon.enter);
  pushLines(run, onDungeonEnter(state, state.here, rng));
}

function roomDone(run: Run, fromScene = false) {
  const { state } = run;
  const room = currentRoom(state.dungeon!);
  room.settled = true;
  if (room.finishesPlace) return placeChiefDone(run);
  if (room.chest) {
    pushLine(run, room.chest === "trapped" ? DUNGEON_TEXT.trap : DUNGEON_TEXT.chest);
    return;
  }
  if (fromScene) emitReturn(run);
}

/** 장면(전투·이벤트)이 끝났다. 던전 안이면 방 하나를 지난 것이고, 아니면 다음 걸음 */
export function sceneDone(run: Run, fromScene = false) {
  if (run.state.dungeon) roomDone(run, fromScene);
  else nextStep(run, fromScene);
}

function startChief(run: Run) {
  const { state, p } = run;
  const d = state.dungeon!;
  const fixed = d.place ? placeChief(placeById(d.place), state.flags) : undefined;
  const regional = chiefOf(d.region, state.flags);
  const chief = fixed?.enemy ?? regional;
  state.battle = { enemy: makeEnemy(chief, p.level, true), chief: true };
  if (!fixed || fixed.sneak) state.battle.opening = true;
  pushLines(run, fixed?.intro ?? regional.intro);
  const hint = BOSSES[chief.id]?.hint;
  if (hint) pushLine(run, hint);
}

/** 달아난 적은 처음 만난 방에 남고, 직전 방으로 물러난다. */
export function retreatFromBattle(run: Run, battle: Battle) {
  const { state } = run;
  const d = state.dungeon!;
  const room = currentRoom(d);
  room.encounter = battle;
  d.current = room.parent!;
  pushLine(run, DUNGEON_TEXT.retreat);
}

/** 고정 장소의 우두머리전이 끝났다. 이기면 정해진 보상과 표식, 끝 장면이 있으면 그것을 연다 */
function placeChiefDone(run: Run) {
  const { state, p } = run;
  const d = state.dungeon!;
  const place = placeById(d.place!);
  const c = placeChief(place, state.flags);
  const clues = activeClues(state.flags);
  const item = place.reward.item;
  const name = item ? itemDef(item).name : null;
  if (c) pushLine(run, c.won);
  p.gold += place.reward.gold;
  if (item) p.bag.push(item);
  if (c) onPlaceChief(state, c.enemy);
  mark(state.flags, ...place.done);
  logPast(state, place.log);
  pushLine(run, place.chest && name ? DUNGEON_TEXT.reward(place.reward.gold, name) : PLACE_TEXT.got(place.reward.gold, name));
  if (place.saga) {
    // 메인 이야기의 끝 장면은 고정 장면 틀로 (03 G8)
    d.ending = true;
    openSaga(run, place.saga, true, clues);
    return;
  }
  if (place.ending) {
    d.ending = true;
    openEvent(run, eventById(place.ending), true);
    return;
  }
  noteClue(run, clues);
  state.dungeon = null;
  pushLine(run, c ? PLACE_TEXT.shortcut : PLACE_TEXT.out);
  nextStep(run);
}

export function chiefDone(run: Run) {
  const { state, p, rng } = run;
  const d = state.dungeon!;
  if (d.place) return placeChiefDone(run);
  const { gold, item } = rollReward(rng, tier(run));
  const chief = chiefOf(d.region, state.flags);
  pushLine(run, chief.won);
  pushLine(run, DUNGEON_TEXT.treasure);
  p.gold += gold;
  p.bag.push(item);
  pushLine(run, DUNGEON_TEXT.reward(gold, itemDef(item).name));
  pushLines(run, onChief(state, d.region, chief));
  state.dungeon = null;
  pushLine(run, DUNGEON_TEXT.out);
  nextStep(run);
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
    clearStory(run);
    pushLine(run, DUNGEON_TEXT.back);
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
        clearStory(run);
        if (room.encounter) {
          state.battle = room.encounter;
          delete room.encounter;
          pushLine(run, DUNGEON_TEXT.enemyRemains(state.battle.enemy.name));
        } else {
          pushLine(run, DUNGEON_TEXT.revisit);
        }
        return;
      }

      room.visited = true;
      const wasNight = isNight(state);
      walk(run);
      if (wasNight !== isNight(state)) changeWeather(state, weatherRng, d.region, true);
      const roomBase = run.hooks.onFrame ? structuredClone(state) : null;

      const roomFrames = captureFrames(run, () => {
        clearStory(run);
        switch (room.kind) {
          case "chief":
            startChief(run);
            break;
          case "battle":
            state.battle = startBattle(rng, d.region, p.level);
            pushLine(run, BATTLE_TEXT.spot(state.battle.enemy.name));
            break;
          case "event": {
            const door = roomDoor(d, id, state.flags);
            room.hint = door.hint;
            room.eventId = door.eventId;
            openEvent(run, eventById(door.eventId!));
            break;
          }
          case "shelter":
            pushLine(run, DUNGEON_TEXT.shelter);
            pushLines(run, onDungeonRoom(state, rng));
            roomDone(run);
            break;
          case "empty":
            pushLine(run, DUNGEON_TEXT.empty);
            pushLines(run, onDungeonRoom(state, rng));
            roomDone(run);
            break;
        }
      });

      const deceived = room.deceives ? rollDeceived(run) : null;
      if (deceived) {
        state.story.unshift(deceived);
        if (roomBase) emitSnapshotFrame(run, deceived, roomBase);
      }
      replayFrames(run, roomFrames);
    },
    backRoom,
    leaveDungeon() {
      if (!canMove() || currentRoom(state.dungeon!).parent !== null) return;
      const line = state.dungeon!.hollow ? PLACE_TEXT.hollowOut : DUNGEON_TEXT.leave;
      state.dungeon = null;
      clearStory(run);
      pushLine(run, line);
      nextStep(run);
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
      clearStory(run);
      pushLine(run, CAMP_TEXT.campfire(heal, stGain, mpGain));
    },
    openDungeonChest() {
      if (!canMove()) return;
      const room = currentRoom(state.dungeon!);
      if (!room.settled || !room.chest) return;
      const trapped = room.chest === "trapped";
      delete room.chest;
      clearStory(run);
      if (trapped) {
        const safe = rng.next() < sneakChance(p);
        if (!safe) p.hp -= TRAP_DAMAGE;
        pushLine(run, safe ? DUNGEON_TEXT.disarmed : DUNGEON_TEXT.trapHit(TRAP_DAMAGE));
        practice(run, "sneak", safe ? 3 : 1);
        if (checkDeath(run)) return;
      }
      const { gold, item } = rollChest(rng, room.depth, tier(run));
      p.gold += gold;
      p.bag.push(item);
      pushLine(run, DUNGEON_TEXT.reward(gold, itemDef(item).name));
    },
    abandonDungeonChest() {
      if (!canMove()) return;
      const room = currentRoom(state.dungeon!);
      if (!room.settled || room.chest !== "trapped") return;
      delete room.chest;
      const d = state.dungeon!;
      if (currentRoom(d).parent !== null) d.current = currentRoom(d).parent!;
      clearStory(run);
      pushLine(run, DUNGEON_TEXT.abandon);
    },
  };
}
