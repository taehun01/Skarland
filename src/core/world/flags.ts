// 표식 (03 G1 기억 장치). 세계가 내가 한 일을 기억하는 칸.
// 표식은 "무리:무엇" 꼴의 짧은 글이다 (예: "chest:seen", "chief:pirate_chief", "opening:dragged").
// 이벤트·소문·실마리·고정 장소는 "있어야 나옴(needs) / 있으면 안 나옴(without)"으로 표식을 본다.
// 표식은 지워지지 않는다. 한 번 한 일은 계속 남는다.

/** 표식을 보는 조건. 둘 다 없으면 늘 참 */
export interface FlagCond {
  /** 이 표식이 모두 있어야 나온다 */
  needs?: readonly string[];
  /** 이 표식 중 하나라도 있으면 안 나온다 */
  without?: readonly string[];
}

export function meets(cond: FlagCond | undefined, flags: readonly string[]): boolean {
  if (!cond) return true;
  if (cond.needs && !cond.needs.every((f) => flags.includes(f))) return false;
  if (cond.without && cond.without.some((f) => flags.includes(f))) return false;
  return true;
}

/** 표식을 남긴다. 이미 있으면 그대로. 새로 남긴 게 있으면 true */
export function mark(flags: string[], ...add: readonly string[]): boolean {
  let fresh = false;
  for (const f of add) {
    if (flags.includes(f)) continue;
    flags.push(f);
    fresh = true;
  }
  return fresh;
}
