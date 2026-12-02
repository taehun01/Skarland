// 고정 장소 (03 G3 사슬, G5 숨은 장소, G6 형제단 의뢰). 무작위 던전과 달리 방과 우두머리, 보상이 정해져 있다.
// - 길 위: 조건(표식)이 맞으면 그 지역 걸음마다 단서 하나가 늘 붙는다 (속이지 않는다, core/choices.ts).
// - 숨은 장소(hidden): 길 위에 단서가 붙지 않는다. 길 위 샛길 이벤트로 찾고(found:<id>), 그 뒤로는 마을 지도의
//   "알려진 곳"에서 곁길로 다녀온다. 다 보면(done) 다시 가도 사연·보상 없이 평범한 적이 조금 있는 빈 곳이다.
// - 방: 차례대로 지난다. 방마다 후보 장면(data/events/ 의 place: "scene") 중 표식이 맞는 첫 것이 벌어진다.
// - 우두머리: 후보 중 표식이 맞는 첫 것. sneak 이면 아직 나를 못 봤다 (기습 가능). 없으면 마지막 방 뒤에 바로 보상.
// - 끝: 우두머리를 쓰러뜨리면 보상과 표식(done), 그리고 끝 장면(ending)이 있으면 그것까지 보고 나온다.
// - 도중에 나가거나 우두머리에게서 달아나면 아무것도 남지 않고, 다시 올 수 있다.
// 숫자는 모두 [임시값]. 처리하는 쪽은 core/dungeon.ts, core/play-dungeon.ts.

import { meets, type FlagCond } from "../core/flags";
import type { RegionId, EnemyDef } from "./regions";
import { eventById } from "./events/registry";
import type { EventDef } from "./events/types";
import type { ItemId } from "./items";
import type { LetterId } from "./letters";

export interface PlaceChief extends FlagCond {
  enemy: EnemyDef;
  intro: readonly string[];
  won: string;
  /** 아직 나를 못 봤다 (기습할 수 있다. 우두머리라 몰래 지나갈 수는 없다) */
  sneak?: boolean;
}

export interface PlaceDef extends FlagCond {
  id: string;
  name: string;
  region: RegionId;
  /** 길 위 단서 */
  hint: string;
  enter: readonly string[];
  /** 방마다 후보 장면 id. 표식이 맞는 첫 것 (맞는 게 없으면 마지막 것) */
  rooms: readonly (readonly string[])[];
  /** 어느 이야기 방 뒤에 곁가지를 붙이나 (0은 입구). */
  branches?: readonly (readonly [after: number, kind: "empty" | "shelter"])[];
  /** 후보 우두머리. 표식이 맞는 첫 것 (맞는 게 없으면 마지막 것). 비었으면 지키는 것이 없다 */
  chiefs: readonly PlaceChief[];
  reward: { gold: number; item?: ItemId };
  /** 숨은 장소 (03 G5): 길 위 단서 없이 마을 지도의 알려진 곳에서 간다 */
  hidden?: true;
  /** 보상이 우두머리 뒤 궤짝에 들어 있다 (보상 글이 "궤짝을 열었다"가 된다) */
  chest?: true;
  /** 우두머리를 쓰러뜨리면 남는 표식 */
  done: readonly string[];
  /** 우두머리를 쓰러뜨리면 일지의 지난 일에 남는 줄 */
  log: string;
  /** 우두머리 뒤 끝 장면 id */
  ending?: string;
  /** 우두머리 뒤 고정 장면 틀(data/main.ts)의 첫 장면 id. ending 대신 쓴다 (메인 이야기, 03 G8) */
  saga?: string;
  /** 흠집 난 거인 뼈에 읽을 글자가 있다 (03 G9). 첫 장을 마친 뒤 아직 못 읽었으면, 다 본 뒤 다시 와도 scene 장면이 먼저 나온다 */
  letter?: { id: LetterId; scene: string };
}

