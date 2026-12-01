// 다녀온 방과 그 갈래의 미탐색 다음 방(점선)을 펼치는 가로 지도. 미탐색 방은 내용 아이콘 없이 점선 칸으로만 보인다.

import type { Dungeon } from "../core/dungeon";

const ICONS = {
  battle: '<path d="M10 2h2v4L6 12l-2-2 6-6zM2 9l5 5-2 2-5-5z" fill="#b8d8b2"/>',
  chief:
    '<path d="M4 2h8v2h2v6h-2v2h-1v3H9v-2H7v2H5v-3H4v-2H2V4h2z" fill="#edf8e9"/><rect x="4" y="6" width="3" height="2" fill="#0e1710"/><rect x="9" y="6" width="3" height="2" fill="#0e1710"/><rect x="7" y="9" width="2" height="2" fill="#0e1710"/>',
  event: '<path d="M3 2h7v2h2v4H9v3H6V7h3V5H3zM6 13h3v3H6z" fill="#96b692"/>',
  shelter:
    '<path d="M7 1h2v4h2v3h2v4H3V8h2V5h2z" fill="#88c684"/><path d="M7 7h2v2h2v3H5V9h2z" fill="#d6ebd0"/><path d="M2 14h12v2H2z" fill="#587456"/>',
} as const;

const LABELS = { battle: "싸움", chief: "우두머리", event: "이벤트", shelter: "쉼터" };
const ROOM_WIDTH = 30;
const ROOM_HEIGHT = 24;
const COLUMN = 44;
const ROW = 32;

export function dungeonMap(d: Dungeon): string {
  const nodes: { id: number; x: number; y: number }[] = [];
  const links: string[] = [];
  let lanes = 0;

  function visit(id: number): { x: number; y: number } {
    const room = d.rooms[id];
    const children = room.visited ? room.children.map((childId) => ({ id: childId, pos: visit(childId) })) : [];
    const x = 19 + room.depth * COLUMN;
    const y = children.length
      ? Math.round((children[0].pos.y + children[children.length - 1].pos.y) / 2)
      : 16 + lanes++ * ROW;
    nodes.push({ id, x, y });
    for (const child of children) {
      const x1 = x + ROOM_WIDTH / 2;
      const x2 = child.pos.x - ROOM_WIDTH / 2;
      const elbow = Math.round((x1 + x2) / 2);
      const unvisited = !d.rooms[child.id].visited;
      links.push(
        `<path class="dungeon-map-link${unvisited ? " is-unvisited" : ""}" d="M${x1} ${y}H${elbow}V${child.pos.y}H${x2}"/>`
      );
    }
    return { x, y };
  }

  visit(0);
  const width = Math.max(...nodes.map((n) => n.x)) + 19;
  const height = Math.max(ROW, lanes * ROW);

  const tiles = nodes.map(({ id, x, y }) => {
    const room = d.rooms[id];
    if (!room.visited) {
      return `<g class="dungeon-map-room is-unvisited" transform="translate(${x} ${y})">
        <title>미탐색 방</title><rect class="dungeon-map-tile" x="-15" y="-12" width="${ROOM_WIDTH}" height="${ROOM_HEIGHT}"/>
      </g>`;
    }
    const icon = room.kind;
    const active = id === d.current;
    const title = [active ? "현재 방" : null, id === 0 ? "입구" : icon === "empty" ? "빈 방" : LABELS[icon]]
      .filter(Boolean)
      .join(" · ");
    const symbol = icon === "empty" ? "" : `<g class="dungeon-map-icon" transform="translate(-8 -8)">${ICONS[icon]}</g>`;
    return `<g class="dungeon-map-room${active ? " is-current" : ""}${icon === "chief" ? " is-chief" : ""}" transform="translate(${x} ${y})">
      <title>${title}</title><rect class="dungeon-map-tile" x="-15" y="-12" width="${ROOM_WIDTH}" height="${ROOM_HEIGHT}"/>${symbol}
    </g>`;
  });

  return `<div class="dungeon-map">
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="던전 지도" shape-rendering="crispEdges">
      ${links.join("")}${tiles.join("")}
    </svg>
    <div class="dungeon-map-legend">
      ${Object.entries(ICONS)
        .map(([id, art]) => `<span><svg viewBox="0 0 16 16" aria-hidden="true">${art}</svg>${LABELS[id as keyof typeof LABELS]}</span>`)
        .join("")}
      <span><i class="dungeon-map-key-unvisited"></i>미탐색 방</span>
      <span><i class="dungeon-map-key-current"></i>현재 방</span>
    </div>
  </div>`;
}
