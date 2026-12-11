// 처음 화면·프롤로그·의뢰·일지·브라더후드·메인 이야기 공통 글.

import { josa } from "../shared/format";

export const RESUME_TEXT = {
  woke: ["눈을 뜬다. 여관 천장이다. 어디까지가 꿈이었는지 잘 모르겠다.", "마지막으로 머문 마을이다."],
  back: ["짐을 다시 꾸린다. 마을은 떠날 때 그대로다."],
  wokeRoad: ["눈을 뜬다. 찬 바람이 뺨을 스친다. 어디까지가 꿈이었는지 잘 모르겠다.", "아까 서 있던 길 위다."],
  backRoad: ["발걸음을 다시 옮긴다. 앞길은 그대로다."],
  wokeDungeon: ["눈을 뜬다. 축축한 돌벽이다. 어디까지가 꿈이었는지 잘 모르겠다.", "아까 머물던 방이다."],
  backDungeon: ["횃불을 다시 고쳐 든다. 통로는 그대로다."],
  continue: "마지막 저장에서 이어 한다",
  saveMenu: "저장한다",
  loadMenu: "불러온다",
  saveAsk: "어느 칸에 저장할까.",
  loadAsk: "어느 칸에서 이어 할까.",
  emptyAuto: `자동 저장 <span class="dim">비어 있음</span>`,
  emptySlot: (n: number) => `수동 저장 ${n} <span class="dim">비어 있음</span>`,
  autoSlotTag: (place: string, level: number, when: string) =>
    `자동 저장 <span class="dim">${place} · 레벨 ${level} · ${when}</span>`,
  manualSlotTag: (n: number, place: string, level: number, when: string) =>
    `수동 저장 ${n} <span class="dim">${place} · 레벨 ${level} · ${when}</span>`,
  savedTo: (n: number) => `수동 저장 ${n} 칸에 저장했다.`,
  menuBack: "돌아가기",
  newGame: "새로 시작한다",
  saved: "저장됨",
  titleLines: ["스카르란드.", "거인의 뼈가 산이 된 북쪽 땅."],
  savedAt: (town: string, level: number, when: string) => `<span class="dim">${town} · 레벨 ${level} · ${when}</span>`,
  deathAsk: "다시 일어설 것인가.",
  prologue: [
    {
      caption: "서막 · 스카르란드",
      lines: [
        "겨울이 길고 바람이 매운 북쪽 땅, 스카르란드.",
        "대왕이 죽은 뒤 왕좌는 비어 있고, 영주들은 저마다 칼자루에 손을 올렸다. 사방이 흉흉한 이 겨울, 북쪽 바다는 얼어붙고 있다.",
      ],
    },
    {
      caption: "서막 · 서리 바다",
      lines: [
        "한겨울 바다는 유빙으로 막혀 가는데, 죄수들을 실은 배 한 척이 프로스트비크를 향해 북쪽으로 거슬러 오른다.",
        "배 밑창엔 쇠사슬에 묶인 자들이 웅크려 있다. 그 어둠 속, 차가운 쇠사슬 사이로 한 사람이 눈을 뜬다.",
      ],
    },
    {
      caption: "서막 · 출항",
      lines: [
        "갑판 위에서 닻줄 끄는 소리가 울린다. 찬 바닷바람과 함께 사다리 쪽으로 등불 하나가 다가온다.",
        "이제 배 밑창으로 내려갈 차례다.",
      ],
    },
  ] as readonly { caption: string; lines: readonly string[] }[],
  prologueNext: "다음",
  prologueBegin: "배 밑창으로 내려간다",
};

export const QUEST_TEXT = {
  boardButton: "게시판을 본다",
  boardTitle: "게시판에 쪽지가 몇 장 박혀 있다. 칼끝으로 꽂아 둔 것도 있다.",
  boardEmpty: "남은 쪽지가 없다.",
  boardBack: "게시판에서 물러난다",
  full: (max: number) => `이미 의뢰를 ${max}개 맡았다. 하나를 끝내거나 포기해야 더 받을 수 있다.`,
  reward: (gold: number, item: string | null) => `<span class="gold">${gold}골드${item ? ` + ${item}` : ""}</span>`,
  hunt: (region: string, enemy: string, n: number) => `${region}의 ${enemy} ${n}마리를 처치`,
  deliver: (item: string, town: string) => `${josa(item, "을/를")} ${town}에 전달`,
  clear: (region: string, dungeon: string, chief: string) => `${region} ${dungeon}의 ${josa(chief, "을/를")} 처치`,
  taken: (title: string) => `의뢰를 맡았다: ${title}`,
  gotParcel: (item: string) => `${josa(item, "을/를")} 짐에 넣었다.`,
  huntProgress: (n: number, total: number) => `<span class="quest">의뢰 ${n}/${total}</span>`,
  huntDone: (title: string, town: string) => `<span class="quest">의뢰를 해냈다: ${title}. ${town}에 돌아가 알릴 차례다.</span>`,
  clearDone: (title: string, town: string) => `<span class="quest">의뢰를 해냈다: ${title}. ${town}에 돌아가 알릴 차례다.</span>`,
  completed: (title: string, gold: number, item: string | null) =>
    `<span class="quest">의뢰를 마쳤다: ${title}.</span> <span class="dim">[골드 +${gold}${item ? ` · ${item} +1` : ""}]</span>`,
  abandoned: (title: string) => `의뢰를 접었다: ${title}`,
  failed: (title: string) => `<span class="quest">맡은 물건이 없어졌다. 의뢰는 끝났다: ${title}</span>`,
  journal: "일지",
  journalActive: "맡은 의뢰",
  journalNone: "맡은 의뢰가 없다.",
  journalPast: "지난 일",
  journalPastNone: "아직 적어 둔 일이 없다.",
  abandon: "포기",
  reportTo: (town: string) => `${town}에 알리기`,
  carryTo: (town: string) => `${josa(town, "으로/로")} 가져가기`,
  notYet: "아직",
  logDone: (title: string) => `'${title}' 의뢰를 완료했다.`,
  logAbandoned: (title: string) => `'${title}' 의뢰를 포기했다.`,
  logFailed: (title: string) => `'${title}' 의뢰에 실패했다.`,
  logChief: (chief: string, dungeon: string) => `${dungeon}에서 ${josa(chief, "을/를")} 쓰러뜨렸다.`,
  clues: "실마리",
  clueNew: `<span class="quest">일지에 실마리가 적혔다.</span>`,
};

