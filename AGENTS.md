# 스카르란드 (Skarland) – 스카이림풍 오리지널 텍스트 판타지 RPG

도트 그래픽, 텍스트, 선택지만으로 만드는 스카이림풍 오리지널 판타지 RPG. 웹 (TypeScript + Vite, 프레임워크 없이).
**작게 만들어 돌려보며 방향을 잡는다.** 처음부터 끝까지 기획하지 않는다.

> 이 파일이 모든 AI(Claude·Codex·Gemini 등) 공통 규칙의 원문이다. CLAUDE.md·GEMINI.md 는 이 파일을 가리키기만 한다. 규칙을 바꿀 때는 이 파일만 고친다.

## 문서 (사실 하나는 한 문서에만)

- docs/README.md : 피치와 "작업 → 읽을 문서" 지도 (가장 먼저 읽을 것)
- docs/systems/ : 지금 게임 규칙 + 결정 이유 (exploration·combat·narrative·ui-art)
- docs/world/ : 세계관 (README·regions·people·story-main·story-chains). 게임 안의 모든 글은 이를 따른다
- docs/goals/ : 지금 목표 계획과 체크리스트 (완료 이력은 README.md, 상세 기록은 git)
- docs/open-questions.md : 아직 정하지 않은 것
- playtests/ : 플레이 기록과 시뮬레이션 결과 (이전 기록은 archive/). 숫자는 이것과 코드의 `[임시값]` 에만
- src/README.md : 코드 지도. 파일별 역할과 "작업 → 열 파일" 표 (코드 작업 전에 먼저 본다)

## 작업 규칙

- 작업 전 docs/README.md 와 지금 목표 문서를 읽고, 그 라우팅 표에 따라 systems/·world/ 중 필요한 파일만 연다. 전체는 /consistency 와 문서 개편 때만.
- 문서는 짧게. 이유는 한 줄, 숫자는 규칙의 모양을 정하는 것만.
- 결정은 Taehun이 한다. 설정 제안은 후보를 여러 개 내고, 고르기 전에는 문서에 반영하지 않는다. 기존 설정과 충돌하면 먼저 지적한다.
- 게임의 맛을 바꾼 결정은 그 규칙 줄 끝에 "— 이유"로 남긴다 (systems/, world/, docs/README.md). 뒤집히면 고쳐 쓰고 옛 줄은 지운다.
- 새 목표는 docs/goals/ 다음 번호로 만들고, 끝나면 끝난 규칙을 docs/systems/ 알맞은 파일로 옮긴 뒤 완료 이력을 docs/goals/README.md 에 한 줄 남기고 목표 문서는 삭제한다.
- 범위가 커지는 제안은 지금 목표에 미치는 영향을 같이 말하고, 지금 목표가 돌기 전에는 늘리지 않는 쪽을 먼저 권한다.
- 정할 것이 생기면 open-questions.md 에 넣고, 정해지면 지운다. 할 일이 안 정해진 세션은 거기서 하나를 추천한다.
- 큰 데이터는 나눠 둔다: 이벤트는 src/data/events/ 지역별 파일. 고칠 때 그 파일만 연다.
- `/consistency`, `/brainstorm`, `/critique`, `/playtest` 는 `.claude/commands/` 아래 같은 이름의 마크다운 파일에 절차가 있다. 요청되거나 규칙에서 언급되면 그 파일을 읽어 따른다.

## 작업 습관 (Taehun의 선호. 새로 알게 되면 여기에 적는다)

- AI 각자의 개인 메모리에 적지 않고 이 절에 적는다. 그래야 모든 AI가 같이 읽는다.
- 커밋은 매번 Taehun에게 묻고, 답을 받은 뒤에만 커밋·푸시한다. 한 번 승인받으면 그 커밋 하나에만 해당한다. — 묻지 않고 커밋하자 커밋이 너무 잘게 쪼개져 기록과 GitHub 잔디가 어지러워졌다.
- 커밋을 제안하는 때는 목표 단계 하나가 끝났을 때(코드·문서·완료 정리를 한 커밋에), 플레이 후 지시받은 수정 묶음을 다 반영했을 때, 문서만 고친 세션이 끝날 때뿐이다. 작은 수정이나 완료 표시만 따로 커밋하지 않는다.
- 커밋 제목은 `종류: 짧은 요약` 꼴로 쓰고, 요약은 20자 안팎의 명사형으로 한다. 종류는 `feat`(코드)·`docs`(문서)·`chore`(설정·정리)·`merge`(병합)다. 예: `feat: G7 동료 이르사`. 괄호 설명이나 나열은 붙이지 않고, 필요하면 본문에 몇 줄로 쓴다.
- 커밋 주 작성자는 Taehun으로 유지하고, 커밋할 때 메시지 끝에 작업한 AI의 co-author 줄을 항상 붙인다. 
  - Claude Code: `Co-authored-by: Claude <noreply@anthropic.com>`
  - OpenAI Codex: `Co-authored-by: Codex <noreply@openai.com>`
  - Gemini Antigravity: `Co-Authored-By: Gemini <176961590+gemini-code-assist[bot]@users.noreply.github.com>`
- 브랜치는 자동으로 만들지 않는다. main에서 바로 작업하고, 브랜치는 Taehun이 만들라고 할 때만 만든다. — 단계마다 브랜치를 만드는 방식은 번거로웠다.
- force push, 히스토리 재작성, 브랜치 삭제처럼 되돌리기 어려운 작업은 Taehun이 직접 요청한 경우가 아니면 먼저 묻는다. 비밀 정보(.env 등)는 커밋하지 않는다.

## 역할 ("게임의 맛을 바꾸나?" 바꾸면 Taehun, 아니면 AI)

- Taehun: 모든 결정, 재미 판단, 직접 플레이하고 고칠 것 지시 (코드도 글도 직접 쓰지 않음)
- AI (Claude·Codex·Gemini 등 작업하는 쪽): 후보·비평·모순 검사, 밸런스 시뮬레이션, 플레이 기록 정리, 문서 정리(반영 전 확인), 모든 코드·테스트·빌드, 게임 안의 모든 글(완성본. 임시면 코드 주석에만 표시, 화면에 [임시]를 붙이지 않음)
