// 도트 장면의 공통 조각: SVG 틀, 낮·밤 하늘, 눈, 산, 소나무, 거인 뼈, 모닥불, 나그네·이르사 실루엣.

export function wrapSvg(inner: string, label: string): string {
  return `<svg viewBox="0 0 320 110" class="scene-svg" role="img" aria-label="${label}">${inner}</svg>`;
}

export function sky(night: boolean, aurora = false): string {
  return night ? nightSky(aurora) : daySky();
}

export function daySky(): string {
  return `
    <rect x="0" y="0" width="320" height="110" fill="#b8cfe2"/>
    <rect x="0" y="0" width="320" height="34" fill="#7fa8cc"/>
    <rect x="0" y="34" width="320" height="28" fill="#a2c2dd"/>
    <!-- 북방 겨울 해 -->
    <ellipse cx="264" cy="20" rx="22" ry="14" fill="#fff3c9" opacity="0.32"/>
    <rect x="258" y="14" width="12" height="12" fill="#fff7dc"/>
    <rect x="260" y="16" width="8" height="8" fill="#ffffff"/>
    <!-- 낮은 겨울 구름 -->
    <rect x="34" y="16" width="34" height="6" fill="#e8f1f8" opacity="0.82"/>
    <rect x="42" y="12" width="18" height="4" fill="#f4f8fc" opacity="0.88"/>
    <rect x="132" y="24" width="44" height="6" fill="#e8f1f8" opacity="0.72"/>
    <rect x="144" y="20" width="22" height="4" fill="#f4f8fc" opacity="0.8"/>
    <rect x="206" y="14" width="28" height="5" fill="#e8f1f8" opacity="0.65"/>
  `;
}

export function nightSky(aurora = false): string {
  const stars = [
    [22, 12], [58, 22], [94, 10], [132, 18], [176, 8], [218, 20], [260, 11], [296, 24], [148, 30], [74, 34],
  ]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#d9e4f5" opacity="0.65"/>`)
    .join("");
  const auroraBand = aurora
    ? `
      <rect x="40" y="10" width="160" height="8" fill="#328a7b" opacity="0.32"/>
      <rect x="78" y="18" width="174" height="7" fill="#52c4b4" opacity="0.24"/>
      <rect x="118" y="25" width="130" height="5" fill="#7eb4e0" opacity="0.2"/>
    `
    : "";
  return `
    <rect x="0" y="0" width="320" height="110" fill="#0d111c"/>
    <rect x="0" y="0" width="320" height="36" fill="#121829"/>
    <rect x="0" y="36" width="320" height="28" fill="#171f33"/>
    ${auroraBand}
    ${stars}
  `;
}

export function snowDots(): string {
  const pts = [
    [18, 24], [64, 48], [110, 32], [156, 54], [204, 28], [248, 44], [290, 34], [42, 72], [274, 68],
  ];
  return pts.map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#eef4ff" opacity="0.45"/>`).join("");
}

export function mountains(fill: string, cap: string): string {
  return `
    <polygon points="0,78 46,38 96,78" fill="${fill}"/>
    <polygon points="46,38 34,50 58,50" fill="${cap}" opacity="0.45"/>
    <polygon points="74,78 140,28 206,78" fill="${fill}"/>
    <polygon points="140,28 122,44 158,44" fill="${cap}" opacity="0.45"/>
    <polygon points="184,78 258,34 320,78" fill="${fill}"/>
    <polygon points="258,34 242,48 274,48" fill="${cap}" opacity="0.45"/>
  `;
}

export function pineTree(x: number, y: number, s = 1, night = true): string {
  const w = (n: number) => Math.round(n * s);
  const c1 = night ? "#233c34" : "#3a6656";
  const c2 = night ? "#1d332d" : "#2f5749";
  const c3 = night ? "#172a25" : "#26473c";
  const c4 = night ? "#13221f" : "#1e3a31";
  const tr = night ? "#30241d" : "#543d2e";
  return `
    <rect x="${x - w(2)}" y="${y - w(22)}" width="${w(4)}" height="${w(5)}" fill="${c1}"/>
    <rect x="${x - w(6)}" y="${y - w(17)}" width="${w(12)}" height="${w(5)}" fill="${c2}"/>
    <rect x="${x - w(9)}" y="${y - w(12)}" width="${w(18)}" height="${w(6)}" fill="${c3}"/>
    <rect x="${x - w(11)}" y="${y - w(6)}" width="${w(22)}" height="${w(6)}" fill="${c4}"/>
    <rect x="${x - w(2)}" y="${y}" width="${w(4)}" height="${w(5)}" fill="${tr}"/>
  `;
}

export function giantRibs(x: number, y: number, night = true): string {
  const b1 = night ? "#70695d" : "#9c9384";
  const b2 = night ? "#8c8373" : "#b8afa0";
  const b3 = night ? "#635d52" : "#8a8274";
  const b4 = night ? "#7d7567" : "#a89f90";
  return `
    <rect x="${x}" y="${y}" width="6" height="28" fill="${b1}"/>
    <rect x="${x + 6}" y="${y - 6}" width="18" height="6" fill="${b2}"/>
    <rect x="${x + 24}" y="${y}" width="6" height="24" fill="${b1}"/>
    <rect x="${x + 40}" y="${y + 4}" width="6" height="24" fill="${b3}"/>
    <rect x="${x + 46}" y="${y - 2}" width="16" height="6" fill="${b4}"/>
    <rect x="${x + 62}" y="${y + 4}" width="6" height="20" fill="${b3}"/>
  `;
}

