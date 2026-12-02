// 옛 글자와 엮은 능력 (03 G9, docs/world/story-main.md "고대의 힘").
// 거인 뼈에 새겨진 글자는 나에게만 보인다. 글자를 낱개로 익히고, 정해진 둘을 엮으면 능력 하나가 된다.
// - 글자 넷: 불·멈춤(메인 첫 장 끝, 무릎뼈 고분), 피(거인 갈비 굴), 숨(빙하 틈의 거인 두개골).
// - 능력 넷: 정해진 쌍만 엮인다. 싸울 때만, 싸움마다 하나를 한 번 쓴다 (core/letters.ts).
// - 룬과 겹치지 않게: 룬은 마력으로 몇 번이고 쏘는 불길·서리·치유, 글자는 싸움마다 한 번 크게 판을 바꾸는 것.
// 익힌 글자는 표식 letter:<id> 로 남는다. 세기 숫자는 core/letters.ts 의 [임시값].

import { keysOf } from "../core/infra/keys";

export type LetterId = "fire" | "stop" | "blood" | "breath";

export interface LetterDef {
  name: string;
  /** 뼈 위에서 보이는 생김새 (장면 글에 쓴다) */
  shape: string;
}

export const LETTERS: Record<LetterId, LetterDef> = {
  fire: { name: "불", shape: "위로 갈라지는 세 줄기" },
  stop: { name: "멈춤", shape: "가로로 그은 빗장 하나" },
  blood: { name: "피", shape: "아래로 흘러내리는 두 획" },
  breath: { name: "숨", shape: "안으로 말려 드는 둥근 획" },
};

export const LETTER_IDS = keysOf(LETTERS);

export type WeaveId = "shackle" | "boil" | "share" | "still";

export interface WeaveDef {
  name: string;
  /** 엮는 두 글자 */
  pair: readonly [LetterId, LetterId];
  /** 짐 칸·전투 목록의 한 줄 설명 */
  desc: string;
}

/** 순서대로 화면에 보인다 (첫 장에서 얻는 것이 맨 앞) */
export const WEAVES: Record<WeaveId, WeaveDef> = {
  shackle: { name: "불타는 족쇄", pair: ["fire", "stop"], desc: "적을 두 턴 묶어 두고, 묶인 동안 태운다" },
  boil: { name: "끓는 피", pair: ["fire", "blood"], desc: "적의 피를 끓인다. 방어를 꿰뚫는 큰 피해" },
  share: { name: "나눈 숨", pair: ["blood", "breath"], desc: "적의 숨을 빼앗아 그만큼 체력을 되찾는다" },
  still: { name: "멎은 숨", pair: ["stop", "breath"], desc: "숨을 멈춘 동안 적의 공격이 세 번 비껴간다. 기력이 다 찬다" },
};

export const WEAVE_IDS = keysOf(WEAVES);
