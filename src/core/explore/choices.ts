// 다음 선택지를 뽑는 규칙 (2단계).
// 1) 가중치 무작위로 2~3개, 한 화면 안에서 단서 종류는 겹치지 않는다
// 2) 단서 반복 막기: 바로 전 화면에 나온 단서 문장은 다시 안 나온다
// 3) 연달아 같은 일 막기: 방금 벌어진 종류는 다음 화면에 안 나오고, 그 뒤로 서서히 원래 확률로 돌아온다 (조용한 길 walk 는 예외로 연달아 허용)
// 4) 가끔 속임: 낮은 확률로 단서와 다른 일이 벌어진다 (속여도 막힌 종류는 안 벌어진다). 단, 조용한 길은 일반 속임 대신 전용 전투 조우 확률(낮 15%·밤 25%)만 적용한다
// 5) 이벤트 단서는 이벤트마다 따로 있어, 고른 단서가 어떤 이벤트인지 정한다 (5단계)
// 6) 단서와 이벤트는 지금 걸음의 지역 것만 나온다 (F1, data/regions.ts)
// 8) 정예 적 (05 S4): 나올 수 있는 때면 싸움 단서가 드물게 "강한 기척"으로 바뀐다. 속이지 않는다
// 7) 이벤트는 표식 조건이 맞는 것만 나온다 (03 G1). 사슬의 시작 이벤트는 시작하기 전까지 단서가 더 자주 나온다 (boost). 조건이 맞는 고정 장소가 있으면 그 단서가 늘 하나 더 붙고 속이지 않는다 (03 G3)

import { ELITE, ELITES } from "../../data/elites";
import { eventByHint, fieldEvents } from "../../data/events/registry";
import type { EventDef } from "../../data/events/types";
import { placesOn } from "../../data/places";
import { REGIONS, type RegionId } from "../../data/regions";
import type { Rng } from "../infra/rng";
import type { Quest } from "../world/quests";
import { keysOf } from "../infra/keys";

/** 길 위에서 선택지를 고르면 벌어지는 일의 종류 */
export type SceneKind = "battle" | "walk" | "event" | "rest" | "shop" | "dungeon";

/** 화면에 보이는 선택지 하나. 단서만 보이고, 무엇이 벌어질지는 고른 뒤에 안다. */
export interface Choice {
  /** 단서가 가리키는 종류 */
  hintKind: SceneKind;
  hint: string;
  /** 실제로 벌어질 종류. 대개 hintKind 와 같고, 가끔 속임이면 다르다 */
  kind: SceneKind;
  /** kind 가 "event" 면 벌어질 이벤트 id (data/events/) */
  eventId?: string;
  /** kind 가 "dungeon" 이고 이 값이 있으면 그 고정 장소에 들어간다 (data/places.ts). 고정 장소 단서는 속이지 않는다 */
  placeId?: string;
  /** 정예 적 (05 S4): 단서가 "강한 기척"이고 속이지 않는다 */
  elite?: true;
}

/** [임시값] 낮 기준 장면 종류가 선택지로 나올 가중치. 플레이해 보고 조정한다. */
export const SCENE_WEIGHTS: Record<SceneKind, number> = {
  walk: 40,
  battle: 22,
  rest: 11,
  dungeon: 11,
  shop: 9,
  event: 7,
};

/** [임시값] 밤 기준 장면 종류 가중치: 전투가 늘고 조용한 길·떠돌이 상인·이벤트가 준다 */
const NIGHT_WEIGHTS: Record<SceneKind, number> = {
  walk: 34,
  battle: 32,
  rest: 13,
  dungeon: 12,
  shop: 5,
  event: 4,
};

/**
 * [임시값] 벌어진 뒤 몇 걸음 지났는지에 따라 가중치에 곱하는 값.
 * [0] = 방금 벌어짐(막힘), [1] = 한 걸음 전, ... 표 끝을 넘으면 1(원래 확률).
 */
export const RECOVERY = [0, 0.33, 0.67] as const;

/** [임시값] 일반 이벤트는 한 번 겪은 뒤 4걸음 동안 제외하고, 그 뒤로 서서히 원래 확률로 돌아온다 */
export const EVENT_RECOVERY = [0, 0, 0, 0, 0.25, 0.6] as const;

/** [임시값] 아직 안 본 사슬 시작·숨은 장소 샛길이 남아 있으면 일반 이벤트 축소를 잠시 풀어 발견이 막히지 않게 한다 */
const STORY_EVENT_BONUS = 10;

/** [임시값] 일반 단서(조용한 길 제외)와 다른 일이 벌어질 확률 */
export const DECEIVE_CHANCE = 0.15;

