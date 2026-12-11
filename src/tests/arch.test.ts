// 아키텍처 불변식 자동 검증: 순환 참조 0건, 계층 역전 0건, 프로덕션 파일 300줄 이하, 미사용 export 0건, 옛 경로 주석 0건.

import { describe, expect, it } from "vitest";

const RAW_TS = import.meta.glob<string>("/src/**/*.ts", { eager: true, query: "?raw", import: "default" });
const RAW_CSS = import.meta.glob<string>("/src/**/*.css", { eager: true, query: "?raw", import: "default" });

const LAYER_RANK: Readonly<Record<string, number>> = {
  shared: 0,
  data: 1,
  content: 2,
  core: 3,
  ui: 4,
  sim: 5,
  tests: 6,
};

const MAX_PROD_LINES = 300;

function normalizeRel(globKey: string): string {
  return globKey.replace(/^\/src\//, "");
}

function resolveImport(fromRel: string, spec: string, known: ReadonlySet<string>): string | null {
  if (!spec.startsWith(".")) return null;
  const parts = fromRel.split("/").slice(0, -1);
  for (const seg of spec.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  const base = parts.join("/");
  if (known.has(base)) return base;
  if (known.has(`${base}.ts`)) return `${base}.ts`;
  return null;
}

function layerOf(rel: string): string | null {
  const top = rel.split("/")[0];
  return top in LAYER_RANK ? top : null;
}

interface ModuleGraph {
  tsSources: Map<string, string>;
  edges: Map<string, string[]>;
  exportsByFile: Map<string, Set<string>>;
  importedByFile: Map<string, Set<string>>;
  layerViolations: string[];
}

function buildGraph(): ModuleGraph {
  const tsSources = new Map<string, string>();
  for (const [k, v] of Object.entries(RAW_TS)) tsSources.set(normalizeRel(k), v);
  const known = new Set(tsSources.keys());

  const edges = new Map<string, string[]>();
  const exportsByFile = new Map<string, Set<string>>();
  const importedByFile = new Map<string, Set<string>>();
  const layerViolations: string[] = [];

  for (const [rel, txt] of tsSources) {
    const exps = new Set<string>();
    const expDecl = /^export\s+(?:declare\s+)?(?:async\s+)?(?:function|const|let|type|interface|class)\s+([A-Za-z0-9_]+)/gm;
    let m: RegExpExecArray | null;
    while ((m = expDecl.exec(txt))) exps.add(m[1]);
    const expList = /^export\s+(?:type\s+)?\{([^}]+)\}/gm;
    while ((m = expList.exec(txt))) {
      for (const part of m[1].split(",")) {
        const clean = part.replace(/^\s*type\s+/, "").trim();
        const name = clean.split(/\s+as\s+/).pop()?.trim();
        if (name) exps.add(name);
      }
    }
    exportsByFile.set(rel, exps);

    const fileEdges: string[] = [];
    const impRe = /^import\s+([\s\S]*?)\s+from\s+["']([^"']+)["'];?/gm;
    while ((m = impRe.exec(txt))) {
      const clause = m[1];
      const targetRel = resolveImport(rel, m[2], known);
      if (!targetRel) continue;
      fileEdges.push(targetRel);

      const fl = layerOf(rel);
      const tl = layerOf(targetRel);
      if (fl !== null && tl !== null && LAYER_RANK[fl] < LAYER_RANK[tl]) {
        layerViolations.push(`${rel} (${fl}) -> ${targetRel} (${tl})`);
      }

      let used = importedByFile.get(targetRel);
      if (!used) {
        used = new Set<string>();
        importedByFile.set(targetRel, used);
      }
      if (clause.includes("* as ")) used.add("*");
      const brace = clause.match(/\{([\s\S]*?)\}/);
      if (brace) {
        for (const p of brace[1].split(",")) {
          const clean = p.replace(/^\s*type\s+/, "").trim();
          const name = clean.split(/\s+as\s+/)[0]?.trim();
          if (name) used.add(name);
        }
      }
    }
    edges.set(rel, [...new Set(fileEdges)]);
  }

  return { tsSources, edges, exportsByFile, importedByFile, layerViolations };
}

describe("아키텍처 불변식", () => {
  const graph = buildGraph();

  it("순환 참조(Circular import)가 없다", () => {
    const visited = new Set<string>();
    const onStack = new Set<string>();
    const cycles: string[] = [];

    const dfs = (node: string, trail: string[]) => {
      visited.add(node);
      onStack.add(node);
      for (const next of graph.edges.get(node) ?? []) {
        if (!visited.has(next)) {
          dfs(next, [...trail, next]);
        } else if (onStack.has(next)) {
          const idx = trail.indexOf(next);
          if (idx >= 0) cycles.push(trail.slice(idx).concat(next).join(" -> "));
        }
      }
      onStack.delete(node);
    };

    for (const node of graph.edges.keys()) {
      if (!visited.has(node)) dfs(node, [node]);
    }
    expect(cycles).toEqual([]);
  });

  it("계층 방향(shared -> data -> content -> core -> ui)을 거스르는 import가 없다", () => {
    expect(graph.layerViolations).toEqual([]);
  });

  it(`모든 프로덕션 파일(.ts/.css)은 ${MAX_PROD_LINES}줄 이하로 유지된다`, () => {
    const over: string[] = [];
    const all: [string, string][] = [
      ...[...graph.tsSources.entries()],
      ...Object.entries(RAW_CSS).map(([k, v]): [string, string] => [normalizeRel(k), v]),
    ];
    for (const [rel, txt] of all) {
      if (rel.startsWith("tests/")) continue;
      const lines = txt.split(/\r?\n/).length;
      if (lines > MAX_PROD_LINES) over.push(`${rel} (${lines}줄)`);
    }
    expect(over).toEqual([]);
  });

  it("프로덕션 모듈에 프로젝트 어디서도 쓰지 않는 export가 없다", () => {
    const unused: string[] = [];
    for (const [rel, exps] of [...graph.exportsByFile.entries()].sort()) {
      if (rel.startsWith("tests/") || rel.startsWith("sim/") || rel === "main.ts") continue;
      const used = graph.importedByFile.get(rel);
      if (used?.has("*")) continue;
      const dead = [...exps].filter((name) => !used?.has(name));
      if (dead.length) unused.push(`${rel}: ${dead.join(", ")}`);
    }
    expect(unused).toEqual([]);
  });

  it("옛 구조 경로를 가리키는 낡은 주석이 없다", () => {
    const stale: string[] = [];
    const oldPlay = /play-(town|road|battle|event|dungeon|trade|bag|story)/;
    const oldCore = /\bcore\/(save|time|weather|quests|flags|events|companion|brotherhood|battle|enemy|scene|items|player|skills|magic|letters|travel|choices|dungeon|rng|keys|talk)\.ts/;
    const oldMoved = /\b(core\/world\/flags|core\/infra\/keys|content\/format)\.ts/;
    for (const [rel, txt] of graph.tsSources) {
      if (rel === "tests/arch.test.ts") continue;
      txt.split(/\r?\n/).forEach((line, i) => {
        if (oldPlay.test(line) || oldCore.test(line) || oldMoved.test(line)) {
          stale.push(`${rel}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(stale).toEqual([]);
  });
});