export const OPENING_TEXT = {
  skip: "바로 시작 (개발)",
};

export const BROTHER_TEXT = {
  hallButton: "브라더후드 회관에 들른다",
  hallFirst: "갈비뼈 대들보 아래 화로 하나. 벽에 형제들의 이름패가 빼곡하다. 낯선 얼굴을 보고 몇이 고개를 든다.",
  hallTrial: "형제 하나가 턱으로 남쪽을 가리킨다. 세븐스톤 배로우는 아직 지켜지지 않았다.",
  hallTrialDone: "화로 앞의 아슬라크가 고개를 든다. 능선 일을 들었다는 얼굴이다.",
  hallMember: (rank: string) => `형제들이 고개를 끄덕여 맞는다. ${rank}의 자리가 화로 가에 있다.`,
  hallOut: "게이트워든이 문을 막아선다. \"브라더후드는 무덤을 턴 사람을 들이지 않는다.\" 안쪽에서 아무도 고개를 들지 않는다.",
  hallOutOpen: "게이트워든이 잠깐 망설이다 옆으로 비켜선다. 골짜기에서 들리는 얘기가 있다는 얼굴이다.",
  rest: "브라더후드 숙소에서 쉰다 <span class=\"dim\">(공짜)</span>",
  slept: "브라더후드 숙소의 거친 모포 아래에서 잤다. 무덤을 지키는 사람들의 코 고는 소리가 이상하게 든든하다.",
  armory: "브라더후드 무기고를 연다 <span class=\"dim\">(할인)</span>",
  armoryEnter: "무기고 형제가 열쇠를 돌린다. \"무덤 앞에서만 뽑아라. 값은 그 약속이다.\"",
  armoryBought: (name: string) => `${josa(name, "을/를")} 챙겼다. 무기고 형제가 고개를 끄덕인다. "약속은 잊지 마라."`,
  armorySold: (name: string, gold: number) => `${josa(name, "을/를")} 넘겼다. "브라더후드 몫으로 써 두겠다." <span class="dim">[골드 +${gold}]</span>`,
  armoryLeave: "무기고 문에 열쇠를 돌린다. 화로 곁 회관으로 돌아왔다.",
  leave: "회관을 나선다",
  left: "회관 문을 나섰다. 골짜기 바람에 흙냄새가 섞여 있다.",
  ranked: (rank: string) => `<span class="quest">브라더후드 자리: ${rank}</span>`,
  back: (rank: string) => `<span class="quest">브라더후드에 다시 들었다. 자리는 그대로 ${rank}이다.</span>`,
  warn: "<span class=\"quest\">이 일은 브라더후드 귀에 들어갈 것이다.</span>",
  lastWarn: "<span class=\"quest\">브라더후드 귀에 또 들어갈 것이다. 다음은 없을지 모른다.</span>",
  expelled: "<span class=\"quest\">브라더후드가 이 일을 알았다. 회관 문은 이제 닫혔다.</span>",
  title: "세력",
  lineTrial: "배로우워든 브라더후드: 시험 중 (본베일 남쪽 능선의 세븐스톤 배로우)",
  lineTrialDone: "배로우워든 브라더후드: 시험을 마쳤다. 본베일 회관에 돌아가 알릴 차례다.",
  line: (rank: string, eye: string) => `배로우워든 브라더후드: ${rank} · ${eye}`,
  lineOut: (rank: string) => `배로우워든 브라더후드: 쫓겨났다 (자리는 ${josa(rank, "으로/로")} 남아 있다). 무덤을 지키는 일을 쌓으면 다시 받아 줄지 모른다.`,
  eyeGood: "형제들이 믿는다",
  eyeFair: "형제들이 지켜본다",
  eyeBad: "형제들이 미심쩍어한다",
};

export const BROTHER_NEED_TEXT = {
  next: (kept: number, needKept: number, level: number) =>
    `다음 의뢰까지: 무덤을 지킨 일 ${Math.min(kept, needKept)}/${needKept} · 레벨 ${level}`,
};

export const MAIN_TEXT = {
  title: "큰 줄기",
};
