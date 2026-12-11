// 마을에서 "사람들과 말을 섞는다" (03 G2). 고르는 대화가 아니라 들리는 말을 읽는 꼴이다.
// - person: 다시 찾아간 고유 인물의 한마디. 표식이 맞는 것이 사람마다 하나씩 먼저 나온다.
// - 소문: 표식이 붙은 소문(내가 한 일에 대한 말)을 먼저 고르고, 모자라면 아무 때나 도는 소문으로 채운다.
// 네 마을 모두 (G4). 숫자는 core/world/talk.ts 의 [임시값].

import { HARBOR_PINES_RUMORS } from "./rumors/harbor-pines";
import { BONES_PLATEAU_RUMORS } from "./rumors/bones-plateau";
import type { RumorDef } from "./rumors/types";

export const RUMORS: readonly RumorDef[] = [
  ...HARBOR_PINES_RUMORS,
  ...BONES_PLATEAU_RUMORS,
];
