// 프로스트비크 숨은 장소 샛길과 방 이벤트.

import type { EventDef } from "../types";

export const HARBOR_HIDDEN_EVENTS: readonly EventDef[] = [
  // ── 숨은 장소의 샛길 (03 G5) ──
  {
    id: "path_sunken_light",
    place: "field",
    region: "harbor",
    without: ["found:sunken_light"],
    marks: ["found:sunken_light"],
    hints: ["썰물에 돌길 하나가 드러나 있다", "바다 쪽으로 기운 탑 그림자"],
    intro: ["썰물이 빠진 갯바위 사이로 돌을 깐 길이 바다 쪽으로 이어진다.", "길 끝, 반쯤 물에 잠긴 등대가 기울어 서 있다. 꼭대기 등불 자리가 검게 그을었다."],
    irsa: {
      pick: 1,
      say: "\"물 들어오기 전에 못 나오면 갇혀.\" 이르사가 물때를 가늠한다. \"자리만 봐 둬.\"",
      near: "\"물때를 잘 봐야 해. 우리 다음에 썰물 맞춰 오자.\"",
    },
    options: [
      {
        label: "돌길을 따라 등대로 가 본다",
        outcomes: [{ weight: 1, text: ["미끄러운 돌을 하나씩 딛고 등대 문 앞까지 걸었다."], effect: { enter: "sunken_light" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["기운 등대의 방향을 눈에 담아 둔다. 프로스트비크에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_gull_cave",
    place: "field",
    region: "harbor",
    without: ["found:gull_cave"],
    marks: ["found:gull_cave"],
    hints: ["갈매기 떼가 하얀 바위 밑을 맴돈다", "바위 굴에서 나무 삐걱이는 소리"],
    intro: ["갈매기 똥으로 하얗게 된 바위 밑에 파도가 판 굴이 있다.", "굴 안쪽에서 큰 나무가 삐걱이는 소리가 난다. 파도가 칠 때마다 배 한 척이 우는 소리다."],
    irsa: {
      pick: 1,
      say: "이르사가 굴 안을 들여다본다. \"배가 처박혀 있어. 사람이 탔던 배야.\" 그녀가 물러선다. \"다음에 와.\"",
      near: "\"배가 처박혀 있어. 누가 아직 타고 있을지도 몰라.\" 이르사가 칼자루에 손을 얹은 당신 손을 본다. \"…우리 준비하고 다음에 오자.\"",
    },
    options: [
      {
        label: "굴 안으로 들어가 본다",
        outcomes: [{ weight: 1, text: ["무릎까지 차오른 바닷물을 헤치고 굴 안으로 들어간다."], effect: { enter: "gull_cave" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["하얀 바위 모양을 눈에 담아 둔다. 프로스트비크에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 가라앉은 등대 (data/places.ts sunken_light) ──
  {
    id: "sl_stairs",
    place: "scene",
    region: "harbor",
    hints: ["물에 잠긴 나선 계단"],
    intro: ["아래층은 물에 잠겼다. 계단 벽에 기름통이 줄지어 매달려 있다. 모두 비었다.", "기름통마다 숯으로 날짜가 적혀 있다. 마지막 통의 날짜만 손이 떨렸다."],
    options: [
      {
        label: "젖은 계단을 조심해 오른다",
        outcomes: [
          { weight: 2, text: ["한 칸 한 칸 올랐다. 위로 갈수록 바닷소리가 멀어진다."] },
          { weight: 1, text: ["이끼 낀 계단에서 발이 미끄러졌다. 정강이가 돌 모서리에 찍혔다."], effect: { hp: -3 } },
        ],
      },
      {
        label: "물에 잠긴 아래층을 더듬어 본다",
        outcomes: [
          { weight: 2, text: ["찬물 속에서 동전 몇 닢을 건졌다. 배에서 등대지기에게 던져 준 삯이었을 것이다."], effect: { gold: [3, 6], hp: -2 } },
          { weight: 1, text: ["물속에서 무언가 손을 문다. 바다 까마귀 떼가 둥지를 틀고 있었다."], effect: { battle: true, enemy: "crows" } },
        ],
      },
    ],
  },
  {
    id: "sl_lamp",
    place: "scene",
    region: "harbor",
    hints: ["그을린 등불 방"],
    intro: [
      "꼭대기 등불 방. 등잔 앞 의자에 기름 먹인 외투 하나가 걸쳐져 있다. 주인은 없다.",
      "벽에 숯으로 쓴 글. \"기름이 떨어졌다. 의자를 태운다. 내일은 침대를 태운다. 불은 끄지 않는다.\" 방 안에 침대는 없다. 의자만 하나 남았다.",
    ],
    options: [
      {
        label: "외투를 집어 든다",
        outcomes: [{ weight: 1, text: ["외투가 무겁고 따뜻하다. 소매 끝이 그을렸다. 마지막까지 불 가까이 앉아 있었던 사람의 옷이다."] }],
      },
      {
        label: "남은 의자를 등잔에 넣고 불을 한 번 지핀다",
        outcomes: [{ weight: 1, text: ["오랜만에 등대 꼭대기에 불이 붙는다. 먼바다에서 배 한 척이 뱃고동을 짧게 울린다.", "외투를 집어 들고 계단을 내려간다."], effect: { hp: 4 } }],
      },
    ],
  },

  // ── 숨은 장소: 데드타이드 코브 (data/places.ts gull_cave) ──
  {
    id: "gc_wreck",
    place: "scene",
    region: "harbor",
    hints: ["굴에 처박힌 '그레이 걸'호"],
    intro: [
      "배 위로 기어오르자 갑판이 기울어 있다. 돛대는 부러져 굴 천장에 걸렸다. 갑판에 밧줄로 묶인 짐이 그대로다.",
      "선장실 쪽에서 물 떨어지는 소리가 규칙적으로 들린다. 누가 걷는 소리 같기도 하다.",
    ],
    options: [
      {
        label: "묶인 짐을 풀어 본다",
        outcomes: [
          { weight: 2, text: ["소금에 전 향신료 자루. 아직 냄새가 난다."], effect: { gainItem: "spice" } },
          { weight: 1, text: ["짐을 푸는 사이 갑판이 크게 기울었다. 난간에 부딪혔다."], effect: { hp: -3 } },
        ],
      },
      {
        label: "곧장 선장실로 간다",
        outcomes: [{ weight: 1, text: ["기울어진 갑판을 짚으며 선장실 쪽으로 간다. 물 떨어지는 소리가 가까워진다."] }],
      },
    ],
  },
];
