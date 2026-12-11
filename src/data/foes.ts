// 적마다 다른 싸움 장면 (05 S2): 넷째 고를 거리와 맞섰을 때의 결과 글, 그리고 상태 묘사를 가르는 적 종류(FOE_KINDS).
// 넷째 줄은 세 틀 중 하나다 (docs/systems/combat.md):
// - cost(대가형): 무언가를 낸다. 낼 수 없으면 보이되 고를 수 없다. 늘 통하지는 않는다.
// - check(판정형): 기술로 판정한다. 그 기술이 오른다.
// - cond(조건형): 룬·종족·이르사·형제단 자리가 있어야 보인다.
// 같은 숫자 틀(약함·단단함·유리대포)이던 적은 이 줄과 결과 글로 가른다. 숫자는 모두 [임시값].

import { FOES_LOW } from "./foes-low";
import { FOES_HIGH } from "./foes-high";
import type { Foe } from "./foes-types";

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

