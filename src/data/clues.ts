// 일지의 "실마리" (03 G3). 따라가는 이야기의 다음 갈 곳을 한 줄로 알려 준다.
// 표식이 맞는 줄이 모두 보인다. 사슬이 끝나면 안 보이게 without 에 끝 표식을 단다.
// 친절함: 다음 갈 곳을 분명히 적는다. — 첫 사슬이라 따라가는 길이 보여야 해서. ★1 점검에서 다시 본다.

import type { FlagCond } from "../core/world/flags";

export interface ClueDef extends FlagCond {
  text: string;
}

export const CLUES: readonly ClueDef[] = [
  // ── 프로스트비크: 얼어붙은 해안 굴 (docs/world/story-chains.md) ──
  {
    needs: ["hoar:met"],
    without: ["hoar:jorgen"],
    text: "해안 눈길에서 서리 룬을 쓰는 이르사와 마주쳤다. 프로스트비크 부두의 어부 요르겐이라면 냉기가 새어 나오는 절벽 굴을 알 것이다.",
  },
  {
    needs: ["hoar:jorgen"],
    without: ["hoar:done"],
    text: "요르겐이 말한 호어클리프 굴. 프로스트비크 근처 해안 길에서 샛길로 빠진다.",
  },
  { needs: ["hoar:promised"], without: ["hoar:done"], text: "요르겐에게 뱃길을 열어 주겠다고 약속했다. 썰물 샛길로 들어가면 안쪽 등 뒤로 빠진다." },
  { needs: ["hoar:paid"], without: ["hoar:done"], text: "요르겐의 말로는 어부들이 쓰던 옆 굴길로 돌아 들어가면 정면 고드름을 피할 수 있다." },
  { needs: ["hoar:threat"], without: ["hoar:done"], text: "요르겐은 정면 굴 입구만 알려 주었다. 안에 무엇이 기다릴지는 직접 겪어야 한다." },

  // ── 파인쉐이드: 사람을 무는 늑대 ──
  {
    needs: ["biter:seen"],
    without: ["biter:sigrid"],
    text: "덫에 걸렸던 사냥꾼이 사람을 무는 늑대를 쫓고 있었다. 파인쉐이드 무두장이 시그리드가 그 늑대 가죽을 봤다고 한다.",
  },
  {
    needs: ["biter:sigrid"],
    without: ["biter:done"],
    text: "시그리드가 말한 울프본 사냥꾼 베른의 블랙파인 롯지. 파인쉐이드 근처 솔숲 길에서 샛길로 빠진다.",
  },
  { needs: ["biter:mob"], without: ["biter:done"], text: "횃불 든 벌목꾼들이 따라온다. 롯지에 닿기 전에 소문이 먼저 닿을지 모른다." },
  { needs: ["biter:paid"], without: ["biter:done"], text: "시그리드의 말로는 베른은 해 질 녘 롯지 뒤 개울 길로 사냥을 나간다." },
  { needs: ["biter:promised"], without: ["biter:done"], text: "먼저 보고 정하겠다고 시그리드에게 약속했다. 칼자국 셋이 난 소나무에서 왼쪽으로 돈다." },

  // ── 윈드워치: 얼음 속의 옛 순찰대 ──
  {
    needs: ["patrol:letter"],
    without: ["patrol:hogni"],
    text: "얼어 죽은 여행자가 옛 순찰대장의 편지를 품고 있었다. 겉봉에 '윈드워치 봉화지기에게'라고 적혀 있다. 봉화지기 회그니를 찾아가 볼 차례다.",
  },
  {
    needs: ["patrol:hogni"],
    without: ["patrol:done"],
    text: "회그니가 말한 위핑월 얼음굴. 윈드워치 근처 설원 길에서 샛길로 빠진다.",
  },
  { needs: ["patrol:promised"], without: ["patrol:done"], text: "순찰대 봉급을 식구들에게 돌려주겠다고 회그니에게 약속했다." },
  { needs: ["patrol:sold"], without: ["patrol:done"], text: "회그니의 말로는 얼음 다리를 건너면 빠르다. 다리가 버틸지는 모른다." },
  { needs: ["patrol:greedy"], without: ["patrol:done"], text: "봉급 얘기를 꺼내자 회그니가 차갑게 굴었다. 죽은 이들이 이쪽을 셀 거라고 했다." },

  // ── 본베일: 과부의 반지 ──
  {
    needs: ["grave:seen"],
    without: ["grave:odd"],
    text: "과부의 남편 무덤에서 누가 반지를 빼 갔다. 본베일 관목수 오드라면 그게 어디로 갔는지 알 것이다.",
  },
  {
    needs: ["grave:odd"],
    without: ["grave:done"],
    text: "오드가 말한 삽날 군나르의 크로우힐 움막. 본베일 근처 골짜기 길에서 샛길로 빠진다.",
  },
  { needs: ["grave:promised"], without: ["grave:done"], text: "과부에게 반지를 찾아 주겠다고 오드에게 말했다. 군나르는 낮에 잔다." },
  { needs: ["grave:threat"], without: ["grave:done"], text: "오드의 견습 아이가 언덕 쪽으로 뛰어갔다. 움막에서 누가 기다릴지 모른다." },
  { needs: ["grave:lied"], without: ["grave:done"], text: "움막 문지기에게 '흙은 말이 없다'고 하라고 했다. 대팻밥이 유난히 두꺼웠다." },

  // ── 배로우워든 브라더후드 (03 G6) ──
  {
    needs: ["brother:trial"],
    without: ["brother:trial_done"],
    text: "브라더후드의 시험: 세븐스톤 배로우를 하룻밤 지켜 낸다. 본베일 근처 골짜기 길에서 남쪽 능선으로 샛길이 빠진다.",
  },
  { needs: ["brother:trial_done"], without: ["brother:rank1"], text: "세븐스톤 배로우를 지켜 냈다. 본베일 브라더후드 회관의 아슬라크에게 알릴 차례다." },
  {
    needs: ["brother:t2"],
    without: ["brother:t2_done"],
    text: "브라더후드의 의뢰: 더스트피트 캠프의 도굴꾼 무리를 흩고 흙손 토레를 쓰러뜨린다. 본베일 근처 골짜기 길에서 샛길로 빠진다.",
  },
  { needs: ["brother:t2_done"], without: ["brother:rank2"], text: "더스트피트 캠프가 조용해졌다. 본베일 브라더후드 회관의 아슬라크에게 알릴 차례다." },
  {
    needs: ["brother:t3"],
    without: ["brother:t3_done"],
    text: "브라더후드의 의뢰: 골짜기 어귀 뼈 장수 울릭의 창고를 엎는다. 본베일 근처 골짜기 길에서 샛길로 빠진다.",
  },
  { needs: ["brother:t3_done"], without: ["brother:rank3"], text: "울릭의 창고를 엎었다. 본베일 브라더후드 회관의 아슬라크에게 알릴 차례다." },

  // ── 메인 첫 장 (03 G8, data/main.ts) ──
  { needs: ["main:rumor"], without: ["main:aslak"], text: "배로우에서 거인 뼈만 사라진다는 소문. 본베일 브라더후드 회관의 아슬라크라면 무언가 알 것이다." },
  { needs: ["main:aslak"], without: ["main:barrow"], text: "본바인더가 다음에 노리는 블리크본 배로우. 본베일 근처 골짜기 길에서 샛길로 빠진다." },
  { needs: ["main:done"], without: ["main:reported"], text: "본바인더의 장부를 손에 넣었다. 본베일 브라더후드 회관의 아슬라크에게 알릴 차례다." },
];
