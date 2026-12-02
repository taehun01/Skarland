#!/usr/bin/env node
// 스카르란드 07.5 배경 도트 후처리 파이프라인:
// 1) 외곽 여백/테두리 자동 제거 (또는 --crop 지정)
// 2) 목표 비율(기본 320x110) 중앙 크롭
// 3) 도트 선명도 보존 리사이즈 (sharp | box | center)
// 4) 스카르란드 녹색+포인트 마스터 팔레트 양자화 (+ 선택적 미세 2x2 Bayer 디더)
// 5) 인덱스 PNG(PLTE, zlib level 9)로 최적화 저장
//
// 사용 예:
//   node scripts/pixel-art/process-scene.mjs input.png src/assets/scenes/pines-town-night.png --palette green_warm

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPaletteRgb, nearestPaletteIndex } from "./palette.mjs";
import { readImage, writeIndexedPng } from "./png.mjs";

const BAYER2 = [
  [-0.5, 0.5],
  [0.25, -0.25],
];

function parseArgs(argv) {
  const args = argv.slice(2);
  const pos = [];
  const opts = {
    width: 320,
    height: 110,
    palette: "green_warm",
    mode: "sharp",
    dither: "bayer2",
    ditherStrength: 6,
    sharpen: 0.35,
    trimBorder: true,
    crop: null,
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--width") opts.width = Number(args[++i]);
    else if (a === "--height") opts.height = Number(args[++i]);
    else if (a === "--palette") opts.palette = args[++i];
    else if (a === "--mode") opts.mode = args[++i];
    else if (a === "--dither") opts.dither = args[++i];
    else if (a === "--dither-strength") opts.ditherStrength = Number(args[++i]);
    else if (a === "--sharpen") opts.sharpen = Number(args[++i]);
    else if (a === "--no-trim") opts.trimBorder = false;
    else if (a === "--crop") opts.crop = args[++i];
    else pos.push(a);
  }
  if (pos.length < 2) {
    console.error("사용법: node scripts/pixel-art/process-scene.mjs <input.png> <output.png> [옵션]");
    process.exit(1);
  }
  return { input: pos[0], output: pos[1], opts };
}

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** 행/열이 단색 여백 또는 얇은 프레임 테두리인지 판별 */
function isUniformLine(rgba, w, h, vertical, idx, tol = 14) {
  const len = vertical ? h : w;
  const step = Math.max(1, Math.floor(len / 96));
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (let i = 0; i < len; i += step) {
    const x = vertical ? idx : i;
    const y = vertical ? i : idx;
    const o = (y * w + x) * 4;
    sumR += rgba[o];
    sumG += rgba[o + 1];
    sumB += rgba[o + 2];
    count++;
  }
  const mr = sumR / count, mg = sumG / count, mb = sumB / count;
  let outliers = 0;
  for (let i = 0; i < len; i += step) {
    const x = vertical ? idx : i;
    const y = vertical ? i : idx;
    const o = (y * w + x) * 4;
    const d = Math.max(Math.abs(rgba[o] - mr), Math.abs(rgba[o + 1] - mg), Math.abs(rgba[o + 2] - mb));
    if (d > tol) outliers++;
  }
  return outliers / count < 0.04;
}

/** 외곽의 단색 레터박스나 프레임 테두리를 안전 범위(각 변 최대 18%) 내에서 제거 */
function detectTrimBox(rgba, w, h) {
  const maxX = Math.floor(w * 0.18);
  const maxY = Math.floor(h * 0.18);
  let left = 0, right = w - 1, top = 0, bottom = h - 1;
  while (left < maxX && isUniformLine(rgba, w, h, true, left)) left++;
  while (w - 1 - right < maxX && isUniformLine(rgba, w, h, true, right)) right--;
  while (top < maxY && isUniformLine(rgba, w, h, false, top)) top++;
  while (h - 1 - bottom < maxY && isUniformLine(rgba, w, h, false, bottom)) bottom--;
  // 테두리 선 1~2px 잔여 방지용 안전 마진(실제 트림이 일어났을 때만)
  if (left > 0) left += 2;
  if (right < w - 1) right -= 2;
  if (top > 0) top += 2;
  if (bottom < h - 1) bottom -= 2;
  return { x: left, y: top, w: Math.max(1, right - left + 1), h: Math.max(1, bottom - top + 1) };
}

function parseCrop(cropStr, w, h) {
  const parts = cropStr.split(",").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) {
    throw new Error(`잘못된 --crop 형식: ${cropStr} (x,y,w,h)`);
  }
  const isFrac = parts.every((n) => n >= 0 && n <= 1);
  if (isFrac) {
    return {
      x: Math.round(parts[0] * w),
      y: Math.round(parts[1] * h),
      w: Math.max(1, Math.round(parts[2] * w)),
      h: Math.max(1, Math.round(parts[3] * h)),
    };
  }
  return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
}

/** 비율을 유지하며 중앙 크롭 */
function fitAspectCenter(box, targetW, targetH) {
  const targetRatio = targetW / targetH;
  const srcRatio = box.w / box.h;
  if (Math.abs(srcRatio - targetRatio) < 0.002) return box;
  if (srcRatio > targetRatio) {
    const newW = Math.round(box.h * targetRatio);
    return { x: box.x + Math.round((box.w - newW) / 2), y: box.y, w: newW, h: box.h };
  }
  const newH = Math.round(box.w / targetRatio);
  return { x: box.x, y: box.y + Math.round((box.h - newH) / 2), w: box.w, h: newH };
}

