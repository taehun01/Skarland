// 직렬화 가능한 전체 게임 상태 계약(GameState와 하위 상태 모양).
// 저장 형식은 이 모양을 그대로 따른다 (core/infra/save.ts).

import type { ItemId, RaceId, RegionId, RoomKind, RuneId, SceneKind, SkillId, Weather } from "./ids";

export interface Player {
  race: RaceId;
  hp: number;
  maxHp: number;
  /** 기력: 강타·도망에 쓴다 (F3) */
  st: number;
  maxSt: number;
  /** 마력: 룬에 쓴다 (F3) */
  mp: number;
  maxMp: number;
  /** 새긴 룬 (F3) */
  runes: RuneId[];
  gold: number;
  /** 짐. 장착한 장비는 여기 없고 weapon·armor 칸에 있다. 무게는 둘 다 센다 (core/character/player.ts) */
  bag: ItemId[];
  weapon: ItemId | null;
  armor: ItemId | null;
  /** 숫돌과 이벤트로 오른 공격력 (무기 공격력에 더한다) */
  atkBonus: number;
  /** 들 수 있는 무게 */
  carry: number;
  /** 레벨 (F4). 기술이 오른 횟수(rises)로 오르고, 적도 이 레벨에 맞춰 강해진다 */
  level: number;
  skills: Record<SkillId, number>;
  /** 다음 단계까지 쌓인 연습량 */
  practice: Record<SkillId, number>;
  /** 처음부터 지금까지 기술이 오른 횟수 */
  rises: number;
}

export interface Enemy {
  /** data/regions.ts 의 적 id */
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  /** 이기면 얻는 골드 [최소, 최대] */
  gold: [number, number];
}

/** 진행 중인 전투 상태 */
export interface Battle {
  enemy: Enemy;
  /** 일반 싸움 장면 화면(1: 첫 화면, 2: 밀린 뒤 둘째 화면). 없으면 턴제 */
  scene?: 1 | 2;
  /** 던전 우두머리전이면 true */
  chief?: true;
  /** 길 위 정예 적(턴제) */
  elite?: true;
  /** 서리 룬에 얼어 남은 턴 */
  frozen?: number;
  /** 적이 아직 나를 못 봤다: 몰래 지나가기 / 기습 / 맞서기 */
  opening?: true;
  /** 맞선 뒤 지난 턴 수 */
  turns?: number;
  /** 이번 싸움에서 옛 글자를 이미 엮었다 */
  word?: true;
  /** 불타는 족쇄 남은 턴과 매 턴 화상 피해 */
  bound?: number;
  burn?: number;
  /** 멎은 숨 남은 회피 횟수 */
  still?: number;
  /** 우두머리 상태: 예고 / 차례 카운트 / 부하 남은 차례 / 굳힘 / 빈틈 */
  charge?: true;
  beat?: number;
  minion?: number;
  braced?: true;
  opened?: true;
  /** 이르사 서리 속박 재사용 대기 턴과 냉기 약화 */
  irsaBindCd?: number;
  chilled?: true;
}

/** 지역 사이를 걷는 중. walked 가 total 에 닿으면 도착한다 */
export interface Travel {
  from: RegionId;
  to: RegionId;
  total: number;
  walked: number;
}

/** 화면에 보이는 길 위 선택지 하나. 단서만 보이고, 무엇이 벌어질지는 고른 뒤에 안다. */
export interface Choice {
  /** 단서가 가리키는 종류 */
  hintKind: SceneKind;
  hint: string;
  /** 실제로 벌어질 종류. 대개 hintKind 와 같고, 가끔 속임이면 다르다 */
  kind: SceneKind;
  /** kind 가 "event" 면 벌어질 이벤트 id (data/events/) */
  eventId?: string;
  /** kind 가 "dungeon" 이고 이 값이 있으면 그 고정 장소에 들어간다 (data/places.ts). 고정 장소 단서는 속이지 않는다 */
  placeId?: string;
  /** 정예 적 (05 S4): 단서가 "강한 기척"이고 속이지 않는다 */
  elite?: true;
}

export interface DungeonRoom {
  kind: RoomKind;
  hint: string;
  deceives?: true;
  eventId?: string;
  storyRoom?: number;
  finishesPlace?: true;
  parent: number | null;
  children: number[];
  depth: number;
  visited: boolean;
  settled: boolean;
  shelterUsed?: true;
  chest?: "plain" | "trapped";
  /** 달아났을 때 남은 적과 싸움 상태 */
  encounter?: Battle;
}

export interface Dungeon {
  region: RegionId;
  rooms: DungeonRoom[];
  current: number;
  place?: string;
  ending?: true;
  hollow?: true;
}

/** 동료 이르사 상태 (with: 동행 / waiting: 마을 대기 / left: 신뢰 바닥으로 떠남) */
export interface Companion {
  mode: "with" | "waiting" | "left";
  town: RegionId;
  hp: number;
  maxHp: number;
  down: boolean;
  trust: number;
  warned: number;
  steps: number;
  battles: number;
  amends: number;
}

/**
 * 배로우워든 브라더후드 (03 G6, core/world/brotherhood.ts). 시험을 마치고 들어가면 생긴다.
 * standing 은 숨은 자리 점수: 배로우를 털면 깎이고 무덤을 지키면 오른다. 바닥에 닿으면 쫓겨난다(out).
 */
