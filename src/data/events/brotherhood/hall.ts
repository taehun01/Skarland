// 배로우워든 브라더후드 회관 장면.

import type { EventDef } from "../types";

export const BROTHERHOOD_HALL_EVENTS: readonly EventDef[] = [
  // ── 회관 장면 ──
  {
    id: "bro_first",
    place: "town",
    region: "bones",
    hall: true,
    without: ["brother:trial"],
    hints: ["우두머리 아슬라크와 마주 앉는다"],
    intro: [
      "회관 안쪽, 거인 뼈 손잡이 검을 무릎에 얹은 늙은 사내가 화로 앞에 앉아 있다. 배로우워든 아슬라크다.",
      "\"브라더후드는 무덤을 지킨다. 돈은 적고, 밤은 길고, 고맙다는 말은 드라우거한테서도 못 듣는다.\" 그가 화로에 장작을 하나 넣는다.",
      "\"남쪽 능선에 세븐스톤 배로우가 있다. 요즘 흙이 들썩인다. 하룻밤 지켜 내고 와라. 그게 시험이다.\"",
    ],
    options: [
      {
        label: "시험을 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 고개를 한 번 끄덕인다. \"남쪽 능선, 세븐스톤 배로우. 선 돌 하나가 쓰러져 있으면 거기다.\"", "더 말하지 않는다. 한 번 한 말은 바꾸지 않는 사람이다."],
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
    hints: ["아슬라크에게 세븐스톤 배로우 일을 알린다"],
    intro: ["아슬라크가 당신 신발에 묻은 능선 흙을 본다. 말을 듣기도 전에 안다는 얼굴이다."],
    extra: [
      { needs: ["brother:trial_robbed"], text: ["\"껴묻거리 냄새가 난다.\" 아슬라크가 코로 짧게 숨을 들이켠다. \"시험 때 한 일은 시험 때 일로 친다. 다음은 없다.\""] },
      { without: ["brother:trial_robbed"], text: ["\"능선 목동에게 들었다. 배로우가 다시 조용해졌다. 껴묻거리에 손댄 자국도 없다.\""] },
    ],
    options: [
      {
        label: "게이트워든 자리를 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 벽에서 나무패 하나를 떼어 내민다. 뼈 문양이 새겨져 있다.", "\"게이트워든이다. 회관 숙소는 네 것이다. 무덤을 털면 우리가 안다. 지키면 그것도 안다.\""],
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
    hints: ["아슬라크에게 게이트워든이 할 일을 묻는다"],
    intro: [
      "\"더스트피트 캠프에 도굴꾼 무리가 천막을 쳤다. 흙손 토레가 우두머리다.\" 아슬라크가 손톱 밑을 가리킨다. \"손톱 밑이 검은 놈이다. 무덤 흙은 안 빠진다.\"",
      "\"흩어 놓고 와라. 토레는 쓰러뜨리고.\"",
    ],
    options: [
      {
        label: "맡겠다고 한다",
        outcomes: [{ weight: 1, text: ["\"더스트피트 캠프는 골짜기 길에서 샛길로 빠진다. 연기를 따라가면 된다.\""], effect: { mark: ["brother:t2"] } }],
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
      "아슬라크가 화로에서 눈을 떼지 않는다. \"게이트워든은 문을 지킨다. 그게 일이다.\"",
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
    hints: ["아슬라크에게 더스트피트 캠프 일을 알린다"],
    intro: ["아슬라크가 회관 벽에 꽂힌 이름패 가운데 빈 자리를 하나 가리킨다.", "\"더스트피트 캠프가 조용해졌다고 들었다. 무덤 셋이 다시 덮였다.\""],
    options: [
      {
        label: "케른워든 자리를 받는다",
        outcomes: [
          {
            weight: 1,
            text: ["아슬라크가 빈 자리에 당신 이름패를 건다. \"케른워든이다. 무기고 열쇠를 줘라.\" 옆의 형제가 열쇠 꾸러미를 내민다.", "\"브라더후드 칼은 싸다. 대신 무덤 앞에서만 뽑는다.\""],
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
    hints: ["아슬라크에게 케른워든이 할 일을 묻는다"],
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
    hints: ["아슬라크에게 케른워든의 다음 일을 묻는다"],
    intro: [
      "\"케른워든 열쇠를 받은 지 얼마나 됐나.\" 아슬라크가 당신 손을 본다. 손톱 밑을 본다.",
      "\"다음 일은 브라더후드 이름을 걸고 하는 일이다. 무덤을 더 지키고, 더 단단해져서 와라.\"",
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
      "그가 허리에서 검을 풀어 두 손으로 내민다. 거인 뼈 손잡이가 화롯불에 누렇게 빛난다. \"배로우록이다. 배로우워든 우두머리가 대대로 차 온 것이다. 나는 이제 뽑을 일이 없다.\"",
    ],
    options: [
      {
        label: "배로우워든 자리와 검을 받는다",
        outcomes: [
          {
            weight: 1,
            text: [
              "검이 생각보다 가볍다. 손잡이의 뼈가 손바닥에 맞게 닳아 있다.",
              "\"배로우워든이다.\" 아슬라크가 다시 앉는다. \"언젠가 흠집을 읽는 자가 온다고들 한다. 오면 그 사람 무덤도 우리가 지킨다. 그게 다다.\"",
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
      "게이트워든이 이번에는 문을 막지 않는다. 아슬라크가 화로 앞에서 고개를 든다.",
      "\"골짜기에서 네 얘기가 들린다. 도굴꾼을 쫓고 봉분을 덮었다고.\" 그가 한참 말이 없다. \"…무덤은 사람을 기다린다. 브라더후드도 그렇다.\"",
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
  {
    // 이르사가 동행 중일 때 본베일 회관에서 아슬라크가 서리 룬을 눈치채고 경계하되 묵인하며 옛 전승 실마리를 건넨다
    id: "bro_irsa_lore",
    place: "town",
    region: "bones",
    hall: true,
    without: ["brother:irsa_seen"],
    hints: ["거인 뼈 조각에 공명한 이르사를 아슬라크가 바라본다"],
    cues: { 0: { irsaRunePulse: true }, 1: { irsaRunePulse: false } },
    intro: [
      "화롯불 옆 선반에 놓인 거인 뼈 조각이 낮게 울리는 순간, 당신 곁에 선 이르사의 손목 아래로 청록빛 서리 룬이 아주 짧게 스쳤다가 가라앉는다. 아슬라크의 시선이 곧장 그쪽으로 꽂히고, 그의 손이 무릎 위 거인 뼈 손잡이 검에 천천히 얹힌다.",
      "\"뼈 조각에 공명한 그 푸른 빛을 놓치지 않았다. 거인 뼈 유적의 금기 룬이다. 배로우의 잠을 어지럽히는 냉기다.\" 아슬라크의 목소리가 낮게 가라앉는다.",
      "이르사는 피하지 않고 담담히 마주 선다. \"시비 걸 생각은 없어. 그냥 길동무일 뿐이야.\"",
      "아슬라크가 한참 당신과 이르사를 번갈아 보더니 검 손잡이에서 손을 뗀다. \"네가 데리고 온 사람이다. 너를 봐서 오늘만은 눈감아 준다. 허나 옛 전승 한 줄은 기억해 둬라. '서리피를 품은 자는 거인이 깨어날 때 가장 먼저 심장이 언다.'\"",
    ],
    options: [
      {
        label: "\"이르사는 내 편이다. 내가 보증한다.\"",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "아슬라크가 짧게 고개를 끄덕인다. \"말에는 무게가 따른다. 기억하겠다.\"",
              "회관 한쪽에서 이르사가 낮게 숨을 내쉰다. \"…거창하게 보증까지 설 필욘 없었는데. 뭐, 덕분에 길은 덜 막히겠네.\"",
            ],
            effect: { mark: ["brother:irsa_seen"], trust: 1 },
          },
        ],
      },
      {
        label: "\"그 옛 전승에 대해 더 아는 게 있나?\"",
        outcomes: [
          {
            weight: 1,
            text: [
              "아슬라크가 화로에 장작을 하나 밀어 넣는다. \"거인 뼈에 깃든 냉기는 흩어진 조각을 서로 부른다. 윈드워치 너머 빙하 아래에서 깨어나는 날이 오면, 그 룬을 품은 몸부터 얼어붙는다. 우리가 전해 들은 건 그게 전부다.\"",
              "이르사가 잠깐 생각에 잠겼다가 고개를 든다. \"…알고 싶던 실마리는 얻었네.\"",
            ],
            effect: { mark: ["brother:irsa_seen"] },
          },
        ],
      },
    ],
  },
];
