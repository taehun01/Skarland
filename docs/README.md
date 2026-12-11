# 스카르란드 (Skarland) 문서 지도

새 세션에서 가장 먼저 읽는 진입점이다.

## 피치

도트 그래픽, 텍스트, 선택지만으로 만드는 스카이림풍 북방 판타지 텍스트 RPG.
눈 덮인 북방 네 지역을 오가며 싸우고, 줍고, 의뢰를 받고, 던전에 들어간다. 쓰는 만큼 기술이 오르고 세계는 내가 한 일을 기억한다.

- **방향**: 스카이림풍 북방 판타지. 작게 만들어 직접 돌려 보며 방향을 잡는다. 이야기는 메인과 서브로 나누고, 보스는 스토리에 맞춰 나온다.
- **기술**: 웹 (TypeScript + Vite, 프레임워크 없음). — 텍스트·UI에 강하고 브라우저로 바로 확인하며 만들 수 있으며 PC·모바일 모두 열려 있어서.
- **배포**: PC(exe) 우선, 모바일 가능성 유지 (포장 방식은 `open-questions.md`).

## 작업 → 읽을 문서 (최대 2~3개)

| 작업 | 열 문서 | 메모 |
| --- | --- | --- |
| 새 세션 / 현재 할 일 파악 | `docs/README.md`, `docs/goals/` 진행 중 파일 | 진행 중 목표가 없으면 `docs/open-questions.md`, 코드 작업은 `src/README.md` 함께 |
| 탐험·지도·날씨·던전·마을·의뢰·저장·오프닝 | `docs/systems/exploration.md` | 규칙·흐름만 (지명·설정은 `world/regions.md`) |
| 전투·성장·자원·룬·장비·옛 글자 규칙 | `docs/systems/combat.md` | 수치는 코드 `[임시값]`·`playtests/` |
| 사슬·숨은 장소·브라더후드·이르사·메인 진행 틀 | `docs/systems/narrative.md` | 이야기·배경은 `world/story-*.md` |
| 화면·조작·연출·도트 그림 기준 | `docs/systems/ui-art.md` | 도트 후처리 도구는 `scripts/pixel-art/README.md` |
| 게임 내 글쓰기 (톤·종족·지명·던전·숨은 장소) | `docs/world/README.md`, `docs/world/regions.md` | 종족·이름 규칙은 `world/README.md` |
| 인물 대사·외형·말투·버릇 검수 | `docs/world/people.md` | 모든 고정 인물의 목소리 기준 |
| 메인 이야기·옛 글자·브라더후드·이르사 배경 | `docs/world/story-main.md` | 큰 줄기와 떡밥 |
| 지역별 사슬 이야기·분기·보상 | `docs/world/story-chains.md` | 프로스트비크·파인쉐이드·윈드워치·본베일 |
| 미결정 사항·밸런스 과제 | `docs/open-questions.md`, `playtests/` | 정해지면 알맞은 문서로 옮기고 삭제 |
