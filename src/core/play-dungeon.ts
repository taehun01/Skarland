// 던전 안 진행: 들어가기, 갈림길에서 방 고르기, 방을 지난 뒤, 우두머리 앞과 뒤, 나가기 (생성은 core/dungeon.ts).

import { BATTLE_TEXT, DUNGEON_TEXT, PLACE_TEXT } from "../content/text";
import { BOSSES } from "../data/bosses";
import { eventById } from "../data/events/registry";
import { itemDef } from "../data/items";
import { placeById, placeChief } from "../data/places";
import { chiefOf, REGIONS } from "../data/regions";
import { activeClues } from "./clues";
import { EMPTY_ROOM_GOLD, hollowChoices, newDungeon, newPlace, placeChoices, rollReward, rollRoomChoices } from "./dungeon";
import { makeEnemy, startBattle } from "./enemy";
import { mark } from "./flags";
import { leaveToRoad } from "./flow";
import { openEvent } from "./play-event";
import { enterSaga } from "./play-story";
import { logPast, onChief, onPlaceChief } from "./quests";
import { atFork, blocked, markBeat, noteClue, noteDeceived, tier, walk, type Run } from "./run";

export interface DungeonActions {
  /** 던전 갈림길 index 번으로 들어간다. */
  enterRoom(index: number): void;
  /** 던전 갈림길 화면에서 밖으로 나간다 (끝 보상 없음). */
  leaveDungeon(): void;
}

/** 길 위에서 던전 입구를 골랐다. placeId 가 있으면 그 고정 장소, 없으면 지금 지역 던전 */
export function enterDungeon(run: Run, placeId?: string) {
  const { state, rng } = run;
  if (placeId) {
    state.dungeon = newPlace(placeId, state.flags);
    state.story = [...placeById(placeId).enter];
    return;
  }
  const dg = REGIONS[state.here].dungeon;
  state.dungeon = newDungeon(rng, state.here, state.flags);
  state.story = [...dg.enter];
}

/** 던전 방 하나를 지났다. 방을 다 지났으면 우두머리, 아니면 다음 갈림길 */
export function roomDone(run: Run) {
  const { state, p, rng } = run;
  const d = state.dungeon!;
  d.cleared++;
  if (d.cleared < d.rooms) {
    d.choices = d.hollow ? hollowChoices(rng) : d.place ? placeChoices(d.place, d.cleared, state.flags) : rollRoomChoices(rng, state.flags);
    state.story.push(DUNGEON_TEXT.next(d.cleared));
    return;
  }
  d.choices = [];
  if (d.hollow) {
    // 다 본 숨은 장소: 우두머리도 보상도 없이 나온다
    markBeat(run);
    state.story.push(PLACE_TEXT.hollowOut);
    leaveToRoad(run);
    return;
  }
  if (d.place) {
    const c = placeChief(placeById(d.place), state.flags);
    // 지키는 것이 없는 장소는 마지막 방 뒤에 바로 끝
    if (!c) return placeChiefDone(run, true);
    markBeat(run);
    state.battle = { enemy: makeEnemy(c.enemy, p.level, true), chief: true };
    if (c.sneak) state.battle.opening = true;
    state.story.push(...c.intro);
    const ph = BOSSES[c.enemy.id]?.hint;
    if (ph) state.story.push(ph);
    return;
  }
  const chief = chiefOf(d.region, state.flags);
  markBeat(run);
  // 우두머리는 몰래 지나갈 수 없지만, 아직 나를 못 봤으니 기습은 할 수 있다
  state.battle = { enemy: makeEnemy(chief, p.level, true), chief: true, opening: true };
  state.story.push(...chief.intro);
  // 우두머리의 약점을 넌지시 알려 준다 (05 S3)
  const hint = BOSSES[chief.id]?.hint;
  if (hint) state.story.push(hint);
}

/** 고정 장소의 우두머리전이 끝났다. 이기면 정해진 보상과 표식, 끝 장면이 있으면 그것을 연다 */
function placeChiefDone(run: Run, won: boolean) {
  const { state, p } = run;
  const d = state.dungeon!;
  const place = placeById(d.place!);
  if (!won) {
    state.story.push(DUNGEON_TEXT.fledChief);
    markBeat(run);
    leaveToRoad(run);
    return;
  }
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
  state.story.push(PLACE_TEXT.out);
  leaveToRoad(run);
}

/** 우두머리전이 끝났다. 이겼으면 궤짝을 열고, 달아났으면 빈손으로 나온다. 어느 쪽이든 길로 돌아간다 */
export function chiefDone(run: Run, won: boolean) {
  const { state, p, rng } = run;
  const d = state.dungeon!;
  if (d.place) return placeChiefDone(run, won);
  if (won) {
    const { gold, item } = rollReward(rng, tier(run));
    const chief = chiefOf(d.region, state.flags);
    p.gold += gold;
    p.bag.push(item);
    state.story.push(chief.won, DUNGEON_TEXT.treasure, DUNGEON_TEXT.reward(gold, itemDef(item).name), ...onChief(state, d.region, chief));
    markBeat(run);
    state.story.push(DUNGEON_TEXT.out);
  } else {
    state.story.push(DUNGEON_TEXT.fledChief);
    markBeat(run);
  }
  leaveToRoad(run);
}

export function dungeonActions(run: Run): DungeonActions {
  const { state, p, rng } = run;
  return {
    enterRoom(index) {
      if (state.dead || !atFork(run)) return;
      const d = state.dungeon!;
      const room = d.choices[index];
      if (!room || blocked(run)) return;
      // 방 하나도 한 걸음으로 친다 (적이 강해지는 기준). 여행 걸음과 필드 since 는 건드리지 않는다
      walk(run);
      d.choices = [];
      switch (room.kind) {
        case "battle":
          state.battle = startBattle(rng, d.region, p.level);
          state.story = [BATTLE_TEXT.spot(state.battle.enemy.name)];
          break;
        case "event":
          openEvent(run, eventById(room.eventId!));
          break;
        case "empty": {
          const gold = rng.int(EMPTY_ROOM_GOLD[0], EMPTY_ROOM_GOLD[1]);
          p.gold += gold;
          state.story = [DUNGEON_TEXT.empty(gold)];
          roomDone(run);
        }
      }
      if (room.kind !== room.hintKind) noteDeceived(run);
    },

    leaveDungeon() {
      if (state.dead || !atFork(run) || blocked(run)) return;
      state.dungeon = null;
      state.story = [DUNGEON_TEXT.leave];
      leaveToRoad(run);
    },
  };
}
