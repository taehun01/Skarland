// 고정 장소 (03 G3, G5 숨은 장소도 이 틀을 쓴다). 무작위 던전과 달리 방과 우두머리, 보상이 정해져 있다.
// - 길 위: 조건(표식)이 맞으면 그 지역 걸음마다 단서 하나가 늘 붙는다 (속이지 않는다, core/choices.ts).
// - 방: 차례대로 지난다. 방마다 후보 장면(data/events/ 의 place: "scene") 중 표식이 맞는 첫 것이 벌어진다.
// - 우두머리: 후보 중 표식이 맞는 첫 것. sneak 이면 아직 나를 못 봤다 (기습 가능).
// - 끝: 우두머리를 쓰러뜨리면 보상과 표식(done), 그리고 끝 장면(ending)이 있으면 그것까지 보고 나온다.
// - 도중에 나가거나 우두머리에게서 달아나면 아무것도 남지 않고, 다시 올 수 있다.
// 숫자는 모두 [임시값]. 처리하는 쪽은 core/dungeon.ts, core/game.ts.

import type { FlagCond } from "../core/flags";
import type { RegionId } from "../core/types";
import { eventById } from "./events";
import type { EventDef } from "./events";
import type { ItemId } from "./items";
import type { EnemyDef } from "./regions";
import { meets } from "../core/flags";

export interface PlaceChief extends FlagCond {
  enemy: EnemyDef;
  intro: readonly string[];
  won: string;
  /** 아직 나를 못 봤다 (기습할 수 있다. 우두머리라 몰래 지나갈 수는 없다) */
  sneak?: boolean;
}

export interface PlaceDef extends FlagCond {
  id: string;
  name: string;
  region: RegionId;
  /** 길 위 단서 */
  hint: string;
  enter: readonly string[];
  /** 방마다 후보 장면 id. 표식이 맞는 첫 것 (맞는 게 없으면 마지막 것) */
  rooms: readonly (readonly string[])[];
  /** 후보 우두머리. 표식이 맞는 첫 것 (맞는 게 없으면 마지막 것) */
  chiefs: readonly PlaceChief[];
  reward: { gold: number; item: ItemId };
  /** 우두머리를 쓰러뜨리면 남는 표식 */
  done: readonly string[];
  /** 우두머리를 쓰러뜨리면 일지의 지난 일에 남는 줄 */
  log: string;
  /** 우두머리 뒤 끝 장면 id */
  ending?: string;
}

/** 소금 창고 두목 */
const KNUT: EnemyDef = { id: "smuggler_boss", name: "밀수꾼 두목 크누트", maxHp: 20, atk: 6, def: 1, gold: [8, 14], weight: 0 };

export const PLACES: readonly PlaceDef[] = [
  {
    // 서리항 첫 사슬 "귀한 집 살림 궤짝"의 끝 (docs/world/story.md). 토르발에게 길을 들어야 나온다
    id: "salt_store",
    name: "버려진 소금 창고",
    region: "harbor",
    needs: ["chest:torval"],
    without: ["chest:done"],
    hint: "해안 길에서 버려진 소금 창고로 빠지는 샛길",
    enter: [
      "샛길 끝, 파도에 반쯤 먹힌 소금 창고가 있다. 지붕이 내려앉았는데 안쪽에서 불빛이 샌다.",
      "토르발이 말한 곳이다.",
    ],
    rooms: [
      ["salt_gate_threat", "salt_gate_paid", "salt_gate_lied"],
      ["salt_irsa"],
    ],
    chiefs: [
      {
        needs: ["chest:lied"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 궤짝 더미 앞에 덩치 큰 사내가 도끼를 쥐고 서 있다. 처음부터 이쪽을 보고 있었다.",
          "\"영주 사람이라고? 저울 영감은 속아도 나는 안 속아. 영감이 사람을 보내 미리 알려 줬거든.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        needs: ["chest:threat"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 횃불을 셋이나 밝혀 둔 방에 덩치 큰 사내가 도끼를 어깨에 걸치고 서 있다.",
          "\"저울 영감 멱살을 잡았다며. 그 손 구경 좀 하자.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        enemy: KNUT,
        sneak: true,
        intro: [
          "가장 안쪽, 덩치 큰 사내가 등을 돌리고 앉아 장부에 무언가 적고 있다. 도끼는 궤짝에 기대 두었다.",
          "아직 이쪽을 못 봤다.",
        ],
        won: "크누트가 장부 위로 무너진다. 잉크병이 엎어져 숫자들이 번진다.",
      },
    ],
    reward: { gold: 20, item: "saltfang" },
    done: ["chest:done"],
    log: "귀한 집 살림 궤짝을 쫓아 버려진 소금 창고를 털었다. 이르사를 다시 만났다.",
    ending: "salt_end",
  },
];

export function placeById(id: string): PlaceDef {
  const p = PLACES.find((x) => x.id === id);
  if (!p) throw new Error(`없는 장소: ${id}`);
  return p;
}

/** 지금 표식으로 region 길에 단서가 붙는 장소들 */
export function placesOn(region: RegionId, flags: readonly string[]): PlaceDef[] {
  return PLACES.filter((p) => p.region === region && meets(p, flags));
}

/** 방 n(0부터)에서 벌어질 장면 */
export function placeRoom(place: PlaceDef, n: number, flags: readonly string[]): EventDef {
  const ids = place.rooms[n];
  const id = ids.find((x) => meets(eventById(x), flags)) ?? ids[ids.length - 1];
  return eventById(id);
}

export function placeChief(place: PlaceDef, flags: readonly string[]): PlaceChief {
  return place.chiefs.find((c) => meets(c, flags)) ?? place.chiefs[place.chiefs.length - 1];
}
