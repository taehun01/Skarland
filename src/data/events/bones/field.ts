// 본베일 길 위 이벤트.

import type { EventDef } from "../types";

export const BONES_FIELD_EVENTS: readonly EventDef[] = [
  {
    id: "digger",
    place: "field",
    region: "bones",
    hints: ["누가 삽을 메고 손짓한다", "파헤친 흙냄새가 진하다"],
    intro: [
      "봉분 옆에서 비쩍 마른 사내가 삽질을 하다 허리를 편다.",
      "\"혼자 파기엔 크단 말이야. 나눠 갖자고. 반반.\"",
    ],
    irsa: {
      pick: 1,
      say: "이르사가 봉분 앞 나무패를 흘끗 본다. \"이름이 아직 선명해. 갓 묻힌 무덤을 파는 건 좀 치사하지. 쫓아내.\"",
      near: "\"아직 흙도 안 마른 무덤이야. 우리 앞에서 파내게 둘 순 없지. 쫓아 보내자.\"",
    },
    options: [
      {
        label: "같이 판다",
        barrow: "rob",
        outcomes: [
          {
            weight: 6,
            text: ["썩은 관 뚜껑 아래 녹슨 장신구와 동전이 나온다.", "사내는 약속대로 반을 내민다. 의외다."],
            effect: { gold: [10, 16] },
          },
          {
            weight: 2,
            text: ["관 속에서 녹슨 장신구 하나가 나왔다. 사내가 그걸 낚아채더니 삽을 휘두른다. 반반은 처음부터 없었다."],
            effect: { gainItem: "trinket", battle: true, enemy: "robber" },
          },
          {
            weight: 4,
            text: ["관 뚜껑이 안쪽에서 밀려 올라온다.", "사내는 삽을 버리고 벌써 저만치 달아났다."],
            effect: { battle: true, enemy: "draugr" },
          },
        ],
      },
      {
        label: "도굴꾼을 쫓아낸다",
        barrow: "keep",
        outcomes: [
          {
            weight: 5,
            text: ["사내가 삽을 내던지고 달아난다. 흘린 주머니에 동전이 들어 있다."],
            effect: { gold: [4, 8] },
          },
          { weight: 5, text: ["사내가 삽을 고쳐 쥔다. \"내가 먼저 찾은 무덤이다.\""], effect: { battle: true, enemy: "robber" } },
          { weight: 2, text: ["사내가 달아난 뒤, 파헤친 흙을 봉분에 다시 덮었다. 쓰러졌던 나무패를 세우자 이름이 다시 보인다."], effect: { hp: 2 } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["삽질 소리가 다시 시작된다."] }],
      },
    ],
  },
  {
    id: "giant_rib",
    place: "field",
    region: "bones",
    hints: ["거대한 뼈에 가지런한 흠집이 나 있다", "뼈에서 낮게 웅웅 소리가 난다"],
    // 메인 첫 장(main:done) 전에는 흠집, 뒤에는 아직 엮을 수 없는 글자 (03 G9)
    intro: ["땅에서 집채만 한 갈비뼈가 솟아 있다."],
    extra: [
      { without: ["main:done"], text: ["표면에 가지런한 흠집이 빼곡하다. 짐승 발톱 자국은 아니다. 손을 대지 않았는데도 뼈 속에서 낮은 울림이 올라온다."] },
      { needs: ["main:done"], text: ["표면의 흠집이 이제는 글자로 읽힌다. 하지만 아직 엮을 수 없는 글자다. 뼈 속에서 낮은 울림이 올라온다."] },
    ],
    irsa: {
      pick: 2,
      say: "이르사의 손목 아래로 청록빛 룬이 미세하게 스친다. \"거인 뼈 울림이야. 내 몸이 괜히 시려지네. 오늘은 손대지 마.\"",
      near: "\"뼈 울림이 내 룬까지 건드리네. 네가 뭘 보든, 우리 오늘은 그냥 지나가자.\"",
    },
    irsaCue: { irsaRunePulse: true },
    options: [
      {
        label: "흠집을 손끝으로 따라 그어 본다",
        outcomes: [
          {
            weight: 4,
            text: ["뜻은 모른다. 그런데 손끝이 다음 흠집을 먼저 안다는 듯 저절로 움직인다.", "마지막 흠집 끝에서 뼛속까지 무언가가 울린다. 몸이 단단해졌다."],
            effect: { maxHp: 3, hp: 3 },
          },
          {
            weight: 6,
            text: ["세 번째 흠집에서 손끝이 얼어붙었다.", "코피가 흐르고 한참 동안 귀가 울린다."],
            effect: { hp: -4 },
          },
        ],
      },
      {
        label: "뼈 조각을 떼어 간다",
        barrow: "rob",
        outcomes: [
          { weight: 7, text: ["손바닥만 한 조각을 떼어 냈다. 길에서 만난 뼈 장수가 바로 값을 쳐 줬다."], effect: { gold: [6, 10] } },
          { weight: 3, text: ["뼈가 손을 밀어낸다. 손목이 시퍼렇게 멍들었다."], effect: { hp: -3 } },
          { weight: 2, text: ["\"그건 내가 점찍은 뼈다.\" 갈비뼈 그늘에서 뼈 수집꾼이 칼을 뽑는다."], effect: { battle: true, enemy: "collector" } },
        ],
      },
      {
        label: "손대지 않는다",
        outcomes: [{ weight: 1, text: ["울림은 한참 동안 발밑에서 따라온다."] }],
      },
    ],
  },
  {
    id: "widow",
    place: "field",
    region: "bones",
    once: true,
    hints: ["새 봉분 앞에 누가 앉아 있다", "곡하는 소리가 바람에 실린다"],
    intro: [
      "흙이 아직 젖은 봉분 앞에 여자가 앉아 있다.",
      "\"밤마다 도굴꾼이 와요. 남편은 아직 따뜻한데.\" 여자가 올려다본다. \"하룻밤만 지켜 주실래요?\"",
    ],
    extra: [
      {
        without: ["grave:seen"],
        text: [
          "\"어젯밤엔 벌써 다녀갔어요. 관 뚜껑에 삽 자국이 나 있고, 남편 손가락에 끼워 준 반지가 없어졌어요.\"",
          "\"본베일 관목수 오드는 이 골짜기 무덤에서 나온 건 다 안다던데…. 저한테는 말을 안 해 줘요.\"",
        ],
      },
    ],
    // 무엇을 고르든 반지 얘기를 들은 것은 남는다 (사슬의 시작)
    marks: ["grave:seen"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다
    boost: { weight: 4, until: "grave:seen" },
    irsa: {
      pick: 0,
      say: "이르사가 새 봉분을 잠깐 본다. \"하룻밤이야. 지켜 줘도 나쁘지 않겠네.\"",
      near: "\"하룻밤 정도야. 우리가 번갈아 망 보면 금방 지나가.\"",
    },
    options: [
      {
        label: "밤새 무덤을 지킨다",
        deed: "kind",
        barrow: "keep",
        outcomes: [
          {
            weight: 6,
            text: ["밤새 아무도 오지 않았다. 추위에 이가 덜덜 떨렸다.", "새벽에 여자가 말없이 동전 주머니를 놓고 간다."],
            effect: { gold: [8, 12], hp: -2 },
          },
          {
            weight: 4,
            text: ["자정 무렵, 삽을 멘 그림자가 봉분으로 다가온다."],
            effect: { battle: true, enemy: "robber" },
          },
          {
            weight: 2,
            text: ["새벽녘, 봉분 흙이 안쪽에서 들썩인다. 도굴꾼이 판 구멍으로 바람이 들어 잠든 것이 깨어났다."],
            effect: { battle: true, enemy: "draugr" },
          },
        ],
      },
      {
        label: "잠깐 같이 앉아 있다 간다",
        outcomes: [
          {
            weight: 1,
            text: ["둘 다 말이 없다. 바람만 분다.", "일어설 때 여자가 고개를 한 번 숙인다. 이상하게 몸이 가볍다."],
            effect: { hp: 4 },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["곡소리가 다시 이어진다."] }],
      },
    ],
  },
  {
    id: "offering",
    place: "field",
    region: "bones",
    once: true,
    hints: ["봉분 앞에서 지팡이 짚는 소리", "제물 바구니에 까마귀가 앉아 있다"],
    intro: [
      "오래된 봉분 앞에 눈먼 노파가 앉아 제물 바구니를 무릎에 얹고 있다. 빵 한 덩이와 동전 몇 닢.",
      "\"지나가는 이여, 우리 영감한테 한마디만 하고 가요. 귀가 밝은 사람이었어.\" 노파가 지팡이로 봉분을 가리킨다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 바구니의 동전을 본다. 몇 닢 안 된다. \"몇 닢쯤 보태 주고 한마디 거들어 줘.\"",
      near: "\"한 닢이라도 얹자. 우리 쓸 돈은 아직 넉넉하잖아.\"",
    },
    options: [
      {
        label: "바구니에 동전을 얹고 한마디 한다",
        require: { gold: 3 },
        barrow: "keep",
        outcomes: [
          { weight: 4, text: ["\"잘 주무시오.\" 그렇게만 말했다. 노파가 고개를 끄덕이며 웃는다. 이상하게 어깨가 가볍다."], effect: { gold: -3, hp: 5 } },
          { weight: 3, text: ["노파가 동전 소리를 듣고 이름을 묻는다. 대답하자 그녀가 봉분에 대고 그 이름을 한 번 불러 준다."], effect: { gold: -3 } },
          { weight: 2, text: ["노파가 바구니 밑에서 작은 병을 꺼내 내민다. \"영감 약이었는데, 이제 필요 없지.\""], effect: { gold: -3, gainItem: "potion" } },
        ],
      },
      {
        label: "바구니의 빵과 동전을 챙긴다",
        deed: "cruel",
        barrow: "rob",
        outcomes: [
          { weight: 5, text: ["노파는 바구니가 가벼워진 걸 모른다. 아직 봉분에 대고 말하고 있다."], effect: { gold: [5, 9], hp: 2 } },
          { weight: 3, text: ["손이 바구니에 닿자마자 지팡이가 정확히 손등을 내리친다. \"영감 것에 손대지 마.\""], effect: { hp: -3 } },
          { weight: 2, text: ["봉분 흙이 들썩인다. 귀가 밝은 사람이었다더니, 정말 들은 모양이다."], effect: { battle: true, enemy: "draugr" } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["노파가 다시 봉분에 대고 혼잣말을 한다."] }],
      },
    ],
  },
];
