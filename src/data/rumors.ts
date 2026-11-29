// 마을에서 "사람들과 말을 섞는다" (03 G2). 고르는 대화가 아니라 들리는 말을 읽는 꼴이다.
// - person: 다시 찾아간 고유 인물의 한마디. 표식이 맞는 것이 사람마다 하나씩 먼저 나온다.
// - 소문: 표식이 붙은 소문(내가 한 일에 대한 말)을 먼저 고르고, 모자라면 아무 때나 도는 소문으로 채운다.
// 네 마을 모두 (G4). 숫자는 core/talk.ts 의 [임시값].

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

  // ═══ 송진골 (솔그늘, 03 G4) ═══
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
    text: "에이나르가 숲 쪽을 오래 본다. \"베른 일 들었어. 그 사람 덫은 늘 깨끗했지. 늑대혈족이라고 다 늑대는 아니야.\"",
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
    text: "벌목꾼들이 도끼날을 간다. 누가 앞장만 서 주면 송진 움막을 태우러 가겠다고.",
  },
  {
    town: "pines",
    needs: ["biter:spared"],
    text: "사냥꾼 하나가 말한다. 북쪽 얼음 너머로 늑대 한 무리가 사람 하나를 따라가는 걸 봤다고.",
  },
  {
    town: "pines",
    needs: ["biter:killed"],
    text: "검은 송진 움막이 비었다고 한다. 벌목꾼들은 이제 숲에 마음 놓고 들어간다. 사냥꾼들은 그렇게 말하지 않는다.",
  },
  {
    town: "pines",
    needs: ["quest:einar"],
    text: "\"에이나르 영감 염소가 이번 달엔 하나도 안 없어졌대.\" 여관 아이가 그렇게 말하고 뛰어간다.",
  },
  {
    town: "pines",
    needs: ["found:struck_pine"],
    text: "늙은 사냥꾼이 말한다. 벼락 맞은 신목 자리를 아는 외지인이 생겼다고. 거기 바친 도끼는 아무나 뽑지 못한다고.",
  },
  // 이르사의 고향: 집안 이야기는 소문으로만 살짝 비친다 (사슬은 없다)
  {
    town: "pines",
    needs: ["irsa:joined"],
    text: "여관 주인이 낮게 말한다. 솔그늘 옛 영주가 저택 문에 새 문장이 걸렸다고. 옛 문장은 누가 칼로 긁어냈다고.",
  },
  {
    town: "pines",
    needs: ["irsa:joined"],
    text: "\"그 집 막내딸 얘기는 아무도 안 해. 죄수선에 실렸다던데, 그 배가 가라앉았다지.\" 누가 그렇게 말하다 이쪽을 보고 입을 닫는다.",
  },
  // ── 아무 때나 도는 소문 ──
  { town: "pines", text: "벌목꾼 하나가 투덜댄다. 영주가 바뀔 때마다 벌목세도 바뀐다고. 올해만 두 번째라고." },
  { town: "pines", text: "사냥꾼들이 말한다. 올겨울 곰들이 늦게 잠들었다고. 버려진 광산 쪽은 가지 말라고." },
  { town: "pines", text: "여관 '송진 단지'의 주인이 송진 술을 권한다. 목이 타는데 몸은 데워진다." },
  { town: "pines", text: "누가 말한다. 숲속 신목들에 뼈 방울을 다는 건 숲이 사람을 기억하라는 뜻이라고." },

  // ═══ 뼈울타리 (뼈의 골짜기) ═══
  // ── 다시 찾아간 사람들 ──
  {
    town: "bones",
    person: "hild",
    needs: ["took:hild"],
    without: ["quest:hild"],
    text: "힐드가 화덕 앞에서 고개를 든다. \"도끼는 무겁죠. 그래도 버리지는 말아요. 고원까지 가야 해요.\"",
  },
  {
    town: "bones",
    person: "hild",
    needs: ["quest:hild"],
    text: "힐드가 남편 망치를 다시 들었다. 서툴게 쇠를 두드리며 말한다. \"시동생이 편지를 보냈어요. 도끼 고맙다고.\"",
  },
  {
    town: "bones",
    person: "odd",
    needs: ["grave:ring_returned"],
    text: "오드가 대패를 멈추고 작업대 밑을 보여 준다. 상자가 비었다. \"…다 제자리에 돌려놨어. 무덤마다.\"",
  },
  {
    town: "bones",
    person: "odd",
    needs: ["grave:ring_sold"],
    text: "오드가 대패질만 한다. \"반지는 팔렸다며. 그 여자가 매일 와서 물어. 나는 모른다고 해.\"",
  },
  {
    town: "bones",
    person: "odd",
    needs: ["grave:odd"],
    text: "오드가 눈을 피한다. \"까마귀 언덕이라고 했잖아. 나는 더 아는 거 없어.\"",
  },
  {
    town: "bones",
    person: "aslak",
    needs: ["brother:expelled"],
    without: ["brother:rejoined"],
    text: "회관 앞을 지나는데 형제 하나가 침을 뱉는다. 아슬라크의 회관 문은 닫혀 있다.",
  },
  {
    town: "bones",
    person: "aslak",
    needs: ["brother:rank3"],
    text: "형제들이 길에서 당신에게 고개를 숙인다. 고분지기에게 하는 인사다.",
  },
  {
    town: "bones",
    person: "aslak",
    needs: ["brother:rank1"],
    text: "회관 앞에서 형제 하나가 뼈 문양 나무패를 알아보고 고개를 끄덕인다.",
  },
  // ── 내가 한 일에 대한 소문 ──
  {
    town: "bones",
    needs: ["grave:seen"],
    without: ["grave:odd"],
    text: "새 봉분 과부 얘기가 돈다. 남편 반지를 도둑맞았다고. 관장이 오드가 뭔가 알 거라고들 한다. 그 사람 작업대 밑 상자는 늘 무겁다고.",
  },
  {
    town: "bones",
    needs: ["grave:threat"],
    without: ["grave:done"],
    text: "오드가 영주 사람한테 걸렸다고 벌벌 떤다. 그 집 견습 아이가 까마귀 언덕 쪽으로 뛰어가는 걸 봤다는 사람도 있다.",
  },
  {
    town: "bones",
    needs: ["grave:ring_returned"],
    text: "새 봉분 과부가 이제 밤에 곡하지 않는다고 한다. 대신 삽을 들고 직접 무덤을 지킨다고.",
  },
  {
    town: "bones",
    needs: ["grave:done"],
    text: "까마귀 언덕 움막이 비었다. 삽날 군나르가 쓰러졌다는 말에 골짜기 도굴꾼들이 한동안 조용하다.",
  },
  {
    town: "bones",
    needs: ["brother:trial"],
    without: ["brother:rank1"],
    text: "\"형제단 시험을 받았다며. 일곱 돌 봉분이라. 거긴 망자가 성질이 고약해.\" 늙은 짐꾼이 그렇게 말하고 웃는다.",
  },
  {
    town: "bones",
    needs: ["brother:t2_done"],
    text: "삽자루 골 천막이 다 걷혔다고 한다. 흙손 토레의 무리가 흩어져 남쪽 길로 내려갔다고.",
  },
  {
    town: "bones",
    needs: ["brother:t3_done"],
    text: "뼈 장수들이 골짜기 어귀를 피해 돈다. 울릭의 창고가 엎어진 뒤로 남쪽으로 가는 뼈 수레가 끊겼다.",
  },
  {
    town: "bones",
    needs: ["brother:expelled"],
    without: ["brother:rejoined"],
    text: "\"형제단에서 쫓겨난 사람이 있대. 무덤을 털다 걸렸다나.\" 누가 그렇게 말하다 당신을 보고 입을 다문다.",
  },
  // 다른 세력·영주와 형제단 (03 G6: 소문으로만)
  {
    town: "bones",
    text: "짐꾼이 말한다. 영주 사람들이 고분 세를 걷으러 왔다가 아슬라크 말 한마디에 그냥 돌아갔다고. 무덤에 세를 매기는 영주는 무덤에 묻힌다나.",
  },
  {
    town: "bones",
    text: "누가 낮게 말한다. 왕좌 다툼에 칼을 보태라는 영주 편지가 형제단 회관에 셋이나 왔는데, 셋 다 화로에 들어갔다고.",
  },
  { town: "bones", text: "서리항 장사꾼 하나가 투덜댄다. 형제단은 무덤 지키는 미친 늙은이들이라고. 그런데 뼈울타리에서는 그 말을 크게 하지 않는다." },
  // ── 아무 때나 도는 소문 ──
  { town: "bones", text: "여관 '갈비뼈 지붕'의 대들보는 진짜 거인 갈비뼈라고 한다. 주인은 그 아래서 자면 꿈이 길다고 한다." },
  { town: "bones", text: "노인이 말한다. 골짜기 고분 가운데 이름이 지워진 것이 하나 있다고. 이름을 지운 집안은 그 이름을 지금도 입에 안 올린다고." },
  { town: "bones", text: "뼈 수집꾼들이 거인 뼈 값이 올랐다고 떠든다. 남쪽 약방들이 갈아서 뼈마디 약으로 판다나." },

  // ═══ 바람막이 초소 (하얀 고원) ═══
  // ── 다시 찾아간 사람들 ──
  {
    town: "plateau",
    person: "ulf",
    needs: ["took:ulf"],
    without: ["quest:ulf"],
    text: "울프가 지도의 숯 동그라미를 손가락으로 두드린다. \"아직 둘 다 거기 있어. 순찰병들이 그 길을 돌아서 다닌다.\"",
  },
  {
    town: "plateau",
    person: "ulf",
    needs: ["quest:ulf", "patrol:returned"],
    text: "울프가 봉화대 쪽을 본다. \"회그니 영감이 사십 년 만에 웃더라. 순찰대 장부에 이름 열둘을 다시 적었어. 내 이름 위에.\"",
  },
  {
    town: "plateau",
    person: "ulf",
    needs: ["quest:ulf"],
    text: "울프가 새 순찰로를 지도에 긋는다. \"트롤 둘이 비우니 길이 반나절 줄었어. 순찰병들이 너한테 술 한 잔씩 빚졌다더군.\"",
  },
  {
    town: "plateau",
    person: "hogni",
    needs: ["patrol:returned"],
    text: "회그니가 봉화 옆 돌에 이름 열둘을 새기고 있다. 하나 새길 때마다 불에 장작을 하나 넣는다.",
  },
  {
    town: "plateau",
    person: "hogni",
    needs: ["patrol:kept", "patrol:promised"],
    text: "회그니가 장작만 쌓는다. 당신이 다가가도 고개를 들지 않는다. 이름을 세는 소리만 들린다.",
  },
  {
    town: "plateau",
    person: "hogni",
    needs: ["patrol:kept"],
    text: "회그니가 불을 지피며 말한다. \"대장은 잠들었다더군. 열둘 다. 그거면 됐어. 돈은… 산 사람이 쓰는 거지.\"",
  },
  {
    town: "plateau",
    person: "hogni",
    needs: ["patrol:hogni"],
    text: "회그니가 북쪽을 가리킨다. \"울음 빙벽이다. 열둘이 거기 있어. 바람이 사람 소리처럼 들리면 다 온 거야.\"",
  },
  // ── 내가 한 일에 대한 소문 ──
  {
    town: "plateau",
    needs: ["patrol:letter"],
    without: ["patrol:hogni"],
    text: "순찰병들이 수군댄다. 사십 년 전 사라진 순찰대 얘기를 꺼내면 봉화지기 회그니 영감이 울컥한다고.",
  },
  {
    town: "plateau",
    needs: ["patrol:done"],
    text: "울음 빙벽이 더는 울지 않는다고 한다. 바람은 그대로인데 소리가 멎었다고.",
  },
  {
    town: "plateau",
    needs: ["patrol:returned"],
    text: "남쪽 마을 몇 곳에 옛 은화가 한 닢씩 닿았다고 한다. 사십 년 늦은 봉급이라고.",
  },
  {
    town: "plateau",
    needs: ["quest:hild"],
    text: "젊은 순찰병 하나가 형님 도끼를 차고 다닌다. 날을 매일 간다고 한다.",
  },
  {
    town: "plateau",
    needs: ["found:skull_rift"],
    text: "\"빙하 틈에서 푸른 빛을 봤다고? 거긴 가지 마. 얼음 정령이 둥지를 튼 데야.\" 순찰병이 진지하게 말한다.",
  },
  // ── 아무 때나 도는 소문 ──
  { town: "plateau", text: "순찰병이 말한다. 오로라가 낮게 내려오는 밤에는 얼음 정령이 많이 나온다고." },
  { town: "plateau", text: "초소 주방장이 투덜댄다. 영주들이 다투느라 고원 초소 보급을 잊었다고. 올겨울 소금이 모자라다고." },
  { town: "plateau", text: "누가 말한다. 고원 어딘가 얼어붙은 호수 위에 낚시 오두막이 하나 있다고. 주인이 몇 해째 안 내려온다고." },
  { town: "plateau", text: "여관 '푸른 불'의 화덕은 꺼진 적이 없다고 한다. 꺼지면 초소가 끝난다는 말이 있다." },

  // ── 메인 첫 장 (03 G8): 계기 뒤 어느 마을에서나, 첫 장을 마친 뒤 ──
  { town: "harbor", needs: ["main:rumor"], without: ["main:done"], text: "부두에서도 고분 얘기가 돈다. 골짜기 고분에서 거인 뼈만 통째로 끌려 나간다고. 금은 두고." },
  { town: "pines", needs: ["main:rumor"], without: ["main:done"], text: "벌목꾼 하나가 말한다. 골짜기에서 넘어온 썰매가 숲길로 지나갔다고. 짐을 거적으로 덮었는데, 거적 밑이 사람 키보다 길었다고." },
  { town: "bones", needs: ["main:rumor"], without: ["main:done"], text: "형제단 사람들이 밤에도 능선을 돈다. 털린 고분마다 거인 뼈만 없어졌다는 말에 여관이 조용하다." },
  { town: "plateau", needs: ["main:rumor"], without: ["main:done"], text: "초소병 하나가 고개를 갸웃한다. 밤에 빙하 쪽으로 가는 수레 바퀴 자국을 봤다고. 아침이면 눈이 덮는다고." },
  { town: "harbor", needs: ["main:done"], text: "골짜기에서 내려온 짐꾼이 그런다. 무릎뼈 고분을 털러 온 무리를 누가 막았다고. 무리 이름이 뼈잇는 자들이라나." },
  { town: "pines", needs: ["main:done"], text: "거적 덮은 썰매가 요즘은 안 보인다고 한다. 대신 고원 쪽 길로 짐수레가 늘었다고." },
  { town: "bones", needs: ["main:done"], text: "여관 사람들이 당신을 힐끔거린다. 무릎뼈 고분 얘기가 벌써 돌았다. 형제단이 누구를 도왔다는 말은 처음 듣는다고들 한다." },
  { town: "plateau", needs: ["main:done"], text: "봉화지기들 사이에 말이 돈다. 빙하 밑에 얼음 창고를 판 자들이 있다고. 무엇을 쌓는지는 아무도 모른다." },
];
