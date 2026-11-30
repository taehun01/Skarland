// 정예 적 (05 S4). 길에서 드물게 만나는 턴제 상대. 지역마다 하나.
// 이야기 없이 나오되, 길 위 단서가 "강한 기척"으로 바뀌어 미리 알 수 있다. 그 줄을 고르지 않으면 피할 수 있다.
// 우두머리처럼 약점 하나와 고유 행동 하나가 있다 (data/bosses.ts 의 틀). 쓰러뜨리면 좋은 전리품 한 점.
// 숫자는 모두 [임시값].

import type { RegionId } from "../core/types";
import type { Boss } from "./bosses";
import type { EnemyDef } from "./regions";

export interface EliteDef extends EnemyDef, Boss {
  /** 길 위 단서 (강한 기척) */
  sign: string;
  /** 마주쳤을 때 */
  spot: string;
}

/** [임시값] 정예가 나오는 길 싸움의 비율, 나오기 시작하는 레벨, 한 번 만난 뒤 다시 나오기까지 걸음 */
export const ELITE = { chance: 0.05, level: 3, gap: 20 };

export const ELITES: Record<RegionId, EliteDef> = {
  harbor: {
    id: "brand_pirate",
    name: "낙인 찍힌 해적",
    maxHp: 22,
    atk: 6,
    def: 2,
    gold: [10, 16],
    weight: 0,
    weak: "ambush",
    move: "double",
    sign: "갯바위 위에 누가 홀로 서서 바다를 본다. 칼이 둘이다",
    spot: "목에 해적 낙인이 찍힌 사내가 칼 두 자루를 느슨하게 쥐고 있다. 소굴에서도 쫓겨난 자라고 한다.",
    hint: "사내는 바다만 본다. 등 뒤는 아무도 지켜 주지 않는다.",
    warn: "낙인 찍힌 해적이 칼 두 자루를 엇갈려 쥔다.",
  },
  pines: {
    id: "black_bear",
    name: "귀 찢긴 검은 곰",
    maxHp: 26,
    atk: 6,
    def: 1,
    gold: [6, 12],
    weight: 0,
    weak: "fire",
    move: "heavy",
    sign: "나무껍질이 사람 키보다 높은 데까지 할퀴어져 있다",
    spot: "한쪽 귀가 찢긴 검은 곰이 쓰러진 나무 위에 앉아 있다. 벌목꾼들이 이름 대신 귀로 부르는 놈이다.",
    hint: "곰의 털이 송진에 엉겨 뭉쳐 있다. 불이 닿으면 잘 붙을 것 같다.",
    warn: "검은 곰이 뒷발로 일어선다. 찢긴 귀가 뒤로 젖혀진다.",
  },
  bones: {
    id: "bone_armored",
    name: "거인 뼈 갑옷의 망자",
    maxHp: 24,
    atk: 5,
    def: 3,
    gold: [8, 14],
    weight: 0,
    weak: "power",
    move: "brace",
    sign: "무거운 것이 끌린 자국이 고분 쪽에서 길까지 이어져 있다",
    spot: "거인 갈비뼈를 깎아 두른 망자가 천천히 길을 막아선다. 어느 고분에서 나왔는지 아무도 모른다.",
    hint: "뼈 갑옷은 단단하지만 이음매가 낡았다. 묵직하게 치면 금이 갈 것 같다.",
    warn: "망자가 뼈 갑옷 속으로 몸을 웅크린다.",
  },
  plateau: {
    id: "icehorn_troll",
    name: "얼음뿔 트롤",
    maxHp: 25,
    atk: 6,
    def: 2,
    gold: [8, 14],
    weight: 0,
    weak: "frost",
    move: "summon",
    minion: "새끼 트롤",
    sign: "눈 위에 큰 발자국과 작은 발자국이 뒤섞여 있다",
    spot: "이마에 얼음이 뿔처럼 엉겨 붙은 트롤이 눈 속에서 몸을 일으킨다. 뒤쪽 눈더미가 꿈틀거린다.",
    hint: "트롤은 이미 몸이 반쯤 얼어 있다. 서리가 닿으면 한참 못 움직일 것 같다.",
    warn: "얼음뿔 트롤이 뒤쪽 눈더미를 향해 길게 운다.",
  },
};

export const ELITE_IDS = new Set(Object.values(ELITES).map((e) => e.id));
