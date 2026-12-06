// 고정 오프닝 (F7). 죄수선 → 난파 → 무너진 고분 단독 탈출(튜토리얼) → 프로스트비크. docs/world/README.md 오프닝.
// 장면마다 글과 고를 거리가 있고, 싸움이 있는 장면은 싸움이 끝나야(이기든 달아나든 몰래 지나가든) 다음 장면으로 간다.
// 오프닝 안에서는 죽지 않는다: 쓰러지면 스스로 정신을 차리고 입구로 물러나 재도전한다 (core/actions/battle.ts).
// 무작위 없이 매번 같다. 숫자는 [임시값].

import type { SceneCue } from "../core/timeline";
import type { RaceId } from "./races";
import type { EnemyDef } from "./regions";

export interface OpeningOption {
  label: string;
  /** 다음 장면 id. "end" 면 오프닝이 끝나고 프로스트비크에 닿는다 */
  next: string;
  /** 고르면 종족이 정해진다 (배 안, 간수의 물음) */
  race?: RaceId;
  /** 고르면 다음 장면 글 앞에 붙는 말 */
  say?: readonly string[];
  /** 고르면 치유 룬을 써 본다 (마력이 모자라면 그냥 넘어간다) */
  castHeal?: true;
  /** 고르면 고분 입구에서 시작 장비(낡은 손도끼·털옷·약초 물약)를 챙긴다 */
  lootKit?: true;
  /** 고르면 남는 표식 (03 G1) */
  mark?: readonly string[];
}

export interface OpeningScene {
  id: string;
  /** 머리줄에 보이는 곳 이름 */
  place: string;
  lines: readonly string[];
  /** 줄별 중간 전환 힌트 (0-based 인덱스) */
  cues?: Readonly<Record<number, SceneCue>>;
  /** 이 장면에 들어서며 받는 피해 (오프닝에서는 1 아래로 내려가지 않는다) */
  hurt?: number;
  /** 이 장면에 들어서며 숨을 고른다 (기력이 다 찬다). 강타를 써 보는 방 앞에서 */
  breath?: true;
  /** 이 장면의 싸움. sneak 이면 적이 아직 나를 못 봤다 (몰래 지나가기·기습·맞서기). chief 면 우두머리 (몰래 지나갈 수 없다) */
  battle?: { enemy: EnemyDef; sneak?: boolean; chief?: boolean; next: string };
  /** 싸움 전에 보이는 안내 (화면 아래 작은 글) */
  tip?: string;
  options: readonly OpeningOption[];
}

/** 튜토리얼 배로우의 드라우거들. 레벨 1 기준이고 지역 적보다 조금 약하다 */
const SLEEPER: EnemyDef = { id: "tut_sleeper", name: "잠든 드라우거", maxHp: 8, atk: 3, def: 0, gold: [2, 4], weight: 0 };
const DOORWARD: EnemyDef = { id: "tut_doorward", name: "문을 막은 드라우거", maxHp: 10, atk: 3, def: 1, gold: [3, 5], weight: 0 };
const KEEPER: EnemyDef = { id: "tut_keeper", name: "배로우 수호자", maxHp: 16, atk: 4, def: 1, gold: [10, 15], weight: 0 };

export const OPENING_START = "hold";

