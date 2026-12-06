// 이벤트 형식. 이벤트 하나 = 단서 + 처음 문장 + 고를 거리 2~3개, 고를 거리마다 결과가 가중치로 갈린다.
// 결과의 숫자 변화(체력 +8 등)는 처리하는 쪽(core/events.ts)이 문장 끝에 붙이므로, 문장에는 숫자를 쓰지 않는다.

import type { RegionId } from "../regions";
import type { ItemId } from "../items";
import type { LetterId } from "../letters";
import type { SkillId } from "../../core/character/skills";
import type { FlagCond } from "../../core/world/flags";
import type { SceneCue } from "../../core/timeline";

/** 고정값 또는 [최소, 최대] 범위 */
export type Amount = number | [number, number];

/** 결과 하나가 플레이어에게 하는 일. 적은 것만 일어난다 */
export interface EventEffect {
  hp?: Amount;
  maxHp?: number;
  gold?: Amount;
  /** 짐에서 하나 빠진다 */
  loseItem?: ItemId;
  /** 짐에 하나 들어온다 (무게를 넘어도 든다) */
  gainItem?: ItemId;
  /** 결과 문장 뒤에 전투가 시작된다. 적은 지금 지역 적 가운데 무작위, enemy 가 있으면 그 적 (data/regions.ts id) */
  battle?: true;
  enemy?: string;
  /** 표식을 남긴다 (core/flags.ts) */
  mark?: readonly string[];
  /** 이르사가 곁에 있으면 숨은 신뢰가 이만큼 바뀐다 (모닥불 장면, core/companion.ts) */
  trust?: number;
  /** 결과 뒤에 이 고정 장소로 바로 들어간다 (숨은 장소의 샛길, 03 G5) */
  enter?: string;
  /** 형제단 자리를 이 단으로 올린다 (03 G6, core/brotherhood.ts). 아직 안 들었으면 들인다 */
  rank?: number;
  /** 쫓겨났던 형제단에 다시 든다 */
  rejoin?: true;
  /** 떠났던 이르사가 대화·설득 또는 의리로 다시 합류한다 */
  irsaRejoin?: true;
  /** 옛 글자를 익힌다 (03 G9, core/letters.ts) */
  letter?: LetterId;
}

/**
 * 이르사가 곁에 있을 때의 한마디 (08 개편). 고를 거리 하나를 권한다. 따르면 숨은 신뢰가 오른다.
 * say 는 공범·파트너(0·1단계), near 는 내 편·유일한 온기(2·3단계)의 말 (core/world/companion.ts).
 */
export interface IrsaHint {
  /** 권하는 고를 거리 번호 */
  pick: number;
  say: string;
  near: string;
}

/**
 * 이르사가 보는 선택 (자유·의리 회색지대 축).
 * kind: 속박 깨기·약속 지킴·이르사 편들기, cruel: 배신·비겁한 짓밟기.
 * 거친 협상·실리 추구처럼 표시가 없는 선택은 신뢰를 바꾸지 않는다.
 */
export type Deed = "kind" | "cruel";

/**
 * 형제단이 보는 선택 (03 G6). rob: 고분을 털거나 거인 뼈를 떼어 감, keep: 무덤을 지킴.
 * 형제단에 든 뒤에만 자리 점수를 바꾼다 (core/brotherhood.ts).
 */
export type BarrowDeed = "rob" | "keep";

export interface EventOutcome {
  /** 같은 고를 거리 안에서 이 결과가 나올 가중치 */
  weight: number;
  text: string[];
  /** 결과 문장 줄별 중간 전환 힌트 (0-based 인덱스) */
  cues?: Readonly<Record<number, SceneCue>>;
  effect?: EventEffect;
}

export interface EventOption {
  label: string;
  /** 표식 조건이 안 맞으면 이 고를 거리는 아예 안 보인다 */
  when?: FlagCond;
  /** 이 조건이 안 되면 버튼이 꺼진다 */
  require?: { gold?: number; item?: ItemId };
  /** 이르사가 보는 선택인가 (./types.ts Deed) */
  deed?: Deed;
  /** 형제단이 보는 선택인가 (./types.ts BarrowDeed) */
  barrow?: BarrowDeed;
  /** 기술 판정. 있으면 outcomes[0]을 성공, 나머지를 실패(가중치)로 가르고 해당 기술이 오른다 */
  check?: { skill: SkillId; base: number; perSkill: number; practiceOk?: number; practiceFail?: number };
  outcomes: EventOutcome[];
}

export interface EventDef extends FlagCond {
  id: string;
  /** 어디서 벌어지나. town 은 마을 버튼으로 찾아가는 장면, scene 은 고정 장소의 방과 끝 장면,
   *  camp 는 모닥불 전용 장면, inn 은 여관 전용 장면 (data/irsa/) */
  place: "field" | "dungeon" | "town" | "scene" | "camp" | "inn";
  /** 마을 장면 가운데 형제단 회관 안에서만 찾아가는 것 (03 G6) */
  hall?: true;
  /** 필드 이벤트가 나오는 지역. 없으면 어느 지역에서나 */
  region?: RegionId;
  /** 선택지에 보이는 단서. 이 단서를 고르면 이 이벤트가 벌어진다 */
  hints: string[];
  intro: string[];
  /** intro 줄별 중간 전환 힌트 (0-based 인덱스, 지정한 줄부터 다음 지정 전까지 유지) */
  cues?: Readonly<Record<number, SceneCue>>;
  /** 표식에 따라 처음 문장 뒤에 붙는 문장 */
  extra?: readonly (FlagCond & { text: readonly string[] })[];
  /** 한 판에 한 번만 나오는 이벤트 (인물·사연). seenEvents 에 기록되면 다시 나오지 않는다 */
  once?: true;
  /** 이 이벤트를 만나기만 해도 남는 표식 (무엇을 고르든) */
  marks?: readonly string[];
  /** 사슬의 시작처럼 꼭 만나야 하는 이벤트: until 표식이 생기기 전에는 단서가 weight 배로 자주 나온다.
   *  priority 가 있으면 아직 until 표식이 없을 때 그 확률로 선택지에 우선 등장한다 */
  boost?: { weight: number; until: string; priority?: number };
  /** 이르사가 곁에 있으면 하는 한마디와 권하는 고를 거리 (길·던전 이벤트) */
  irsa?: IrsaHint;
  /** 이르사 대사 줄의 시각 전환 힌트 */
  irsaCue?: SceneCue;
  /** 권하는 것 없이 이르사가 곁에 있으면 하는 말만 (irsa 가 없을 때). 신뢰는 바뀌지 않는다 */
  irsaAside?: { say: string; near: string };
  options: EventOption[];
}
