// 본베일 숨은 장소와 메인 블리크본 배로우 이벤트.

import type { EventDef } from "../types";

export const BONES_HIDDEN_EVENTS: readonly EventDef[] = [
  // ── 숨은 장소의 샛길 (03 G5) ──
  {
    id: "path_rib_hollow",
    place: "field",
    region: "bones",
    without: ["found:rib_hollow"],
    marks: ["found:rib_hollow"],
    hints: ["휘어진 거인 뼈 사이로 굴이 보인다", "뼈 지붕 아래서 찬 바람이 분다"],
    intro: ["길에서 조금 떨어진 비탈에 거인 갈비뼈 몇 대가 지붕처럼 휘어 솟아 있다.", "뼈와 뼈 사이로 굴 입구가 검다. 찬 바람이 안쪽에서 밀려 나온다."],
    irsa: {
      pick: 1,
      say: "이르사가 뼈 지붕 아래로 스며 나오는 냉기를 본다. \"거인 뼈 굴이네. 룬이 울려. 오늘은 자리만 봐 둬.\"",
      near: "\"뼈 기운이 꽤 강해. 네가 오래 보는 거 알아. 우리 채비 챙겨서 다음에 오자.\"",
    },
    options: [
      {
        label: "갈비뼈 굴로 들어가 본다",
        outcomes: [{ weight: 1, text: ["뼈 기둥 사이로 몸을 숙이고 들어간다."], effect: { enter: "rib_hollow" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["갈비뼈가 몇 대인지 세어 두었다. 본베일에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_nameless_king",
    place: "field",
    region: "bones",
    without: ["found:nameless_king"],
    marks: ["found:nameless_king"],
    hints: ["선 돌이 모두 안쪽으로 쓰러진 봉분", "홀로 선 큰 봉분이 보인다"],
    intro: ["골짜기 안쪽, 다른 봉분보다 갑절은 큰 봉분이 홀로 서 있다. 둘레의 선 돌이 모두 안쪽으로 쓰러졌다.", "누가 일부러 쓰러뜨린 것처럼 가지런하다."],
    irsa: {
      pick: 1,
      say: "\"선 돌을 일부러 안쪽으로 눕혀 놨네. 안에 뭔가를 가둬 둔 거야.\" 이르사가 발을 멈춘다. \"오늘은 자리만 봐 둬.\"",
      near: "\"이름까지 지워서 가둬 둔 무덤이야. 함부로 열지 말고 우리 다음에 준비해서 오자.\"",
    },
    options: [
      {
        label: "봉분으로 가 본다",
        outcomes: [{ weight: 1, text: ["쓰러진 선 돌을 넘어 봉분 입구로 간다."], effect: { enter: "nameless_king" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["쓰러진 돌의 방향을 눈에 담아 둔다. 본베일에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 요툰립 동굴 (data/places.ts rib_hollow). 흠집 난 거인 뼈 장면 (G9 자리) ──
  {
    id: "rh_rib",
    place: "scene",
    region: "bones",
    hints: ["흠집 난 갈비뼈 기둥"],
    intro: [
      "굴 안쪽 갈비뼈 기둥 하나에 가는 흠집이 위에서 아래로 줄지어 나 있다. 짐승 발톱 자국은 아니다. 너무 가지런하다.",
      "오래 보고 있으면 눈이 아프다. 기둥 발치에 오래된 무덤 자리가 있다. 흙이 숨 쉬듯 들썩인다.",
    ],
    extra: [{ needs: ["main:done"], without: ["letter:blood"], text: ["이제는 안다. 흠집이 아니라 글자다. 기둥 한가운데, 아래로 흘러내리는 두 획이 또렷하다."] }],
    options: [
      {
        label: "흘러내리는 글자를 읽는다",
        when: { needs: ["main:done"], without: ["letter:blood"] },
        outcomes: [{ weight: 1, text: ["입 안에 쇠 맛이 돈다. 손목 안쪽 핏줄이 한 번 크게 뛴다. 피다."], effect: { letter: "blood" } }],
      },
      {
        label: "흠집을 들여다본다",
        when: { without: ["main:done"] },
        outcomes: [{ weight: 1, text: ["흠집은 끊어졌다 이어지고, 이어졌다 꺾인다. 뜻은 모르겠다. 눈을 감아도 한동안 흠집이 보인다."] }],
      },
      {
        label: "흠집 난 뼈 조각을 떼어 간다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["칼끝으로 기둥 귀퉁이를 쪼아 냈다. 떼어 낸 조각에는 흠집이 없다. 흠집은 기둥에만 남아 있다."], effect: { gainItem: "giant_bone" } }],
      },
      {
        label: "무덤 자리의 흙을 고른다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["흙을 손으로 고르게 덮었다. 들썩임이 잠깐 멎는다."] }],
      },
    ],
  },

  // ── 숨은 장소: 할로우 크라운 배로우 (data/places.ts nameless_king). 흠집 난 거인 뼈 장면 ──
  {
    id: "nk_door",
    place: "scene",
    region: "bones",
    hints: ["이름이 긁힌 돌문"],
    intro: ["돌문 위 이름 자리가 정으로 긁혀 있다. 긁은 자국이 깊고 고르다. 한 번에 한 것이 아니라 여러 날에 걸쳐 했다.", "문은 안쪽으로 조금 열려 있다."],
    options: [
      {
        label: "돌문을 밀어 연다",
        outcomes: [{ weight: 1, text: ["돌문이 바닥을 긁으며 열린다. 어깨가 결린다."], effect: { hp: -2 } }],
      },
      {
        label: "긁힌 이름 자리를 손끝으로 더듬어 본다",
        outcomes: [{ weight: 1, text: ["글자 하나 남지 않았다. 지운 사람은 이 이름이 정말 싫었던 모양이다.", "문틈으로 몸을 비집고 들어간다."] }],
      },
    ],
  },
  {
    id: "nk_bone",
    place: "scene",
    region: "bones",
    hints: ["거인 뼈를 베고 누운 관"],
    intro: [
      "무덤방 한가운데 거인 정강이뼈 하나가 가로누워 있고, 그것을 베개 삼아 관이 놓여 있다. 정강이뼈 표면에 가는 흠집이 줄지어 있다.",
      "관 둘레에 껴묻거리가 흩어져 있다. 금은 없다. 누가 금만 골라 가고 이름까지 지운 것이다.",
    ],
    extra: [{ needs: ["main:done"], text: ["정강이뼈의 흠집도 이제 글자로 보인다. 하지만 한 글자도 읽히지 않는다. 아직 엮을 수 없는 글자다."] }],
    options: [
      {
        label: "정강이뼈의 흠집을 본다",
        outcomes: [{ weight: 1, text: ["흠집은 왕의 머리맡에서 시작해 발치에서 끝난다. 뜻은 모르겠다. 누가 왕보다 먼저 이 뼈에 무언가를 적었다."] }],
      },
      {
        label: "남은 껴묻거리를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["청동 팔찌 하나와 동전 몇 닢. 금을 가져간 이가 남긴 부스러기다."], effect: { gold: [6, 10] } }],
      },
      {
        label: "흩어진 껴묻거리를 관 둘레에 다시 놓는다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["팔찌와 그릇을 관 둘레에 가지런히 놓았다. 이름은 못 돌려줘도 이건 돌려줄 수 있다."] }],
      },
    ],
  },

  // ── 다 본 요툰립 동굴에 첫 장을 마친 뒤 다시 오면 (03 G9, data/places.ts letter) ──
  {
    id: "rh_letter",
    place: "scene",
    region: "bones",
    needs: ["main:done"],
    without: ["letter:blood"],
    hints: ["두 획이 또렷한 갈비뼈 기둥"],
    intro: ["전에 왔던 요툰립 동굴이다. 흠집 난 기둥은 그대로 서 있다.", "이제는 흠집이 아니다. 기둥 한가운데, 아래로 흘러내리는 두 획이 또렷하다. 글자다."],
    options: [
      {
        label: "흘러내리는 글자를 읽는다",
        outcomes: [{ weight: 1, text: ["입 안에 쇠 맛이 돈다. 손목 안쪽 핏줄이 한 번 크게 뛴다. 피다."], effect: { letter: "blood" } }],
      },
      {
        label: "오늘은 그냥 둔다",
        outcomes: [{ weight: 1, text: ["기둥에서 눈을 뗀다. 굴을 나서는 동안에도 두 획이 눈앞에 남는다."] }],
      },
    ],
  },

  // ── 메인 첫 장: 블리크본 배로우 (03 G8, data/places.ts knee_barrow) ──
  {
    id: "kb_gate",
    place: "scene",
    region: "bones",
    hints: ["밧줄 끈 자국이 난 입구"],
    intro: [
      "입구 안쪽 통로에 썰매 한 대가 세워져 있다. 바닥에 굵은 밧줄이 감겨 있고, 썰매 판에 거인 뼈를 묶었던 쇠고리가 박혀 있다.",
      "통로 안쪽에서 망치 소리가 울린다. 썰매 옆에서 망꾼 하나가 벽에 등을 기대고 졸고 있다.",
    ],
    options: [
      {
        label: "망꾼을 깨우지 않고 안으로 숨어 든다",
        outcomes: [
          { weight: 2, text: ["망꾼의 코 고는 소리 옆을 지났다. 망치 소리가 가까워진다."], effect: { mark: ["main:quiet"] } },
          { weight: 1, text: ["썰매 판을 밟았다. 판이 삐걱하고, 망꾼이 눈을 뜬다."], effect: { battle: true, enemy: "bonejoiner" } },
        ],
      },
      {
        label: "썰매 밧줄을 토막 내 둔다",
        outcomes: [
          { weight: 1, text: ["밧줄을 여러 토막으로 잘라 썰매 밑에 밀어 넣었다. 무엇을 끌고 나오든 이 썰매로는 못 끈다.", "칼 소리에 망꾼이 뒤척이다 다시 잠든다."], effect: { mark: ["main:rope_cut"] } },
        ],
      },
      {
        label: "망꾼을 깨워 무리가 몇인지 묻는다",
        outcomes: [{ weight: 1, text: ["망꾼이 눈을 뜨자마자 칼부터 뽑는다. \"브라더후드 개냐!\""], effect: { battle: true, enemy: "bonejoiner" } }],
      },
    ],
  },
  {
    id: "kb_hall",
    place: "scene",
    region: "bones",
    hints: ["망치 소리가 울리는 무덤방"],
    intro: [
      "무덤방 벽감마다 관이 열려 있다. 껴묻거리는 바닥에 쏟아 둔 채 거인 뼈만 골라 갔다. 사람 뼈는 한쪽 구석에 버려져 있다.",
      "구석 기둥에 젊은 사내 하나가 묶여 있다. 목에 브라더후드 나무패가 걸렸고, 입에 재갈이 물렸다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 묶인 사내 쪽을 턱으로 가리킨다. \"묶여 있는 꼴은 영 거슬리네. 풀어 줘.\"",
      near: "\"묶인 채로 두고 가는 건 우리 방식이 아니야. 밧줄부터 끊어 주자.\"",
    },
    options: [
      {
        label: "묶인 형제를 풀어 준다",
        deed: "kind",
        barrow: "keep",
        outcomes: [
          {
            weight: 1,
            text: [
              "재갈을 빼자 사내가 숨을 몰아쉰다. 견습 형제 롤로라고 한다.",
              "\"밧줄손 토랄프다. 놈이 반쯤 맞춘 거인 팔뼈를 끌고 다녀. 그걸 휘두르면 기둥이 부러진다.\" 롤로가 비틀거리며 입구 쪽으로 간다. \"형제들을 데려오겠다.\"",
            ],
            effect: { mark: ["main:rollo"] },
          },
        ],
      },
      {
        label: "버려진 사람 뼈를 관에 도로 눕힌다",
        barrow: "keep",
        outcomes: [
          {
            weight: 1,
            text: ["사람 뼈를 하나씩 주워 관에 눕혔다. 누구 것이 누구 것인지 몰라 대강 나눴다.", "기둥의 사내가 재갈 너머로 무어라 웅얼거린다."],
          },
        ],
      },
      {
        label: "쏟아진 껴묻거리를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["금팔찌 하나와 은고리 몇 개. 본바인더는 정말로 이런 데 관심이 없다.", "기둥의 사내가 당신을 노려본다."], effect: { gold: [10, 16] } }],
      },
    ],
  },
  {
    id: "kb_knee",
    place: "scene",
    region: "bones",
    hints: ["봉분 한가운데의 거대한 무릎뼈"],
    intro: [
      "봉분 한가운데 무릎뼈 하나가 땅에 반쯤 묻혀 있다. 수레바퀴만 하다. 둘레 흙이 깊이 파였고, 지렛대 셋이 꽂혀 있다.",
      "조금만 더 파면 들려 나올 것이다. 안쪽 방에서 무거운 것이 바닥을 긁는 소리가 다가온다.",
    ],
    options: [
      {
        label: "지렛대를 뽑고 파낸 흙을 도로 덮는다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["지렛대를 뽑아 던지고 흙을 발로 밀어 덮었다. 무릎뼈가 다시 땅에 앉는다. 숨이 차다."], effect: { hp: -3 } }],
      },
      {
        label: "파인 구덩이에 몸을 낮추고 기다린다",
        outcomes: [{ weight: 1, text: ["흙구덩이에 몸을 낮췄다. 긁는 소리가 가까이 와서 멈춘다."], effect: { mark: ["main:ambush"] } }],
      },
      {
        label: "무릎뼈 귀퉁이를 쪼아 간다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["칼끝으로 무릎뼈 귀퉁이를 쪼아 냈다. 무겁다. 흠집은 조각에 따라오지 않는다."], effect: { gainItem: "giant_bone" } }],
      },
    ],
  },
];
