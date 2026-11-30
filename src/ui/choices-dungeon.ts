// 던전 갈림길 화면의 선택지: 방 단서와 나가기. 단서는 스포일러를 막으려고 모두 같은 통로 아이콘이다.

import type { Dungeon } from "../core/dungeon";
import type { Handlers } from "./ui-state";
import type { ChoiceList } from "./widgets";

export function dungeonChoices({ add }: ChoiceList, d: Dungeon, heavy: boolean, h: Handlers): void {
  d.choices.forEach((c, i) => add(c.hint, () => h.play((g) => g.enterRoom(i)), heavy, "dungeon"));
  add(`나간다 <span class="dim">(보상 없이)</span>`, () => h.play((g) => g.leaveDungeon()), heavy, "back");
}
