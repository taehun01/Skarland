// 전투·장면 싸움·은신·우두머리·적 상태·죽음 공통 글.

import { FOE_KINDS, type EnemyKind } from "../data/foes";
import { josa, vary } from "../shared/format";

const ENEMY_STATUS: readonly { min: number; text: string }[] = [
  { min: 1, text: "멀쩡하다" },
  { min: 0.6, text: "상처를 입었다" },
  { min: 0.3, text: "비틀거린다" },
  { min: 0, text: "곧 쓰러질 것 같다" },
];

const STATUS_BY_KIND: Record<EnemyKind, readonly { min: number; text: string }[]> = {
  human: ENEMY_STATUS,
  beast: [
    { min: 1, text: "기세가 사납다" },
    { min: 0.6, text: "피를 흘린다" },
    { min: 0.3, text: "움직임이 눈에 띄게 굼뜨다" },
    { min: 0, text: "숨이 넘어갈 듯 헐떡인다" },
  ],
  undead: [
    { min: 1, text: "눈구멍의 빛이 또렷하다" },
    { min: 0.6, text: "뼈마디에 금이 갔다" },
    { min: 0.3, text: "뼈마디가 덜걱거린다" },
    { min: 0, text: "눈구멍의 빛이 꺼져 간다" },
  ],
  frost: [
    { min: 1, text: "냉기가 거세다" },
    { min: 0.6, text: "서리가 부스러져 떨어진다" },
    { min: 0.3, text: "몸 곳곳이 쩍쩍 갈라졌다" },
    { min: 0, text: "곧 무너질 것 같다" },
  ],
};

/** 적 id와 남은 체력 비율에 맞는 상태 묘사 */
export function enemyStatus(id: string, ratio: number): string {
  return STATUS_BY_KIND[FOE_KINDS[id] ?? "human"].find((st) => ratio >= st.min)!.text;
}

