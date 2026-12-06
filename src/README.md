# 코드 지도

작업 전에 이 표에서 열 파일만 고른다. 파일 첫 줄 주석이 역할이고, 모든 프로덕션 파일은 300줄 이하로 유지한다.
import는 정의 파일을 직접 가리킨다(데이터 배열 조합 레지스트리 외 배럴 파일 없음).
밸런스 숫자를 찾을 때는 `[임시값]`을 Grep한다. 공통 글은 `content/`, 지역·이벤트·장소 글은 `data/`에 있다.

## 자주 하는 작업 → 열 파일

| 작업 | 열 파일 (최대 3) | 메모 |
| --- | --- | --- |
| 새 이벤트 (길·사슬·숨은 장소) | `data/events/<지역>/{field,chain,hidden}.ts`, `data/events/types.ts` | 새 항목은 파일 끝에(순서가 시드 결과를 바꾼다). `registry.ts` 배열 순서 유지 |
| 새 브라더후드 장면·의뢰 | `data/events/brotherhood/{hall,missions}.ts` | 회관 로직은 `core/world/brotherhood.ts` |
| 새 적 | `data/regions-defs.ts`, `data/foes-low.ts` 또는 `foes-high.ts`, `data/foes.ts` | `STORY_ENEMIES`는 `data/regions.ts`, 상태 묘사는 `FOE_KINDS`, 그림은 `ui/art/enemies/` |
| 적의 넷째 줄 바꾸기 | `data/foes-low.ts` 또는 `data/foes-high.ts` | 틀(cost·check·cond) 판정은 `core/combat/scene-odds.ts` |
| 일반 싸움 장면 수정 | `core/combat/scene.ts`, `core/combat/scene-odds.ts`, `content/combat.ts` | 선택지는 `ui/choices/battle.ts` |
| 우두머리·턴제 전투 수정 | `core/combat/battle.ts`, `core/combat/boss-turn.ts`, `data/bosses.ts` | 정예는 `data/elites.ts`, 출현은 `data/regions-defs.ts`·`data/places/` |
| 새 아이템 | `data/items.ts`, `core/character/items.ts` | 상점 선택지는 `ui/choices/shop.ts`, 한 줄 표시는 `ui/item-label.ts` |
| 새 고정·숨은 장소 | `data/places/{types,chains,hidden,special}.ts`, `data/events/<지역>/` | 레지스트리·조회는 `data/places.ts`, 그림은 `ui/art/scenes/registry.ts` |
| 새 화면 (마을 시설 등) | `core/state.ts`, `core/actions/town.ts`, `ui/choices/town.ts` | `GameState`·`screenOpen` / `TownActions` / 그림은 `ui/art/scene.ts` |
| 저장 형식 변경 | `core/state.ts`, `core/infra/save.ts`, `tests/core/save.test.ts` | `SAVE_VERSION` 올리고 모양 검사 갱신(개발 중 구버전 마이그레이션 없음) |
| 길·거리 | `data/regions.ts` | `ROADS`, `START_REGION`. 길 계산은 `core/explore/travel.ts` |
| 던전 구조 | `core/explore/dungeon.ts`, `core/actions/dungeon.ts`, `ui/choices/dungeon.ts` | 던전 지도는 `ui/art/dungeon-map.ts` |
| 동료 이르사 | `core/world/companion.ts`, `core/world/companion-ops.ts`, `data/irsa/` | 도트 실루엣은 `ui/art/scenes/sprites.ts` |
| 의뢰·게시판·일지 | `core/world/quests.ts`, `data/quests.ts`, `ui/side/journal.ts` | 게시판 선택지는 `ui/choices/town.ts` |
| 룬·옛 글자·기술 | `core/character/{magic,letters,skills}.ts`, `data/{runes,letters}.ts` | 보조 화면은 `ui/side/powers.ts`, 공통 글은 `content/character.ts` |
| 낮밤·날씨 | `core/explore/{time,weather}.ts`, `ui/art/scenes/weather.ts` | 애니메이션 CSS는 `ui/styles/weather.css`, 글은 `content/explore.ts` |
| 오프닝·메인 이야기 | `data/opening.ts`, `data/main.ts`, `core/actions/story.ts` | 장면 그림 매핑은 `ui/art/scene.ts`, 프롤로그는 `ui/title.ts` |
| 스타일(CSS) 수정 | `ui/styles/<영역>.css` | `base`·`hud`·`scene`·`weather`·`maps`·`choices`·`fx`·`side`·`side-list`·`screens` |

## core/ — 화면과 떨어진 순수 게임 규칙

