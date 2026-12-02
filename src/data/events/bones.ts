// 뼈의 골짜기 이벤트 (region: "bones"). 지역 설정은 docs/world/regions.md.
// 길 이벤트 + 사슬 "과부의 반지"의 마을 장면·까마귀 언덕 장면 (docs/world/story-chains.md, data/places.ts)
// + 숨은 장소 둘(거인 갈비 굴, 이름 없는 왕의 봉분)의 샛길과 방 장면 (03 G5).
// 사슬 표식: grave:seen(과부에게 들음) → grave:odd + promised/threat/lied → grave:done → grave:ring_returned / grave:ring_sold.
// 형제단(03 G6) 장면은 ./brotherhood.ts. 여기서는 고분을 털거나 지키는 선택에 barrow 를 붙인다.
// 숫자는 모두 [임시값]. 형식은 ./types.ts.

import type { EventDef } from "./types";

export const BONES_EVENTS: readonly EventDef[] = [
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
      say: "이르사가 봉분 앞 나무패를 읽는다. \"이름이 아직 선명해. 묻힌 지 얼마 안 됐어. 쫓아내.\"",
      near: "\"이름이 아직 선명해. 우리가 파낼 무덤은 아니야. 쫓아 보내자.\"",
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
      say: "이르사가 뼈를 올려다본다. \"흠집뿐인데. …넌 뭘 그렇게 읽어?\" 그녀가 한 걸음 물러선다. \"손대지 마. 이 울림, 싫어.\"",
      near: "\"내 눈엔 흠집뿐이야. 네가 뭘 보든, 우리 오늘은 손대지 말자.\"",
    },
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
          "\"뼈울타리 관목수 오드는 이 골짜기 무덤에서 나온 건 다 안다던데…. 저한테는 말을 안 해 줘요.\"",
        ],
      },
    ],
    // 무엇을 고르든 반지 얘기를 들은 것은 남는다 (사슬의 시작)
    marks: ["grave:seen"],
    // [임시값] 사슬을 시작하기 전에는 단서가 4배로 자주 나온다
    boost: { weight: 4, until: "grave:seen" },
    irsa: {
      pick: 0,
      say: "이르사가 여자 곁에 쪼그려 앉는다. \"하룻밤이야. 지켜 줘.\"",
      near: "\"하룻밤이야. 우리가 번갈아 지키면 돼.\"",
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
    hints: ["봉분 앞에서 지팡이 짚는 소리", "제물 바구니에 까마귀가 앉아 있다"],
    intro: [
      "오래된 봉분 앞에 눈먼 노파가 앉아 제물 바구니를 무릎에 얹고 있다. 빵 한 덩이와 동전 몇 닢.",
      "\"지나가는 이여, 우리 영감한테 한마디만 하고 가요. 귀가 밝은 사람이었어.\" 노파가 지팡이로 봉분을 가리킨다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 바구니에 든 동전을 본다. 몇 닢 안 된다. \"…한 닢이라도 얹어 줘.\"",
      near: "\"한 닢이라도 얹자. 우리 쓸 건 남아.\"",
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

  // ── 숨은 장소의 샛길 (03 G5) ──
  {
    id: "path_rib_hollow",
    place: "field",
    region: "bones",
    without: ["found:rib_hollow"],
    marks: ["found:rib_hollow"],
    hints: ["휘어진 거인 뼈 사이로 굴이 보인다", "뼈 지붕 아래서 찬 바람이 분다"],
    intro: ["길에서 조금 떨어진 비탈에 거인 갈비뼈 몇 대가 지붕처럼 휘어 솟아 있다.", "뼈와 뼈 사이로 굴 입구가 검다. 찬 바람이 안쪽에서 밀려 나온다."],
    irsa: {
      pick: 1,
      say: "이르사가 뼈 지붕을 올려다본다. \"…흠집투성이네. 오늘은 자리만 봐 둬.\"",
      near: "\"흠집투성이야. 네가 오래 보는 거 알아. 우리 준비해서 다음에 오자.\"",
    },
    options: [
      {
        label: "갈비뼈 굴로 들어가 본다",
        outcomes: [{ weight: 1, text: ["뼈 기둥 사이로 몸을 숙이고 들어간다."], effect: { enter: "rib_hollow" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["갈비뼈가 몇 대인지 세어 두었다. 뼈울타리에서 다시 오면 된다."] }],
      },
    ],
  },
  {
    id: "path_nameless_king",
    place: "field",
    region: "bones",
    without: ["found:nameless_king"],
    marks: ["found:nameless_king"],
    hints: ["선 돌이 모두 안쪽으로 쓰러진 봉분", "홀로 선 큰 봉분이 보인다"],
    intro: ["골짜기 안쪽, 다른 봉분보다 갑절은 큰 봉분이 홀로 서 있다. 둘레의 선 돌이 모두 안쪽으로 쓰러졌다.", "누가 일부러 쓰러뜨린 것처럼 가지런하다."],
    irsa: {
      pick: 1,
      say: "\"이름을 지운 무덤이야. 누가 일부러 그랬어.\" 이르사가 걸음을 멈춘다. \"그런 집안 얘긴 알아. …자리만 봐 둬.\"",
      near: "\"이름을 지운 무덤이야. 그런 일이 어떻게 생기는지 나는 알아.\" 이르사가 잠깐 말을 멈춘다. \"우리 다음에 와.\"",
    },
    options: [
      {
        label: "봉분으로 가 본다",
        outcomes: [{ weight: 1, text: ["쓰러진 선 돌을 넘어 봉분 입구로 간다."], effect: { enter: "nameless_king" } }],
      },
      {
        label: "자리를 기억해 두고 간다",
        outcomes: [{ weight: 1, text: ["쓰러진 돌의 방향을 눈에 담아 둔다. 뼈울타리에서 다시 오면 된다."] }],
      },
    ],
  },

  // ── 숨은 장소: 거인 갈비 굴 (data/places.ts rib_hollow). 흠집 난 거인 뼈 장면 (G9 자리) ──
  {
    id: "rh_rib",
    place: "scene",
    region: "bones",
    hints: ["흠집 난 갈비뼈 기둥"],
    intro: [
      "굴 안쪽 갈비뼈 기둥 하나에 가는 흠집이 위에서 아래로 줄지어 나 있다. 짐승 발톱 자국은 아니다. 너무 가지런하다.",
      "오래 보고 있으면 눈이 아프다. 기둥 발치에 오래된 무덤 자리가 있다. 흙이 숨 쉬듯 들썩인다.",
    ],
    extra: [{ needs: ["main:done"], without: ["letter:blood"], text: ["이제는 안다. 흠집이 아니라 글자다. 기둥 한가운데, 아래로 흘러내리는 두 획이 또렷하다."] }],
    options: [
      {
        label: "흘러내리는 글자를 읽는다",
        when: { needs: ["main:done"], without: ["letter:blood"] },
        outcomes: [{ weight: 1, text: ["입 안에 쇠 맛이 돈다. 손목 안쪽 핏줄이 한 번 크게 뛴다. 피다."], effect: { letter: "blood" } }],
      },
      {
        label: "흠집을 들여다본다",
        when: { without: ["main:done"] },
        outcomes: [{ weight: 1, text: ["흠집은 끊어졌다 이어지고, 이어졌다 꺾인다. 뜻은 모르겠다. 눈을 감아도 한동안 흠집이 보인다."] }],
      },
      {
        label: "흠집 난 뼈 조각을 떼어 간다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["칼끝으로 기둥 귀퉁이를 쪼아 냈다. 떼어 낸 조각에는 흠집이 없다. 흠집은 기둥에만 남아 있다."], effect: { gainItem: "giant_bone" } }],
      },
      {
        label: "무덤 자리의 흙을 고른다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["흙을 손으로 고르게 덮었다. 들썩임이 잠깐 멎는다."] }],
      },
    ],
  },

  // ── 숨은 장소: 이름 없는 왕의 봉분 (data/places.ts nameless_king). 흠집 난 거인 뼈 장면 ──
  {
    id: "nk_door",
    place: "scene",
    region: "bones",
    hints: ["이름이 긁힌 돌문"],
    intro: ["돌문 위 이름 자리가 정으로 긁혀 있다. 긁은 자국이 깊고 고르다. 한 번에 한 것이 아니라 여러 날에 걸쳐 했다.", "문은 안쪽으로 조금 열려 있다."],
    options: [
      {
        label: "돌문을 밀어 연다",
        outcomes: [{ weight: 1, text: ["돌문이 바닥을 긁으며 열린다. 어깨가 결린다."], effect: { hp: -2 } }],
      },
      {
        label: "긁힌 이름 자리를 손끝으로 더듬어 본다",
        outcomes: [{ weight: 1, text: ["글자 하나 남지 않았다. 지운 사람은 이 이름이 정말 싫었던 모양이다.", "문틈으로 몸을 비집고 들어간다."] }],
      },
    ],
  },
  {
    id: "nk_bone",
    place: "scene",
    region: "bones",
    hints: ["거인 뼈를 베고 누운 관"],
    intro: [
      "무덤방 한가운데 거인 정강이뼈 하나가 가로누워 있고, 그것을 베개 삼아 관이 놓여 있다. 정강이뼈 표면에 가는 흠집이 줄지어 있다.",
      "관 둘레에 껴묻거리가 흩어져 있다. 금은 없다. 누가 금만 골라 가고 이름까지 지운 것이다.",
    ],
    extra: [{ needs: ["main:done"], text: ["정강이뼈의 흠집도 이제 글자로 보인다. 하지만 한 글자도 읽히지 않는다. 아직 엮을 수 없는 글자다."] }],
    options: [
      {
        label: "정강이뼈의 흠집을 본다",
        outcomes: [{ weight: 1, text: ["흠집은 왕의 머리맡에서 시작해 발치에서 끝난다. 뜻은 모르겠다. 누가 왕보다 먼저 이 뼈에 무언가를 적었다."] }],
      },
      {
        label: "남은 껴묻거리를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["청동 팔찌 하나와 동전 몇 닢. 금을 가져간 이가 남긴 부스러기다."], effect: { gold: [6, 10] } }],
      },
      {
        label: "흩어진 껴묻거리를 관 둘레에 다시 놓는다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["팔찌와 그릇을 관 둘레에 가지런히 놓았다. 이름은 못 돌려줘도 이건 돌려줄 수 있다."] }],
      },
    ],
  },

  // ── 다 본 거인 갈비 굴에 첫 장을 마친 뒤 다시 오면 (03 G9, data/places.ts letter) ──
  {
    id: "rh_letter",
    place: "scene",
    region: "bones",
    needs: ["main:done"],
    without: ["letter:blood"],
    hints: ["두 획이 또렷한 갈비뼈 기둥"],
    intro: ["전에 왔던 갈비 굴이다. 흠집 난 기둥은 그대로 서 있다.", "이제는 흠집이 아니다. 기둥 한가운데, 아래로 흘러내리는 두 획이 또렷하다. 글자다."],
    options: [
      {
        label: "흘러내리는 글자를 읽는다",
        outcomes: [{ weight: 1, text: ["입 안에 쇠 맛이 돈다. 손목 안쪽 핏줄이 한 번 크게 뛴다. 피다."], effect: { letter: "blood" } }],
      },
      {
        label: "오늘은 그냥 둔다",
        outcomes: [{ weight: 1, text: ["기둥에서 눈을 뗀다. 굴을 나서는 동안에도 두 획이 눈앞에 남는다."] }],
      },
    ],
  },

  // ── 메인 첫 장: 무릎뼈 고분 (03 G8, data/places.ts knee_barrow) ──
  {
    id: "kb_gate",
    place: "scene",
    region: "bones",
    hints: ["밧줄 끈 자국이 난 입구"],
    intro: [
      "입구 안쪽 통로에 썰매 한 대가 세워져 있다. 바닥에 굵은 밧줄이 감겨 있고, 썰매 판에 거인 뼈를 묶었던 쇠고리가 박혀 있다.",
      "통로 안쪽에서 망치 소리가 울린다. 썰매 옆에서 망꾼 하나가 벽에 등을 기대고 졸고 있다.",
    ],
    options: [
      {
        label: "망꾼을 깨우지 않고 안으로 숨어 든다",
        outcomes: [
          { weight: 2, text: ["망꾼의 코 고는 소리 옆을 지났다. 망치 소리가 가까워진다."], effect: { mark: ["main:quiet"] } },
          { weight: 1, text: ["썰매 판을 밟았다. 판이 삐걱하고, 망꾼이 눈을 뜬다."], effect: { battle: true, enemy: "bonejoiner" } },
        ],
      },
      {
        label: "썰매 밧줄을 토막 내 둔다",
        outcomes: [
          { weight: 1, text: ["밧줄을 여러 토막으로 잘라 썰매 밑에 밀어 넣었다. 무엇을 끌고 나오든 이 썰매로는 못 끈다.", "칼 소리에 망꾼이 뒤척이다 다시 잠든다."], effect: { mark: ["main:rope_cut"] } },
        ],
      },
      {
        label: "망꾼을 깨워 무리가 몇인지 묻는다",
        outcomes: [{ weight: 1, text: ["망꾼이 눈을 뜨자마자 칼부터 뽑는다. \"형제단 개냐!\""], effect: { battle: true, enemy: "bonejoiner" } }],
      },
    ],
  },
  {
    id: "kb_hall",
    place: "scene",
    region: "bones",
    hints: ["망치 소리가 울리는 무덤방"],
    intro: [
      "무덤방 벽감마다 관이 열려 있다. 껴묻거리는 바닥에 쏟아 둔 채 거인 뼈만 골라 갔다. 사람 뼈는 한쪽 구석에 버려져 있다.",
      "구석 기둥에 젊은 사내 하나가 묶여 있다. 목에 형제단 나무패가 걸렸고, 입에 재갈이 물렸다.",
    ],
    irsa: {
      pick: 0,
      say: "이르사가 기둥 쪽으로 먼저 간다. \"풀어 줘. 묶인 채 두는 건 안 돼.\"",
      near: "\"우리가 저 사람을 두고 가면, 저 사람은 우리를 평생 기억할 거야. 풀어 주자.\"",
    },
    options: [
      {
        label: "묶인 형제를 풀어 준다",
        deed: "kind",
        barrow: "keep",
        outcomes: [
          {
            weight: 1,
            text: [
              "재갈을 빼자 사내가 숨을 몰아쉰다. 견습 형제 롤로라고 한다.",
              "\"밧줄손 토랄프다. 놈이 반쯤 맞춘 거인 팔뼈를 끌고 다녀. 그걸 휘두르면 기둥이 부러진다.\" 롤로가 비틀거리며 입구 쪽으로 간다. \"형제들을 데려오겠다.\"",
            ],
            effect: { mark: ["main:rollo"] },
          },
        ],
      },
      {
        label: "버려진 사람 뼈를 관에 도로 눕힌다",
        barrow: "keep",
        outcomes: [
          {
            weight: 1,
            text: ["사람 뼈를 하나씩 주워 관에 눕혔다. 누구 것이 누구 것인지 몰라 대강 나눴다.", "기둥의 사내가 재갈 너머로 무어라 웅얼거린다."],
          },
        ],
      },
      {
        label: "쏟아진 껴묻거리를 챙긴다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["금팔찌 하나와 은고리 몇 개. 뼈잇는 자들은 정말로 이런 데 관심이 없다.", "기둥의 사내가 당신을 노려본다."], effect: { gold: [10, 16] } }],
      },
    ],
  },
  {
    id: "kb_knee",
    place: "scene",
    region: "bones",
    hints: ["봉분 한가운데의 거대한 무릎뼈"],
    intro: [
      "봉분 한가운데 무릎뼈 하나가 땅에 반쯤 묻혀 있다. 수레바퀴만 하다. 둘레 흙이 깊이 파였고, 지렛대 셋이 꽂혀 있다.",
      "조금만 더 파면 들려 나올 것이다. 안쪽 방에서 무거운 것이 바닥을 긁는 소리가 다가온다.",
    ],
    options: [
      {
        label: "지렛대를 뽑고 파낸 흙을 도로 덮는다",
        barrow: "keep",
        outcomes: [{ weight: 1, text: ["지렛대를 뽑아 던지고 흙을 발로 밀어 덮었다. 무릎뼈가 다시 땅에 앉는다. 숨이 차다."], effect: { hp: -3 } }],
      },
      {
        label: "파인 구덩이에 몸을 낮추고 기다린다",
        outcomes: [{ weight: 1, text: ["흙구덩이에 몸을 낮췄다. 긁는 소리가 가까이 와서 멈춘다."], effect: { mark: ["main:ambush"] } }],
      },
      {
        label: "무릎뼈 귀퉁이를 쪼아 간다",
        barrow: "rob",
        outcomes: [{ weight: 1, text: ["칼끝으로 무릎뼈 귀퉁이를 쪼아 냈다. 무겁다. 흠집은 조각에 따라오지 않는다."], effect: { gainItem: "giant_bone" } }],
      },
    ],
  },
];