export interface Brotherhood {
  /** 1 게이트워든 · 2 케른워든 · 3 배로우워든 */
  rank: number;
  standing: number;
  out: boolean;
  /** 쫓겨난 뒤 쌓은 좋은 일 (다시 받아 줄지) */
  amends: number;
  /** 든 뒤 무덤을 지킨 일 수 (다음 자리 의뢰의 조건, 03 G10) */
  kept: number;
}

/** 의뢰 종류 (F5): 처치 / 배달 / 던전(그 지역 던전 우두머리) */
export type QuestKind = "hunt" | "deliver" | "clear";

/** 의뢰 하나. 게시판에 붙어 있을 때도, 받아서 진행 중일 때도 같은 모양 */
export interface Quest {
  /** 한 판 안에서 겹치지 않는 번호 */
  id: number;
  kind: QuestKind;
  /** 의뢰를 붙인 마을. 처치·던전은 해내고 이 마을로 돌아와야 보상을 받는다 */
  giver: RegionId;
  /** 처치: 적이 나오는 지역, 던전: 던전이 있는 지역, 배달: 목적지 마을 */
  region: RegionId;
  /** 처치할 적 id 와 수 */
  enemy?: string;
  count?: number;
  /** 지금까지 해낸 양 (처치 수, 던전은 0/1) */
  progress: number;
  /** 배달 물건 */
  item?: ItemId;
  reward: { gold: number; item?: ItemId };
  /** 마을 고유 인물의 의뢰면 그 id (data/quests.ts) */
  unique?: string;
}

export interface GameState {
  seed: number;
  /** 고정 오프닝 중이면 지금 장면 (F7, data/opening.ts). 끝나면 null */
  opening: { scene: string } | null;
  /** 메인 이야기의 고정 장면 중이면 지금 장면 (03 G8, data/main.ts). 아니면 null */
  saga: { scene: string } | null;
  /** 지금까지 걸은 걸음 수 (길 위 선택 + 던전 방) */
  step: number;
  /** 낮밤 시계 (core/explore/time.ts: DAY_STEPS 걸음마다 낮↔밤, 여관 취침 시 0(낮)) */
  clock: number;
  /** 지금 지역의 눈 날씨 (core/explore/weather.ts: 맑음·잔눈·눈보라·눈폭풍) */
  weather: Weather;
  player: Player;
  /** 마지막으로 머문 마을. 길 위에 있어도 떠난 곳을 기억한다 */
  at: RegionId;
  /** 길 위면 여행 상태, 마을 안이면 null */
  travel: Travel | null;
  /** 지금 벌어지는 일이 어느 지역 것인가 (마을이면 그 마을, 길 위면 지금 걸음의 지역) */
  here: RegionId;
  /** 진행 중인 전투. 없으면 null */
  battle: Battle | null;
  /** 상점에 들어와 있으면 진열된 물건 (산 것은 빠진다). town 이면 마을 상점. 아니면 null */
  shop: { stock: ItemId[]; town: boolean; discount?: number } | null;
  /** 이 마을에 머무는 동안의 상점 진열 (나갔다 들어와도 그대로). 길 위면 빈 배열 */
  townStock: ItemId[];
  /** 이벤트 중이면 그 이벤트 id. 아니면 null */
  event: { id: string } | null;
  /** 던전 안이면 그 상태. 아니면 null */
  dungeon: Dungeon | null;
  /** 길 위 쉴 곳에서 모닥불을 피우는 중 */
  camp: boolean;
  /** 마을 룬새김이 앞 (F3) */
  runeShop: boolean;
  /** 지금 마을 게시판에 붙은 의뢰 (F5). 길 위면 빈 배열 */
  board: Quest[];
  /** 받아서 진행 중인 의뢰 (최대 core/world/quests.ts MAX_QUESTS) */
  quests: Quest[];
  /** 끝낸 고유 의뢰 id */
  uniqueDone: string[];
  /** 다음 의뢰 번호 */
  questSeq: number;
  /** 일지의 지난 일 (새것이 앞, 개수 제한 있음) */
  journal: string[];
  /** 표식 (03 G1): 세계가 기억하는 내가 한 일. shared/flags.ts */
  flags: string[];
  /** 동료 (03 G7). 아직 만나지 않았으면 null */
  companion: Companion | null;
  /** 배로우워든 브라더후드 (03 G6). 아직 들지 않았으면 null */
  brotherhood: Brotherhood | null;
  /** 본베일 브라더후드 회관 안에 있다 (03 G6) */
  hall: boolean;
  /** 지금까지 끝낸 의뢰 수와 쓰러뜨린 우두머리 수 (일지 밖 집계, 시뮬레이션도 본다) */
  tally: { questsDone: number; chiefs: number; elites?: number };
  /** 지금 고를 수 있는 길 위 선택지 2~3개. 마을이거나 다른 화면 중이면 빈 배열 */
  choices: Choice[];
  /** 종류별로 마지막으로 벌어진 뒤 지난 걸음 수 (0 = 방금). 다음 선택지 규칙이 참고한다 */
  since: Partial<Record<SceneKind, number>>;
  /** 이벤트 id별 마지막으로 겪은 걸음 수. 1회성 제외와 재등장 쿨다운에 쓴다 */
  seenEvents: Record<string, number>;
  /** 바로 전 화면에 보였던 단서 문장들. 다음 선택지 규칙이 참고한다 */
  lastHints: string[];
  /** 마지막으로 정예 적을 만난 걸음 (05 S4). 없으면 아직 못 만났다 */
  lastElite?: number;
  /** 방금 벌어진 일의 문장들 (화면 위쪽 이야기 칸) */
  story: string[];
  dead: boolean;
}
