// 지역 데이터 (F1). 지역마다 길 위 단서, 적 3종, 던전과 우두머리, 마을이 있다. 세계관은 docs/world/regions.md.
// 지역 이벤트는 data/events/ 에 region 으로 붙어 있다.
// 이 파일만 고치면 지역의 글과 적을 바꿀 수 있다. 숫자는 모두 [임시값].

import { meets, type FlagCond } from "../core/flags";
import { keysOf } from "../core/keys";

/** 지역 4곳 (docs/world/regions.md, data/regions.ts) */
export type RegionId = "harbor" | "pines" | "bones" | "plateau";

/** 적 하나의 기본 능력치 (레벨 1 기준). 실제 능력치는 core/enemy.ts 가 레벨에 맞춰 키운다 */
export interface EnemyDef {
  id: string;
  name: string;
  maxHp: number;
  atk: number;
  def: number;
  /** 이기면 얻는 골드 [최소, 최대] */
  gold: [number, number];
  /** 이 지역에서 나올 가중치 */
  weight: number;
}

/** 길 위 단서 (이벤트 단서는 이벤트마다 data/events/ 에 있다) */
export interface RoadHints {
  battle: readonly string[];
  rest: readonly string[];
  shop: readonly string[];
  dungeon: readonly string[];
}

export interface RegionDef {
  id: RegionId;
  name: string;
  /** 지역 마을 이름 */
  town: string;
  /** 여관 이름 */
  inn: string;
  /** 마을에 닿았을 때 */
  arrive: readonly string[];
  /** 표식에 따라 arrive 뒤에 붙는 줄. 맞는 것 가운데 마지막 하나만 붙는다 (arriveLines) */
  arriveIf?: readonly (FlagCond & { text: string })[];
  /** 길을 떠날 때 (이 지역에서 출발) */
  depart: string;
  hints: RoadHints;
  enemies: readonly EnemyDef[];
  dungeon: {
    name: string;
    enter: readonly string[];
    chief: ChiefDef;
    /** 우두머리를 쓰러뜨린 뒤 자리를 잇는 자들 (03 G3). 표식이 맞는 마지막 것이 지금 우두머리다 */
    heirs?: readonly (FlagCond & { chief: ChiefDef })[];
  };
}

export type ChiefDef = EnemyDef & { intro: readonly string[]; won: string };

