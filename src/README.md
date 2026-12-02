# 코드 지도

작업 전에 이 표에서 열 파일을 고른다. 파일마다 첫 줄 주석이 역할이다. import 는 늘 정의 파일을 바로 가리킨다(모아 내보내는 파일 없음).
숫자를 고칠 때는 `[임시값]` 을 Grep 한다. 게임 안 글은 `content/text.ts`(공통)와 `data/`(지역·이벤트·장소마다)에 있다.

## 자주 하는 작업 → 열 파일

| 작업 | 열 파일 (최대 3) | 메모 |
| --- | --- | --- |
| 새 이벤트 (길·던전·마을 장면) | `data/events/<지역>.ts` | 형식은 `data/events/types.ts`. 새 것은 파일 끝에 (순서가 시드 결과를 바꾼다). 길·던전 이벤트는 `irsa`(이르사 한마디)도 같이 |
| 새 적 | `data/regions.ts`, `data/foes.ts` | 지역 적은 `enemies`, 이벤트 전용은 `STORY_ENEMIES`. 넷째 줄과 `FOE_KINDS`(상태 묘사)는 foes. 그림은 `ui/art-enemy.ts`(없으면 사람 모양) |
| 적의 넷째 줄 바꾸기 | `data/foes.ts` | 틀(cost·check·cond)은 그대로, 판정은 `core/scene.ts` |
| 새 장면 싸움 행동 | `core/scene.ts`, `ui/choices-battle.ts`, `content/text.ts` | `SceneAction` 에 이름, `sceneTurn` 에 판정, `SCENE_TEXT` 에 글 |
| 새 우두머리 | `data/bosses.ts`, `data/regions.ts` 또는 `data/places.ts`, `data/foes.ts` | 약점·고유 행동·힌트는 bosses, 나오는 곳은 던전 `chief`/`heirs` 나 장소 `chief`, 상태 묘사는 `FOE_KINDS` |
| 새 아이템 | `data/items.ts` | `ITEMS`·`DROPS`. 새 쓰기 효과면 `core/items.ts` `useItem`, 아이콘은 `ui/icons.ts` |
| 새 고정·숨은 장소 | `data/places.ts`, `data/events/<지역>.ts` | 방 장면은 이벤트. 그림은 `ui/art-scenes.ts` (`src/assets/scenes/`) |
| 새 화면 (마을 시설 같은 장면 하나) | `core/state.ts`, `core/play-town.ts`, `ui/choices-town.ts` | 상태 칸·`newState`·`screenOpen` / `TownActions` 에 들어가기·행동 / 선택지는 `h.play((g) => g.새행동())`. 그림은 `ui/art.ts` |
| 저장 형식 변경 | `core/state.ts`, `core/save.ts`, `core/save.test.ts` | `SAVE_VERSION` 올리고 `migrate` 에 옛 저장 옮기기, 모양 확인 |
| 길·거리 | `data/regions.ts` | `ROADS`, `START_REGION` |
| 던전 구조 (06) | `core/dungeon.ts`, `core/play-dungeon.ts`, `ui/choices-dungeon.ts` | 생성·`Dungeon` 타입 / 진행 / 갈림길 선택지. 던전 지도는 `ui/dungeon-map.ts` |

## core/ — 화면과 떨어진 규칙 (테스트·시뮬레이션이 그대로 돌린다)

