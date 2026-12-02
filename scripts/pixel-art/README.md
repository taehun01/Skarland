# 07.5 배경 도트 후처리 파이프라인

이미지 생성으로 만든 고해상도 원화 PNG를 게임 장면 칸(`320x110`)에 맞는 선명한 도트 PNG로 정리한다. 외부 npm 패키지 없이 Node.js 기본 `zlib`만 쓴다.

## 실행

```bash
node scripts/pixel-art/process-scene.mjs <원본.png> src/assets/scenes/<이름>.png --palette green_warm
```

## 주요 옵션

- `--palette`: 팔레트 프리셋 (`green_warm` 기본, `green_pure` 낮 자연 풍경, `green_cool` 서리·마법·고분, `green_full` 혼합)
- `--mode`: 리샘플 방식 (`sharp` 기본, `box` 부드러운 평균, `center` 격자 중심 샘플)
- `--dither`: 디더링 (`bayer2` 기본, `none`) / `--dither-strength <숫자>` (기본 `6`)
- `--crop x,y,w,h`: 자동 외곽 트림 대신 수동 크롭(픽셀 또는 `0~1` 비율)
- `--no-trim`: 자동 외곽 테두리·여백 제거 끄기
- `--width`, `--height`: 출력 크기 (기본 `320` × `110`)

## 3단계 확장 방법

1. 새 장면의 낮·밤(또는 단일) 원화를 생성하고, 낮↔밤은 같은 원화를 편집해 구도를 일치시킨다.
2. `process-scene.mjs`로 `src/assets/scenes/<장면키>.png`에 저장한다.
3. `src/ui/art-scenes.ts`에 PNG import와 오버레이 설정을 등록한다. 등록되지 않은 장면은 기존 SVG로 폴백된다.
