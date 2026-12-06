// 09 목표: 정규식 없는 스냅샷 차분 이펙트(ui/fx.ts)와 FrameCue 기반 장면 렌더(ui/art/scene.ts) 단위 테스트.

import { describe, expect, it } from "vitest";
import { newState } from "../../core/state";
import type { StoryFrame } from "../../core/timeline";
import { newCompanion } from "../../core/world/companion";
import { diffFrameFx, takeSnapshot } from "../../ui/fx";
import { sceneSvg } from "../../ui/art/scene";

function frameOf(patch: (s: ReturnType<typeof newState>) => void, line = "아무 문장", cue?: StoryFrame["cue"]): StoryFrame {
  const s = newState(1, "northman");
  s.opening = null;
  patch(s);
  return { line, view: s, cue };
}

describe("스냅샷 차분 기반 이펙트 (ui/fx.ts)", () => {
  it("문장 문자열에 숫자나 키워드가 없어도 스냅샷 체력 변동만으로 피격·회복 이펙트를 정확히 판정한다", () => {
    const f0 = frameOf((s) => {
      s.player.hp = 20;
    }, "평온한 길이다.");
    const f1 = frameOf((s) => {
      s.player.hp = 13;
    }, "날카로운 무언가가 스쳤다."); // 정규식 키워드·숫자 없음
    const f2 = frameOf((s) => {
      s.player.hp = 18;
    }, "따뜻한 기운이 돌았다.");

    const fx1 = diffFrameFx(takeSnapshot(f0.view), f1, 1);
    expect(fx1.hpDelta).toBe(-7);
    expect(fx1.enemyDmg).toBe(0);

    const fx2 = diffFrameFx(takeSnapshot(f1.view), f2, 2);
    expect(fx2.hpDelta).toBe(5);
  });

  it("문자열에 '체력 -99'가 들어 있어도 스냅샷 체력이 그대로면 피격 이펙트를 발동하지 않는다", () => {
    const f0 = frameOf((s) => {
      s.player.hp = 20;
    });
    const f1 = frameOf((s) => {
      s.player.hp = 20;
    }, "체력 -99 베였다 레벨 99 옛 글자");

    const fx = diffFrameFx(takeSnapshot(f0.view), f1, 1);
    expect(fx.hpDelta).toBe(0);
    expect(fx.levelUp).toBe(false);
    expect(fx.wordBurst).toBe(false);
  });

  it("적 타격·옛 글자 습득·기술 상승·레벨업 대기를 각 변화 프레임에서만 정확히 발동한다", () => {
    const f0 = frameOf((s) => {
      s.battle = { enemy: { id: "wolf", name: "늑대", hp: 10, maxHp: 10, atk: 3, def: 0, gold: [2, 4] } };
    });
    const f1 = frameOf((s) => {
      s.battle = { enemy: { id: "wolf", name: "늑대", hp: 0, maxHp: 10, atk: 3, def: 0, gold: [2, 4] }, word: true };
      s.player.rises = 8; // RISES_PER_LEVEL=8: 레벨업 대기 증가
      s.flags.push("letter:fire");
    });

    const fx1 = diffFrameFx(takeSnapshot(f0.view), f1, 1);
    expect(fx1.enemyDmg).toBe(10);
    expect(fx1.wordBurst).toBe(true);
    expect(fx1.skillUp).toBe(true);
    expect(fx1.levelUp).toBe(true);
    expect(fx1.powersChanged).toBe(true);

    // 같은 상태의 다음 줄에서는 중복 발동하지 않는다
    const fx2 = diffFrameFx(takeSnapshot(f1.view), { ...f1, line: "후속 문장" }, 2);
    expect(fx2.enemyDmg).toBe(0);
    expect(fx2.wordBurst).toBe(false);
    expect(fx2.skillUp).toBe(false);
    expect(fx2.levelUp).toBe(false);
  });
});

describe("FrameCue 기반 장면 렌더링 (ui/art/scene.ts)", () => {
  it("cue.sceneKey, cue.irsaRunePulse, cue.enemy='hidden'이 기본 상태보다 우선 적용된다", () => {
    const s = newState(1, null);
    s.opening = { scene: "wreck" };
    const holdArt = sceneSvg(s, { sceneKey: "opening:hold" });
    const wreckArt = sceneSvg(s, { sceneKey: "opening:wreck" });
    expect(holdArt).not.toBe(wreckArt);

    const camp = newState(1, "northman");
    camp.opening = null;
    camp.event = { id: "irsa_scene_0" };
    camp.companion = newCompanion("harbor");
    expect(sceneSvg(camp, { irsaRunePulse: false })).not.toContain("irsa-rune-pulse");
    expect(sceneSvg(camp, { irsaRunePulse: true })).toContain("irsa-rune-pulse");

    const battle = newState(1, "northman");
    battle.opening = null;
    battle.travel = { from: "harbor", to: "pines", total: 6, walked: 1 };
    battle.battle = { enemy: { id: "wolf", name: "늑대", hp: 0, maxHp: 10, atk: 3, def: 0, gold: [2, 4] } };
    expect(sceneSvg(battle)).toContain("enemy-sprite");
    expect(sceneSvg(battle, { enemy: "hidden" })).not.toContain("enemy-sprite");
  });
});
