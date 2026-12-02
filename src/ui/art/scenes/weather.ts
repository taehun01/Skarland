// 장면 배경 위 날씨(눈·눈보라·눈폭풍)·굴뚝 연기·창불·빛 오버레이.

import type { Weather } from "../../../core/explore/weather";

// ── 잔잔한 환경 오버레이 ──

/** 픽셀아트 감각으로 바람·지그재그를 타며 계단식 낙하하는 도트 눈송이 (맑음·잔눈·눈보라·눈폭풍) */
export function snowOverlay(night: boolean, variant: "town" | "road" = "road", weather: Weather = "snow"): string {
  if (weather === "clear") return "";
  if (weather === "blizzard") return blizzardOverlay(night);
  if (weather === "snowstorm") return snowstormOverlay(night);

  // [x, size(2=2x2 사각, 3=3x3 십자), path(a=우사선지그재그, b=바람우쏠림, c=넓은팔랑임, d=약한역풍), duration(s), delay(s)]
  const flakes: readonly [number, 2 | 3, "a" | "b" | "c" | "d", number, number][] =
    variant === "town"
      ? [
          [-10, 2, "b", 8.8, -1.5],
          [16, 2, "a", 9.6, -5.8],
          [44, 3, "c", 11.4, -2.4],
          [74, 2, "b", 8.4, -6.9],
          [104, 2, "d", 10.6, -3.7],
          [134, 3, "a", 11.2, -8.1],
          [164, 2, "c", 10.2, -0.9],
          [194, 2, "b", 9.0, -4.6],
          [222, 3, "a", 10.8, -7.2],
          [252, 2, "d", 11.6, -2.1],
          [278, 3, "c", 10.4, -6.3],
          [302, 2, "d", 9.4, -4.1],
          [60, 2, "a", 9.8, -8.9],
          [180, 2, "b", 8.6, -3.1],
        ]
      : [
          [-14, 2, "b", 8.4, -1.1],
          [18, 3, "a", 10.2, -5.2],
          [52, 2, "c", 11.0, -2.8],
          [82, 2, "b", 8.8, -7.4],
          [116, 3, "a", 10.6, -3.9],
          [148, 2, "d", 11.4, -8.6],
          [176, 3, "c", 10.8, -1.7],
          [208, 2, "b", 8.6, -6.1],
          [238, 3, "a", 10.4, -4.4],
          [268, 2, "b", 9.2, -7.9],
          [296, 2, "d", 9.8, -2.5],
          [96, 2, "c", 11.2, -9.3],
          [190, 2, "a", 9.6, -0.5],
          [254, 2, "d", 10.0, -5.7],
        ];

  const baseOpacity = night ? 0.68 : 0.48;
  const fill = night ? "#e2f2d6" : "#edf8e6";
  const items = flakes
    .map(([x, sz, path, dur, delay]) => {
      const cls = `scene-snow-${path}`;
      const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
      if (sz === 3) {
        return `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="1" width="3" height="1" fill="${fill}"/><rect x="${x + 1}" y="0" width="1" height="3" fill="${fill}"/></g>`;
      }
      return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${fill}" style="${style}"/>`;
    })
    .join("");
  return `<g class="overlay-snow overlay-snow-light" opacity="${baseOpacity}" aria-hidden="true">${items}</g>`;
}

