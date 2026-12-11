// 일지의 실마리 (03 G3). 데이터는 data/clues.ts.

import { CLUES } from "../../data/clues";
import { meets } from "../../shared/flags";

/** 지금 표식으로 보이는 실마리들 */
export function activeClues(flags: readonly string[]): string[] {
  return CLUES.filter((c) => meets(c, flags)).map((c) => c.text);
}
