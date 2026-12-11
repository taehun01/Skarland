// 이벤트 처리 (5단계). 데이터는 data/events/.
// 이벤트 화면: 처음 문장 + 고를 거리 → 고르면 결과 하나가 가중치로 뽑혀 효과가 적용된다.
// 결과가 전투로 이어지면 core/actions/event.ts 가 전투를 연다 (enemy 가 있으면 그 적).
// 표식 (03 G1): 이벤트는 만나기만 해도(marks), 결과로(effect.mark) 표식을 남긴다. 고를 거리는 표식에 따라 숨는다(when).

import { PLACE_TEXT } from "../../content/explore";
import type { Amount, EventDef, EventEffect, EventOption, EventOutcome } from "../../data/events/types";
import { itemDef } from "../../data/items";
import { placeById } from "../../data/places";
import type { FrameCue } from "../../shared/cues";
import { mark, meets } from "../../shared/flags";
import type { SkillId } from "../../shared/ids";
import type { Player } from "../../shared/state";
import { skillCheckChance } from "../character/skills";
import type { Run } from "../context";
import type { Rng } from "../infra/rng";
import { noteClue } from "../run";
import { clearStory, pushLine, pushLines, toFrameCue } from "../timeline";
import { activeClues } from "./clues";
import { irsaSays } from "./companion";

/** 이벤트를 연다: 처음 문장(표식에 맞는 덧붙임 포함)을 줄별로 기록하고, 만나기만 해도 남는 표식을 남긴다 */
export function openEvent(run: Run, ev: EventDef, append = false) {
  const { state } = run;
  const clues = activeClues(state.flags);
  if (!append) clearStory(run);
  state.seenEvents[ev.id] = state.step;
  state.event = { id: ev.id };

  let activeCue: FrameCue | undefined;
  for (let i = 0; i < ev.intro.length; i++) {
    const nextCue = toFrameCue(ev.cues?.[i]);
    if (nextCue) activeCue = { ...activeCue, ...nextCue };
    pushLine(run, ev.intro[i], activeCue);
  }
  for (const x of ev.extra ?? []) {
    if (meets(x, state.flags)) pushLines(run, x.text, activeCue);
  }
  const say = irsaSays(state, ev);
  if (say) {
    const irsaCue = toFrameCue(ev.irsaCue);
    pushLine(run, say, irsaCue ? { ...activeCue, ...irsaCue } : activeCue);
  }
  if (ev.marks) {
    const fresh = ev.marks.filter((f) => !state.flags.includes(f));
    mark(state.flags, ...ev.marks);
    // 숨은 장소를 찾았다 (03 G5): 지도에 적는다
    for (const f of fresh) if (f.startsWith("found:")) pushLine(run, PLACE_TEXT.found(placeById(f.slice(6)).name), activeCue);
  }
  noteClue(run, clues, activeCue);
}

/** 처음 문장: 기본 문장 + 표식에 맞는 덧붙임 */
export function introOf(ev: EventDef, flags: readonly string[]): string[] {
  const lines = [...ev.intro];
  for (const x of ev.extra ?? []) if (meets(x, flags)) lines.push(...x.text);
  return lines;
}

/** 화면에 보이는 고를 거리의 원래 번호들 (표식 조건이 안 맞는 것은 빠진다) */
export function shownOptions(ev: EventDef, flags: readonly string[]): number[] {
  return ev.options.map((_, i) => i).filter((i) => meets(ev.options[i].when, flags));
}

/** 이 고를 거리를 지금 고를 수 있나 */
export function canChoose(opt: EventOption, p: Player): boolean {
  const r = opt.require;
  if (!r) return true;
  if (r.gold !== undefined && p.gold < r.gold) return false;
  if (r.item !== undefined && !p.bag.includes(r.item)) return false;
  return true;
}

function pickOutcome(list: readonly EventOutcome[], rng: Rng): EventOutcome {
  const total = list.reduce((s, o) => s + o.weight, 0);
  let roll = rng.next() * total;
  return list.find((o) => (roll -= o.weight) < 0) ?? list[list.length - 1];
}

