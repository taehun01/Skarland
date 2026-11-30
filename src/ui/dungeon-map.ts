// 다녀온 방만 펼치는 가로 지도. 미탐색 문은 방 안의 점으로 남긴다.

import type { Dungeon } from "../core/dungeon";

const ICONS = {
  battle: '<path d="M10 2h2v4L6 12l-2-2 6-6zM2 9l5 5-2 2-5-5z" fill="#e78a76"/>',
  event: '<path d="M3 2h7v2h2v4H9v3H6V7h3V5H3zM6 13h3v3H6z" fill="#e3af49"/>',
  shelter: '<path d="M7 1h2v4h2v3h2v4H3V8h2V5h2z" fill="#e06438"/><path d="M7 7h2v2h2v3H5V9h2z" fill="#ffd97d"/><path d="M2 14h12v2H2z" fill="#aa7d59"/>',
  end: '<path d="M1 2h3v12H1zM6 2h3v12H6zM11 2h3v12h-3z" fill="#a3acc0"/>',
} as const;

const LABELS = { battle: "싸움", event: "이벤트", shelter: "쉼터", end: "막다른 방" };
const ROOM_WIDTH = 30;
const ROOM_HEIGHT = 25;
const COLUMN = 42;
const ROW = 34;

export function dungeonMap(d: Dungeon): string {
  const nodes: { id: number; x: number; y: number }[] = [];
  const links: string[] = [];
  let lanes = 0;

  function visit(id: number): { x: number; y: number } {
    const room = d.rooms[id];
    const children = room.children.filter((child) => d.rooms[child].visited).map(visit);
    const x = 19 + room.depth * COLUMN;
    const y = children.length ? Math.round((children[0].y + children[children.length - 1].y) / 2) : 17 + lanes++ * ROW;
    nodes.push({ id, x, y });
    for (const child of children) {
      const elbow = x + COLUMN / 2;
      links.push(`<path class="dungeon-map-link" d="M${x} ${y}H${elbow}V${child.y}H${child.x}"/>`);
    }
    return { x, y };
  }

  visit(0);
  const width = Math.max(...nodes.map((n) => n.x)) + 19;
  const height = lanes * ROW;
  const tiles = nodes.map(({ id, x, y }) => {
    const room = d.rooms[id];
    const icon = room.kind === "chief" ? "battle" : room.kind;
    const end = room.children.length === 0;
    const active = id === d.current;
    const pending = room.children.filter((child) => !d.rooms[child].visited);
    const title = [
      active ? "현재 방" : null,
      id === 0 ? "입구" : (icon === "empty" ? "빈 방" : LABELS[icon]),
      end ? LABELS.end : null,
      ...pending.map(() => "미탐색 문"),
    ].filter(Boolean).join(" · ");
    const symbol = icon === "empty" ? "" : `<g class="dungeon-map-icon" transform="translate(-11 -9)">${ICONS[icon]}</g>`;
    const stop = end ? `<g class="dungeon-map-end" transform="translate(${symbol ? 4 : -7} -7) scale(.72)">${ICONS.end}</g>` : "";
    const dots = pending.map((_, i) => `<rect class="dungeon-map-door" x="${7 - i * 6}" y="6" width="3" height="3"/>`).join("");
    return `<g class="dungeon-map-room${active ? " is-current" : ""}" transform="translate(${x} ${y})">
      <title>${title}</title><rect class="dungeon-map-tile" x="-15" y="-12" width="${ROOM_WIDTH}" height="${ROOM_HEIGHT}"/>${symbol}${stop}${dots}
    </g>`;
  });
  return `<div class="dungeon-map">
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="던전 지도" shape-rendering="crispEdges">
      ${links.join("")}${tiles.join("")}
    </svg>
    <div class="dungeon-map-legend">
      ${Object.entries(ICONS).map(([id, art]) => `<span><svg viewBox="0 0 16 16" aria-hidden="true">${art}</svg>${LABELS[id as keyof typeof LABELS]}</span>`).join("")}
      <span><i class="dungeon-map-key-door"></i>미탐색 문</span><span><i class="dungeon-map-key-current"></i>현재 방</span>
    </div>
  </div>`;
}