// 적 세 갈래 (MVP의 약함·단단함·사나움): 흔하고 약한 것 / 오래 버티는 것 / 아프게 때리는 것
export const REGIONS: Record<RegionId, RegionDef> = {
  harbor: {
    id: "harbor",
    name: "서리항",
    town: "서리항",
    inn: "젖은 닻",
    arrive: [
      "서리항에 닿았다. 생선 비린내와 타르 냄새가 뒤섞인다.",
      "부두마다 배가 묶여 있고, 여관 '젖은 닻' 굴뚝에서 연기가 오른다.",
    ],
    arriveIf: [
      { needs: ["chief:pirate_chief"], text: "절벽 소굴 얘기를 꺼내는 사람이 줄었다. 선원들이 밤에도 혼자 부두를 건넌다." },
      { needs: ["chief:pirate_heir"], text: "소굴 주인이 또 바뀌었다는 말이 부두에 돈다. 아무도 놀라지 않는다." },
      { needs: ["chest:done"], text: "부두 끝이 조용하다. 밤마다 궤짝을 부리던 밀수꾼 배가 더는 보이지 않는다." },
    ],
    depart: "부두를 등지고 길을 나선다. 갈매기 소리가 한참 따라온다.",
    hints: {
      battle: ["부두 쪽에서 고함이 오간다", "젖은 그물 뒤에 누가 숨어 있다", "까마귀 떼가 한곳을 맴돈다"],
      rest: ["바람을 막아 주는 뒤집힌 배", "절벽 아래 마른 동굴", "타다 남은 유목 더미"],
      shop: ["짐 진 행상이 해안 길을 걷는다", "생선 굽는 냄새", "방울 단 노새 소리"],
      dungeon: ["절벽 동굴로 밧줄이 늘어져 있다", "바위틈으로 횃불 빛이 샌다", "썰물에 드러난 돌계단"],
    },
    enemies: [
      { id: "crows", name: "바다 까마귀 떼", maxHp: 8, atk: 4, def: 0, gold: [2, 5], weight: 50 },
      { id: "thug", name: "부두 깡패", maxHp: 14, atk: 4, def: 2, gold: [5, 9], weight: 25 },
      { id: "smuggler", name: "칼 든 밀수꾼", maxHp: 7, atk: 7, def: 0, gold: [6, 10], weight: 25 },
    ],
    dungeon: {
      name: "해적 소굴",
      enter: ["밧줄을 타고 절벽 동굴로 내려간다. 파도 소리가 등 뒤에서 멀어진다.", "젖은 통로가 둘로 갈린다."],
      chief: {
        id: "pirate_chief",
        name: "외팔이 하랄",
        maxHp: 18,
        atk: 5,
        def: 1,
        gold: [6, 12],
        weight: 0,
        intro: [
          "가장 안쪽, 빼앗은 궤짝 더미 위에 외팔이 사내가 등을 보이고 앉아 있다. 남은 한 손에 갈고리 칼이 들려 있다.",
          "사내가 칼끝으로 궤짝 뚜껑을 비틀어 연다. \"은그릇에 은촛대라… 이 집은 망하기 전에 꽤 먹고살았군.\" 혼잣말이다.",
        ],
        won: "하랄이 궤짝 위로 무너진다. 소굴이 조용해졌다.",
      },
      // 하랄이 쓰러지면 부하가 자리를 잇는다. 그 뒤로는 늘 누군가 들어앉는다. — 우두머리를 잡은 일이 세계에 남게
      // 세기는 하랄과 같다 (02 밸런스를 흔들지 않게)
      heirs: [
        {
          needs: ["chief:pirate_chief"],
          chief: {
            id: "pirate_heir",
            name: "갈고리 에길",
            maxHp: 18,
            atk: 5,
            def: 1,
            gold: [6, 12],
            weight: 0,
            intro: [
              "하랄이 앉던 궤짝 더미 위에 젊은 사내가 앉아 있다. 허리에 하랄의 갈고리 칼을 찼다. 칼이 아직 몸에 안 맞는다.",
              "사내가 칼을 뽑아 허공에 두어 번 휘둘러 보고 혀를 찬다. \"영감 팔이 길긴 길었어.\" 이쪽은 보지 않는다.",
            ],
            won: "에길이 갈고리 칼을 떨어뜨린다. 소굴의 주인 자리가 또 비었다.",
          },
        },
        {
          needs: ["chief:pirate_heir"],
          chief: {
            id: "pirate_upstart",
            name: "소굴의 새 두목",
            maxHp: 18,
            atk: 5,
            def: 1,
            gold: [6, 12],
            weight: 0,
            intro: [
              "궤짝 더미 위에 또 낯선 얼굴이 앉아 있다. 술병을 기울이며 졸고 있는 부하에게 떠든다.",
              "\"하랄도 갔고 에길도 갔지. 이 자리는 원래 오래 앉는 자리가 아니야. 그러니 앉았을 때 마셔 둬야지.\"",
            ],
            won: "새 두목이 쓰러진다. 절벽 소굴은 잠깐 조용해진다. 잠깐일 것이다.",
          },
        },
      ],
    },
  },

  pines: {
    id: "pines",
    name: "솔그늘",
    town: "송진골",
    inn: "송진 단지",
    arrive: [
      "솔그늘의 송진골에 닿았다. 사방이 소나무고, 옷에 송진 냄새가 금세 밴다.",
      "통나무를 쌓아 둔 공터 옆에 여관 '송진 단지'가 있다.",
    ],
    arriveIf: [
      { needs: ["chief:mother_bear"], text: "광산 쪽 길에 다시 수레 자국이 났다. 늙은 곰 얘기는 이제 술자리 자랑거리다." },
      { needs: ["biter:spared"], text: "벌목꾼들이 가끔 북쪽 숲을 돌아본다. 사람을 무는 늑대 얘기는 이제 낮게만 오간다." },
      { needs: ["biter:killed"], text: "해 진 뒤에도 사람들이 숲길을 다닌다. 무두장이 집 틀에는 요즘 늑대 가죽이 걸리지 않는다." },
    ],
    depart: "송진골을 벗어나자 소나무가 하늘을 덮는다.",
    hints: {
      battle: ["나무 사이로 낮은 으르렁 소리", "길에 화살 하나가 꽂혀 있다", "부러진 가지가 아직 흔들린다"],
      rest: ["바람 없는 소나무 아래", "사냥꾼이 쓰던 빈 움막", "송진 냄새 나는 모닥불 자리"],
      shop: ["통나무 수레가 삐걱인다", "모피를 잔뜩 진 사냥꾼", "숲길에 천막 하나"],
      dungeon: ["산비탈에 버려진 갱도 입구", "녹슨 수레가 굴 안쪽을 향해 있다", "땅속에서 찬 바람이 올라온다"],
    },
    enemies: [
      { id: "wolf", name: "굶주린 늑대", maxHp: 8, atk: 4, def: 0, gold: [2, 5], weight: 50 },
      { id: "bear", name: "갈색 곰", maxHp: 16, atk: 5, def: 1, gold: [4, 8], weight: 25 },
      { id: "bandit", name: "숲 도적", maxHp: 7, atk: 7, def: 0, gold: [6, 10], weight: 25 },
    ],
    dungeon: {
      name: "버려진 광산",
      enter: ["녹슨 레일을 따라 갱도로 들어간다. 송진 냄새가 금세 흙냄새로 바뀐다.", "갱도가 둘로 갈린다."],
      chief: {
        id: "mother_bear",
        name: "갱도의 늙은 곰",
        maxHp: 22,
        atk: 5,
        def: 0,
        gold: [6, 12],
        weight: 0,
        intro: [
          "가장 깊은 굴, 광부들의 뼈 무더기 위에서 집채만 한 곰이 고개를 든다.",
          "털이 군데군데 빠지고 한쪽 눈이 하얗다. 오래 살아남은 짐승이다.",
        ],
        won: "늙은 곰이 뼈 무더기 위로 쓰러진다. 굴 안에 숨소리가 하나 줄었다.",
      },
    },
  },

  bones: {
    id: "bones",
    name: "뼈의 골짜기",
    town: "뼈울타리",
    inn: "갈비뼈 지붕",
    arrive: [
      "뼈의 골짜기 마을 뼈울타리에 닿았다. 집 기둥 몇 개는 나무가 아니라 누런 뼈다.",
      "여관 '갈비뼈 지붕'에서 고분 이야기가 낮게 오간다.",
    ],
    arriveIf: [
      { needs: ["grave:ring_returned"], text: "새 봉분 앞에 마른 꽃 한 줌이 놓여 있다. 과부가 다녀간 모양이다." },
      { needs: ["brother:rank1"], text: "길에서 마주친 사람들이 당신 앞에서 고개를 조금 숙인다. 형제단 사람에게 하는 인사다." },
      { needs: ["main:done"], text: "밧줄 끄는 소리에 고개를 드는 사람이 줄었다. 다들 이제 고원 쪽 하늘을 본다." },
    ],
    depart: "뼈울타리를 나선다. 봉분들이 길 양옆으로 줄지어 있다.",
    hints: {
      battle: ["봉분 하나가 파헤쳐져 있다", "누런 뼈 사이로 발소리", "삽 긁는 소리가 멎었다"],
      rest: ["거인 갈비뼈가 지붕처럼 덮인 자리", "바람 막힌 바위 그늘", "누가 쌓다 만 돌담"],
      shop: ["뼈 장신구를 늘어놓은 좌판", "등짐 진 뼈 장수", "멀리 수레바퀴 소리"],
      dungeon: ["봉분 옆구리에 돌문이 나 있다", "무너진 고분 입구에서 찬 숨이 새어 나온다", "돌계단에 닳은 무늬가 새겨져 있다"],
    },
    enemies: [
      { id: "robber", name: "무덤 도굴꾼", maxHp: 8, atk: 4, def: 0, gold: [3, 6], weight: 50 },
      { id: "draugr", name: "고분 망자", maxHp: 15, atk: 4, def: 2, gold: [4, 8], weight: 25 },
      { id: "collector", name: "뼈 수집꾼", maxHp: 7, atk: 7, def: 0, gold: [6, 10], weight: 25 },
    ],
    dungeon: {
      name: "고분",
      enter: ["돌문을 밀고 고분 안으로 내려간다. 공기가 차고 오래됐다.", "무덤길이 둘로 갈린다."],
      chief: {
        id: "barrow_warrior",
        name: "고분의 옛 전사",
        maxHp: 18,
        atk: 5,
        def: 1,
        gold: [6, 12],
        weight: 0,
        intro: [
          "가장 안쪽 관 뚜껑이 밀려나 있다.",
          "녹슨 투구를 쓴 망자가 천천히 일어나 도끼 자루를 쥔다. 눈구멍에 푸른 빛이 돈다.",
        ],
        won: "옛 전사가 무릎을 꿇고, 뼈마디가 하나씩 흩어진다.",
      },
    },
  },

  plateau: {
    id: "plateau",
    name: "하얀 고원",
    town: "바람막이 초소",
    inn: "푸른 불",
    arrive: [
      "하얀 고원의 바람막이 초소에 닿았다. 돌벽 몇 겹 뒤에 사람들이 웅크리고 산다.",
      "하늘에 오로라가 걸려 있다. 여관이라 부르기 민망한 돌움막 '푸른 불'이 하나 있다.",
    ],
    arriveIf: [
      { needs: ["chief:old_troll"], text: "순찰병들이 얼음 동굴 쪽 길에도 횃불을 세웠다. 트롤 울음이 한동안 들리지 않는다." },
      { needs: ["patrol:done"], text: "봉화 곁에서 회그니가 불을 지핀다. 이름을 세는 목소리가 전보다 낮고 느리다." },
      { needs: ["patrol:returned"], text: "봉화 곁에서 회그니가 이름을 센다. 오늘은 끝까지 다 센다." },
    ],
    depart: "초소 돌벽을 벗어나자 바람이 얼굴을 때린다.",
    hints: {
      battle: ["눈 위에 커다란 발자국이 이어진다", "바람 속에 쇳소리 같은 울음", "얼음 결정이 허공에 떠 있다"],
      rest: ["바람을 등진 얼음 바위", "버려진 순찰대 천막", "오로라 아래 평평한 눈밭"],
      shop: ["썰매 개 짖는 소리", "털가죽을 뒤집어쓴 행상", "눈보라 속 등불 하나"],
      dungeon: ["빙하 틈이 깊게 갈라져 있다", "얼음 동굴 입구가 푸르게 빛난다", "눈에 반쯤 묻힌 돌기둥"],
    },
    enemies: [
      { id: "snow_wolf", name: "설원 늑대", maxHp: 9, atk: 4, def: 0, gold: [2, 5], weight: 50 },
      { id: "troll", name: "서리 트롤", maxHp: 17, atk: 4, def: 2, gold: [5, 9], weight: 25 },
      { id: "wisp", name: "얼음 정령", maxHp: 6, atk: 8, def: 0, gold: [6, 10], weight: 25 },
    ],
    dungeon: {
      name: "얼음 동굴",
      enter: ["빙하 틈으로 미끄러져 내려간다. 푸른 얼음벽에 얼굴이 일그러져 비친다.", "얼음 통로가 둘로 갈린다."],
      chief: {
        id: "old_troll",
        name: "얼음 동굴의 늙은 트롤",
        maxHp: 20,
        atk: 5,
        def: 1,
        gold: [6, 12],
        weight: 0,
        intro: [
          "동굴 가장 안쪽, 얼음에 박힌 뼈를 씹던 트롤이 몸을 일으킨다.",
          "털에 고드름이 주렁주렁 매달려 있다. 숨을 쉴 때마다 하얀 김이 쏟아진다.",
        ],
        won: "늙은 트롤이 얼음 바닥에 엎어진다. 고드름이 우수수 부서져 내린다.",
      },
    },
  },
};

