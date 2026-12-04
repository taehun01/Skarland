// 적마다 다른 싸움 장면 (05 S2): 넷째 고를 거리와 맞섰을 때의 결과 글, 그리고 상태 묘사를 가르는 적 종류(FOE_KINDS).
// 넷째 줄은 세 틀 중 하나다 (docs/systems/combat.md):
// - cost(대가형): 무언가를 낸다. 낼 수 없으면 보이되 고를 수 없다. 늘 통하지는 않는다.
// - check(판정형): 기술로 판정한다. 그 기술이 오른다.
// - cond(조건형): 룬·종족·이르사·형제단 자리가 있어야 보인다.
// 같은 숫자 틀(약함·단단함·유리대포)이던 적은 이 줄과 결과 글로 가른다. 숫자는 모두 [임시값].

import type { RaceId } from "./races";
import type { RuneId } from "./runes";
import type { SkillId } from "../core/character/skills";
import type { ItemId } from "./items";
import { FOES_LOW } from "./foes-low";
import { FOES_HIGH } from "./foes-high";

export type TrickKind = "cost" | "check" | "cond";

export interface Trick {
  kind: TrickKind;
  label: string;
  /** 대가형이 내는 것 (조건형도 룬을 쓰면 마력을 낸다) */
  pay?: { gold?: number; item?: ItemId; st?: number; mp?: number };
  /** 판정형: 이 기술로 판정하고 이 기술이 오른다 */
  skill?: SkillId;
  /** 조건형: 이것이 있어야 보인다 */
  needs?: { race?: RaceId; rune?: RuneId; irsa?: true; rank?: number };
  /** 깔끔히 될 확률 (판정형은 기술이 시작값보다 오른 1당 perSkill 을 더한다) */
  base: number;
  perSkill?: number;
  /** 밀릴 확률 (나머지는 "됐지만 다침") */
  pushed: number;
  /** won: 쓰러뜨린 것으로 친다 (골드·전리품·처치 의뢰). passed: 싸움 없이 지나간다 (보상 없음) */
  end: "won" | "passed";
  /** 다침 대신 골드를 잃는다 (흥정이 반쯤 통함) */
  hurtGold?: number;
  text: { clean: string; hurt: string; pushed: string };
}

export interface Foe {
  trick: Trick;
  /** 기본 조건형 넷째 줄이 안 맞을 때 대신 열리는 조건형 해법 (예: 이르사의 서리피 룬) */
  altTrick?: Trick;
  /** 맞섰을 때 결과 글 (없으면 공통 글) */
  fight: { clean: string; hurt: string; pushed: string };
}

export const FOES: Record<string, Foe> = {
  ...FOES_LOW,
  ...FOES_HIGH,
};

/** 적 종류: 짐승 / 사람 / 망자 / 정령·트롤. 상태 묘사만 가른다 */
export type EnemyKind = "beast" | "human" | "undead" | "frost";

/** 적 id → 종류 (data/regions.ts, data/places.ts, data/opening.ts 의 id). 없는 id 는 사람으로 본다 */
export const FOE_KINDS: Record<string, EnemyKind> = {
  crows: "beast",
  wolf: "beast",
  bear: "beast",
  snow_wolf: "beast",
  mother_bear: "beast",
  draugr: "undead",
  rusted_knight: "undead",
  mimic: "beast",
  barrow_warrior: "undead",
  barrow_lord: "undead",
  drowned_sailor: "undead",
  frozen_sigurd: "undead",
  frost_captain: "undead",
  nameless_king: "undead",
  rib_draugr: "undead",
  tut_sleeper: "undead",
  tut_doorward: "undead",
  tut_keeper: "undead",
  wisp: "frost",
  rift_wisp: "frost",
  troll: "frost",
  old_troll: "frost",
};

