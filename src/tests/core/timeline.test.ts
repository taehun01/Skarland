// 09 목표: 자막 1줄 = 1프레임 타임라인, 장면 중간 전환, 전투 줄별 동기화, 결과 유지 후 복귀 전환(4-A) 단위 테스트.

import { describe, expect, it } from "vitest";
import { RETURN_TEXT, TIME_TEXT } from "../../content/explore";
import { newGame } from "../../core/game";
import type { StoryFrame } from "../../core/timeline";
import { newCompanion } from "../../core/world/companion";
import { mark } from "../../core/world/flags";
import { newDungeon } from "../../core/explore/dungeon";
import { createRng } from "../../core/infra/rng";
import { eventById } from "../../data/events/registry";
import { openEvent } from "../../core/actions/event";
import { enterSaga } from "../../core/actions/story";
import { diffFrameFx, takeSnapshot } from "../../ui/fx";

function startWithFrames(seed: number, race: "northman" | null = "northman") {
  const frames: StoryFrame[] = [];
  const g = newGame(seed, race, { onFrame: (f) => frames.push(f) });
  return { g, frames };
}

describe("오프닝 대본 중간 전환 (09 4단계)", () => {
  it("wreck 앞 3줄은 평온한 배 밑창(opening:hold), 4번 줄에서 유빙 충돌(opening:wreck)로 바뀌며 탈출 say 동안 이전 장면을 유지한다", () => {
    const { g, frames } = startWithFrames(1, null);
    expect(frames.length).toBe(7);
    expect(frames.every((f) => f.view.opening?.scene === "hold")).toBe(true);

    frames.length = 0;
    g.openingChoose(0); // 노르드 선택 → wreck 진입
    expect(frames.length).toBe(6);
    expect(frames[0].cue?.sceneKey).toBe("opening:hold");
    expect(frames[1].cue?.sceneKey).toBe("opening:hold");
    expect(frames[2].cue?.sceneKey).toBe("opening:hold");
    expect(frames[3].cue?.sceneKey).toBe("opening:wreck");
    expect(frames[4].cue?.sceneKey).toBe("opening:wreck");
    expect(frames[5].cue?.sceneKey).toBe("opening:wreck");

    // 탈출 선택지: say 문장은 wreck 유지, 그 다음 줄부터 ice 전환
    frames.length = 0;
    g.openingChoose(0);
    expect(frames[0].view.opening?.scene).toBe("wreck");
    expect(frames[1].view.opening?.scene).toBe("ice");
  });

  it("sleeper는 1번 줄 빈 통로 → 2번 줄 잠든 드라우거 출현, trap은 1번 줄 피격 시 체력 감소, door는 1번 줄 숨 고르기 → 2번 줄 망자 출현", () => {
    const { g, frames } = startWithFrames(2, null);
    g.openingChoose(0); // hold → wreck
    g.openingChoose(0); // wreck → ice
    g.openingChoose(0); // ice → entry

    // entry에서 장비 챙기기: say 동안 entry 유지 → sleeper 1번 줄 빈 통로 → 2번 줄 드라우거 출현
    frames.length = 0;
    g.openingChoose(0);
    expect(frames[0].view.opening?.scene).toBe("entry");
    expect(frames[0].view.battle).toBeNull();
    expect(frames[1].view.opening?.scene).toBe("sleeper");
    expect(frames[1].view.battle).toBeNull();
    expect(frames[2].view.opening?.scene).toBe("sleeper");
    expect(frames[2].view.battle?.enemy.id).toBe("tut_sleeper");
    expect(frames[2].view.battle?.opening).toBe(true);

    // sleeper 전투 승리 → trap 진입: 1번 줄에서 체력 감소
    const hpBeforeTrap = g.state.player.hp;
    frames.length = 0;
    g.act("fight");
    while (g.state.battle) g.act("attack");
    const trapFrames = frames.filter((f) => f.view.opening?.scene === "trap");
    expect(trapFrames.length).toBe(3);
    expect(trapFrames[0].view.player.hp).toBeLessThan(hpBeforeTrap);
    expect(trapFrames[1].view.player.hp).toBe(trapFrames[0].view.player.hp);

    // trap 치유 룬 → 치유 자막 동안 trap 유지 후 door로 전환, door 1번 줄 기력 회복(빈 통로) → 2번 줄 망자 출현
    g.state.player.st = 0;
    frames.length = 0;
    g.openingChoose(0);
    expect(frames[0].view.opening?.scene).toBe("trap");
    expect(frames[0].view.player.hp).toBeGreaterThan(trapFrames[0].view.player.hp);
    const doorFrames = frames.filter((f) => f.view.opening?.scene === "door");
    expect(doorFrames[0].view.battle).toBeNull();
    expect(doorFrames[0].view.player.st).toBe(doorFrames[0].view.player.maxSt);
    expect(doorFrames[1].view.battle?.enemy.id).toBe("tut_doorward");
  });
});