- `game.ts` 입구: `newGame`·`resumeGame`, `Game` = `state` + 화면별 `*Actions` 를 모은 것
- `state.ts` `GameState` 모양, 새 판 첫 상태, 다른 화면이 열렸나(`screenOpen`)
- `run.ts` 한 판의 문맥(`Run`: 상태·난수·hooks)과 공용 판정(마을인가·길 위인가·막혔나·죽었나·한 걸음)
- `flow.ts` 장면 사이 흐름: 마을 도착, 다음 걸음, 장면 끝
- `play-*.ts` 화면별 행동(인터페이스와 구현이 한 파일): `town` 마을 · `road` 길 · `battle` 싸움 뒤처리 · `event` 이벤트 · `dungeon` 던전 진행 · `trade` 상점·룬새김이 · `bag` 짐·레벨업 · `story` 오프닝·메인 장면
- `choices.ts` 길 위 선택지 뽑기와 `Choice` · `dungeon.ts` 던전·고정 장소 생성과 `Dungeon` · `travel.ts` 길 걷기 계산
- `battle.ts` 턴제 한 턴(우두머리·정예) · `scene.ts` 일반 싸움 장면 · `enemy.ts` 적 만들기와 세기
- `player.ts` 플레이어 수치 · `skills.ts` 기술·레벨 · `magic.ts` 룬 · `letters.ts` 옛 글자 · `items.ts` 물건 쓰기·값·진열·전리품
- `events.ts` 이벤트 결과 풀이 · `quests.ts` 의뢰 · `companion.ts` 이르사 · `brotherhood.ts` 형제단 · `talk.ts` 소문 · `clues.ts` 실마리
- `flags.ts` 표식 · `time.ts` 낮밤 · `weather.ts` 눈 날씨 · `rng.ts` 난수 · `save.ts` 저장 형식과 옛 버전 옮기기 · `keys.ts` 타입 있는 `keysOf`
- `testkit.ts` 테스트 도우미(판 진행, `testPlayer`·`fixedRng`·`atTown`·`walkInto`) · `*.test.ts` 영역별 테스트

## data/ — 글·숫자·목록 (로직 없음, 찾기 함수만)

- `regions.ts` 지역·길 단서·적·던전 우두머리·`ROADS` · `places.ts` 고정·숨은 장소 · `foes.ts` 적 넷째 줄·종류 · `bosses.ts` 우두머리 약점 · `elites.ts` 정예
- `events/` 이벤트: `registry.ts` 모음과 찾기, `types.ts` 형식, 나머지는 지역·던전·형제단별 데이터
- `items.ts` 물건 · `runes.ts` 룬 · `races.ts` 종족 · `letters.ts` 옛 글자 · `quests.ts` 고유 의뢰·배달품 · `rumors.ts` 소문 · `clues.ts` 실마리
- `opening.ts` 오프닝 장면 · `main.ts` 메인 첫 장 장면 · `irsa/` 이르사의 말·반응·모닥불 장면

## content/

- `text.ts` 화면 공통 글과 조사(`josa`), 적 상태 묘사

## ui/ — 브라우저 화면

- `session.ts` 화면 한 판(게임·화면 상태·장면 구간·다시 그리기) · `handlers.ts` 버튼 손잡이(`play`/`keep` + 화면 전용) · `keys.ts` 키 조작
- `ui-state.ts` `UiState`·`Handlers` 모양 · `storage.ts` localStorage(저장 칸·개발 모드)
- `render.ts` 게임 화면 틀 · `title.ts` 처음 화면·프롤로그 · `hud.ts` 위치·길 막대·적 상태
- `choices.ts` 선택지 칸 고르기 → `choices-battle` · `choices-shop` · `choices-town` · `choices-dungeon`
- `side-panel.ts` 보조 화면 틀 → `side-gear` · `side-powers` · `side-journal`
- `art.ts` 장면 그림 고르기 → `art-scenes`(07.5 하이브리드 PNG+오버레이) · `art-story`(처음 화면·프롤로그) · `art-enemy`(적 스프라이트)
- `world-map.ts` 세계 지도 · `dungeon-map.ts` 던전 가로 지도 · `icons.ts` 아이콘 · `fx.ts` 연출 비교 · `widgets.ts` 버튼·선택지 목록·막대 · `item-label.ts` 물건 한 줄 글
- `style.css` 모양

## 그 밖

- `main.ts` 브라우저 입구 (세션·손잡이·키를 잇는다)
- `sim/` 밸런스 시뮬레이션: `bot.ts` 봇, `run.ts` 판 돌리기와 표, `balance.sim.test.ts` (`npm run sim`)
