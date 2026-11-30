// 장면 칸 도트 그림 고르기 (A2): 지금 상태(오프닝·이야기·야영·회관·상점·던전·길·마을)에 맞는 배경과 싸우는 적을 겹친다.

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
import { roadBg, campBg, roadShopBg } from "./art-road";
import { openingBg, sagaBg } from "./art-story";
import { townBg, townShopBg, runeShopBg, hallBg } from "./art-town";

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

/** 현재 게임 상태에 맞는 도트 장면 SVG */
export function sceneSvg(s: GameState): string {
  let bg = "";
  const label = sceneCaption(s);
  const withIrsa = s.companion?.mode === "with" && !s.opening && !s.battle;
  const irsaDown = Boolean(s.companion?.down);
  const night = isNight(s);

  if (s.opening) {
    bg = openingBg(s.opening.scene);
  } else if (s.saga) {
    bg = sagaBg(s.saga.scene);
  } else if (isCampScene(s)) {
    bg = campBg(s.here, withIrsa, irsaDown, night);
  } else if (s.hall) {
    bg = hallBg();
  } else if (s.runeShop) {
    bg = runeShopBg();
  } else if (s.shop) {
    bg = s.shop.town ? townShopBg() : roadShopBg(s.here, night);
  } else if (s.dungeon) {
    bg = dungeonBg(s.dungeon.region, s.dungeon.place);
  } else if (s.travel) {
    bg = roadBg(s.here, !s.battle, withIrsa, irsaDown, night);
  } else {
    bg = townBg(s.at, night);
  }

  const battleLayer = s.battle ? enemySpriteSvg(s.battle) : "";
  const stillLayer =
    s.battle?.still && s.battle.still > 0
      ? `<rect x="4" y="4" width="312" height="102" fill="none" stroke="#8fd4ff" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>`
      : "";

  return wrapSvg(`${bg}${battleLayer}${stillLayer}`, label);
}