/**
 * index 번 고를 거리를 고른다. player 를 직접 바꾸고, 보여줄 문장과 전투 여부·기술 연습을 돌려준다.
 * onLine 이 주어지면 자막 줄 시점에 맞춰 효과를 적용하며 줄별 프레임을 알린다. 고를 수 없으면 null.
 */
export function resolveOption(
  ev: EventDef,
  index: number,
  p: Player,
  rng: Rng,
  flags: string[] = [],
  onLine?: (line: string, cue?: FrameCue) => void,
): { lines: string[]; battle: boolean; enemy?: string; trust?: number; effect: EventEffect; train: Partial<Record<SkillId, number>>; lastCue?: FrameCue } | null {
  const opt = ev.options[index];
  if (!opt || !canChoose(opt, p) || !meets(opt.when, flags)) return null;
  const train: Partial<Record<SkillId, number>> = {};
  let outcome: EventOutcome;
  if (opt.check && opt.outcomes.length >= 2) {
    const c = opt.check;
    const ok = rng.next() < skillCheckChance(p, c.skill, c.base, c.perSkill);
    train[c.skill] = ok ? (c.practiceOk ?? 3) : (c.practiceFail ?? 1);
    outcome = ok ? opt.outcomes[0] : pickOutcome(opt.outcomes.slice(1), rng);
  } else {
    outcome = pickOutcome(opt.outcomes, rng);
  }
  const lines: string[] = [];
  const effect = outcome.effect ?? {};
  const cues = outcome.cues;
  let activeCue: FrameCue | undefined;
  let applied = false;
  let summary = "";

  const runEffect = () => {
    if (applied) return;
    applied = true;
    summary = applyEffect(effect, p, rng);
    if (effect.mark) mark(flags, ...effect.mark);
  };

  for (let i = 0; i < outcome.text.length; i++) {
    const sc = cues?.[i];
    if (sc) {
      const nextCue = toFrameCue(sc);
      if (nextCue) activeCue = { ...activeCue, ...nextCue };
      if (sc.apply === "effect") runEffect();
    }
    const line = outcome.text[i];
    lines.push(line);
    onLine?.(line, activeCue);
  }

  runEffect();
  if (summary) {
    lines.push(summary);
    onLine?.(summary, activeCue);
  }

  return {
    lines,
    battle: effect.battle === true,
    enemy: effect.enemy,
    trust: effect.trust,
    effect,
    train,
    lastCue: activeCue,
  };
}

/** 효과를 적용하고 "체력 +8 · 골드 -5" 같은 요약 문장을 돌려준다. 바뀐 게 없으면 빈 문자열 */
function applyEffect(e: EventEffect, p: Player, rng: Rng): string {
  const parts: string[] = [];
  if (e.maxHp) {
    p.maxHp += e.maxHp;
    parts.push(`최대 체력 ${signed(e.maxHp)}`);
  }
  if (e.hp !== undefined) {
    const want = roll(e.hp, rng);
    // 회복은 최대 체력까지만. 피해는 그대로 (0 아래는 run.ts checkDeath 가 죽음/부적 처리)
    const delta = want > 0 ? Math.min(want, p.maxHp - p.hp) : want;
    p.hp += delta;
    if (delta !== 0) parts.push(`체력 ${signed(delta)}`);
  }
  if (e.gold !== undefined) {
    const delta = Math.max(roll(e.gold, rng), -p.gold);
    p.gold += delta;
    if (delta !== 0) parts.push(`골드 ${signed(delta)}`);
  }
  if (e.loseItem) {
    const i = p.bag.indexOf(e.loseItem);
    if (i >= 0) {
      p.bag.splice(i, 1);
      parts.push(`${itemDef(e.loseItem).name} -1`);
    }
  }
  if (e.gainItem) {
    // 무게를 넘어도 일단 든다. 넘으면 걸을 수 없으니 버리거나 팔아야 한다 (run.ts blocked)
    p.bag.push(e.gainItem);
    parts.push(`${itemDef(e.gainItem).name} +1`);
  }
  return parts.length ? `<span class="dim">[${parts.join(" · ")}]</span>` : "";
}

function roll(a: Amount, rng: Rng): number {
  return typeof a === "number" ? a : rng.int(a[0], a[1]);
}

function signed(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}
