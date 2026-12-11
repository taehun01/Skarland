// 밸런스 시뮬레이션 단일 판 실행기(runOne). 표 출력은 sim/report.ts.

import { loadOf } from "../core/character/player";
import { newGame, resumeGame, type Game } from "../core/game";
import { createRng } from "../core/infra/rng";
import { stageOf } from "../core/world/companion";
import { RACE_IDS } from "../data/races";
import type { RaceId } from "../shared/ids";
import type { GameState } from "../shared/state";
import { botStep } from "./bot";
import type { BotOptions } from "./bot-town";

export interface RunResult {
  race: RaceId;
  /** 처음 죽은 걸음 (안 죽었으면 null) */
  firstDeath: number | null;
  /** 레벨 구간별 [걸은 걸음, 죽은 횟수] */
  byLevel: Map<number, { steps: number; deaths: number }>;
  /** 정해진 걸음에서의 레벨·골드 */
  checkpoints: Map<number, { level: number; gold: number }>;
  deaths: number;
  goldIn: number;
  goldOut: number;
  questsDone: number;
  chiefs: number;
  /** 쓰러뜨린 정예 적 (05 S4) */
  elites: number;
  /** 프로스트비크 사슬(호어클리프 굴)을 끝낸 걸음 (못 끝냈으면 null) */
  chainDone: number | null;
  /** 해안 눈길에서 이르사를 처음 만나 사슬이 시작된 걸음 */
  chainSeen: number | null;
  /** 세 지역 사슬(03 G4)을 끝낸 걸음 (솔그늘·하얀 고원·뼈의 골짜기) */
  chains: Record<"biter" | "patrol" | "grave", number | null>;
  /** 숨은 장소 (03 G5): 찾은 곳 수, 다 본 곳 수 */
  found: number;
  cleared: number;
  /** 형제단 (03 G6): 끝날 때 자리(0~3), 쫓겨난 적이 있나, 끝날 때 쫓겨나 있나, 문지기가 된 걸음 */
  rank: number;
  expelled: boolean;
  outAtEnd: boolean;
  joinedAt: number | null;
  /** 걸은 걸음 가운데 짐이 들 수 있는 무게의 80%를 넘었던 걸음 비율 */
  heavySteps: number;
  steps: number;
  /** 동료 (03 G7): 합류한 뒤 걸은 걸음과 그동안 죽은 횟수, 이르사가 떠난 횟수, 끝날 때 함께인가와 호감 단계 */
  joinedSteps: number;
  joinedDeaths: number;
  irsaLeft: number;
  irsaWith: boolean;
  irsaStage: number | null;
  /** 합류한 뒤 감정선 단계 1·2·3에 처음 닿기까지 걸은 걸음 (못 닿았으면 null) */
  stageAt: [number | null, number | null, number | null];
  /** 메인 첫 장 (03 G8): 계기·아슬라크·첫 장 끝에 닿은 걸음, 그때 레벨, 부두목을 놓아줬나 */
  main: { rumor: number | null; aslak: number | null; done: number | null; doneLevel: number | null; released: boolean };
  /** 옛 글자 (03 G9): 끝날 때 익힌 글자 수, 쓴 횟수 */
  letters: number;
  words: number;
  /** 형제단 봉분지기·고분지기가 된 걸음 */
  rankAt: [number | null, number | null];
}

export const CHECKPOINTS = [50, 100, 200, 400, 600];

/** 레벨 구간: 1~2, 3~4, 5~6, 7~9, 10+ */
function levelBand(level: number): number {
  return level <= 2 ? 1 : level <= 4 ? 3 : level <= 6 ? 5 : level <= 9 ? 7 : 10;
}

