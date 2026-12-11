// 적의 투명 PNG, 장면 좌표계 크기와 배경 밝기에 맞춘 실루엣 보정.

const ENEMY_PNGS = import.meta.glob<string>("../../../assets/sprites/enemies/*.png", { eager: true, import: "default" });

// 표시 폭·높이는 PNG 픽셀 크기와 별개다. PNG 파일명은 적 id와 같다.
type SpriteSpec = readonly [width: number, height: number, airborneTop?: number];

const ENEMY_SPRITES: Partial<Record<string, SpriteSpec>> = {
  // 일반·오프닝 적
  crows: [44, 42, 26],
  thug: [38, 51],
  smuggler: [32, 49],
  wolf: [67, 35],
  bear: [60, 49],
  bandit: [44, 50],
  robber: [41, 50],
  draugr: [42, 51],
  collector: [41, 49],
  snow_wolf: [67, 36],
  troll: [59, 57],
  wisp: [29, 44, 24],
  bonejoiner: [30, 51],
  rusted_knight: [41, 54],
  mimic: [38, 35],
  tut_sleeper: [47, 43],
  tut_doorward: [53, 56],
  // 정예·우두머리
  brand_pirate: [57, 60],
  black_bear: [64, 53],
  bone_armored: [56, 62],
  icehorn_troll: [61, 64],
  pirate_chief: [49, 62],
  pirate_heir: [51, 60],
  pirate_upstart: [58, 61],
  mother_bear: [48, 63],
  barrow_warrior: [59, 59],
  old_troll: [59, 65],
  frozen_sigurd: [47, 63],
  wolfkin_hunter: [71, 55],
  frost_captain: [44, 62],
  spade_gunnar: [47, 62],
  barrow_lord: [71, 56],
  dirt_hand: [32, 60],
  bonemonger: [57, 57],
  drowned_sailor: [53, 59],
  rib_draugr: [40, 64],
  nameless_king: [40, 65],
  rope_toralf: [69, 63],
  rift_wisp: [54, 54, 22],
  tut_keeper: [45, 62],
};

export function pngEnemySprite(id: string, cx: number, baseY: number, brightScene: boolean) {
  const spec = Object.hasOwn(ENEMY_SPRITES, id) ? ENEMY_SPRITES[id] : undefined;
  const url = ENEMY_PNGS[`../../../assets/sprites/enemies/${id}.png`];
  if (!spec || !url) throw new Error(`없는 적 스프라이트: ${id}`);
  const [width, height, airborneTop] = spec;
  const topY = airborneTop ?? baseY - height;
  const x = cx - Math.floor(width / 2);
  const pixelWidth = Math.round(width * 0.75);
  const pixelHeight = Math.round(height * 0.75);
  // PNG의 도트 단위로 알파를 밀고 빼서 실루엣 안쪽 경계만 물들인다.
  const edgeId = brightScene ? "enemy-edge-shade" : "enemy-edge-light";
  const offset = brightScene ? -1 : 1;
  const highlightFlock = !brightScene && id === "crows";
  const color = brightScene ? "#0f2216" : highlightFlock ? "#cbe4bf" : "#a7c8a0";
  const opacity = highlightFlock ? 0.72 : 0.58;
  const svg = `
    <defs>
      <filter id="${edgeId}" color-interpolation-filters="sRGB">
        <feOffset in="SourceAlpha" dx="${offset}" dy="${highlightFlock ? 2 : offset}" result="shifted-mask"/>
        <feComposite in="SourceAlpha" in2="shifted-mask" operator="out" result="edge-mask"/>
        <feFlood flood-color="${color}" flood-opacity="${opacity}" result="edge-color"/>
        <feComposite in="edge-color" in2="edge-mask" operator="in" result="edge"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="edge"/></feMerge>
      </filter>
    </defs>
    <svg x="${x}" y="${topY}" width="${width}" height="${height}" viewBox="0 0 ${pixelWidth} ${pixelHeight}" preserveAspectRatio="none">
      <image class="scene-sprite-img" data-sprite="${id}" href="${url}" width="${pixelWidth}" height="${pixelHeight}" filter="url(#${edgeId})"/>
    </svg>`;
  return { topY, width, svg };
}
