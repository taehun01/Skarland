// 하얀 고원 이벤트 (region: "plateau"). 지역 설정은 docs/world/regions.md.
// 길 이벤트 + 사슬 "얼음 속의 옛 순찰대"의 마을 장면·울음 빙벽 장면 (docs/world/story-chains.md, data/places.ts)
// + 숨은 장소 둘(얼어붙은 호수의 오두막, 빙하 틈의 거인 두개골)의 샛길과 방 장면 (03 G5).
// 사슬 표식: patrol:letter(편지를 찾음) → patrol:hogni + promised/sold/greedy → patrol:done → patrol:returned / patrol:kept.
// 숫자는 모두 [임시값]. 형식은 ./types.ts.

import type { EventDef } from "./types";

export const PLATEAU_EVENTS: readonly EventDef[] = [
  {
    id: "frozen",
    place: "field",
    region: "plateau",
    hints: ["눈 속에 손 하나가 삐져나와 있다", "까마귀가 눈밭을 쪼고 있다"],
    intro: ["눈 더미 밖으로 장갑 낀 손이 나와 있다. 파 보니 얼어 죽은 여행자다. 짐을 멘 그대로다."],
    extra: [
      {
        without: ["patrol:letter"],
        text: [
          "얼어붙은 품 안에 기름종이로 싼 편지가 있다. 종이가 누렇다. 이 사람보다 훨씬 오래된 편지다.",
          "\"울음 빙벽 아래 얼음굴에 갇혔다. 열둘 모두 아직 숨이 붙어 있다. 봉화를 보면 와 달라. — 순찰대장 토르스테인\" 겉봉에는 \"바람막이 초소 봉화지기에게\"라고 적혀 있다.",
          "이 사람은 이걸 초소로 가져가던 길이었던 모양이다. 편지를 품에 넣었다.",
        ],
      },
    ],
    // 무엇을 고르든 편지를 찾은 것은 남는다 (사슬의 시작)
    marks: ["patrol:letter"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다
    boost: { weight: 4, until: "patrol:letter" },
    irsa: {
      pick: 1,
      say: "이르사가 얼어붙은 손을 장갑째 쥐어 본다. \"묻어 줘. 누군가는 이 사람을 기다릴 거야.\"",
      near: "\"묻어 주자. 누군가는 이 사람을 기다릴 거야. 우리 같은 누군가가.\"",
    },
    options: [
      {
        label: "짐을 뒤진다",
        outcomes: [
          { weight: 5, text: ["얼어붙은 주머니를 칼로 쪼개 열었다. 동전이 들어 있다."], effect: { gold: [8, 14] } },
          { weight: 2, text: ["짐 속에 마개도 따지 않은 약병이 있다."], effect: { gainItem: "potion" } },
          {
            weight: 3,
            text: ["시체의 입에서 하얀 김이 새어 나온다. 그건 숨이 아니다.", "냉기가 사람 모양으로 일어선다."],
            effect: { battle: true, enemy: "wisp" },
          },
        ],
      },
      {
        label: "눈을 덮어 묻어 준다",
        outcomes: [
          { weight: 6, text: ["손가락이 얼어 감각이 없다. 그래도 다 덮었다."], effect: { hp: -3 } },
          { weight: 4, text: ["눈을 덮다가 그의 허리춤에서 동전 주머니를 발견했다. 받아 두기로 했다."], effect: { gold: [5, 9] } },
          { weight: 2, text: ["다 덮고 일어서니 손끝이 하얗다. 그의 짐에서 꺼낸 약 한 병으로 손을 녹였다. 남은 병은 챙겼다."], effect: { gainItem: "potion", hp: -1 } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["까마귀들이 다시 내려앉는다."] }],
      },
    ],
  },
  {
    id: "hot_spring",
    place: "field",
    region: "plateau",
    hints: ["얼음 사이로 김이 오른다", "눈이 녹은 둥근 자리"],
    intro: ["얼음 바위 사이에 둥근 웅덩이가 있다. 물에서 김이 오르고, 둘레만 눈이 녹아 이끼가 파랗다."],
    irsa: {
      pick: 1,
      say: "이르사가 웅덩이 둘레의 발자국을 가리킨다. 사람 발보다 세 배는 크다. \"물만 떠 가.\"",
      near: "\"저 발자국 봐. 몸 담그는 건 다음에 하자. 우리, 물만 뜨고 가.\"",
    },
    options: [
      {
        label: "몸을 담근다",
        outcomes: [
          { weight: 7, text: ["뜨거운 물이 언 뼈마디를 하나씩 풀어 준다. 한참 그대로 있었다."], effect: { hp: 10 } },
          {
            weight: 3,
            text: ["물 건너편 김 속에서 커다란 그림자가 몸을 일으킨다.", "이 물을 아는 건 사람만이 아니다."],
            effect: { battle: true, enemy: "troll" },
          },
          { weight: 2, text: ["발끝에 무언가 걸린다. 누가 빠뜨린 동전 주머니가 바닥 이끼에 묻혀 있다."], effect: { hp: 6, gold: [4, 8] } },
        ],
      },
      {
        label: "물을 떠 간다",
        outcomes: [{ weight: 1, text: ["빈 병에 물을 받았다. 식어도 약 기운은 남을 것이다."], effect: { gainItem: "potion" } }],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["김이 바람에 꺾여 흩어진다."] }],
      },
    ],
  },
  {
    id: "patrol",
    place: "field",
    region: "plateau",
    hints: ["바람 속에서 뿔피리가 울린다", "눈에 꽂힌 창 하나"],
    intro: [
      "눈보라 속에서 털가죽을 뒤집어쓴 순찰병 하나가 비틀거리며 나타난다.",
      "\"초소가… 어느 쪽이오? 동료들을 잃었소.\"",
    ],
    irsa: {
      pick: 0,
      say: "\"혼자 두면 이 눈보라에 못 버텨.\" 이르사가 순찰병 쪽으로 턱짓을 한다. \"초소까지 같이 가.\"",
      near: "\"데려다주자. 우리 셋이면 늑대도 덜 붙어.\"",
    },
    options: [
      {
        label: "초소까지 같이 걷는다",
        deed: "kind",
        outcomes: [
          {
            weight: 6,
            text: ["한참을 같이 걸었다. 돌벽이 보이자 순찰병이 품삯을 나눠 준다.", "\"이 고원에선 혼자 다니지 마시오.\""],
            effect: { gold: [8, 12] },
          },
          {
            weight: 4,
            text: ["둘의 발자국을 따라온 것이 있었다. 눈보라 속에서 이빨이 번쩍인다."],
            effect: { battle: true, enemy: "snow_wolf" },
          },
          {
            weight: 2,
            text: ["초소 돌벽 앞에서 순찰병이 제 털장갑을 벗어 준다. \"이걸 끼시오. 나는 이제 불 앞에 앉으니까.\"", "손이 따뜻하다. 몸까지 풀린다."],
            effect: { hp: 6 },
          },
        ],
      },
      {
        label: "방향만 가리켜 준다",
        outcomes: [{ weight: 1, text: ["순찰병은 고개를 끄덕이고 눈보라 속으로 사라진다."] }],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["뿔피리 소리가 한 번 더 울리고 끊긴다."] }],
      },
    ],
  },
  {
    id: "sled",
    place: "field",
    region: "plateau",
    hints: ["눈보라 속에서 개가 짖는다", "뒤집힌 썰매 날이 눈 위로 솟아 있다"],
    intro: [
      "썰매 하나가 눈 둔덕에 처박혀 뒤집혀 있다. 썰매 개 셋이 줄에 엉켜 낑낑댄다.",
      "썰매 밑에서 열두어 살쯤 된 아이가 기어 나온다. 입술이 파랗다. \"아버지가 초소에서 기다려요. 썰매만 세워 주시면 돼요.\"",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 아이에게 제 목도리를 감아 준다. \"썰매를 세워 줘. 이 애 혼자선 못 해.\"",
      near: "이르사가 벌써 개 줄을 풀고 있다. \"우리가 세워 주면 해 지기 전에 닿을 거야.\"",
    },
    options: [
      {
        label: "썰매를 일으켜 세워 준다",
        deed: "kind",
        outcomes: [
          { weight: 5, text: ["썰매를 바로 세우고 개 줄을 풀었다. 아이가 말린 고기 한 줄을 내민다. 짜고 질기지만 속이 데워진다."], effect: { hp: 6 } },
          {
            weight: 3,
            text: ["썰매가 생각보다 무거워 허리를 삐끗했다.", "아이가 꼭 쥐고 있던 동전 몇 닢을 내민다. 받지 않으려 해도 손에 쥐여 준다."],
            effect: { hp: -3, gold: [3, 5] },
          },
          { weight: 2, text: ["개 냄새를 따라온 것이 있었다. 눈보라 속에서 하얀 늑대가 이빨을 드러낸다."], effect: { battle: true, enemy: "snow_wolf" } },
        ],
      },
      {
        label: "썰매에 실린 짐을 챙긴다",
        deed: "cruel",
        outcomes: [
          { weight: 5, text: ["아이가 울며 개 줄에 매달리는 사이 짐 자루를 풀었다. 초소에 팔 털가죽 값이 들어 있다."], effect: { gold: [10, 14] } },
          { weight: 3, text: ["짐 속에 약병 하나가 있다. 아버지에게 가져가던 것인 모양이다."], effect: { gainItem: "potion" } },
          { weight: 2, text: ["짐을 뒤지는 사이 썰매 개 하나가 줄을 끊고 달려들어 팔을 물었다."], effect: { hp: -5 } },
        ],
      },
      {
        label: "지나간다",
        outcomes: [{ weight: 1, text: ["개 짖는 소리가 눈보라에 묻힌다."] }],
      },
    ],
  },

  // ── 사슬: 봉화지기 회그니 (마을 장면, 버튼 글은 hints[0]) ──
  {
    id: "hogni",
    place: "town",
    region: "plateau",
    needs: ["patrol:letter"],
    without: ["patrol:hogni"],
    hints: ["봉화지기 회그니를 찾아간다"],
    intro: [
      "초소 봉화대 밑, 늙은이 하나가 장작을 쌓으며 혼잣말로 이름을 부른다. 하나, 둘, 열둘까지 세고 다시 처음부터.",
      "편지를 보이자 회그니의 손이 멈춘다. 오래 읽는다. \"…토르스테인 글씨야. 사십 년 전 겨울, 내가 이 봉화를 지피고 그 사람들을 떠나보냈지. 아무도 안 돌아왔어.\"",
      "\"울음 빙벽. 북쪽 빙하 끝, 바람이 불면 벽이 우는 데야. 그 밑에 얼음굴이 있다고 들었어. 들어가 본 사람은 없고.\"",
    ],
    options: [
      {
        label: "순찰대 봉급을 식구들에게 돌려주겠다고 약속한다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "회그니가 편지를 접어 당신 손에 다시 쥐여 준다. \"그 사람들 봉급은 대장이 품에 지니고 갔어. 겨울 끝에 나눠 주려고.\"",
              "\"봉화 둘째 돌무더기에서 똑바로 북쪽이야. 바람 소리가 사람 소리처럼 들리면 다 온 거다. 약속이야.\"",
            ],
            effect: { mark: ["patrol:hogni", "patrol:promised"] },
          },
        ],
      },
      {
        label: "편지를 회그니에게 판다",
        outcomes: [
          {
            weight: 1,
            text: [
              "회그니가 말없이 주머니를 턴다. 동전이 몇 닢 안 된다. 그는 편지를 품에 넣고 한 번 쓰다듬는다.",
              "\"얼음 다리를 건너면 반나절 빨라. 빙하 끝 울음 빙벽까지. …다리가 버틸지는 모르지만.\"",
            ],
            effect: { gold: 12, mark: ["patrol:hogni", "patrol:sold"] },
          },
        ],
      },
      {
        label: "순찰대 봉급이 아직 거기 있냐고 묻는다",
        outcomes: [
          {
            weight: 1,
            text: [
              "회그니의 눈이 가늘어진다. \"…봉급.\" 그가 장작 하나를 불 속에 던진다.",
              "\"북쪽 빙하 끝, 울음 빙벽이다. 가 봐. 죽은 사람 돈을 세러 가는 거라면, 거기서 그 사람들이 너를 셀 거다.\"",
            ],
            effect: { mark: ["patrol:hogni", "patrol:greedy"] },
          },
        ],
      },
      {
        label: "그냥 돌아선다",
        outcomes: [{ weight: 1, text: ["등 뒤에서 회그니가 다시 이름을 센다. 하나, 둘…."] }],
      },
    ],
  },

  // ── 사슬: 울음 빙벽 얼음굴 (고정 장소 data/places.ts 의 weeping_wall) ──
  {
    id: "ww_gate_greedy",
    place: "scene",
    region: "plateau",
    needs: ["patrol:greedy"],
    hints: ["금이 간 얼음굴 입구"],
    intro: ["얼음굴 입구에 발을 들이자 벽 전체가 낮게 운다. 천장의 고드름이 하나둘 떨어진다.", "울음소리가 사람 말처럼 들린다. 돌아가라, 돌아가라."],
    options: [
      {
        label: "울음을 무시하고 들어간다",
        outcomes: [{ weight: 1, text: ["벽 속에서 냉기가 사람 모양으로 비어져 나온다. 굴이 당신을 받아들이지 않는다."], effect: { battle: true, enemy: "wisp" } }],
      },
      {
        label: "고드름 사이로 몸을 낮춰 뛴다",
        outcomes: [
          { weight: 1, text: ["고드름 하나가 어깨를 스쳤다. 그래도 빠져나왔다."], effect: { hp: -4 } },
          { weight: 1, text: ["뛰는 발밑이 미끄러진다. 넘어진 자리로 냉기가 모여든다."], effect: { battle: true, enemy: "wisp" } },
        ],
      },
    ],
  },
  {
    id: "ww_gate_sold",
    place: "scene",
    region: "plateau",
    needs: ["patrol:sold"],
    hints: ["틈 위에 걸린 얼음 다리"],
    intro: ["빙하 틈 위로 얼음이 다리처럼 걸려 있다. 회그니가 말한 지름길이다.", "건너편에 얼음굴 입구가 보인다. 다리 한가운데가 푸르게 얇다."],
    options: [
      {
        label: "천천히 건넌다",
        outcomes: [
          { weight: 2, text: ["한 발 한 발 건넜다. 등 뒤에서 다리 한 귀퉁이가 떨어져 나간다."] },
          { weight: 1, text: ["가운데서 얼음이 갈라진다. 건너편 턱에 겨우 매달려 기어올랐다."], effect: { hp: -5 } },
        ],
      },
      {
        label: "단숨에 뛰어 건넌다",
        outcomes: [{ weight: 1, text: ["다리가 발밑에서 무너지는 소리를 들으며 건너편에 떨어졌다. 무릎이 깨졌다."], effect: { hp: -3 } }],
      },
    ],
  },
  {
    id: "ww_gate_promised",
    place: "scene",
    region: "plateau",
    hints: ["사람 소리로 우는 바람"],
    intro: ["봉화 둘째 돌무더기에서 똑바로 북쪽. 바람 소리가 정말 사람 소리처럼 들린다.", "얼음굴 입구 옆 얼음에 순찰대 뿔피리 하나가 박혀 있다. 누군가 길을 표시해 둔 것이다."],
    options: [
      {
        label: "뿔피리를 한 번 불고 들어간다",
        outcomes: [{ weight: 1, text: ["뿔피리 소리가 얼음굴 깊이 울린다. 대답은 없다. 그래도 굴 안의 울음이 조금 잦아든다."] }],
      },
      {
        label: "조용히 들어간다",
        outcomes: [{ weight: 1, text: ["발소리를 죽이고 얼음굴로 들어선다."] }],
      },
    ],
  },
  // 둘째 방: 얼음 속에 선 순찰대
  {
    id: "ww_hall",
    place: "scene",
    region: "plateau",
    hints: ["얼음 기둥이 늘어선 굴 안쪽"],
    intro: [
      "굴 안쪽에 얼음 기둥이 늘어서 있다. 기둥마다 사람이 하나씩 들어 있다. 창을 세우고, 서로 등을 기댄 채.",
      "얼굴이 그대로다. 사십 년이 지나도 늙지 않았다. 기둥 밑동에 칼끝으로 새긴 이름이 하나씩 있다.",
    ],
    options: [
      {
        label: "이름을 하나씩 읽어 본다",
        outcomes: [{ weight: 1, text: ["열한 개의 이름을 소리 내 읽었다. 회그니가 봉화 앞에서 세던 이름들이다.", "열두 번째 기둥은 비어 있다. 안쪽으로 발자국이 이어진다."], effect: { mark: ["patrol:names"] } }],
      },
      {
        label: "얼음을 깨 순찰병의 짐을 뒤진다",
        outcomes: [
          { weight: 1, text: ["얼음 조각을 쪼아 짐 자루 하나를 끌어냈다. 언 빵과 동전 몇 닢."], effect: { gold: [5, 9] } },
          { weight: 1, text: ["기둥에 금이 가자 그 안의 냉기가 사람 모양으로 빠져나온다."], effect: { battle: true, enemy: "wisp" } },
        ],
      },
      {
        label: "조용히 지나간다",
        outcomes: [{ weight: 1, text: ["기둥 사이를 지나는 동안 누가 보는 것 같다. 돌아보지 않았다."] }],
      },
    ],
  },
  // 끝 장면: 대장 품의 봉급 주머니. 약속했으면 챙기는 것은 약속을 어기는 것이다
  {
    id: "ww_end",
    place: "scene",
    region: "plateau",
    hints: ["쓰러진 순찰대장"],
    intro: [
      "토르스테인의 품에서 가죽 주머니 하나가 나온다. 봉급이다. 묶은 끈에 장부 한 장이 매여 있다. 이름 열둘, 이름마다 고향 마을.",
      "굴 안의 울음이 멎었다. 얼음 기둥들이 처음으로 조용하다.",
    ],
    extra: [{ needs: ["patrol:promised"], text: ["회그니와 한 약속이 떠오른다. 식구들에게 돌려주겠다고 했다."] }],
    irsa: {
      pick: 0,
      say: "이르사가 장부의 이름을 손가락으로 짚어 내려간다. \"고향이 다 적혀 있어. 돌려줄 수 있어.\"",
      near: "\"이름도 고향도 다 적혀 있어. 우리가 회그니한테 가져가자.\"",
    },
    options: [
      {
        label: "봉급 주머니를 회그니에게 가져간다",
        deed: "kind",
        outcomes: [
          {
            weight: 1,
            text: [
              "주머니와 장부를 품에 넣었다. 얼음굴을 나서자 바람이 더는 울지 않는다.",
              "바람막이 초소에서 회그니가 주머니를 받아 든다. 한참 장부만 본다. \"…열둘. 다 있군.\" 그날 밤 봉화가 오래 탄다.",
            ],
            effect: { mark: ["patrol:returned"] },
          },
        ],
      },
      {
        label: "봉급 주머니를 챙긴다",
        when: { without: ["patrol:promised"] },
        outcomes: [
          {
            weight: 1,
            text: ["주머니를 허리에 찼다. 옛 동전이지만 은은 은이다.", "장부는 토르스테인의 가슴 위에 다시 올려 두었다."],
            effect: { gold: 25, mark: ["patrol:kept"] },
          },
        ],
      },
      {
        label: "약속은 했지만, 봉급 주머니를 챙긴다",
        when: { needs: ["patrol:promised"] },
        deed: "cruel",
        outcomes: [
          {
            weight: 1,
            text: ["주머니를 허리에 찼다. 옛 동전이지만 은은 은이다.", "얼음굴을 나서는 동안 바람이 다시 울기 시작한다."],
            effect: { gold: 25, mark: ["patrol:kept"] },
          },
        ],
      },
    ],
  },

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
      say: "\"얼음이 두꺼워 보여도 모르는 일이야.\" 이르사가 호수를 본다. \"자리만 봐 둬.\"",
      near: "\"예쁘다.\" 이르사가 그렇게 말하고 스스로 놀란 얼굴을 한다. \"…자리 봐 두고, 우리 다음에 와.\"",
    },
    options: [
      {
        label: "낚싯줄을 따라 오두막으로 가 본다",
        outcomes: [{ weight: 1, text: ["얼음을 디딜 때마다 발밑에서 낮은 소리가 난다. 오두막까지 걸었다."], effect: { enter: "ice_lake" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["호수를 둘러싼 바위 모양을 눈에 담아 둔다. 바람막이 초소에서 다시 오면 된다."] }],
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
      say: "이르사가 틈 아래를 내려다보다 물러선다. \"저 빛, 싫어. 오늘은 그냥 가.\"",
      near: "\"저 빛은 싫어. 그래도 네가 갈 거면, 다음에 우리 둘이 준비하고 오자.\"",
    },
    options: [
      {
        label: "틈 아래로 내려가 본다",
        outcomes: [{ weight: 1, text: ["얼음 턱을 하나씩 짚고 틈 아래로 내려간다."], effect: { enter: "skull_rift" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["틈 위에 돌을 세 개 쌓아 표시해 두었다. 바람막이 초소에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 얼어붙은 호수의 오두막 (data/places.ts ice_lake) ──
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

  // ── 숨은 장소: 빙하 틈의 거인 두개골 (data/places.ts skull_rift). 흠집 난 거인 뼈 장면 (G9 자리) ──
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
