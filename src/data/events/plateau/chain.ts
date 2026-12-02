// 하얀 고원 사슬(회그니·울음 빙벽) 이벤트.

import type { EventDef } from "../types";

export const PLATEAU_CHAIN_EVENTS: readonly EventDef[] = [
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
];
