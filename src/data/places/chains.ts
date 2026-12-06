// 네 지역 사슬 고정 장소(호어클리프 굴·블랙파인 롯지·위핑월 얼음굴·크로우힐 움막).

import { BERN, GUNNAR, SIGURD, THORSTEIN, type PlaceDef } from "./types";

export const CHAIN_PLACES: readonly PlaceDef[] = [
  {
    // 프로스트비크 첫 사슬 "얼어붙은 해안 굴"의 끝 (docs/world/story-chains.md). 어부 요르겐에게 길을 들어야 나온다
    id: "hoarcliff_cave",
    name: "호어클리프 굴",
    region: "harbor",
    needs: ["hoar:jorgen"],
    without: ["hoar:done"],
    hint: "해안 절벽 너머 호어클리프 굴로 빠지는 샛길",
    enter: [
      "샛길 끝, 검은 해안 절벽 아래로 얼어붙은 동굴 입구가 입을 벌리고 있다. 파도 포말마저 바위 끝에 고드름처럼 굳어 있다.",
      "요르겐이 말한 호어클리프 굴이다. 굴 안쪽에서 겨울 바닷바람과는 다른 차가운 기운이 흘러나온다.",
    ],
    rooms: [
      ["hoar_gate_threat", "hoar_gate_paid", "hoar_gate_promised"],
      ["hoar_irsa"],
    ],
    branches: [[1, "empty"], [2, "shelter"]],
    chiefs: [
      {
        needs: ["hoar:promised"],
        enemy: SIGURD,
        sneak: true,
        intro: [
          "가장 안쪽 얼음 방. 바닥에 반쯤 묻힌 누런 거인 뼈 조각 앞에서 털외투가 얼어붙은 망자가 등을 돌리고 서 있다.",
          "서리빛 한손 도끼를 쥔 채 뼈 조각을 내려다보고 있다. 아직 이쪽을 못 봤다.",
        ],
        won: "시구르드가 얼음 바닥 위로 무너진다. 서리 낀 도끼가 미끄러지며 맑은 쇳소리를 낸다.",
      },
      {
        needs: ["hoar:threat"],
        enemy: SIGURD,
        intro: [
          "가장 안쪽 얼음 방. 거인 뼈 조각 앞에 선 망자가 입구 쪽 소란을 들은 듯 이미 이쪽을 노려보고 있다.",
          "얼어붙은 선장 시구르드가 서리빛 도끼를 들어 올린다. 도끼날을 타고 푸른 서리가 번진다.",
        ],
        won: "시구르드가 얼음 바닥 위로 무너진다. 서리 낀 도끼가 미끄러지며 맑은 쇳소리를 낸다.",
      },
      {
        enemy: SIGURD,
        intro: [
          "가장 안쪽 얼음 방. 얼음에 박힌 낡은 선체 용골 옆에서 망자 하나가 서리빛 도끼를 짚고 일어선다.",
          "등 뒤 얼음벽에 박힌 거인 뼈 조각이 푸르게 숨을 쉰다. 얼어붙은 선장 시구르드가 걸음을 옮긴다.",
        ],
        won: "시구르드가 얼음 바닥 위로 무너진다. 서리 낀 도끼가 미끄러지며 맑은 쇳소리를 낸다.",
      },
    ],
    reward: { gold: 20, item: "winterbite" },
    chest: true,
    done: ["hoar:done"],
    log: "호어클리프 굴에서 얼어붙은 선장 시구르드를 쓰러뜨리고 이르사와 동행하게 되었다.",
    ending: "hoar_end",
  },

  // ── 파인쉐이드 사슬 "사람을 무는 늑대" (docs/world/story-chains.md). 시그리드에게 길을 들어야 나온다 ──
  {
    id: "resin_lodge",
    name: "블랙파인 롯지",
    region: "pines",
    needs: ["biter:sigrid"],
    without: ["biter:done"],
    hint: "솔숲 깊이 블랙파인 롯지로 빠지는 샛길",
    enter: [
      "샛길이 끝나는 곳에 검은 소나무 통나무로 이음매를 메운 움막이 있다. 송진이 오래되어 벽이 검다.",
      "시그리드가 말한 곳이다. 움막 둘레의 눈에 늑대 발자국과 사람 발자국이 뒤섞여 있다.",
    ],
    rooms: [["resin_gate_mob", "resin_gate_paid", "resin_gate_promised"], ["resin_den"]],
    branches: [[1, "shelter"]],
    chiefs: [
      {
        needs: ["biter:mob"],
        enemy: BERN,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 사냥칼을 쥐고 서 있다. 바깥의 횃불 소리를 다 들었다는 얼굴이다.",
          "\"불을 들고 오면 늑대도 사람도 똑같이 이빨을 드러내지.\" 베른의 눈이 노랗게 번득인다.",
        ],
        won: "베른이 무릎을 꿇는다. 사냥칼이 손에서 떨어진다.",
      },
      {
        needs: ["biter:paid"],
        enemy: BERN,
        sneak: true,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 등을 돌리고 앉아 사냥칼을 갈고 있다. 해 질 녘 사냥을 나설 참이다.",
          "아직 이쪽을 못 봤다.",
        ],
        won: "베른이 숫돌 위로 쓰러진다. 사냥칼이 손에서 떨어진다.",
      },
      {
        enemy: BERN,
        intro: [
          "움막 안쪽, 잿빛 머리를 한 사내가 이쪽을 보고 서 있다. 칼은 뽑지 않았다.",
          "\"시그리드가 보낸 사람이군. 덫길을 피해 온 걸 보니.\" 베른이 천천히 칼을 뽑는다.",
          "\"말로 끝날 일이면 좋겠지만, 나는 이제 내 말을 못 믿어.\"",
        ],
        won: "베른이 무릎을 꿇는다. 사냥칼이 손에서 떨어진다.",
      },
    ],
    reward: { gold: 20, item: "grey_cloak" },
    done: ["biter:done"],
    log: "블랙파인 롯지에서 사람을 무는 늑대, 베른을 쓰러뜨렸다.",
    ending: "biter_end",
  },

  // ── 윈드워치 사슬 "얼음 속의 옛 순찰대". 회그니에게 길을 들어야 나온다 ──
  {
    id: "weeping_wall",
    name: "위핑월 얼음굴",
    region: "plateau",
    needs: ["patrol:hogni"],
    without: ["patrol:done"],
    hint: "빙하 끝 위핑월로 빠지는 샛길",
    enter: [
      "빙하 끝, 높다란 얼음 벽이 바람을 받아 낮게 운다. 사람 목소리 같다.",
      "회그니가 말한 곳이다. 벽 밑동에 얼음굴 입구가 검게 벌어져 있다.",
    ],
    rooms: [["ww_gate_greedy", "ww_gate_sold", "ww_gate_promised"], ["ww_hall"]],
    branches: [[1, "shelter"], [2, "empty"]],
    chiefs: [
      {
        needs: ["patrol:greedy"],
        enemy: THORSTEIN,
        intro: [
          "가장 안쪽, 얼음 기둥 하나가 갈라지며 털가죽을 두른 사내가 걸어 나온다. 수염에 서리가 엉겨 있다.",
          "\"봉급 상자를 찾나.\" 목소리가 얼음 벽에서 울린다. \"열두 명이 지키고 있다. 이제 열셋이다.\"",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
      {
        needs: ["patrol:sold"],
        enemy: THORSTEIN,
        intro: [
          "가장 안쪽, 얼음 기둥 하나가 갈라지며 털가죽을 두른 사내가 걸어 나온다. 수염에 서리가 엉겨 있다.",
          "\"교대인가.\" 토르스테인이 대검을 든다. \"아니군. 교대는 오지 않았지. 사십 년 동안.\"",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
      {
        enemy: THORSTEIN,
        sneak: true,
        intro: [
          "가장 안쪽, 얼음 기둥 속에서 털가죽을 두른 사내가 등을 돌린 채 걸어 나온다. 얼음이 그의 둘레만 녹아 있다.",
          "순찰을 도는 것처럼 천천히 걸음을 옮긴다. 아직 이쪽을 못 봤다.",
        ],
        won: "토르스테인이 무너진다. 서리가 그의 몸에서 김처럼 빠져나간다.",
      },
    ],
    reward: { gold: 15, item: "frost_oath" },
    done: ["patrol:done"],
    log: "위핑월 얼음굴에서 옛 순찰대장 토르스테인을 잠재웠다.",
    ending: "ww_end",
  },

  // ── 본베일 사슬 "과부의 반지". 오드에게 길을 들어야 나온다 ──
  {
    id: "crow_hill",
    name: "크로우힐 움막",
    region: "bones",
    needs: ["grave:odd"],
    without: ["grave:done"],
    hint: "크로우힐의 도굴꾼 움막으로 빠지는 샛길",
    enter: [
      "까마귀 떼가 앉은 언덕 비탈에, 봉분을 반쯤 파고 들어앉힌 움막이 있다. 문 옆에 삽이 줄지어 기대 서 있다.",
      "오드가 말한 곳이다.",
    ],
    rooms: [["ch_gate_threat", "ch_gate_lied", "ch_gate_promised"], ["ch_loot"]],
    branches: [[1, "empty"]],
    chiefs: [
      {
        needs: ["grave:threat"],
        enemy: GUNNAR,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 날을 갈아 세운 삽을 어깨에 메고 기다리고 있다.",
          "\"관목수 녀석이 꼬마를 보냈더군. 영주한테 이른다고? 무덤 흙은 영주 앞에서도 말이 없어.\"",
        ],
        won: "군나르가 제가 판 흙더미 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
      {
        needs: ["grave:lied"],
        enemy: GUNNAR,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 장물 자루를 뒤적이다 고개를 든다.",
          "\"오드가 보낸 손님이라고? 오드는 손님을 보낸 적이 없어.\" 군나르가 삽을 집어 든다.",
        ],
        won: "군나르가 제가 판 흙더미 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
      {
        enemy: GUNNAR,
        sneak: true,
        intro: [
          "움막 가장 안쪽, 덩치 큰 사내가 장물 자루를 베고 코를 골고 있다. 오드 말대로 낮에는 잔다.",
          "삽은 팔이 닿는 곳에 있다. 아직 깨지 않았다.",
        ],
        won: "군나르가 장물 자루 위로 쓰러진다. 삽날이 땅에 박힌다.",
      },
    ],
    reward: { gold: 15, item: "grave_mail" },
    done: ["grave:done"],
    log: "크로우힐 움막에서 도굴꾼 삽날 군나르를 쓰러뜨렸다.",
    ending: "ch_end",
  },
];
