# Sunyunie

[홈페이지](https://sunyunie.github.io/) · [배포 현황](https://github.com/sunyunie/sunyunie.github.io/actions)

Astro로 만드는 정적 블로그와 인터랙티브 전시입니다. 밤하늘은 CSS와 SVG, 세 작품은 WebGL 2와 GLSL로 그립니다. 글꼴은 사이트에서 직접 제공합니다.

## 글 쓰기

이 폴더를 Codex에서 열고 원하는 작업을 말하세요.

- “오늘 작업한 메모를 개발 일지 초안으로 저장해 줘.”
- “지난 초안의 두 번째 문단을 다듬고 미리 보여 줘.”
- “확인한 초안을 오늘 날짜로 발행해 줘.”
- “‘개인 웹페이지 개설’ 글에 본문을 추가해서 바로 반영해 줘.”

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

## 포트폴리오 편집

Codex에 자료와 함께 “이 게임을 10점 만점에 8.5점으로 등록하고 후기를 발행해 줘”, “이 그림 두 장을 2025년 작품으로 올려 줘”처럼 요청할 수 있습니다. 예시는 실제 기록에 포함되지 않습니다.

- **게임 기록**은 `src/data/games.json`에서 관리합니다. 제목 `title`만 있으면 패키지 게임으로 표시합니다. 온라인 서비스에는 `"category": "online"`, 짧은 웹·플래시 게임에는 `"category": "web"`을 추가합니다. `ending`에 엔딩 내용을 적으면 금색 별이 붙고, 엔딩 없이 `progress`에 70 이상의 숫자를 적으면 은색 별이 붙습니다. `progress`는 진행률 하한이며, 기종이나 미클리어 등의 메모는 `note`에 적습니다.
- **게임 평가**는 기존 항목에 `review`로 후기를 넣고, 점수를 매긴 경우 `score`(0~10)를 추가합니다. 게임 제목 블록을 누르면 상세 창에 후기와 기록이 표시됩니다. 탭별로 순위를 매기며 동점은 같은 순위를 씁니다. 최애는 `favorite: true`로 분리하며 점수 필드를 넣으면 빌드 검사가 실패합니다.
- **작업물**은 `src/data/projects.json`에서 관리합니다. `year`, `type`(게임 또는 툴), `title`, `description`, `links`(name과 url)를 입력합니다. 첫 링크가 표지의 이동 대상입니다. FFMPEG-NyaaGUI 표지는 [itch.io 프로필](https://sunyunie.itch.io/)의 [프로젝트 썸네일](https://img.itch.zone/aW1nLzIxODQ4NzM2LnBuZw==/315x250%23c/4V2fbH.png)을 그대로 사용합니다. 연도별로 최신순으로 묶입니다. 기존 도구의 연도는 GitHub 저장소 생성 시점을 기준으로 했습니다.
- **그림**은 공개용 이미지 파일을 `src/drawings/`에 두고 `src/data/drawings.json`에 `file`, `title`, `year`, `alt`를 등록합니다. 확장자는 소문자 png, jpg, jpeg, webp, avif 중에서 선택합니다. 등록한 그림이 있으면 그림 탭이 먼저 열립니다.
- **외부 링크**는 `src/data/portfolio.ts`의 profiles에서 바꿀 수 있습니다.

## 로컬 실행과 발행

Node.js 24 최신 패치 버전을 권장합니다. 처음에는 `npm ci`, 미리보기는 `npm run dev`, 검사와 정적 빌드는 `npm run verify`로 실행합니다. main에 푸시하면 GitHub Actions가 검사 후 GitHub Pages로 배포합니다. 저장소와 커밋 기록은 공개됩니다.

## 장면 구성

- `src/components/NightSky.astro`에서 달과 다섯 겹의 구름을 그립니다. 각 층의 `seconds`가 한 바퀴 도는 시간입니다.
- `src/scripts/light.glsl`에 세 전시의 프래그먼트 셰이더가 있습니다.
- `src/scripts/render.ts`가 화면 크기와 포인터 입력, 그리기 주기를 관리합니다.
- `src/scripts/gallery.ts`가 전시 탐색과 숨은 달 조각을 관리합니다. 수집 상태는 브라우저의 로컬 저장소에만 남습니다.
- `src/styles/site.css`에서 배치와 모션을 조정합니다.
