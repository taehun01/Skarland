// 일반 싸움 장면의 적 고유 넷째 줄·결과 글 타입 (data/foes-*.ts 공용).

import type { ItemId, RaceId, RuneId, SkillId } from "../shared/ids";

type TrickKind = "cost" | "check" | "cond";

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
