// 스카르란드 07.5 마스터 도트 팔레트 (07 UI 어두운 녹색 프레임 + 레퍼런스 시안 기준)

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 핵심 어두운 녹색 명암 (UI --bg-page #0a110c ~ 눈/낮하늘 #e2f2d6)
export const GREEN_RAMP = [
  "#06120b", // 0: 가장 깊은 밤 그림자 / 외곽선
  "#0a180f", // 1: 밤하늘 깊은 어둠 (UI 프레임과 자연스럽게 이어짐)
  "#0f2216", // 2: 깊은 숲 그림자
  "#152e1e", // 3: 어두운 소나무 / 먼 숲 실루엣
  "#1c3b27", // 4: 소나무 어두운 잎 / 어두운 목재
  "#244930", // 5: 중간 어두운 잎 / 지붕 그림자
  "#2e573b", // 6: 중간 소나무 / 벽면
  "#3b6948", // 7: 밝은 소나무 / 중간 산
  "#4b7b57", // 8: 연한 솔잎 / 이끼 / 눈 그림자
  "#60906a", // 9: 중간 안개 / 눈 음영
  "#79a87e", // 10: 먼 산 / 밝은 잎
  "#96bf95", // 11: 연한 안개 / 눈 반사광
  "#b3d3ac", // 12: 밝은 눈 음영 / 낮 하늘 하단
  "#cbe4bf", // 13: 낮 하늘 기본 / 눈 표면
  "#e2f2d6", // 14: 가장 밝은 눈 하이라이트 / 별빛
];

// 나무 줄기·통나무 벽·바위에 자연스럽게 섞이는 어두운 올리브-우드 톤 (녹색 기조 유지)
export const BARK_RAMP = [
  "#1b2416", // 어두운 나무껍질 그림자
  "#2b3821", // 중간 어두운 통나무
  "#3d4d30", // 중간 목재결
  "#546642", // 밝은 목재결
];

// 따뜻한 불빛 포인트 (창불 · 모닥불 · 등불의 노랑 · 호박)
export const WARM_RAMP = [
  "#4c3718", // 불빛 번짐 어두운 가장자리
  "#805a22", // 따뜻한 호박 음영
  "#bd8630", // 중간 호박빛
  "#e8b648", // 밝은 창불 노랑
  "#ffe282", // 창문 중심 밝은 빛
  "#fff5c2", // 가장 밝은 불빛 심지
];

// 차가운 마법빛 포인트 (서리 · 오로라 · 푸른 불 · 고분 횃불의 청록 · 하늘)
export const COOL_RAMP = [
  "#183c47", // 어두운 청록 그림자
  "#2a6170", // 중간 청록
  "#488fa0", // 밝은 청록
  "#78c2d4", // 서리 하늘빛
  "#bceef7", // 밝은 마법 하이라이트
];

export const PALETTE_PRESETS = {
  green_pure: [...GREEN_RAMP, ...BARK_RAMP],
  green_warm: [...GREEN_RAMP, ...BARK_RAMP, ...WARM_RAMP],
  green_cool: [...GREEN_RAMP, ...BARK_RAMP, ...COOL_RAMP],
  green_full: [...GREEN_RAMP, ...BARK_RAMP, ...WARM_RAMP, ...COOL_RAMP],
};

export function getPaletteRgb(presetName = "green_warm") {
  const hexes = PALETTE_PRESETS[presetName];
  if (!hexes) {
    throw new Error(`알 수 없는 팔레트 프리셋: ${presetName} (가능: ${Object.keys(PALETTE_PRESETS).join(", ")})`);
  }
  return hexes.map(hexToRgb);
}

/** 지각 가중 색 거리 (어두운 녹색과 따뜻한 불빛의 구분에 유리한 redmean 가중치) */
export function colorDistanceSq(r1, g1, b1, r2, g2, b2) {
  const rMean = (r1 + r2) * 0.5;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db;
}

export function nearestPaletteIndex(r, g, b, paletteRgb) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < paletteRgb.length; i++) {
    const p = paletteRgb[i];
    const d = colorDistanceSq(r, g, b, p[0], p[1], p[2]);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}