/** 사선 바람을 타고 눈발이 가로지르는 눈보라 오버레이 */
function blizzardOverlay(night: boolean): string {
  // [x, size(1=2x1 작은알갱이, 2=2x2 굵은점, 3=사선눈줄기), path(a=강사선, b=급사선, c=거친돌풍), duration(s), delay(s)]
  // 사선 우측 이동을 감안해 x 를 음수(-110)부터 시작해 왼쪽 모서리까지 빈틈없이 채운다
  const flakes: readonly [number, 1 | 2 | 3, "a" | "b" | "c", number, number][] = [
    [-110, 3, "b", 2.1, -0.3],
    [-92, 2, "a", 2.5, -1.6],
    [-76, 1, "c", 2.9, -0.9],
    [-58, 3, "a", 2.2, -1.9],
    [-42, 2, "b", 2.0, -0.5],
    [-26, 1, "a", 2.8, -2.2],
    [-10, 3, "c", 2.3, -1.1],
    [4, 2, "b", 1.9, -0.2],
    [18, 1, "a", 2.7, -1.8],
    [32, 3, "a", 2.1, -0.7],
    [46, 2, "c", 2.6, -2.0],
    [60, 1, "b", 2.4, -1.3],
    [74, 3, "b", 1.8, -0.4],
    [88, 2, "a", 2.5, -1.7],
    [102, 1, "c", 3.0, -0.8],
    [116, 3, "a", 2.0, -1.5],
    [130, 2, "b", 2.2, -0.1],
    [144, 1, "a", 2.8, -2.3],
    [158, 3, "c", 2.3, -1.0],
    [172, 2, "b", 1.9, -1.6],
    [186, 1, "a", 2.6, -0.6],
    [200, 3, "a", 2.1, -1.9],
    [214, 2, "c", 2.5, -0.3],
    [228, 1, "b", 2.4, -1.4],
    [242, 3, "b", 1.9, -0.8],
    [256, 2, "a", 2.7, -2.1],
    [270, 1, "c", 2.9, -1.2],
    [284, 3, "a", 2.0, -0.5],
    [298, 2, "b", 2.2, -1.7],
    [-84, 2, "c", 2.4, -2.1],
    [-34, 3, "b", 1.9, -1.3],
    [24, 2, "a", 2.3, -0.9],
    [94, 3, "c", 2.2, -1.8],
    [152, 2, "b", 2.0, -0.7],
    [222, 3, "a", 2.1, -1.4],
    [276, 2, "c", 2.6, -0.2],
  ];

  // 바람 결을 보여 주는 얇은 가로·사선 돌풍 줄기 [x, y, w, duration(s), delay(s)]
  const gusts: readonly [number, number, number, number, number][] = [
    [-60, 16, 16, 1.8, -0.4],
    [-40, 38, 22, 1.5, -1.1],
    [-80, 62, 18, 1.9, -0.7],
    [-50, 84, 20, 1.6, -1.4],
    [-30, 98, 14, 1.7, -0.2],
  ];

  const baseOpacity = night ? 0.86 : 0.72;
  const bright = night ? "#e8fbff" : "#f4fcf0";
  const mid = night ? "#cbe4bf" : "#e2f2d6";
  const veil = night ? "#bceef7" : "#edf8e6";

  const items = flakes
    .map(([x, sz, path, dur, delay]) => {
      const cls = `scene-blizzard-${path}`;
      const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
      if (sz === 3) {
        return `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 1}" y="1" width="2" height="1" fill="${bright}"/></g>`;
      }
      if (sz === 2) {
        return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${bright}" style="${style}"/>`;
      }
      return `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="1" fill="${mid}" opacity="0.72" style="${style}"/>`;
    })
    .join("");

  const windItems = gusts
    .map(
      ([x, y, w, dur, delay]) =>
        `<rect class="scene-snow scene-blizzard-wind" x="${x}" y="${y}" width="${w}" height="1" fill="${veil}" opacity="0.28" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
    )
    .join("");

  return `<g class="overlay-snow overlay-snow-blizzard" opacity="${baseOpacity}" aria-hidden="true"><rect x="0" y="0" width="320" height="110" fill="${veil}" opacity="${night ? 0.08 : 0.1}"/>${windItems}${items}</g>`;
}

/** 사선 강풍과 굵고 빽빽한 눈발이 화면을 휘몰아치는 눈폭풍 오버레이 */
function snowstormOverlay(night: boolean): string {
  // 강한 우사선 이동(최대 +230px)을 감안해 x 를 -210 부터 330 까지 160개 눈발로 촘촘히 채운다
  const STORM_FLAKE_COUNT = 160;
  const paths = ["a", "b", "c"] as const;
  const sizes = [4, 2, 3, 1, 3, 2, 4, 3, 1, 2] as const;

  // 화면을 가로지르는 빠른 돌풍 눈안개 줄기 [x, y, w, h, opacity, duration(s), delay(s)]
  const gusts: readonly [number, number, number, number, number, number, number][] = [
    [-90, 5, 32, 1, 0.44, 0.85, -0.15],
    [-70, 12, 46, 2, 0.36, 0.72, -0.48],
    [-110, 19, 36, 1, 0.5, 0.92, -0.29],
    [-50, 26, 28, 1, 0.52, 0.68, -0.41],
    [-60, 33, 52, 2, 0.34, 0.78, -0.64],
    [-100, 40, 38, 1, 0.48, 0.88, -0.07],
    [-80, 47, 48, 2, 0.38, 0.74, -0.52],
    [-120, 54, 34, 1, 0.46, 0.95, -0.33],
    [-85, 61, 30, 1, 0.5, 0.7, -0.11],
    [-70, 68, 46, 2, 0.36, 0.8, -0.69],
    [-95, 75, 40, 1, 0.46, 0.84, -0.24],
    [-65, 82, 50, 2, 0.35, 0.76, -0.57],
    [-115, 89, 34, 1, 0.48, 0.9, -0.38],
    [-75, 96, 44, 2, 0.36, 0.75, -0.19],
    [-90, 102, 32, 1, 0.44, 0.86, -0.61],
    [-55, 106, 28, 1, 0.46, 0.71, -0.04],
  ];

  const baseOpacity = night ? 0.96 : 0.9;
  const bright = night ? "#f0fcff" : "#ffffff";
  const mid = night ? "#d6f0e4" : "#edf8e6";
  const veil = night ? "#bceef7" : "#edf8e6";

  let items = "";
  for (let i = 0; i < STORM_FLAKE_COUNT; i++) {
    const x = -210 + Math.round((i / STORM_FLAKE_COUNT) * 540) + ((i * 7) % 11) - 5;
    const path = paths[(i * 5 + 1) % 3];
    const sz = sizes[(i * 3 + 2) % sizes.length];
    const dur = Number((0.72 + ((i * 37) % 17) * 0.04).toFixed(2));
    const delay = Number((-((((i * 53 + 11) % 100) / 100) * dur)).toFixed(2));
    const cls = `scene-storm-${path}`;
    const style = `animation-duration:${dur}s;animation-delay:${delay}s`;
    if (sz === 4) {
      items += `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 2}" y="1" width="2" height="1" fill="${bright}"/><rect x="${x + 4}" y="2" width="2" height="1" fill="${mid}"/></g>`;
    } else if (sz === 3) {
      items += `<g class="scene-snow ${cls}" style="${style}"><rect x="${x}" y="0" width="2" height="1" fill="${bright}"/><rect x="${x + 2}" y="1" width="2" height="1" fill="${bright}"/></g>`;
    } else if (sz === 2) {
      items += `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="2" fill="${bright}" style="${style}"/>`;
    } else {
      items += `<rect class="scene-snow ${cls}" x="${x}" y="0" width="2" height="1" fill="${mid}" opacity="0.82" style="${style}"/>`;
    }
  }

  const windItems = gusts
    .map(
      ([x, y, w, h, op, dur, delay]) =>
        `<rect class="scene-snow scene-storm-wind" x="${x}" y="${y}" width="${w}" height="${h}" fill="${veil}" opacity="${op}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
    )
    .join("");

  return `<g class="overlay-snow overlay-snow-storm" opacity="${baseOpacity}" aria-hidden="true"><rect class="scene-snow scene-storm-veil" x="0" y="0" width="320" height="110" fill="${veil}" opacity="${night ? 0.14 : 0.18}"/>${windItems}${items}</g>`;
}

/** 굴뚝 위 도트 연기 흐름 (조금 더 도톰한 픽셀 구름 뭉치) */
export function chimneySmoke(cx: number, topY: number, night: boolean): string {
  const c1 = night ? "#3b6948" : "#60906a";
  const c2 = night ? "#79a87e" : "#96bf95";
  const puffs: readonly [number, number, number, number][] = [
    [0, -2, 6.6, -0.4],
    [2, -5, 6.6, -2.6],
    [1, -3, 6.6, -4.8],
  ];
  const body = puffs
    .map(
      ([dx, dy, dur, delay]) => `
      <g class="scene-smoke-puff" style="animation-duration:${dur}s;animation-delay:${delay}s">
        <rect x="${cx + dx - 4}" y="${topY + dy - 3}" width="8" height="4" fill="${c1}"/>
        <rect x="${cx + dx - 3}" y="${topY + dy - 5}" width="6" height="2" fill="${c2}"/>
        <rect x="${cx + dx - 2}" y="${topY + dy - 2}" width="5" height="3" fill="${c2}" opacity="0.82"/>
        <rect x="${cx + dx - 2}" y="${topY + dy + 1}" width="4" height="1" fill="${c1}" opacity="0.72"/>
      </g>`
    )
    .join("");
  return `<g class="overlay-smoke" aria-hidden="true">${body}</g>`;
}

/** 공용 부드러운 원형 빛 그라데이션 정의 (네모 테두리 없이 배경 도트 위에 자연스럽게 번짐) */
export const SCENE_GLOW_DEFS = `
  <defs>
    <radialGradient id="scene-glow-warm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff5c2" stop-opacity="0.58"/>
      <stop offset="32%" stop-color="#ffe282" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="#e8b648" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#e8b648" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="scene-glow-cool" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e8fbff" stop-opacity="0.58"/>
      <stop offset="32%" stop-color="#bceef7" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="#78c2d4" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#488fa0" stop-opacity="0"/>
    </radialGradient>
  </defs>
`;

/** 따뜻한 창불 깜빡임 (창틀 안쪽 빛 + 바깥은 부드러운 원형 번짐) */
export function warmWindowsGlow(boxes: readonly [number, number, number, number][]): string {
  const inner = boxes
    .map(([x, y, w, h], i) => {
      const dur = i % 2 === 0 ? "2.4s" : "2.9s";
      const delay = i % 2 === 0 ? "0s" : "-1.1s";
      const padX = Math.max(8, Math.round(w * 1.1));
      const padY = Math.max(7, Math.round(h * 0.9));
      return `
        <g class="scene-win-glow" style="animation-duration:${dur};animation-delay:${delay}">
          <rect x="${x - padX}" y="${y - padY}" width="${w + padX * 2}" height="${h + padY * 2}" fill="url(#scene-glow-warm)"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe282" opacity="0.28"/>
        </g>
      `;
    })
    .join("");
  return `<g class="overlay-windows" aria-hidden="true">${inner}</g>`;
}

/** 등불/화로/마법빛 단일 광원 (부드러운 원형 빛 번짐 + 미세 도트 불티/마법 입자) */
export function pointGlowOverlay(cx: number, cy: number, rx: number, ry: number, cool = false, dur = "2.4s"): string {
  const grad = cool ? "url(#scene-glow-cool)" : "url(#scene-glow-warm)";
  const sparkA = cool ? "#e8fbff" : "#fff5c2";
  const sparkB = cool ? "#78c2d4" : "#ffe282";
  const spreadX = Math.max(4, Math.round(rx * 0.45));
  const spreadY = Math.max(3, Math.round(ry * 0.35));
  return `
    <g aria-hidden="true">
      <g class="scene-win-glow" style="animation-duration:${dur}">
        <rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" fill="${grad}"/>
      </g>
      <rect class="scene-spark" x="${cx - Math.round(spreadX * 0.6)}" y="${cy - Math.round(spreadY * 0.4)}" width="1" height="1" fill="${sparkA}" style="animation-duration:2.2s;animation-delay:-0.3s"/>
      <rect class="scene-spark" x="${cx + Math.round(spreadX * 0.5)}" y="${cy - Math.round(spreadY * 0.2)}" width="1" height="1" fill="${sparkB}" style="animation-duration:2.7s;animation-delay:-1.4s"/>
      <rect class="scene-spark" x="${cx}" y="${cy - Math.round(spreadY * 0.7)}" width="1" height="1" fill="${sparkA}" style="animation-duration:1.9s;animation-delay:-0.9s"/>
    </g>
  `;
}
