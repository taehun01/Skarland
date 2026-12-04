// 고정·숨은 장소 타입과 고유 우두머리 적 정의.

import type { FlagCond } from "../../core/world/flags";
import type { ItemId } from "../items";
import type { LetterId } from "../letters";
import type { EnemyDef, RegionId } from "../regions";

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
  /** 어느 이야기 방 뒤에 곁가지를 붙이나 (0은 입구). */
  branches?: readonly (readonly [after: number, kind: "empty" | "shelter"])[];
  /** 후보 우두머리. 표식이 맞는 첫 것 (맞는 게 없으면 마지막 것). 비었으면 지키는 것이 없다 */
  chiefs: readonly PlaceChief[];
  reward: { gold: number; item?: ItemId };
  /** 숨은 장소 (03 G5): 길 위 단서 없이 마을 지도의 알려진 곳에서 간다 */
  hidden?: true;
  /** 보상이 우두머리 뒤 궤짝에 들어 있다 (보상 글이 "궤짝을 열었다"가 된다) */
  chest?: true;
  /** 우두머리를 쓰러뜨리면 남는 표식 */
  done: readonly string[];
  /** 우두머리를 쓰러뜨리면 일지의 지난 일에 남는 줄 */
  log: string;
  /** 우두머리 뒤 끝 장면 id */
  ending?: string;
  /** 우두머리 뒤 고정 장면 틀(data/main.ts)의 첫 장면 id. ending 대신 쓴다 (메인 이야기, 03 G8) */
  saga?: string;
  /** 흠집 난 거인 뼈에 읽을 글자가 있다 (03 G9). 첫 장을 마친 뒤 아직 못 읽었으면, 다 본 뒤 다시 와도 scene 장면이 먼저 나온다 */
  letter?: { id: LetterId; scene: string };
}

/** 호어클리프 굴 우두머리 */
export const SIGURD: EnemyDef = { id: "frozen_sigurd", name: "얼어붙은 선장 시구르드", maxHp: 20, atk: 6, def: 1, gold: [8, 14], weight: 0 };
// [임시값] 사슬 우두머리는 시구르드와 비슷한 세기, 브라더후드 의뢰는 단이 오를수록 조금씩 세다, 숨은 장소를 지키는 것은 조금 약하다
export const BERN: EnemyDef = { id: "wolfkin_hunter", name: "울프본 사냥꾼 베른", maxHp: 20, atk: 6, def: 1, gold: [6, 12], weight: 0 };
export const THORSTEIN: EnemyDef = { id: "frost_captain", name: "순찰대장 토르스테인", maxHp: 21, atk: 6, def: 1, gold: [6, 12], weight: 0 };
export const GUNNAR: EnemyDef = { id: "spade_gunnar", name: "삽날 군나르", maxHp: 20, atk: 6, def: 1, gold: [8, 14], weight: 0 };
export const BARROW_LORD: EnemyDef = { id: "barrow_lord", name: "깨어난 배로우 군주", maxHp: 18, atk: 5, def: 2, gold: [6, 10], weight: 0 };
export const TORE: EnemyDef = { id: "dirt_hand", name: "흙손 토레", maxHp: 21, atk: 6, def: 1, gold: [8, 14], weight: 0 };
export const ULRIK: EnemyDef = { id: "bonemonger", name: "뼈 장수 울릭", maxHp: 23, atk: 6, def: 2, gold: [10, 16], weight: 0 };
export const DROWNED: EnemyDef = { id: "drowned_sailor", name: "물에 불은 선원", maxHp: 15, atk: 5, def: 1, gold: [4, 8], weight: 0 };
export const RIB_DEAD: EnemyDef = { id: "rib_draugr", name: "요툰립 드라우거", maxHp: 16, atk: 5, def: 2, gold: [4, 8], weight: 0 };
export const NAMELESS: EnemyDef = { id: "nameless_king", name: "이름 없는 왕", maxHp: 19, atk: 6, def: 2, gold: [6, 12], weight: 0 };
// [임시값] 메인 첫 장 스토리 보스 (03 G8): 사슬 우두머리와 같은 힘에 체력만 한 단 많다
export const TORALF: EnemyDef = { id: "rope_toralf", name: "밧줄손 토랄프", maxHp: 28, atk: 6, def: 2, gold: [10, 16], weight: 0 };
export const RIFT_WISP: EnemyDef = { id: "rift_wisp", name: "두개골에 깃든 얼음 정령", maxHp: 12, atk: 8, def: 0, gold: [6, 10], weight: 0 };
