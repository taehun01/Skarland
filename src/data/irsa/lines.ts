// 이르사의 핵심 대사(서리피 룬 전투 협공·상태·경고·떠남·마을 행동·상태줄).
// 길·날씨·던전·4마을 한마디는 ./ambient.ts, 이벤트 반응은 ./reactions.ts, 모닥불·여관 전용 장면 6개는 ./camp.ts·./scenes-late.ts.
// 단계별 배열은 [0: 공범, 1: 파트너, 2: 내 편, 3: 유일한 온기] 순서다 (core/world/companion.ts stageOf).
// 목소리 기준: 무심하고 담백한 관찰자 톤의 자연스러운 반말("너" 호칭). 과도한 다정함·비꼼·도발·허세·연애/사랑 표현 금지.

import { josa } from "../../content/format";

type DrainFn = (enemy: string, dmg: number, allyHeal: number, selfHeal: number) => string;
type BindBreakFn = (enemy: string) => string;
type BindWeakFn = (enemy: string, dmg: number) => string;
type SceneDrainFn = (enemy: string, allyHeal: number, selfHeal: number) => string;
type SceneDrainSelfFn = (enemy: string, selfHeal: number) => string;
type SceneBindFn = (enemy: string) => string;

function drainTail(dmg: number, allyHeal: number, selfHeal: number): string {
  const parts = [`적 체력 -${dmg}`];
  if (allyHeal > 0) parts.push(`체력 +${allyHeal}`);
  if (selfHeal > 0) parts.push(`이르사 체력 +${selfHeal}`);
  return `<span class="dim">[${parts.join(" · ")}]</span>`;
}

function sceneDrainTail(allyHeal: number, selfHeal: number): string {
  const parts: string[] = [];
  if (allyHeal > 0) parts.push(`체력 +${allyHeal}`);
  if (selfHeal > 0) parts.push(`이르사 체력 +${selfHeal}`);
  return parts.length ? ` <span class="dim">[${parts.join(" · ")}]</span>` : "";
}