export const REGION_IDS = keysOf(REGIONS);

/** 마을에 닿았을 때의 글: arrive 에, 표식이 맞는 arriveIf 가운데 마지막 줄 하나 */
export function arriveLines(region: RegionId, flags: readonly string[]): string[] {
  const r = REGIONS[region];
  const extra = (r.arriveIf ?? []).filter((x) => meets(x, flags));
  return extra.length ? [...r.arrive, extra[extra.length - 1].text] : [...r.arrive];
}

/**
 * 이야기 장면에서만 나오는 적 (길·던전에서 무작위로 나오지 않는다). 지역 적 목록에 넣으면 의뢰 뽑기가 달라져서 따로 둔다.
 * - 뼈잇는 자: 메인 첫 장의 무리 (03 G8, 무릎뼈 고분)
 * - 녹슨 기사·이빨 상자: 던전 이벤트(data/events/dungeon.ts)에서 깨어나는 것. 지역 적을 뽑으면 갑옷이 밀수꾼이 되어서 따로 둔다
 */
const STORY_ENEMIES: readonly EnemyDef[] = [
  { id: "bonejoiner", name: "뼈잇는 자", maxHp: 12, atk: 6, def: 1, gold: [5, 9], weight: 0 },
  // [임시값] 세기는 지역 적 평균쯤 (고분 망자·까마귀 떼 사이)
  { id: "rusted_knight", name: "녹슨 기사", maxHp: 14, atk: 5, def: 2, gold: [8, 14], weight: 0 },
  { id: "mimic", name: "이빨 상자", maxHp: 10, atk: 5, def: 1, gold: [6, 12], weight: 0 },
];