describe("전투 내부 줄 단위 동기화 및 4-A 복귀 (09 2~3단계)", () => {
  it("턴제 전투에서 타격 줄에 적 체력 감소·이펙트, 쓰러짐 줄에 적 숨김, 마지막 E로 길 복귀 전환 문장이 뜬다", () => {
    const { g, frames } = startWithFrames(10);
    g.depart("pines");
    g.state.battle = { enemy: { id: "wolf", name: "늑대", hp: 1, maxHp: 10, atk: 2, def: 0, gold: [3, 3] } };
    const beforeSnap = takeSnapshot(g.state);

    frames.length = 0;
    g.act("attack");

    // 0번 줄: 타격 (적 체력 0, 적 스프라이트 아직 표시, 스냅샷 차분으로 enemyDmg 발생)
    expect(frames[0].view.battle).not.toBeNull();
    expect(frames[0].view.battle?.enemy.hp).toBe(0);
    expect(frames[0].cue?.enemy).toBeUndefined();
    const hitFx = diffFrameFx(beforeSnap, frames[0], 1);
    expect(hitFx.enemyDmg).toBe(1);

    // 1번 줄: 쓰러짐 (배틀 배경 유지, 적 숨김, 중복 타격 이펙트 없음)
    expect(frames[1].view.battle).not.toBeNull();
    expect(frames[1].cue?.enemy).toBe("hidden");
    const wonFx = diffFrameFx(takeSnapshot(frames[0].view), frames[1], 2);
    expect(wonFx.enemyDmg).toBe(0);

    // 마지막 줄: 4-A 길 복귀 전환 프레임
    const last = frames[frames.length - 1];
    expect(last.cue?.returnFrame).toBe(true);
    expect(last.view.battle).toBeNull();
    expect(last.view.travel).not.toBeNull();
    expect(last.line).toBe(RETURN_TEXT.road);
  });

  it("미발견 적에게 맞서면 그 줄에서 opening이 풀리고, 적 반격 줄에서만 플레이어 체력이 깎인다", () => {
    const { g, frames } = startWithFrames(11);
    g.depart("pines");
    g.state.battle = {
      enemy: { id: "draugr", name: "드라우거", hp: 30, maxHp: 30, atk: 6, def: 0, gold: [4, 4] },
      opening: true,
    };
    const hp0 = g.state.player.hp;

    frames.length = 0;
    g.act("fight");
    expect(frames.length).toBe(1);
    expect(frames[0].view.battle?.opening).toBeUndefined();
    expect(frames[0].view.player.hp).toBe(hp0);

    const beforeAttack = takeSnapshot(g.state);
    frames.length = 0;
    g.act("attack");
    expect(frames.length).toBeGreaterThanOrEqual(2);
    // 타격 줄: 적 체력만 감소, 플레이어 체력은 아직 유지
    expect(frames[0].view.battle!.enemy.hp).toBeLessThan(30);
    expect(frames[0].view.player.hp).toBe(hp0);
    expect(diffFrameFx(beforeAttack, frames[0], 1).enemyDmg).toBeGreaterThan(0);
    expect(diffFrameFx(beforeAttack, frames[0], 1).hpDelta).toBe(0);

    // 적 반격 줄: 피격 발생 시 플레이어 체력 감소가 이 줄에만 반영
    const hurtFrame = frames.find((f, i) => i > 0 && f.view.player.hp < hp0);
    if (hurtFrame) {
      const idx = frames.indexOf(hurtFrame);
      const fx = diffFrameFx(takeSnapshot(frames[idx - 1].view), hurtFrame, 2);
      expect(fx.hpDelta).toBeLessThan(0);
      expect(fx.enemyDmg).toBe(0);
    }
  });
});

