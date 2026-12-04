// 윈드워치 숨은 장소 샛길과 방 이벤트.

import type { EventDef } from "../types";

export const PLATEAU_HIDDEN_EVENTS: readonly EventDef[] = [
  // ── 숨은 장소의 샛길 (03 G5) ──
  {
    id: "path_ice_lake",
    place: "field",
    region: "plateau",
    without: ["found:ice_lake"],
    marks: ["found:ice_lake"],
    hints: ["얼음 위로 낚싯줄 하나가 얼어붙어 있다", "오로라 아래 넓게 빛나는 얼음판"],
    intro: ["바위 너머로 넓은 호수가 통째로 얼어 있다. 오로라가 얼음에 비쳐 발밑까지 푸르다.", "호수 한가운데 작은 오두막 하나가 눈에 반쯤 묻혀 있다. 거기까지 낚싯줄 하나가 얼음에 박힌 채 이어진다."],
    irsa: {
      pick: 1,
      say: "\"얼음이 두꺼워 보여도 한가운데는 몰라.\" 이르사가 호수를 훑는다. \"자리만 봐 둬.\"",
      near: "\"오로라가 얼음판에 그대로 비치네.\" 이르사가 잠깐 멈춰 섰다가 말한다. \"자리 봐 두고, 우리 다음에 와 보자.\"",
    },
    options: [
      {
        label: "낚싯줄을 따라 오두막으로 가 본다",
        outcomes: [{ weight: 1, text: ["얼음을 디딜 때마다 발밑에서 낮은 소리가 난다. 오두막까지 걸었다."], effect: { enter: "ice_lake" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["호수를 둘러싼 바위 모양을 눈에 담아 둔다. 윈드워치에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_skull_rift",
    place: "field",
    region: "plateau",
    without: ["found:skull_rift"],
    marks: ["found:skull_rift"],
    hints: ["빙하 틈에서 푸른 빛이 샌다", "얼음 밑에서 누런 것이 비친다"],
    intro: ["빙하가 갈라진 틈 아래에서 푸른 빛이 숨 쉬듯 밝아졌다 어두워진다.", "틈 가장자리 얼음 밑으로 누런 것이 비친다. 돌이 아니다. 뼈다. 아주 큰."],
    irsa: {
      pick: 1,
      say: "이르사가 틈 아래의 푸른 빛을 보고 잠시 숨을 멈춘다. \"저 거인 뼈 기운, 너무 세. 오늘은 그냥 가.\"",
      near: "\"내 룬이 저 빛에 끌려. 그래도 네가 볼 거면, 우리 준비 단단히 하고 다음에 오자.\"",
    },
    options: [
      {
        label: "틈 아래로 내려가 본다",
        outcomes: [{ weight: 1, text: ["얼음 턱을 하나씩 짚고 틈 아래로 내려간다."], effect: { enter: "skull_rift" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["틈 위에 돌을 세 개 쌓아 표시해 두었다. 윈드워치에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 프로스트미어 오두막 (data/places.ts ice_lake) ──
  {
    id: "il_hut",
    place: "scene",
    region: "plateau",
    hints: ["빗장 걸린 낚시 오두막"],
    intro: [
      "빗장을 칼로 들어 올리고 들어서자, 늙은 낚시꾼 하나가 얼음 구멍 앞에 앉은 채 얼어 있다. 작살을 쥔 손이 아직 구멍을 향해 있다.",
      "옆에 빈 바구니. 벽에 숯으로 그은 금이 빼곡하다. 날짜를 센 것 같다. 마지막 몇 줄은 손이 떨렸다.",
    ],
    options: [
      {
        label: "얼음 구멍을 들여다본다",
        outcomes: [
          { weight: 2, text: ["구멍은 다시 얼었다. 얼음 밑에서 커다란 고기 그림자 하나가 천천히 지나간다.", "그가 기다린 게 저것이었을 것이다."] },
          { weight: 1, text: ["얼음 밑을 보는 사이 오두막 문틈으로 하얀 늑대 하나가 머리를 들이민다."], effect: { battle: true, enemy: "snow_wolf" } },
        ],
      },
      {
        label: "낚시꾼의 손에서 작살을 풀어 낸다",
        outcomes: [{ weight: 1, text: ["손가락을 하나씩 펴는 데 한참 걸렸다. 작살을 받아 들자 그의 어깨가 조금 내려앉는 것 같다."] }],
      },
    ],
  },

  // ── 숨은 장소: 스컬 리프트 (data/places.ts skull_rift). 흠집 난 거인 뼈 장면 (G9 자리) ──
  {
    id: "sr_skull",
    place: "scene",
    region: "plateau",
    hints: ["거인 두개골의 눈구멍"],
    intro: [
      "눈구멍으로 들어서자 두개골 안쪽 벽이 사방으로 둥글다. 뼈 표면에 가는 흠집이 줄지어 나 있다. 짐승 발톱 자국은 아니다. 너무 가지런하다.",
      "오래 보고 있으면 눈이 시리다. 흠집 한가운데 쐐기도끼 하나가 박혀 있고, 그 둘레를 푸른 냉기가 돈다.",
    ],
    extra: [{ needs: ["main:done"], without: ["letter:breath"], text: ["이제는 안다. 흠집이 아니라 글자다. 눈구멍 바로 위, 안으로 말려 드는 둥근 획이 또렷하다."] }],
    options: [
      {
        label: "말려 드는 글자를 읽는다",
        when: { needs: ["main:done"], without: ["letter:breath"] },
        outcomes: [{ weight: 1, text: ["읽는 동안 숨이 멎는다. 다 읽고 나서야 참았던 숨이 한꺼번에 터진다. 숨이다.", "맴돌던 냉기가 그 자리에 멎는다."], effect: { letter: "breath" } }],
      },
      {
        label: "흠집을 손끝으로 더듬어 본다",
        when: { without: ["main:done"] },
        outcomes: [{ weight: 1, text: ["뼈가 차다. 흠집은 손끝에서 끊어졌다 이어진다. 뜻은 모르겠다. 그래도 눈을 뗄 수가 없다."] }],
      },
      {
        label: "냉기가 눈치채기 전에 도끼 쪽으로 다가간다",
        outcomes: [{ weight: 1, text: ["발소리를 죽이고 다가간다. 맴돌던 냉기가 그 자리에 멎는다."] }],
      },
    ],
  },

  // ── 다 본 거인 두개골에 첫 장을 마친 뒤 다시 오면 (03 G9, data/places.ts letter) ──
  {
    id: "sr_letter",
    place: "scene",
    region: "plateau",
    needs: ["main:done"],
    without: ["letter:breath"],
    hints: ["둥근 획이 또렷한 두개골 벽"],
    intro: ["전에 왔던 두개골 안이다. 냉기는 흩어졌고, 흠집 난 벽만 남았다.", "이제는 흠집이 아니다. 눈구멍 바로 위, 안으로 말려 드는 둥근 획이 또렷하다. 글자다."],
    options: [
      {
        label: "말려 드는 글자를 읽는다",
        outcomes: [{ weight: 1, text: ["읽는 동안 숨이 멎는다. 다 읽고 나서야 참았던 숨이 한꺼번에 터진다. 숨이다."], effect: { letter: "breath" } }],
      },
      {
        label: "오늘은 그냥 둔다",
        outcomes: [{ weight: 1, text: ["두개골 벽에서 눈을 뗀다. 빙하 틈을 오르는 동안에도 둥근 획이 눈앞에서 돈다."] }],
      },
    ],
  },
];