/** 적 id 로 찾는다 (일반 적과 우두머리, 이야기 적 모두) */
export function enemyById(id: string): EnemyDef {
  const story = STORY_ENEMIES.find((x) => x.id === id);
  if (story) return story;
  for (const r of REGION_IDS) {
    const reg = REGIONS[r];
    const chiefs = [reg.dungeon.chief, ...(reg.dungeon.heirs ?? []).map((h) => h.chief)];
    const e = reg.enemies.find((x) => x.id === id) ?? chiefs.find((c) => c.id === id);
    if (e) return e;
  }
  throw new Error(`없는 적: ${id}`);
}

/** 지금 region 던전의 우두머리: 자리를 이은 자가 있으면 그 사람 */
export function chiefOf(region: RegionId, flags: readonly string[] = []): ChiefDef {
  const d = REGIONS[region].dungeon;
  const heirs = (d.heirs ?? []).filter((h) => meets(h, flags));
  return heirs.length ? heirs[heirs.length - 1].chief : d.chief;
}

/** 길 하나: 이웃한 두 지역과 걸음 수 (F1) */
export interface Road {
  a: RegionId;
  b: RegionId;
  /** [임시값] 걸음 수 */
  steps: number;
}

/** 서리항–솔그늘–뼈의 골짜기–하얀 고원, 그리고 서리항–뼈의 골짜기 해안 길 (docs/world/regions.md) */
export const ROADS: readonly Road[] = [
  { a: "harbor", b: "pines", steps: 6 },
  { a: "pines", b: "bones", steps: 7 },
  { a: "bones", b: "plateau", steps: 8 },
  { a: "harbor", b: "bones", steps: 9 },
];

/** 한 판이 시작하는 곳 */
export const START_REGION: RegionId = "harbor";
