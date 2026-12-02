// 적마다 다른 싸움 장면 (05 S2): 넷째 고를 거리와 맞섰을 때의 결과 글, 그리고 상태 묘사를 가르는 적 종류(FOE_KINDS).
// 넷째 줄은 세 틀 중 하나다 (docs/systems/combat.md):
// - cost(대가형): 무언가를 낸다. 낼 수 없으면 보이되 고를 수 없다. 늘 통하지는 않는다.
// - check(판정형): 기술로 판정한다. 그 기술이 오른다.
// - cond(조건형): 룬·종족·이르사·형제단 자리가 있어야 보인다.
// 같은 숫자 틀(약함·단단함·유리대포)이던 적은 이 줄과 결과 글로 가른다. 숫자는 모두 [임시값].

import type { RaceId } from "./races";
import type { RuneId } from "./runes";
import type { SkillId } from "../core/skills";
import type { ItemId } from "./items";

export type TrickKind = "cost" | "check" | "cond";

export interface Trick {
  kind: TrickKind;
  label: string;
  /** 대가형이 내는 것 (조건형도 룬을 쓰면 마력을 낸다) */
  pay?: { gold?: number; item?: ItemId; st?: number; mp?: number };
  /** 판정형: 이 기술로 판정하고 이 기술이 오른다 */
  skill?: SkillId;
  /** 조건형: 이것이 있어야 보인다 */
  needs?: { race?: RaceId; rune?: RuneId; irsa?: true; rank?: number };
  /** 깔끔히 될 확률 (판정형은 기술이 시작값보다 오른 1당 perSkill 을 더한다) */
  base: number;
  perSkill?: number;
  /** 밀릴 확률 (나머지는 "됐지만 다침") */
  pushed: number;
  /** won: 쓰러뜨린 것으로 친다 (골드·전리품·처치 의뢰). passed: 싸움 없이 지나간다 (보상 없음) */
  end: "won" | "passed";
  /** 다침 대신 골드를 잃는다 (흥정이 반쯤 통함) */
  hurtGold?: number;
  text: { clean: string; hurt: string; pushed: string };
}

export interface Foe {
  trick: Trick;
  /** 맞섰을 때 결과 글 (없으면 공통 글) */
  fight: { clean: string; hurt: string; pushed: string };
}

