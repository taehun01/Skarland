// 동료 이르사의 전투 지원·마을 도착·여관/모닥불·보내기/데려오기 (상태·신뢰·호감은 core/world/companion.ts).

import { IRSA_TEXT } from "../../data/irsa/lines";
import { REGIONS, type RegionId } from "../../data/regions";
import type { Player } from "../character/player";
import { damage, type Ally, type Battle } from "../combat/battle";
import type { Enemy } from "../combat/enemy";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";
import { IRSA, stageOf, TRUST, withMe } from "./companion";

/** 싸움에서 거드는 동료. 함께가 아니면 undefined */
export function allyOf(s: GameState): Ally | undefined {
  const c = withMe(s);
  if (!c) return undefined;
  return {
    help(b: Battle, p: Player): string[] {
      if (c.down || (b.turns ?? 0) % IRSA.every !== 0 || p.hp >= p.maxHp) return [];
      const stage = stageOf(c, s.flags);
      const hurt = p.hp < p.maxHp * IRSA.potionBelow;
      if (hurt && c.pouch > 0) {
        c.pouch--;
        const heal = Math.min(IRSA.potion, p.maxHp - p.hp);
        p.hp += heal;
        return [`${IRSA_TEXT.potion[stage]} ${IRSA_TEXT.heal(heal)}`];
      }
      const heal = Math.min(IRSA.bind, p.maxHp - p.hp);
      p.hp += heal;
      return [`${hurt ? IRSA_TEXT.pouchEmpty : IRSA_TEXT.bind[stage]} ${IRSA_TEXT.heal(heal)}`];
    },
    mend(p: Player, lost: number): string[] {
      if (c.down || p.hp >= p.maxHp) return [];
      const stage = stageOf(c, s.flags);
      if (p.hp < p.maxHp * IRSA.potionBelow && c.pouch > 0) {
        c.pouch--;
        const heal = Math.min(IRSA.potion, p.maxHp - p.hp);
        p.hp += heal;
        return [`${IRSA_TEXT.potion[stage]} ${IRSA_TEXT.heal(heal)}`];
      }
      const heal = Math.min(IRSA.bind, lost, p.maxHp - p.hp);
      p.hp += heal;
      return [`${IRSA_TEXT.bind[stage]} ${IRSA_TEXT.heal(heal)}`];
    },
    takeHit(e: Enemy, rng: Rng): string[] | null {
      if (c.down || rng.next() >= IRSA.hitChance) return null;
      const dmg = Math.min(c.hp, damage(e.atk, IRSA.def, rng));
      c.hp -= dmg;
      const lines = [IRSA_TEXT.hit(e.name, dmg)];
      if (c.hp <= 0) {
        c.down = true;
        lines.push(IRSA_TEXT.down);
      }
      return lines;
    },
  };
}

/** 싸움이 끝났다 (이기든 달아나든). 함께 넘긴 싸움을 세고 쓰러졌으면 일어나 따라온다 */
export function afterBattle(s: GameState, fought: boolean): string[] {
  const c = withMe(s);
  if (!c) return [];
  if (fought) c.battles++;
  if (c.down && c.hp <= 0) {
    c.hp = 1;
    return [IRSA_TEXT.rise];
  }
  return [];
}

/** 함께 마을에 닿았다: 약 주머니를 채우고 한마디 한다 */
export function onArrive(s: GameState, region: RegionId, rng: Rng): string[] {
  const c = withMe(s);
  if (!c) return [];
  c.town = region;
  const pool = region === "pines" ? IRSA_TEXT.home : IRSA_TEXT.town;
  const lines = [rng.pick(pool[stageOf(c, s.flags)])];
  if (c.pouch < IRSA.pouch) {
    c.pouch = IRSA.pouch;
    lines.push(IRSA_TEXT.refill);
  }
  return lines;
}

/** 이르사가 여관에서 쉴 게 있나 */
export function needsRest(s: GameState): boolean {
  const c = withMe(s);
  return c !== null && (c.down || c.hp < c.maxHp);
}

/** 여관에서 함께 잤다 */
export function onInn(s: GameState): string[] {
  const c = withMe(s);
  if (!c) return [];
  const wasDown = c.down;
  c.hp = c.maxHp;
  c.down = false;
  c.pouch = IRSA.pouch;
  return wasDown ? [IRSA_TEXT.rested] : [];
}

/** 모닥불: 조금 낫는다 (쓰러진 것은 여관에서만 풀린다) */
export function onCampfire(s: GameState): void {
  const c = withMe(s);
  if (c) c.hp = Math.min(c.maxHp, c.hp + Math.ceil(c.maxHp * IRSA.campHeal));
}

/** 이 마을에서 이르사에게 할 수 있는 일 */
export function townAction(s: GameState): "send" | "bring" | "seek" | null {
  const c = s.companion;
  if (!c) return null;
  if (c.mode === "with") return "send";
  if (c.town !== s.at) return null;
  return c.mode === "waiting" ? "bring" : "seek";
}

/** 이르사를 이 마을에 두고 간다 */
export function sendAway(s: GameState): string[] {
  const c = withMe(s);
  if (!c) return [];
  c.mode = "waiting";
  c.town = s.at;
  return [IRSA_TEXT.send(REGIONS[s.at].town)];
}

/** 기다리던 이르사를 데려간다 */
export function bringBack(s: GameState): string[] {
  const c = s.companion;
  if (!c || c.mode !== "waiting" || c.town !== s.at) return [];
  c.mode = "with";
  return [IRSA_TEXT.bring];
}

/** 떠난 이르사를 찾아간다 */
export function seek(s: GameState): string[] {
  const c = s.companion;
  if (!c || c.mode !== "left" || c.town !== s.at) return [];
  const inn = REGIONS[s.at].inn;
  if (c.amends < TRUST.amends) return IRSA_TEXT.refuse(inn);
  c.mode = "with";
  c.trust = TRUST.rejoin;
  c.warned = 0;
  c.amends = 0;
  return IRSA_TEXT.rejoin(inn);
}
