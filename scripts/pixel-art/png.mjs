// 의존성 없는 순수 Node.js PNG 디코더/인코더 (8비트 RGB/RGBA/Gray/Indexed 지원, PLTE 인덱스 PNG 출력)

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

// CRC32 테이블
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/** PNG 또는 JPEG/기타 이미지를 RGBA Uint8Array 로 디코드 */
export function readImage(filePath) {
  const head = Buffer.alloc(8);
  const fd = fs.openSync(filePath, "r");
  try {
    fs.readSync(fd, head, 0, 8, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (head.equals(PNG_SIG)) {
    return readPng(filePath);
  }
  const tmpPng = path.join(os.tmpdir(), `skarland-conv-${process.pid}-${Date.now()}.png`);
  try {
    if (process.platform === "win32") {
      const ps = `Add-Type -AssemblyName System.Drawing; $img = [System.Drawing.Image]::FromFile($env:SRC); try { $img.Save($env:DST, [System.Drawing.Imaging.ImageFormat]::Png) } finally { $img.Dispose() }`;
      execFileSync("powershell", ["-NoProfile", "-Command", ps], {
        env: { ...process.env, SRC: path.resolve(filePath), DST: tmpPng },
        stdio: "pipe",
      });
    } else if (process.platform === "darwin") {
      execFileSync("sips", ["-s", "format", "png", filePath, "--out", tmpPng], { stdio: "pipe" });
    } else {
      execFileSync("ffmpeg", ["-y", "-i", filePath, tmpPng], { stdio: "pipe" });
    }
    return readPng(tmpPng);
  } finally {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  }
}

/** PNG 파일을 RGBA Uint8Array 로 디코드 */
export function readPng(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error(`유효한 PNG 파일이 아닙니다: ${filePath}`);
  }

  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  let plte = null;
  let trns = null;
  const idats = [];

  let pos = 8;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "PLTE") {
      plte = data;
    } else if (type === "tRNS") {
      trns = data;
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") {
      break;
    }
    pos += 12 + len;
  }

  if (bitDepth !== 8 || interlace !== 0) {
    throw new Error(`지원하지 않는 PNG 형식 (bitDepth=${bitDepth}, interlace=${interlace}): ${filePath}`);
  }

  const channels =
    colorType === 0 ? 1 :
    colorType === 2 ? 3 :
    colorType === 3 ? 1 :
    colorType === 4 ? 2 :
    colorType === 6 ? 4 : 0;
  if (!channels) throw new Error(`지원하지 않는 colorType=${colorType}`);

  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * channels;
  const recon = new Uint8Array(height * stride);

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowOut = y * stride;
    const rowIn = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowIn + x];
      const a = x >= channels ? recon[rowOut + x - channels] : 0;
      const b = y > 0 ? recon[rowOut - stride + x] : 0;
      const c = (x >= channels && y > 0) ? recon[rowOut - stride + x - channels] : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b;
      else if (filter === 3) pred = (a + b) >> 1;
      else if (filter === 4) pred = paeth(a, b, c);
      recon[rowOut + x] = (val + pred) & 255;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    if (colorType === 6) {
      rgba[o] = recon[i * 4];
      rgba[o + 1] = recon[i * 4 + 1];
      rgba[o + 2] = recon[i * 4 + 2];
      rgba[o + 3] = recon[i * 4 + 3];
    } else if (colorType === 2) {
      rgba[o] = recon[i * 3];
      rgba[o + 1] = recon[i * 3 + 1];
      rgba[o + 2] = recon[i * 3 + 2];
      rgba[o + 3] = 255;
    } else if (colorType === 3) {
      const idx = recon[i];
      rgba[o] = plte ? plte[idx * 3] : 0;
      rgba[o + 1] = plte ? plte[idx * 3 + 1] : 0;
      rgba[o + 2] = plte ? plte[idx * 3 + 2] : 0;
      rgba[o + 3] = trns && idx < trns.length ? trns[idx] : 255;
    } else if (colorType === 0) {
      const v = recon[i];
      rgba[o] = v;
      rgba[o + 1] = v;
      rgba[o + 2] = v;
      rgba[o + 3] = 255;
    } else if (colorType === 4) {
      const v = recon[i * 2];
      rgba[o] = v;
      rgba[o + 1] = v;
      rgba[o + 2] = v;
      rgba[o + 3] = recon[i * 2 + 1];
    }
  }

  return { width, height, rgba };
}

/** 인덱스 팔레트 PNG(colorType 3, 8비트)로 최적화 저장 (transparentIndex 지정 시 tRNS 청크 포함) */
export function writeIndexedPng(filePath, width, height, indices, paletteRgb, transparentIndex = -1) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // indexed color
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const plte = Buffer.alloc(paletteRgb.length * 3);
  for (let i = 0; i < paletteRgb.length; i++) {
    plte[i * 3] = paletteRgb[i][0];
    plte[i * 3 + 1] = paletteRgb[i][1];
    plte[i * 3 + 2] = paletteRgb[i][2];
  }

  const chunks = [PNG_SIG, makeChunk("IHDR", ihdr), makeChunk("PLTE", plte)];
  if (transparentIndex >= 0 && transparentIndex < paletteRgb.length) {
    const trns = Buffer.alloc(transparentIndex + 1, 255);
    trns[transparentIndex] = 0;
    chunks.push(makeChunk("tRNS", trns));
  }

  const raw = Buffer.alloc(height * (width + 1));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (width + 1);
    raw[rowOff] = 0; // filter None (인덱스 도트는 None 이 가장 작거나 깔끔)
    for (let x = 0; x < width; x++) {
      raw[rowOff + 1 + x] = indices[y * width + x];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  chunks.push(makeChunk("IDAT", compressed), makeChunk("IEND", Buffer.alloc(0)));
  const out = Buffer.concat(chunks);
  fs.writeFileSync(filePath, out);
  return out.length;
}