export function campfire(x: number, y: number): string {
  return `
    <ellipse cx="${x}" cy="${y + 8}" rx="28" ry="8" fill="#e08938" opacity="0.18"/>
    <rect x="${x - 10}" y="${y + 4}" width="20" height="4" fill="#4f3526"/>
    <rect x="${x - 8}" y="${y + 6}" width="16" height="3" fill="#2e1e15"/>
    <rect x="${x - 6}" y="${y - 2}" width="12" height="6" fill="#e06438" class="flame"/>
    <rect x="${x - 4}" y="${y - 6}" width="8" height="8" fill="#f0a841" class="flame"/>
    <rect x="${x - 2}" y="${y - 4}" width="4" height="4" fill="#fff0b8" class="flame"/>
  `;
}

export function travelerSilhouette(x: number, y: number): string {
  return `
    <ellipse cx="${x}" cy="${y + 5}" rx="8" ry="3" fill="#090a0f" opacity="0.55"/>
    <rect x="${x - 3}" y="${y - 16}" width="6" height="5" fill="#d9c6a3"/>
    <rect x="${x - 5}" y="${y - 11}" width="10" height="10" fill="#3d4961"/>
    <rect x="${x - 4}" y="${y - 1}" width="3" height="6" fill="#222633"/>
    <rect x="${x + 1}" y="${y - 1}" width="3" height="6" fill="#222633"/>
    <rect x="${x + 6}" y="${y - 14}" width="2" height="19" fill="#7a5e44"/>
    <rect x="${x + 5}" y="${y - 16}" width="4" height="3" fill="#e0ad48"/>
  `;
}

/** 야영지 모닥불 앞에 앉아 쉬는 기본 캐릭터 실루엣 */
export function seatedTraveler(x: number, y: number): string {
  return `
    <g class="player-sprite">
      <ellipse cx="${x}" cy="${y + 2}" rx="9" ry="3" fill="#090a0f" opacity="0.58"/>
      <rect x="${x - 3}" y="${y - 13}" width="6" height="5" fill="#d9c6a3"/>
      <rect x="${x - 5}" y="${y - 8}" width="10" height="8" fill="#3d4961"/>
      <rect x="${x - 3}" y="${y}" width="8" height="3" fill="#222633"/>
    </g>
  `;
}

/** 동료 이르사 도트 실루엣: 기본 캐릭터 체형에 은빛 긴 생머리 묘사 */
export function irsaSilhouette(x: number, y: number, down: boolean): string {
  if (down) {
    return `
      <g class="ally-sprite down">
        <ellipse cx="${x}" cy="${y + 3}" rx="9" ry="3" fill="#090a0f" opacity="0.6"/>
        <!-- 기본 앉은 체형 -->
        <rect x="${x - 3}" y="${y - 12}" width="6" height="5" fill="#d9c6a3"/>
        <rect x="${x - 5}" y="${y - 7}" width="10" height="8" fill="#53637d"/>
        <rect x="${x - 4}" y="${y + 1}" width="8" height="3" fill="#222633"/>
        <!-- 은빛 긴 생머리 -->
        <rect x="${x - 5}" y="${y - 14}" width="8" height="3" fill="#e6eef8"/>
        <rect x="${x - 6}" y="${y - 12}" width="3" height="10" fill="#dce5f0"/>
        <rect x="${x - 7}" y="${y - 10}" width="1" height="7" fill="#c2cedf"/>
      </g>
    `;
  }
  return `
    <g class="ally-sprite">
      <ellipse cx="${x}" cy="${y + 5}" rx="8" ry="3" fill="#090a0f" opacity="0.55"/>
      <!-- 기본 캐릭터 체형 -->
      <rect x="${x - 3}" y="${y - 16}" width="6" height="5" fill="#d9c6a3"/>
      <rect x="${x - 5}" y="${y - 11}" width="10" height="10" fill="#53637d"/>
      <rect x="${x - 4}" y="${y - 1}" width="3" height="6" fill="#222633"/>
      <rect x="${x + 1}" y="${y - 1}" width="3" height="6" fill="#222633"/>
      <!-- 은빛 땋은 머리와 은 머리핀 -->
      <rect x="${x - 5}" y="${y - 18}" width="8" height="3" fill="#e6eef8"/>
      <rect x="${x - 6}" y="${y - 16}" width="3" height="12" fill="#dce5f0"/>
      <rect x="${x - 7}" y="${y - 14}" width="1" height="9" fill="#c2cedf"/>
      <rect x="${x - 4}" y="${y - 15}" width="1" height="10" fill="#eef4ff"/>
      <rect x="${x - 6}" y="${y - 5}" width="2" height="2" fill="#ffffff"/>
    </g>
  `;
}
