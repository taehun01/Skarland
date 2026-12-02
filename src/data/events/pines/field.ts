// 파인쉐이드 길 위 이벤트.

import type { EventDef } from "../types";

export const PINES_FIELD_EVENTS: readonly EventDef[] = [
  {
    id: "trap",
    place: "field",
    region: "pines",
    once: true,
    hints: ["쇠사슬이 철컥거린다", "누가 살려 달라고 외친다"],
    intro: [
      "곰덫에 발목이 물린 사냥꾼이 나무 밑동에 기대 있다. 눈 위가 붉다.",
      "\"덫 좀 벌려 주시오. 혼자선 못 하겠소.\"",
    ],
    extra: [
      {
        without: ["biter:seen"],
        text: [
          "사냥꾼이 이를 악물고 말을 잇는다. \"내 덫이 아니오. 나는 늑대를 쫓고 있었소. 사람을 무는 늑대 말이오. 벌목꾼이 둘이나 물렸지.\"",
          "\"파인쉐이드 무두장이 시그리드한테 물어보시오. 그 늑대 가죽을 본 사람은 그 여자뿐이오.\"",
        ],
      },
    ],
    // 무엇을 고르든 늑대 얘기를 들은 것은 남는다 (사슬의 시작)
    marks: ["biter:seen"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다 (프로스트비크와 같다)
    boost: { weight: 4, until: "biter:seen" },
    irsa: {
      pick: 0,
      say: "이르사가 벌써 덫 앞에 무릎을 꿇는다. \"한쪽은 내가 잡을게. 벌려.\"",
      near: "이르사가 덫 한쪽을 붙든다. \"우리 둘이면 벌어져. 반대쪽 잡아.\"",
    },
    options: [
      {
        label: "덫을 벌린다",
        deed: "kind",
        outcomes: [
          {
            weight: 7,
            text: ["이를 악물고 덫을 벌렸다. 사냥꾼이 다리를 빼낸다.", "그는 품에서 작은 병을 꺼내 건넨다. \"내가 달인 거요. 잘 듣지.\""],
            effect: { gainItem: "potion" },
          },
          {
            weight: 3,
            text: ["덫이 미끄러지며 손등을 물었다.", "둘이 같이 비명을 질렀다. 그래도 사냥꾼은 빠져나왔고, 동전 몇 닢을 놓고 갔다."],
            effect: { hp: -4, gold: [3, 6] },
          },
          {
            weight: 2,
            text: ["덫을 벌리자마자 덤불이 흔들린다. 피 냄새를 먼저 맡은 것이 있었다.", "사냥꾼이 절뚝이며 물러서는 사이 늑대가 달려든다."],
            effect: { battle: true, enemy: "wolf" },
          },
        ],
      },
      {
        label: "사냥꾼의 짐을 챙긴다",
        deed: "cruel",
        outcomes: [
          {
            weight: 5,
            text: ["사냥꾼이 욕을 퍼붓는다. 당신은 돌아보지 않는다.", "짐 속에 동전 주머니가 있었다."],
            effect: { gold: [8, 12] },
          },
          {
            weight: 5,
            text: ["짐을 뒤지는 사이, 피 냄새를 맡은 것이 나무 사이에서 나온다."],
            effect: { battle: true, enemy: "wolf" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["외침은 소나무 사이에서 금세 먹먹해진다."] }],
      },
    ],
  },
  {
    id: "honey",
    place: "field",
    region: "pines",
    hints: ["벌 떼가 윙윙거린다", "나무 구멍에서 단내가 난다"],
    intro: ["속이 빈 고목에 벌집이 들어앉았다. 구멍 가장자리로 꿀이 흘러내려 굳어 있다."],
    irsa: {
      pick: 0,
      say: "\"도끼 소리는 숲 전체가 들어.\" 이르사가 소매를 내려 손등을 덮는다. \"손으로 꺼내. 몇 방 쏘이는 게 나아.\"",
      near: "\"도끼는 두고 손으로 꺼내자. 쏘이면 우리한테 약이 있으니까.\"",
    },
    options: [
      {
        label: "손을 넣어 꿀을 꺼낸다",
        outcomes: [
          { weight: 6, text: ["몇 방 쏘였지만 꿀은 진하고 달다. 기운이 돈다."], effect: { hp: 8 } },
          { weight: 4, text: ["벌 떼가 한꺼번에 쏟아져 나왔다. 숲길을 한참 뛰었다."], effect: { hp: -3 } },
          { weight: 2, text: ["꿀 밑바닥에 밀랍으로 싼 작은 병이 박혀 있다. 누가 숨겨 둔 약이다."], effect: { gainItem: "potion" } },
        ],
      },
      {
        label: "도끼로 고목을 쪼갠다",
        outcomes: [
          {
            weight: 5,
            text: ["고목이 쩍 갈라진다. 벌집 아래, 누가 숨겨 둔 동전 주머니가 박혀 있다."],
            effect: { gold: [6, 10] },
          },
          {
            weight: 5,
            text: ["나무가 쓰러지는 소리에 덤불이 흔들린다.", "꿀 냄새를 먼저 맡은 건 당신이 아니었다."],
            effect: { battle: true, enemy: "bear" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["벌 소리가 등 뒤에서 잦아든다."] }],
      },
    ],
  },
  {
    id: "carved_tree",
    place: "field",
    region: "pines",
    hints: ["나무에 새긴 얼굴이 보인다", "가지마다 뼈 방울이 매달려 있다"],
    intro: [
      "늙은 소나무 줄기에 사람 얼굴이 새겨져 있다. 벌목꾼들이 숲에 바치는 나무다.",
      "가지마다 작은 뼈 방울이 매달려 바람에 딸랑인다. 뿌리께에 동전이 몇 닢 놓여 있다.",
    ],
    irsa: {
      pick: 2,
      say: "이르사가 나무 얼굴 앞에서 걸음을 늦춘다. \"남의 신 앞이야. 고개만 숙이고 가.\"",
      near: "\"남의 신이야. 우리는 고개만 숙이고 가자.\"",
    },
    options: [
      {
        label: "동전을 바친다",
        require: { gold: 5 },
        outcomes: [
          {
            weight: 1,
            text: ["동전을 뿌리께에 놓자 방울 소리가 한꺼번에 멎는다.", "숨이 깊어진다. 숲이 받아 준 것 같다."],
            effect: { gold: -5, maxHp: 3, hp: 3 },
          },
          { weight: 1, text: ["방울은 아무 일 없다는 듯 계속 딸랑인다."], effect: { gold: -5 } },
        ],
      },
      {
        label: "바쳐진 동전을 챙긴다",
        outcomes: [
          { weight: 5, text: ["동전은 차고 무겁다. 방울 소리가 조금 커진 것 같다."], effect: { gold: [6, 10] } },
          { weight: 2, text: ["동전을 쥐는 순간 뼈 방울 하나가 떨어져 이마를 친다. 숲이 화를 낸 것 같다."], effect: { gold: [3, 5], hp: -3 } },
          {
            weight: 5,
            text: ["\"신목에 손을 대?\" 나무 뒤에서 활시위 당기는 소리가 난다."],
            effect: { battle: true, enemy: "bandit" },
          },
        ],
      },
      {
        label: "고개만 숙이고 지나간다",
        outcomes: [{ weight: 1, text: ["나무 얼굴이 당신이 지나갈 때까지 보고 있는 것 같다."] }],
      },
    ],
  },
  {
    id: "mule",
    place: "field",
    region: "pines",
    once: true,
    hints: ["노새 울음소리가 숲을 찢는다", "진창에 수레바퀴 자국이 깊다"],
    intro: [
      "녹은 눈이 고인 진창에 행상 수레가 바퀴째 빠져 있다. 늙은 행상이 노새 고삐를 당기다 주저앉는다.",
      "수레 옆판에 반쯤 벗겨진 문장이 있다. 어느 집 마차였던 것을 고쳐 쓴 모양이다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 수레 옆판의 문장을 손끝으로 한 번 쓸어 보고 금세 손을 뗀다. \"…밀어 줘. 저 노인 혼자선 해 지기 전에 못 나가.\"",
      near: "\"이 길, 예전엔 마차가 자주 다녔어. 진창 빠지는 데도 늘 여기였고.\" 이르사가 바퀴 뒤에 어깨를 댄다. \"우리 둘이면 나가.\"",
    },
    options: [
      {
        label: "수레를 밀어 준다",
        deed: "kind",
        outcomes: [
          { weight: 5, text: ["바퀴가 쑥 빠져나온다. 행상이 고개를 몇 번이나 숙이며 동전을 쥐여 준다."], effect: { gold: [4, 7] } },
          {
            weight: 3,
            text: ["바퀴가 빠지며 수레가 뒤로 밀렸다. 발등을 찧었다.", "행상이 미안하다며 동전 몇 닢을 더 얹어 준다."],
            effect: { hp: -3, gold: [3, 5] },
          },
          { weight: 2, text: ["행상이 수레 안에서 작은 병 하나를 꺼낸다. \"팔다 남은 거요. 쓰시오.\""], effect: { gainItem: "potion" } },
        ],
      },
      {
        label: "노새 짐에서 몇 개 슬쩍한다",
        deed: "cruel",
        check: { skill: "sneak", base: 0.45, perSkill: 0.025 },
        outcomes: [
          { weight: 5, text: ["행상이 고삐에 매달린 사이 짐 자루 하나를 풀었다. 동전과 바늘 몇 개가 들었다."], effect: { gold: [8, 12] } },
          { weight: 3, text: ["노새가 뒷발로 정확히 무릎을 걷어찼다. 짐은 하나도 못 챙겼다."], effect: { hp: -4 } },
          {
            weight: 2,
            text: ["\"남의 짐을 뒤져?\" 수레 뒤에서 도끼 든 사내가 나온다. 행상을 따라붙던 숲 도적이다. 둘 다 같은 짐을 노렸다."],
            effect: { battle: true, enemy: "bandit" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 노새 울음소리가 한참 이어진다."] }],
      },
    ],
  },
];
