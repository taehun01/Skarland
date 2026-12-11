// 옛 글자 엮기 (03 G9). 글자·능력 정의는 data/letters.ts.
// - 익힌 글자는 표식 letter:<id>. 정해진 쌍의 두 글자를 다 익히면 그 능력을 쓸 수 있다.
// - 싸울 때만 쓰고, 싸움마다 하나를 한 번 쓴다 (battle.word). 마력·기력은 들지 않는다.
// - 세기는 내 공격력을 따른다: 우두머리 한 판을 눈에 띄게 줄여 주는 정도 (룬·강타 두세 번 몫).

import { WORD_TEXT } from "../../content/character";
import { LETTER_IDS, LETTERS, WEAVE_IDS, WEAVES } from "../../data/letters";
import { mark } from "../../shared/flags";
import type { LetterId, WeaveId } from "../../shared/ids";
import type { Battle, Player } from "../../shared/state";
import type { Rng } from "../infra/rng";
import { attackOf } from "./player";

/**
 * [임시값] 능력의 세기. 배율은 모두 내 공격력(attackOf)에 곱하고 적의 방어를 무시한다.
 * - 족쇄: 엮을 때 한 번, 묶인 턴마다 한 번 탄다 (shackleBurn). 적은 shackleTurns 턴 움직이지 못한다
 * - 끓는 피: boil 배 한 번
 * - 나눈 숨: share 배 피해, 그만큼 체력을 되찾는다
 * - 멎은 숨: 적의 공격이 stillTurns 번 비껴가고, 기력이 다 찬다
 */
export const WORD = { shackleTurns: 2, shackleBurn: 0.8, boil: 3.2, share: 1.8, stillTurns: 3 };

const letterFlag = (id: LetterId) => `letter:${id}`;

/** 익힌 글자들 (정의 순서) */
export function knownLetters(flags: readonly string[]): LetterId[] {
  return LETTER_IDS.filter((id) => flags.includes(letterFlag(id)));
}

/** 지금 엮을 수 있는 능력들 (정의 순서). 전투의 "옛 글자" 목록 번호도 이 순서다 */
export function wovenOf(flags: readonly string[]): WeaveId[] {
  return WEAVE_IDS.filter((id) => WEAVES[id].pair.every((l) => flags.includes(letterFlag(l))));
}

/** 글자를 익힌다. 새로 익힌 글자와 새로 엮을 수 있게 된 능력을 알리는 줄을 돌려준다 */
export function learnLetters(flags: string[], ids: readonly LetterId[]): string[] {
  const before = wovenOf(flags);
  const fresh = ids.filter((id) => !flags.includes(letterFlag(id)));
  if (!fresh.length) return [];
  mark(flags, ...fresh.map(letterFlag));
  const lines = [WORD_TEXT.learned(fresh.map((id) => LETTERS[id].name).join(" · "))];
  for (const w of wovenOf(flags)) if (!before.includes(w)) lines.push(WORD_TEXT.woven(WEAVES[w].name));
  return lines;
}

const hit = (p: Player, mult: number) => Math.max(1, Math.ceil(attackOf(p) * mult));

/**
 * 능력을 쓴다. battle 과 player 를 직접 바꾸고 문장을 돌려준다.
 * 이미 썼는지는 부르는 쪽(battle.ts)이 본다. 적의 차례에 걸리는 것(족쇄·멎은 숨)은 battle.ts 의 적 차례가 처리한다.
 */
export function weave(b: Battle, p: Player, id: WeaveId, _rng: Rng): string[] {
  const e = b.enemy;
  switch (id) {
    case "shackle": {
      const burn = hit(p, WORD.shackleBurn);
      e.hp = Math.max(0, e.hp - burn);
      b.bound = WORD.shackleTurns;
      b.burn = burn;
      return [WORD_TEXT.shackle(e.name, burn)];
    }
    case "boil": {
      const dmg = Math.min(e.hp, hit(p, WORD.boil));
      e.hp -= dmg;
      return [WORD_TEXT.boil(e.name, dmg)];
    }
    case "share": {
      const dmg = Math.min(e.hp, hit(p, WORD.share));
      e.hp -= dmg;
      const heal = Math.min(dmg, p.maxHp - p.hp);
      p.hp += heal;
      return [WORD_TEXT.share(e.name, dmg, heal)];
    }
    case "still":
      b.still = WORD.stillTurns;
      p.st = p.maxSt;
      return [WORD_TEXT.still(WORD.stillTurns)];
  }
}
