// 고분지기 형제단 (03 G6, docs/world/story-main.md). 뼈울타리 회관 안의 장면(hall)과 세력 의뢰 셋의 고정 장소 장면.
// 의뢰: 시험(망자, seven_stones) → 도굴꾼 무리(robber_camp) → 뼈 장수(bone_market). 무리(메인) 이야기는 넣지 않는다.
// 표식: brother:trial → brother:trial_done → (자리 1) brother:rank1 → brother:t2 → brother:t2_done → brother:rank2
//   → brother:t3 → brother:t3_done → brother:rank3. 자리를 올리는 것은 결과의 rank, 쫓겨난 뒤 돌아오는 것은 rejoin.
// 회관 장면이 쫓겨난 동안 보이는지는 core/brotherhood.ts 가 정한다 (bro_return 만 보인다).
// 숫자는 모두 [임시값]. 형식은 ./types.ts.

import type { EventDef } from "./types";

export const BROTHERHOOD_EVENTS: readonly EventDef[] = [
  // ── 회관 장면 ──
  {
    id: "bro_first",
    place: "town",
    region: "bones",
    hall: true,
    without: ["brother:trial"],
    hints: ["우두머리 아슬라크와 마주 앉는다"],
    intro: [
      "회관 안쪽, 거인 뼈 손잡이 검을 무릎에 얹은 늙은 사내가 화로 앞에 앉아 있다. 고분지기 아슬라크다.",
      "\"형제단은 무덤을 지킨다. 돈은 적고, 밤은 길고, 고맙다는 말은 망자한테서도 못 듣는다.\" 그가 화로에 장작을 하나 넣는다.",
      "\"남쪽 능선에 일곱 돌 봉분이 있다. 요즘 흙이 들썩인다. 하룻밤 지켜 내고 와라. 그게 시험이다.\"",
    ],
    options: [
      {
        label: "시험을 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 고개를 한 번 끄덕인다. \"남쪽 능선, 일곱 돌. 하나가 쓰러져 있으면 거기다.\"", "더 말하지 않는다. 한 번 한 말은 바꾸지 않는 사람이다."],
            effect: { mark: ["brother:trial"] },
          },
        ],
      },
      {
        label: "아직은 아니다",
        outcomes: [{ weight: 1, text: ["\"무덤은 기다린다. 늘 기다린다.\" 아슬라크가 다시 화로를 본다."] }],
      },
    ],
  },
  {
    id: "bro_trial_report",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:trial_done"],
    without: ["brother:rank1"],
    hints: ["아슬라크에게 일곱 돌 봉분 일을 알린다"],
    intro: ["아슬라크가 당신 신발에 묻은 능선 흙을 본다. 말을 듣기도 전에 안다는 얼굴이다."],
    extra: [
      { needs: ["brother:trial_robbed"], text: ["\"껴묻거리 냄새가 난다.\" 아슬라크가 코로 짧게 숨을 들이켠다. \"시험 때 한 일은 시험 때 일로 친다. 다음은 없다.\""] },
      { without: ["brother:trial_robbed"], text: ["\"능선 목동에게 들었다. 봉분이 다시 조용해졌다. 껴묻거리에 손댄 자국도 없다.\""] },
    ],
    options: [
      {
        label: "문지기 자리를 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 벽에서 나무패 하나를 떼어 내민다. 뼈 문양이 새겨져 있다.", "\"문지기다. 회관 숙소는 네 것이다. 무덤을 털면 우리가 안다. 지키면 그것도 안다.\""],
            effect: { rank: 1 },
          },
        ],
      },
    ],
  },
  {
    id: "bro_t2_offer",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:rank1"],
    without: ["brother:t2"],
    hints: ["아슬라크에게 문지기가 할 일을 묻는다"],
    intro: [
      "\"삽자루 골에 도굴꾼 무리가 천막을 쳤다. 흙손 토레가 우두머리다.\" 아슬라크가 손톱 밑을 가리킨다. \"손톱 밑이 검은 놈이다. 무덤 흙은 안 빠진다.\"",
      "\"흩어 놓고 와라. 토레는 쓰러뜨리고.\"",
    ],
    options: [
      {
        label: "맡겠다고 한다",
        outcomes: [{ weight: 1, text: ["\"삽자루 골은 골짜기 길에서 샛길로 빠진다. 연기를 따라가면 된다.\""], effect: { mark: ["brother:t2"] } }],
      },
      {
        label: "다음에 하겠다고 한다",
        outcomes: [{ weight: 1, text: ["아슬라크가 말없이 고개를 끄덕인다."] }],
      },
    ],
  },
  {
    // 둘째 의뢰의 조건(core/brotherhood.ts RANK_NEEDS)이 모자랄 때 (03 G10)
    id: "bro_t2_wait",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:rank1"],
    without: ["brother:t2"],
    hints: ["아슬라크에게 다음 일을 묻는다"],
    intro: [
      "아슬라크가 화로에서 눈을 떼지 않는다. \"문지기는 문을 지킨다. 그게 일이다.\"",
      "\"골짜기에 무덤은 많다. 몇 곳 더 지키고 와라. 칼도 조금 더 익히고. 그다음 일은 그다음에 말하겠다.\"",
    ],
    options: [{ label: "고개를 끄덕인다", outcomes: [{ weight: 1, text: ["아슬라크가 장작 하나를 더 넣는다. 더 할 말이 없다는 뜻이다."] }] }],
  },
  {
    id: "bro_t2_report",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:t2_done"],
    without: ["brother:rank2"],
    hints: ["아슬라크에게 삽자루 골 일을 알린다"],
    intro: ["아슬라크가 회관 벽에 꽂힌 이름패 가운데 빈 자리를 하나 가리킨다.", "\"삽자루 골이 조용해졌다고 들었다. 무덤 셋이 다시 덮였다.\""],
    options: [
      {
        label: "봉분지기 자리를 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 빈 자리에 당신 이름패를 건다. \"봉분지기다. 무기고 열쇠를 줘라.\" 옆의 형제가 열쇠 꾸러미를 내민다.", "\"형제단 칼은 싸다. 대신 무덤 앞에서만 뽑는다.\""],
            effect: { rank: 2 },
          },
        ],
      },
    ],
  },
  {
    id: "bro_t3_offer",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:rank2"],
    without: ["brother:t3"],
    hints: ["아슬라크에게 봉분지기가 할 일을 묻는다"],
    intro: [
      "\"골짜기 어귀에 울릭이라는 뼈 장수가 창고를 열었다. 수집꾼들이 떼어 온 거인 뼈를 사들여 남쪽에 판다.\"",
      "아슬라크가 검 손잡이를 쓰다듬는다. 거인 뼈다. \"우리는 뼈를 팔지 않는다. 남이 파는 것도 두고 보지 않는다. 창고를 엎고 와라.\"",
    ],
    options: [
      {
        label: "맡겠다고 한다",
        outcomes: [{ weight: 1, text: ["\"골짜기 어귀, 수레 셋이 드나드는 창고다. 수집꾼들이 칼을 차고 있다.\""], effect: { mark: ["brother:t3"] } }],
      },
      {
        label: "다음에 하겠다고 한다",
        outcomes: [{ weight: 1, text: ["\"창고는 하루에 수레 셋씩 비어 간다.\" 아슬라크가 그렇게만 말한다."] }],
      },
    ],
  },
  {
    id: "bro_t3_wait",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:rank2"],
    without: ["brother:t3"],
    hints: ["아슬라크에게 봉분지기의 다음 일을 묻는다"],
    intro: [
      "\"봉분지기 열쇠를 받은 지 얼마나 됐나.\" 아슬라크가 당신 손을 본다. 손톱 밑을 본다.",
      "\"다음 일은 형제단 이름을 걸고 하는 일이다. 무덤을 더 지키고, 더 단단해져서 와라.\"",
    ],
    options: [{ label: "고개를 끄덕인다", outcomes: [{ weight: 1, text: ["\"무덤은 기다린다.\" 아슬라크가 그렇게만 말한다."] }] }],
  },
  {
    id: "bro_t3_report",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:t3_done"],
    without: ["brother:rank3"],
    hints: ["아슬라크에게 울릭의 창고 일을 알린다"],
    intro: [
      "아슬라크가 일어선다. 회관 안의 형제들이 모두 일어선다.",
      "그가 허리에서 검을 풀어 두 손으로 내민다. 거인 뼈 손잡이가 화롯불에 누렇게 빛난다. \"빗장이다. 고분지기 우두머리가 대대로 차 온 것이다. 나는 이제 뽑을 일이 없다.\"",
    ],
    options: [
      {
        label: "고분지기 자리와 검을 받는다",
        outcomes: [
          {
            weight: 1,
            text: [
              "검이 생각보다 가볍다. 손잡이의 뼈가 손바닥에 맞게 닳아 있다.",
              "\"고분지기다.\" 아슬라크가 다시 앉는다. \"언젠가 흠집을 읽는 자가 온다고들 한다. 오면 그 사람 무덤도 우리가 지킨다. 그게 다다.\"",
            ],
            effect: { rank: 3, gainItem: "bar_blade" },
          },
        ],
      },
    ],
  },
  {
    // 쫓겨난 뒤 무덤을 지키는 일을 쌓으면 보인다 (core/brotherhood.ts)
    id: "bro_return",
    place: "town",
    region: "bones",
    hall: true,
    needs: ["brother:rank1"],
    hints: ["아슬라크 앞에 다시 선다"],
    intro: [
      "문지기가 이번에는 문을 막지 않는다. 아슬라크가 화로 앞에서 고개를 든다.",
      "\"골짜기에서 네 얘기가 들린다. 도굴꾼을 쫓고 봉분을 덮었다고.\" 그가 한참 말이 없다. \"…무덤은 사람을 기다린다. 형제단도 그렇다.\"",
    ],
    options: [
      {
        label: "다시 받아 달라고 한다",
        outcomes: [{ weight: 1, text: ["아슬라크가 벽에서 당신 이름패를 꺼내 다시 건다. \"이번이 마지막이라고는 안 하겠다. 그런 말은 지키기 어렵다.\""], effect: { rejoin: true } }],
      },
      {
        label: "그냥 돌아선다",
        outcomes: [{ weight: 1, text: ["\"무덤은 기다린다.\" 아슬라크가 다시 화로를 본다."] }],
      },
    ],
  },

  // ── 시험: 일곱 돌 봉분 (data/places.ts seven_stones). 아직 들지 않았으니 털어도 자리 점수는 없다 (대신 표식이 남는다) ──
  {
    id: "ss_ring",
    place: "scene",
    region: "bones",
    hints: ["쓰러진 선 돌"],
    intro: ["쓰러진 선 돌 둘레에 껴묻거리가 흩어져 있다. 도굴꾼이 파다 만 구멍도 있다. 망자가 깬 것은 그 탓이다.", "봉분 흙이 숨 쉬듯 들썩인다."],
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
        outcomes: [{ weight: 1, text: ["먼저 기어 나온 망자가 녹슨 칼을 든다."], effect: { battle: true, enemy: "draugr" } }],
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

  // ── 둘째 의뢰: 삽자루 골 야영지 (data/places.ts robber_camp) ──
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
      say: "이르사가 아이의 손을 본다. \"애야. 보내 줘.\"",
      near: "\"애야. 우리가 저 애까지 벨 일은 없어.\"",
    },
    options: [
      {
        label: "다시는 삽 들지 말라며 보내 준다",
        deed: "kind",
        outcomes: [{ weight: 1, text: ["아이가 맨발로 골짜기 아래로 뛰어간다. 삽은 두고 갔다."] }],
      },
      {
        label: "묶어 두고 형제단에 넘긴다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["아이 손목을 천막 줄로 묶어 말뚝에 매어 두었다. 형제단이 데려가 무덤 흙 덮는 일부터 시킬 것이다."] }],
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
      "\"형제단 사람이지? 우리 다 알아. 아직 안 판 고분 자리 몇 곳만 알려 주면, 울릭 나리가 섭섭지 않게 쳐 줄 거야.\"",
    ],
    options: [
      {
        label: "고분 자리 몇 곳을 팔아넘긴다",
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
    intro: ["창고 안쪽에 거인 뼈 조각이 사람 키보다 높게 쌓여 있다. 조각마다 숯으로 값이 적혀 있다.", "어느 고분, 어느 비탈에서 떼어 왔는지 적힌 것도 있다."],
    options: [
      {
        label: "값나가 보이는 뼈 하나를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["숯으로 '상'이라 적힌 조각 하나를 짐에 넣었다. 무겁다."], effect: { gainItem: "giant_bone" } }],
      },
      {
        label: "떼어 온 자리가 적힌 조각을 골라 둔다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["자리가 적힌 조각들을 따로 쌓아 두었다. 형제단이 제자리에 돌려놓을 것이다."] }],
      },
    ],
  },
];
