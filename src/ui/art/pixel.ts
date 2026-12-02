// 문자열 픽셀맵을 SVG <rect> 묶음으로 변환한다(연속된 같은 색 가로 픽셀 병합).

export type PixelPalette = Record<string, string>;

export function renderPixelRows(rows: readonly string[], pal: PixelPalette, ox: number, oy: number, s = 1): string {
  let out = "";
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || ch === " ") {
        x++;
        continue;
      }
      const fill = pal[ch];
      if (!fill) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < row.length && row[x + run] === ch) run++;
      out += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${run * s}" height="${s}" fill="${fill}"/>`;
      x += run;
    }
  }
  return out;
}
