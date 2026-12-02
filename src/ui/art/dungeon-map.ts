// 다녀온 방과 그 갈래의 미탐색 다음 방(점선)을 펼치는 가로 던전 지도 (07.5 녹색+포인트 도트 아이콘 리뉴얼).

import type { Dungeon } from "../../core/explore/dungeon";

const ICONS = {
  // 싸움: 교차된 강철 검 + 호박빛 코등이
  battle:
    '<path d="M11 2h3v3L6 13H3v-3z" fill="#cbe4bf"/><path d="M2 2h3l8 8v3h-3L2 5z" fill="#96bf95"/><rect x="3" y="10" width="3" height="2" fill="#e8b648"/><rect x="10" y="10" width="3" height="2" fill="#e8b648"/>',
  // 우두머리: 뿔 달린 해골 + 차가운 푸른 눈빛
  chief:
    '<rect x="2" y="1" width="2" height="4" fill="#96bf95"/><rect x="12" y="1" width="2" height="4" fill="#96bf95"/><path d="M4 3h8v2h2v5h-2v2h-1v3H9v-2H7v2H5v-3H4v-2H2V5h2z" fill="#e2f2d6"/><rect x="4" y="6" width="3" height="2" fill="#78c2d4"/><rect x="9" y="6" width="3" height="2" fill="#78c2d4"/><rect x="7" y="9" width="2" height="2" fill="#0a180f"/>',
  // 이벤트: 어둠 속 호박빛 등불
  event:
    '<rect x="6" y="1" width="4" height="2" fill="#79a87e"/><rect x="4" y="3" width="8" height="9" fill="#2e573b"/><rect x="6" y="5" width="4" height="5" fill="#e8b648"/><rect x="7" y="6" width="2" height="3" fill="#fff5c2"/><rect x="5" y="12" width="6" height="2" fill="#79a87e"/>',
  // 쉼터: 따뜻한 모닥불
  shelter:
    '<path d="M7 1h2v3h2v3h2v5H3V7h2V4h2z" fill="#bd8630"/><path d="M7 4h2v3h2v4H5V7h2z" fill="#e8b648"/><rect x="7" y="7" width="2" height="3" fill="#fff5c2"/><rect x="2" y="13" width="12" height="2" fill="#546642"/>',
  // 입구: 계단/아치 표식 (빈 방과 구분)
  entrance:
    '<rect x="3" y="2" width="10" height="12" fill="#1c3b27"/><rect x="4" y="3" width="8" height="10" fill="#0a180f"/><rect x="5" y="10" width="6" height="2" fill="#60906a"/><rect x="6" y="7" width="4" height="2" fill="#4b7b57"/><rect x="7" y="4" width="2" height="2" fill="#2e573b"/>',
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
      const pathD = `M${x1} ${y}H${elbow}V${child.pos.y}H${x2}`;
      if (!unvisited) {
        links.push(`<path class="dungeon-map-link-wall" d="${pathD}"/>`);
      }
      links.push(`<path class="dungeon-map-link${unvisited ? " is-unvisited" : ""}" d="${pathD}"/>`);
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
        <title>미탐색 방</title>
        <rect class="dungeon-map-tile" x="-15" y="-12" width="${ROOM_WIDTH}" height="${ROOM_HEIGHT}"/>
        <rect x="-2" y="-3" width="4" height="1" fill="#4b7b57" opacity="0.65"/>
        <rect x="1" y="-2" width="1" height="2" fill="#4b7b57" opacity="0.65"/>
        <rect x="-1" y="0" width="2" height="1" fill="#4b7b57" opacity="0.65"/>
        <rect x="-1" y="2" width="2" height="2" fill="#4b7b57" opacity="0.65"/>
      </g>`;
    }
    const icon = room.kind;
    const active = id === d.current;
    const title = [active ? "현재 방" : null, id === 0 ? "입구" : icon === "empty" ? "빈 방" : LABELS[icon]]
      .filter(Boolean)
      .join(" · ");
    const symbolKey = icon !== "empty" ? icon : id === 0 ? "entrance" : null;
    const symbol = symbolKey ? `<g class="dungeon-map-icon" transform="translate(-8 -8)">${ICONS[symbolKey]}</g>` : "";
    // 돌바닥 내곽 음영·하이라이트 + 현재 방 호박빛 모서리 브래킷
    const bevel = `<rect x="-13" y="-10" width="26" height="1" fill="#2e573b" opacity="0.55"/><rect x="-13" y="-10" width="1" height="20" fill="#2e573b" opacity="0.45"/><rect x="-13" y="9" width="26" height="1" fill="#06120b" opacity="0.7"/>`;
    const chiefTrim =
      icon === "chief"
        ? `<rect x="-14" y="-11" width="2" height="2" fill="#78c2d4"/><rect x="12" y="-11" width="2" height="2" fill="#78c2d4"/><rect x="-14" y="9" width="2" height="2" fill="#78c2d4"/><rect x="12" y="9" width="2" height="2" fill="#78c2d4"/>`
        : "";
    const currentCorners = active
      ? `<path d="M-16 -8V-13H-11M11 -13H16V-8M-16 8V13H-11M11 13H16V8" fill="none" stroke="#e8b648" stroke-width="1.5"/>`
      : "";
    return `<g class="dungeon-map-room${active ? " is-current" : ""}${icon === "chief" ? " is-chief" : ""}" transform="translate(${x} ${y})">
      <title>${title}</title>
      <rect class="dungeon-map-tile" x="-15" y="-12" width="${ROOM_WIDTH}" height="${ROOM_HEIGHT}"/>
      ${bevel}${chiefTrim}${symbol}${currentCorners}
    </g>`;
  });

  return `<div class="dungeon-map">
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="던전 지도" shape-rendering="crispEdges">
      ${links.join("")}${tiles.join("")}
    </svg>
  </div>`;
}
