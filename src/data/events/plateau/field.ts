// 윈드워치 길 위 이벤트.

import type { EventDef } from "../types";

export const PLATEAU_FIELD_EVENTS: readonly EventDef[] = [
  {
    id: "frozen",
    place: "field",
    region: "plateau",
    once: true,
    hints: ["눈 속에 손 하나가 삐져나와 있다", "까마귀가 눈밭을 쪼고 있다"],
    intro: ["눈 더미 밖으로 장갑 낀 손이 나와 있다. 파 보니 얼어 죽은 여행자다. 짐을 멘 그대로다."],
    extra: [
      {
        without: ["patrol:letter"],
        text: [
          "얼어붙은 품 안에 기름종이로 싼 편지가 있다. 종이가 누렇다. 이 사람보다 훨씬 오래된 편지다.",
          "\"위핑월 얼음굴에 갇혔다. 열둘 모두 아직 숨이 붙어 있다. 봉화를 보면 와 달라. — 순찰대장 토르스테인\" 겉봉에는 \"윈드워치 봉화지기에게\"라고 적혀 있다.",
          "이 사람은 이걸 초소로 가져가던 길이었던 모양이다. 편지를 품에 넣었다.",
        ],
      },
    ],
    // 무엇을 고르든 편지를 찾은 것은 남는다 (사슬의 시작)
    marks: ["patrol:letter"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다
    boost: { weight: 4, until: "patrol:letter" },
    irsa: {
      pick: 1,
      say: "이르사가 얼어붙은 손을 잠깐 내려다본다. \"눈이라도 덮어 줘. 까마귀 밥으로 두긴 그렇잖아.\"",
      near: "\"눈을 덮어 주자. 우리도 언젠가 눈밭에 쓰러질지 모르는 처지니까.\"",
    },
    options: [
      {
        label: "짐을 뒤진다",
        outcomes: [
          { weight: 5, text: ["얼어붙은 주머니를 칼로 쪼개 열었다. 동전이 들어 있다."], effect: { gold: [8, 14] } },
          { weight: 2, text: ["짐 속에 마개도 따지 않은 약병이 있다."], effect: { gainItem: "potion" } },
          {
            weight: 3,
            text: ["시체의 입에서 하얀 김이 새어 나온다. 그건 숨이 아니다.", "냉기가 사람 모양으로 일어선다."],
            effect: { battle: true, enemy: "wisp" },
          },
        ],
      },
      {
        label: "눈을 덮어 묻어 준다",
        outcomes: [
          { weight: 6, text: ["손가락이 얼어 감각이 없다. 그래도 다 덮었다."], effect: { hp: -3 } },
          { weight: 4, text: ["눈을 덮다가 그의 허리춤에서 동전 주머니를 발견했다. 받아 두기로 했다."], effect: { gold: [5, 9] } },
          { weight: 2, text: ["다 덮고 일어서니 손끝이 하얗다. 그의 짐에서 꺼낸 약 한 병으로 손을 녹였다. 남은 병은 챙겼다."], effect: { gainItem: "potion", hp: -1 } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["까마귀들이 다시 내려앉는다."] }],
      },
    ],
  },
  {
    id: "hot_spring",
    place: "field",
    region: "plateau",
    hints: ["얼음 사이로 김이 오른다", "눈이 녹은 둥근 자리"],
    intro: ["얼음 바위 사이에 둥근 웅덩이가 있다. 물에서 김이 오르고, 둘레만 눈이 녹아 이끼가 파랗다."],
    irsa: {
      pick: 1,
      say: "이르사가 웅덩이 둘레의 커다란 발자국을 가리킨다. \"트롤 자리야. 나는 원래 뜨거운 물 별로고, 물만 떠 가.\"",
      near: "\"발자국이 커. 몸 담갔다간 봉변당해. 우리 물만 뜨고 가자.\"",
    },
    options: [
      {
        label: "몸을 담근다",
        outcomes: [
          { weight: 7, text: ["뜨거운 물이 언 뼈마디를 하나씩 풀어 준다. 한참 그대로 있었다."], effect: { hp: 10 } },
          {
            weight: 3,
            text: ["물 건너편 김 속에서 커다란 그림자가 몸을 일으킨다.", "이 물을 아는 건 사람만이 아니다."],
            effect: { battle: true, enemy: "troll" },
          },
          { weight: 2, text: ["발끝에 무언가 걸린다. 누가 빠뜨린 동전 주머니가 바닥 이끼에 묻혀 있다."], effect: { hp: 6, gold: [4, 8] } },
        ],
      },
      {
        label: "물을 떠 간다",
        outcomes: [{ weight: 1, text: ["빈 병에 물을 받았다. 식어도 약 기운은 남을 것이다."], effect: { gainItem: "potion" } }],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["김이 바람에 꺾여 흩어진다."] }],
      },
    ],
  },
  {
    id: "patrol",
    place: "field",
    region: "plateau",
    once: true,
    hints: ["바람 속에서 뿔피리가 울린다", "눈에 꽂힌 창 하나"],
    intro: [
      "눈보라 속에서 털가죽을 뒤집어쓴 순찰병 하나가 비틀거리며 나타난다.",
      "\"초소가… 어느 쪽이오? 동료들을 잃었소.\"",
    ],
    irsa: {
      pick: 0,
      say: "\"혼자 보내면 이 눈보라에 못 버텨.\" 이르사가 순찰병을 보고 담담히 말한다. \"초소까지 데려다줘.\"",
      near: "\"초소까지 같이 가자. 우리 셋이면 설원 늑대도 쉽게 못 덤벼.\"",
    },
    options: [
      {
        label: "초소까지 같이 걷는다",
        deed: "kind",
        outcomes: [
          {
            weight: 6,
            text: ["한참을 같이 걸었다. 돌벽이 보이자 순찰병이 품삯을 나눠 준다.", "\"이 고원에선 혼자 다니지 마시오.\""],
            effect: { gold: [8, 12] },
          },
          {
            weight: 4,
            text: ["둘의 발자국을 따라온 것이 있었다. 눈보라 속에서 이빨이 번쩍인다."],
            effect: { battle: true, enemy: "snow_wolf" },
          },
          {
            weight: 2,
            text: ["초소 돌벽 앞에서 순찰병이 제 털장갑을 벗어 준다. \"이걸 끼시오. 나는 이제 불 앞에 앉으니까.\"", "손이 따뜻하다. 몸까지 풀린다."],
            effect: { hp: 6 },
          },
        ],
      },
      {
        label: "방향만 가리켜 준다",
        outcomes: [{ weight: 1, text: ["순찰병은 고개를 끄덕이고 눈보라 속으로 사라진다."] }],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["뿔피리 소리가 한 번 더 울리고 끊긴다."] }],
      },
    ],
  },
  {
    id: "sled",
    place: "field",
    region: "plateau",
    once: true,
    hints: ["눈보라 속에서 개가 짖는다", "뒤집힌 썰매 날이 눈 위로 솟아 있다"],
    intro: [
      "썰매 하나가 눈 둔덕에 처박혀 뒤집혀 있다. 썰매 개 셋이 줄에 엉켜 낑낑댄다.",
      "썰매 밑에서 열두어 살쯤 된 아이가 기어 나온다. 입술이 파랗다. \"아버지가 초소에서 기다려요. 썰매만 세워 주시면 돼요.\"",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 엉킨 개 줄을 살핀다. \"애 혼자선 못 세워. 잠깐 손 보태 줘.\"",
      near: "이르사가 먼저 개 줄을 풀기 시작한다. \"우리가 세워 주면 해 지기 전에 초소에 닿겠네.\"",
    },
    options: [
      {
        label: "썰매를 일으켜 세워 준다",
        deed: "kind",
        outcomes: [
          { weight: 5, text: ["썰매를 바로 세우고 개 줄을 풀었다. 아이가 말린 고기 한 줄을 내민다. 짜고 질기지만 속이 데워진다."], effect: { hp: 6 } },
          {
            weight: 3,
            text: ["썰매가 생각보다 무거워 허리를 삐끗했다.", "아이가 꼭 쥐고 있던 동전 몇 닢을 내민다. 받지 않으려 해도 손에 쥐여 준다."],
            effect: { hp: -3, gold: [3, 5] },
          },
          { weight: 2, text: ["개 냄새를 따라온 것이 있었다. 눈보라 속에서 하얀 늑대가 이빨을 드러낸다."], effect: { battle: true, enemy: "snow_wolf" } },
        ],
      },
      {
        label: "썰매에 실린 짐을 챙긴다",
        deed: "cruel",
        outcomes: [
          { weight: 5, text: ["아이가 울며 개 줄에 매달리는 사이 짐 자루를 풀었다. 초소에 팔 털가죽 값이 들어 있다."], effect: { gold: [10, 14] } },
          { weight: 3, text: ["짐 속에 약병 하나가 있다. 아버지에게 가져가던 것인 모양이다."], effect: { gainItem: "potion" } },
          { weight: 2, text: ["짐을 뒤지는 사이 썰매 개 하나가 줄을 끊고 달려들어 팔을 물었다."], effect: { hp: -5 } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["개 짖는 소리가 눈보라에 묻힌다."] }],
      },
    ],
  },
  {
    id: "ice_crevasse",
    place: "field",
    region: "plateau",
    hints: ["얼음 틈 너머에 나무 상자가 걸려 있다", "얇은 빙판이 쩍쩍 울린다"],
    intro: [
      "눈길 옆이 길게 갈라져 푸른 얼음 틈이 벌어져 있다. 그 너머 바람 막힌 턱에 초소 문양이 찍힌 보급 상자가 얹혀 있다.",
      "건너갈 길은 얇게 얼어붙은 눈다리 하나뿐이다. 무게가 실리면 금세 꺼질 모양이다.",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 눈다리 가장자리를 발끝으로 톡 쳐 본다. 금이 길게 간다. \"생각보다 얇네. 굳이 건너지 말고 돌아서.\"",
      near: "\"얼음이 너무 얇아. 상자 하나 때문에 우리 발목을 걸진 말자.\"",
    },
    options: [
      {
        label: "몸을 가볍게 놀려 얼음 다리를 건넌다",
        check: { skill: "sneak", base: 0.4, perSkill: 0.025 },
        outcomes: [
          {
            weight: 1,
            text: ["숨을 고르고 발끝으로만 디뎌 단숨에 건넜다. 상자 안에 기름 단지와 동전이 들어 있다."],
            effect: { gold: [8, 12], gainItem: "bomb" },
          },
          {
            weight: 1,
            text: ["중간쯤에서 얼음이 쩍 갈라졌다. 얼음 모서리를 붙잡고 겨우 기어 나왔지만 손과 무릎이 찢어졌다."],
            effect: { hp: -5 },
          },
        ],
      },
      {
        label: "돌아간다",
        outcomes: [{ weight: 1, text: ["바람이 틈 속으로 휘몰아쳐 들어간다. 굳이 건널 일은 아니다."] }],
      },
    ],
  },
];
