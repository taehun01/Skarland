// 한 판을 돌리는 문맥(상태·난수·바깥 알림)과, 여러 행동 파일(play-*.ts)이 함께 쓰는 화면 판정·공용 처리.

import { BAG_TEXT, ITEM_TEXT } from "../content/character";
import { DEATH } from "../content/combat";
import { DECEIVED } from "../content/explore";
import { QUEST_TEXT } from "../content/world";
import { activeClues } from "./world/clues";
import { onDeed, onStep } from "./world/companion";
import { CHARM_REVIVE, gearTier } from "./character/items";
import { overloaded, regen, type Player } from "./character/player";
import { checkDeliveries } from "./world/quests";
import { train, type SkillId } from "./character/skills";
import { advanceClock } from "./explore/time";
import type { Rng } from "./infra/rng";
import { screenOpen, type GameState } from "./state";

/** 게임 밖(화면)에 알리는 일 */
export interface GameHooks {
  /** 자동 저장할 때 (마을에 닿을 때, 여관에서 잘 때). 상태를 그대로 넘긴다 */
  onSave?(state: GameState): void;
  /** 한 행동 안에서 장면(위치·전투·던전·오프닝)이 바뀔 때, 직전 장면까지의 문장 수와 화면 상태를 알린다 */
  onBeat?(lineCount: number, view: GameState): void;
}

/** 한 판의 문맥. p 는 state.player 와 같은 객체다 */
export interface Run {
  state: GameState;
  p: Player;
  rng: Rng;
  /** 날씨 전용 난수 (전투·이벤트 등 본편 시드 재현성을 흔들지 않게 분리) */
  weatherRng: Rng;
  hooks: GameHooks;
}

/** [임시값] 단서가 속였을 때 그렇다고 알려 주는 확률 */
const DECEIVED_SHOW = 0.3;

/** [임시값] 길에서 한 걸음(던전 방 하나)마다 차는 기력·마력. 마력 1 이면 아이스엘프가 던전 끝에서 마력이 말라 쓰러졌다 (F8) */
export const STEP_REGEN = { st: 2, mp: 2 };

/** 마을 화면도 길 위 선택지 화면도 아닌 다른 화면(만들기·전투·상점·휴식·이벤트·던전) 중인가 */
export const busy = ({ state }: Run) => screenOpen(state);

/** 짐을 만질 수 있나: 오프닝·전투·이벤트 중이 아니면 어디서나 */
export const canHandleBag = ({ state }: Run) =>
  !state.dead && state.opening === null && state.saga === null && state.battle === null && state.event === null;

/** 마을에서 아무 화면도 열지 않은 상태인가 */
export const inTown = (run: Run) => !run.state.dead && run.state.travel === null && !busy(run);

/** 형제단 회관 안에서 아무 장면도 열지 않은 상태인가 */
export const inHall = ({ state }: Run) => !state.dead && state.hall && state.event === null && state.shop === null;

/** 길 위 선택지 화면인가 */
export const onRoad = (run: Run) => !run.state.dead && run.state.travel !== null && !busy(run);

/** 던전 갈림길 화면인가 (방 안에서 일이 벌어지는 중이 아님) */
export const atFork = ({ state }: Run) => state.dungeon !== null && !state.dungeon.ending && state.battle === null && state.event === null;

/** 지금 나올 수 있는 장비 등급 */
export const tier = ({ p }: Run) => gearTier(p.level);

/** 너무 무거우면 걷지 못한다. 걸으려 할 때 확인하고, 막혔으면 true */
export function blocked({ state, p }: Run): boolean {
  if (!overloaded(p)) return false;
  state.story = [BAG_TEXT.overloaded];
  return true;
}

/** 한 걸음 걷는다 (길 위 선택, 던전 방, 곁길): 걸음 수·시계·동료 걸음·기력과 마력 */
export function walk({ state, p }: Run) {
  state.step++;
  state.clock = advanceClock(state.clock, 1);
  onStep(state);
  regen(p, STEP_REGEN.st, STEP_REGEN.mp);
}

/** 기술을 연습시키고, 오른 기술이 있으면 이야기 칸 끝에 붙인다 */
export function practice({ state, p }: Run, skill: SkillId, amount: number) {
  const rose = train(p, skill, amount);
  if (rose.length) state.story.push(rose.join(" "));
}

/** 배달 물건을 버리거나 팔았으면 의뢰가 끝난다. 맡은 약속을 어긴 것으로 이르사가 본다 */
export function broken({ state, rng }: Run): string[] {
  const lines = checkDeliveries(state);
  return lines.length ? [...lines, ...onDeed(state, "cruel", rng)] : lines;
}

/** 체력이 0 이하면 부활 부적을 쓰거나, 없으면 죽음 처리하고 true */
export function checkDeath({ state, p }: Run): boolean {
  if (p.hp > 0) return false;
  const charm = p.bag.indexOf("charm");
  if (charm >= 0) {
    p.bag.splice(charm, 1);
    p.hp = Math.ceil(p.maxHp * CHARM_REVIVE);
    state.story.push(ITEM_TEXT.charm(p.hp));
    return false;
  }
  p.hp = 0;
  state.dead = true;
  state.battle = null;
  state.shop = null;
  state.runeShop = false;
  state.hall = false;
  state.camp = false;
  state.event = null;
  state.dungeon = null;
  state.story.push(DEATH);
  state.choices = [];
  return true;
}

/** 한 행동 안에서 장면이 바뀔 때 직전 장면의 문장 경계와 화면 스냅샷을 알린다 */
export function markBeat({ state, hooks }: Run) {
  if (!hooks.onBeat || state.story.length === 0) return;
  hooks.onBeat(state.story.length, structuredClone(state));
}

/** 단서가 속였을 때, 가끔만 그렇다고 한 줄 붙인다. 늘 붙이면 같은 말이 반복되고, 안 붙이면 속은 줄 모른다 */
export function noteDeceived({ state, rng }: Run) {
  if (rng.next() < DECEIVED_SHOW) state.story.unshift(rng.pick(DECEIVED));
}

/** 실마리가 새로 생겼으면 이야기 칸 끝에 알린다. before 는 일이 벌어지기 전의 실마리 */
export function noteClue({ state }: Run, before: string[]) {
  if (activeClues(state.flags).some((c) => !before.includes(c))) state.story.push(QUEST_TEXT.clueNew);
}
