# 도트 그림 후처리 파이프라인

이미지 생성으로 만든 고해상도 원화 PNG를 게임 장면(`320×110`)·투명 스프라이트·낮/밤 변형용 인덱스 도트 PNG로 정리한다. 외부 npm 패키지 없이 Node.js 기본 `zlib`만 쓴다.

## 실행

### 장면 배경 (`320×110`)

```bash
node scripts/pixel-art/process-scene.mjs <원본.png> src/assets/scenes/<이름>.png --palette green_warm
```

### 인물·적 스프라이트 (투명 PNG)

```bash
node scripts/pixel-art/process-sprite.mjs <원본.png> src/assets/sprites/<이름>.png --height 34 --palette green_cool
```

- 단색 크로마키 배경(마젠타 `#ff00ff` 등)을 제거하고 전경만 크롭해 목표 높이(`--height`)에 맞춘 투명 인덱스 PNG(`tRNS`)로 저장한다.
- `--brightness`: 낮/밤 톤 보정 (예: 밤 변형 `0.78`)
- `--outline`: 1px 어두운 실루엣 외곽선 추가

### 낮 ↔ 밤 구도 일치 리라이터

```bash
node scripts/pixel-art/relight.mjs <입력.png> <출력.png> --dir day2night --palette green_cool --aurora
```

- 완성된 `320×110` 인덱스 PNG의 픽셀 구도를 그대로 유지한 채 하늘·별·오로라·그림자 톤만 낮↔밤(`night2day` / `day2night`)으로 변환한다.
- 주요 옵션: `--aurora` / `--clear-aurora`, `--keep-cool` / `--keep-warm`, `--skyline-scan`, `--fill-pockets`, `--sky-max-y`, `--protect x,y,w,h`

## 공통 주요 옵션 (`process-scene.mjs` · `process-sprite.mjs`)

- `--palette`: 팔레트 프리셋 (`green_warm` 기본, `green_pure` 낮 자연 풍경, `green_cool` 서리·마법·고분, `green_full` 혼합)
- `--mode`: 리샘플 방식 (`sharp` 기본, `box` 부드러운 평균, `center` 격자 중심 샘플)
- `--dither`: 디더링 (`bayer2` 기본, `none`) / `--dither-strength <숫자>` (기본 `6`)
- `--crop x,y,w,h`: 자동 외곽 트림 대신 수동 크롭(픽셀 또는 `0~1` 비율)
- `--no-trim`: 자동 외곽 테두리·여백 제거 끄기
- `--width`, `--height`: 출력 크기 (장면 기본 `320×110`)

## 새 에셋 등록 위치

1. **장면 배경**: `src/assets/scenes/<이름>.png` 생성 → `src/ui/art/scenes/registry.ts`에 PNG import와 오버레이 등록 → 필요 시 `src/ui/art/scene.ts`에 장면 키 매핑.
2. **인물 스프라이트**: `src/assets/sprites/<이름>.png` 생성 → `src/ui/art/scenes/sprites.ts`에 등록.
3. **적 스프라이트**: `src/assets/enemies/<이름>.png` 생성 → `src/ui/art/enemies/png-sprites.ts`에 등록.
