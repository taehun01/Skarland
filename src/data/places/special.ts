// 배로우워든 브라더후드 의뢰 장소 3곳과 메인 첫 장(블리크본 배로우).

import { BARROW_LORD, TORALF, TORE, ULRIK, type PlaceDef } from "./types";

export const BROTHERHOOD_PLACES: readonly PlaceDef[] = [
  // ── 배로우워든 브라더후드 의뢰 셋 (03 G6). 회관에서 받으면 본베일 길에 단서가 붙는다 ──
  {
    id: "seven_stones",
    name: "세븐스톤 배로우",
    region: "bones",
    needs: ["brother:trial"],
    without: ["brother:trial_done"],
    hint: "남쪽 능선의 세븐스톤 배로우로 빠지는 샛길",
    enter: ["능선 위, 선 돌 일곱 개가 봉분 하나를 둘러싸고 있다. 하나는 쓰러져 있다.", "아슬라크가 지켜 내라던 배로우다. 바람 한 점 없는데 봉분의 마른풀이 떨린다."],
    rooms: [["ss_ring"], ["ss_rising"]],
    branches: [[1, "shelter"]],
    chiefs: [
      {
        enemy: BARROW_LORD,
        intro: ["봉분 꼭대기 흙이 갈라지고, 녹슨 관을 쓴 드라우거가 천천히 몸을 일으킨다.", "제 무덤을 지키러 온 이를 알아보지 못한다. 산 것은 모두 도둑이다."],
        won: "배로우 군주가 제 무덤 위로 무너지고, 흙이 다시 그 위를 덮는다.",
      },
    ],
    reward: { gold: 15 },
    done: ["brother:trial_done"],
    log: "세븐스톤 배로우에서 깨어난 드라우거를 눕히고 브라더후드 시험을 마쳤다.",
  },
  {
    id: "robber_camp",
    name: "더스트피트 캠프",
    region: "bones",
    needs: ["brother:t2"],
    without: ["brother:t2_done"],
    hint: "더스트피트 캠프로 빠지는 샛길",
    enter: ["골짜기 바닥에 천막 여남은 채가 모여 있다. 천막마다 삽이 꽂혀 있고, 모닥불 연기에 흙냄새가 섞인다.", "아슬라크가 말한 흙손 토레의 무리다."],
    rooms: [["rc_edge"], ["rc_boy"]],
    branches: [[1, "shelter"], [2, "empty"]],
    chiefs: [
      {
        needs: ["brother:t2_fire"],
        enemy: TORE,
        intro: ["불붙은 천막 사이로 손톱 밑이 검은 사내가 걸어 나온다. 두 손에 곡괭이를 하나씩 쥐었다.", "\"브라더후드 개가 불까지 놓는군. 좋아. 흙은 불도 덮지.\""],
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
    log: "더스트피트 캠프에서 도굴꾼 무리를 흩고 흙손 토레를 쓰러뜨렸다.",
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
        intro: ["창고 가장 안쪽, 털외투를 두른 뚱뚱한 사내가 저울 앞에서 일어선다. 손가락마다 반지가 끼워져 있다.", "\"브라더후드가 장사를 막겠다고? 뼈는 땅에 묻혀 있으면 아무 값도 안 나가.\" 수집꾼들이 칼을 뽑는다."],
        won: "울릭이 뼈 더미 위로 나동그라진다. 수집꾼들이 수레를 버리고 달아난다.",
      },
    ],
    reward: { gold: 30 },
    done: ["brother:t3_done"],
    log: "울릭의 뼈 창고에서 뼈 수집꾼들을 쫓아냈다.",
  },
];

export const MAIN_PLACES: readonly PlaceDef[] = [
  // ── 메인 첫 장 (03 G8, data/main.ts). 아슬라크에게 길을 들어야 나온다. 끝 장면은 고정 장면 틀 ──
  {
    id: "knee_barrow",
    name: "블리크본 배로우",
    region: "bones",
    needs: ["main:aslak"],
    without: ["main:barrow"],
    hint: "골짜기 비탈의 블리크본 배로우로 빠지는 샛길",
    enter: [
      "샛길 끝, 둥근 봉분 하나가 골짜기를 내려다본다. 봉분 한쪽이 무릎처럼 불룩 솟았다.",
      "입구 돌문이 옆으로 밀려나 있다. 땅에 밧줄 끈 자국이 두 줄로 나 있다. 본바인더가 먼저 왔다.",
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
          "\"브라더후드가 사람을 샀나.\" 사내가 밧줄을 두 손에 감는다. 팔뼈가 바닥에서 들린다.",
          "\"본바인더의 토랄프다. 이 팔에 맞으면 너도 뼈만 남는다.\"",
        ],
        won: "토랄프가 무릎을 꿇는다. 밧줄이 손에서 풀리고, 거인 팔뼈가 바닥에 무너지며 쇠못 몇 개가 튀어 나간다.",
      },
    ],
    reward: { gold: 25 },
    done: ["main:barrow"],
    log: "블리크본 배로우에서 본바인더의 부두목 토랄프를 쓰러뜨렸다.",
    saga: "m_fallen",
  },
];