/** 박스 평균 리샘플 (또는 셀 중심 샘플) */
function downsample(rgba, srcW, box, dstW, dstH, mode) {
  const out = new Float32Array(dstW * dstH * 3);
  const scaleX = box.w / dstW;
  const scaleY = box.h / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy0 = box.y + y * scaleY;
    const sy1 = box.y + (y + 1) * scaleY;
    for (let x = 0; x < dstW; x++) {
      const sx0 = box.x + x * scaleX;
      const sx1 = box.x + (x + 1) * scaleX;
      const dstOff = (y * dstW + x) * 3;

      if (mode === "center") {
        const cx = Math.min(srcW - 1, Math.floor((sx0 + sx1) * 0.5));
        const cy = Math.floor((sy0 + sy1) * 0.5);
        const o = (cy * srcW + cx) * 4;
        out[dstOff] = rgba[o];
        out[dstOff + 1] = rgba[o + 1];
        out[dstOff + 2] = rgba[o + 2];
        continue;
      }

      // 영역 가중 평균 (서브픽셀 커버리지 반영)
      const ix0 = Math.floor(sx0);
      const ix1 = Math.ceil(sx1);
      const iy0 = Math.floor(sy0);
      const iy1 = Math.ceil(sy1);
      let r = 0, g = 0, b = 0, wSum = 0;
      for (let iy = iy0; iy < iy1; iy++) {
        const wy = Math.min(sy1, iy + 1) - Math.max(sy0, iy);
        if (wy <= 0) continue;
        for (let ix = ix0; ix < ix1; ix++) {
          const wx = Math.min(sx1, ix + 1) - Math.max(sx0, ix);
          if (wx <= 0) continue;
          const wt = wx * wy;
          const o = (iy * srcW + ix) * 4;
          r += rgba[o] * wt;
          g += rgba[o + 1] * wt;
          b += rgba[o + 2] * wt;
          wSum += wt;
        }
      }
      out[dstOff] = r / wSum;
      out[dstOff + 1] = g / wSum;
      out[dstOff + 2] = b / wSum;
    }
  }
  return out;
}

/** 도트 윤곽을 또렷하게 살리는 가벼운 4-이웃 언샤프 마스크 */
function sharpenRgb(rgb, w, h, amount) {
  if (amount <= 0) return rgb;
  const out = new Float32Array(rgb.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const xL = Math.max(0, x - 1), xR = Math.min(w - 1, x + 1);
      const yU = Math.max(0, y - 1), yD = Math.min(h - 1, y + 1);
      const iL = (y * w + xL) * 3;
      const iR = (y * w + xR) * 3;
      const iU = (yU * w + x) * 3;
      const iD = (yD * w + x) * 3;
      for (let c = 0; c < 3; c++) {
        const blur = (rgb[iL + c] + rgb[iR + c] + rgb[iU + c] + rgb[iD + c]) * 0.25;
        out[i + c] = clamp(rgb[i + c] + (rgb[i + c] - blur) * amount);
      }
    }
  }
  return out;
}

/** 팔레트 양자화 (선택적 미세 2x2 Bayer 디더링) */
function quantize(rgb, w, h, paletteRgb, dither, ditherStrength) {
  const indices = new Uint8Array(w * h);
  const used = new Set();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const bias = dither === "bayer2" ? BAYER2[y & 1][x & 1] * ditherStrength : 0;
      const r = clamp(rgb[i] + bias);
      const g = clamp(rgb[i + 1] + bias);
      const b = clamp(rgb[i + 2] + bias);
      const idx = nearestPaletteIndex(r, g, b, paletteRgb);
      indices[y * w + x] = idx;
      used.add(idx);
    }
  }
  return { indices, uniqueColors: used.size };
}

export function processScene(inputPath, outputPath, opts) {
  const src = readImage(inputPath);
  const baseBox = opts.crop
    ? parseCrop(opts.crop, src.width, src.height)
    : opts.trimBorder
    ? detectTrimBox(src.rgba, src.width, src.height)
    : { x: 0, y: 0, w: src.width, h: src.height };

  const fitted = fitAspectCenter(baseBox, opts.width, opts.height);
  let rgb = downsample(src.rgba, src.width, fitted, opts.width, opts.height, opts.mode);
  if (opts.mode === "sharp") {
    rgb = sharpenRgb(rgb, opts.width, opts.height, opts.sharpen);
  }
  const paletteRgb = getPaletteRgb(opts.palette);
  const { indices, uniqueColors } = quantize(rgb, opts.width, opts.height, paletteRgb, opts.dither, opts.ditherStrength);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const bytes = writeIndexedPng(outputPath, opts.width, opts.height, indices, paletteRgb);
  return {
    src: `${src.width}x${src.height}`,
    crop: `${fitted.x},${fitted.y} ${fitted.w}x${fitted.h}`,
    dst: `${opts.width}x${opts.height}`,
    palette: `${opts.palette} (${uniqueColors}/${paletteRgb.length} colors)`,
    bytes,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { input, output, opts } = parseArgs(process.argv);
  const report = processScene(input, output, opts);
  console.log(
    `[pixel-art] ${path.basename(input)} (${report.src}) -> crop(${report.crop}) -> ${path.basename(output)} (${report.dst}, ${report.palette}, ${(report.bytes / 1024).toFixed(2)} KB)`
  );
}
