// 장면 칸 도트 그림 고르기: 지금 상태(오프닝·이야기·야영·회관·상점·던전·길·마을)에 맞는 배경과 싸우는 적을 겹친다.
// 07.5 하이브리드 장면(art-scenes.ts)에 등록된 장면은 PNG 배경 + SVG 오버레이로, 미등록 장면은 기존 SVG 로 폴백한다.

import type { GameState } from "../core/state";
import { isNight } from "../core/time";
import { eventById } from "../data/events/registry";
import { sagaScene } from "../data/main";
import { openingScene } from "../data/opening";
import { placeById } from "../data/places";
import { REGIONS } from "../data/regions";
import { dungeonBg } from "./art-dungeon";
import { enemySpriteSvg } from "./art-enemy";
import { wrapSvg } from "./art-parts";
import { roadBg } from "./art-road";
import {
  campOverlay,
  dungeonSceneKey,
  lookupHybridScene,
  ROAD_BG_BY_REGION,
  roadSceneKey,
  roadShopOverlay,
  townSceneKey,
  wrapHybridScene,
} from "./art-scenes";
import { openingBg, sagaBg } from "./art-story";
import { townBg } from "./art-town";

/** 야영 모닥불 장면인가 (일반 야영 + 이르사 모닥불 대화 이벤트 포함) */
function isCampScene(s: GameState): boolean {
  if (s.camp) return true;
  if (s.event) {
    try {
      return eventById(s.event.id).place === "camp";
    } catch {
      return false;
    }
  }
  return false;
}

/** 현재 장면의 짧은 제목 라벨 (상단 .stage-bar 에 표시) */
export function sceneCaption(s: GameState): string {
  if (s.battle) {
    return `${s.battle.chief ? "우두머리 · " : "전투 · "}${s.battle.enemy.name}`;
  }
  if (s.opening) return `서막 · ${openingScene(s.opening.scene).place}`;
  if (s.saga) return `이야기 · ${sagaScene(s.saga.scene).place ?? REGIONS[s.at].town}`;
  if (isCampScene(s)) return `야영 · ${REGIONS[s.here].name}`;
  if (s.hall) return `뼈울타리 · 형제단 회관`;
  if (s.shop) return s.shop.town ? `${REGIONS[s.at].town} · 상점` : `${REGIONS[s.here].name} · 떠돌이 상인`;
  if (s.runeShop) return `${REGIONS[s.at].town} · 룬새김이`;
  if (s.dungeon) {
    const name = s.dungeon.place ? placeById(s.dungeon.place).name : REGIONS[s.dungeon.region].dungeon.name;
    return `던전 · ${name}`;
  }
  if (s.travel) return `길 위 · ${REGIONS[s.here].name}`;
  return `마을 · ${REGIONS[s.at].town}`;
}

function openingHybridKey(scene: string): string {
  if (scene === "hold") return "opening:hold";
  if (scene === "wreck") return "opening:wreck";
  if (scene === "ice") return "opening:ice";
  if (scene === "out") return "opening:out";
  return "dungeon:bones";
}

function sagaHybridKey(scene: string): string {
  if (scene === "m_rumor") return "saga:rumor";
  if (scene === "m_fallen" || scene === "m_choice" || scene === "m_ledger") return "saga:giant_bone";
  return "interior:hall";
}

/** 현재 게임 상태에 맞는 도트 장면 마크업 (하이브리드 PNG+SVG 또는 폴백 SVG) */
export function sceneSvg(s: GameState): string {
  const label = sceneCaption(s);
  const withIrsa = s.companion?.mode === "with" && !s.opening && !s.battle;
  const irsaDown = Boolean(s.companion?.down);
  const night = isNight(s);
  const ctx = { night, showTraveler: !s.battle, withIrsa, irsaDown };

  const battleLayer = s.battle ? enemySpriteSvg(s.battle) : "";
  const stillLayer =
    s.battle?.still && s.battle.still > 0
      ? `<rect x="4" y="4" width="312" height="102" fill="none" stroke="#78c2d4" stroke-width="2" stroke-dasharray="8 6" opacity="0.78"/>`
      : "";
  const extra = `${battleLayer}${stillLayer}`;

  if (s.opening) {
    const hybrid = lookupHybridScene(openingHybridKey(s.opening.scene));
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
    return wrapSvg(`${openingBg(s.opening.scene)}${extra}`, label);
  }
  if (s.saga) {
    const hybrid = lookupHybridScene(sagaHybridKey(s.saga.scene));
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
    return wrapSvg(`${sagaBg(s.saga.scene)}${extra}`, label);
  }
  if (isCampScene(s)) {
    const bgUrl = night ? ROAD_BG_BY_REGION[s.here].night : ROAD_BG_BY_REGION[s.here].day;
    return wrapHybridScene(bgUrl, `${campOverlay(ctx)}${extra}`, label);
  }
  if (s.hall) {
    const hybrid = lookupHybridScene("interior:hall");
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
  }
  if (s.runeShop) {
    const hybrid = lookupHybridScene("interior:rune");
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
  }
  if (s.shop) {
    if (s.shop.town) {
      const hybrid = lookupHybridScene("interior:shop");
      if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
    } else {
      const bgUrl = night ? ROAD_BG_BY_REGION[s.here].night : ROAD_BG_BY_REGION[s.here].day;
      return wrapHybridScene(bgUrl, `${roadShopOverlay(ctx)}${extra}`, label);
    }
  }
  if (s.dungeon) {
    const hybrid = lookupHybridScene(dungeonSceneKey(s.dungeon.region, s.dungeon.place));
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
    return wrapSvg(`${dungeonBg(s.dungeon.region, s.dungeon.place)}${extra}`, label);
  }
  if (s.travel) {
    const hybrid = lookupHybridScene(roadSceneKey(s.here, night));
    if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay(ctx)}${extra}`, label);
    return wrapSvg(`${roadBg(s.here, !s.battle, withIrsa, irsaDown, night)}${extra}`, label);
  }

  const hybrid = lookupHybridScene(townSceneKey(s.at, night));
  if (hybrid) return wrapHybridScene(hybrid.bg, `${hybrid.overlay({ ...ctx, showTraveler: false })}${extra}`, label);
  return wrapSvg(`${townBg(s.at, night)}${extra}`, label);
}
