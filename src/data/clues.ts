// 일지의 "실마리" (03 G3). 따라가는 이야기의 다음 갈 곳을 한 줄로 알려 준다.
// 표식이 맞는 줄이 모두 보인다. 사슬이 끝나면 안 보이게 without 에 끝 표식을 단다.
// 친절함: 다음 갈 곳을 분명히 적는다. — 첫 사슬이라 따라가는 길이 보여야 해서. ★1 점검에서 다시 본다.

import type { FlagCond } from "../core/flags";

export interface ClueDef extends FlagCond {
  text: string;
}

export const CLUES: readonly ClueDef[] = [
  // ── 서리항: 귀한 집 살림 궤짝 (docs/world/story.md) ──
  {
    needs: ["chest:seen"],
    without: ["chest:torval"],
    text: "뒤집힌 배 밑에서 밀수꾼들이 귀한 집 살림 궤짝을 나누고 있었다. 서리항 부두의 장물아비 토르발이라면 그게 어디로 갔는지 알 것이다.",
  },
  {
    needs: ["chest:torval"],
    without: ["chest:done"],
    text: "토르발이 말한 버려진 소금 창고. 서리항 근처 해안 길에서 샛길로 빠진다.",
  },
  { needs: ["chest:threat"], without: ["chest:done"], text: "토르발이 휘파람을 불었다. 창고에서 누가 기다리고 있을지 모른다." },
  { needs: ["chest:paid"], without: ["chest:done"], text: "토르발의 말로는 창고 뒷벽 셋째 판자가 썩었다." },
  { needs: ["chest:lied"], without: ["chest:done"], text: "창고 문지기에게 토르발의 이름을 대라고 했다. 웃음이 이상하게 가벼웠다." },
];
