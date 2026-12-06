// 메인 이야기 첫 장 (03 G8, docs/world/story-main.md). 고정 장면 틀은 오프닝(data/opening.ts)과 같다: 장면마다 글과 고를 거리,
// 고르면 다음 장면으로 가고 "end" 면 장면 틀이 닫힌다. 처리하는 쪽은 core/play-story.ts (state.saga).
// 흐름: 계기(레벨이 MAIN_LEVEL 을 넘은 뒤 어느 마을에든 닿으면, m_rumor) → 본베일 아슬라크(마을 버튼, m_aslak)
//   → 블리크본 배로우(고정 장소, data/places.ts knee_barrow, 방은 data/events/bones.ts) → 쓰러진 부두목(끝 장면, m_fallen)
//   → 아슬라크에게 장부를 알린다(마을 버튼, m_report, 고르지 않아도 첫 장은 끝나 있다).
// 표식: main:rumor → main:aslak → main:barrow(배로우 우두머리) → main:done(장부) → main:reported.
//   끝의 선택: main:handed(브라더후드에 넘김) / main:released(놓아줌, 떡밥 한 줄 더).
// 글자: 오프닝 뒤로 거인 뼈의 흠집이 눈에 걸리지만, 읽히는 글자라고 처음 알아채는 것은 m_fragment 다.
//   첫 장 끝(m_fallen)에서 불·멈춤을 익혀 불타는 족쇄를 엮는다 (data/letters.ts).

import type { FlagCond } from "../core/world/flags";
import type { SceneCue } from "../core/timeline";
import type { RegionId } from "./regions";
import type { BarrowDeed, Deed } from "./events/types";
import type { LetterId } from "./letters";

/** [임시값] 메인 첫 장의 계기가 붙는 레벨 */
export const MAIN_LEVEL = 6;

export interface SagaOption {
  label: string;
  /** 다음 장면 id. "end" 면 장면 틀이 닫힌다 */
  next: string;
  /** 표식이 안 맞으면 안 보인다 */
  when?: FlagCond;
  /** 고르면 다음 장면 글 앞에 붙는 말 */
  say?: readonly string[];
  /** 이르사가 곁에 있으면 say 뒤에 붙는 말 */
  irsa?: string;
  mark?: readonly string[];
  /** 이르사·형제단이 보는 선택 (data/events/types.ts 와 같은 뜻) */
  deed?: Deed;
  barrow?: BarrowDeed;
  gold?: number;
  /** 고르면 일지의 지난 일에 남는 줄 */
  log?: string;
}

export interface SagaScene {
  id: string;
  /** 머리줄에 보이는 곳 이름. 없으면 지금 있는 곳 */
  place?: string;
  lines: readonly string[];
  /** 줄별 중간 전환 힌트 (0-based 인덱스) */
  cues?: Readonly<Record<number, SceneCue>>;
  /** 이르사 대사 줄의 시각 전환 힌트 */
  irsaCue?: SceneCue;
  /** 표식에 따라 lines 뒤에 붙는 글 */
  extra?: readonly (FlagCond & { text: readonly string[] })[];
  /** 들어서며 남는 표식 */
  marks?: readonly string[];
  /** 들어서며 익히는 옛 글자 */
  letters?: readonly LetterId[];
  /** 이르사가 곁에 있으면 하는 말. pick 이 있으면 그 고를 거리를 권한다 (따르면 신뢰가 오른다) */
  irsa?: { say: string; near: string; pick?: number };
  options: readonly SagaOption[];
}

/** 마을에서 찾아가 여는 장면 (마을 버튼) */
export interface SagaEntry extends FlagCond {
  id: string;
  town: RegionId;
  label: string;
  start: string;
}

export const SAGA_ENTRIES: readonly SagaEntry[] = [
  { id: "aslak", town: "bones", needs: ["main:rumor"], without: ["main:aslak"], label: "브라더후드 회관에 아슬라크를 찾아간다", start: "m_aslak" },
  { id: "report", town: "bones", needs: ["main:done"], without: ["main:reported"], label: "아슬라크에게 블리크본 배로우 일을 알린다", start: "m_report" },
];

