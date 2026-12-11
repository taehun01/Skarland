// 전 계층(data·content·core·ui)이 공유하는 도메인 식별자와 열거 유니온 타입.

/** 지역 4곳 (docs/world/regions.md, data/regions-defs.ts) */
export type RegionId = "harbor" | "pines" | "bones" | "plateau";

/** 종족 4개 (data/races.ts) */
export type RaceId = "northman" | "halfgiant" | "snowelf" | "wolfblood";

/** 기술 6개 (F4): 무기술, 방어, 파괴, 회복, 기민함, 흥정 */
export type SkillId = "weapon" | "block" | "destruction" | "restoration" | "sneak" | "speech";

/** 룬 3개 (F3) */
export type RuneId = "fire" | "heal" | "frost";

/** 옛 글자 4개 (03 G9) */
export type LetterId = "fire" | "stop" | "blood" | "breath";

/** 옛 글자 엮기 능력 4개 (03 G9) */
export type WeaveId = "shackle" | "boil" | "share" | "still";

/** 아이템 식별자 (정의는 data/items.ts) */
export type ItemId =
  | "potion"
  | "bomb"
  | "smoke"
  | "whetstone"
  | "charm"
  | "heart"
  | "rusty_axe"
  | "iron_sword"
  | "steel_sword"
  | "old_greataxe"
  | "iron_greatsword"
  | "steel_greataxe"
  | "winterbite"
  | "frost_oath"
  | "captain_blade"
  | "thunder_axe"
  | "kiln_hammer"
  | "nameless_sword"
  | "ice_harpoon"
  | "rift_axe"
  | "bar_blade"
  | "worn_furs"
  | "leather"
  | "chainmail"
  | "steel_plate"
  | "grey_cloak"
  | "grave_mail"
  | "keeper_coat"
  | "bone_scale"
  | "feather"
  | "brass_ring"
  | "spice"
  | "wolf_pelt"
  | "bear_pelt"
  | "silver_cup"
  | "trinket"
  | "miner_tools"
  | "grave_ring"
  | "bronze_band"
  | "giant_bone"
  | "white_pelt"
  | "troll_fat"
  | "frost_core"
  | "sealed_letter"
  | "fish_barrel"
  | "herb_bundle"
  | "hild_axe";

/** 눈 날씨 4단계: 맑음(눈 없음) · 잔눈 · 눈보라 · 눈폭풍 */
export type Weather = "clear" | "snow" | "blizzard" | "snowstorm";

/** 던전 방 종류 */
export type RoomKind = "battle" | "event" | "empty" | "shelter" | "chief";

/** 길 위에서 선택지를 고르면 벌어지는 일의 종류 */
export type SceneKind = "battle" | "walk" | "event" | "rest" | "shop" | "dungeon";

/** 장면 싸움에서 고르는 행동 */
type SceneAction = "sneak" | "ambush" | "fight" | "press" | "flee" | "trick" | "spell" | "item";

/** 공격 / 강타 / 방어 / 옛 글자는 턴제 전용, 나머지는 장면 싸움과 공용 */
export type BattleAction = "attack" | "power" | "guard" | "word" | SceneAction;
