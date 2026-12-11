// 밸런스 시뮬레이션 마크다운 표 출력(전체 판 집계 + 지역 던전 단독 시뮬레이션).

import { newDungeon } from "../core/explore/dungeon";
import { newGame } from "../core/game";
import { createRng } from "../core/infra/rng";
import { RACE_IDS } from "../data/races";
import { REGION_IDS, REGIONS } from "../data/regions";
import type { RegionId } from "../shared/ids";
import { botStep } from "./bot";
import { CHECKPOINTS, type RunResult } from "./run";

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
  out.push(`| 해안 눈길에서 이르사를 만난 판 / 만난 걸음 (중간값) | ${pct(seen.length, n)} / ${median(seen)} |`);
  out.push(`| 프로스트비크 사슬(호어클리프 굴)을 끝낸 판 / 끝낸 걸음 (중간값) | ${pct(chains.length, n)} / ${median(chains)} |`);
  for (const [k, name] of [["biter", "파인쉐이드"], ["patrol", "윈드워치"], ["grave", "본베일"]] as const) {
    const done = runs.map((r) => r.chains[k]).filter((x): x is number => x !== null);
    out.push(`| ${name} 사슬을 끝낸 판 / 끝낸 걸음 (중간값) | ${pct(done.length, n)} / ${median(done)} |`);
  }
  out.push(`| 판당 찾은 숨은 장소 / 다 본 곳 (평균, 8곳 중) | ${avg(runs.map((r) => r.found)).toFixed(1)} / ${avg(runs.map((r) => r.cleared)).toFixed(1)} |`);
  const joinedB = runs.map((r) => r.joinedAt).filter((x): x is number => x !== null);
  out.push(`| 브라더후드에 든 판 / 든 걸음 (중간값) | ${pct(joinedB.length, n)} / ${median(joinedB)} |`);
  out.push(`| 끝날 때 브라더후드 자리 0 / 1 / 2 / 3 | ${[0, 1, 2, 3].map((k) => pct(runs.filter((r) => r.rank === k).length, n)).join(" / ")} |`);
  out.push(`| 브라더후드에서 쫓겨난 적이 있는 판 / 끝날 때 쫓겨나 있는 판 | ${pct(runs.filter((r) => r.expelled).length, n)} / ${pct(runs.filter((r) => r.outAtEnd).length, n)} |`);
  const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);
  const r2 = nums(runs.map((r) => r.rankAt[0]));
  const r3 = nums(runs.map((r) => r.rankAt[1]));
  out.push(`| 케른워든 / 배로우워든이 된 걸음 (중간값) | ${median(r2)} / ${median(r3)} |`);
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
  out.push(`| 끝날 때 감정선 단계 0 / 1 / 2 / 3 (합류한 판 중) | ${[0, 1, 2, 3].map((k) => pct(stages.filter((x) => x === k).length, stages.length)).join(" / ")} |`);
  const at = (k: 0 | 1 | 2) => runs.map((r) => r.stageAt[k]).filter((x): x is number => x !== null);
  out.push(`| 합류 뒤 감정선 단계 1 / 2 / 3 에 닿은 걸음 (중간값) | ${median(at(0))} / ${median(at(1))} / ${median(at(2))} |`);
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

