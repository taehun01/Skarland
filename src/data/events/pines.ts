// 솔그늘 이벤트 (region: "pines"). 지역 설정은 docs/world/regions.md.
// 길 이벤트 + 사슬 "사람을 무는 늑대"의 마을 장면·검은 송진 움막 장면 (docs/world/story.md, data/places.ts)
// + 숨은 장소 둘(벼락 맞은 신목, 숯쟁이 가마터)의 샛길과 방 장면 (03 G5).
// 사슬 표식: biter:seen(덫 사냥꾼에게 들음) → biter:sigrid + mob/paid/promised → biter:done → biter:spared / biter:killed.
// 솔그늘은 이르사의 고향이다. 길 위 한마디에서만 집안 이야기를 살짝 비친다 (사슬은 없다).
// 숫자는 모두 [임시값]. 형식은 ./types.ts.
import type { EventDef } from "./types";

export const PINES_EVENTS: readonly EventDef[] = [
  {
    id: "trap",
    place: "field",
    region: "pines",
    hints: ["쇠사슬이 철컥거린다", "누가 살려 달라고 외친다"],
    intro: [
      "곰덫에 발목이 물린 사냥꾼이 나무 밑동에 기대 있다. 눈 위가 붉다.",
      "\"덫 좀 벌려 주시오. 혼자선 못 하겠소.\"",
    ],
    extra: [
      {
        without: ["biter:seen"],
        text: [
          "사냥꾼이 이를 악물고 말을 잇는다. \"내 덫이 아니오. 나는 늑대를 쫓고 있었소. 사람을 무는 늑대 말이오. 벌목꾼이 둘이나 물렸지.\"",
          "\"송진골 무두장이 시그리드한테 물어보시오. 그 늑대 가죽을 본 사람은 그 여자뿐이오.\"",
        ],
      },
    ],
    // 무엇을 고르든 늑대 얘기를 들은 것은 남는다 (사슬의 시작)
    marks: ["biter:seen"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다 (서리항과 같다)
    boost: { weight: 4, until: "biter:seen" },
    irsa: {
      pick: 0,
      say: "이르사가 벌써 덫 앞에 무릎을 꿇는다. \"한쪽은 내가 잡을게. 벌려.\"",
      near: "이르사가 덫 한쪽을 붙든다. \"우리 둘이면 벌어져. 반대쪽 잡아.\"",
    },
    options: [
      {
        label: "덫을 벌린다",
        deed: "kind",
        outcomes: [
          {
            weight: 7,
            text: ["이를 악물고 덫을 벌렸다. 사냥꾼이 다리를 빼낸다.", "그는 품에서 작은 병을 꺼내 건넨다. \"내가 달인 거요. 잘 듣지.\""],
            effect: { gainItem: "potion" },
          },
          {
            weight: 3,
            text: ["덫이 미끄러지며 손등을 물었다.", "둘이 같이 비명을 질렀다. 그래도 사냥꾼은 빠져나왔고, 동전 몇 닢을 놓고 갔다."],
            effect: { hp: -4, gold: [3, 6] },
          },
          {
            weight: 2,
            text: ["덫을 벌리자마자 덤불이 흔들린다. 피 냄새를 먼저 맡은 것이 있었다.", "사냥꾼이 절뚝이며 물러서는 사이 늑대가 달려든다."],
            effect: { battle: true, enemy: "wolf" },
          },
        ],
      },
      {
        label: "사냥꾼의 짐을 챙긴다",
        deed: "cruel",
        outcomes: [
          {
            weight: 5,
            text: ["사냥꾼이 욕을 퍼붓는다. 당신은 돌아보지 않는다.", "짐 속에 동전 주머니가 있었다."],
            effect: { gold: [8, 12] },
          },
          {
            weight: 5,
            text: ["짐을 뒤지는 사이, 피 냄새를 맡은 것이 나무 사이에서 나온다."],
            effect: { battle: true, enemy: "wolf" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["외침은 소나무 사이에서 금세 먹먹해진다."] }],
      },
    ],
  },
  {
    id: "honey",
    place: "field",
    region: "pines",
    hints: ["벌 떼가 윙윙거린다", "나무 구멍에서 단내가 난다"],
    intro: ["속이 빈 고목에 벌집이 들어앉았다. 구멍 가장자리로 꿀이 흘러내려 굳어 있다."],
    irsa: {
      pick: 0,
      say: "\"도끼 소리는 숲 전체가 들어.\" 이르사가 소매를 내려 손등을 덮는다. \"손으로 꺼내. 몇 방 쏘이는 게 나아.\"",
      near: "\"도끼는 두고 손으로 꺼내자. 쏘이면 우리한테 약이 있으니까.\"",
    },
    options: [
      {
        label: "손을 넣어 꿀을 꺼낸다",
        outcomes: [
          { weight: 6, text: ["몇 방 쏘였지만 꿀은 진하고 달다. 기운이 돈다."], effect: { hp: 8 } },
          { weight: 4, text: ["벌 떼가 한꺼번에 쏟아져 나왔다. 숲길을 한참 뛰었다."], effect: { hp: -3 } },
          { weight: 2, text: ["꿀 밑바닥에 밀랍으로 싼 작은 병이 박혀 있다. 누가 숨겨 둔 약이다."], effect: { gainItem: "potion" } },
        ],
      },
      {
        label: "도끼로 고목을 쪼갠다",
        outcomes: [
          {
            weight: 5,
            text: ["고목이 쩍 갈라진다. 벌집 아래, 누가 숨겨 둔 동전 주머니가 박혀 있다."],
            effect: { gold: [6, 10] },
          },
          {
            weight: 5,
            text: ["나무가 쓰러지는 소리에 덤불이 흔들린다.", "꿀 냄새를 먼저 맡은 건 당신이 아니었다."],
            effect: { battle: true, enemy: "bear" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["벌 소리가 등 뒤에서 잦아든다."] }],
      },
    ],
  },
  {
    id: "carved_tree",
    place: "field",
    region: "pines",
    hints: ["나무에 새긴 얼굴이 보인다", "가지마다 뼈 방울이 매달려 있다"],
    intro: [
      "늙은 소나무 줄기에 사람 얼굴이 새겨져 있다. 벌목꾼들이 숲에 바치는 나무다.",
      "가지마다 작은 뼈 방울이 매달려 바람에 딸랑인다. 뿌리께에 동전이 몇 닢 놓여 있다.",
    ],
    irsa: {
      pick: 2,
      say: "이르사가 나무 얼굴 앞에서 걸음을 늦춘다. \"남의 신 앞이야. 고개만 숙이고 가.\"",
      near: "\"남의 신이야. 우리는 고개만 숙이고 가자.\"",
    },
    options: [
      {
        label: "동전을 바친다",
        require: { gold: 5 },
        outcomes: [
          {
            weight: 1,
            text: ["동전을 뿌리께에 놓자 방울 소리가 한꺼번에 멎는다.", "숨이 깊어진다. 숲이 받아 준 것 같다."],
            effect: { gold: -5, maxHp: 3, hp: 3 },
          },
          { weight: 1, text: ["방울은 아무 일 없다는 듯 계속 딸랑인다."], effect: { gold: -5 } },
        ],
      },
      {
        label: "바쳐진 동전을 챙긴다",
        outcomes: [
          { weight: 5, text: ["동전은 차고 무겁다. 방울 소리가 조금 커진 것 같다."], effect: { gold: [6, 10] } },
          { weight: 2, text: ["동전을 쥐는 순간 뼈 방울 하나가 떨어져 이마를 친다. 숲이 화를 낸 것 같다."], effect: { gold: [3, 5], hp: -3 } },
          {
            weight: 5,
            text: ["\"신목에 손을 대?\" 나무 뒤에서 활시위 당기는 소리가 난다."],
            effect: { battle: true, enemy: "bandit" },
          },
        ],
      },
      {
        label: "고개만 숙이고 지나간다",
        outcomes: [{ weight: 1, text: ["나무 얼굴이 당신이 지나갈 때까지 보고 있는 것 같다."] }],
      },
    ],
  },
  {
    id: "mule",
    place: "field",
    region: "pines",
    hints: ["노새 울음소리가 숲을 찢는다", "진창에 수레바퀴 자국이 깊다"],
    intro: [
      "녹은 눈이 고인 진창에 행상 수레가 바퀴째 빠져 있다. 늙은 행상이 노새 고삐를 당기다 주저앉는다.",
      "수레 옆판에 반쯤 벗겨진 문장이 있다. 어느 집 마차였던 것을 고쳐 쓴 모양이다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 수레 옆판의 문장을 손끝으로 한 번 쓸어 보고 금세 손을 뗀다. \"…밀어 주자. 저 노인 혼자선 해 지기 전에 못 나가.\"",
      near: "\"이 길, 예전엔 마차가 자주 다녔어. 진창 빠지는 데도 늘 여기였고.\" 이르사가 바퀴 뒤에 어깨를 댄다. \"우리 둘이면 나가.\"",
    },
    options: [
      {
        label: "수레를 밀어 준다",
        deed: "kind",
        outcomes: [
          { weight: 5, text: ["바퀴가 쑥 빠져나온다. 행상이 고개를 몇 번이나 숙이며 동전을 쥐여 준다."], effect: { gold: [4, 7] } },
          {
            weight: 3,
            text: ["바퀴가 빠지며 수레가 뒤로 밀렸다. 발등을 찧었다.", "행상이 미안하다며 동전 몇 닢을 더 얹어 준다."],
            effect: { hp: -3, gold: [3, 5] },
          },
          { weight: 2, text: ["행상이 수레 안에서 작은 병 하나를 꺼낸다. \"팔다 남은 거요. 쓰시오.\""], effect: { gainItem: "potion" } },
        ],
      },
      {
        label: "노새 짐에서 몇 개 슬쩍한다",
        deed: "cruel",
        outcomes: [
          { weight: 5, text: ["행상이 고삐에 매달린 사이 짐 자루 하나를 풀었다. 동전과 바늘 몇 개가 들었다."], effect: { gold: [8, 12] } },
          { weight: 3, text: ["노새가 뒷발로 정확히 무릎을 걷어찼다. 짐은 하나도 못 챙겼다."], effect: { hp: -4 } },
          {
            weight: 2,
            text: ["\"남의 짐을 뒤져?\" 수레 뒤에서 도끼 든 사내가 나온다. 행상을 따라붙던 숲 도적이다. 둘 다 같은 짐을 노렸다."],
            effect: { battle: true, enemy: "bandit" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 노새 울음소리가 한참 이어진다."] }],
      },
    ],
  },

  // ── 사슬: 무두장이 시그리드 (마을 장면, 버튼 글은 hints[0]) ──
  {
    id: "sigrid",
    place: "town",
    region: "pines",
    needs: ["biter:seen"],
    without: ["biter:sigrid"],
    hints: ["무두장이 시그리드를 찾아간다"],
    intro: [
      "무두질 통에서 시큼한 냄새가 올라온다. 팔꿈치까지 물든 여자가 늑대 가죽 하나를 틀에 펴고 있다.",
      "\"사람을 무는 늑대?\" 시그리드가 가죽을 뒤집어 보인다. 화살 자국이 없다. 목덜미가 이빨에 찢겼다. \"늑대를 늑대가 잡은 거예요. 이런 가죽을 가져오는 사람은 하나뿐이고.\"",
      "\"회색발 베른. 늑대혈족이에요. 숲 깊이 검은 송진 움막에 살죠. 열 해 동안 이 마을에 가죽을 대 줬어요.\" 그녀가 잠깐 말을 멈춘다. \"보름달 뜨고 사흘 뒤에 벌목꾼이 물렸어요.\"",
    ],
    options: [
      {
        label: "마을 사람들을 모아 움막을 치자고 한다",
        outcomes: [
          {
            weight: 1,
            text: [
              "시그리드의 입이 굳는다. \"…벌목꾼들은 벌써 도끼를 갈고 있어요. 앞장설 사람만 없었죠.\"",
              "해 질 무렵, 횃불 든 벌목꾼 여섯이 당신 뒤에 선다. 솔숲 깊이, 검은 송진 움막으로 간다.",
            ],
            effect: { mark: ["biter:sigrid", "biter:mob"] },
          },
        ],
      },
      {
        label: "가죽 값을 치르고 베른의 사냥길을 묻는다",
        require: { gold: 20 },
        outcomes: [
          {
            weight: 1,
            text: [
              "시그리드가 동전을 무두질 통 옆에 쌓는다. \"그 사람은 해 질 녘에 사냥을 나가요. 움막 뒤 개울 길로요. 그 길로 가면 등 뒤에서 만나겠죠.\"",
              "\"솔숲 깊이, 검은 송진 움막이에요. 내가 알려 줬다고는 하지 말아요.\"",
            ],
            effect: { gold: -20, mark: ["biter:sigrid", "biter:paid"] },
          },
        ],
      },
      {
        label: "\"먼저 내 눈으로 보고 정하겠다\"고 약속한다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "시그리드가 오래 당신을 본다. \"…약속이에요. 열 해 동안 한 번도 값을 속인 적 없는 사람이에요.\"",
              "\"솔숲 깊이, 검은 송진 움막. 북쪽 길에는 그 사람이 놓은 덫이 있어요. 소나무에 칼자국 셋이 난 데서 왼쪽으로 돌아요.\"",
            ],
            effect: { mark: ["biter:sigrid", "biter:promised"] },
          },
        ],
      },
      {
        label: "그냥 돌아선다",
        outcomes: [{ weight: 1, text: ["시그리드가 다시 가죽을 편다. \"늑대 얘기는 늑대 잡는 사람한테나 하는 거죠.\""] }],
      },
    ],
  },

  // ── 사슬: 검은 송진 움막 (고정 장소 data/places.ts 의 resin_lodge) ──
  // 첫 방: 시그리드에게 어떻게 길을 들었는지에 따라 다르다
  {
    id: "resin_gate_mob",
    place: "scene",
    region: "pines",
    needs: ["biter:mob"],
    hints: ["횃불이 둘러싼 움막 마당"],
    intro: [
      "벌목꾼들이 움막 마당을 둘러싼다. 누가 먼저랄 것도 없이 헛간에 횃불을 던진다. 송진 먹은 나무가 순식간에 탄다.",
      "헛간 안에서 늑대 둘이 불길을 뚫고 튀어나온다.",
    ],
    options: [
      {
        label: "앞장서 늑대를 막는다",
        outcomes: [{ weight: 1, text: ["벌목꾼들이 물러서는 사이 늑대 하나가 당신에게로 곧장 온다."], effect: { battle: true, enemy: "wolf" } }],
      },
      {
        label: "사람들을 말려 불부터 끈다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: ["눈을 퍼 던지며 불을 잡았다. 손바닥이 데었다.", "늑대들은 숲으로 달아났다. 벌목꾼 하나가 투덜대며 횃불을 내린다. \"…움막까지 태울 건 없지.\""],
            effect: { hp: -3 },
          },
        ],
      },
    ],
  },
  {
    id: "resin_gate_paid",
    place: "scene",
    region: "pines",
    needs: ["biter:paid"],
    hints: ["움막 뒤 개울 길"],
    intro: ["시그리드 말대로 움막 뒤로 개울이 흐른다. 물가 진흙에 사람 발자국과 늑대 발자국이 나란히 찍혀 있다.", "개울 소리가 발소리를 덮어 준다."],
    options: [
      {
        label: "개울 길로 조용히 다가간다",
        outcomes: [{ weight: 1, text: ["뒷문 빗장이 걸려 있지 않다. 안쪽에서 숫돌 가는 소리가 난다."] }],
      },
    ],
  },
  {
    id: "resin_gate_promised",
    place: "scene",
    region: "pines",
    hints: ["칼자국 셋이 난 소나무"],
    intro: ["소나무 줄기에 칼자국 셋이 나 있다. 시그리드 말대로 왼쪽으로 돈다.", "오른쪽 눈밭에 쇠 이빨이 살짝 드러나 있다. 그대로 갔으면 다리 하나를 잃었을 것이다."],
    options: [
      {
        label: "덫을 피해 돌아간다",
        outcomes: [{ weight: 1, text: ["덫길을 벗어나자 움막 앞마당이 나온다. 굴뚝에서 연기가 오른다. 누군가 안에 있다."] }],
      },
      {
        label: "덫을 망가뜨려 놓고 간다",
        outcomes: [{ weight: 1, text: ["돌로 덫의 용수철을 내리쳐 부러뜨렸다. 손이 얼얼하다.", "다음에 이 길을 오는 사람은 다리를 잃지 않을 것이다."], effect: { hp: -2 } }],
      },
    ],
  },
  // 둘째 방: 베른이 스스로를 묶던 사슬
  {
    id: "resin_den",
    place: "scene",
    region: "pines",
    hints: ["가죽이 걸린 안쪽 방"],
    intro: [
      "안쪽 방 벽에 늑대 가죽이 빼곡히 걸려 있다. 바닥 한가운데 쇠말뚝이 박혀 있고, 굵은 사슬이 매여 있다.",
      "사슬 끝 고리는 사람 발목 굵기다. 고리가 안쪽에서 비틀려 끊겨 있다. 말뚝 둘레의 바닥에 손톱자국이 깊다.",
    ],
    options: [
      {
        label: "사슬을 살펴본다",
        outcomes: [{ weight: 1, text: ["고리 안쪽이 반들반들하다. 몇 해를 두고 차고 또 찬 자국이다.", "누군가 보름달마다 제 발로 여기 묶였다."] }],
      },
      {
        label: "가죽 더미에서 쓸 만한 걸 챙긴다",
        outcomes: [
          { weight: 2, text: ["잘 무두질한 가죽 하나를 말아 챙겼다."], effect: { gainItem: "wolf_pelt" } },
          { weight: 1, text: ["가죽을 걷어 내자 그 뒤 우리에서 늑대 하나가 이빨을 드러낸다."], effect: { battle: true, enemy: "wolf" } },
        ],
      },
    ],
  },
  // 끝 장면: 쓰러진 베른을 어떻게 할까. 끝을 내는 것은 약한 자를 해치는 선택이다 (약속했으면 약속도 어긴다)
  {
    id: "biter_end",
    place: "scene",
    region: "pines",
    hints: ["쓰러진 사냥꾼"],
    intro: [
      "베른이 끊긴 사슬 쪽을 본다. \"보름달이 뜨면 나는 내가 아니야. 열 해를 저기 묶여 버텼는데, 올해는 사슬이 먼저 끊어졌어.\"",
      "\"북쪽 끝, 사람 없는 얼음 너머로 가게 해 줘. 다시는 숲에 안 와.\" 그가 제 털망토를 벗어 내민다. \"늑대 냄새 밴 걸 입고 가면 늑대들이 날 따라와. 이건 두고 가지.\"",
    ],
    extra: [{ needs: ["biter:promised"], text: ["시그리드와 한 약속이 떠오른다. 먼저 보고 정하겠다고 했다."] }],
    irsa: {
      pick: 0,
      say: "이르사가 끊긴 사슬 고리를 본다. \"제 발로 묶였던 사람이야. 보내 줘.\"",
      near: "\"제 발로 묶였던 사람이야. 우리가 끝낼 사람은 아니야. 보내 주자.\"",
    },
    options: [
      {
        label: "북쪽으로 가게 놓아준다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "베른이 일어나 고개를 한 번 숙인다. 그는 사냥칼 하나만 들고 움막을 나선다. 뒤돌아보지 않는다.",
              "숲 어딘가에서 늑대 하나가 길게 운다. 그 소리도 점점 북쪽으로 멀어진다.",
            ],
            effect: { mark: ["biter:spared"] },
          },
        ],
      },
      {
        label: "끝을 낸다",
        deed: "cruel",
        outcomes: [
          {
            weight: 1,
            text: [
              "베른은 막지 않는다. 눈을 감고 끊긴 사슬 쪽으로 고개를 돌린다.",
              "움막 안이 조용해진다. 벽에 걸린 가죽들만 바람에 흔들린다.",
            ],
            effect: { mark: ["biter:killed"] },
          },
        ],
      },
    ],
  },

  // ── 숨은 장소의 샛길 (03 G5). 만나기만 해도 찾은 것으로 남고, 그 뒤로는 나오지 않는다 ──
  {
    id: "path_struck_pine",
    place: "field",
    region: "pines",
    without: ["found:struck_pine"],
    marks: ["found:struck_pine"],
    hints: ["덤불 너머로 벼락 탄 냄새가 난다", "사냥꾼 표식이 새겨진 샛길"],
    intro: [
      "길가 소나무에 사냥꾼들이 새기는 표식이 있다. 화살 하나에 방울 하나. 그 뒤로 사람 하나 겨우 지날 샛길이 숲 안쪽으로 나 있다.",
      "샛길 끝, 나무들 위로 둘로 갈라진 거대한 소나무 꼭대기가 보인다.",
    ],
    irsa: {
      pick: 1,
      say: "\"사냥꾼들 신목이야. 어릴 때 들은 적 있어.\" 이르사가 표식을 보다 고개를 돌린다. \"…자리만 기억해 두자.\"",
      near: "\"어릴 때 이 표식을 따라가 본 적이 있어. 끝까지는 못 갔지.\" 이르사가 샛길을 본다. \"우리 언제 한번 같이 가 보자.\"",
    },
    options: [
      {
        label: "샛길로 들어가 본다",
        outcomes: [{ weight: 1, text: ["덤불을 헤치며 샛길을 따라간다."], effect: { enter: "struck_pine" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["표식이 난 소나무를 눈에 담아 둔다. 송진골에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_kiln",
    place: "field",
    region: "pines",
    without: ["found:kiln"],
    marks: ["found:kiln"],
    hints: ["식은 숯 냄새가 바람에 실려 온다", "숯 수레가 다니던 바퀴 자국"],
    intro: [
      "눈 밑으로 검은 바퀴 자국이 숲 안쪽까지 이어진다. 숯 수레가 다니던 길이다. 한동안 다닌 사람이 없다.",
      "바람이 바뀔 때마다 식은 숯 냄새가 난다.",
    ],
    irsa: {
      pick: 1,
      say: "\"숯 굽던 데야. 한동안 사람이 안 다녔어.\" 이르사가 바퀴 자국을 본다. \"급한 길 아니면 다음에 와.\"",
      near: "\"숯가마터 같아. 우리 길이 급하지 않으면 다음에 둘러보자.\"",
    },
    options: [
      {
        label: "바퀴 자국을 따라 들어가 본다",
        outcomes: [{ weight: 1, text: ["바퀴 자국을 따라 숲 안쪽으로 들어간다."], effect: { enter: "kiln" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["바퀴 자국이 갈라지는 바위를 눈에 담아 둔다. 송진골에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 벼락 맞은 신목 (data/places.ts struck_pine) ──
  {
    id: "sp_heart",
    place: "scene",
    region: "pines",
    hints: ["갈라진 줄기 안쪽"],
    intro: [
      "갈라진 줄기 안쪽이 사람 키만큼 비어 있다. 바닥에 녹슨 화살촉과 뼈 방울이 수북하다. 대대로 사냥꾼들이 바친 것들이다.",
      "그 가운데 날이 검게 그은 도끼 한 자루가 꽂혀 있다. 벼락이 신목을 가르던 밤에도, 도끼만은 그 자리에 그대로 있었던 모양이다.",
    ],
    options: [
      {
        label: "뼈 방울을 하나 흔들고 도끼를 뽑는다",
        outcomes: [{ weight: 1, text: ["방울 소리가 줄기 안에서 오래 울린다. 도끼가 생각보다 쉽게 빠진다. 숲이 내준 것 같다."], effect: { hp: 4 } }],
      },
      {
        label: "그냥 도끼를 뽑는다",
        outcomes: [{ weight: 1, text: ["도끼 자루를 잡고 비틀어 뽑았다. 그을음이 손바닥에 검게 묻는다."] }],
      },
    ],
  },

  // ── 숨은 장소: 숯쟁이 가마터 (data/places.ts kiln) ──
  {
    id: "kl_yard",
    place: "scene",
    region: "pines",
    hints: ["식은 가마 셋"],
    intro: ["가마 셋 가운데 하나는 입구를 막은 채 식었다. 숯을 꺼내지도 않고 떠났다.", "가마 옆 장작더미 위에 작은 털신 한 짝이 얹혀 있다."],
    options: [
      {
        label: "막힌 가마를 열어 본다",
        outcomes: [
          { weight: 2, text: ["흙 마개를 깨자 잘 구운 숯이 가득하다. 몇 덩이를 챙겼다. 장작불에 쓰면 오래 간다."], effect: { gold: [3, 6] } },
          { weight: 1, text: ["마개를 깨자 잿더미가 확 쏟아졌다. 눈이 따갑고 기침이 멎지 않는다."], effect: { hp: -2 } },
        ],
      },
      {
        label: "털신을 집어 들고 집으로 간다",
        outcomes: [{ weight: 1, text: ["어른 손바닥만 한 신이다. 바닥이 다 닳았다."] }],
      },
    ],
  },
  {
    id: "kl_house",
    place: "scene",
    region: "pines",
    hints: ["연기 없는 굴뚝의 집"],
    intro: [
      "집 안은 정돈되어 있다. 그릇은 엎어 두었고 이불은 개어 두었다. 쫓겨난 게 아니라 떠난 것이다.",
      "벽에 숯으로 쓴 글이 있다. \"먼저 가 있을게. 봄 되면 데리러 와.\" 그 아래 아이 손바닥 자국. 문 옆 못에는 쇠망치가 걸려 있다. 자루에 작은 이빨 자국이 있다.",
    ],
    options: [
      {
        label: "망치를 내린다",
        outcomes: [{ weight: 1, text: ["망치가 묵직하다. 봄은 몇 번이나 지나갔을 것이다."] }],
      },
      {
        label: "벽의 글 밑에 숯으로 한 줄 적고 망치를 내린다",
        outcomes: [{ weight: 1, text: ["\"망치는 쓸 사람이 가져간다.\" 그렇게 적었다. 누가 돌아와 읽을지는 모른다."] }],
      },
    ],
  },
];