/** 소금 창고 두목 */
const KNUT: EnemyDef = { id: "smuggler_boss", name: "밀수꾼 두목 크누트", maxHp: 20, atk: 6, def: 1, gold: [8, 14], weight: 0 };
// [임시값] 사슬 우두머리는 크누트와 같은 세기, 형제단 의뢰는 단이 오를수록 조금씩 세다, 숨은 장소를 지키는 것은 조금 약하다
const BERN: EnemyDef = { id: "wolfkin_hunter", name: "늑대혈족 사냥꾼 베른", maxHp: 20, atk: 6, def: 1, gold: [6, 12], weight: 0 };
const THORSTEIN: EnemyDef = { id: "frost_captain", name: "순찰대장 토르스테인", maxHp: 21, atk: 6, def: 1, gold: [6, 12], weight: 0 };
const GUNNAR: EnemyDef = { id: "spade_gunnar", name: "삽날 군나르", maxHp: 20, atk: 6, def: 1, gold: [8, 14], weight: 0 };
const BARROW_LORD: EnemyDef = { id: "barrow_lord", name: "깨어난 봉분 주인", maxHp: 18, atk: 5, def: 2, gold: [6, 10], weight: 0 };
const TORE: EnemyDef = { id: "dirt_hand", name: "흙손 토레", maxHp: 21, atk: 6, def: 1, gold: [8, 14], weight: 0 };
const ULRIK: EnemyDef = { id: "bonemonger", name: "뼈 장수 울릭", maxHp: 23, atk: 6, def: 2, gold: [10, 16], weight: 0 };
const DROWNED: EnemyDef = { id: "drowned_sailor", name: "물에 불은 선원", maxHp: 15, atk: 5, def: 1, gold: [4, 8], weight: 0 };
const RIB_DEAD: EnemyDef = { id: "rib_draugr", name: "갈비 굴의 망자", maxHp: 16, atk: 5, def: 2, gold: [4, 8], weight: 0 };
const NAMELESS: EnemyDef = { id: "nameless_king", name: "이름 없는 왕", maxHp: 19, atk: 6, def: 2, gold: [6, 12], weight: 0 };
// [임시값] 메인 첫 장 스토리 보스 (03 G8): 사슬 우두머리와 같은 힘에 체력만 한 단 많다
const TORALF: EnemyDef = { id: "rope_toralf", name: "밧줄손 토랄프", maxHp: 28, atk: 6, def: 2, gold: [10, 16], weight: 0 };
const RIFT_WISP: EnemyDef = { id: "rift_wisp", name: "두개골에 깃든 얼음 정령", maxHp: 12, atk: 8, def: 0, gold: [6, 10], weight: 0 };

