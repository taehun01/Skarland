// 밸런스 시뮬레이션 실행기 (F8). 봇(bot.ts)으로 판을 많이 돌려 숫자를 모은다.
// 한 판 = 서리항에서 시작해 STEPS 걸음까지. 죽으면 마지막 저장에서 이어 한다 (실제 게임과 같다).
// npm run sim 으로 돌린다 (src/sim/balance.sim.test.ts). 일반 테스트(npm test)에는 들어가지 않는다.

import { RACE_IDS, type RaceId } from "../data/races";
import { REGION_IDS, REGIONS, type RegionId } from "../data/regions";
import { stageOf } from "../core/companion";
import { newDungeon } from "../core/dungeon";
import { newGame, resumeGame, type Game } from "../core/game";
import { loadOf } from "../core/player";
import { createRng } from "../core/rng";
import type { GameState } from "../core/state";
import { botStep, type BotOptions } from "./bot";

interface RunResult {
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
  /** 서리항 사슬(03 G3)을 끝낸 걸음 (못 끝냈으면 null) */
  chainDone: number | null;
  /** 길 위 밀수꾼을 처음 만나 사슬이 시작된 걸음 */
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
  /** 합류한 뒤 호감 단계 1·2에 처음 닿기까지 걸은 걸음 (못 닿았으면 null) */
  stageAt: [number | null, number | null];
  /** 메인 첫 장 (03 G8): 계기·아슬라크·첫 장 끝에 닿은 걸음, 그때 레벨, 부두목을 놓아줬나 */
  main: { rumor: number | null; aslak: number | null; done: number | null; doneLevel: number | null; released: boolean };
  /** 옛 글자 (03 G9): 끝날 때 익힌 글자 수, 쓴 횟수 */
  letters: number;
  words: number;
  /** 형제단 봉분지기·고분지기가 된 걸음 */
  rankAt: [number | null, number | null];
}

const CHECKPOINTS = [50, 100, 200, 400, 600];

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
    stageAt: [null, null],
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
    if (r.chainDone === null && s.flags.includes("chest:done")) r.chainDone = s.step;
    if (r.chainSeen === null && s.flags.includes("chest:seen")) r.chainSeen = s.step;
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

const pct = (n: number, d: number) => (d ? `${((n / d) * 100).toFixed(1)}%` : "-");
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[s.length >> 1] : 0;
};

/** 길을 떼고 같은 출발 장비의 레벨 1 봇으로 지역별 던전 한 곳씩 돈다. */
export function dungeonReport(count: number): string {
  function sample(region: RegionId, seed: number) {
    const g = newGame(seed, RACE_IDS[seed % RACE_IDS.length]);
    const s = g.state;
    const rng = createRng(seed * 7919 + 1);
    s.here = region;
    const dungeon = newDungeon(createRng(seed * 31), region);
    s.dungeon = dungeon;
    let actions = 0;
    let revisits = 0;
    let gold = 0;
    let items = 0;
    while (s.dungeon && actions++ < 200) {
      const room = dungeon.current;
      const step = s.step;
      const beforeGold = s.player.gold;
      const beforeBag = s.player.bag.length;
      botStep(g, rng);
      if (s.dungeon && room !== dungeon.current && step === s.step) revisits++;
      gold += Math.max(0, s.player.gold - beforeGold);
      items += Math.max(0, s.player.bag.length - beforeBag);
    }
    if (s.dungeon) throw new Error(`던전 봇 진행이 멈췄다: ${region} / ${seed}`);
    return { steps: s.step, revisits, won: s.tally.chiefs > 0, dead: s.dead, gold, items };
  }

  const out = [
    `지역 던전 단독 시뮬레이션 (지역마다 ${count}판, 레벨 1·동료 없음)`,
    "",
    "| 지역 | 새 방 걸음 | 되짚은 이동 | 우두머리 승리 | 중도 이탈 | 죽음 | 얻은 골드 | 얻은 물건 |",
    "|---|---:|---:|---:|---:|---:|---:|---:|",
  ];
  for (const region of REGION_IDS) {
    const runs = Array.from({ length: count }, (_, i) => sample(region, i + 1));
    const wins = runs.filter((r) => r.won).length;
    const deaths = runs.filter((r) => r.dead).length;
    const mean = (key: "steps" | "revisits" | "gold" | "items") => avg(runs.map((r) => r[key])).toFixed(2);
    out.push(`| ${REGIONS[region].name} | ${mean("steps")} | ${mean("revisits")} | ${pct(wins, count)} | ${pct(count - wins - deaths, count)} | ${pct(deaths, count)} | ${mean("gold")} | ${mean("items")} |`);
  }
  return out.join("\n");
}