export function runOne(seed: number, maxSteps = 600, race: RaceId = RACE_IDS[seed % RACE_IDS.length], bot: BotOptions = {}): RunResult {
  let lastSave: GameState | null = null;
  const hooks = { onSave: (s: GameState) => (lastSave = structuredClone(s)) };
  let g: Game = newGame(seed, race, hooks);
  const rng = createRng(seed * 7919 + 1);
  const r: RunResult = {
    race,
    firstDeath: null,
    byLevel: new Map(),
    checkpoints: new Map(),
    deaths: 0,
    goldIn: 0,
    goldOut: 0,
    questsDone: 0,
    chiefs: 0,
    elites: 0,
    chainDone: null,
    chainSeen: null,
    chains: { biter: null, patrol: null, grave: null },
    found: 0,
    cleared: 0,
    rank: 0,
    expelled: false,
    outAtEnd: false,
    joinedAt: null,
    heavySteps: 0,
    steps: 0,
    joinedSteps: 0,
    joinedDeaths: 0,
    irsaLeft: 0,
    irsaWith: false,
    irsaStage: null,
    stageAt: [null, null, null],
    main: { rumor: null, aslak: null, done: null, doneLevel: null, released: false },
    letters: 0,
    words: 0,
    rankAt: [null, null],
  };
  let wasWith = false;
  let wordSeen = false;
  let lastStep = 0;
  let lastGold = g.state.player.gold;
  let guard = 0;

  while (lastStep < maxSteps && guard++ < maxSteps * 60) {
    botStep(g, rng, bot);
    const s = g.state;
    const c = s.companion;
    if (wasWith && c?.mode === "left") r.irsaLeft++;
    wasWith = c?.mode === "with";
    // 골드 들고 남
    const dg = s.player.gold - lastGold;
    if (dg > 0) r.goldIn += dg;
    else r.goldOut -= dg;
    lastGold = s.player.gold;
    r.questsDone = s.tally.questsDone;
    r.chiefs = s.tally.chiefs;
    r.elites = s.tally.elites ?? 0;
    if (r.chainDone === null && s.flags.includes("hoar:done")) r.chainDone = s.step;
    if (r.chainSeen === null && s.flags.includes("hoar:met")) r.chainSeen = s.step;
    for (const k of ["biter", "patrol", "grave"] as const) if (r.chains[k] === null && s.flags.includes(`${k}:done`)) r.chains[k] = s.step;
    if (r.joinedAt === null && s.brotherhood) r.joinedAt = s.step;
    if (s.brotherhood?.out) r.expelled = true;
    if (r.rankAt[0] === null && (s.brotherhood?.rank ?? 0) >= 2) r.rankAt[0] = s.step;
    if (r.rankAt[1] === null && (s.brotherhood?.rank ?? 0) >= 3) r.rankAt[1] = s.step;
    if (r.main.rumor === null && s.flags.includes("main:rumor")) r.main.rumor = s.step;
    if (r.main.aslak === null && s.flags.includes("main:aslak")) r.main.aslak = s.step;
    if (r.main.done === null && s.flags.includes("main:done")) (r.main.done = s.step), (r.main.doneLevel = s.player.level);
    if (s.battle?.word && !wordSeen) r.words++;
    wordSeen = s.battle?.word === true;
    if (s.step > lastStep) {
      const band = levelBand(s.player.level);
      const b = r.byLevel.get(band) ?? { steps: 0, deaths: 0 };
      b.steps += s.step - lastStep;
      r.byLevel.set(band, b);
      if (loadOf(s.player) > s.player.carry * 0.8) r.heavySteps += s.step - lastStep;
      if (c) r.joinedSteps += s.step - lastStep;
      if (c?.mode === "with") {
        const st = stageOf(c, s.flags);
        if (st >= 1 && r.stageAt[0] === null) r.stageAt[0] = r.joinedSteps;
        if (st >= 2 && r.stageAt[1] === null) r.stageAt[1] = r.joinedSteps;
        if (st >= 3 && r.stageAt[2] === null) r.stageAt[2] = r.joinedSteps;
      }
      for (const c of CHECKPOINTS) if (lastStep < c && s.step >= c) r.checkpoints.set(c, { level: s.player.level, gold: s.player.gold });
      lastStep = s.step;
    }
    if (s.dead) {
      r.deaths++;
      if (s.companion) r.joinedDeaths++;
      if (r.firstDeath === null) r.firstDeath = s.step;
      const band = levelBand(s.player.level);
      const b = r.byLevel.get(band) ?? { steps: 0, deaths: 0 };
      b.deaths++;
      r.byLevel.set(band, b);
      // 마지막 저장에서 이어 한다. 걸음 수는 이어서 센다 (진행을 잃은 만큼은 다시 걷는다)
      const step = s.step;
      g = resumeGame(lastSave!, seed * 31 + r.deaths, hooks, true);
      g.state.step = step;
      lastGold = g.state.player.gold;
    }
  }
  r.steps = lastStep;
  const fl = g.state.flags;
  r.found = fl.filter((f) => f.startsWith("found:")).length;
  r.cleared = fl.filter((f) => f.startsWith("place:")).length;
  r.rank = g.state.brotherhood?.rank ?? 0;
  r.main.released = fl.includes("main:released");
  r.letters = fl.filter((f) => f.startsWith("letter:")).length;
  r.outAtEnd = g.state.brotherhood?.out ?? false;
  const c = g.state.companion;
  r.irsaWith = c?.mode === "with";
  r.irsaStage = c ? stageOf(c, g.state.flags) : null;
  return r;
}