export const IRSA_TEXT = {
  name: "이르사",
  /** 길 위 한마디가 말만 있을 때 앞에 붙는다 */
  speaks: "이르사가 담담하게 말한다.",

  /** ① 서리피 룬 — 생기 흡수 (턴제 협공: 냉기 피해 + 자신·주인공 소량 회복) */
  drain: [
    (e, d, ah, sh) => `이르사의 손끝에서 청록빛 서리 룬이 혈관처럼 번쩍인다. ${e}의 온기가 빠져나와 옅은 김으로 흩어진다. ${drainTail(d, ah, sh)}`,
    (e, d, ah, sh) => `이르사가 서리 룬을 뻗어 ${josa(e, "을/를")} 얼린다. "가만히 있어. 온기 좀 빌릴게." ${drainTail(d, ah, sh)}`,
    (e, d, ah, sh) => `"숨 돌려." 이르사의 서리 룬이 ${e}의 생기를 끌어당겨 이쪽으로 흘려보낸다. ${drainTail(d, ah, sh)}`,
    (e, d, ah, sh) => `청록빛 룬이 ${josa(e, "을/를")} 감싼다. "식은 기운은 내가 가져갈게. 넌 버텨." 빼앗긴 온기가 스며든다. ${drainTail(d, ah, sh)}`,
  ] as readonly [DrainFn, DrainFn, DrainFn, DrainFn],

  /** ② 서리피 룬 — 서리 속박 (강적 예고 턴 방해: 빙결) */
  frostBindBreak: [
    (e) => `이르사가 바닥에 서리 룬을 긋는다. 얼음 가시가 치솟아 ${e}의 움직임을 그대로 묶는다.`,
    (e) => `"그대로 두면 안 되지." 이르사가 서리 속박을 펼치자 ${josa(e, "이/가")} 빙판에 발이 묶여 멈춘다.`,
    (e) => `"지금이야, 묶었어." 청록빛 서리 사슬이 ${josa(e, "을/를")} 감싸며 큰 동작을 끊는다.`,
    (e) => `이르사가 반 박자 앞서 서리 속박을 꽂아 넣는다. "먼저 치게 둘 순 없지." ${josa(e, "이/가")} 그대로 얼어붙는다.`,
  ] as readonly [BindBreakFn, BindBreakFn, BindBreakFn, BindBreakFn],

  /** ② 서리피 룬 — 서리 속박 (위기 시 적 공격 약화) */
  frostBindWeak: [
    (e, d) => `이르사가 서리 룬으로 ${e}의 팔을 얼려 기세를 꺾는다. <span class="dim">[적 체력 -${d}]</span>`,
    (e, d) => `"물러나." 이르사의 서리 속박이 ${e}의 발밑을 얼려 다음 일격을 둔하게 만든다. <span class="dim">[적 체력 -${d}]</span>`,
    (e, d) => `"무리하지 마." 청록빛 서리가 ${josa(e, "을/를")} 감아 돌며 공격 기세를 깎아 낸다. <span class="dim">[적 체력 -${d}]</span>`,
    (e, d) => `이르사가 망설임 없이 서리 속박을 펼친다. "여기서 밀릴 순 없지." ${e}의 몸이 둔하게 굳는다. <span class="dim">[적 체력 -${d}]</span>`,
  ] as readonly [BindWeakFn, BindWeakFn, BindWeakFn, BindWeakFn],

  /** 장면 싸움 협공 — 생기 흡수 (주인공 회복 포함) */
  sceneDrain: [
    (e, ah, sh) => `이르사가 ${e}에게서 빼앗은 온기를 흘려보낸다.${sceneDrainTail(ah, sh)}`,
    (_e, ah, sh) => `이르사의 서리 룬이 옅게 빛난다. "조금 덜 아플 거야."${sceneDrainTail(ah, sh)}`,
    (e, ah, sh) => `"우리 몫은 챙겨야지." 이르사가 ${e}의 생기를 끌어와 상처를 식혀 준다.${sceneDrainTail(ah, sh)}`,
    (_e, ah, sh) => `청록빛 룬이 스치며 서늘한 기운이 감돈다. "숨 골라. 아직 갈 길이 남았잖아."${sceneDrainTail(ah, sh)}`,
  ] as readonly [SceneDrainFn, SceneDrainFn, SceneDrainFn, SceneDrainFn],

  /** 장면 싸움 협공 — 생기 흡수 (이르사만 회복) */
  sceneDrainSelf: [
    (e, sh) => `이르사가 ${e}의 온기를 끌어와 제 숨을 고른다. <span class="dim">[이르사 체력 +${sh}]</span>`,
    (e, sh) => `이르사의 서리 룬이 ${e}의 온기를 거둬들인다. "내 몫만 좀 챙겼어." <span class="dim">[이르사 체력 +${sh}]</span>`,
    (e, sh) => `청록빛 룬이 옅게 스친다. "난 괜찮아. ${e} 쪽에서 조금 빼 왔어." <span class="dim">[이르사 체력 +${sh}]</span>`,
    (_e, sh) => `이르사가 손끝의 서리를 털어 낸다. "숨 좀 돌렸어. 계속 가자." <span class="dim">[이르사 체력 +${sh}]</span>`,
  ] as readonly [SceneDrainSelfFn, SceneDrainSelfFn, SceneDrainSelfFn, SceneDrainSelfFn],

  /** 장면 싸움 협공 — 밀림 시 서리 속박으로 피해 경감 */
  sceneBind: [
    (e) => `이르사가 서리 룬으로 ${e}의 발밑을 얼려 충격을 덜어 낸다.`,
    (e) => `"조심해." 이르사의 서리 속박이 ${e}의 기세를 반쯤 꺾는다.`,
    (e) => `이르사가 재빨리 서리 룬을 세워 ${e}의 앞을 막는다. "빈틈은 내가 막아 줄게."`,
    (e) => `"잠깐 뒤로 빠져." 청록빛 서리가 솟아 ${e}의 일격을 크게 늦춘다.`,
  ] as readonly [SceneBindFn, SceneBindFn, SceneBindFn, SceneBindFn],

  /** 적이 이르사를 쳤다 */
  hit: (enemy: string, dmg: number) => `${josa(enemy, "이/가")} 이르사를 노렸다. <span class="dim">[이르사 체력 -${dmg}]</span>`,
  down: "이르사가 한 손으로 눈바닥을 짚으며 무릎을 꿇는다.",
  /** 쓰러진 채 싸움이 끝났다 */
  rise: "싸움이 끝나자 이르사가 천천히 숨을 고르며 일어난다. \"…괜찮아. 걷는 데는 문제없어.\" 다만 룬을 더 쓸 힘은 없어 보인다.",
  /** 여관에서 쉬고 다시 거들 수 있다 */
  rested: "이르사도 여관에서 한숨 돌렸다. 룬의 냉기가 다시 피부 아래로 차분하게 가라앉아 있다.",

  /** 신뢰가 낮아져 하는 경고 두 번 */
  warn: [
    "이르사가 걸음을 멈추고 담담히 바라본다. \"같이 다니기로 한 건 나지만, 저런 꼴까지 보고 넘길 생각은 없어.\"",
    "\"한 번만 더 이러면 끝이야.\" 이르사의 목소리가 평소보다 한층 낮아진다. \"길은 넓으니까 각자 가는 게 낫지.\"",
  ] as const,
  /** 신뢰가 바닥에 닿아 떠난다 */
  leave: (town: string) => [
    "이르사가 걸음을 멈추고 이쪽을 바라본다. 화를 내지는 않는다. 그저 선을 긋는 눈이다.",
    `"여기까지야. …알아서 잘 살아남아." 이르사가 ${josa(town, "으로/로")} 돌아선다.`,
  ],

  // ── 마을: 보낸다 / 데려간다 / 다시 찾아간다 ──
  sendLabel: "이르사를 마을에 두고 간다",
  bringLabel: "이르사를 데려간다",
  seekLabel: "이르사를 찾아간다",
  send: (town: string) => `이르사가 짧게 고개를 끄덕인다. "${town}에 있을게. 다시 필요하면 들러."`,
  bring: "이르사가 짐을 고쳐 메며 일어선다. \"기다렸어. 가자.\"",

  // ── 보조 화면(기술 탭)의 동료 줄 ──
  slotWith: "함께 다닌다",
  slotDown: "지쳐서 룬을 쓰지 못한다 (여관에서 쉬면 돌아온다)",
  slotWaiting: (town: string) => `${town}에서 기다린다`,
  slotLeft: (town: string) => `떠났다. ${town}에 남아 있다`,
  /** 전투 화면의 이르사 상태줄 (체력·서리피 룬 중심) */
  battleLine: (hp: number, maxHp: number, down: boolean) =>
    down ? `이르사 — 지쳐 있다` : `이르사 — 체력 ${hp}/${maxHp} · 서리피 룬`,
};
