// 싸움 행동 한 번과 그 뒤처리: 장면 싸움(core/combat/scene.ts)·턴제(core/combat/battle.ts)를 돌리고, 오프닝 구조·전리품·정예 보상·끝난 뒤 흐름.

import { BAG_TEXT } from "../../content/character";
import { itemDef } from "../../data/items";
import { OPENING_RESCUE, openingScene } from "../../data/opening";
import type { FrameCue } from "../../shared/cues";
import type { BattleAction, SkillId } from "../../shared/ids";
import { rollDrops } from "../character/items";
import { wovenOf } from "../character/letters";
import { battleTurn } from "../combat/battle";
import { sceneTurn } from "../combat/scene";
import { sceneCtx } from "../combat/scene-odds";
import type { Run } from "../context";
import { rollElitePrize } from "../explore/dungeon";
import { checkDeath, practice, tier } from "../run";
import { clearStory, pushLine, pushLines } from "../timeline";
import { afterBattle, allyOf } from "../world/companion-ops";
import { onKill } from "../world/quests";
import { chiefDone, retreatFromBattle, sceneDone } from "./dungeon";
import { enterScene } from "./story";

export interface BattleActions {
  /** 전투 행동을 한다. "item" 이면 index 번 짐, "spell" 이면 index 번 룬, "word" 면 index 번 엮은 능력. 전투 중이 아니면 아무 일도 없다. */
  act(action: BattleAction, index?: number): void;
}

export function battleActions(run: Run): BattleActions {
  const { state, p, rng } = run;
  return {
    act(action, index = 0) {
      if (state.dead || !state.battle) return;
      const ally = state.opening ? undefined : allyOf(state);
      // 옛 글자 (03 G9): index 번째 엮은 능력. 오프닝에서는 아직 글자가 없다
      // 일반 싸움은 장면으로 (05 S1). 옛 글자는 턴제 전용이다
      const scene = state.battle.scene !== undefined;
      const word = action === "word" && !scene ? wovenOf(state.flags)[index] : undefined;
      if (action === "word" && !word) return;
      clearStory(run);
      const onLine = (line: string, cue?: FrameCue) => pushLine(run, line, cue);
      const { outcome, train: trained } = scene
        ? sceneTurn(state.battle, p, action, rng, index, ally, sceneCtx(state), onLine)
        : battleTurn(state.battle, p, action, rng, index, ally, word, onLine);
      const postCue: FrameCue | undefined = outcome === "won" ? { enemy: "hidden" } : undefined;
      for (const [skill, n] of Object.entries(trained) as [SkillId, number][]) practice(run, skill, n, postCue);
      if (state.opening) {
        // 오프닝 싸움: 쓰러지면 스스로 정신을 차리고 입구로 물러나 숨을 고른 뒤 재도전한다
        const cur = state.opening.scene;
        const next = openingScene(cur).battle!.next;
        if (p.hp <= 0) {
          p.hp = 0;
          pushLine(run, OPENING_RESCUE[0]);
          p.hp = p.maxHp;
          p.st = p.maxSt;
          p.mp = p.maxMp;
          state.battle = null;
          pushLines(run, OPENING_RESCUE.slice(1));
          enterScene(run, cur, true);
        } else if (outcome !== "ongoing") {
          state.battle = null;
          enterScene(run, next, true);
        }
        return;
      }
      if (checkDeath(run, postCue)) return;
      if (outcome === "won") {
        const loot = rollDrops(rng, state.battle.enemy.id, tier(run));
        p.bag.push(...loot);
        if (loot.length) pushLine(run, BAG_TEXT.loot(loot.map((id) => itemDef(id).name)), postCue);
        const region = state.dungeon ? state.dungeon.region : state.here;
        if (!state.battle.chief) pushLines(run, onKill(state, state.battle.enemy.id, region), postCue);
        if (state.battle.elite) {
          // 정예 적의 좋은 전리품: 한 등급 위 장비나 귀한 물건 (05 S4)
          state.tally.elites = (state.tally.elites ?? 0) + 1;
          const prize = rollElitePrize(rng, tier(run));
          p.bag.push(prize);
          pushLine(run, BAG_TEXT.loot([itemDef(prize).name]), postCue);
        }
      }
      if (outcome !== "ongoing") {
        const battle = state.battle;
        pushLines(run, afterBattle(state, outcome === "won" || outcome === "fled"), postCue);
        state.battle = null;
        if (state.dungeon && outcome === "fled") retreatFromBattle(run, battle);
        else if (battle.chief) chiefDone(run);
        else sceneDone(run, true);
      }
    },
  };
}
