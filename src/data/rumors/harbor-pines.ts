// 프로스트비크·파인쉐이드 마을 소문과 인물 한마디.

import type { RumorDef } from "../rumors";

export const HARBOR_PINES_RUMORS: readonly RumorDef[] = [
  // ── 프로스트비크: 다시 찾아간 사람들 ──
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

  // ── 프로스트비크: 내가 한 일에 대한 소문 ──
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
    text: "토르발이 웬일로 '블랙 앵커'에서 술을 돌렸다. 무게가 딱 맞는 장사를 했다나.",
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

  // ── 프로스트비크: 아무 때나 도는 소문 ──
  { town: "harbor", text: "어부 하나가 투덜댄다. 올겨울은 유빙이 일찍 내려와 그물이 세 번이나 찢겼다고." },
  { town: "harbor", text: "부두 일꾼들이 소금값 얘기를 한다. 영주들이 왕좌 다툼에 쓸 돈을 소금 세로 걷는다는 것이다." },
  { town: "harbor", text: "여관 주인이 잔을 닦으며 말한다. 파인쉐이드 숲길에 올해 늑대가 부쩍 늘었다고." },
  { town: "harbor", text: "누가 낮게 말한다. 본베일 쪽 배로우에서 밤마다 삽질 소리가 난다고. 드라우거가 판 건 아닐 거라고." },
  { town: "harbor", text: "늙은 선원이 말한다. 가라앉은 죄수선 얘기는 아무도 꺼내지 않는다고. 어느 영주가 띄운 배였는지 다들 아니까." },

  // ═══ 파인쉐이드 (03 G4) ═══
  // ── 다시 찾아간 사람들 ──
  {
    town: "pines",
    person: "einar",
    needs: ["took:einar"],
    without: ["quest:einar"],
    text: "에이나르가 부목 댄 다리를 툭툭 친다. \"늑대는 넷이야. 셋 잡고 오면 셋 값만 쳐 주지. …농담이야. 다 잡고 와.\"",
  },
  {
    town: "pines",
    person: "einar",
    needs: ["quest:einar", "biter:done"],
    text: "에이나르가 숲 쪽을 오래 본다. \"베른 일 들었어. 그 사람 덫은 늘 깨끗했지. 울프본이라고 다 늑대는 아니야.\"",
  },
  {
    town: "pines",
    person: "einar",
    needs: ["quest:einar"],
    text: "에이나르가 지팡이 없이 마당을 한 바퀴 돈다. \"봄이면 숲에 들어가. 그 갑옷, 자네 등에 아직 잘 맞나?\"",
  },
  {
    town: "pines",
    person: "sigrid",
    needs: ["biter:spared"],
    text: "시그리드가 무두질 통을 젓다 손을 멈춘다. \"북쪽으로 갔다면서요. …열 해 동안 값을 한 번도 안 속인 사람이었어요.\"",
  },
  {
    town: "pines",
    person: "sigrid",
    needs: ["biter:killed", "biter:promised"],
    text: "시그리드가 등을 돌린다. \"먼저 보고 정하겠다고 했죠. 봤나요?\" 그 뒤로는 말이 없다.",
  },
  {
    town: "pines",
    person: "sigrid",
    needs: ["biter:killed"],
    text: "시그리드가 늑대 가죽 하나를 틀에서 내린다. \"이제 화살 자국 없는 가죽은 안 들어오겠네요.\"",
  },
  {
    town: "pines",
    person: "sigrid",
    needs: ["biter:sigrid"],
    text: "시그리드가 가죽을 펴며 눈을 들지 않는다. \"움막은 솔숲 깊이예요. 아직 안 갔어요?\"",
  },
  // ── 내가 한 일에 대한 소문 ──
  {
    town: "pines",
    needs: ["biter:seen"],
    without: ["biter:sigrid"],
    text: "벌목꾼들이 술잔을 내려놓고 수군댄다. 사람을 무는 늑대가 있다고. 무두장이 시그리드가 뭔가 아는 눈치라고.",
  },
  {
    town: "pines",
    needs: ["biter:mob"],
    without: ["biter:done"],
    text: "벌목꾼들이 도끼날을 간다. 누가 앞장만 서 주면 블랙파인 롯지를 태우러 가겠다고.",
  },
  {
    town: "pines",
    needs: ["biter:spared"],
    text: "사냥꾼 하나가 말한다. 북쪽 얼음 너머로 늑대 한 무리가 사람 하나를 따라가는 걸 봤다고.",
  },
  {
    town: "pines",
    needs: ["biter:killed"],
    text: "블랙파인 롯지가 비었다고 한다. 벌목꾼들은 이제 숲에 마음 놓고 들어간다. 사냥꾼들은 그렇게 말하지 않는다.",
  },
  {
    town: "pines",
    needs: ["quest:einar"],
    text: "\"에이나르 영감 염소가 이번 달엔 하나도 안 없어졌대.\" 여관 아이가 그렇게 말하고 뛰어간다.",
  },
  {
    town: "pines",
    needs: ["found:struck_pine"],
    text: "늙은 사냥꾼이 말한다. 선더파인 자리를 아는 외지인이 생겼다고. 거기 바친 도끼는 아무나 뽑지 못한다고.",
  },
  // 이르사의 고향: 집안 이야기는 소문으로만 살짝 비친다 (사슬은 없다)
  {
    town: "pines",
    needs: ["irsa:joined"],
    text: "여관 주인이 낮게 말한다. 파인쉐이드 옛 영주가 저택 문에 새 문장이 걸렸다고. 옛 문장은 누가 칼로 긁어냈다고.",
  },
  {
    town: "pines",
    needs: ["irsa:joined"],
    text: "\"그 집 막내딸 얘기는 아무도 안 해. 죄수선에 실렸다던데, 그 배가 가라앉았다지.\" 누가 그렇게 말하다 이쪽을 보고 입을 닫는다.",
  },
  // ── 아무 때나 도는 소문 ──
  { town: "pines", text: "벌목꾼 하나가 투덜댄다. 영주가 바뀔 때마다 벌목세도 바뀐다고. 올해만 두 번째라고." },
  { town: "pines", text: "사냥꾼들이 말한다. 올겨울 곰들이 늦게 잠들었다고. 버려진 광산 쪽은 가지 말라고." },
  { town: "pines", text: "여관 '파인 배럴'의 주인이 송진 술을 권한다. 목이 타는데 몸은 데워진다." },
  { town: "pines", text: "누가 말한다. 숲속 신목들에 뼈 방울을 다는 건 숲이 사람을 기억하라는 뜻이라고." },
];