- **루트**: `game.ts`(입구·조립) · `state.ts`(`GameState`·`newState`·`screenOpen`) · `run.ts`(`Run` 문맥·공용 판정) · `timeline.ts`(줄 단위 프레임 스냅샷·복귀 전환) · `flow.ts`(마을 도착·다음 걸음·장면 끝)
- **`actions/`** 화면별 행동(인터페이스+구현): `town.ts` · `road.ts` · `battle.ts` · `event.ts` · `dungeon.ts` · `trade.ts` · `bag.ts` · `story.ts`
- **`combat/`** 전투·적: `battle.ts`(턴제 본체) · `boss-turn.ts`(우두머리·적 차례·약점) · `scene.ts`(장면 싸움 실행) · `scene-odds.ts`(장면 확률·넷째 줄) · `enemy.ts`(적 생성·스케일)
- **`character/`** 플레이어·성장·장비: `player.ts` · `skills.ts` · `items.ts` · `magic.ts`(룬) · `letters.ts`(옛 글자)
- **`explore/`** 길·던전·환경: `travel.ts` · `choices.ts`(길 위 선택지 뽑기) · `dungeon.ts`(방 트리·고정 장소) · `time.ts`(낮밤) · `weather.ts`(눈 날씨)
- **`world/`** 이야기·세력·동료: `events.ts` · `quests.ts` · `brotherhood.ts` · `companion.ts`(이르사 상태·신뢰·호감) · `companion-ops.ts`(이르사 전투·마을·여정) · `talk.ts`(소문) · `clues.ts`(실마리) · `flags.ts`(표식)
- **`infra/`** 기반 유틸: `save.ts` · `rng.ts` · `keys.ts`

## content/ — 화면 공통 글

- `format.ts` 조사(`josa`)·결정적 변주(`vary`)
- `explore.ts` 던전·여행·마을·낮밤·날씨·야영·숨은 장소 글
- `combat.ts` 전투·은신·장면 싸움·우두머리·적 상태·죽음 글
- `character.ts` 아이템·상점·룬·기술·레벨·짐·옛 글자 글
- `world.ts` 처음 화면·프롤로그·의뢰·일지·브라더후드·메인 글

## data/ — 글·숫자·목록 (로직 없음, 조회 함수만)

- **지역·적**: `regions.ts`(타입·길·조회) · `regions-defs.ts`(4개 지역 정의) · `foes.ts`(타입·`FOE_KINDS`·병합) · `foes-low.ts` · `foes-high.ts` · `bosses.ts` · `elites.ts`
- **장소**: `places.ts`(레지스트리·조회) · `places/{types,chains,hidden,special}.ts`
- **이벤트**: `events/registry.ts`(모음·조회) · `events/types.ts` · `events/common.ts` · `events/dungeon.ts` · `events/{harbor,pines,bones,plateau}/{field,chain,hidden}.ts` · `events/brotherhood/{hall,missions}.ts`
- **기타**: `items.ts` · `runes.ts` · `races.ts` · `letters.ts` · `quests.ts` · `clues.ts` · `rumors.ts` + `rumors/{harbor-pines,bones-plateau}.ts` · `opening.ts` · `main.ts` · `irsa/{ambient,camp,lines,reactions,scenes-late}.ts`

## ui/ — 브라우저 화면

- **루트**: `session.ts`(화면 한 판·렌더 루프) · `ui-state.ts`(`UiState`·`Handlers`) · `handlers.ts` · `storage.ts`(localStorage) · `render.ts` · `title.ts` · `hud.ts` · `fx.ts` · `widgets.ts` · `item-label.ts` · `style.css`(CSS 진입점)
- **`choices/`** 선택지: `choices.ts`(분기) · `battle.ts` · `dungeon.ts` · `shop.ts` · `town.ts`
- **`side/`** Tab 보조 화면: `panel.ts`(틀) · `gear.ts` · `powers.ts` · `journal.ts`
- **`input/`** 조작: `cursor.ts`(선택지·2차원 커서 이동) · `keys.ts`(키 바인딩)
- **`art/`** 도트 그림·지도: `scene.ts`(장면 선택) · `story.ts`(타이틀·프롤로그) · `pixel.ts`(공용 픽셀맵 SVG) · `world-map.ts` · `world-map-parts.ts` · `dungeon-map.ts` · `scenes/{weather,sprites,registry}.ts` · `enemies/{enemy,png-sprites}.ts`(전투 합성·PNG) · `enemies/{maps-beasts,maps-foes,render-beasts,render-foes}.ts`(SVG 도트)
- **`styles/`** CSS 모듈: `base.css` · `hud.css` · `scene.css` · `weather.css` · `maps.css` · `choices.css` · `fx.css` · `side.css` · `side-list.css` · `screens.css`

## 그 밖

- `main.ts` 브라우저 진입점
- `sim/` 밸런스 시뮬레이션 (`npm run sim`): `bot.ts`(전투·길·던전) · `bot-town.ts`(마을·상점·회관) · `run.ts`(단일 판 실행) · `report.ts`(표 출력) · `balance.sim.test.ts`
- `tests/` 단위·통합 테스트 (`npm test`): `testkit.ts` · `core/*.test.ts` · `ui/*.test.ts`
