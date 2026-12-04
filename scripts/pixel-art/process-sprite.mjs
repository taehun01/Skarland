#!/usr/bin/env node
// 스카르란드 08 인물 스프라이트 투명 도트 후처리 파이프라인:
// 1) 단색 크로마키 배경(기본 마젠타 #ff00ff 또는 좌상단 모서리 색) 제거 + 경계 색 번짐(spill) 정리
// 2) 전경 타이트 바운딩 박스 자동 크롭
// 3) 비율 유지 도트 리사이즈 (목표 --height 기준, 알파 가중 평균 + 선명한 알파 경계)
// 4) 선택적 낮/밤 밝기 조정 + 스카르란드 마스터 팔레트 양자화 (인덱스 0 투명 tRNS)
// 5) 인덱스 투명 PNG 저장
//
// 사용 예:
//   node scripts/pixel-art/process-sprite.mjs raw.png src/assets/sprites/irsa-stand-day.png --height 34 --palette green_cool

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPaletteRgb, nearestPaletteIndex } from "./palette.mjs";
import { readImage, writeIndexedPng } from "./png.mjs";

function parseArgs(argv) {
  const args = argv.slice(2);
  const pos = [];
  const opts = {
    height: 34,
    maxWidth: 48,
    palette: "green_cool",
    keyTol: 62,
    innerKeyTol: 48,
    alphaCut: 0.48,
    sharpen: 0.25,
    brightness: 1.0,
    despill: true,
    outline: false,
    outlineColor: [15, 34, 22], // #0f2216
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--height") opts.height = Number(args[++i]);
    else if (a === "--max-width") opts.maxWidth = Number(args[++i]);
    else if (a === "--palette") opts.palette = args[++i];
    else if (a === "--key-tol") opts.keyTol = Number(args[++i]);
    else if (a === "--inner-key-tol") opts.innerKeyTol = Number(args[++i]);
    else if (a === "--alpha-cut") opts.alphaCut = Number(args[++i]);
    else if (a === "--sharpen") opts.sharpen = Number(args[++i]);
    else if (a === "--brightness") opts.brightness = Number(args[++i]);
    else if (a === "--no-despill") opts.despill = false;
    else if (a === "--outline") opts.outline = true;
    else pos.push(a);
  }
  if (pos.length < 2) {
    console.error("사용법: node scripts/pixel-art/process-sprite.mjs <input.png> <output.png> [옵션]");
    process.exit(1);
  }
  return { input: pos[0], output: pos[1], opts };
}

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v;
}

function rgbDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/** 4개 모서리 중앙값으로 배경 키 색을 추정한다 */
function detectKeyColor(rgba, w, h) {
  const samples = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
  ];
  let r = 0, g = 0, b = 0;
  for (const [x, y] of samples) {
    const o = (y * w + x) * 4;
    r += rgba[o];
    g += rgba[o + 1];
    b += rgba[o + 2];
  }
  return [Math.round(r / 4), Math.round(g / 4), Math.round(b / 4)];
}

/** 외곽 플러드필 + 내부 강한 크로마키 색 제거로 투명 마스크 생성 */
function buildAlphaMask(rgba, w, h, keyRgb, keyTol, innerKeyTol) {
  const [kr, kg, kb] = keyRgb;
  const bg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isKey = (idx, tol) => {
    const o = idx * 4;
    if (rgba[o + 3] < 24) return true;
    const r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
    if (rgbDist(r, g, b, kr, kg, kb) <= tol) return true;
    // 마젠타 계열 배경(r, b 높고 g 낮음)의 안티앨리어싱 외곽까지 깔끔히 제거
    const isMagentaBg = kr > 180 && kb > 180 && kg < 90;
    if (isMagentaBg && r - g > 65 && b - g > 65 && Math.abs(r - b) < 75) return true;
    return false;
  };

  const push = (x, y) => {
    const idx = y * w + x;
    if (bg[idx] || !isKey(idx, keyTol)) return;
    bg[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) push(x - 1, y);
    if (x + 1 < w) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < h) push(x, y + 1);
  }

  // 다리 사이나 팔 안쪽 등 닫힌 공간의 순수 크로마키 색 제거
  for (let i = 0; i < w * h; i++) {
    if (!bg[i] && isKey(i, innerKeyTol)) bg[i] = 1;
  }

  // 경계 1px 마젠타/배경 색 번짐 정리 (전경 인접 픽셀 평균으로 보정)
  const cleanRgba = new Uint8Array(rgba);
  for (let i = 0; i < w * h; i++) {
    cleanRgba[i * 4 + 3] = bg[i] ? 0 : 255;
  }
  return { cleanRgba, bg };
}

