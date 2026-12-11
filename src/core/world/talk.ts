// 마을에서 말을 섞는다 (03 G2). 고르는 대화가 아니라, 내가 한 일에 따라 들리는 말이 바뀐다.
// 다시 찾아간 고유 인물의 한마디(사람마다 하나)가 먼저, 그 뒤에 소문 몇 줄. 데이터는 data/rumors.ts.

import { RUMORS } from "../../data/rumors";
import type { RumorDef } from "../../data/rumors/types";
import { meets } from "../../shared/flags";
import type { RegionId } from "../../shared/ids";
import type { Rng } from "../infra/rng";

/** [임시값] 한 번에 듣는 소문 수 [최소, 최대] (고유 인물의 말은 따로) */
const RUMOR_COUNT: [number, number] = [2, 3];
/** [임시값] 그중 내가 한 일에 대한 소문은 최대 몇 줄 */
const DEED_RUMORS = 2;

/** 이 마을에 들을 말이 있나 (없으면 버튼이 안 보인다) */
export function hasTalk(town: RegionId): boolean {
  return RUMORS.some((r) => r.town === town);
}

/** 지금 들리는 말들 */
export function talk(town: RegionId, flags: readonly string[], rng: Rng): string[] {
  const here = RUMORS.filter((r) => r.town === town && meets(r, flags));
  const lines: string[] = [];
  const people = new Set<string>();
  for (const r of here) {
    if (!r.person || people.has(r.person)) continue;
    people.add(r.person);
    lines.push(r.text);
  }
  const rumors = here.filter((r) => !r.person);
  const deeds = shuffle(rumors.filter((r) => r.needs?.length), rng).slice(0, DEED_RUMORS);
  const count = rng.int(RUMOR_COUNT[0], RUMOR_COUNT[1]);
  const plain = shuffle(rumors.filter((r) => !r.needs?.length), rng).slice(0, Math.max(0, count - deeds.length));
  lines.push(...[...deeds, ...plain].map((r) => r.text));
  return lines;
}

function shuffle(xs: RumorDef[], rng: Rng): RumorDef[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
