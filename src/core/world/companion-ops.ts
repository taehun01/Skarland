// 동료 이르사의 서리피 룬 전투 협공·마을 도착·날씨/던전 한마디·여관/모닥불·보내기/데려오기/재합류.
// 상태·신뢰·감정선 단계는 core/world/companion.ts.

import { IRSA_AMBIENT } from "../../data/irsa/ambient";
import { IRSA_TEXT } from "../../data/irsa/lines";
import { REGIONS, type RegionId } from "../../data/regions";
import type { Player } from "../character/player";
import { damage, type Ally, type Battle } from "../combat/battle";
import type { Enemy } from "../combat/enemy";
import type { Weather } from "../explore/weather";
import type { Rng } from "../infra/rng";
import type { GameState } from "../state";
import { IRSA, stageOf, TRUST, withMe } from "./companion";

/** [임시값] 날씨 변화·던전 방에서 이르사가 한마디 보탤 확률 */
const WEATHER_TALK_CHANCE = 0.6;
const DUNGEON_ROOM_TALK_CHANCE = 0.28;

/** 싸움에서 거드는 동료(서리피 룬 2종: 생기 흡수 · 서리 속박). 함께가 아니면 undefined */
export function allyOf(s: GameState): Ally | undefined {
  const c = withMe(s);
  if (!c) return undefined;
  return {
    help(b: Battle, p: Player, rng: Rng): string[] {
      if (c.down || b.enemy.hp <= 0) return [];
      const stage = stageOf(c, s.flags);
      if (b.irsaBindCd && b.irsaBindCd > 0) b.irsaBindCd--;

      // ② 서리 속박: 강적 예고 턴 방해 또는 위기 시 적 공격 약화
      const canBind = !b.irsaBindCd && !b.frozen && !b.bound;
      if (canBind && b.charge) {
        b.irsaBindCd = IRSA.bindCd;
        b.frozen = (b.frozen ?? 0) + 1;
        return [IRSA_TEXT.frostBindBreak[stage](b.enemy.name)];
      }
      if (canBind && p.hp < p.maxHp * IRSA.crisisBelow) {
        b.irsaBindCd = IRSA.bindCd;
        b.chilled = true;
        const chip = Math.min(b.enemy.hp, Math.max(1, Math.floor(IRSA.drainBase / 2)));
        b.enemy.hp -= chip;
        return [IRSA_TEXT.frostBindWeak[stage](b.enemy.name, chip)];
      }

      // ① 생기 흡수: 주기적으로 냉기 피해 + 이르사 자신과 주인공 소량 회복
      if ((b.turns ?? 0) % IRSA.drainEvery !== 0) return [];
      const raw = IRSA.drainBase + Math.floor((p.level - 1) * IRSA.drainPerLevel);
      const dmg = Math.min(b.enemy.hp, Math.max(2, raw + rng.int(-1, 1)));
      b.enemy.hp -= dmg;
      const selfHeal = Math.min(IRSA.drainSelfHeal, c.maxHp - c.hp);
      c.hp += selfHeal;
      const allyHeal = Math.min(IRSA.drainAllyHeal, p.maxHp - p.hp);
      p.hp += allyHeal;
      return [IRSA_TEXT.drain[stage](b.enemy.name, dmg, allyHeal, selfHeal)];
    },

    sceneBonus(): number {
      return c.down ? 0 : IRSA.sceneBonus;
    },

    siphon(p: Player, e: Enemy, lost: number): string[] {
      if (c.down) return [];
      const stage = stageOf(c, s.flags);
      const selfHeal = Math.min(IRSA.sceneHeal, c.maxHp - c.hp);
      c.hp += selfHeal;
      const allyHeal = Math.min(IRSA.sceneHeal, lost, p.maxHp - p.hp);
      p.hp += allyHeal;
      if (allyHeal <= 0 && selfHeal <= 0) return [];
      if (allyHeal <= 0) return [IRSA_TEXT.sceneDrainSelf[stage](e.name, selfHeal)];
      return [IRSA_TEXT.sceneDrain[stage](e.name, allyHeal, selfHeal)];
    },

    chillPush(_p: Player, e: Enemy, lost: number): { reduced: number; lines: string[] } {
      if (c.down || lost <= 1) return { reduced: lost, lines: [] };
      const reduced = Math.max(1, Math.floor(lost * IRSA.sceneChill));
      if (reduced >= lost) return { reduced: lost, lines: [] };
      const stage = stageOf(c, s.flags);
      return { reduced, lines: [IRSA_TEXT.sceneBind[stage](e.name)] };
    },

    takeHit(e: Enemy, rng: Rng, onLine?: (line: string) => void): string[] | null {
      if (c.down || rng.next() >= IRSA.hitChance) return null;
      const dmg = Math.min(c.hp, damage(e.atk, IRSA.def, rng));
      c.hp -= dmg;
      const hitLine = IRSA_TEXT.hit(e.name, dmg);
      const lines = [hitLine];
      onLine?.(hitLine);
      if (c.hp <= 0) {
        c.down = true;
        lines.push(IRSA_TEXT.down);
        onLine?.(IRSA_TEXT.down);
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

/** 함께 마을에 닿았다: 4마을 도착 한마디 */
export function onArrive(s: GameState, region: RegionId, rng: Rng): string[] {
  const c = withMe(s);
  if (!c) return [];
  c.town = region;
  return [rng.pick(IRSA_AMBIENT.town[region][stageOf(c, s.flags)])];
}

/** 야외 날씨가 바뀌었을 때 한마디 */
export function onWeather(s: GameState, weather: Weather, rng: Rng): string[] {
  const c = withMe(s);
  if (!c || c.down || rng.next() >= WEATHER_TALK_CHANCE) return [];
  return [rng.pick(IRSA_AMBIENT.weather[weather])];
}

/** 던전·고정 장소에 들어설 때 한마디 */
export function onDungeonEnter(s: GameState, region: RegionId, rng: Rng): string[] {
  const c = withMe(s);
  if (!c || c.down) return [];
  return [rng.pick(IRSA_AMBIENT.dungeonEnter[region])];
}

/** 던전 안 방을 지날 때 가끔 건네는 한마디 */
export function onDungeonRoom(s: GameState, rng: Rng): string[] {
  const c = withMe(s);
  if (!c || c.down || rng.next() >= DUNGEON_ROOM_TALK_CHANCE) return [];
  return [rng.pick(IRSA_AMBIENT.dungeonRoom[stageOf(c, s.flags)])];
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

/** 떠났던 이르사가 대화·설득 또는 의리 있는 행동으로 다시 합류한다 */
export function rejoinIrsa(s: GameState): string[] {
  const c = s.companion;
  if (!c || c.mode !== "left") return [];
  c.mode = "with";
  c.trust = TRUST.rejoin;
  c.warned = 0;
  c.amends = 0;
  const idx = s.flags.indexOf("irsa:amends_ready");
  if (idx >= 0) s.flags.splice(idx, 1);
  return [];
}