/** 배경 인접 경계 픽셀의 마젠타/배경 색 번짐을 완화한다 */
function despillEdges(rgba, bg, w, h, keyRgb) {
  const [kr, kg, kb] = keyRgb;
  const isMagentaBg = kr > 180 && kb > 180 && kg < 90;
  if (!isMagentaBg) return;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (bg[idx]) continue;
      const o = idx * 4;
      const r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
      // 마젠타 기운이 강하게 섞인 경계 픽셀이면 녹색 채널 기준으로 적/청 과잉 억제
      if (r > g + 22 && b > g + 22) {
        const cap = Math.min(r, b);
        const excess = cap - g;
        rgba[o] = clamp(r - excess * 0.85);
        rgba[o + 2] = clamp(b - excess * 0.85);
      }
    }
  }
}

/** 전경 바운딩 박스 검출 */
function foregroundBox(bg, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!bg[y * w + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    throw new Error("전경 픽셀을 찾지 못했습니다. --key-tol 값을 낮춰 주세요.");
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** 알파 가중 영역 리샘플 */
function downsampleSprite(rgba, srcW, box, dstW, dstH) {
  const rgb = new Float32Array(dstW * dstH * 3);
  const alpha = new Float32Array(dstW * dstH);
  const scaleX = box.w / dstW;
  const scaleY = box.h / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy0 = box.y + y * scaleY;
    const sy1 = box.y + (y + 1) * scaleY;
    for (let x = 0; x < dstW; x++) {
      const sx0 = box.x + x * scaleX;
      const sx1 = box.x + (x + 1) * scaleX;
      const ix0 = Math.floor(sx0);
      const ix1 = Math.ceil(sx1);
      const iy0 = Math.floor(sy0);
      const iy1 = Math.ceil(sy1);
      let r = 0, g = 0, b = 0, fgSum = 0, totSum = 0;
      for (let iy = iy0; iy < iy1; iy++) {
        const wy = Math.min(sy1, iy + 1) - Math.max(sy0, iy);
        if (wy <= 0) continue;
        for (let ix = ix0; ix < ix1; ix++) {
          const wx = Math.min(sx1, ix + 1) - Math.max(sx0, ix);
          if (wx <= 0) continue;
          const wt = wx * wy;
          const o = (iy * srcW + ix) * 4;
          const a = rgba[o + 3] / 255;
          totSum += wt;
          if (a > 0) {
            const fwt = wt * a;
            r += rgba[o] * fwt;
            g += rgba[o + 1] * fwt;
            b += rgba[o + 2] * fwt;
            fgSum += fwt;
          }
        }
      }
      const idx = y * dstW + x;
      alpha[idx] = totSum > 0 ? fgSum / totSum : 0;
      if (fgSum > 0) {
        rgb[idx * 3] = r / fgSum;
        rgb[idx * 3 + 1] = g / fgSum;
        rgb[idx * 3 + 2] = b / fgSum;
      }
    }
  }
  return { rgb, alpha };
}

/** 불투명 픽셀 내부만 가볍게 샤프닝 */
function sharpenOpaque(rgb, opaque, w, h, amount) {
  if (amount <= 0) return rgb;
  const out = new Float32Array(rgb);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (!opaque[idx]) continue;
      let nr = 0, ng = 0, nb = 0, cnt = 0;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const ni = ny * w + nx;
        if (!opaque[ni]) continue;
        nr += rgb[ni * 3];
        ng += rgb[ni * 3 + 1];
        nb += rgb[ni * 3 + 2];
        cnt++;
      }
      if (cnt === 0) continue;
      const i = idx * 3;
      out[i] = clamp(rgb[i] + (rgb[i] - nr / cnt) * amount);
      out[i + 1] = clamp(rgb[i + 1] + (rgb[i + 1] - ng / cnt) * amount);
      out[i + 2] = clamp(rgb[i + 2] + (rgb[i + 2] - nb / cnt) * amount);
    }
  }
  return out;
}

