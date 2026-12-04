// 배로우워든 브라더후드 의뢰 장소 장면.

import type { EventDef } from "../types";

export const BROTHERHOOD_MISSION_EVENTS: readonly EventDef[] = [
  // ── 시험: 세븐스톤 배로우 (data/places.ts seven_stones). 아직 들지 않았으니 털어도 자리 점수는 없다 (대신 표식이 남는다) ──
  {
    id: "ss_ring",
    place: "scene",
    region: "bones",
    hints: ["쓰러진 선 돌"],
    intro: ["쓰러진 선 돌 둘레에 껴묻거리가 흩어져 있다. 도굴꾼이 파다 만 구멍도 있다. 드라우거가 깬 것은 그 탓이다.", "봉분 흙이 숨 쉬듯 들썩인다."],
    options: [
      {
        label: "쓰러진 돌을 바로 세운다",
        outcomes: [{ weight: 1, text: ["어깨로 밀어 돌을 세웠다. 허리가 끊어질 것 같다. 돌이 서자 들썩임이 조금 잦아든다."], effect: { hp: -3 } }],
      },
      {
        label: "흩어진 껴묻거리를 구멍에 다시 묻는다",
        outcomes: [{ weight: 1, text: ["팔찌와 그릇을 구멍에 넣고 흙을 덮었다. 손이 얼었다."] }],
      },
      {
        label: "흩어진 껴묻거리를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["청동 팔찌 둘을 주머니에 넣었다. 어차피 흩어져 있던 것이다."], effect: { gold: [6, 10], mark: ["brother:trial_robbed"] } }],
      },
    ],
  },
  {
    id: "ss_rising",
    place: "scene",
    region: "bones",
    hints: ["갈라지는 봉분 흙"],
    intro: ["밤이 깊자 봉분 옆구리가 갈라진다. 녹슨 팔 하나가 흙을 짚고 나온다. 하나가 아니다."],
    options: [
      {
        label: "봉분 입구를 막아 선다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["먼저 기어 나온 드라우거가 녹슨 칼을 든다."], effect: { battle: true, enemy: "draugr" } }],
      },
      {
        label: "갈라진 틈에 흙을 퍼 덮어 다시 봉한다",
        barrow: "keep",
        outcomes: [
          { weight: 1, text: ["손으로, 칼집으로 흙을 퍼 덮었다. 팔 하나가 다시 흙 속으로 들어간다. 손톱이 다 깨졌다."], effect: { hp: -4 } },
          { weight: 1, text: ["흙을 덮는 손목을 녹슨 손이 붙든다. 끌려 들어가기 전에 칼을 뽑았다."], effect: { battle: true, enemy: "draugr" } },
        ],
      },
    ],
  },

  // ── 둘째 의뢰: 더스트피트 캠프 (data/places.ts robber_camp) ──
  {
    id: "rc_edge",
    place: "scene",
    region: "bones",
    hints: ["삽이 꽂힌 천막 사이"],
    intro: ["천막 사이로 도굴꾼들이 모닥불을 둘러앉아 오늘 판 것을 나눈다. 장물 자루가 천막 밖에 쌓여 있다."],
    options: [
      {
        label: "천막에 불을 놓는다",
        outcomes: [{ weight: 1, text: ["마른 천막이 순식간에 탄다. 도굴꾼들이 고함을 지르며 뛰쳐나온다. 하나가 곧장 당신에게 온다."], effect: { mark: ["brother:t2_fire"], battle: true, enemy: "robber" } }],
      },
      {
        label: "천막 그림자를 따라 숨어 든다",
        outcomes: [
          { weight: 2, text: ["모닥불 웃음소리 뒤로 천막 사이를 지났다. 아무도 못 봤다."] },
          { weight: 1, text: ["천막 줄에 발이 걸렸다. 가장 가까운 도굴꾼이 고개를 든다."], effect: { battle: true, enemy: "robber" } },
        ],
      },
      {
        label: "장물 자루부터 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["자루 하나를 들고 그늘로 물러났다. 무덤 것이다. 동전이 짤랑인다."], effect: { gold: [8, 12] } }],
      },
    ],
  },
  {
    id: "rc_boy",
    place: "scene",
    region: "bones",
    hints: ["삽을 떨어뜨린 어린 도굴꾼"],
    intro: ["가장 큰 천막 앞에서 열서너 살쯤 된 아이가 삽을 떨어뜨리고 주저앉는다. 손톱 밑이 벌써 검다.", "\"시키는 대로 했어요. 판 건 나지만, 가져간 건 토레예요.\""],
    irsa: {
      pick: 0,
      say: "이르사가 겁먹은 아이를 잠깐 본다. \"시키는 대로 삽질한 애야. 그냥 보내 줘.\"",
      near: "\"저 애까지 묶거나 벨 필요는 없지. 우리 선에서 보내 주자.\"",
    },
    options: [
      {
        label: "다시는 삽 들지 말라며 보내 준다",
        deed: "kind",
        outcomes: [{ weight: 1, text: ["아이가 맨발로 골짜기 아래로 뛰어간다. 삽은 두고 갔다."] }],
      },
      {
        label: "묶어 두고 브라더후드에 넘긴다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["아이 손목을 천막 줄로 묶어 말뚝에 매어 두었다. 브라더후드가 데려가 무덤 흙 덮는 일부터 시킬 것이다."] }],
      },
      {
        label: "베어 버린다",
        deed: "cruel",
        outcomes: [{ weight: 1, text: ["아이는 소리도 못 지른다. 천막 안에서 누가 그 소리를 듣고 일어선다."] }],
      },
    ],
  },

  // ── 셋째 의뢰: 울릭의 뼈 창고 (data/places.ts bone_market) ──
  {
    id: "bm_tent",
    place: "scene",
    region: "bones",
    hints: ["저울이 놓인 창고 앞방"],
    intro: [
      "앞방에 저울이 놓여 있고, 장부 든 서기가 앉아 있다. 당신 차림을 훑더니 목소리를 낮춘다.",
      "\"브라더후드 사람이지? 우리 다 알아. 아직 안 판 배로우 자리 몇 곳만 알려 주면, 울릭 나리가 섭섭지 않게 쳐 줄 거야.\"",
    ],
    options: [
      {
        label: "배로우 자리 몇 곳을 팔아넘긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["서기가 장부에 무언가 적고 동전 주머니를 내민다. \"현명하군. 안으로 들어가. 나리가 기다려.\""], effect: { gold: 20 } }],
      },
      {
        label: "대꾸 없이 안쪽으로 걸어간다",
        outcomes: [{ weight: 1, text: ["서기가 장부를 덮고 뒷문으로 달아난다. 안쪽에서 칼 뽑는 소리가 난다."] }],
      },
      {
        label: "서기의 장부를 빼앗는다",
        outcomes: [
          { weight: 1, text: ["장부를 낚아채자 서기가 비명을 지른다. 수집꾼 하나가 칼을 들고 뛰어든다."], effect: { battle: true, enemy: "collector" } },
        ],
      },
    ],
  },
  {
    id: "bm_pile",
    place: "scene",
    region: "bones",
    hints: ["누런 뼈 더미"],
    intro: ["창고 안쪽에 거인 뼈 조각이 사람 키보다 높게 쌓여 있다. 조각마다 숯으로 값이 적혀 있다.", "어느 배로우, 어느 비탈에서 떼어 왔는지 적힌 것도 있다."],
    options: [
      {
        label: "값나가 보이는 뼈 하나를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["숯으로 '상'이라 적힌 조각 하나를 짐에 넣었다. 무겁다."], effect: { gainItem: "giant_bone" } }],
      },
      {
        label: "떼어 온 자리가 적힌 조각을 골라 둔다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["자리가 적힌 조각들을 따로 쌓아 두었다. 브라더후드가 제자리에 돌려놓을 것이다."] }],
      },
    ],
  },
];
