#!/usr/bin/env node
// 07.5 100% 픽셀 구도 일치 낮↔밤 리라이터 (320x110 인덱스 PNG 기반)
// - night2day: 상단 연결 밤하늘+별(+--clear-aurora 시 오로라)을 연녹색 낮 하늘(#cbe4bf~#e2f2d6)로 바꾸고,
//              어두운 밤 그림자를 연속 그라데이션 안개 명암으로 부드럽게 끌어올리며 밤 창불(노랑)을 낮 유리로 누른다.
// - day2night: 상단 연결 밝은 낮 하늘(+--fill-pockets 시 갈비뼈/나뭇가지 사이 갇힌 하늘 구멍)을 깊은 밤하늘 + 별(+--aurora)로 바꾸고,
//              지형 중명암을 달빛 아래 어두운 숲밤 톤으로 부드럽게 가라앉힌다.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPaletteRgb, nearestPaletteIndex } from "./palette.mjs";
import { readPng, writeIndexedPng } from "./png.mjs";

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

/** 상단 가장자리에서 BFS(또는 산등성이 컬럼 스캔)로 하늘 마스크를 추출 */
function detectSkyMask(rgba, w, h, opts) {
  const isNightInput = opts.direction === "night2day";
  const maxSkyY = Math.floor(h * (opts.skyMaxY ?? 0.56));
  const mask = new Uint8Array(w * h);

  if (opts.skylineScan) {
    const rawH = new Int32Array(w);
    for (let x = 0; x < w; x++) {
      let yStop = 0;
      for (let y = 0; y <= maxSkyY; y++) {
        if (opts.protectRect) {
          const [px, py, pw, ph] = opts.protectRect;
          if (x >= px && x < px + pw && y >= py && y < py + ph) break;
        }
        const o = (y * w + x) * 4;
        const r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
        if (isNightInput) {
          const isNightSkyOrAurora =
            (r <= 24 && g <= 48 && b <= 36) ||
            (b >= 38 && g >= 48 && b > r + 4 && r <= 175) ||
            (r <= 68 && g <= 112 && b <= 112 && y <= 24);
          const isTinyStar = r > 120 && y < 44 && (y + 1 <= maxSkyY && rgba[((y + 1) * w + x) * 4 + 1] < 55);
          if (isNightSkyOrAurora || isTinyStar) yStop = y + 1;
          else break;
        } else {
          const isDaySky = g >= 198 && r >= 168 && b >= 160 && g >= r;
          if (isDaySky) yStop = y + 1;
          else break;
        }
      }
      rawH[x] = yStop;
    }
    // 5-컬럼 미디언 필터로 1px 수직 스파이크 제거
    for (let x = 0; x < w; x++) {
      const win = [];
      for (let dx = -2; dx <= 2; dx++) win.push(rawH[clamp(x + dx, 0, w - 1)]);
      win.sort((a, b) => a - b);
      const yEnd = win[2];
      for (let y = 0; y < yEnd; y++) mask[y * w + x] = 1;
    }
    return mask;
  }

  const q = new Int32Array(w * h);
  let head = 0, tail = 0;

  const isSkyPixel = (x, y) => {
    if (y > maxSkyY) return false;
    const o = (y * w + x) * 4;
    const r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
    if (isNightInput) {
      // 보호 영역(예: 굴뚝) 제외
      if (opts.protectRect) {
        const [px, py, pw, ph] = opts.protectRect;
        if (x >= px && x < px + pw && y >= py && y < py + ph) return false;
      }
      // 깊은 밤하늘 (#06120b, #0a180f, 또는 일반 밤하늘 #0f2216/#152e1e)
      const darkSky = opts.tightNightSky
        ? (r <= 14 && g <= 28 && b <= 20)
        : (r <= 24 && g <= 48 && b <= 34);
      if (darkSky) return true;
      // 바람막이 초소 밤하늘의 청록 오로라 전체 흡수
      if (opts.clearAurora) {
        const isCyanAurora = b >= 44 && g >= 54 && b > r + 4 && r <= 175 && y <= Math.floor(h * 0.44);
        if (isCyanAurora) return true;
      }
      return false;
    }
    // 밝은 낮 하늘 (#96bf95 / #b3d3ac / #cbe4bf; 상단 구름띠 y<=24는 #e2f2d6도 허용, 하단은 눈 봉우리 보호)
    const minG = opts.minDaySkyG ?? (opts.strictDaySky ? 168 : 186);
    const maxG = opts.strictDaySky && y > 22 ? 236 : 248;
    return g >= minG && g <= maxG && r >= 132 && b >= 126 && g >= r;
  };

  for (let y = 0; y < Math.min(4, maxSkyY); y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!mask[idx] && isSkyPixel(x, y)) {
        mask[idx] = 1;
        q[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const cur = q[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    const nbrs = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < w ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy + 1 <= maxSkyY ? cur + w : -1,
    ];
    for (const ni of nbrs) {
      if (ni < 0 || mask[ni]) continue;
      const nx = ni % w, ny = (ni / w) | 0;
      if (isSkyPixel(nx, ny)) {
        mask[ni] = 1;
        q[tail++] = ni;
      }
    }
  }

  // 밤하늘 안의 고립된 별/오로라 미세 잔여물(1~3px)을 하늘로 흡수
  if (isNightInput) {
    for (let pass = 0; pass < 4; pass++) {
      const add = [];
      for (let y = 1; y < maxSkyY; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (mask[i]) continue;
          let skyNbr = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if ((dx || dy) && mask[(y + dy) * w + (x + dx)]) skyNbr++;
            }
          }
          if (skyNbr >= 5) add.push(i);
        }
      }
      for (const i of add) mask[i] = 1;
    }
  }

  // 돛대 밧줄·갈비뼈 아치 등 지형 사이 갇힌 하늘 구멍 흡수 (--fill-pockets)
  if (opts.fillPockets) {
    const pocketMaxY = Math.floor(h * (opts.pocketMaxY ?? 0.56));
    for (let y = 0; y <= pocketMaxY; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (mask[i]) continue;
        const o = i * 4;
        const r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
        if (isNightInput) {
          if (r <= 26 && g <= 52 && b <= 36) mask[i] = 1;
        } else {
          if (g >= 188 && r >= 160 && b >= 155 && g >= r) mask[i] = 1;
        }
      }
    }
  }

  return mask;
}