export const BATTLE_TEXT = {
  start: (name: string) =>
    vary([`${josa(name, "이/가")} 길을 막는다.`, `${josa(name, "이/가")} 앞을 가로막고 선다.`, `${josa(name, "이/가")} 곧장 덤벼든다.`], name),
  spot: (name: string) =>
    vary([`앞쪽에 ${josa(name, "이/가")} 보인다.`, `저만치 ${josa(name, "이/가")} 있다.`, `걸음을 멈춘다. 앞에 ${josa(name, "이/가")} 있다.`], name),
  attack: (name: string, dmg: number) =>
    vary(
      [
        `${josa(name, "을/를")} 베었다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `빈틈을 보고 ${josa(name, "을/를")} 내리그었다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `한 걸음 파고들어 ${josa(name, "을/를")} 쳤다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `날이 ${name}에게 박혔다가 빠져나왔다. <span class="dim">[적 체력 -${dmg}]</span>`,
      ],
      name,
      dmg,
    ),
  hit: (name: string, dmg: number) =>
    vary(
      [
        `${name}의 일격이 파고들었다. <span class="dim">[체력 -${dmg}]</span>`,
        `피하지 못했다. ${josa(name, "이/가")} 몸에 부딪쳐 왔다. <span class="dim">[체력 -${dmg}]</span>`,
        `${name}에게 한 대 맞았다. 이가 맞부딪친다. <span class="dim">[체력 -${dmg}]</span>`,
        `몸이 휘청인다. ${name}의 공격이 들어왔다. <span class="dim">[체력 -${dmg}]</span>`,
      ],
      name,
      dmg,
    ),
  dodged: (name: string) =>
    vary(
      [
        `몸을 비틀어 ${name}의 공격을 흘려냈다.`,
        `반 걸음 물러나 ${name}의 일격을 피했다.`,
        `${name}의 공격이 허공을 갈랐다.`,
      ],
      name,
    ),
  guard: "몸을 웅크려 막는다.",
  noItem: "쓸 만한 것이 없다.",
  power: (name: string, dmg: number) =>
    vary(
      [
        `온몸을 실어 ${josa(name, "을/를")} 내리쳤다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `숨을 들이켜고, 있는 힘껏 ${josa(name, "을/를")} 후려쳤다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `발을 박고 어깨째 ${josa(name, "을/를")} 내려찍었다. <span class="dim">[적 체력 -${dmg}]</span>`,
      ],
      name,
      dmg,
    ),
  noStamina: "숨이 차서 힘을 실을 수 없다. 기력이 모자란다.",
  fleeNoStamina: "다리가 풀려 달아날 수 없다. 기력이 모자란다.",
  frozen: (name: string) => `${josa(name, "이/가")} 얼어붙어 꼼짝 못 한다.`,
  fled: "등을 돌려 달아났다.",
  fleeFailed: "달아나려 했지만 붙잡혔다.",
  won: (name: string, gold: number) =>
    vary(
      [
        `${josa(name, "을/를")} 쓰러뜨렸다. <span class="dim">[골드 +${gold}]</span>`,
        `${josa(name, "이/가")} 쓰러져 다시 일어나지 않는다. <span class="dim">[골드 +${gold}]</span>`,
        `${josa(name, "이/가")} 무너진다. 그제야 숨을 고른다. <span class="dim">[골드 +${gold}]</span>`,
      ],
      name,
      gold,
    ),
};

export const SNEAK_TEXT = {
  sneakLabel: "몰래 지나간다",
  ambushLabel: (cost: number) => `기습한다 <span class="st">기력 -${cost}</span>`,
  ambushNoStamina: "숨이 차서 기습할 수 없다. 기력이 모자란다.",
  fightLabel: (gain: number) => `맞선다 <span class="st">기력 +${gain}</span>`,
  notice: (name: string) => `${josa(name, "은/는")} 아직 이쪽을 눈치채지 못했다.`,
  chiefNotice: (name: string) => `${josa(name, "은/는")} 아직 이쪽을 눈치채지 못했다. 비켜 갈 길은 없다.`,
  sneaked: (name: string) =>
    vary(
      [`숨을 죽이고 ${josa(name, "을/를")} 비켜 지나갔다. 끝내 들키지 않았다.`, `몸을 낮추고 바람 아래로 돌았다. ${josa(name, "은/는")} 끝내 돌아보지 않았다.`],
      name,
    ),
  ambushed: (name: string, dmg: number) =>
    vary(
      [
        `등 뒤로 다가가 ${josa(name, "을/를")} 덮쳤다. <span class="dim">[적 체력 -${dmg}]</span>`,
        `소리 없이 다가가 ${name}의 뒤를 쳤다. <span class="dim">[적 체력 -${dmg}]</span>`,
      ],
      name,
      dmg,
    ),
  spotted: (name: string) =>
    vary(
      [`발밑에서 무언가 바스락거렸다. ${josa(name, "이/가")} 고개를 돌린다.`, `발끝에 채인 돌이 데구루루 굴렀다. ${josa(name, "이/가")} 이쪽을 본다.`],
      name,
    ),
  ambushSpotted: (name: string) =>
    vary(
      [`기습하려다 발이 미끄러졌다. ${josa(name, "이/가")} 빈틈을 놓치지 않고 덮친다.`, `다가서던 찰나 들켰다. ${josa(name, "이/가")} 매섭게 반격한다.`],
      name,
    ),
  fight: (name: string, gain = 0) =>
    gain > 0 ? `숨을 고르고 ${josa(name, "을/를")} 정면으로 마주 본다. <span class="dim">[기력 +${gain}]</span>` : `${josa(name, "을/를")} 마주 본다.`,
};

export const SCENE_TEXT = {
  sneakLabel: "몰래 지나간다",
  ambushLabel: (cost: number) => `먼저 덮친다 <span class="st">기력 -${cost}</span>`,
  fightLabel: (gain: number) => `맞선다 <span class="st">기력 +${gain}</span>`,
  pressLabel: "밀어붙인다",
  fleeLabel: (cost: number) => `물러선다 <span class="st">기력 -${cost}</span>`,
  runeLabel: "룬을 쓴다",
  itemLabel: "아이템을 쓴다",
  ambushNoStamina: "숨이 차서 덮칠 수 없다. 기력이 모자란다.",
  faced: (name: string) => `${josa(name, "이/가")} 이쪽을 노려본다. 비켜 갈 틈은 없다.`,
  loss: (n: number) => `<span class="dim">[체력 -${n}]</span>`,
  goldLoss: (n: number) => `<span class="dim">[골드 -${n}]</span>`,
  cannotPay: "낼 것이 없다.",
  pay: (p: { gold?: number; item?: string; st?: number; mp?: number }) =>
    [
      p.gold ? `<span class="gold">골드 ${p.gold}</span>` : "",
      p.item ? `<span class="dim">${p.item}</span>` : "",
      p.st ? `<span class="st">기력 -${p.st}</span>` : "",
      p.mp ? `<span class="mp">마력 -${p.mp}</span>` : "",
    ]
      .filter(Boolean)
      .join(" "),
  sneaked: (name: string) =>
    vary(
      [`숨을 죽이고 ${josa(name, "을/를")} 비켜 지나갔다. 끝내 들키지 않았다.`, `몸을 낮추고 바람 아래로 돌았다. ${josa(name, "은/는")} 끝내 돌아보지 않았다.`],
      name,
    ),
  sneakSpotted: (name: string) =>
    vary(
      [`발밑에서 무언가 바스락거렸다. ${josa(name, "이/가")} 고개를 돌리더니 곧장 달려든다.`, `발끝에 채인 돌이 굴렀다. ${josa(name, "이/가")} 먼저 덮쳐 온다.`],
      name,
    ),
  ambushSpotted: (name: string) =>
    vary(
      [`덮치려다 발이 미끄러졌다. ${josa(name, "이/가")} 빈틈을 놓치지 않고 파고든다.`, `다가서던 찰나 들켰다. ${josa(name, "이/가")} 매섭게 되받아친다.`],
      name,
    ),
  ambushClean: (name: string) =>
    vary([`등 뒤로 다가가 단숨에 ${josa(name, "을/를")} 덮쳤다. 돌아볼 틈도 없었다.`, `소리 없이 다가가 ${name}의 뒤를 쳤다. 그것으로 끝이었다.`], name),
  ambushHit: (name: string) =>
    vary([`등 뒤를 크게 베었다. ${josa(name, "이/가")} 비틀거리며 돌아선다.`, `첫 칼이 깊이 들어갔다. ${josa(name, "이/가")} 피를 흘리며 덤벼든다.`], name),
  fightClean: (name: string) =>
    vary(
      [
        `${josa(name, "이/가")} 달려들 때 반 걸음 비켜 섰다. 날이 먼저 닿았다.`,
        `몇 번 맞부딪친 끝에 ${josa(name, "이/가")} 쓰러졌다. 숨만 조금 찼다.`,
        `빈틈이 보였다. 망설이지 않고 파고들었다. ${josa(name, "은/는")} 다시 일어나지 못했다.`,
      ],
      name,
    ),
  fightHurt: (name: string) =>
    vary(
      [
        `${josa(name, "과/와")} 한참을 엉켜 싸웠다. 끝내 쓰러뜨렸지만 몸 여기저기가 욱신거린다.`,
        `몇 번을 맞고서야 ${josa(name, "을/를")} 눕혔다. 숨이 거칠다.`,
        `피가 튀었다. 반은 ${name}의 것, 반은 이쪽의 것이다.`,
      ],
      name,
    ),
  fightPushed: (name: string) =>
    vary(
      [`${josa(name, "이/가")} 생각보다 세다. 한 대 크게 맞고 뒤로 밀렸다.`, `발이 미끄러졌다. ${josa(name, "이/가")} 그 틈을 파고들어 몰아붙인다.`],
      name,
    ),
  secondAsk: (name: string) => `${josa(name, "이/가")} 다시 다가온다. 어떻게 할까.`,
  press: {
    clean: (name: string) =>
      vary([`이를 악물고 다시 파고들었다. 이번에는 날이 먼저 닿았다. ${josa(name, "이/가")} 쓰러진다.`, `물러서지 않았다. 되받아친 칼에 ${josa(name, "이/가")} 무너졌다.`], name),
    hurt: (name: string) =>
      vary([`맞고, 또 맞으면서도 밀어붙였다. 끝내 ${josa(name, "이/가")} 먼저 쓰러졌다.`, `몇 번을 휘청이면서도 끝까지 버텼다. 끝내 서 남은 쪽은 이쪽이다.`], name),
    pushed: (name: string) =>
      vary(
        [`${josa(name, "은/는")} 끈질겼다. 피투성이가 되어서야 겨우 숨통을 끊었다.`, `몇 번이나 쓰러질 뻔했다. 마지막 한 번을 더 버텼을 뿐이다.`],
        name,
      ),
  } as Record<"clean" | "hurt" | "pushed", (name: string) => string>,
  fled: (name: string) => vary([`등을 돌려 내달렸다. ${josa(name, "은/는")} 쫓아오지 않았다.`, `뒷걸음질 치다 몸을 돌려 달렸다. 숨이 턱에 닿을 때까지.`], name),
  fledHurt: (name: string) =>
    vary([`돌아서는 등에 ${name}의 공격이 꽂혔다. 그래도 멈추지 않고 달렸다.`, `달아나다 한 대 맞았다. 비틀거리면서도 끝내 떨쳐 냈다.`], name),
};

export const BOSS_TEXT = {
  warn: {
    heavy: (name: string) => `${josa(name, "이/가")} 크게 숨을 들이켠다. 다음 일격은 무거울 것이다.`,
    double: (name: string) => `${josa(name, "이/가")} 몸을 낮추고 두 손에 힘을 모은다.`,
    summon: (name: string) => `${josa(name, "이/가")} 뒤쪽 어둠을 향해 소리친다.`,
    brace: (name: string) => `${josa(name, "이/가")} 몸을 웅크리고 버틸 자세를 잡는다.`,
  } as Record<"heavy" | "double" | "summon" | "brace", (name: string) => string>,
  heavy: (name: string, dmg: number) => `${name}의 일격이 내리꽂힌다. 뼈까지 울린다. <span class="dim">[체력 -${dmg}]</span>`,
  heavyDodged: (name: string) => `몸을 낮춰 ${name}의 무거운 일격을 간신히 피했다.`,
  double: (name: string, a: number, b: number) => `${josa(name, "이/가")} 연달아 두 번 친다. <span class="dim">[체력 -${a}, -${b}]</span>`,
  doubleDodged: (name: string, a: number | null, b: number | null) =>
    a === null && b === null
      ? `${josa(name, "이/가")} 연달아 두 번 휘둘렀지만 모두 피했다.`
      : a === null
        ? `첫 일격은 피했지만 이어진 ${name}의 공격에 맞았다. <span class="dim">[체력 -${b}]</span>`
        : `${name}의 첫 일격에 맞았으나 두 번째는 흘려냈다. <span class="dim">[체력 -${a}]</span>`,
  summon: (minion: string) => `어둠 속에서 ${josa(minion, "이/가")} 뛰쳐나와 곁을 에워싼다.`,
  minionHit: (minion: string, dmg: number) => `${josa(minion, "이/가")} 옆에서 찔러 온다. <span class="dim">[체력 -${dmg}]</span>`,
  minionDodged: (minion: string) => `${josa(minion, "이/가")} 옆에서 찔러 왔지만 몸을 비틀어 피했다.`,
  brace: (name: string) => `${josa(name, "이/가")} 몸을 굳혔다. 다음 공격은 잘 들어가지 않을 것이다.`,
  opened: (name: string) => `받아 낸 일격의 반동으로 ${josa(name, "이/가")} 휘청인다. 빈틈이 보인다.`,
  braced: (name: string) => `${josa(name, "이/가")} 굳힌 몸으로 받아 낸다. 피해가 크게 줄었다.`,
  broken: (name: string) => `${name}의 기세가 꺾였다. 준비하던 일격은 나오지 않았다.`,
  weak: {
    fire: (name: string, more: number) => `불길이 ${name}에게 옮겨붙어 번진다. <span class="dim">[적 체력 -${more}]</span>`,
    frost: (name: string) => `${josa(name, "이/가")} 얼음 속에 깊이 갇혔다. 한동안 움직이지 못한다.`,
    ambush: (name: string) => `${name}의 등 뒤가 완전히 비어 있었다. 깊이 들어갔다.`,
    power: (name: string) => `묵직한 일격에 ${name}의 몸이 크게 흔들린다.`,
  },
};

export const DEATH = "쓰러졌다. 눈앞이 천천히 어두워지고, 추위도 더는 느껴지지 않는다. 여행은 여기서 끝난다.";