/** 레벨이 차면 마을에 닿을 때 여는 장면 */
export const SAGA_TRIGGER = "m_rumor";

const HALL = "배로우워든 브라더후드 회관";
const KNEE = "블리크본 배로우";

export const SAGA_SCENES: readonly SagaScene[] = [
  // ── 1. 계기: 어느 마을에서든 ──
  {
    id: "m_rumor",
    marks: ["main:rumor"],
    lines: [
      "여관 문간에서 짐꾼 둘이 목소리를 낮춘다. 또 배로우 하나가 털렸다고 한다.",
      "\"이상한 건, 껴묻거리는 그대로 두고 갔다는 거야. 금팔찌까지 그대로. 없어진 건 거인 뼈뿐이래.\"",
      "\"수집꾼 짓이겠지.\" \"수집꾼은 조각을 떼어 가. 이건 통째로야. 밧줄로 묶어 끌고 간 자국이 났대.\"",
      "짐꾼 하나가 당신 쪽을 흘끗 본다. \"본베일 브라더후드가 눈이 벌게서 찾는다더라. 그쪽 일이지.\"",
    ],
    irsa: {
      say: "\"금은 두고 거인 뼈만 끌고 간다고? 호어클리프 굴 냉기랑 무관하지 않겠네.\" 이르사가 낮게 말한다.",
      near: "이르사가 낮게 중얼거린다. \"거인 뼈를 통째로 모은대. 내 룬이 요즘 자꾸 울리는 이유일지도 몰라. 우리 가 보자.\"",
    },
    options: [{ label: "본베일 브라더후드를 찾아가 봐야겠다", next: "end", log: "배로우에서 거인 뼈만 사라진다는 소문을 들었다." }],
  },

  // ── 2. 본베일의 누군가: 아슬라크 ──
  {
    id: "m_aslak",
    place: HALL,
    lines: ["회관 화로 앞에 아슬라크가 앉아 있다. 무릎 위에 거인 뼈 조각 하나가 놓여 있다. 손바닥 둘을 펼친 만하다."],
    extra: [
      {
        without: ["brother:joined"],
        text: ["\"브라더후드 사람이 아니다.\" 그가 당신을 한참 본다. \"뼈 소문을 듣고 왔나. …앉아라. 오늘은 누구라도 앉힌다.\""],
      },
      { needs: ["brother:joined"], text: ["\"왔나.\" 아슬라크가 옆자리를 턱으로 가리킨다. \"브라더후드 일이다. 네 일이기도 하고.\""] },
      {
        text: [
          "\"사흘 전 크로스로드 배로우가 털렸다. 껴묻거리는 그대로고, 거인 팔뼈만 없다. 끌고 간 자리에 이게 떨어져 있었다.\" 그가 조각을 내민다.",
        ],
      },
    ],
    options: [{ label: "뼈 조각을 받아 든다", next: "m_fragment" }],
  },
  {
    id: "m_fragment",
    place: HALL,
    lines: [
      "조각 표면에 가지런한 흠집이 나 있다. 고분을 빠져나온 뒤로 거인 뼈를 볼 때마다 눈에 걸리던 그 흠집이다.",
      "오늘은 다르다. 손에 쥐고 들여다보자 흠집이 흠집으로 보이지 않는다. 획이 있고, 획이 멈추는 자리가 있다. 글자다.",
      "읽히지는 않는다. 조각 끝에서 글자가 반으로 잘려 있다. 나머지 반은 이 조각이 떨어져 나온 뼈에 있을 것이다.",
      "아슬라크가 당신 얼굴을 본다. 오래 본다.",
    ],
    irsa: {
      say: "이르사가 어깨 너머로 뼈 조각을 보며 숨을 살짝 멈춘다. \"내 룬이 저 조각에 반응해. …근데 넌 그 흠집을 읽고 있네.\"",
      near: "이르사가 뼈 조각과 당신을 번갈아 본다. \"저 뼈에서 내 서리 룬이랑 같은 냉기가 올라와. 우리 눈엔 흠집인데, 넌 읽을 수 있구나.\"",
    },
    options: [
      {
        label: "\"글자다. 반이 잘렸다.\"",
        next: "m_knee",
        mark: ["main:told"],
        say: [
          "아슬라크가 한참 말이 없다. 화로에서 장작 하나가 무너진다.",
          "\"언젠가 흠집을 읽는 자가 온다고들 했다. 나는 그 말을 믿은 적이 없다.\" 그는 조각을 도로 받지 않는다. \"가져라. 우리 눈엔 흠집뿐이다.\"",
        ],
      },
      {
        label: "\"흠집이다.\" 하고 조각을 돌려준다",
        next: "m_knee",
        say: [
          "아슬라크가 조각을 받지 않는다. \"거짓말이 서툴다. 흠집만 보는 눈은 그렇게 오래 머물지 않는다.\"",
          "\"언젠가 흠집을 읽는 자가 온다고들 했다. 너든 아니든, 가져라. 우리 눈엔 흠집뿐이다.\"",
        ],
      },
    ],
  },
  {
    id: "m_knee",
    place: HALL,
    lines: [
      "\"털어 간 무리를 골짜기 사람들은 본바인더라고 부른다. 뼈를 떼어 가는 게 아니라 이어 붙인다고. 거인 손가락뼈를 쇠못으로 이어 놓은 걸 본 목동이 있다.\"",
      "\"놈들이 다음에 갈 곳은 안다. 블리크본 배로우. 거인 무릎뼈 하나를 그대로 두고 그 위에 봉분을 올린 곳이다. 본베일 근처 골짜기 길에서 샛길로 빠진다.\"",
      "\"형제들은 남은 배로우들을 지키느라 흩어져 있다.\" 아슬라크가 검 손잡이에서 손을 뗀다. \"부탁하지는 않겠다. 너는 갈 사람이다.\"",
    ],
    options: [
      { label: "블리크본 배로우로 가겠다고 한다", next: "end", mark: ["main:aslak"], log: "브라더후드 회관에서 아슬라크에게 글자가 반쯤 남은 뼈 조각을 받았다." },
      {
        label: "\"팔뼈도 거기 있겠군.\"",
        next: "end",
        mark: ["main:aslak"],
        say: ["\"놈들은 팔뼈를 두고 다니지 않는다.\" 아슬라크가 처음으로 웃는 것 같다. 아닐지도 모른다."],
        log: "브라더후드 회관에서 아슬라크에게 글자가 반쯤 남은 뼈 조각을 받았다.",
      },
    ],
  },

  // ── 4. 쓰러진 부두목 (블리크본 배로우의 끝 장면) ──
  {
    id: "m_fallen",
    place: KNEE,
    letters: ["fire", "stop"],
    cues: { 0: { irsaRunePulse: false }, 3: { apply: "letters" } },
    irsaCue: { irsaRunePulse: true },
    lines: [
      "무너진 팔뼈 위로 먼지가 가라앉는다. 팔꿈치 마디 한 곳이 이가 빠진 듯 비어 있다.",
      "아슬라크가 준 조각을 꺼내 빈자리에 대 본다. 꼭 맞는다.",
      "잘려 있던 글자가 이어진다. 그 옆, 또 그 옆의 흠집도 차례로 글자가 된다. 둘이 읽힌다. 위로 갈라지는 세 줄기는 불이다. 가로로 그은 빗장 하나는 멈춤이다.",
      "두 글자를 나란히 놓고 읽자 손끝이 뜨거워지고 손목이 무거워진다. 둘이 하나로 엮인다.",
    ],
    extra: [{ needs: ["main:rope_cut"], text: ["입구의 썰매는 밧줄이 토막 나 있다. 이 팔뼈는 이제 어디로도 끌려가지 못한다."] }],
    irsa: {
      say: "거인 팔뼈와 옛 글자가 울리자 이르사의 심장에서 손목과 손끝까지 청록빛 서리 룬이 세차게 번져 공명한다. 그녀가 가슴께를 짚고 숨을 삼킨다. \"…이렇게 강하게 울린 건 처음이야. 저 뼈랑 내 저주, 분명 같은 뿌리야.\"",
      near: "옛 글자가 엮이는 순간 이르사의 손목과 손끝까지 청록빛 서리 룬이 눈부시게 번져 공명한다. 그녀가 한 걸음 비틀거리다 당신 손목을 붙든다. \"…우리, 제대로 짚었어. 네 손은 뜨거운데 내 룬은 심장 쪽으로 당겨져. 이 뼈들을 모으는 놈들을 막아야 해.\"",
    },
    options: [{ label: "쓰러진 토랄프를 본다", next: "m_choice" }],
  },
  {
    id: "m_choice",
    place: KNEE,
    lines: [
      "토랄프가 무릎뼈에 등을 기대고 숨을 고른다. 휘두르던 팔뼈는 저만치 무너져 있다. 굳은살 박인 두 손바닥이 밧줄에 쓸려 피투성이다.",
      "\"끝내든가.\" 그가 피 섞인 침을 뱉는다. \"브라더후드에 넘기면 놈들은 사람을 배로우에 산 채로 묻는다더군. 소문이 그래.\"",
      "그의 외투 안쪽에서 두꺼운 장부 한 권이 비어져 나와 있다.",
    ],
    extra: [{ needs: ["main:rollo"], text: ["입구 쪽에서 발소리가 난다. 롤로가 형제 둘을 데리고 돌아왔다. 손에 밧줄을 들었다."] }],
    irsa: {
      pick: 1,
      say: "이르사가 밧줄 자국으로 피투성이가 된 토랄프의 손을 본다. \"이미 힘 빠진 놈이야. 묶어서 가두는 건 질색이니까 그냥 놓아줘.\"",
      near: "\"묶어서 넘기는 건 우리 방식이 아니야. 빚을 남기고 풀어 주자. 쓸모 있는 말이라도 흘릴지 모르잖아.\"",
    },
    options: [
      {
        label: "브라더후드에 넘긴다",
        next: "m_ledger",
        mark: ["main:handed"],
        barrow: "keep",
        say: ["토랄프의 손목을 그의 밧줄로 묶었다. 형제들이 그를 일으켜 세운다. 그는 더 말하지 않는다."],
        irsa: "이르사가 끌려 나가는 토랄프의 등을 담담히 본다. \"네 판단이니까. …뭐, 브라더후드 손에 들어가면 적어도 당분간 길 위엔 안 돌아다니겠지.\"",
      },
      {
        label: "놓아준다",
        next: "m_ledger",
        mark: ["main:released"],
        deed: "kind",
        say: [
          "토랄프가 당신을 올려다본다. 한참 만에 일어나 벽을 짚고 선다.",
          "\"신세를 졌군.\" 입구 쪽으로 걸음을 옮기다 멈춘다. \"빙하로 가는 수레는 윈드워치를 피해 밤에만 간다. …우두머리한테 내 이름은 대지 마.\"",
          "그는 돌아보지 않고 골짜기 어둠으로 사라진다.",
        ],
        irsa: "이르사가 사라지는 등을 보다가 당신 쪽으로 고개를 돌린다. \"신세를 졌대. 묶어 두는 것보단 낫지. …저런 말 남기는 사람은 언젠가 다시 와.\"",
      },
    ],
  },
  {
    id: "m_ledger",
    place: KNEE,
    lines: [
      "토랄프가 떨어뜨린 장부를 주워 펼친다. 글씨가 작고 꼼꼼하다. 이건 누구나 읽는 보통 글자다.",
      "배로우 이름과 뼈 이름이 줄줄이 적혀 있고, 끝낸 줄마다 줄이 그어져 있다. 크로스로드 배로우, 팔뼈. 블리크본 배로우, 무릎뼈. 줄이 그어지지 않은 이름이 아직 많다.",
      "마지막 장에는 한 줄뿐이다. \"모은 것은 모두 빙하로. 윈드워치 너머, 얼음 아래.\"",
    ],
    options: [
      {
        label: "장부를 챙겨 배로우를 나선다",
        next: "end",
        mark: ["main:done"],
        say: ["배로우를 나서자 골짜기 바람이 차다. 멀리 본베일의 불빛이 보인다."],
        log: "블리크본 배로우에서 뼈를 모두 윈드워치 너머 빙하로 보낸다고 적힌 장부를 챙겼다.",
      },
    ],
  },

  // ── 맺음: 아슬라크에게 알린다 ──
  {
    id: "m_report",
    place: HALL,
    lines: [
      "아슬라크가 장부를 받아 한 장씩 넘긴다. 마지막 장에서 손이 멈춘다.",
      "\"윈드워치 너머.\" 그가 장부를 덮는다. \"브라더후드 땅이 아니다. 거기 배로우는 얼음이 지킨다고들 한다.\"",
    ],
    extra: [
      { needs: ["main:handed"], text: ["\"토랄프는 형제들이 데려갔다. 배로우에 산 채로 묻는다는 건 소문이다. 그런 짓은 무덤 도둑이나 한다.\""] },
      {
        needs: ["main:released", "main:rollo"],
        text: ["\"롤로에게 들었다. 토랄프를 놓아줬다고.\" 아슬라크가 오래 당신을 본다. \"…흠집을 읽는 자가 한 일이니 그런가 보다 하겠다.\""],
      },
      {
        needs: ["main:released"],
        without: ["main:rollo"],
        text: ["\"토랄프는 어디 있나.\" 대답하지 않자 아슬라크가 고개를 한 번 끄덕인다. 더 묻지 않는다."],
      },
    ],
    options: [
      {
        label: "장부를 맡기고 나선다",
        next: "end",
        mark: ["main:reported"],
        gold: 30,
        say: ["아슬라크가 브라더후드 몫이라며 동전 주머니를 내민다. \"본바인더 일은 끝나지 않았다. 너도 안다.\""],
      },
    ],
  },
];