export const OPENING_SCENES: readonly OpeningScene[] = [
  {
    id: "hold",
    place: "죄수선 밑창",
    lines: [
      "배 밑창은 축축하고 어둡다. 발목의 쇠사슬이 벽면 쇠고리에 묶여 있다.",
      "파도가 뱃전을 칠 때마다 나무 들보가 삐걱인다. 어둠 속에서 다른 죄수들의 숨소리만 얕게 오간다.",
      "사다리 위에서 등불이 내려온다. 간수 하콘이 장부를 펴고 죄수를 하나씩 훑는다.",
      "하콘이 몇 놈의 이름 옆에 굵게 줄을 긋고 혀를 찬다.",
      "\"북방으로 실려 가는 신세에 말만 많아. 배에서 내리면 쇠사슬부터 다시 채워 주지.\"",
      "등불이 한 뼘 옮겨 와 얼굴 앞에서 멈춘다.",
      "\"다음. 이름은 관심 없다. 어디서 굴러먹던 놈이냐.\"",
    ],
    options: [
      { label: "\"노르드다. 이 땅에서 났다.\"", next: "wreck", race: "northman" },
      { label: "\"요툰킨이다. 본베일에서 왔다.\"", next: "wreck", race: "halfgiant" },
      { label: "\"아이스엘프다. 윈드워치에서 내려왔다.\"", next: "wreck", race: "snowelf" },
      { label: "\"울프본이다.\" (사람들이 움찔한다)", next: "wreck", race: "wolfblood" },
    ],
  },
  {
    id: "wreck",
    place: "죄수선 밑창",
    cues: { 0: { sceneKey: "opening:hold" }, 3: { sceneKey: "opening:wreck" } },
    lines: [
      "하콘이 대답을 장부에 받아 적고, 나머지 죄수들을 마저 훑은 뒤 사다리를 올라간다.",
      "등불이 사라지자 밑창은 다시 캄캄해진다. 파도가 뱃전을 치는 소리, 기침 소리, 사슬 끌리는 소리뿐이다.",
      "추위에 웅크린 채 언제 잠들었는지 모르겠다.",
      "눈을 뜬 건 한밤중이다. 배가 통째로 비명을 지른다.",
      "뱃전이 안쪽으로 휘어 들어오고, 얼음장 같은 바닷물이 무릎까지 쏟아져 든다. 유빙이다.",
      "사슬을 고정한 고리가 벽째 뜯겨 나갔다. 기울어 가는 밑창 너머로 갈라진 뱃전 틈과 부서진 사다리 기둥이 보인다.",
    ],
    options: [
      {
        label: "갈라진 뱃전 틈으로 빠져나간다",
        next: "ice",
        mark: ["opening:breach"],
        say: ["거센 바닷물을 거슬러 갈라진 선체 틈으로 몸을 밀어 넣었다. 나무 가시에 어깨가 긁혔지만 검은 바다 위로 빠져나왔다."],
      },
      {
        label: "부서진 기둥을 딛고 갑판으로 오른다",
        next: "ice",
        mark: ["opening:deck"],
        say: ["기울어진 선창 기둥을 타고 갑판 위로 기어 올랐다. 뒤집히는 뱃전을 박차고 가까운 유빙 쪽으로 몸을 던졌다."],
      },
    ],
  },
  {
    id: "ice",
    place: "유빙 위",
    lines: [
      "얼음 위로 기어 나오자 젖은 옷이 금세 뻣뻣하게 언다. 배가 천천히 기울며 검은 물속으로 가라앉는다.",
      "다른 사람은 보이지 않는다. 등불도, 간수 하콘도.",
      "발목에 달린 쇠사슬 끝이 얼음 바닥에 긁힌다. 주먹만 한 돌을 집어 사슬 고리를 거듭 내리친다.",
      "손등이 얼얼해질 무렵 낡은 쇠고리가 쪼개진다. 사슬을 털어 내고 천천히 일어선다.",
      "얼음 끝에 해안 절벽이 있다. 절벽 아래가 무너져 안쪽으로 돌계단이 보인다. 바람을 피할 곳은 거기뿐이다.",
    ],
    options: [{ label: "무너진 틈으로 내려간다", next: "entry" }],
  },
  {
    id: "entry",
    place: "무너진 고분",
    lines: [
      "돌계단을 내려가자 바깥의 바람 소리가 뚝 끊긴다. 어둠에 눈이 익어 갈 무렵, 계단 아래 구석에 오래된 해골 하나가 벽에 기대앉아 있는 것이 보인다.",
      "먼저 들어왔다가 빠져나가지 못한 탐험가 같다. 곁에 낡은 손도끼 한 자루와 해진 털옷, 마개가 닫힌 약초 물약 하나가 놓여 있다.",
      "젖은 옷을 그대로 두면 얼어 죽는다. 맨손으로는 안으로 들어갈 수 없다.",
    ],
    options: [
      {
        label: "손도끼와 털옷, 약초 물약을 챙긴다",
        next: "sleeper",
        lootKit: true,
        say: ["해진 털옷을 걸치자 그제야 한기가 조금 가신다. 손도끼를 쥐고 약초 물약을 품에 넣었다."],
      },
    ],
  },
  {
    id: "sleeper",
    place: "무너진 고분",
    cues: { 1: { apply: "battle" } },
    lines: [
      "안쪽 통로로 들어서자 벽을 따라 파인 홈마다 누런 뼈가 누워 있다. 옛 전사를 묻은 무덤, 고분이다. 공기가 차고 오래됐다.",
      "통로 한가운데 망자 하나가 벽에 기대 앉아 있다. 머리가 앞으로 꺾여 있다. 자는 것 같다.",
      "발소리만 죽이면 깨우지 않고 지나갈 수도, 먼저 덮칠 수도 있겠다.",
    ],
    tip: "적이 아직 이쪽을 눈치채지 못했다. 몰래 지나가거나, 기습하거나, 맞설 수 있다. 몸을 재빨리 놀릴수록 기민함이 오른다.",
    battle: { enemy: SLEEPER, sneak: true, next: "trap" },
    options: [],
  },
  {
    id: "trap",
    place: "무너진 고분",
    hurt: 7,
    cues: { 0: { apply: "hurt" } },
    lines: [
      "다음 방 문턱을 밟자 바닥 돌이 꺼지며 벽에서 녹슨 창날이 튀어나왔다. 옆구리가 베였다.",
      "상처를 누르다 손등에 새겨진 작은 치유 룬이 눈에 들어온다. 이 땅에서 자란 사람이면 누구나 하나쯤 새기고 사는 것이다.",
      "피가 더 흐르기 전에 룬을 깨워 상처를 닫을 수 있다.",
    ],
    tip: "룬은 마력을 써서 쓴다. 치유 룬은 싸움 밖에서도 쓸 수 있다. 마력은 쉬거나 걸으면 다시 찬다.",
    options: [
      { label: "치유 룬을 쓴다", next: "door", castHeal: true, mark: ["opening:healed"] },
      { label: "참고 간다", next: "door", mark: ["opening:endured"], say: ["피가 배어 나온다. 옷자락으로 옆구리를 동여매고 발을 옮겼다."] },
    ],
  },
  {
    id: "door",
    place: "무너진 고분",
    breath: true,
    cues: { 0: { apply: "breath" }, 1: { apply: "battle" } },
    lines: [
      "벽에 기대 숨을 고른다. 다리에 다시 힘이 들어온다.",
      "통로 끝의 돌문 앞을 덩치 큰 망자가 막고 서 있다. 이쪽을 이미 보고 있다.",
      "몰래 지나갈 길은 없다. 정면으로 부딪쳐야 한다.",
    ],
    tip: "강타는 기력을 써서 크게 친다. 기력은 걸으면 조금씩, 쉬면 다 찬다. 방어는 받는 피해를 줄인다.",
    battle: { enemy: DOORWARD, next: "keeper" },
    options: [],
  },
  {
    id: "keeper",
    place: "무너진 고분",
    cues: { 0: { apply: "battle" } },
    lines: [
      "돌문 너머는 둥근 방이다. 가운데 관 위에 투구를 쓴 망자가 앉아 있다가, 천천히 일어선다.",
      "관 뒤편 벽이 무너져 바깥 빛이 들어온다. 저 틈으로 나가야 한다.",
      "손도끼를 고쳐 쥔다. 저것만 넘으면 바깥이다.",
    ],
    tip: "던전의 끝에는 이렇게 우두머리가 있다. 우두머리는 몰래 지나갈 수 없지만, 아직 들키지 않았다면 기습은 된다.",
    battle: { enemy: KEEPER, sneak: true, chief: true, next: "out" },
    options: [],
  },
  {
    id: "out",
    place: "해안 절벽",
    lines: [
      "무너진 틈으로 기어 나오자 바람이 얼굴을 때린다. 눈발 사이로 해안을 따라 멀리 연기 기둥 몇 개가 보인다.",
      "항구 마을 프로스트비크다. 죄수선은 가라앉았고, 발목의 사슬도 끊겼다.",
      "젖은 털옷 깃을 여미고 부두 쪽으로 걸음을 옮긴다.",
    ],
    options: [{ label: "프로스트비크로 들어간다", next: "end" }],
  },
];

export function openingScene(id: string): OpeningScene {
  const s = OPENING_SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`없는 오프닝 장면: ${id}`);
  return s;
}

/** 오프닝 싸움에서 쓰러졌을 때 (죽지 않고 스스로 정신을 차려 입구로 물러난 뒤 재도전) */
export const OPENING_RESCUE = [
  "눈앞이 하얘진다.",
  "차가운 돌바닥 위에서 스스로 정신을 차렸다. 간신히 고분 입구 쪽으로 물러나 숨을 고른 뒤, 다시 발을 옮긴다.",
];
