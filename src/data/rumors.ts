// 마을에서 "사람들과 말을 섞는다" (03 G2). 고르는 대화가 아니라 들리는 말을 읽는 꼴이다.
// - person: 다시 찾아간 고유 인물의 한마디. 표식이 맞는 것이 사람마다 하나씩 먼저 나온다.
// - 소문: 표식이 붙은 소문(내가 한 일에 대한 말)을 먼저 고르고, 모자라면 아무 때나 도는 소문으로 채운다.
// 지금은 서리항만 있다 (G4 에서 나머지 마을). 숫자는 core/talk.ts 의 [임시값].

import type { FlagCond } from "../core/flags";
import type { RegionId } from "../core/types";

export interface RumorDef extends FlagCond {
  town: RegionId;
  /** 고유 인물의 말이면 그 인물 (사람마다 맞는 것 하나만 나온다) */
  person?: string;
  text: string;
}

export const RUMORS: readonly RumorDef[] = [
  // ── 서리항: 다시 찾아간 사람들 ──
  {
    town: "harbor",
    person: "bran",
    needs: ["took:bran"],
    without: ["quest:bran"],
    text: "브란이 잔 너머로 당신을 본다. \"하랄은 아직 숨을 쉬나? …서두르진 마. 나도 서두르다 이 꼴이 됐으니.\"",
  },
  {
    town: "harbor",
    person: "bran",
    needs: ["quest:bran", "chest:done"],
    text: "브란이 잔을 들어 보인다. \"소금 창고 일도 네 짓이라며. 내 부두에 쥐가 줄었어.\"",
  },
  {
    town: "harbor",
    person: "bran",
    needs: ["quest:bran"],
    text: "브란이 부두를 가리킨다. \"오늘 배가 셋 들어왔어. 셋. 내가 세었지.\" 잔에는 물이 들어 있다.",
  },
  {
    town: "harbor",
    person: "torval",
    needs: ["chest:done"],
    text: "토르발이 빈 저울을 손가락으로 툭 친다. \"크누트가 쓰러졌다고? 내 저울도 한동안 가볍겠군.\"",
  },
  {
    town: "harbor",
    person: "torval",
    needs: ["chest:torval"],
    text: "토르발이 저울 너머로 눈을 가늘게 뜬다. \"벌써 다 달아 준 얘기야. 같은 말을 두 번 달면 값이 줄지.\"",
  },

  // ── 서리항: 내가 한 일에 대한 소문 ──
  {
    town: "harbor",
    needs: ["opening:dragged"],
    without: ["irsa:joined"],
    text: "생선 장수가 수군댄다. 가라앉은 죄수선에서 사슬에 묶인 둘이 기어 나왔는데, 하나가 다른 하나를 끌고 나왔다더라.",
  },
  {
    town: "harbor",
    needs: ["opening:went_first"],
    without: ["irsa:joined"],
    text: "생선 장수가 수군댄다. 가라앉은 죄수선에서 사슬에 묶인 둘이 기어 나왔다더라. 하나는 끝까지 말 한마디 없었다고.",
  },
  {
    town: "harbor",
    needs: ["chest:seen"],
    without: ["chest:torval"],
    text: "\"귀한 집 살림이 뒤집힌 배 밑에서 오간다더군. 그런 물건은 결국 저울 토르발 손을 거치지.\"",
  },
  {
    town: "harbor",
    needs: ["chest:threat"],
    without: ["chest:done"],
    text: "토르발 영감이 누구한테 멱살을 잡혔다고 이를 간다. 소금 창고 쪽으로 사람을 보냈다는 말도 있다.",
  },
  {
    town: "harbor",
    needs: ["chest:paid"],
    without: ["chest:done"],
    text: "토르발이 웬일로 '젖은 닻'에서 술을 돌렸다. 무게가 딱 맞는 장사를 했다나.",
  },
  {
    town: "harbor",
    needs: ["chest:lied"],
    without: ["chest:done"],
    text: "토르발이 영주 사람이 저를 찾아왔다고 떠벌린다. 그런데 말하는 내내 웃는다.",
  },
  {
    town: "harbor",
    needs: ["chest:done"],
    text: "해안의 소금 창고가 털렸다. 크누트 패거리가 흩어져 부두가 한결 조용하다.",
  },
  {
    town: "harbor",
    needs: ["irsa:joined"],
    text: "\"너랑 같이 다니는 그 여자, 손이 고와. 생선 손질하던 손은 아니야.\" 어부가 그렇게 말하고 입을 다문다.",
  },
  {
    town: "harbor",
    needs: ["chief:pirate_chief"],
    without: ["chief:pirate_heir"],
    text: "외팔이 하랄이 죽었다. 그런데 절벽 소굴은 하랄의 부하 갈고리 에길이 물려받았다고 한다.",
  },
  {
    town: "harbor",
    needs: ["chief:pirate_heir"],
    text: "갈고리 에길까지 쓰러졌다. 그래도 절벽 소굴은 오래 비지 않을 거라고들 한다. 늘 그랬으니까.",
  },
  {
    town: "harbor",
    needs: ["quest:bran"],
    text: "브란이 요즘 술을 줄였다. 아침마다 부두에 나와 들어오는 배를 센다.",
  },

  // ── 서리항: 아무 때나 도는 소문 ──
  { town: "harbor", text: "어부 하나가 투덜댄다. 올겨울은 유빙이 일찍 내려와 그물이 세 번이나 찢겼다고." },
  { town: "harbor", text: "부두 일꾼들이 소금값 얘기를 한다. 영주들이 왕좌 다툼에 쓸 돈을 소금 세로 걷는다는 것이다." },
  { town: "harbor", text: "여관 주인이 잔을 닦으며 말한다. 솔그늘 숲길에 올해 늑대가 부쩍 늘었다고." },
  { town: "harbor", text: "누가 낮게 말한다. 뼈울타리 쪽 고분에서 밤마다 삽질 소리가 난다고. 망자가 판 건 아닐 거라고." },
  { town: "harbor", text: "늙은 선원이 말한다. 가라앉은 죄수선 얘기는 아무도 꺼내지 않는다고. 어느 영주가 띄운 배였는지 다들 아니까." },
];
