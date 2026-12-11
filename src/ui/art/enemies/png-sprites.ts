// 적의 투명 PNG, 장면 좌표계 크기와 배경 밝기에 맞춘 실루엣 보정.

import bandit from "../../../assets/sprites/enemies/bandit.png";
import bear from "../../../assets/sprites/enemies/bear.png";
import bonejoiner from "../../../assets/sprites/enemies/bonejoiner.png";
import collector from "../../../assets/sprites/enemies/collector.png";
import crows from "../../../assets/sprites/enemies/crows.png";
import draugr from "../../../assets/sprites/enemies/draugr.png";
import mimic from "../../../assets/sprites/enemies/mimic.png";
import robber from "../../../assets/sprites/enemies/robber.png";
import rustedKnight from "../../../assets/sprites/enemies/rusted_knight.png";
import smuggler from "../../../assets/sprites/enemies/smuggler.png";
import snowWolf from "../../../assets/sprites/enemies/snow_wolf.png";
import thug from "../../../assets/sprites/enemies/thug.png";
import troll from "../../../assets/sprites/enemies/troll.png";
import wisp from "../../../assets/sprites/enemies/wisp.png";
import wolf from "../../../assets/sprites/enemies/wolf.png";
import barrowLord from "../../../assets/sprites/enemies/barrow_lord.png";
import barrowWarrior from "../../../assets/sprites/enemies/barrow_warrior.png";
import blackBear from "../../../assets/sprites/enemies/black_bear.png";
import boneArmored from "../../../assets/sprites/enemies/bone_armored.png";
import bonemonger from "../../../assets/sprites/enemies/bonemonger.png";
import brandPirate from "../../../assets/sprites/enemies/brand_pirate.png";
import dirtHand from "../../../assets/sprites/enemies/dirt_hand.png";
import drownedSailor from "../../../assets/sprites/enemies/drowned_sailor.png";
import frostCaptain from "../../../assets/sprites/enemies/frost_captain.png";
import frozenSigurd from "../../../assets/sprites/enemies/frozen_sigurd.png";
import icehornTroll from "../../../assets/sprites/enemies/icehorn_troll.png";
import motherBear from "../../../assets/sprites/enemies/mother_bear.png";
import namelessKing from "../../../assets/sprites/enemies/nameless_king.png";
import oldTroll from "../../../assets/sprites/enemies/old_troll.png";
import pirateChief from "../../../assets/sprites/enemies/pirate_chief.png";
import pirateHeir from "../../../assets/sprites/enemies/pirate_heir.png";
import pirateUpstart from "../../../assets/sprites/enemies/pirate_upstart.png";
import ribDraugr from "../../../assets/sprites/enemies/rib_draugr.png";
import riftWisp from "../../../assets/sprites/enemies/rift_wisp.png";
import ropeToralf from "../../../assets/sprites/enemies/rope_toralf.png";
import spadeGunnar from "../../../assets/sprites/enemies/spade_gunnar.png";
import tutDoorward from "../../../assets/sprites/enemies/tut_doorward.png";
import tutKeeper from "../../../assets/sprites/enemies/tut_keeper.png";
import tutSleeper from "../../../assets/sprites/enemies/tut_sleeper.png";
import wolfkinHunter from "../../../assets/sprites/enemies/wolfkin_hunter.png";

// 표시 폭·높이는 PNG 픽셀 크기와 별개다.
type Sprite = readonly [url: string, width: number, height: number, airborneTop?: number];