/** 여러 판을 돌리고 마크다운 표로 정리한다 */
export function report(runs: RunResult[]): string {
  const out: string[] = [];
  const n = runs.length;
  const early = runs.filter((r) => r.firstDeath !== null && r.firstDeath <= 30).length;
  const firsts = runs.map((r) => r.firstDeath).filter((x): x is number => x !== null);
  out.push(`판 수 ${n}, 판마다 ${runs[0]?.steps ?? 0}걸음까지 (죽으면 마지막 저장에서 이어 함)`);
  out.push("");
  out.push("| 지표 | 값 |", "|---|---|");
  out.push(`| 30걸음 안에 처음 죽은 판 | ${pct(early, n)} |`);
  out.push(`| 한 번이라도 죽은 판 | ${pct(firsts.length, n)} |`);
  out.push(`| 처음 죽은 걸음 (중간값) | ${median(firsts)} |`);
  out.push(`| 판당 죽은 횟수 (평균) | ${avg(runs.map((r) => r.deaths)).toFixed(2)} |`);
  out.push(`| 판당 끝낸 의뢰 (평균) | ${avg(runs.map((r) => r.questsDone)).toFixed(1)} |`);
  out.push(`| 판당 쓰러뜨린 우두머리 (평균) | ${avg(runs.map((r) => r.chiefs)).toFixed(1)} |`);
  out.push(`| 판당 쓰러뜨린 정예 (평균) | ${avg(runs.map((r) => r.elites)).toFixed(1)} |`);
  out.push(`| 판당 번 골드 / 쓴 골드 (평균) | ${avg(runs.map((r) => r.goldIn)).toFixed(0)} / ${avg(runs.map((r) => r.goldOut)).toFixed(0)} |`);
  const chains = runs.map((r) => r.chainDone).filter((x): x is number => x !== null);
  const seen = runs.map((r) => r.chainSeen).filter((x): x is number => x !== null);
  out.push(`| 길 위 밀수꾼을 만난 판 / 만난 걸음 (중간값) | ${pct(seen.length, n)} / ${median(seen)} |`);
  out.push(`| 서리항 사슬을 끝낸 판 / 끝낸 걸음 (중간값) | ${pct(chains.length, n)} / ${median(chains)} |`);
  for (const [k, name] of [["biter", "솔그늘"], ["patrol", "하얀 고원"], ["grave", "뼈의 골짜기"]] as const) {
    const done = runs.map((r) => r.chains[k]).filter((x): x is number => x !== null);
    out.push(`| ${name} 사슬을 끝낸 판 / 끝낸 걸음 (중간값) | ${pct(done.length, n)} / ${median(done)} |`);
  }
  out.push(`| 판당 찾은 숨은 장소 / 다 본 곳 (평균, 8곳 중) | ${avg(runs.map((r) => r.found)).toFixed(1)} / ${avg(runs.map((r) => r.cleared)).toFixed(1)} |`);
  const joinedB = runs.map((r) => r.joinedAt).filter((x): x is number => x !== null);
  out.push(`| 형제단에 든 판 / 든 걸음 (중간값) | ${pct(joinedB.length, n)} / ${median(joinedB)} |`);
  out.push(`| 끝날 때 형제단 자리 0 / 1 / 2 / 3 | ${[0, 1, 2, 3].map((k) => pct(runs.filter((r) => r.rank === k).length, n)).join(" / ")} |`);
  out.push(`| 형제단에서 쫓겨난 적이 있는 판 / 끝날 때 쫓겨나 있는 판 | ${pct(runs.filter((r) => r.expelled).length, n)} / ${pct(runs.filter((r) => r.outAtEnd).length, n)} |`);
  const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);
  const r2 = nums(runs.map((r) => r.rankAt[0]));
  const r3 = nums(runs.map((r) => r.rankAt[1]));
  out.push(`| 봉분지기 / 고분지기가 된 걸음 (중간값) | ${median(r2)} / ${median(r3)} |`);
  const rumor = nums(runs.map((r) => r.main.rumor));
  const aslak = nums(runs.map((r) => r.main.aslak));
  const done = nums(runs.map((r) => r.main.done));
  out.push(`| 메인 계기 / 아슬라크 / 첫 장 끝에 닿은 판 | ${pct(rumor.length, n)} / ${pct(aslak.length, n)} / ${pct(done.length, n)} |`);
  out.push(`| 메인 계기 / 아슬라크 / 첫 장 끝 걸음 (중간값) | ${median(rumor)} / ${median(aslak)} / ${median(done)} |`);
  out.push(`| 첫 장 끝 레벨 (중간값) / 부두목을 놓아준 판 (끝낸 판 중) | ${median(nums(runs.map((r) => r.main.doneLevel)))} / ${pct(runs.filter((r) => r.main.released).length, done.length)} |`);
  out.push(`| 끝날 때 익힌 옛 글자 2 / 3 / 4개 (끝낸 판 중) | ${[2, 3, 4].map((k) => pct(runs.filter((r) => r.main.done !== null && r.letters === k).length, done.length)).join(" / ")} |`);
  out.push(`| 판당 옛 글자를 쓴 싸움 (첫 장을 끝낸 판 평균) | ${avg(runs.filter((r) => r.main.done !== null).map((r) => r.words)).toFixed(1)} |`);
  const joined = runs.reduce((a, r) => a + r.joinedSteps, 0);
  const joinedDeaths = runs.reduce((a, r) => a + r.joinedDeaths, 0);
  out.push(`| 이르사 합류 뒤 100걸음당 죽음 | ${joined ? ((joinedDeaths / joined) * 100).toFixed(3) : "-"} |`);
  out.push(`| 이르사가 한 번이라도 떠난 판 / 끝날 때 함께인 판 | ${pct(runs.filter((r) => r.irsaLeft > 0).length, n)} / ${pct(runs.filter((r) => r.irsaWith).length, n)} |`);
  const stages = runs.map((r) => r.irsaStage).filter((x): x is number => x !== null);
  out.push(`| 끝날 때 호감 단계 0 / 1 / 2 (합류한 판 중) | ${[0, 1, 2].map((k) => pct(stages.filter((x) => x === k).length, stages.length)).join(" / ")} |`);
  const at = (k: 0 | 1) => runs.map((r) => r.stageAt[k]).filter((x): x is number => x !== null);
  out.push(`| 합류 뒤 호감 단계 1 / 2 에 닿은 걸음 (중간값) | ${median(at(0))} / ${median(at(1))} |`);
  out.push(`| 짐이 80%를 넘은 걸음 비율 | ${pct(runs.reduce((a, r) => a + r.heavySteps, 0), runs.reduce((a, r) => a + r.steps, 0))} |`);
  out.push("");
  out.push("레벨 곡선과 골드 (걸음별 중간값)", "", "| 걸음 | 레벨 | 골드 |", "|---|---|---|");
  for (const c of CHECKPOINTS) {
    const cs = runs.map((r) => r.checkpoints.get(c)).filter((x) => x !== undefined);
    out.push(`| ${c} | ${median(cs.map((x) => x!.level))} | ${median(cs.map((x) => x!.gold))} |`);
  }
  out.push("");
  out.push("레벨 구간별 위험 (100걸음당 죽은 횟수)", "", "| 레벨 | 걸음 | 100걸음당 죽음 |", "|---|---|---|");
  for (const band of [1, 3, 5, 7, 10]) {
    let steps = 0;
    let deaths = 0;
    for (const r of runs) {
      const b = r.byLevel.get(band);
      if (b) (steps += b.steps), (deaths += b.deaths);
    }
    const label = { 1: "1~2", 3: "3~4", 5: "5~6", 7: "7~9", 10: "10+" }[band];
    out.push(`| ${label} | ${steps} | ${steps ? ((deaths / steps) * 100).toFixed(2) : "-"} |`);
  }
  out.push("");
  out.push("종족별", "", "| 종족 | 30걸음 안 죽음 | 판당 죽음 | 600걸음 레벨 |", "|---|---|---|---|");
  for (const race of RACE_IDS) {
    const rs = runs.filter((r) => r.race === race);
    const e = rs.filter((r) => r.firstDeath !== null && r.firstDeath <= 30).length;
    const lv = rs.map((r) => r.checkpoints.get(600)?.level).filter((x): x is number => x !== undefined);
    out.push(`| ${race} | ${pct(e, rs.length)} | ${avg(rs.map((r) => r.deaths)).toFixed(2)} | ${median(lv)} |`);
  }
  return out.join("\n");
}