export const PLACES: readonly PlaceDef[] = [
  {
    // 서리항 첫 사슬 "귀한 집 살림 궤짝"의 끝 (docs/world/story-chains.md). 토르발에게 길을 들어야 나온다
    id: "salt_store",
    name: "버려진 소금 창고",
    region: "harbor",
    needs: ["chest:torval"],
    without: ["chest:done"],
    hint: "해안 길에서 버려진 소금 창고로 빠지는 샛길",
    enter: [
      "샛길 끝, 파도에 반쯤 먹힌 소금 창고가 있다. 지붕이 내려앉았는데 안쪽에서 불빛이 샌다.",
      "토르발이 말한 곳이다.",
    ],
    rooms: [
      ["salt_gate_threat", "salt_gate_paid", "salt_gate_lied"],
      ["salt_irsa"],
    ],
    branches: [[1, "empty"], [2, "shelter"]],
    chiefs: [
      {
        needs: ["chest:lied"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 궤짝 더미 앞에 덩치 큰 사내가 도끼를 쥐고 서 있다. 처음부터 이쪽을 보고 있었다.",
          "\"영주 사람이라고? 저울 영감은 속아도 나는 안 속아. 영감이 사람을 보내 미리 알려 줬거든.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        needs: ["chest:threat"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 횃불을 셋이나 밝혀 둔 방에 덩치 큰 사내가 도끼를 어깨에 걸치고 서 있다.",
          "\"저울 영감 멱살을 잡았다며. 그 손 구경 좀 하자.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        enemy: KNUT,
        sneak: true,
        intro: [
          "가장 안쪽, 덩치 큰 사내가 등을 돌리고 앉아 장부에 무언가 적고 있다. 도끼는 궤짝에 기대 두었다.",
          "아직 이쪽을 못 봤다.",
        ],
        won: "크누트가 장부 위로 무너진다. 잉크병이 엎어져 숫자들이 번진다.",
      },
    ],
    reward: { gold: 20, item: "saltfang" },
    chest: true,
    done: ["chest:done"],
    log: "버려진 소금 창고에서 크누트를 쓰러뜨리고 이르사를 다시 만났다.",
    ending: "salt_end",
  },

  // ── 솔그늘 사슬 "사람을 무는 늑대" (docs/world/story-chains.md). 시그리드에게 길을 들어야 나온다 ──
  {
    id: "resin_lodge",
    name: "검은 송진 움막",
    region: "pines",
    needs: ["biter:sigrid"],
    without: ["biter:done"],
    hint: "솔숲 깊이 검은 송진 움막으로 빠지는 샛길",
    enter: [
      "샛길이 끝나는 곳에 송진으로 이음매를 메운 통나무 움막이 있다. 송진이 오래되어 벽이 검다.",
      "시그리드가 말한 곳이다. 움막 둘레의 눈에 늑대 발자국과 사람 발자국이 뒤섞여 있다.",
    ],
    rooms: [["resin_gate_mob", "resin_gate_paid", "resin_gate_promised"], ["resin_den"]],
    branches: [[1, "shelter"]],
    chiefs: [
      {
        needs: ["biter:mob"],
        enemy: BERN,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 사냥칼을 쥐고 서 있다. 바깥의 횃불 소리를 다 들었다는 얼굴이다.",
          "\"불을 들고 오면 늑대도 사람도 똑같이 이빨을 드러내지.\" 베른의 눈이 노랗게 번득인다.",
        ],
        won: "베른이 무릎을 꿇는다. 사냥칼이 손에서 떨어진다.",
      },
      {
        needs: ["biter:paid"],
        enemy: BERN,
        sneak: true,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 등을 돌리고 앉아 사냥칼을 갈고 있다. 해 질 녘 사냥을 나설 참이다.",
          "아직 이쪽을 못 봤다.",
        ],
        won: "베른이 숫돌 위로 쓰러진다. 사냥칼이 손에서 떨어진다.",
      },
      {
        enemy: BERN,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 이쪽을 보고 서 있다. 칼은 뽑지 않았다.",
          "\"시그리드가 보낸 사람이군. 덫길을 피해 온 걸 보니.\" 그가 천천히 칼을 뽑는다. \"말로 끝날 일이면 좋겠지만, 나는 이제 내 말을 못 믿어.\"",
        ],
        won: "베른이 무릎을 꿇는다. 사냥칼이 손에서 떨어진다.",
      },
    ],
    reward: { gold: 20, item: "grey_cloak" },
    done: ["biter:done"],
    log: "검은 송진 움막에서 사람을 무는 늑대, 베른을 쓰러뜨렸다.",
    ending: "biter_end",
  },

  // ── 하얀 고원 사슬 "얼음 속의 옛 순찰대". 회그니에게 길을 들어야 나온다 ──
  {
    id: "weeping_wall",
    name: "울음 빙벽 얼음굴",
    region: "plateau",
    needs: ["patrol:hogni"],
    without: ["patrol:done"],
    hint: "빙하 끝 울음 빙벽으로 빠지는 샛길",
    enter: [
      "빙하 끝, 높다란 얼음 벽이 바람을 받아 낮게 운다. 사람 목소리 같다.",
      "회그니가 말한 곳이다. 벽 밑동에 얼음굴 입구가 검게 벌어져 있다.",
    ],
    rooms: [["ww_gate_greedy", "ww_gate_sold", "ww_gate_promised"], ["ww_hall"]],
    branches: [[1, "shelter"], [2, "empty"]],
    chiefs: [
      {
        needs: ["patrol:greedy"],
        enemy: THORSTEIN,
        intro: [
          "가장 안쪽, 얼음 기둥 하나가 갈라지며 털가죽을 두른 사내가 걸어 나온다. 수염에 서리가 엉겨 있다.",
          "\"봉급 상자를 찾나.\" 목소리가 얼음 벽에서 울린다. \"열두 명이 지키고 있다. 이제 열셋이다.\"",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
      {
        needs: ["patrol:sold"],
        enemy: THORSTEIN,
        intro: [
          "가장 안쪽, 얼음 기둥 하나가 갈라지며 털가죽을 두른 사내가 걸어 나온다. 수염에 서리가 엉겨 있다.",
          "\"교대인가.\" 그가 대검을 든다. \"아니군. 교대는 오지 않았지. 사십 년 동안.\"",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
      {
        enemy: THORSTEIN,
        sneak: true,
        intro: [
          "가장 안쪽, 얼음 기둥 속에서 털가죽을 두른 사내가 등을 돌린 채 걸어 나온다. 얼음이 그의 둘레만 녹아 있다.",
          "순찰을 도는 것처럼 천천히 걸음을 옮긴다. 아직 이쪽을 못 봤다.",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
    ],
    reward: { gold: 15, item: "frost_oath" },
    done: ["patrol:done"],
    log: "울음 빙벽에서 옛 순찰대장 토르스테인을 잠재웠다.",
    ending: "ww_end",
  },

  // ── 뼈의 골짜기 사슬 "과부의 반지". 오드에게 길을 들어야 나온다 ──
  {
    id: "crow_hill",
    name: "까마귀 언덕 움막",
    region: "bones",
    needs: ["grave:odd"],
    without: ["grave:done"],
    hint: "까마귀 언덕의 도굴꾼 움막으로 빠지는 샛길",
    enter: [
      "까마귀 떼가 앉은 언덕 비탈에, 봉분을 반쯤 파고 들어앉힌 움막이 있다. 문 옆에 삽이 줄지어 기대 서 있다.",
      "오드가 말한 곳이다.",
    ],
    rooms: [["ch_gate_threat", "ch_gate_lied", "ch_gate_promised"], ["ch_loot"]],
    branches: [[1, "empty"]],
    chiefs: [
      {
        needs: ["grave:threat"],
        enemy: GUNNAR,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 날을 갈아 세운 삽을 어깨에 메고 기다리고 있다.",
          "\"관목수 녀석이 꼬마를 보냈더군. 영주한테 이른다고? 무덤 흙은 영주 앞에서도 말이 없어.\"",
        ],
        won: "군나르가 제가 판 흙더미 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
      {
        needs: ["grave:lied"],
        enemy: GUNNAR,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 장물 자루를 뒤적이다 고개를 든다.",
          "\"오드가 보낸 손님이라고? 오드는 손님을 보낸 적이 없어.\" 그가 삽을 집어 든다.",
        ],
        won: "군나르가 제가 판 흙더미 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
      {
        enemy: GUNNAR,
        sneak: true,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 장물 자루를 베고 코를 골고 있다. 오드 말대로 낮에는 잔다.",
          "삽은 팔이 닿는 곳에 있다. 아직 깨지 않았다.",
        ],
        won: "군나르가 장물 자루 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
    ],
    reward: { gold: 15, item: "grave_mail" },
    done: ["grave:done"],
    log: "까마귀 언덕 움막에서 도굴꾼 삽날 군나르를 쓰러뜨렸다.",
    ending: "ch_end",
  },

  // ── 고분지기 형제단 의뢰 셋 (03 G6). 회관에서 받으면 뼈의 골짜기 길에 단서가 붙는다 ──
  {
    id: "seven_stones",
    name: "일곱 돌 봉분",
    region: "bones",
    needs: ["brother:trial"],
    without: ["brother:trial_done"],
    hint: "남쪽 능선의 일곱 돌 봉분으로 빠지는 샛길",
    enter: ["능선 위, 선 돌 일곱 개가 봉분 하나를 둘러싸고 있다. 하나는 쓰러져 있다.", "아슬라크가 지켜 내라던 봉분이다. 바람 한 점 없는데 봉분의 마른풀이 떨린다."],
    rooms: [["ss_ring"], ["ss_rising"]],
    branches: [[1, "shelter"]],
    chiefs: [
      {
        enemy: BARROW_LORD,
        intro: ["봉분 꼭대기 흙이 갈라지고, 녹슨 관을 쓴 망자가 천천히 몸을 일으킨다.", "제 무덤을 지키러 온 이를 알아보지 못한다. 산 것은 모두 도둑이다."],
        won: "봉분 주인이 제 무덤 위로 무너지고, 흙이 다시 그 위를 덮는다.",
      },
    ],
    reward: { gold: 15 },
    done: ["brother:trial_done"],
    log: "일곱 돌 봉분에서 깨어난 망자를 눕히고 형제단 시험을 마쳤다.",
  },
  {
    id: "robber_camp",
    name: "삽자루 골 야영지",
    region: "bones",
    needs: ["brother:t2"],
    without: ["brother:t2_done"],
    hint: "삽자루 골 도굴꾼 야영지로 빠지는 샛길",
    enter: ["골짜기 바닥에 천막 여남은 채가 모여 있다. 천막마다 삽이 꽂혀 있고, 모닥불 연기에 흙냄새가 섞인다.", "아슬라크가 말한 흙손 토레의 무리다."],
    rooms: [["rc_edge"], ["rc_boy"]],
    branches: [[1, "shelter"], [2, "empty"]],
    chiefs: [
      {
        needs: ["brother:t2_fire"],
        enemy: TORE,
        intro: ["불붙은 천막 사이로 손톱 밑이 검은 사내가 걸어 나온다. 두 손에 곡괭이를 하나씩 쥐었다.", "\"형제단 개가 불까지 놓는군. 좋아. 흙은 불도 덮지.\""],
        won: "토레가 곡괭이를 놓친다. 무리가 사방으로 흩어진다.",
      },
      {
        enemy: TORE,
        sneak: true,
        intro: ["가장 큰 천막 안, 손톱 밑이 검은 사내가 껴묻거리를 늘어놓고 값을 매기고 있다.", "아직 이쪽을 못 봤다."],
        won: "토레가 껴묻거리 위로 쓰러진다. 무리가 사방으로 흩어진다.",
      },
    ],
    reward: { gold: 25 },
    done: ["brother:t2_done"],
    log: "삽자루 골에서 도굴꾼 무리를 흩고 흙손 토레를 쓰러뜨렸다.",
  },
  {
    id: "bone_market",
    name: "울릭의 뼈 창고",
    region: "bones",
    needs: ["brother:t3"],
    without: ["brother:t3_done"],
    hint: "골짜기 어귀 울릭의 뼈 창고로 빠지는 샛길",
    enter: ["골짜기 어귀에 수레 셋이 드나드는 큰 창고가 있다. 문틈으로 누런 뼈가 보인다.", "아슬라크가 말한 뼈 장수 울릭의 창고다. 뼈 수집꾼 몇이 문 앞에서 침을 뱉는다."],
    rooms: [["bm_tent"], ["bm_pile"]],
    branches: [[1, "empty"]],
    chiefs: [
      {
        enemy: ULRIK,
        intro: ["창고 가장 안쪽, 털외투를 두른 뚱뚱한 사내가 저울 앞에서 일어선다. 손가락마다 반지가 끼워져 있다.", "\"형제단이 장사를 막겠다고? 뼈는 땅에 묻혀 있으면 아무 값도 안 나가.\" 수집꾼들이 칼을 뽑는다."],
        won: "울릭이 뼈 더미 위로 나동그라진다. 수집꾼들이 수레를 버리고 달아난다.",
      },
    ],
    reward: { gold: 30 },
    done: ["brother:t3_done"],
    log: "울릭의 뼈 창고에서 뼈 수집꾼들을 쫓아냈다.",
  },

  // ── 숨은 장소 (03 G5). 길 위 샛길 이벤트로 찾고, 마을 지도의 알려진 곳에서 간다 ──
  {
    id: "sunken_light",
    name: "가라앉은 등대",
    region: "harbor",
    hidden: true,
    hint: "가라앉은 등대로 가는 곁길",
    enter: ["썰물에 드러난 돌길 끝, 반쯤 바다에 잠긴 등대가 기울어 서 있다.", "문은 파도에 떨어져 나갔다. 안쪽 계단이 위로 감겨 올라간다."],
    rooms: [["sl_stairs"], ["sl_lamp"]],
    chiefs: [],
    reward: { gold: 10, item: "keeper_coat" },
    done: ["place:sunken_light"],
    log: "가라앉은 등대에서 마지막까지 불을 지킨 등대지기를 보았다.",
  },
  {
    id: "gull_cave",
    name: "갈매기 바위 해식굴",
    region: "harbor",
    hidden: true,
    hint: "갈매기 바위 해식굴로 가는 곁길",
    enter: ["갈매기 똥으로 하얀 바위 밑, 파도가 판 굴이 있다. 굴 안쪽에 배 한 척이 이물부터 처박혀 있다.", "뱃전에 글자가 반쯤 남아 있다. '회색 갈매기'."],
    rooms: [["gc_wreck"]],
    chiefs: [
      {
        enemy: DROWNED,
        sneak: true,
        intro: ["선장실 문 앞, 물에 불어 허옇게 부푼 선원 하나가 문을 등지고 서 있다. 아직도 당번을 서는 것처럼.", "아직 이쪽을 못 봤다."],
        won: "선원이 젖은 갑판에 무너진다. 선장실 문이 저절로 삐걱 열린다.",
      },
    ],
    reward: { gold: 12, item: "captain_blade" },
    done: ["place:gull_cave"],
    log: "갈매기 바위 해식굴에서 '회색 갈매기'의 선장실을 열었다.",
  },
  {
    id: "struck_pine",
    name: "벼락 맞은 신목",
    region: "pines",
    hidden: true,
    hint: "벼락 맞은 신목으로 가는 곁길",
    enter: ["숲 한가운데, 하늘까지 닿을 것 같던 소나무가 위에서부터 둘로 갈라져 있다. 갈라진 자리가 검게 그을었다.", "가지마다 뼈 방울이 매달려 있다. 사냥꾼들의 신목이다."],
    rooms: [["sp_heart"]],
    chiefs: [],
    reward: { gold: 6, item: "thunder_axe" },
    done: ["place:struck_pine"],
    log: "벼락 맞은 신목에서 사냥꾼들이 바친 도끼를 뽑았다.",
  },
  {
    id: "kiln",
    name: "숯쟁이 가마터",
    region: "pines",
    hidden: true,
    hint: "숯쟁이 가마터로 가는 곁길",
    enter: ["숲이 끊긴 빈터에 흙가마 셋이 웅크리고 있다. 모두 식었다. 재 위에 눈이 얇게 앉았다.", "가마 옆에 작은 집 한 채. 굴뚝에 연기가 없다."],
    rooms: [["kl_yard"], ["kl_house"]],
    chiefs: [],
    reward: { gold: 8, item: "kiln_hammer" },
    done: ["place:kiln"],
    log: "숯쟁이 가마터에서 떠난 숯쟁이의 망치를 찾았다.",
  },
  {
    id: "rib_hollow",
    name: "거인 갈비 굴",
    region: "bones",
    hidden: true,
    hint: "거인 갈비 굴로 가는 곁길",
    enter: ["땅에서 솟은 거인 갈비뼈 몇 대가 지붕처럼 휘어 굴을 이룬다. 안은 어둡고 차다.", "뼈와 뼈 사이에 오래된 무덤 자리가 하나 있다."],
    rooms: [["rh_rib"]],
    chiefs: [
      {
        enemy: RIB_DEAD,
        intro: ["무덤 자리의 흙이 들썩이더니, 뼛조각을 엮은 조끼를 입은 망자가 기어 나온다.", "갈비뼈 지붕 아래가 제 집이라는 듯 길을 막아선다."],
        won: "망자가 갈비뼈 기둥에 기대 무너진다. 조끼만 남는다.",
      },
    ],
    reward: { gold: 12, item: "bone_scale" },
    done: ["place:rib_hollow"],
    letter: { id: "blood", scene: "rh_letter" },
    log: "거인 갈비 굴에서 흠집 난 거인 뼈 아래 잠든 망자를 눕혔다.",
  },
  {
    id: "nameless_king",
    name: "이름 없는 왕의 봉분",
    region: "bones",
    hidden: true,
    hint: "이름 없는 왕의 봉분으로 가는 곁길",
    enter: ["다른 봉분보다 갑절은 큰 봉분이 홀로 서 있다. 둘레에 선 돌이 모두 안쪽으로 쓰러졌다.", "입구 돌문에 이름을 새겼던 자리가 있다. 누가 정으로 긁어냈다."],
    rooms: [["nk_door"], ["nk_bone"]],
    chiefs: [
      {
        enemy: NAMELESS,
        intro: ["거인 뼈를 베고 누웠던 망자가 일어난다. 관은 썼는데 얼굴이 없다. 누가 얼굴까지 긁어 갔다.", "말없이 검을 뽑는다. 이름을 묻는 것 같기도 하다."],
        won: "이름 없는 왕이 거인 뼈 위로 다시 눕는다. 이번에는 오래 잘 것이다.",
      },
    ],
    reward: { gold: 15, item: "nameless_sword" },
    done: ["place:nameless_king"],
    log: "이름 없는 왕의 봉분에서 이름이 지워진 왕을 다시 눕혔다.",
  },
  {
    id: "ice_lake",
    name: "얼어붙은 호수의 오두막",
    region: "plateau",
    hidden: true,
    hint: "얼어붙은 호수의 오두막으로 가는 곁길",
    enter: ["오로라 아래 넓은 호수가 통째로 얼어 있다. 호수 한가운데 낚시 오두막 하나가 눈에 반쯤 묻혀 있다.", "오두막 문이 안쪽에서 빗장이 걸려 있다."],
    rooms: [["il_hut"]],
    chiefs: [],
    reward: { gold: 8, item: "ice_harpoon" },
    done: ["place:ice_lake"],
    log: "얼어붙은 호수의 오두막에서 마지막 고기를 기다리던 낚시꾼을 보았다.",
  },
  {
    id: "skull_rift",
    name: "빙하 틈의 거인 두개골",
    region: "plateau",
    hidden: true,
    hint: "빙하 틈의 거인 두개골로 가는 곁길",
    enter: ["빙하가 갈라진 틈 아래로 내려가자, 얼음 속에 집채만 한 두개골이 박혀 있다. 눈구멍 하나로 사람이 드나들 만하다.", "눈구멍 안쪽에서 푸른 빛이 느리게 일렁인다."],
    rooms: [["sr_skull"]],
    chiefs: [
      {
        enemy: RIFT_WISP,
        sneak: true,
        intro: ["두개골 안쪽, 푸른 냉기가 사람 모양으로 뭉쳐 박힌 도끼 둘레를 맴돈다.", "아직 이쪽을 못 봤다."],
        won: "냉기가 흩어진다. 두개골 안이 한결 따뜻하다.",
      },
    ],
    reward: { gold: 12, item: "rift_axe" },
    done: ["place:skull_rift"],
    letter: { id: "breath", scene: "sr_letter" },
    log: "빙하 틈의 거인 두개골에서 박혀 있던 도끼를 뽑았다.",
  },

  // ── 메인 첫 장 (03 G8, data/main.ts). 아슬라크에게 길을 들어야 나온다. 끝 장면은 고정 장면 틀 ──
  {
    id: "knee_barrow",
    name: "무릎뼈 고분",
    region: "bones",
    needs: ["main:aslak"],
    without: ["main:barrow"],
    hint: "골짜기 비탈의 무릎뼈 고분으로 빠지는 샛길",
    enter: [
      "샛길 끝, 둥근 봉분 하나가 골짜기를 내려다본다. 봉분 한쪽이 무릎처럼 불룩 솟았다.",
      "입구 돌문이 옆으로 밀려나 있다. 땅에 밧줄 끈 자국이 두 줄로 나 있다. 뼈잇는 자들이 먼저 왔다.",
    ],
    rooms: [["kb_gate"], ["kb_hall"], ["kb_knee"]],
    branches: [[1, "shelter"], [2, "empty"]],
    chiefs: [
      {
        needs: ["main:quiet"],
        enemy: TORALF,
        sneak: true,
        intro: [
          "안쪽 방에서 어깨가 넓은 사내가 걸어 나온다. 한 손에 감아쥔 밧줄 끝에 거인 팔뼈가 끌려온다. 뼈마디마다 쇠못과 가죽끈이 박혀 있다. 반쯤 맞춘 팔이다.",
          "사내는 무릎뼈 쪽만 본다. 아직 이쪽을 못 봤다.",
        ],
        won: "토랄프가 무릎을 꿇는다. 밧줄이 손에서 풀리고, 거인 팔뼈가 바닥에 무너지며 쇠못 몇 개가 튀어 나간다.",
      },
      {
        needs: ["main:ambush"],
        enemy: TORALF,
        sneak: true,
        intro: [
          "긁는 소리가 구덩이 바로 위에서 멈춘다. 어깨가 넓은 사내가 밧줄 끝에 거인 팔뼈를 매달고 서 있다. 뼈마디마다 쇠못과 가죽끈이 박혀 있다. 반쯤 맞춘 팔이다.",
          "\"누가 지렛대를 건드렸어?\" 사내가 무릎뼈 둘레를 둘러본다. 발밑은 보지 않는다.",
        ],
        won: "토랄프가 무릎을 꿇는다. 밧줄이 손에서 풀리고, 거인 팔뼈가 바닥에 무너지며 쇠못 몇 개가 튀어 나간다.",
      },
      {
        enemy: TORALF,
        intro: [
          "안쪽 방에서 어깨가 넓은 사내가 걸어 나온다. 밧줄 끝에 거인 팔뼈가 끌려온다. 뼈마디마다 쇠못과 가죽끈이 박혀 있다. 반쯤 맞춘 팔이다.",
          "\"형제단이 사람을 샀나.\" 사내가 밧줄을 두 손에 감는다. 팔뼈가 바닥에서 들린다. \"뼈잇는 자들의 토랄프다. 이 팔에 맞으면 너도 뼈만 남는다.\"",
        ],
        won: "토랄프가 무릎을 꿇는다. 밧줄이 손에서 풀리고, 거인 팔뼈가 바닥에 무너지며 쇠못 몇 개가 튀어 나간다.",
      },
    ],
    reward: { gold: 25 },
    done: ["main:barrow"],
    log: "무릎뼈 고분에서 뼈잇는 자들의 부두목 토랄프를 쓰러뜨렸다.",
    saga: "m_fallen",
  },
];

export function placeById(id: string): PlaceDef {
  const p = PLACES.find((x) => x.id === id);
  if (!p) throw new Error(`없는 장소: ${id}`);
  return p;
}

/** 지금 표식으로 region 길에 단서가 붙는 장소들 (숨은 장소는 빠진다) */
export function placesOn(region: RegionId, flags: readonly string[]): PlaceDef[] {
  return PLACES.filter((p) => p.region === region && !p.hidden && meets(p, flags));
}

/** 숨은 장소를 찾았다는 표식 */
export const foundFlag = (id: string) => `found:${id}`;

/** region 마을에서 곁길로 갈 수 있는 알려진 숨은 장소들 */
export function knownPlaces(region: RegionId, flags: readonly string[]): PlaceDef[] {
  return PLACES.filter((p) => p.hidden && p.region === region && flags.includes(foundFlag(p.id)));
}

/** 이 장소를 다 봤나 (우두머리를 쓰러뜨렸거나 끝까지 봤다) */
export function placeDone(place: PlaceDef, flags: readonly string[]): boolean {
  return place.done.every((f) => flags.includes(f));
}

/** 방 n(0부터)에서 벌어질 장면 */
export function placeRoom(place: PlaceDef, n: number, flags: readonly string[]): EventDef {
  const ids = place.rooms[n];
  const id = ids.find((x) => meets(eventById(x), flags)) ?? ids[ids.length - 1];
  return eventById(id);
}

export function placeChief(place: PlaceDef, flags: readonly string[]): PlaceChief | undefined {
  return place.chiefs.find((c) => meets(c, flags)) ?? place.chiefs[place.chiefs.length - 1];
}
