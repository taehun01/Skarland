// 뼈의 골짜기 사슬(오드·까마귀 언덕) 이벤트.

import type { EventDef } from "../types";

export const BONES_CHAIN_EVENTS: readonly EventDef[] = [
  // ── 사슬: 관목수 오드 (마을 장면, 버튼 글은 hints[0]) ──
  {
    id: "odd",
    place: "town",
    region: "bones",
    needs: ["grave:seen"],
    without: ["grave:odd"],
    hints: ["관목수 오드를 찾아간다"],
    intro: [
      "대패 소리가 끊이지 않는 작업장. 관 짜는 목수 오드가 대팻밥을 털며 고개를 든다.",
      "\"새 봉분 반지?\" 대패가 멈춘다. 작업대 밑 상자에 녹슨 장신구가 몇 개 보인다. 오드가 발로 상자를 슬쩍 민다. \"…그런 건 삽날 군나르 짓이지. 내가 어떻게 알겠어.\"",
    ],
    options: [
      {
        label: "과부에게 반지를 찾아 주겠다고 했다고 말한다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "오드가 한참 대패만 본다. \"…그 여자 남편 관, 내가 짰어.\" 그가 작업대 밑 상자를 꺼내 놓는다. 다른 무덤 것들이다.",
              "\"까마귀 언덕 움막이야. 군나르는 밤에 파고 낮에 자. 해 떠 있을 때 가.\" 그가 상자를 다시 밀어 넣는다. \"이건… 내가 알아서 돌려놓을게.\"",
            ],
            effect: { mark: ["grave:odd", "grave:promised"] },
          },
        ],
      },
      {
        label: "뒷장사를 영주에게 알리겠다고 겁준다",
        outcomes: [
          {
            weight: 1,
            text: [
              "오드의 얼굴이 하얘진다. \"까, 까마귀 언덕 움막이야. 군나르가 거기 있어. 나는 사기만 했지, 파진 않았어.\"",
              "작업장을 나서는데 뒷문으로 오드의 견습 아이가 뛰어나가는 게 보인다. 언덕 쪽이다.",
            ],
            effect: { mark: ["grave:odd", "grave:threat"] },
          },
        ],
      },
      {
        label: "군나르의 장물을 사 주는 한패인 척한다",
        outcomes: [
          {
            weight: 1,
            text: [
              "오드가 눈을 가늘게 뜬다. \"…새 손님이라. 까마귀 언덕 움막으로 가. 문지기한테 '흙은 말이 없다'고 해.\"",
              "그가 다시 대패를 민다. 대팻밥이 유난히 두껍게 깎여 나온다.",
            ],
            effect: { mark: ["grave:odd", "grave:lied"] },
          },
        ],
      },
      {
        label: "그냥 돌아선다",
        outcomes: [{ weight: 1, text: ["대패 소리가 다시 이어진다. 오드는 고개를 들지 않는다."] }],
      },
    ],
  },

  // ── 사슬: 까마귀 언덕 움막 (고정 장소 data/places.ts 의 crow_hill) ──
  {
    id: "ch_gate_threat",
    place: "scene",
    region: "bones",
    needs: ["grave:threat"],
    hints: ["삽을 든 사내들이 지키는 움막 문"],
    intro: ["움막 문 앞에 삽을 든 사내 둘이 서 있다. 오드의 견습 아이가 그 뒤에서 이쪽을 가리킨다.", "\"저 사람이에요.\" 아이가 그렇게 말하고 언덕 아래로 내뺀다."],
    options: [
      {
        label: "칼을 뽑는다",
        outcomes: [{ weight: 1, text: ["삽날이 먼저 날아온다."], effect: { battle: true, enemy: "robber" } }],
      },
      {
        label: "흙더미를 걷어차 눈을 가리고 뛰어든다",
        outcomes: [
          { weight: 1, text: ["흙이 사내들 얼굴로 쏟아진다. 그 틈에 문을 밀고 들어갔다. 삽 자루에 옆구리를 맞았다."], effect: { hp: -4 } },
          { weight: 1, text: ["흙이 바람에 되날려 도리어 눈에 들어갔다. 눈을 비비는 사이 삽이 날아온다."], effect: { battle: true, enemy: "robber" } },
        ],
      },
    ],
  },
  {
    id: "ch_gate_lied",
    place: "scene",
    region: "bones",
    needs: ["grave:lied"],
    hints: ["문지기 하나가 졸고 있는 움막 문"],
    intro: ["움막 문 앞 문지기가 삽에 기대 졸다가 눈을 뜬다.", "\"흙은 말이 없다.\" 그렇게 말하자 문지기가 하품을 하며 문을 열어 준다. \"늦었네. 두목이 기다렸어.\""],
    options: [
      {
        label: "고개를 끄덕이고 들어간다",
        outcomes: [{ weight: 1, text: ["안쪽에서 흙냄새와 쇠 냄새가 난다. 등 뒤에서 문지기가 다시 존다."] }],
      },
    ],
  },
  {
    id: "ch_gate_promised",
    place: "scene",
    region: "bones",
    hints: ["해 드는 움막 앞마당"],
    intro: ["해가 높이 떴다. 움막 앞마당에 삽만 기대 서 있고 사람은 없다. 안에서 코 고는 소리가 들린다.", "오드 말대로 군나르 패거리는 낮에 잔다."],
    options: [
      {
        label: "문을 살며시 밀고 들어간다",
        outcomes: [{ weight: 1, text: ["문이 소리 없이 열린다. 경첩에 누가 기름을 먹여 두었다. 도둑의 집답다."] }],
      },
      {
        label: "삽들을 모아 언덕 아래로 던져 버리고 들어간다",
        outcomes: [{ weight: 1, text: ["삽 여섯 자루가 비탈을 굴러 내려간다. 오늘 밤엔 파지 못할 것이다."] }],
      },
    ],
  },
  {
    id: "ch_loot",
    place: "scene",
    region: "bones",
    hints: ["장물 자루가 쌓인 안쪽"],
    intro: [
      "안쪽 흙방에 장물 자루가 쌓여 있다. 녹슨 팔찌, 청동 단추, 썩은 천 조각. 자루마다 어느 무덤에서 나왔는지 나무패가 묶여 있다.",
      "가장 위 자루의 나무패에는 '새 봉분'이라고만 적혀 있다.",
    ],
    options: [
      {
        label: "'새 봉분' 자루에서 반지를 찾는다",
        outcomes: [{ weight: 1, text: ["흙 묻은 은반지 하나. 안쪽에 이름 둘이 새겨져 있다. 과부와 그 남편의 이름일 것이다."] }],
      },
      {
        label: "장물 더미에서 값나가는 걸 챙긴다",
        barrow: "rob",
        outcomes: [
          { weight: 2, text: ["청동 팔찌 몇 개를 허리춤에 넣었다. 무덤 냄새가 손에 밴다."], effect: { gold: [8, 14] } },
          { weight: 1, text: ["자루를 뒤지는 소리에 옆방에서 도굴꾼 하나가 깨어 나온다."], effect: { battle: true, enemy: "robber" } },
        ],
      },
      {
        label: "자루마다 묶인 나무패를 모아 둔다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["나무패를 끈으로 묶어 품에 넣었다. 어느 무덤 것인지 알면 돌려놓을 수 있다."], effect: { mark: ["grave:tags"] } }],
      },
    ],
  },
  // 끝 장면: 반지를 어떻게 할까. 찾아 주겠다고 했으면 파는 것은 약속을 어기는 것이다
  {
    id: "ch_end",
    place: "scene",
    region: "bones",
    hints: ["쓰러진 도굴꾼"],
    intro: [
      "군나르의 품에서 은반지가 굴러 나온다. '새 봉분' 자루에서 꺼낸 것이 아니라, 처음부터 제 몫으로 따로 챙겨 둔 것이다. 안쪽에 이름 둘.",
      "언덕 아래 어딘가에 새 봉분이 있고, 그 앞에 아직 여자가 앉아 있을 것이다.",
    ],
    extra: [{ needs: ["grave:promised"], text: ["오드에게 한 말이 떠오른다. 찾아 주겠다고 했다."] }],
    irsa: {
      pick: 0,
      say: "이르사가 반지 안쪽의 이름을 읽는다. \"둘이야. 하나는 아직 살아 있어. 돌려줘.\"",
      near: "\"이름이 둘이야. 하나는 아직 살아 있고. 우리가 가져다주자.\"",
    },
    options: [
      {
        label: "반지를 과부에게 돌려준다",
        deed: "kind",
        barrow: "keep",
        outcomes: [
          {
            weight: 1,
            text: [
              "골짜기의 새 봉분까지 돌아가 여자 손에 반지를 쥐여 주었다. 여자는 울지 않는다. 반지를 봉분 흙 속에 깊이 밀어 넣는다.",
              "\"이번엔 내가 지킬게요.\" 그녀가 그렇게만 말한다.",
            ],
            effect: { mark: ["grave:ring_returned"] },
          },
        ],
      },
      {
        label: "반지를 판다",
        when: { without: ["grave:promised"] },
        barrow: "rob",
        outcomes: [
          { weight: 1, text: ["은은 은이다. 뼈울타리로 가는 길에 만난 뼈 장수가 무게만 달아 보고 값을 쳐 준다. 이름은 보지도 않는다."], effect: { gold: 18, mark: ["grave:ring_sold"] } },
        ],
      },
      {
        label: "찾아 주겠다고 했지만, 반지를 판다",
        when: { needs: ["grave:promised"] },
        deed: "cruel",
        barrow: "rob",
        outcomes: [
          { weight: 1, text: ["은은 은이다. 뼈울타리로 가는 길에 만난 뼈 장수가 무게만 달아 보고 값을 쳐 준다.", "새 봉분 쪽으로는 돌아보지 않았다."], effect: { gold: 18, mark: ["grave:ring_sold"] } },
        ],
      },
    ],
  },
];
