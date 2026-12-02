// 네 지역 사슬 고정 장소(소금 창고·검은 송진 움막·울음 빙벽·까마귀 언덕).

import { BERN, GUNNAR, KNUT, THORSTEIN, type PlaceDef } from "./types";

export const CHAIN_PLACES: readonly PlaceDef[] = [
  {
    // 서리항 첫 사슬 "귀한 집 살림 궤짝"의 끝 (docs/world/story-chains.md). 토르발에게 길을 들어야 나온다
    id: "salt_store",
    name: "버려진 소금 창고",
    region: "harbor",
    needs: ["chest:torval"],
    without: ["chest:done"],
    hint: "해안 길에서 버려진 소금 창고로 빠지는 샛길",
    enter: [
      "샛길 끝, 파도에 반쯤 먹힌 소금 창고가 있다. 지붕이 내려앉았는데 안쪽에서 불빛이 샌다.",
      "토르발이 말한 곳이다.",
    ],
    rooms: [
      ["salt_gate_threat", "salt_gate_paid", "salt_gate_lied"],
      ["salt_irsa"],
    ],
    branches: [[1, "empty"], [2, "shelter"]],
    chiefs: [
      {
        needs: ["chest:lied"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 궤짝 더미 앞에 덩치 큰 사내가 도끼를 쥐고 서 있다. 처음부터 이쪽을 보고 있었다.",
          "\"영주 사람이라고? 저울 영감은 속아도 나는 안 속아. 영감이 사람을 보내 미리 알려 줬거든.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        needs: ["chest:threat"],
        enemy: KNUT,
        intro: [
          "가장 안쪽, 횃불을 셋이나 밝혀 둔 방에 덩치 큰 사내가 도끼를 어깨에 걸치고 서 있다.",
          "\"저울 영감 멱살을 잡았다며. 그 손 구경 좀 하자.\"",
        ],
        won: "크누트가 소금 자루 위로 무너진다. 손에서 도끼가 미끄러진다.",
      },
      {
        enemy: KNUT,
        sneak: true,
        intro: [
          "가장 안쪽, 덩치 큰 사내가 등을 돌리고 앉아 장부에 무언가 적고 있다. 도끼는 궤짝에 기대 두었다.",
          "아직 이쪽을 못 봤다.",
        ],
        won: "크누트가 장부 위로 무너진다. 잉크병이 엎어져 숫자들이 번진다.",
      },
    ],
    reward: { gold: 20, item: "saltfang" },
    chest: true,
    done: ["chest:done"],
    log: "버려진 소금 창고에서 크누트를 쓰러뜨리고 이르사를 다시 만났다.",
    ending: "salt_end",
  },

  // ── 솔그늘 사슬 "사람을 무는 늑대" (docs/world/story-chains.md). 시그리드에게 길을 들어야 나온다 ──
  {
    id: "resin_lodge",
    name: "검은 송진 움막",
    region: "pines",
    needs: ["biter:sigrid"],
    without: ["biter:done"],
    hint: "솔숲 깊이 검은 송진 움막으로 빠지는 샛길",
    enter: [
      "샛길이 끝나는 곳에 송진으로 이음매를 메운 통나무 움막이 있다. 송진이 오래되어 벽이 검다.",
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
          "\"시그리드가 보낸 사람이군. 덫길을 피해 온 걸 보니.\" 그가 천천히 칼을 뽑는다. \"말로 끝날 일이면 좋겠지만, 나는 이제 내 말을 못 믿어.\"",
        ],
        won: "베른이 무릎을 꿇는다. 사냥칼이 손에서 떨어진다.",
      },
    ],
    reward: { gold: 20, item: "grey_cloak" },
    done: ["biter:done"],
    log: "검은 송진 움막에서 사람을 무는 늑대, 베른을 쓰러뜨렸다.",
    ending: "biter_end",
  },

  // ── 하얀 고원 사슬 "얼음 속의 옛 순찰대". 회그니에게 길을 들어야 나온다 ──
  {
    id: "weeping_wall",
    name: "울음 빙벽 얼음굴",
    region: "plateau",
    needs: ["patrol:hogni"],
    without: ["patrol:done"],
    hint: "빙하 끝 울음 빙벽으로 빠지는 샛길",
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
          "\"교대인가.\" 그가 대검을 든다. \"아니군. 교대는 오지 않았지. 사십 년 동안.\"",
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
    log: "울음 빙벽에서 옛 순찰대장 토르스테인을 잠재웠다.",
    ending: "ww_end",
  },

  // ── 뼈의 골짜기 사슬 "과부의 반지". 오드에게 길을 들어야 나온다 ──
  {
    id: "crow_hill",
    name: "까마귀 언덕 움막",
    region: "bones",
    needs: ["grave:odd"],
    without: ["grave:done"],
    hint: "까마귀 언덕의 도굴꾼 움막으로 빠지는 샛길",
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
          "\"오드가 보낸 손님이라고? 오드는 손님을 보낸 적이 없어.\" 그가 삽을 집어 든다.",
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
    log: "까마귀 언덕 움막에서 도굴꾼 삽날 군나르를 쓰러뜨렸다.",
    ending: "ch_end",
  },
];