/** [임시값] 조용한 길을 걸을 때 전투가 벌어질 확률 (낮 / 밤). 조용한 길은 일반 단서 속임 대신 이 확률만 쓴다 */
export const WALK_BATTLE_DAY = 0.15;
export const WALK_BATTLE_NIGHT = 0.25;

/** 선택지를 뽑을 때 참고하는 직전 상황 */
interface ChoiceContext {
  /** 종류별로 마지막으로 벌어진 뒤 지난 걸음 수 (0 = 방금). 한 번도 안 벌어졌으면 없음 */
  since: Partial<Record<SceneKind, number>>;
  /** 바로 전 화면에 보였던 단서 문장들 */
  lastHints: readonly string[];
  /** 이 걸음이 어느 지역인가 */
  region: RegionId;
  /** 지금 표식 */
  flags?: readonly string[];
  /** 이벤트 id별 마지막 조우 걸음 (1회성·쿨다운 판정용) */
  seen?: Readonly<Record<string, number>>;
  /** 현재 누적 걸음 수 */
  step?: number;
  /** 지금 진행 중인 의뢰 (해당 지역 의뢰 대상 단서는 속이지 않는다) */
  quests?: readonly Quest[];
  /** 밤 시간대인가 */
  night?: boolean;
  /** 정예 적이 나올 수 있나 (레벨과 지난 만남, flow.ts 가 본다) */
  elite?: boolean;
}

/** 정예 적이 나올 수 있나: 레벨이 찼고, 지난 만남에서 걸음이 충분히 지났다 (05 S4) */
export function eliteReady(level: number, step: number, lastElite?: number): boolean {
  return level >= ELITE.level && (lastElite === undefined || step - lastElite >= ELITE.gap);
}

export const EMPTY_CONTEXT: ChoiceContext = { since: {}, lastHints: [], region: "harbor" };

/** 아직 발견하지 못한 사슬 시작·숨은 장소 샛길인가 */
function isStoryEvent(e: EventDef, flags: readonly string[]): boolean {
  return (
    (e.boost !== undefined && !flags.includes(e.boost.until)) ||
    (e.marks !== undefined && e.marks.some((m) => !flags.includes(m)))
  );
}

/** 지금 이 지역에서 뽑힐 수 있는 이벤트 (아직 한 번도 안 본 이벤트가 있으면 우선) */
function candidateEvents(
  region: RegionId,
  flags: readonly string[] = [],
  seen?: Readonly<Record<string, number>>,
  step = 0,
): EventDef[] {
  const all = fieldEvents(region, flags, seen, step);
  if (!seen) return all;
  const unseen = all.filter((e) => seen[e.id] === undefined);
  return unseen.length > 0 ? unseen : all;
}

/** region 지역 길에서 kind 종류의 단서들 */
export function hintsFor(
  region: RegionId,
  kind: SceneKind,
  flags: readonly string[] = [],
  seen?: Readonly<Record<string, number>>,
  step = 0,
): readonly string[] {
  if (kind !== "event") return REGIONS[region].hints[kind];
  // boost 가 있으면 그만큼 단서를 겹쳐 넣어 뽑힐 확률을 올린다
  return candidateEvents(region, flags, seen, step).flatMap((e) => {
    const times = e.boost && !flags.includes(e.boost.until) ? e.boost.weight : 1;
    return Array.from({ length: times }, () => e.hints).flat();
  });
}

/** 지금 화면의 종류별 가중치 */
function currentWeights(ctx: ChoiceContext, events: readonly EventDef[]): Record<SceneKind, number> {
  const w = { ...(ctx.night ? NIGHT_WEIGHTS : SCENE_WEIGHTS) };
  const flags = ctx.flags ?? [];
  const hasStory = events.some((e) => isStoryEvent(e, flags));
  if (events.length === 0) w.event = 0;
  else if (hasStory) w.event += STORY_EVENT_BONUS;
  for (const k of keysOf(w)) {
    if (k === "walk") continue;
    const s = ctx.since[k];
    const table = k === "event" && !hasStory ? EVENT_RECOVERY : RECOVERY;
    if (s !== undefined && s < table.length) w[k] *= table[s];
  }
  return w;
}

