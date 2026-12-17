# Sunyunie

[홈페이지](https://sunyunie.github.io/) · [배포 현황](https://github.com/sunyunie/sunyunie.github.io/actions)

Astro로 만드는 정적 블로그와 포트폴리오입니다. 밤하늘은 CSS와 SVG로 그립니다.

## 언어와 주소

- 기본 주소와 기존 글 주소에서는 브라우저 기본 언어에 따라 한국어, 일본어, 그 외에는 영어로 열립니다. 위치를 조회하지 않습니다. 상단의 지구본에서 고른 언어는 현재 브라우저에 저장됩니다. 자동 선택으로 돌아가려면 ‘브라우저 언어’를 고릅니다.
- 특정 언어로 공유하려면 `/ko/`, `/ja/`, `/en/` 주소를 씁니다. 언어가 명시된 링크가 저장된 설정보다 우선합니다.
- 한국어 글은 `src/content/notes/`에 쓰고 일본어와 영어 번역은 각각 `ja/`와 `en/` 아래 같은 파일명으로 추가합니다. 한국어 원본의 날짜와 주소를 사용하고, 번역 파일이 없는 글은 한국어로 표시합니다.
- 화면 문구는 `src/i18n/ui.ts`와 `src/i18n/client.ts`, 게임 제목과 기록의 번역은 `src/i18n/games.json`에서 관리합니다. 제목, 엔딩, 메모, 후기에 새 문구를 추가하면 그 문구를 키로 `ja`와 `en` 번역을 함께 적습니다.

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
- **제목과 등급**은 한국어 공식 명칭이 확인되면 그 이름을, 그 외에는 원제를 `title`에 적습니다. 이전 이름이나 별칭은 `aliases` 배열에 넣으면 세 언어에서 모두 검색할 수 있습니다. 제목을 바꿀 때는 번역과 외부 정보 파일의 키도 함께 바꿉니다. `favorite: true`는 All-Time Favorite에 고정합니다. 다른 작품의 `tier`는 Runner-Up, Liked, Brief Encounter, Buried 중 하나이며 생략하면 Liked입니다.
- **표지와 외부 평점**은 `src/data/gameSources.json`에서 제목별로 관리합니다. `steam`은 상점 앱 ID, `url`과 `wiki`는 관련 페이지입니다. 다른 판본의 평점에는 `edition`을 적고 상점 링크만 합본이나 다른 판본인 경우 `bundle`을 적습니다.
- **기본 표지**는 개인 웹사이트에 이미지를 게시할 수 있는지 확인하고 `cover`에 이미지 URL(`url`), 출처 페이지(`source`), 제작자 또는 저작권 표시(`credit`), 라이선스 또는 상표명(`label`), 이용 조건 링크(`terms`), 필요한 고지(`notice`)를 적습니다. 이미지가 없거나 불러오지 못하면 표지 칸을 숨깁니다. Steam 상점 ID가 있어도 위젯이나 커버를 자동으로 가져오지 않습니다.
- [Celeste 커버](https://commons.wikimedia.org/wiki/File:Celeste_box_art_full.png)는 Maddy Makes Games의 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 작품입니다. Wikimedia Commons가 제공하는 축소본을 그대로 표시합니다. [블리자드 게임 목록](https://www.blizzard.com/en-us/games/)의 하스스톤과 오버워치 이미지는 [개인 비영리 웹페이지 이용 조건](https://www.blizzard.com/ko-kr/legal/10390250-087d-41fd-aa47-1a44cbacb10b/legal-faq)에 따라 변경 없이 표시합니다. 상업적 용도로 전환할 때는 이 두 이미지의 허용 범위를 다시 확인합니다.
- **평점 출처**는 게임별 링크에서 확인할 수 있습니다. Steam 긍정 비율은 2026-12-17에 확인했고 `english`가 true이면 영어 리뷰 기준입니다. `mc`는 Metacritic 점수와 기종, 선택 항목인 URL 끝의 게임명입니다. Steam의 메타스코어 및 각 게임의 Wikipedia 평가 표를 참고했습니다. `gr`은 같은 표의 GameRankings 비율과 기종입니다. `oc`는 [Wikidata의 공개 데이터](https://www.wikidata.org/wiki/Wikidata:Licensing)에서 확인한 OpenCritic 점수 또는 추천 비율, 게임 경로, 기록일입니다. 외부 평점은 자동 갱신되지 않습니다.
- **게임 평가**는 기존 항목에 `review`로 후기를 넣고, 점수를 매긴 경우 `score`(0~10)를 추가합니다. 게임 제목 블록을 누르면 상세 창에 후기와 기록이 표시됩니다. 탭별로 순위를 매기며 동점은 같은 순위를 씁니다. 최애는 `favorite: true`로 분리하며 점수 필드를 넣으면 빌드 검사가 실패합니다.
- **작업물**은 `src/data/projects.json`에서 관리합니다. `year`, `type`(게임 또는 툴), `title`, `description`, `links`(name과 url)를 입력합니다. 설명 번역은 `translations.ja`와 `translations.en`에 넣습니다. 첫 링크가 표지의 이동 대상입니다. FFMPEG-NyaaGUI 표지는 [itch.io 프로필](https://sunyunie.itch.io/)의 [프로젝트 썸네일](https://img.itch.zone/aW1nLzIxODQ4NzM2LnBuZw==/315x250%23c/4V2fbH.png)을 그대로 사용합니다. 연도별로 최신순으로 묶입니다. 기존 도구의 연도는 GitHub 저장소 생성 시점을 기준으로 했습니다.
- **그림**은 공개용 이미지 파일을 `src/drawings/`에 두고 `src/data/drawings.json`에 `file`, `title`, `year`, `alt`를 등록합니다. 확장자는 소문자 png, jpg, jpeg, webp, avif 중에서 선택합니다. 등록한 그림은 Gallery에 표시됩니다.
- **외부 링크**는 `src/data/portfolio.ts`의 profiles에서 바꿀 수 있습니다.

## IGDB 커버 연결

[IGDB 공식 API](https://api-docs.igdb.com/#account-creation) 인증에는 2단계 인증이 켜진 Twitch 계정이 필요합니다. [개발자 콘솔](https://dev.twitch.tv/console/apps)에서 앱을 만들고 OAuth Redirect URLs에 `http://localhost:3000`, Category에 Application Integration, Client Type에 Confidential을 선택합니다. Manage에서 Client ID를 확인하고 New Secret으로 새 키를 발급합니다. 이미 사용 중인 앱에서 새 키를 발급하면 기존 키에 영향을 줄 수 있으므로 이 사이트 전용 앱을 사용합니다.

[GitHub의 Repository secrets](https://github.com/sunyunie/sunyunie.github.io/settings/secrets/actions)에 `TWITCH_CLIENT_ID`와 `TWITCH_CLIENT_SECRET`을 등록합니다. 키를 저장소 파일이나 채팅에 붙여 넣지 마세요. 키를 등록한 직후에는 [Publish](https://github.com/sunyunie/sunyunie.github.io/actions/workflows/deploy.yml)에서 Run workflow를 눌러 main을 한 번 배포합니다. 이후 main에 푸시할 때마다 커버 정보를 갱신합니다.

- **게임 연결**은 `src/data/igdb.json`에서 한국어 페이지의 게임명을 키로 관리합니다. 값으로 IGDB 게임 페이지 주소의 마지막 부분을 넣습니다. 발매 연도를 구분하려면 `{"slug":"vectorman","year":1995}`처럼 적고 대체 검색어는 `names` 배열에 추가합니다. 개별 커버가 없는 작품은 수록이 확인된 합본의 주소 끝부분을 `collection`에 지정하면 합본명을 표시하고 그 표지를 사용합니다. 매핑을 생략하면 영어 제목으로 검색합니다. 값이 `false`이면 그 게임은 IGDB에서 제외됩니다. 기존 기본 표지까지 숨기려면 `gameSources.json`의 해당 `cover`도 제거합니다.
- **표시 방식**은 게임 블록에 마우스를 올리거나 상세 창을 열 때 [IGDB 이미지 서버](https://api-docs.igdb.com/#images)의 커버를 불러오고 원본 게임 페이지로 연결합니다. 같은 이름의 후보를 구분하지 못하거나 커버가 없으면 기존 기본 표지를 사용합니다. 이것도 없으면 이미지 영역을 숨깁니다.
- **배포** 때 인증 정보는 커버 조회 단계에서만 사용합니다. `scripts/igdb.mjs`는 공개 게임 주소와 이미지 식별자만 `.local/igdb-covers.json`에 기록합니다. 이 파일과 이미지는 커밋하지 않습니다. 조회 결과와 미연결 게임은 Actions의 Resolve IGDB covers 로그에 표시됩니다. 로컬에서 인증 환경 변수를 설정한 경우 `npm run igdb` 후 `npm run verify`로 확인할 수 있습니다.

## 로컬 실행과 발행

Node.js 24 최신 패치 버전을 권장합니다. 처음에는 `npm ci`, 미리보기는 `npm run dev`, 검사와 정적 빌드는 `npm run verify`로 실행합니다. main에 푸시하면 GitHub Actions가 검사 후 GitHub Pages로 배포합니다. 저장소와 커밋 기록은 공개됩니다.

## 장면 구성

- `src/components/NightSky.astro`에서 달과 다섯 겹의 구름을 그립니다. 각 층의 `seconds`가 한 바퀴 도는 시간입니다.
- `src/styles/site.css`에서 배치와 모션을 조정합니다.