export function sagaScene(id: string): SagaScene {
  const s = SAGA_SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`없는 장면: ${id}`);
  return s;
}

/**
 * 일지의 "큰 줄기" 칸 (03 G8). 지금 표식에 맞는 줄들. 아직 시작하지 않았으면 빈 배열.
 * 실마리(data/clues.ts)는 다음 갈 곳을, 큰 줄기는 지금까지의 이야기를 적는다.
 */
export const CHAPTER_LINES: readonly (FlagCond & { text: string })[] = [
  { needs: ["main:rumor"], without: ["main:done"], text: "첫 장: 배로우에서 거인 뼈만 사라진다. 껴묻거리는 그대로 두고, 뼈만 통째로 끌고 간다." },
  { needs: ["main:aslak"], without: ["main:done"], text: "골짜기 사람들은 그 무리를 본바인더라 부른다. 아슬라크가 준 뼈 조각의 흠집이 글자로 읽혔다. 반은 잘려 있다." },
  { needs: ["main:done"], text: "첫 장 끝: 블리크본 배로우에서 본바인더의 부두목 밧줄손 토랄프를 쓰러뜨리고, 그가 끌던 거인 팔뼈에서 옛 글자 둘을 읽었다." },
  { needs: ["main:done"], text: "장부의 마지막 장: 모은 뼈는 모두 윈드워치 너머 빙하로, 얼음 아래로 간다." },
  { needs: ["main:released"], text: "놓아준 토랄프의 말: 빙하로 가는 수레는 윈드워치를 피해 밤에만 간다." },
  { needs: ["main:handed"], text: "토랄프는 브라더후드에 넘겼다." },
  { needs: ["brother:irsa_seen"], text: "아슬라크의 옛 전승: 서리피를 품은 자는 거인이 깨어날 때 가장 먼저 심장이 언다." },
];
