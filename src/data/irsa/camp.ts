// 이르사와 함께 피운 모닥불 장면 (03 G7). 호감 단계마다 하나씩, 그 단계가 되면 다음 모닥불에서 한 번 본다 (core/companion.ts).
// 고른 것은 표식(irsa:fire*)으로 남고, 가까워지는 쪽 선택은 단계 점수에 든다 (core/companion.ts SCENE_POINTS).
// 이르사: 짧고 낮은 말, 존댓말도 반말도 아닌 애매한 말씨, 주인공을 "너"라고 부른다. 연애라는 말은 쓰지 않는다 (docs/world/people.md).

import type { EventDef } from "../events/types";

export const IRSA_CAMP_EVENTS: readonly EventDef[] = [
  // 단계 0: 아직 "너는 너, 나는 나". 핀
  {
    id: "irsa_fire_0",
    place: "camp",
    hints: ["불가에서 핀을 문지르는 이르사"],
    intro: [
      "불이 붙자 이르사가 맞은편에 앉는다. 무릎을 끌어안고, 은빛으로 땋은 머리 끝의 핀을 엄지로 문지른다. 불빛에 은 핀이 한 번씩 번쩍인다.",
      "한참 그러다 손을 멈춘다. 당신이 보고 있는 걸 안다.",
    ],
    options: [
      {
        label: "핀에 대해 묻는다",
        outcomes: [
          {
            weight: 1,
            text: ["\"집 거야.\" 이르사가 핀을 머리에 다시 꽂는다. \"…그것뿐이야.\"", "불이 다 사그라들 때까지 더는 말이 없다."],
            effect: { mark: ["irsa:fire0_asked"] },
          },
        ],
      },
      {
        label: "말없이 불을 돋운다",
        outcomes: [
          {
            weight: 1,
            text: ["마른 가지를 하나 더 얹는다. 불이 커지자 이르사의 어깨가 조금 내려간다.", "\"…불은 너무 키우지 마. 멀리서 보여.\" 그래도 손은 불 쪽으로 내민다. 핀을 쥔 손이 조금 풀린다."],
            effect: { mark: ["irsa:fire0_quiet"], trust: 1 },
          },
        ],
      },
      {
        label: "먼저 눕는다",
        outcomes: [
          {
            weight: 1,
            text: ["등을 돌리고 눕는다. 잠들기 전까지 핀 문지르는 소리가 들린다. 사각, 사각."],
            effect: { mark: ["irsa:fire0_slept"] },
          },
        ],
      },
    ],
  },
  // 단계 1: 곁에 있는 사이. 밥 먹을 때 바르게 놓는 손
  {
    id: "irsa_fire_1",
    place: "camp",
    hints: ["생선 굽는 모닥불"],
    intro: [
      "모닥불에 말린 생선을 굽는다. 이르사가 제 몫을 받아 무릎에 천을 펴고, 두 손을 그 위에 가지런히 놓는다. 누가 보면 긴 식탁 앞에 앉은 줄 알겠다.",
      "그러다 제 손을 내려다보고 멈칫한다.",
    ],
    options: [
      {
        label: "손을 따라 가지런히 놓아 본다",
        outcomes: [
          {
            weight: 1,
            text: [
              "당신이 무릎에 손을 얹자 이르사가 짧게 숨을 내쉰다. 웃음인지 아닌지 모르겠다.",
              "\"엄지가 틀렸어.\" 고쳐 주지는 않고, 제 손을 들어 보여 준다. 이렇게. \"…그 정도면 어느 식탁에서도 안 쫓겨나.\"",
            ],
            effect: { mark: ["irsa:fire1_laughed"], trust: 1 },
          },
        ],
      },
      {
        label: "어느 집 식탁에서 배운 거냐고 묻는다",
        outcomes: [
          {
            weight: 1,
            text: ["이르사가 손을 무릎에서 내린다. \"버릇이야.\"", "생선을 한 입 크게 문다. 일부러 그러는 게 보인다. \"…못 고쳐.\""],
            effect: { mark: ["irsa:fire1_asked"] },
          },
        ],
      },
      {
        label: "모른 척 먹는다",
        outcomes: [
          {
            weight: 1,
            text: ["둘 다 말없이 먹는다. 이르사의 손은 끝까지 가지런하다."],
            effect: { mark: ["irsa:fire1_quiet"] },
          },
        ],
      },
    ],
  },
  // 단계 2: "우리"라고 말하게 된 사이. 먼저 망을 봐 준다
  {
    id: "irsa_fire_2",
    place: "camp",
    hints: ["칼을 무릎에 눕힌 이르사"],
    intro: [
      "불이 잦아들 무렵, 이르사가 일어나 당신 칼집을 집는다. 손에 맞지 않는 칼을 무릎에 눕힌다.",
      "\"자. 오늘은 내가 볼게.\" 대답을 기다리지 않는다. \"너 어젯밤에도 앉은 채로 졸았잖아. 우리 둘 다 쓰러지면 곤란해.\"",
    ],
    options: [
      {
        label: "번갈아 보자고 한다",
        outcomes: [
          {
            weight: 1,
            text: [
              "\"그럼 달이 저 봉우리에 걸리면 깨워.\"",
              "한밤중에 어깨를 흔드는 손에 눈을 뜬다. 이르사가 칼을 돌려주고 불 곁에 눕는다. 금세 숨소리가 고르다.",
            ],
            effect: { mark: ["irsa:fire2_shared"], trust: 1 },
          },
        ],
      },
      {
        label: "고맙다고 하고 눕는다",
        outcomes: [
          {
            weight: 1,
            text: ["눈을 감는다. 불 너머에서 칼집이 한 번 바스락거린다. 아침까지 그 소리 말고는 아무것도 없었다."],
            effect: { mark: ["irsa:fire2_slept"] },
          },
        ],
      },
      {
        label: "혼자서도 지킬 수 있다고 한다",
        outcomes: [
          {
            weight: 1,
            text: ["이르사가 불을 보며 핀 끝을 엄지로 문지른다.", "\"알아.\" 입꼬리가 조금 올라간다. \"그러니까 오늘은 내가 보겠다는 거야. 자.\""],
            effect: { mark: ["irsa:fire2_debt"] },
          },
        ],
      },
    ],
  },
];