export const FOES: Record<string, Foe> = {
  // ── 서리항: 바다 ──
  crows: {
    trick: {
      kind: "cost",
      label: "동전 몇 닢을 흩뿌린다",
      pay: { gold: 3 },
      base: 0.8,
      pushed: 0.1,
      end: "passed",
      text: {
        clean: "동전이 자갈 위에서 반짝이자 까마귀 떼가 한꺼번에 내려앉는다. 그 틈에 지나간다.",
        hurt: "까마귀 떼가 동전으로 몰려가다 몇 마리가 되돌아와 얼굴을 할퀸다. 그래도 길은 열렸다.",
        pushed: "동전은 본 체도 않는다. 까마귀 떼가 검은 날개를 펼치며 덮쳐 온다.",
      },
    },
    fight: {
      clean: "팔을 휘두르자 까마귀들이 깍깍대며 흩어진다. 남은 몇 마리는 날이 떨궜다.",
      hurt: "부리와 발톱이 사방에서 쪼아 댄다. 겨우 떼를 흩었을 때는 손등이 피투성이다.",
      pushed: "까마귀 떼가 눈앞을 새카맣게 덮는다. 아무것도 보이지 않는다.",
    },
  },
  thug: {
    trick: {
      kind: "check",
      label: "통행세를 깎아 본다",
      skill: "speech",
      base: 0.35,
      perSkill: 0.02,
      pushed: 0.2,
      end: "passed",
      hurtGold: 8,
      text: {
        clean: "\"이 길에 세를 받는다고? 브란 감독관이 알면 좋아하겠네.\" 깡패가 침을 뱉고 비켜선다.",
        hurt: "말이 길어지자 깡패가 손바닥을 내민다. 결국 동전 몇 닢을 쥐여 주고 지나간다.",
        pushed: "\"말이 많네.\" 깡패가 대답 대신 주먹부터 날린다.",
      },
    },
    fight: {
      clean: "깡패의 주먹이 허공을 가른다. 그 팔을 잡아 부두 기둥에 처박았다.",
      hurt: "깡패는 맞아도 물러서지 않는다. 몇 번을 주고받고서야 무릎을 꿇린다.",
      pushed: "깡패가 어깨로 들이받는다. 젖은 널빤지 위에서 발이 미끄러진다.",
    },
  },
  smuggler: {
    trick: {
      kind: "cond",
      label: "이르사가 밀수꾼 은어를 건넨다",
      needs: { irsa: true },
      base: 0.75,
      pushed: 0.1,
      end: "passed",
      text: {
        clean: "이르사가 손가락 셋을 접어 보이며 낮게 몇 마디 한다. 밀수꾼이 칼을 내리고 바위 뒤로 사라진다.",
        hurt: "밀수꾼이 반쯤 믿는 눈치로 칼끝을 겨눈 채 물러난다. 지나가다 팔뚝을 한 번 긁혔다.",
        pushed: "\"그 말 쓰던 놈들은 다 잡혀갔어.\" 밀수꾼이 이르사를 밀치고 달려든다.",
      },
    },
    fight: {
      clean: "밀수꾼의 칼은 빠르지만 가볍다. 한 번 막고, 한 번 베어 끝냈다.",
      hurt: "얇은 칼날이 몇 번이나 옷을 가른다. 쓰러뜨렸을 때 소매가 붉게 젖어 있다.",
      pushed: "밀수꾼의 칼이 생각보다 깊이 들어왔다. 피가 손을 타고 흐른다.",
    },
  },

  // ── 솔그늘: 숲 ──
  wolf: {
    trick: {
      kind: "cond",
      label: "늑대혈족의 눈으로 마주 노려본다",
      needs: { race: "wolfblood" },
      base: 0.75,
      pushed: 0.1,
      end: "passed",
      text: {
        clean: "늑대가 당신 눈을 들여다보더니 귀를 눕힌다. 꼬리를 말고 숲으로 물러난다.",
        hurt: "늑대가 머뭇거리다 한 번 물고 달아난다. 이빨 자국이 얕다.",
        pushed: "굶주림이 두려움을 이겼다. 늑대가 낮게 으르렁대며 달려든다.",
      },
    },
    fight: {
      clean: "늑대가 목을 노리고 뛰어오른다. 그 배 밑으로 날을 밀어 넣었다.",
      hurt: "늑대가 다리를 물고 놓지 않는다. 떼어 냈을 때는 종아리가 찢겨 있다.",
      pushed: "늑대가 몸을 날려 당신을 눈 위에 넘어뜨린다.",
    },
  },
  bear: {
    trick: {
      kind: "check",
      label: "엎드려 죽은 척한다",
      skill: "sneak",
      base: 0.4,
      perSkill: 0.025,
      pushed: 0.25,
      end: "passed",
      text: {
        clean: "숨을 죽이고 엎드린다. 곰이 코를 대고 킁킁대다 흥미를 잃고 돌아선다.",
        hurt: "곰이 앞발로 몇 번 굴려 보고서야 떠난다. 등이 욱신거린다.",
        pushed: "숨이 새어 나왔다. 곰이 으르렁대며 앞발을 치켜든다.",
      },
    },
    fight: {
      clean: "곰이 일어서는 순간 가슴이 드러났다. 망설이지 않았다.",
      hurt: "곰의 앞발이 방패째 당신을 후려친다. 몇 번을 버티고서야 곰이 쓰러진다.",
      pushed: "곰이 일어선다. 키가 두 배다. 앞발 한 번에 몸이 날아간다.",
    },
  },
  bandit: {
    trick: {
      kind: "cost",
      label: "골드 주머니를 던져 준다",
      pay: { gold: 12 },
      base: 0.7,
      pushed: 0.2,
      end: "passed",
      text: {
        clean: "도적이 주머니를 받아 무게를 가늠하더니 길을 비킨다. \"다음에도 이렇게 착하게 굴어.\"",
        hurt: "도적이 주머니를 챙기고도 지나가는 등에 칼등을 한 번 휘두른다. 웃음소리가 따라온다.",
        pushed: "도적이 주머니를 챙기고 히죽 웃는다. \"나머지도 내놔.\" 칼이 다시 올라간다.",
      },
    },
    fight: {
      clean: "도적이 나무 뒤에서 뛰쳐나온다. 기다리던 쪽은 당신이었다.",
      hurt: "도적은 더러운 수를 쓴다. 흙을 뿌리고, 발을 걸고, 칼을 휘두른다. 그래도 끝은 났다.",
      pushed: "도적이 흙을 한 줌 뿌린다. 눈이 따갑다. 칼날이 뺨을 스친다.",
    },
  },

  // ── 뼈의 골짜기: 뼈 ──
  robber: {
    trick: {
      kind: "cond",
      label: "고분지기 형제단의 이름을 댄다",
      needs: { rank: 1 },
      base: 0.8,
      pushed: 0.1,
      end: "passed",
      text: {
        clean: "형제단 이름이 나오자 도굴꾼의 낯빛이 하얘진다. 삽을 버리고 달아난다.",
        hurt: "도굴꾼이 달아나며 삽을 휘둘러 길을 튼다. 팔에 멍이 든다.",
        pushed: "\"형제단이 뭐? 여긴 아무도 안 봐.\" 도굴꾼이 삽날을 세운다.",
      },
    },
    fight: {
      clean: "도굴꾼의 삽은 무겁고 느리다. 휘두르기 전에 끝났다.",
      hurt: "삽날이 어깨를 스친다. 흙투성이로 뒹군 끝에 도굴꾼을 눕힌다.",
      pushed: "도굴꾼이 판 구덩이에 발이 빠졌다. 삽날이 내려온다.",
    },
  },
  draugr: {
    trick: {
      kind: "cond",
      label: "불꽃 룬을 횃불처럼 들이댄다",
      needs: { rune: "fire" },
      pay: { mp: 5 },
      base: 0.75,
      pushed: 0.1,
      end: "won",
      text: {
        clean: "불꽃 룬이 타오르자 망자의 마른 살이 불쏘시개처럼 번진다. 재만 남는다.",
        hurt: "불길에 휩싸인 망자가 마지막으로 한 번 휘두른다. 그리고 무너진다.",
        pushed: "룬불이 망자의 젖은 수의에 막혀 꺼진다. 퀭한 눈이 당신을 본다.",
      },
    },
    fight: {
      clean: "망자의 낡은 뼈가 날에 맞아 부서진다. 다시 일어나지 않는다.",
      hurt: "망자는 아픔을 모른다. 팔이 떨어져도 덤빈다. 머리를 떨군 뒤에야 멈춘다.",
      pushed: "망자의 손이 목을 움켜쥔다. 얼음장처럼 차고, 돌처럼 세다.",
    },
  },
  collector: {
    trick: {
      kind: "cost",
      label: "거인 뼈 조각을 넘겨준다",
      pay: { item: "giant_bone" },
      base: 0.85,
      pushed: 0.05,
      end: "passed",
      text: {
        clean: "뼈 수집꾼이 뼈 조각을 받아 무게를 달아 보고 고개를 끄덕인다. 더는 볼일이 없다는 듯 돌아선다.",
        hurt: "수집꾼이 뼈를 낚아채며 칼끝으로 당신을 밀어낸다. 손등이 베였다.",
        pushed: "\"이것뿐이야? 더 있겠지.\" 수집꾼이 칼을 뽑는다.",
      },
    },
    fight: {
      clean: "수집꾼이 뼈 자루를 내려놓기도 전에 끝났다.",
      hurt: "수집꾼은 뼈 자루를 지키려 미친 듯이 휘두른다. 겨우 떼어 놓는다.",
      pushed: "수집꾼이 무거운 뼈를 휘두른다. 갈비뼈가 울린다.",
    },
  },

  // ── 하얀 고원: 빙하 ──
  snow_wolf: {
    trick: {
      kind: "cost",
      label: "눈보라 속으로 내달린다",
      pay: { st: 5 },
      base: 0.65,
      pushed: 0.2,
      end: "passed",
      text: {
        clean: "눈보라가 발자국을 지운다. 뒤돌아보니 하얀 그림자가 길을 잃고 서성인다.",
        hurt: "늑대가 한참을 따라붙다 발꿈치를 물고서야 떨어진다.",
        pushed: "눈에 발이 빠졌다. 하얀 그림자가 바로 등 뒤에 있다.",
      },
    },
    fight: {
      clean: "눈 속에서 튀어 오른 늑대를 그대로 받아 쳤다.",
      hurt: "하얀 털이 눈과 구분되지 않는다. 몇 번이나 물리고서야 쓰러뜨린다.",
      pushed: "늑대가 눈보라 속에서 나타났다 사라진다. 어디서 올지 모른다.",
    },
  },
  troll: {
    trick: {
      kind: "cost",
      label: "기름 단지에 불을 붙여 던진다",
      pay: { item: "bomb" },
      base: 0.75,
      pushed: 0.1,
      end: "won",
      text: {
        clean: "불붙은 기름이 트롤의 털에 옮겨붙는다. 트롤이 울부짖으며 눈밭을 뒹굴다 멈춘다.",
        hurt: "불길 속에서 트롤이 마지막 힘으로 달려든다. 한 대 맞고 나서야 쓰러진다.",
        pushed: "단지가 빗나가 눈 속에서 꺼진다. 트롤이 이빨을 드러낸다.",
      },
    },
    fight: {
      clean: "트롤의 상처가 아물기 전에 다시, 또다시 베었다. 이윽고 움직이지 않는다.",
      hurt: "베어도 베어도 살이 아문다. 지칠 대로 지쳐서야 트롤이 쓰러진다.",
      pushed: "트롤의 주먹이 바위처럼 떨어진다. 귀가 울린다.",
    },
  },
  wisp: {
    trick: {
      kind: "cond",
      label: "눈요정 옛말로 달랜다",
      needs: { race: "snowelf" },
      base: 0.75,
      pushed: 0.1,
      end: "passed",
      text: {
        clean: "낮게 옛말을 읊자 정령의 빛이 잦아든다. 얼음 조각처럼 흩어져 바람에 실려 간다.",
        hurt: "정령이 흩어지며 찬 기운을 한 번 뿜는다. 손끝이 얼얼하다.",
        pushed: "옛말이 끝나기도 전에 정령이 날카로운 얼음을 뿌린다.",
      },
    },
    fight: {
      clean: "정령의 빛 한가운데를 갈랐다. 얼음 가루가 반짝이며 흩어진다.",
      hurt: "얼음 조각이 살을 파고든다. 정령을 흩었을 때는 손이 곱아 칼자루가 잘 잡히지 않는다.",
      pushed: "정령이 찬 숨을 뿜는다. 살갗이 하얗게 얼어붙는다.",
    },
  },

  // ── 이야기 적 ──
  bonejoiner: {
    trick: {
      kind: "check",
      label: "치유 룬의 빛으로 이음매를 푼다",
      skill: "restoration",
      pay: { mp: 5 },
      base: 0.35,
      perSkill: 0.03,
      pushed: 0.2,
      end: "won",
      text: {
        clean: "치유 룬의 빛이 닿자 밧줄로 이은 뼈마디가 스르르 풀린다. 뼈잇는 자가 제 뼈 무더기에 깔려 쓰러진다.",
        hurt: "이음매가 반쯤 풀린 채로 뼈잇는 자가 덤빈다. 한 대 맞고서야 뼈가 무너져 내린다.",
        pushed: "빛이 밧줄에 막힌다. 뼈잇는 자가 비틀거리며 다가온다.",
      },
    },
    fight: {
      clean: "밧줄로 이은 뼈 팔이 휘둘리기 전에 이음매를 끊었다.",
      hurt: "끊어도 다시 묶는다. 몇 번을 끊고서야 뼈잇는 자가 무너진다.",
      pushed: "거인 뼈를 이은 팔이 옆구리를 후려친다.",
    },
  },
  rusted_knight: {
    trick: {
      kind: "check",
      label: "녹슨 이음매를 노린다",
      skill: "weapon",
      base: 0.35,
      perSkill: 0.025,
      pushed: 0.25,
      end: "won",
      text: {
        clean: "투구와 흉갑 사이, 녹이 슬어 벌어진 틈에 날을 꽂았다. 기사가 무릎부터 무너진다.",
        hurt: "틈을 찾는 사이 녹슨 칼이 두 번 내려온다. 세 번째에 틈이 열렸다.",
        pushed: "날이 녹슨 판금에 미끄러진다. 기사의 칼이 천천히 올라간다.",
      },
    },
    fight: {
      clean: "기사는 느리다. 녹이 관절을 붙들고 있다. 그 틈을 놓치지 않았다.",
      hurt: "녹슨 판금은 그래도 판금이다. 몇 번이고 날이 튕긴다. 끝내 쓰러뜨렸지만 팔이 저리다.",
      pushed: "녹슨 칼이 무겁게 떨어진다. 막은 팔이 저려 온다.",
    },
  },
  mimic: {
    trick: {
      kind: "check",
      label: "뚜껑 위에 올라타 짓누른다",
      skill: "block",
      base: 0.35,
      perSkill: 0.025,
      pushed: 0.25,
      end: "won",
      text: {
        clean: "뚜껑 위로 몸을 던져 짓눌렀다. 안에서 이빨 가는 소리가 나다 멎는다.",
        hurt: "뚜껑이 들썩일 때마다 이빨이 다리를 문다. 끝내 경첩이 부러진다.",
        pushed: "뚜껑이 튕겨 오르며 당신을 내던진다. 이빨이 줄지어 번득인다.",
      },
    },
    fight: {
      clean: "벌어진 뚜껑 안쪽, 혀 같은 것에 날을 꽂았다. 상자가 다시 그냥 상자가 된다.",
      hurt: "이빨이 칼날을 물고 놓지 않는다. 비틀어 빼내고 다시 찌른다. 손이 피투성이다.",
      pushed: "상자가 뛰어오른다. 이빨이 무릎을 문다.",
    },
  },
};

/** 적 종류: 짐승 / 사람 / 망자 / 정령·트롤. 상태 묘사만 가른다 */
export type EnemyKind = "beast" | "human" | "undead" | "frost";

/** 적 id → 종류 (data/regions.ts, data/places.ts, data/opening.ts 의 id). 없는 id 는 사람으로 본다 */
export const FOE_KINDS: Record<string, EnemyKind> = {
  crows: "beast",
  wolf: "beast",
  bear: "beast",
  snow_wolf: "beast",
  mother_bear: "beast",
  draugr: "undead",
  rusted_knight: "undead",
  mimic: "beast",
  barrow_warrior: "undead",
  barrow_lord: "undead",
  drowned_sailor: "undead",
  frost_captain: "undead",
  nameless_king: "undead",
  rib_draugr: "undead",
  tut_sleeper: "undead",
  tut_doorward: "undead",
  tut_keeper: "undead",
  wisp: "frost",
  rift_wisp: "frost",
  troll: "frost",
  old_troll: "frost",
};
