// 서리항 이벤트 (region: "harbor"). 지역 설정은 docs/world/regions.md.
// 길 이벤트 + 첫 사슬 "귀한 집 살림 궤짝"의 마을 장면·소금 창고 장면 (docs/world/story-chains.md, data/places.ts).
// 사슬 표식: chest:seen(궤짝을 봄) → chest:torval + threat/paid/lied(장물아비에게 길을 들음) → chest:done(창고를 텀)
//   → chest:book_returned / chest:book_kept, irsa:joined.
// 숨은 장소 둘(가라앉은 등대, 갈매기 바위 해식굴)의 샛길과 방 장면 (03 G5)은 끝에 있다.
// 숫자는 모두 [임시값]. 형식은 ./types.ts.

import type { EventDef } from "./types";

export const HARBOR_EVENTS: readonly EventDef[] = [
  {
    id: "net",
    place: "field",
    region: "harbor",
    hints: ["부두 끝에서 누가 그물을 끌어올린다", "젖은 밧줄이 바위에 쓸리는 소리"],
    intro: [
      "부두 끝에서 늙은 어부 둘이 그물을 끌어올리고 있다.",
      "그물이 무겁다. 한 사람이 당신을 보고 턱짓을 한다. 손 좀 보태라는 뜻이다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 어부들의 손을 본다. 마디마다 굳은살이 터져 있다. \"늙은 손이야. 거들어 주는 게 좋겠어.\"",
      near: "이르사가 먼저 소매를 걷는다. \"우리 둘이면 금방이야. 당기자.\"",
    },
    options: [
      {
        label: "그물을 같이 당긴다",
        deed: "kind",
        outcomes: [
          {
            weight: 6,
            text: ["은빛 대구가 부두 널판 위로 쏟아져 퍼덕인다.", "어부가 말없이 동전 몇 닢을 쥐여 준다. 그걸로 끝이다."],
            effect: { gold: [5, 9] },
          },
          {
            weight: 4,
            text: ["그물이 확 당겨지며 발이 미끄러졌다.", "얼음 같은 바닷물에 빠졌다가 겨우 기어 올라왔다. 어부들은 웃지도 않는다."],
            effect: { hp: -4 },
          },
        ],
      },
      {
        label: "생선 한 마리를 슬쩍한다",
        deed: "cruel",
        outcomes: [
          { weight: 6, text: ["아무도 못 봤다. 바위 뒤에서 구워 먹으니 속이 든든하다."], effect: { hp: 6 } },
          {
            weight: 4,
            text: ["\"거기.\" 등 뒤에서 낮은 목소리가 난다.", "부두를 지키던 깡패가 손가락 마디를 꺾고 있다."],
            effect: { battle: true, enemy: "thug" },
          },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["어부들은 당신이 지나가도 고개를 들지 않는다."] }],
      },
    ],
  },
  {
    id: "smugglers",
    place: "field",
    region: "harbor",
    hints: ["뒤집힌 배 아래 불빛", "누가 낮게 휘파람을 분다"],
    intro: [
      "뒤집힌 배 밑에 사내 셋이 웅크리고 궤짝을 나누고 있다. 은그릇, 수놓은 천, 어느 귀한 집 살림을 통째로 실어 낸 것 같다.",
      "하나가 당신을 보고 칼자루에 손을 얹는다. \"일거리를 찾나, 무덤을 찾나?\"",
    ],
    // 무엇을 고르든 궤짝을 본 것은 남는다 (사슬의 시작)
    marks: ["chest:seen"],
    // [임시값] 이르사 사슬 시작: 처음 서리항 길에 나섰을 때 거의 반드시 마주치도록 높은 우선 확률을 둔다
    boost: { weight: 12, until: "chest:seen", priority: 0.7 },
    irsa: {
      pick: 1,
      say: "이르사의 손이 핀으로 간다. 수놓은 천에서 눈을 떼지 못한다. \"…저것도 누군가의 집이었어. 나르지는 마. 경비 얘기면 물러설 거야.\"",
      near: "이르사가 핀 끝을 엄지로 문지른다. \"누군가의 집이었던 거야. 우리가 나르는 건 싫어. 경비 얘기를 꺼내 봐.\"",
    },
    options: [
      {
        label: "궤짝 나르는 일을 거든다",
        outcomes: [
          {
            weight: 7,
            text: ["궤짝은 무겁고, 사내들은 말이 없다. 동굴 입구까지 날라 주자 품삯을 던져 준다."],
            effect: { gold: [12, 18] },
          },
          {
            weight: 3,
            text: ["동굴 앞에서 다른 패거리가 기다리고 있었다.", "사내들은 궤짝을 버리고 달아났다. 남은 건 당신뿐이다."],
            effect: { battle: true, enemy: "smuggler" },
          },
        ],
      },
      {
        label: "부두 경비에게 알리겠다고 한다",
        outcomes: [
          {
            weight: 5,
            text: ["사내들이 눈빛을 주고받는다. 하나가 주머니를 던진다.", "\"우린 서로 못 본 거다.\""],
            effect: { gold: [8, 12] },
          },
          {
            weight: 5,
            text: ["\"그럼 입을 닫게 해 주지.\" 가장 젊은 놈이 칼을 뽑는다."],
            effect: { battle: true, enemy: "smuggler" },
          },
        ],
      },
      {
        label: "못 본 척 지나간다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 칼집에 칼이 다시 들어가는 소리가 난다."] }],
      },
    ],
  },
  {
    id: "sailor",
    place: "field",
    region: "harbor",
    hints: ["누군가 노래를 고래고래 부른다", "빈 술병이 길에 굴러다닌다"],
    intro: [
      "길가 바위에 덩치 큰 선원이 걸터앉아 벌꿀술을 병째 들이켜고 있다.",
      "\"팔씨름 한 판! 이기면 이 병을 주지. 지면 네 돈을 내고.\"",
    ],
    irsa: {
      pick: 2,
      say: "이르사가 고개를 젓는다. \"취한 사람 돈이야. 이겨도 개운하지 않아.\"",
      near: "\"취한 사람 돈은 받지 말자. 우리 갈 길 가.\"",
    },
    options: [
      {
        label: "팔씨름을 한다",
        require: { gold: 5 },
        outcomes: [
          {
            weight: 45,
            text: ["선원의 팔이 바위에 쾅 떨어진다. 그는 껄껄 웃으며 돈과 술병을 내민다.", "술은 독하고 따뜻하다."],
            effect: { gold: 5, hp: 3 },
          },
          {
            weight: 55,
            text: ["손목이 꺾이는 줄 알았다. 선원은 동전을 낚아채고 다시 노래를 부른다."],
            effect: { gold: -5, hp: -2 },
          },
        ],
      },
      {
        label: "술 한 모금만 얻어 마신다",
        outcomes: [
          { weight: 6, text: ["선원이 병을 내민다. 목이 타들어 가더니 몸이 데워진다."], effect: { hp: 4 } },
          { weight: 4, text: ["한 모금이 세 모금이 됐다. 정신을 차려 보니 주머니가 가볍다."], effect: { gold: [-6, -3] } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["노랫소리가 바닷바람에 찢겨 흩어진다."] }],
      },
    ],
  },

  // ── 사슬: 부두의 장물아비 (마을 장면, 버튼 글은 hints[0]) ──
  {
    id: "torval",
    place: "town",
    region: "harbor",
    needs: ["chest:seen"],
    without: ["chest:torval"],
    hints: ["부두의 장물아비 토르발을 찾아간다"],
    intro: [
      "생선 창고 그늘에서 늙은이 하나가 저울에 은그릇을 달고 있다. 생선 다는 저울이다. 접시에 비늘이 아직 붙어 있다.",
      "뒤집힌 배 밑에서 본 궤짝 얘기를 꺼낸다. 은그릇, 수놓은 천, 어느 귀한 집 살림.",
      "\"귀한 집 궤짝? 무게가 꽤 나가는 얘기로군.\" 토르발이 추를 하나 옮긴다. \"말에도 무게가 있지. 공짜로 가벼워지는 말은 없어.\"",
    ],
    options: [
      {
        label: "멱살을 잡고 저울째 흔든다",
        outcomes: [
          {
            weight: 1,
            text: [
              "저울이 엎어지고 은그릇이 굴러간다. 토르발이 컥컥거리다 손을 든다.",
              "\"해안 길 끝, 버려진 소금 창고다. 크누트가 거기 있어. …늙은이 목숨값치곤 가볍군.\"",
              "놓아주자 그가 휘파람을 길게 분다. 부두 쪽에서 누군가 뛰어가는 발소리가 난다.",
            ],
            effect: { mark: ["chest:torval", "chest:threat"] },
          },
        ],
      },
      {
        label: "저울 접시에 골드를 얹는다",
        require: { gold: 25 },
        outcomes: [
          {
            weight: 1,
            text: [
              "토르발이 동전을 하나씩 접시에 올린다. 바늘이 멈추자 고개를 끄덕인다. \"딱 맞군.\"",
              "\"해안 길 끝, 버려진 소금 창고. 크누트 패거리가 거기서 살림을 쪼갠다. 뒷벽 셋째 판자가 썩었지. 그건 덤이야.\"",
            ],
            effect: { gold: -25, mark: ["chest:torval", "chest:paid"] },
          },
        ],
      },
      {
        label: "영주 쪽에서 궤짝을 찾으러 왔다고 둘러댄다",
        outcomes: [
          {
            weight: 1,
            text: [
              "\"영주 사람이라….\" 토르발이 추를 내려놓고 당신 신발을 오래 본다.",
              "\"그런 무게는 내가 못 달지. 해안 길 끝 버려진 소금 창고로 가 봐. 문지기한테 내 이름을 대면 열어 줄 거야.\" 웃음이 이상하게 가볍다.",
            ],
            effect: { mark: ["chest:torval", "chest:lied"] },
          },
        ],
      },
      {
        label: "그냥 돌아선다",
        outcomes: [{ weight: 1, text: ["\"무게를 달 줄 알게 되면 다시 와.\" 토르발은 저울에서 눈을 떼지 않는다."] }],
      },
    ],
  },

  // ── 사슬: 버려진 소금 창고 (고정 장소 data/places.ts 의 salt_store) ──
  // 첫 방: 장물아비에게 어떻게 길을 들었는지에 따라 다르다
  {
    id: "salt_gate_threat",
    place: "scene",
    region: "harbor",
    needs: ["chest:threat"],
    hints: ["횃불이 밝은 창고 문"],
    intro: [
      "창고 문 앞에 횃불이 셋이나 꽂혀 있다. 칼 든 사내 둘이 문을 등지고 이쪽을 노려본다.",
      "\"저울 영감이 너 온다더라.\" 하나가 칼을 고쳐 쥔다.",
    ],
    options: [
      {
        label: "칼을 뽑고 들어간다",
        outcomes: [{ weight: 1, text: ["말은 필요 없다. 둘 중 젊은 놈이 먼저 달려든다."], effect: { battle: true, enemy: "smuggler" } }],
      },
      {
        label: "소금 자루를 걷어차 쓰러뜨리고 옆문으로 뛴다",
        outcomes: [
          {
            weight: 5,
            text: ["자루가 터지며 소금이 눈보라처럼 흩날린다. 사내들이 눈을 비비는 사이 옆문으로 미끄러져 들어갔다.", "문틀에 어깨를 세게 찧었다."],
            effect: { hp: -4 },
          },
          {
            weight: 5,
            text: ["자루가 생각보다 무겁다. 꿈쩍도 하지 않는다.", "\"뭐 하냐, 그게.\" 사내가 칼을 들고 다가온다."],
            effect: { battle: true, enemy: "smuggler" },
          },
        ],
      },
    ],
  },
  {
    id: "salt_gate_paid",
    place: "scene",
    region: "harbor",
    needs: ["chest:paid"],
    hints: ["창고 뒷벽의 썩은 판자"],
    intro: [
      "앞문에서 웃음소리와 주사위 구르는 소리가 난다. 창고를 돌아 뒷벽으로 간다.",
      "셋째 판자에 손을 대자 축축하게 부서진다. 토르발의 말이 맞았다.",
    ],
    options: [
      {
        label: "판자 틈으로 기어 들어간다",
        outcomes: [
          {
            weight: 1,
            text: ["소금 자루 사이로 조용히 들어섰다. 자루 위에 누가 흘린 동전 몇 닢이 있다.", "앞문의 사내들은 아직 주사위만 굴린다."],
            effect: { gold: [4, 8] },
          },
        ],
      },
    ],
  },
  {
    id: "salt_gate_lied",
    place: "scene",
    region: "harbor",
    needs: ["chest:lied"],
    hints: ["문지기 하나가 지키는 창고 문"],
    intro: [
      "창고 문 앞에 문지기 하나가 서 있다. 당신을 보자 위아래로 훑는다.",
      "\"저울 영감이 보낸 손님?\" 대답을 기다리지도 않고 문을 연다. 너무 쉽다.",
    ],
    options: [
      {
        label: "고개를 끄덕이고 들어간다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 문이 닫힌다. 빗장 거는 소리가 난다."] }],
      },
      {
        label: "문지기부터 쓰러뜨린다",
        outcomes: [{ weight: 1, text: ["문지기가 그럴 줄 알았다는 얼굴로 칼을 뽑는다."], effect: { battle: true, enemy: "smuggler" } }],
      },
    ],
  },
  // 둘째 방: 이르사를 다시 만난다. 오프닝에서 어떻게 빠져나왔는지 기억한다
  {
    id: "salt_irsa",
    place: "scene",
    region: "harbor",
    hints: ["궤짝이 쌓인 안쪽 방"],
    intro: [
      "안쪽 방에 궤짝이 천장까지 쌓여 있다. 수놓은 천, 은촛대, 칠이 벗겨진 의자 다리. 어느 귀한 집 살림을 통째로 뜯어 온 것이다.",
      "열린 궤짝 하나 앞에 누가 웅크리고 있다. 헝클어진 은빛 땋은 머리 끝에 꽂힌 은 머리핀. 이르사다.",
      "발소리에 그녀가 머리핀을 뽑아 쥐고 홱 돌아본다.",
    ],
    extra: [
      { needs: ["opening:dragged"], text: ["그녀가 당신을 알아보고, 당신 손목을 한 번 본다. 가라앉는 배에서 그녀를 끌어 올리던 손목이다."] },
      { needs: ["opening:went_first"], text: ["그녀가 당신을 알아본다. 사슬 끝에 끌려 나오던 그날처럼, 한참 말이 없다."] },
      {
        text: [
          "그녀가 핀을 천천히 내리고 다시 머리에 꽂는다. \"…부두에서 들었어. 어느 집 살림이 통째로 여기 들어온다고.\" 궤짝 뚜껑의 긁힌 문장을 손끝으로 쓴다. \"내 집 거야.\" 그 뒤로는 말을 잇지 않는다.",
          "그녀가 궤짝에서 낡은 책 한 권을 꺼낸다. 표지가 닳아 글자가 반쯤 지워졌다.",
          "\"…집 서재에 있던 거야.\" 그녀가 책장을 넘겨 여백을 보여 준다. 아이 글씨가 삐뚤게 적혀 있다. \"이건 내가 쓴 거.\"",
          "안쪽 방 너머에서 도끼 끄는 소리가 난다.",
        ],
      },
    ],
    options: [
      {
        label: "\"같이 가자.\"",
        outcomes: [
          {
            weight: 1,
            text: [
              "이르사가 책을 품에 넣고 일어선다. 오는 길에 긁힌 당신 팔을 보더니 제 소매를 찢어 던져 준다. \"묶어. 피 냄새 나면 들켜.\"",
              "찢는 손이 빠르다. 상처 묶는 일이 처음은 아닌 모양이다.",
            ],
            effect: { hp: 6, mark: ["irsa:met"] },
          },
        ],
      },
      {
        label: "\"여기 있어. 내가 간다.\"",
        outcomes: [
          {
            weight: 1,
            text: [
              "이르사가 고개를 젓는다. \"내 집 물건이야. 네가 대신 찾아 줄 이유는 없어.\" 그녀는 책을 품에 넣고 먼저 문 쪽으로 간다.",
              "말릴 틈도 없다. 당신을 기다리지도 않는다.",
            ],
            effect: { mark: ["irsa:met"] },
          },
        ],
      },
    ],
  },
  // 끝 장면: 책을 어떻게 할까. 어느 쪽이든 이르사는 합류한다. 돌려주면 호감 점수가 조금 붙는다 (core/companion.ts SCENE_POINTS)
  {
    id: "salt_end",
    place: "scene",
    region: "harbor",
    hints: ["두목이 지키던 궤짝"],
    intro: [
      "크누트의 장부에는 궤짝마다 값이 적혀 있다. 이르사가 그 줄들을 손가락으로 훑다가 멈춘다. 책 한 권, 은화 두 닢.",
      "그녀가 품에서 책을 꺼내 당신에게 내민다. \"네가 연 문이야. 네가 정해.\"",
    ],
    options: [
      {
        label: "책을 이르사에게 돌려준다",
        outcomes: [
          {
            weight: 1,
            text: [
              "이르사가 책을 받아 든다. 한참 표지만 쓰다듬다가, 핀 끝을 엄지로 한 번 문지른다.",
              "\"…다시는 못 볼 줄 알았어.\" 그녀가 책을 품 안쪽 깊이 넣는다.",
              "창고를 나서며 그녀가 말한다. \"나머지 궤짝이 어디로 갔는지 알 때까지만, 같이 가.\" 대답을 기다리지 않고, 몇 걸음 떨어져 따라온다.",
            ],
            effect: { mark: ["chest:book_returned", "irsa:joined"] },
          },
        ],
      },
      {
        label: "책은 내가 갖는다",
        outcomes: [
          {
            weight: 1,
            text: [
              "이르사가 내민 손을 잠깐 그대로 둔다. 그러다 천천히 거둔다.",
              "\"…그래. 네가 찾은 거니까.\" 목소리는 담담하다. 눈만 책을 한 번 더 본다.",
              "창고를 나서며 그녀가 말한다. \"그 책이 어디로 가는지는 봐야겠어. 그러니까 같이 가.\" 대답을 기다리지 않고, 몇 걸음 떨어져 따라온다.",
            ],
            effect: { gainItem: "irsa_book", mark: ["chest:book_kept", "irsa:joined"] },
          },
        ],
      },
    ],
  },
  // ── 숨은 장소의 샛길 (03 G5) ──
  {
    id: "path_sunken_light",
    place: "field",
    region: "harbor",
    without: ["found:sunken_light"],
    marks: ["found:sunken_light"],
    hints: ["썰물에 돌길 하나가 드러나 있다", "바다 쪽으로 기운 탑 그림자"],
    intro: ["썰물이 빠진 갯바위 사이로 돌을 깐 길이 바다 쪽으로 이어진다.", "길 끝, 반쯤 물에 잠긴 등대가 기울어 서 있다. 꼭대기 등불 자리가 검게 그을었다."],
    irsa: {
      pick: 1,
      say: "\"물 들어오기 전에 못 나오면 갇혀.\" 이르사가 물때를 가늠한다. \"자리만 봐 둬.\"",
      near: "\"물때를 잘 봐야 해. 우리 다음에 썰물 맞춰 오자.\"",
    },
    options: [
      {
        label: "돌길을 따라 등대로 가 본다",
        outcomes: [{ weight: 1, text: ["미끄러운 돌을 하나씩 딛고 등대 문 앞까지 걸었다."], effect: { enter: "sunken_light" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["기운 등대의 방향을 눈에 담아 둔다. 서리항에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_gull_cave",
    place: "field",
    region: "harbor",
    without: ["found:gull_cave"],
    marks: ["found:gull_cave"],
    hints: ["갈매기 떼가 하얀 바위 밑을 맴돈다", "바위 굴에서 나무 삐걱이는 소리"],
    intro: ["갈매기 똥으로 하얗게 된 바위 밑에 파도가 판 굴이 있다.", "굴 안쪽에서 큰 나무가 삐걱이는 소리가 난다. 파도가 칠 때마다 배 한 척이 우는 소리다."],
    irsa: {
      pick: 1,
      say: "이르사가 굴 안을 들여다본다. \"배가 처박혀 있어. 사람이 탔던 배야.\" 그녀가 물러선다. \"다음에 와.\"",
      near: "\"배가 처박혀 있어. 누가 아직 타고 있을지도 몰라.\" 이르사가 칼자루에 손을 얹은 당신 손을 본다. \"…우리 준비하고 다음에 오자.\"",
    },
    options: [
      {
        label: "굴 안으로 들어가 본다",
        outcomes: [{ weight: 1, text: ["무릎까지 차오른 바닷물을 헤치고 굴 안으로 들어간다."], effect: { enter: "gull_cave" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["하얀 바위 모양을 눈에 담아 둔다. 서리항에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 가라앉은 등대 (data/places.ts sunken_light) ──
  {
    id: "sl_stairs",
    place: "scene",
    region: "harbor",
    hints: ["물에 잠긴 나선 계단"],
    intro: ["아래층은 물에 잠겼다. 계단 벽에 기름통이 줄지어 매달려 있다. 모두 비었다.", "기름통마다 숯으로 날짜가 적혀 있다. 마지막 통의 날짜만 손이 떨렸다."],
    options: [
      {
        label: "젖은 계단을 조심해 오른다",
        outcomes: [
          { weight: 2, text: ["한 칸 한 칸 올랐다. 위로 갈수록 바닷소리가 멀어진다."] },
          { weight: 1, text: ["이끼 낀 계단에서 발이 미끄러졌다. 정강이가 돌 모서리에 찍혔다."], effect: { hp: -3 } },
        ],
      },
      {
        label: "물에 잠긴 아래층을 더듬어 본다",
        outcomes: [
          { weight: 2, text: ["찬물 속에서 동전 몇 닢을 건졌다. 배에서 등대지기에게 던져 준 삯이었을 것이다."], effect: { gold: [3, 6], hp: -2 } },
          { weight: 1, text: ["물속에서 무언가 손을 문다. 바다 까마귀 떼가 둥지를 틀고 있었다."], effect: { battle: true, enemy: "crows" } },
        ],
      },
    ],
  },
  {
    id: "sl_lamp",
    place: "scene",
    region: "harbor",
    hints: ["그을린 등불 방"],
    intro: [
      "꼭대기 등불 방. 등잔 앞 의자에 기름 먹인 외투 하나가 걸쳐져 있다. 주인은 없다.",
      "벽에 숯으로 쓴 글. \"기름이 떨어졌다. 의자를 태운다. 내일은 침대를 태운다. 불은 끄지 않는다.\" 방 안에 침대는 없다. 의자만 하나 남았다.",
    ],
    options: [
      {
        label: "외투를 집어 든다",
        outcomes: [{ weight: 1, text: ["외투가 무겁고 따뜻하다. 소매 끝이 그을렸다. 마지막까지 불 가까이 앉아 있었던 사람의 옷이다."] }],
      },
      {
        label: "남은 의자를 등잔에 넣고 불을 한 번 지핀다",
        outcomes: [{ weight: 1, text: ["오랜만에 등대 꼭대기에 불이 붙는다. 먼바다에서 배 한 척이 뱃고동을 짧게 울린다.", "외투를 집어 들고 계단을 내려간다."], effect: { hp: 4 } }],
      },
    ],
  },

  // ── 숨은 장소: 갈매기 바위 해식굴 (data/places.ts gull_cave) ──
  {
    id: "gc_wreck",
    place: "scene",
    region: "harbor",
    hints: ["굴에 처박힌 '회색 갈매기'호"],
    intro: [
      "배 위로 기어오르자 갑판이 기울어 있다. 돛대는 부러져 굴 천장에 걸렸다. 갑판에 밧줄로 묶인 짐이 그대로다.",
      "선장실 쪽에서 물 떨어지는 소리가 규칙적으로 들린다. 누가 걷는 소리 같기도 하다.",
    ],
    options: [
      {
        label: "묶인 짐을 풀어 본다",
        outcomes: [
          { weight: 2, text: ["소금에 전 향신료 자루. 아직 냄새가 난다."], effect: { gainItem: "spice" } },
          { weight: 1, text: ["짐을 푸는 사이 갑판이 크게 기울었다. 난간에 부딪혔다."], effect: { hp: -3 } },
        ],
      },
      {
        label: "곧장 선장실로 간다",
        outcomes: [{ weight: 1, text: ["기울어진 갑판을 짚으며 선장실 쪽으로 간다. 물 떨어지는 소리가 가까워진다."] }],
      },
    ],
  },
];