/** 사슬 시작·숨은 장소 샛길·진행 중 의뢰와 맞는 단서는 속이지 않는다 */
function shouldNeverDeceive(hintKind: SceneKind, hint: string, ctx: ChoiceContext): boolean {
  if (hintKind === "event") {
    const ev = eventByHint(hint);
    if (ev && (ev.boost !== undefined || (ev.marks !== undefined && ev.marks.length > 0))) return true;
  }
  if (ctx.quests?.length) {
    if (hintKind === "dungeon" && ctx.quests.some((q) => q.kind === "clear" && q.region === ctx.region && q.progress < 1)) {
      return true;
    }
    if (hintKind === "battle" && ctx.quests.some((q) => q.kind === "hunt" && q.region === ctx.region && q.progress < q.count!)) {
      return true;
    }
  }
  return false;
}

export function rollChoices(rng: Rng, ctx: ChoiceContext = EMPTY_CONTEXT): Choice[] {
  const count = rng.int(2, 3);
  const flags = ctx.flags ?? [];
  const step = ctx.step ?? 0;
  const events = candidateEvents(ctx.region, flags, ctx.seen, step);
  const weights = currentWeights(ctx, events);
  // 막힌(가중치 0) 종류는 아예 뺀다. 막혀도 3종 이상 남으므로 개수는 항상 채워진다
  const pool = keysOf(weights).filter((k) => weights[k] > 0);
  const out: Choice[] = [];

  // priority 가 있는 사슬 시작 이벤트(예: 서리항 이르사 사슬)는 아직 안 봤을 때 높은 확률로 우선 등장한다
  const priorityEv =
    weights.event > 0
      ? events.find((e) => e.boost?.priority && !flags.includes(e.boost.until))
      : undefined;
  let priorityChoice: Choice | null = null;
  if (priorityEv && rng.next() < priorityEv.boost!.priority!) {
    pool.splice(pool.indexOf("event"), 1);
    const hint = pickHint(priorityEv.hints, ctx.lastHints, rng);
    priorityChoice = { hintKind: "event", hint, kind: "event", eventId: priorityEv.id };
  }

  const target = priorityChoice ? count - 1 : count;
  while (out.length < target) {
    const hintKind = weightedPick(pool, weights, rng);
    pool.splice(pool.indexOf(hintKind), 1);
    const hint = pickHint(hintsFor(ctx.region, hintKind, flags, ctx.seen, step), ctx.lastHints, rng);
    let kind: SceneKind = hintKind;
    if (hintKind === "walk") {
      const ambush = ctx.night ? WALK_BATTLE_NIGHT : WALK_BATTLE_DAY;
      if (weights.battle > 0 && rng.next() < ambush) kind = "battle";
    } else if (!shouldNeverDeceive(hintKind, hint, ctx) && rng.next() < DECEIVE_CHANCE) {
      kind = otherKind(hintKind, weights, rng);
    }
    const choice: Choice = { hintKind, hint, kind };
    // 정예 적: 싸움 단서가 드물게 강한 기척으로 바뀐다 (한 화면에 하나)
    if (hintKind === "battle" && ctx.elite && rng.next() < ELITE.chance) {
      choice.hint = ELITES[ctx.region].sign;
      choice.kind = "battle";
      choice.elite = true;
    }
    // 이벤트 단서면 그 이벤트가, 다른 단서에 속아 이벤트가 벌어지면 후보 이벤트 가운데 하나가 벌어진다
    if (kind === "event") choice.eventId = hintKind === "event" ? eventByHint(hint)!.id : rng.pick(events).id;
    out.push(choice);
  }
  if (priorityChoice) {
    out.splice(rng.int(0, out.length), 0, priorityChoice);
  }
  for (const place of placesOn(ctx.region, flags)) {
    out.push({ hintKind: "dungeon", hint: place.hint, kind: "dungeon", placeId: place.id });
  }
  return out;
}

/** 전 화면 단서를 뺀 나머지에서 고른다. 다 빠지면(단서가 너무 적으면) 전체에서 고른다. */
function pickHint(hints: readonly string[], lastHints: readonly string[], rng: Rng): string {
  const fresh = hints.filter((h) => !lastHints.includes(h));
  return rng.pick(fresh.length > 0 ? fresh : hints);
}

/** 속일 때 실제로 벌어질 종류: 단서 종류와 막힌 종류를 뺀 나머지에서, 지금 가중치로 */
function otherKind(hintKind: SceneKind, weights: Record<SceneKind, number>, rng: Rng): SceneKind {
  const others = keysOf(weights).filter((k) => k !== hintKind && weights[k] > 0);
  return weightedPick(others, weights, rng);
}

function weightedPick(kinds: SceneKind[], weights: Record<SceneKind, number>, rng: Rng): SceneKind {
  const total = kinds.reduce((sum, k) => sum + weights[k], 0);
  let roll = rng.next() * total;
  for (const k of kinds) {
    roll -= weights[k];
    if (roll < 0) return k;
  }
  return kinds[kinds.length - 1];
}