export function processSprite(inputPath, outputPath, opts) {
  const src = readImage(inputPath);
  const keyRgb = detectKeyColor(src.rgba, src.width, src.height);
  const { cleanRgba, bg } = buildAlphaMask(src.rgba, src.width, src.height, keyRgb, opts.keyTol, opts.innerKeyTol);
  if (opts.despill) despillEdges(cleanRgba, bg, src.width, src.height, keyRgb);
  const box = foregroundBox(bg, src.width, src.height);

  const pad = opts.outline ? 1 : 0;
  const innerH = Math.max(8, opts.height - pad * 2);
  let innerW = Math.max(6, Math.round((box.w / box.h) * innerH));
  let finalH = innerH;
  if (innerW > opts.maxWidth - pad * 2) {
    innerW = opts.maxWidth - pad * 2;
    finalH = Math.max(8, Math.round((box.h / box.w) * innerW));
  }
  const dstW = innerW + pad * 2;
  const dstH = finalH + pad * 2;

  const { rgb, alpha } = downsampleSprite(cleanRgba, src.width, box, innerW, finalH);
  const opaque = new Uint8Array(innerW * finalH);
  for (let i = 0; i < opaque.length; i++) {
    opaque[i] = alpha[i] >= opts.alphaCut ? 1 : 0;
  }
  const sharpRgb = sharpenOpaque(rgb, opaque, innerW, finalH, opts.sharpen);

  // 인덱스 0 = 투명, 인덱스 1..N = 스카르란드 마스터 팔레트
  const basePal = getPaletteRgb(opts.palette);
  const fullPal = [[0, 0, 0], ...basePal];
  const indices = new Uint8Array(dstW * dstH); // 0 = transparent
  const used = new Set();

  for (let y = 0; y < finalH; y++) {
    for (let x = 0; x < innerW; x++) {
      const i = y * innerW + x;
      if (!opaque[i]) continue;
      const r = clamp(sharpRgb[i * 3] * opts.brightness);
      const g = clamp(sharpRgb[i * 3 + 1] * opts.brightness);
      const b = clamp(sharpRgb[i * 3 + 2] * opts.brightness);
      const idx = 1 + nearestPaletteIndex(r, g, b, basePal);
      indices[(y + pad) * dstW + (x + pad)] = idx;
      used.add(idx);
    }
  }

  // 선택적 1px 어두운 외곽선
  if (opts.outline) {
    const outIdx = 1 + nearestPaletteIndex(opts.outlineColor[0], opts.outlineColor[1], opts.outlineColor[2], basePal);
    const copy = new Uint8Array(indices);
    for (let y = 0; y < dstH; y++) {
      for (let x = 0; x < dstW; x++) {
        const di = y * dstW + x;
        if (copy[di] !== 0) continue;
        const touch =
          (x > 0 && copy[di - 1] !== 0) ||
          (x + 1 < dstW && copy[di + 1] !== 0) ||
          (y > 0 && copy[di - dstW] !== 0) ||
          (y + 1 < dstH && copy[di + dstW] !== 0);
        if (touch) {
          indices[di] = outIdx;
          used.add(outIdx);
        }
      }
    }
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const bytes = writeIndexedPng(outputPath, dstW, dstH, indices, fullPal, 0);
  return {
    src: `${src.width}x${src.height}`,
    key: `rgb(${keyRgb.join(",")})`,
    box: `${box.x},${box.y} ${box.w}x${box.h}`,
    dst: `${dstW}x${dstH}`,
    palette: `${opts.palette} (${used.size}/${basePal.length} colors)`,
    bytes,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { input, output, opts } = parseArgs(process.argv);
  const r = processSprite(input, output, opts);
  console.log(
    `[pixel-art:sprite] ${path.basename(input)} (${r.src}, key=${r.key}) -> box(${r.box}) -> ${path.basename(output)} (${r.dst}, ${r.palette}, ${(r.bytes / 1024).toFixed(2)} KB)`
  );
}
