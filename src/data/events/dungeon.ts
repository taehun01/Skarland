// 던전 갈림길 전용 이벤트 (place: "dungeon"). 필드 이벤트가 던전에서 나오면 어색해서 따로 둔다.
// 숫자는 모두 [임시값]. 형식은 ./types.ts.

import type { EventDef } from "./types";
import type { RegionId } from "../regions";

export const DUNGEON_FEATURES: Record<RegionId, string> = {
  harbor: "hold_tide",
  pines: "root_gallery",
  bones: "grave_goods",
  plateau: "frozen_cargo",
};

export const DUNGEON_ONLY_EVENTS: readonly EventDef[] = [
  {
    id: "knight",
    place: "dungeon",
    hints: ["녹슨 갑옷이 벽에 기대 있다", "쇠붙이 삐걱이는 소리"],
    intro: [
      "방 구석에 갑옷 한 벌이 벽에 등을 대고 앉아 있다.",
      "투구 틈으로 누런 뼈가 보인다. 무릎 위에 올린 손가락 사이로 금빛이 비친다.",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 갑옷 틈의 냉기를 살핀다. \"아직 기운이 남아 있어. 금화 몇 닢 때문에 깨울 필요 없어.\"",
      near: "\"아직 냉기가 돌고 있어. 우리 손이 갈 금화는 아니야. 지나가자.\"",
    },
    options: [
      {
        label: "갑옷을 뒤진다",
        outcomes: [
          {
            weight: 6,
            text: ["뼈마디가 바스러지는 소리만 난다.", "장갑 속에서 오래된 금화가 쏟아진다."],
            effect: { gold: [10, 16] },
          },
          {
            weight: 4,
            text: ["금화에 손이 닿는 순간, 투구가 천천히 이쪽으로 돈다.", "갑옷이 삐걱이며 일어선다."],
            effect: { battle: true, enemy: "rusted_knight" },
          },
        ],
      },
      {
        label: "숨을 죽이고 지나간다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 쇠붙이가 한 번 덜컥인다. 돌아보지 않았다."] }],
      },
    ],
  },
  {
    id: "chest",
    place: "dungeon",
    hints: ["반쯤 열린 상자가 보인다", "바닥에 동전 한 닢이 떨어져 있다"],
    intro: [
      "통로 한가운데 나무 상자가 놓여 있다. 뚜껑이 손가락 한 마디만큼 들려 있다.",
      "틈 사이로 무언가 반짝인다. 너무 쉽게 놓여 있다.",
    ],
    irsa: {
      pick: 1,
      say: "\"딱 봐도 미끼잖아.\" 이르사가 당신 무기 쪽을 본다. \"칼끝으로 먼저 찔러 봐.\"",
      near: "\"미끼 냄새가 진해. 칼끝으로 먼저 확인해 봐. 우리 뒤는 내가 볼게.\"",
    },
    options: [
      {
        label: "뚜껑을 연다",
        outcomes: [
          { weight: 4, text: ["경첩이 비명을 지르며 열린다. 동전이 가득하다."], effect: { gold: [10, 16] } },
          { weight: 2, text: ["기름 먹인 천에 싸인 무언가가 들어 있다."], effect: { gainItem: "bomb" } },
          {
            weight: 4,
            text: ["뚜껑이 저절로 확 열린다. 안쪽에 이빨이 줄지어 있다.", "상자가 아니었다."],
            effect: { battle: true, enemy: "mimic" },
          },
        ],
      },
      {
        label: "칼끝으로 먼저 찔러 본다",
        check: { skill: "sneak", base: 0.45, perSkill: 0.025 },
        outcomes: [
          {
            weight: 6,
            text: ["그냥 나무다. 칼끝을 비틀어 뚜껑을 열자 동전 몇 닢이 나온다.", "서두르다 몇 닢은 틈으로 굴러 떨어졌다."],
            effect: { gold: [5, 9] },
          },
          {
            weight: 4,
            text: ["상자가 꿈틀하더니 칼날째 손을 물고 늘어진다.", "간신히 떼어 내자 상자는 어둠 속으로 기어 달아난다."],
            effect: { hp: -3 },
          },
        ],
      },
      {
        label: "건드리지 않고 지나간다",
        outcomes: [{ weight: 1, text: ["지나쳐 몇 걸음 가자, 뒤에서 뚜껑 닫히는 소리가 났다."] }],
      },
    ],
  },
  {
    id: "altar",
    place: "dungeon",
    hints: ["검붉게 얼룩진 돌판", "쇠비린내가 짙다"],
    intro: [
      "방 안쪽에 낮은 돌 제단이 있다. 표면은 오래 말라붙은 핏자국으로 검다.",
      "가운데 파인 홈 아래로 금화가 빼곡히 박혀 있다. 홈은 비어 있다. 무언가를 기다리는 것처럼.",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 돌판 가장자리의 문양을 흘끗 본다. \"피를 먹는 옛 제단이네. 저런 건 대가가 커. 물러나.\"",
      near: "\"피를 먹는 돌이야. 우리 피를 저런 데 버릴 이유는 없지.\"",
    },
    options: [
      {
        label: "손바닥을 긋고 피를 바친다",
        outcomes: [
          {
            weight: 7,
            text: ["피가 홈을 따라 흐르자 돌이 갈라지며 금화가 쏟아진다.", "손바닥이 욱신거린다."],
            effect: { hp: -6, gold: [18, 26] },
          },
          {
            weight: 3,
            text: ["피는 돌 속으로 스며들어 사라진다.", "제단은 아무것도 내주지 않는다. 돌이 혼자 배를 채운 것 같다."],
            effect: { hp: -6 },
          },
        ],
      },
      {
        label: "물러난다",
        outcomes: [{ weight: 1, text: ["제단에서 눈을 떼기가 생각보다 어렵다."] }],
      },
    ],
  },
  {
    id: "mushroom",
    place: "dungeon",
    hints: ["희미한 푸른 빛이 새어 나온다", "축축한 흙냄새"],
    intro: [
      "무너진 벽 틈에 주먹만 한 버섯이 무리 지어 자란다.",
      "갓에서 푸른 빛이 맥박처럼 밝아졌다 사그라든다.",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 푸른 갓을 들여다본다. \"그대로 먹으면 독이 돌아. 뿌리째 캐서 달여 쓰는 버섯이야.\"",
      near: "\"생으로 먹진 말자. 캐 두면 우리 약으로 쓸 수 있어.\"",
    },
    options: [
      {
        label: "하나 따서 먹는다",
        outcomes: [
          { weight: 6, text: ["쓰고 시원하다. 몸 안쪽까지 푸른 빛이 번지는 것 같다."], effect: { hp: 10 } },
          { weight: 4, text: ["삼키자마자 혀가 굳는다. 벽을 짚고 한참 토했다."], effect: { hp: -5 } },
        ],
      },
      {
        label: "조심스레 캐서 챙긴다",
        check: { skill: "sneak", base: 0.45, perSkill: 0.025 },
        outcomes: [
          {
            weight: 6,
            text: ["뿌리째 캐어 천에 싼다. 빛이 천 너머로 은은하게 비친다.", "달여 마시면 약이 되겠다."],
            effect: { gainItem: "potion" },
          },
          {
            weight: 4,
            text: ["손이 닿자 갓이 터지며 포자가 얼굴을 덮친다.", "눈이 따갑고 숨이 막힌다."],
            effect: { hp: -3 },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["푸른 빛이 등 뒤에서 천천히 어두워진다."] }],
      },
    ],
  },
  {
    id: "narrow_ledge",
    place: "dungeon",
    hints: ["바닥이 무너져 좁은 턱만 남았다", "틈 너머에 낡은 배낭이 걸려 있다"],
    intro: [
      "방 한가운데 바닥이 푹 꺼졌다. 벽을 따라 발 하나 간신히 디딜 좁은 돌턱만 남았다.",
      "건너편 바위 모서리에 찢어진 가죽 배낭이 걸려 있다. 버리고 간 사람의 짐이다.",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 아래 어둠에 돌멩이를 하나 떨어뜨린다. 한참 뒤에야 소리가 난다. \"발 헛디디면 끝이야. 두고 가.\"",
      near: "\"밑이 깊어. 낡은 배낭 하나 때문에 우리 목숨을 걸진 말자.\"",
    },
    options: [
      {
        label: "좁은 돌턱을 타고 건너가 배낭을 챙긴다",
        check: { skill: "sneak", base: 0.45, perSkill: 0.025 },
        outcomes: [
          {
            weight: 1,
            text: ["벽에 등을 붙이고 한 걸음씩 옮겼다. 배낭 안에 마른 약병과 동전이 들어 있다."],
            effect: { gold: [8, 14], gainItem: "potion" },
          },
          {
            weight: 1,
            text: ["모서리 돌이 부서지며 발이 미끄러졌다. 벽을 긁으며 겨우 기어 올라왔지만 배낭은 어둠 속으로 떨어졌다."],
            effect: { hp: -5 },
          },
        ],
      },
      {
        label: "발길을 돌린다",
        outcomes: [{ weight: 1, text: ["무너진 틈에서 찬 바람만 올라온다. 돌아섰다."] }],
      },
    ],
  },
];