const ENEMY_SPRITES: Partial<Record<string, Sprite>> = {
  // 일반·오프닝 적
  crows: [crows, 44, 42, 26],
  thug: [thug, 38, 51],
  smuggler: [smuggler, 32, 49],
  wolf: [wolf, 67, 35],
  bear: [bear, 60, 49],
  bandit: [bandit, 44, 50],
  robber: [robber, 41, 50],
  draugr: [draugr, 42, 51],
  collector: [collector, 41, 49],
  snow_wolf: [snowWolf, 67, 36],
  troll: [troll, 59, 57],
  wisp: [wisp, 29, 44, 24],
  bonejoiner: [bonejoiner, 30, 51],
  rusted_knight: [rustedKnight, 41, 54],
  mimic: [mimic, 38, 35],
  tut_sleeper: [tutSleeper, 47, 43],
  tut_doorward: [tutDoorward, 53, 56],
  // 정예·우두머리
  brand_pirate: [brandPirate, 57, 60],
  black_bear: [blackBear, 64, 53],
  bone_armored: [boneArmored, 56, 62],
  icehorn_troll: [icehornTroll, 61, 64],
  pirate_chief: [pirateChief, 49, 62],
  pirate_heir: [pirateHeir, 51, 60],
  pirate_upstart: [pirateUpstart, 58, 61],
  mother_bear: [motherBear, 48, 63],
  barrow_warrior: [barrowWarrior, 59, 59],
  old_troll: [oldTroll, 59, 65],
  frozen_sigurd: [frozenSigurd, 47, 63],
  wolfkin_hunter: [wolfkinHunter, 71, 55],
  frost_captain: [frostCaptain, 44, 62],
  spade_gunnar: [spadeGunnar, 47, 62],
  barrow_lord: [barrowLord, 71, 56],
  dirt_hand: [dirtHand, 32, 60],
  bonemonger: [bonemonger, 57, 57],
  drowned_sailor: [drownedSailor, 53, 59],
  rib_draugr: [ribDraugr, 40, 64],
  nameless_king: [namelessKing, 40, 65],
  rope_toralf: [ropeToralf, 69, 63],
  rift_wisp: [riftWisp, 54, 54, 22],
  tut_keeper: [tutKeeper, 45, 62],
};

export function pngEnemySprite(id: string, cx: number, baseY: number, brightScene: boolean) {
  const sprite = Object.hasOwn(ENEMY_SPRITES, id) ? ENEMY_SPRITES[id] : undefined;
  if (!sprite) throw new Error(`없는 적 스프라이트: ${id}`);
  const [url, width, height, airborneTop] = sprite;
  const topY = airborneTop ?? baseY - height;
  const x = cx - Math.floor(width / 2);
  const pixelWidth = Math.round(width * 0.75);
  const pixelHeight = Math.round(height * 0.75);
  // PNG의 도트 단위로 알파를 밀고 빼서 실루엣 안쪽 경계만 물들인다.
  const edgeId = brightScene ? "enemy-edge-shade" : "enemy-edge-light";
  const offset = brightScene ? -1 : 1;
  const highlightFlock = !brightScene && id === "crows";
  const color = brightScene ? "#0f2216" : highlightFlock ? "#cbe4bf" : "#a7c8a0";
  const opacity = highlightFlock ? 0.72 : 0.58;
  const svg = `
    <defs>
      <filter id="${edgeId}" color-interpolation-filters="sRGB">
        <feOffset in="SourceAlpha" dx="${offset}" dy="${highlightFlock ? 2 : offset}" result="shifted-mask"/>
        <feComposite in="SourceAlpha" in2="shifted-mask" operator="out" result="edge-mask"/>
        <feFlood flood-color="${color}" flood-opacity="${opacity}" result="edge-color"/>
        <feComposite in="edge-color" in2="edge-mask" operator="in" result="edge"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="edge"/></feMerge>
      </filter>
    </defs>
    <svg x="${x}" y="${topY}" width="${width}" height="${height}" viewBox="0 0 ${pixelWidth} ${pixelHeight}" preserveAspectRatio="none">
      <image class="scene-sprite-img" data-sprite="${id}" href="${url}" width="${pixelWidth}" height="${pixelHeight}" filter="url(#${edgeId})"/>
    </svg>`;
  return { topY, width, svg };
}
