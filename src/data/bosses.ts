// 우두머리의 약점 하나와 고유 행동 하나 (05 S3). 공통 틀에서 골라 붙인다. 효과는 core/battle.ts.
// 고유 행동은 몇 턴에 한 번, 한 턴 앞서 문장으로 예고한다. 그 턴에 방어·서리·옛 글자를 쓸 이유가 생긴다.
// 오프닝 배로우 수호자처럼 여기 없는 우두머리는 예고도 약점도 없다.

/** fire: 불꽃 룬·기름 단지가 더 아프다 / frost: 서리에 오래 멈춘다 / ambush: 기습이 더 아프다 / power: 강타가 더 아프다 */
export type Weak = "fire" | "frost" | "ambush" | "power";
/** heavy: 크게 내려친다 / double: 두 번 친다 / summon: 부하를 부른다 / brace: 몸을 굳혀 다음 공격을 버틴다 */
export type Move = "heavy" | "double" | "summon" | "brace";

export interface Boss {
  weak: Weak;
  move: Move;
  /** 싸움이 시작될 때 약점을 넌지시 알려 주는 한 줄 */
  hint: string;
  /** 고유 행동 예고 (없으면 틀의 공통 문장) */
  warn?: string;
  /** 부하 이름 (summon) */
  minion?: string;
}

export const BOSSES: Record<string, Boss> = {
  // ── 던전 우두머리와 뒤를 잇는 자들 ──
  pirate_chief: { weak: "ambush", move: "summon", minion: "졸개", hint: "하랄은 한쪽 팔뿐이라 등 뒤를 돌아보는 게 굼뜨다.", warn: "외팔이 하랄이 휘파람을 길게 분다. 동굴 안쪽에서 발소리가 울린다." },
  pirate_heir: { weak: "power", move: "double", hint: "에길의 갈고리 손은 빠르지만, 묵직한 일격을 받아 낼 몸은 아니다.", warn: "갈고리 에길이 갈고리와 칼을 함께 치켜든다." },
  pirate_upstart: { weak: "fire", move: "summon", minion: "졸개", hint: "새 두목의 외투가 타르에 절어 번들거린다.", warn: "새 두목이 소리친다. \"뭘 보고만 있어!\"" },
  mother_bear: { weak: "frost", move: "heavy", hint: "늙은 곰의 숨이 무겁다. 한 번 멈추면 다시 움직이기 힘들어 보인다.", warn: "늙은 곰이 뒷발로 일어선다. 앞발이 높이 올라간다." },
  barrow_warrior: { weak: "fire", move: "brace", hint: "옛 전사의 수의가 바싹 말라 부스러진다.", warn: "옛 전사가 녹슨 방패를 들어 올려 몸을 웅크린다." },
  old_troll: { weak: "fire", move: "heavy", hint: "늙은 트롤의 털이 떡져 있다. 불이 붙으면 잘 탈 것 같다.", warn: "늙은 트롤이 두 주먹을 깍지 껴 머리 위로 치켜든다." },

  // ── 사슬·숨은 장소·브라더후드 의뢰 ──
  frozen_sigurd: { weak: "fire", move: "heavy", hint: "시구르드의 외투와 수의에 두꺼운 성에가 엉겨 있다. 불길이면 금세 갈라질 것 같다.", warn: "시구르드가 윈터바이트를 머리 위로 끌어올린다. 서리가 날 끝에 뭉친다." },
  wolfkin_hunter: { weak: "frost", move: "double", hint: "베른의 발놀림이 빠르다. 한 번 묶어 두면 오래 갈 것 같다.", warn: "베른이 몸을 낮춘다. 두 다리에 힘이 실린다." },
  frost_captain: { weak: "ambush", move: "brace", hint: "토르스테인은 앞만 본다. 순찰대장답게 정면은 단단하다.", warn: "토르스테인이 방패를 땅에 박고 그 뒤로 몸을 숨긴다." },
  spade_gunnar: { weak: "power", move: "heavy", hint: "기워 입은 사슬옷 이음새가 헐겁다. 묵직하게 치면 뚫릴 것 같다.", warn: "군나르가 삽날을 높이 치켜든다. 무덤을 파듯 내려찍을 기세다." },
  barrow_lord: { weak: "fire", move: "summon", minion: "배로우 드라우거", hint: "배로우 군주의 마른 살이 종잇장 같다.", warn: "배로우 군주가 바닥을 두드린다. 흙 속에서 무언가가 꿈틀댄다." },
  dirt_hand: { weak: "ambush", move: "summon", minion: "도굴꾼", hint: "토레는 부하들만 본다. 제 뒤는 아무도 안 지킨다.", warn: "토레가 손톱 검은 손가락으로 휘파람을 분다." },
  bonemonger: { weak: "frost", move: "brace", hint: "울릭은 몸이 무겁다. 한 번 멈추면 좀처럼 다시 못 움직일 것 같다.", warn: "울릭이 뼈 자루를 앞에 끌어다 놓고 그 뒤에 웅크린다." },
  drowned_sailor: { weak: "fire", move: "double", hint: "선원의 몸에서 고래기름 냄새가 진하게 난다.", warn: "물에 불은 선원이 두 팔을 벌린다. 퉁퉁 부은 손가락이 갈고리처럼 굽는다." },
  rib_draugr: { weak: "fire", move: "heavy", hint: "드라우거의 수의가 바싹 말라 있다.", warn: "드라우거가 낡은 도끼를 두 손으로 쥐고 천천히 끌어올린다." },
  nameless_king: { weak: "power", move: "summon", minion: "옛 시종", hint: "왕의 갑옷은 녹이 슬어 얇다. 세게 치면 갈라질 것 같다.", warn: "이름 없는 왕이 녹슨 홀을 들어 올린다. 어둠 속에서 옛 시종들이 몸을 일으킨다." },

  // ── 메인 이야기 ──
  rope_toralf: { weak: "frost", move: "heavy", hint: "토랄프는 거인 팔뼈가 무거워 한 번 휘두르면 다시 들기까지 오래 걸린다.", warn: "토랄프가 밧줄을 감아쥐고 거인 팔뼈를 크게 돌리기 시작한다." },
  rift_wisp: { weak: "fire", move: "double", hint: "정령의 빛이 흔들린다. 불길 앞에서는 버티지 못할 것 같다.", warn: "정령의 빛이 두 갈래로 갈라진다." },
};
