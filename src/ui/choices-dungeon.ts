// 던전 갈림길 화면의 선택지: 방 단서와 나가기. 단서는 스포일러를 막으려고 모두 같은 통로 아이콘이다.

import { DUNGEON_TEXT } from "../content/text";
import { currentRoom, roomDoor, type Dungeon } from "../core/dungeon";
import type { Handlers } from "./ui-state";
import type { ChoiceList } from "./widgets";

export function dungeonChoices({ add, note }: ChoiceList, d: Dungeon, flags: readonly string[], heavy: boolean, h: Handlers): void {
  const room = currentRoom(d);
  if (room.kind === "shelter" && !room.shelterUsed) add("화덕에 불을 피우고 쉰다", () => h.play((g) => g.restDungeon()), false, "camp");
  if (room.settled && room.chest === "trapped") {
    note(DUNGEON_TEXT.trap);
    add("덫을 해체해 궤짝을 연다", () => h.play((g) => g.openDungeonChest()), false, "sneak");
    add("궤짝을 포기하고 돌아간다", () => h.play((g) => g.abandonDungeonChest()), false, "back");
    return;
  }
  if (room.settled && room.chest) add("궤짝을 연다", () => h.play((g) => g.openDungeonChest()), false, "dungeon");
  room.children.forEach((id, i) => {
    const visited = d.rooms[id].visited;
    const { hint } = roomDoor(d, id, flags);
    add(visited ? `${hint} <span class="dim">(지나온 방)</span>` : hint, () => h.play((g) => g.enterRoom(i)), heavy && !visited, "dungeon");
  });
  if (room.parent === null) add("입구 밖으로 나간다", () => h.play((g) => g.leaveDungeon()), false, "back");
  else add("직전 방으로 돌아간다", () => h.play((g) => g.backRoom()), false, "back");
}
