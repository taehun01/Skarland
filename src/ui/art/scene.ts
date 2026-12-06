// 장면 칸 도트 그림 고르기: 지금 상태(오프닝·이야기·야영·여관·회관·상점·던전·길·마을)에 맞는 하이브리드 PNG 배경 + 오버레이와 적을 겹친다.

import type { GameState } from "../../core/state";
import type { FrameCue } from "../../core/timeline";
import { isNight } from "../../core/explore/time";
import { eventById } from "../../data/events/registry";
import { sagaScene } from "../../data/main";
import { openingScene } from "../../data/opening";
import { placeById } from "../../data/places";
import { REGIONS } from "../../data/regions";
import { enemySpriteSvg } from "./enemies/enemy";
import {
  campSceneKey,
  dungeonSceneKey,
  lookupHybridScene,
  roadSceneKey,
  roadShopSceneKey,
  townSceneKey,
  wrapHybridScene,
} from "./scenes/registry";

function eventPlaceOf(s: GameState): string | null {
  if (!s.event) return null;
  try {
    return eventById(s.event.id).place;
  } catch {
    return null;
  }
}

/** 야영 모닥불 장면인가 (일반 야영 + 이르사 모닥불 전용 장면 포함) */
function isCampScene(s: GameState): boolean {
  return s.camp || eventPlaceOf(s) === "camp";
}

/** 여관 안 이르사 전용 장면(또는 재합류 대화)인가 */
function isInnIrsaScene(s: GameState): boolean {
  return eventPlaceOf(s) === "inn";
}

/** 이르사의 서리 룬이 겉으로 번져 오르는 특수 장면인가 (평소 외형에는 룬 미노출) */
const IRSA_RUNE_EVENTS = new Set(["irsa_scene_0", "irsa_scene_2", "irsa_scene_4", "irsa_scene_5", "hoar_end", "bro_irsa_lore"]);

function isIrsaRunePulseScene(s: GameState): boolean {
  if (s.event && IRSA_RUNE_EVENTS.has(s.event.id)) return true;
  if (s.saga?.scene === "m_fallen" && s.companion?.mode === "with") return true;
  return false;
}

/** 현재 장면의 짧은 제목 라벨 (상단 .stage-bar 에 표시) */
function sceneCaption(s: GameState, cue?: FrameCue): string {
  if (cue?.placeLabel) return cue.placeLabel;
  if (s.battle && cue?.enemy !== "hidden") {
    return `${s.battle.chief ? "우두머리 · " : "전투 · "}${s.battle.enemy.name}`;
  }
  if (s.opening) return `서막 · ${openingScene(s.opening.scene).place}`;
  if (s.saga) return `이야기 · ${sagaScene(s.saga.scene).place ?? REGIONS[s.at].town}`;
  if (isInnIrsaScene(s)) return `여관 · ${REGIONS[s.at].inn}`;
  if (isCampScene(s)) return `야영 · ${REGIONS[s.here].name}`;
  if (s.hall) return `본베일 · 브라더후드 회관`;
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

/** 현재 게임 상태에 맞는 하이브리드 도트 장면 마크업 */
export function sceneSvg(s: GameState, cue?: FrameCue): string {
  const label = sceneCaption(s, cue);
  const innIrsa = isInnIrsaScene(s);
  const withIrsa = (s.companion?.mode === "with" || innIrsa) && !s.opening && !s.battle;
  const irsaDown = Boolean(s.companion?.down);
  const irsaRunePulse = cue?.irsaRunePulse !== undefined ? cue.irsaRunePulse : isIrsaRunePulseScene(s);
  const night = isNight(s);
  const ctx = { night, weather: s.weather, showTraveler: !s.battle, withIrsa, irsaDown, irsaRunePulse };

  const showBattle = Boolean(s.battle && cue?.enemy !== "hidden");
  const stillLayer =
    showBattle && s.battle?.still && s.battle.still > 0
      ? `<rect x="4" y="4" width="312" height="102" fill="none" stroke="#78c2d4" stroke-width="2" stroke-dasharray="8 6" opacity="0.78"/>`
      : "";

  let key: string;
  let overlayCtx = ctx;
  if (cue?.sceneKey) key = cue.sceneKey;
  else if (s.opening) key = openingHybridKey(s.opening.scene);
  else if (s.saga) key = sagaHybridKey(s.saga.scene);
  else if (innIrsa) key = "inn:irsa";
  else if (isCampScene(s)) key = s.event?.id === "irsa_scene_5" && !s.travel ? "inn:irsa" : campSceneKey(night);
  else if (s.hall) key = "interior:hall";
  else if (s.runeShop) key = "interior:rune";
  else if (s.shop) key = s.shop.town ? "interior:shop" : roadShopSceneKey(night);
  else if (s.dungeon) key = dungeonSceneKey(s.dungeon.region, s.dungeon.place);
  else if (s.travel) key = roadSceneKey(s.here, night);
  else {
    key = townSceneKey(s.at, night);
    overlayCtx = { ...ctx, showTraveler: false };
  }

  const hybrid = lookupHybridScene(key);
  const battleLayer = showBattle && s.battle ? enemySpriteSvg(s.battle, key.endsWith(":day")) : "";
  return wrapHybridScene(hybrid.bg, `${hybrid.overlay(overlayCtx)}${battleLayer}${stillLayer}`, label);
}