/** 일반 던전에 지역마다 한 방만 들어가는 장면. 수치는 [임시값]. */
export const DUNGEON_FEATURE_EVENTS: readonly EventDef[] = [
  {
    id: "hold_tide",
    place: "scene",
    hints: ["판자 너머에서 물이 출렁인다"],
    intro: ["굽은 뱃전으로 덧댄 짐칸이다. 밀물이 판자 틈으로 들어와 발목을 적신다.", "기둥에 묶인 자루가 물이 들 때마다 떠올랐다 가라앉는다."],
    irsaAside: { say: "이르사가 물에 뜬 자루를 가리킨다. \"물이 더 차기 전에 줄부터 끌어당겨.\"", near: "\"줄 잡아. 우리 둘이면 금방 건져 올리겠네.\"" },
    options: [
      { label: "줄을 끌어 묶인 자루를 건진다", outcomes: [{ weight: 1, text: ["줄을 감아 당기자 젖은 자루가 끌려 나온다. 안에는 밀랍으로 봉한 병이 있다."], effect: { gainItem: "potion" } }] },
      { label: "물이 차오르는 짐칸에서 물러난다", outcomes: [{ weight: 1, text: ["자루가 물결에 실려 기둥에 부딪힌다. 발을 빼 마른 판자에 오른다."] }] },
    ],
  },
  {
    id: "root_gallery",
    place: "scene",
    hints: ["축축한 솔뿌리 냄새가 난다"],
    intro: ["소나무 뿌리가 갱도 천장을 뚫고 내려왔다.", "뿌리 사이에 곡괭이와 정이 끼어 있다. 광부가 일을 놓은 자리다."],
    irsaAside: { say: "\"자루 끝부터 빼면 걸리지 않겠어.\" 이르사가 뿌리를 들어 올린다.", near: "\"내가 뿌리를 들게. 우리 그때 빼자.\"" },
    options: [
      { label: "뿌리 사이에서 광부의 공구를 꺼낸다", outcomes: [{ weight: 1, text: ["굵은 뿌리를 밀고 공구들을 빼냈다. 녹은 슬었어도 날은 남았다."], effect: { gainItem: "miner_tools" } }] },
      { label: "공구를 두고 간다", outcomes: [{ weight: 1, text: ["뿌리 끝에서 떨어진 물이 닳은 쇠날을 타고 흐른다."] }] },
    ],
  },
  {
    id: "grave_goods",
    place: "scene",
    hints: ["돌 틈으로 누런 천이 비친다"],
    intro: ["돌널 위에 옛 전사의 칼집이 놓여 있다.", "그 옆에 누렇게 바랜 천으로 싼 은 고리가 있다. 죽은 이와 함께 묻은 물건이다."],
    irsa: { pick: 1, say: "이르사가 돌널을 흘끗 본다. \"죽은 사람 물건에 굳이 손댈 필요 없잖아. 그대로 둬.\"", near: "\"산 사람 몫은 아니야. 우리 갈 길이나 가자.\"" },
    options: [
      { label: "은 고리를 챙긴다", barrow: "rob", outcomes: [{ weight: 1, text: ["천을 걷어 은 고리를 넣었다. 칼집 옆에 둥근 자국이 남는다."], effect: { gainItem: "grave_ring" } }] },
      { label: "껴묻거리를 그대로 둔다", barrow: "keep", outcomes: [{ weight: 1, text: ["은 고리 위로 들린 천 끝을 덮어 주었다."] }] },
    ],
  },
  {
    id: "frozen_cargo",
    place: "scene",
    hints: ["푸른 얼음 너머로 짐 꾸러미가 비친다"],
    intro: ["갈라진 얼음 속에 밧줄로 동여맨 짐이 박혀 있다.", "찢어진 천 너머로 기름 단지의 아가리가 드러나 있다."],
    irsaAside: { say: "\"목을 치면 깨져. 얼음부터 떼.\" 이르사가 단지 둘레를 짚는다.", near: "\"단지는 내가 잡을게. 둘레 얼음부터 떼자.\"" },
    options: [
      { label: "얼음을 깨고 기름 단지를 꺼낸다", outcomes: [{ weight: 1, text: ["금이 간 얼음을 조각조각 떼자 단지가 손 안으로 미끄러져 나왔다."], effect: { gainItem: "bomb" } }] },
      { label: "얼어붙은 짐을 두고 간다", outcomes: [{ weight: 1, text: ["짐에 매인 밧줄 끝이 하얗게 얼어 있다. 그대로 돌아선다."] }] },
    ],
  },
];