describe("시스템 경계 및 이르사·메인·이벤트 4-A 동기화 (09 2·4·5단계)", () => {
  it("길 위 낮→밤 전환 시 시간 줄 → (날씨 줄) → 조우 줄 순으로 각 줄 스냅샷이 분리된다", () => {
    const { g, frames } = startWithFrames(5);
    g.depart("pines");
    g.state.clock = 7; // DAY_STEPS=8: 다음 1걸음에서 8(밤)으로 전환
    const nonWalk = g.state.choices.findIndex((c) => c.kind !== "walk");
    const pick = nonWalk >= 0 ? nonWalk : 0;

    frames.length = 0;
    g.choose(pick);
    expect(frames[0].line).toBe(TIME_TEXT.toNight);
    expect(frames[0].view.clock).toBe(8);
    expect(frames[0].view.battle).toBeNull();
    expect(frames[0].view.event).toBeNull();
    expect(frames[0].view.shop).toBeNull();
    expect(frames[0].view.camp).toBe(false);
  });

  it("여관 취침 후 이르사 전용 장면이 이어지면 취침·날씨 줄은 마을에 유지된 뒤 장면으로 전환되고, 종료 시 마을 복귀 전환 줄이 붙는다", () => {
    const { g, frames } = startWithFrames(3);
    g.state.player.gold = 100;
    g.state.companion = newCompanion("harbor");
    g.state.companion.trust = 12;
    g.state.companion.steps = 140; // stage 1 충족
    mark(g.state.flags, "irsa:s0_fire"); // 다음 여관 장면은 irsa_scene_1

    frames.length = 0;
    g.inn();
    expect(frames[0].view.event).toBeNull();
    const evIdx = frames.findIndex((f) => f.view.event?.id === "irsa_scene_1");
    expect(evIdx).toBeGreaterThan(0);

    // 선택 결과 동안 irsa_scene_1 유지 후 마지막에 마을 복귀 전환 프레임
    frames.length = 0;
    g.answer(0);
    expect(frames[0].view.event?.id).toBe("irsa_scene_1");
    const last = frames[frames.length - 1];
    expect(last.cue?.returnFrame).toBe(true);
    expect(last.view.event).toBeNull();
    expect(last.line).toBe(RETURN_TEXT.town("프로스트비크"));
  });

  it("이르사 모닥불 1장면(irsa_scene_0)은 1번 줄 무룬 → 2번 줄 서리 룬 점멸 → 결과 줄 무룬 → 길 복귀로 전환된다", () => {
    const { g, frames } = startWithFrames(7);
    g.depart("pines");
    g.state.companion = newCompanion("harbor");
    g.state.companion.steps = 15; // FIRST_CAMP_SCENE.steps 충족
    g.state.camp = true;

    frames.length = 0;
    g.rest();
    // 0번 줄: 모닥불 휴식 (camp 유지, 아직 이벤트 아님)
    expect(frames[0].view.camp).toBe(true);
    expect(frames[0].view.event).toBeNull();
    // 이벤트 진입 줄들
    const s0Frames = frames.filter((f) => f.view.event?.id === "irsa_scene_0");
    expect(s0Frames.length).toBe(2);
    expect(s0Frames[0].cue?.irsaRunePulse).toBe(false);
    expect(s0Frames[1].cue?.irsaRunePulse).toBe(true);

    frames.length = 0;
    g.answer(0);
    expect(frames[0].view.event?.id).toBe("irsa_scene_0");
    expect(frames[0].cue?.irsaRunePulse).toBe(false);
    expect(frames[frames.length - 1].cue?.returnFrame).toBe(true);
    expect(frames[frames.length - 1].line).toBe(RETURN_TEXT.road);
  });

  it("메인 m_fallen은 앞 줄 무룬·글자 미습득 → 옛 글자 습득 줄 wordBurst → 이르사 공명 줄 irsaRunePulse 순으로 동기화된다", () => {
    const frames: StoryFrame[] = [];
    const g = newGame(9, "northman", { onFrame: (f) => frames.push(f) });
    g.state.companion = newCompanion("bones");
    const runLike = { state: g.state, p: g.state.player, rng: createRng(9), weatherRng: createRng(9), hooks: { onFrame: (f: StoryFrame) => frames.push(f) } };

    frames.length = 0;
    enterSaga(runLike, "m_fallen");
    expect(frames[0].cue?.irsaRunePulse).toBe(false);
    expect(frames[0].view.flags).not.toContain("letter:fire");

    const letterIdx = frames.findIndex((f) => f.view.flags.includes("letter:fire"));
    expect(letterIdx).toBeGreaterThan(2);
    const letterFx = diffFrameFx(takeSnapshot(frames[letterIdx - 1].view), frames[letterIdx], 1);
    expect(letterFx.wordBurst).toBe(true);

    const irsaFrame = frames.find((f) => f.line.includes("공명"));
    expect(irsaFrame?.cue?.irsaRunePulse).toBe(true);
  });

  it("이벤트 결과가 전투나 숨은 장소로 이어지면 결과 문장 동안 이전 이벤트를 유지한 뒤 다음 줄에서 전환된다", () => {
    const { g, frames } = startWithFrames(12);
    g.depart("harbor" === g.state.at ? "pines" : "harbor");
    const runLike = { state: g.state, p: g.state.player, rng: createRng(12), weatherRng: createRng(12), hooks: { onFrame: (f: StoryFrame) => frames.push(f) } };

    // 숨은 장소 샛길 이벤트 → 결과 문장은 이벤트 유지, 다음 줄부터 던전 진입
    frames.length = 0;
    openEvent(runLike, eventById("path_sunken_light"));
    frames.length = 0;
    g.answer(0);
    expect(frames[0].view.event?.id).toBe("path_sunken_light");
    expect(frames[0].view.dungeon).toBeNull();
    expect(frames[1].view.event).toBeNull();
    expect(frames[1].view.dungeon?.place).toBe("sunken_light");

    // 던전 방 이벤트(전투 없음) → 결과 동안 이벤트 유지, 마지막에 던전 갈림길 복귀 전환 프레임
    const { g: g2, frames: f2 } = startWithFrames(13);
    g2.depart("pines");
    g2.state.dungeon = newDungeon(createRng(13), "pines");
    const run2 = { state: g2.state, p: g2.state.player, rng: createRng(13), weatherRng: createRng(13), hooks: { onFrame: (f: StoryFrame) => f2.push(f) } };
    openEvent(run2, eventById("knight"));
    f2.length = 0;
    g2.answer(1); // 지나간다
    expect(f2[0].view.event?.id).toBe("knight");
    const last2 = f2[f2.length - 1];
    expect(last2.cue?.returnFrame).toBe(true);
    expect(last2.view.event).toBeNull();
    expect(last2.view.dungeon).not.toBeNull();
    expect(last2.line).toBe(RETURN_TEXT.dungeon);
  });
});