/** 결정론적 픽셀 별 생성 */
function starField(w, h, skyMask, seed = 19) {
  const stars = new Uint8Array(w * h);
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(next() * (w - 4)) + 2;
    const y = Math.floor(next() * Math.floor(h * 0.42)) + 2;
    const idx = y * w + x;
    if (skyMask[idx] && skyMask[idx - 1] && skyMask[idx + 1] && skyMask[idx - w] && skyMask[idx + w]) {
      stars[idx] = next() > 0.65 ? 2 : 1;
    }
  }
  return stars;
}

export function relightScene(inputPath, outputPath, opts) {
  const { width: w, height: h, rgba } = readPng(inputPath);
  const dir = opts.direction;
  const paletteName = opts.palette || "green_pure";
  const paletteRgb = getPaletteRgb(paletteName);
  const skyMask = detectSkyMask(rgba, w, h, opts);
  const stars = dir === "day2night" ? starField(w, h, skyMask, opts.seed ?? 19) : null;

  const outIndices = new Uint8Array(w * h);
  const used = new Set();

  for (let y = 0; y < h; y++) {
    const yf = y / h;
    // 부드러운 연속 원근감 계수 (하드 경계선 제거!)
    const distT = clamp((0.72 - yf) / 0.52, 0, 1);

    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      let r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];

      if (dir === "night2day") {
        if (skyMask[idx]) {
          const bayer = ((x & 1) ^ (y & 1)) ? 3 : -3;
          const skyT = clamp(yf * 1.5, 0, 1);
          r = clamp(lerp(186, 214, skyT) + bayer);
          g = clamp(lerp(214, 236, skyT) + bayer);
          b = clamp(lerp(176, 200, skyT) + bayer);
        } else {
          const isWarmGlow = r > 110 && r > g * 1.06 && r - b > 38;
          const isBlueMagic = opts.keepCool && b > r + 22 && b > 88;
          if (isWarmGlow && !opts.keepWarm) {
            r = 32; g = 58; b = 40;
          } else if (isBlueMagic) {
            r = clamp(r * 0.94 + 14);
            g = clamp(g * 0.98 + 12);
            b = clamp(b * 0.96 + 10);
          } else {
            const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
            const lift = lerp(0.18, 0.36, distT);
            if (lum <= 0.08) {
              r = clamp(r + lerp(14, 38, distT));
              g = clamp(g + lerp(26, 62, distT));
              b = clamp(b + lerp(18, 42, distT));
            } else {
              const nl = Math.min(1, Math.pow(lum, 0.80) * (1 - lift) + lift);
              const scale = nl / Math.max(0.01, lum);
              r = clamp(r * scale);
              g = clamp(g * scale);
              b = clamp(b * scale);
            }
          }
        }
      } else {
        // day2night
        if (skyMask[idx]) {
          r = 10; g = 24; b = 15;
          if (opts.aurora && y >= 2 && y <= 36) {
            const wave = Math.sin(x * 0.028) * 6 + Math.cos(x * 0.015 + 1.0) * 4;
            const dist = Math.abs(y - (13 + wave));
            if (dist < 7) {
              const str = 1 - dist / 7;
              const dither = ((x + y) & 1) ? 0.12 : -0.12;
              const k = clamp(str + dither, 0, 1);
              if (k > 0.62) { r = 120; g = 194; b = 212; }
              else if (k > 0.36) { r = 72; g = 143; b = 160; }
              else if (k > 0.16) { r = 30; g = 70; b = 80; }
            }
          }
          if (stars && stars[idx]) {
            if (stars[idx] === 2) { r = 203; g = 228; b = 191; }
            else { r = 121; g = 168; b = 126; }
          }
        } else {
          const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
          // 연속 원경 밤 감쇠 (절벽/산/눈길이 자연스럽게 달빛을 받도록)
          const distDark = lerp(0.86, 0.56, distT);
          let factor;
          if (lum > 0.78) factor = lerp(0.88, 0.68, distT); // 달빛 받은 눈·설산 능선
          else if (lum > 0.54) factor = 0.66 * distDark;
          else factor = 0.54 * distDark;
          r = clamp(r * factor * 0.88);
          g = clamp(g * factor * 0.97);
          b = clamp(b * factor * 0.94);
        }
      }

      const pi = nearestPaletteIndex(r, g, b, paletteRgb);
      outIndices[idx] = pi;
      used.add(pi);
    }
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const bytes = writeIndexedPng(outputPath, w, h, outIndices, paletteRgb);
  return { dst: `${w}x${h}`, palette: `${paletteName} (${used.size}/${paletteRgb.length})`, bytes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const input = args[0];
  const output = args[1];
  const opts = {
    direction: "night2day",
    palette: "green_pure",
    aurora: false,
    clearAurora: false,
    keepCool: false,
    keepWarm: false,
    strictDaySky: false,
    fillPockets: false,
    skyMaxY: 0.56,
    pocketMaxY: 0.60,
    seed: 19,
  };
  for (let i = 2; i < args.length; i++) {
    if (args[i] === "--dir") opts.direction = args[++i];
    else if (args[i] === "--palette") opts.palette = args[++i];
    else if (args[i] === "--aurora") opts.aurora = true;
    else if (args[i] === "--clear-aurora") opts.clearAurora = true;
    else if (args[i] === "--keep-cool") opts.keepCool = true;
    else if (args[i] === "--keep-warm") opts.keepWarm = true;
    else if (args[i] === "--strict-day-sky") opts.strictDaySky = true;
    else if (args[i] === "--tight-night-sky") opts.tightNightSky = true;
    else if (args[i] === "--skyline-scan") opts.skylineScan = true;
    else if (args[i] === "--fill-pockets") opts.fillPockets = true;
    else if (args[i] === "--sky-max-y") opts.skyMaxY = Number(args[++i]);
    else if (args[i] === "--pocket-max-y") opts.pocketMaxY = Number(args[++i]);
    else if (args[i] === "--protect") opts.protectRect = args[++i].split(",").map(Number);
    else if (args[i] === "--seed") opts.seed = Number(args[++i]);
  }
  const rep = relightScene(input, output, opts);
  console.log(`[relight:${opts.direction}] ${path.basename(input)} -> ${path.basename(output)} (${rep.dst}, ${rep.palette}, ${(rep.bytes / 1024).toFixed(2)} KB)`);
}
