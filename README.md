# Sunyunie

[홈페이지](https://sunyunie.github.io/) · [배포 현황](https://github.com/sunyunie/sunyunie.github.io/actions)

Astro로 만드는 정적 블로그와 인터랙티브 전시입니다. 달과 구름은 SVG, 밤하늘과 세 작품은 WebGL 2와 GLSL로 그립니다. 글꼴은 사이트에서 직접 제공합니다.

## 글 쓰기

이 폴더를 Codex에서 열고 원하는 작업을 말하세요.

- “오늘 작업한 메모를 개발 일지 초안으로 저장해 줘.”
- “지난 초안의 두 번째 문단을 다듬고 미리 보여 줘.”
- “확인한 초안을 오늘 날짜로 발행해 줘.”
- “밤하늘에 숨겨 둔 세 개의 별에서 오타를 고쳐서 바로 반영해 줘.”

초안은 이 PC의 `drafts/`에 보관합니다. 다른 기기와 자동 동기화되지 않습니다. 공개할 때는 `src/content/notes/`에 Markdown 파일을 넣습니다. 파일 이름이 주소가 됩니다. 예를 들어 `first-light.md`는 `/notes/first-light/`로 연결됩니다.

```md
---
title: 첫 번째 기록
date: 2026-12-17
tag: 개발 일지
description: 오늘 작업한 내용과 다음에 시도할 것들.
---

본문을 씁니다.
```

## 로컬 실행과 발행

Node.js 24 최신 패치 버전을 권장합니다. 처음에는 `npm ci`, 미리보기는 `npm run dev`, 검사와 정적 빌드는 `npm run verify`로 실행합니다. main에 푸시하면 GitHub Actions가 검사 후 GitHub Pages로 배포합니다. 저장소와 커밋 기록은 공개됩니다.

## 장면 구성

- `src/components/NightSky.astro`에서 달과 다섯 겹의 구름을 그립니다. 각 층의 `seconds`가 한 바퀴 도는 시간입니다.
- `src/scripts/light.glsl`에 하늘과 세 전시의 프래그먼트 셰이더가 있습니다.
- `src/scripts/render.ts`가 화면 크기와 포인터 입력, 그리기 주기를 관리합니다.
- `src/scripts/gallery.ts`가 전시 탐색과 숨은 별을 관리합니다. 수집 상태는 브라우저의 로컬 저장소에만 남습니다.
- `src/styles/site.css`에서 배치와 모션을 조정합니다.
