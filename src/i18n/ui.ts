export const languages = {ko:'한국어', ja:'日本語', en:'English'} as const;
export type Lang = keyof typeof languages;
export const locales = Object.keys(languages) as Lang[];
export const routes = [undefined, ...locales];

// 한국어, 일본어, 영어 순서. 사용자에게 보이는 문구와 접근성 안내를 함께 관리한다.
const text = {
  title:['사심이 담길 개인 웹페이지','好きなものを詰め込む場所','My little corner of the web'],
  description:['게임과 툴, 그림과 플레이 기록을 모아 둔 개인 웹페이지입니다.','作ったゲームやツール、描いた絵、遊んだゲームの記録をまとめた個人サイトです。','A personal collection of games and tools I’ve made, art I’ve drawn, and games I’ve played.'],
  intro:['게임과 툴을 만들고 그림을 그립니다.','ゲームやツールを作り、絵も描きます。','I make games and tools, and I draw.'],
  aboutText:['안녕하세요. 어떻게든 아둥바둥 해보려고요','こんにちは。なんとか、もがきながらやってみようと思います。','Hi. I’m trying to figure things out as I go.'],
  home:['홈','ホーム','Home'],
  backHome:['홈으로 돌아가기','ホームに戻る','Back home'],
  nav:['주 메뉴','メインナビゲーション','Main navigation'],
  play:['애니메이션 재생','アニメーションを再生','Play animations'],
  pause:['애니메이션 일시 정지','アニメーションを一時停止','Pause animations'],
  menu:['메뉴','メニュー','Menu'],
  language:['언어 선택','言語を選択','Choose language'],
  auto:['브라우저 언어','ブラウザの言語','Browser language'],
  top:['맨 위로','ページの先頭へ','Back to top'],
  projects:['작업물','作品','Projects'],
  games:['게임 기록','プレイ記録','Play Log'],
  gallery:['갤러리','ギャラリー','Gallery'],
  notes:['기록','ノート','Notes'],
  about:['소개','自己紹介','About'],
  seeProjects:['작업물 보기','作品を見る','View projects'],
  open:['{name} 열기','{name}を開く','Open {name}'],
  close:['닫기','閉じる','Close'],
  backNotes:['기록 목록','ノート一覧','All notes'],
  game:['게임','ゲーム','Game'],
  tool:['툴','ツール','Tool'],
  category:['게임 종류','ゲームの種類','Game category'],
  package:['패키지 게임','パッケージ','Standalone'],
  online:['온라인 서비스','オンライン','Online'],
  web:['웹 · 플래시','Web・Flash','Web · Flash'],
  all:['전체','すべて','All'],
  status:['진행 상태','進み具合','Progress'],
  ending:['엔딩','クリア','Cleared'],
  near:['거의 완료','あと少し','Almost done'],
  search:['게임 검색','ゲームを検索','Search games'],
  noGames:['검색 결과가 없어요.','ゲームが見つかりません。','No games found.'],
  listTop:['목록 처음으로','一覧の先頭へ','Back to top of list'],
  prevGame:['이전 게임','前のゲーム','Previous game'],
  nextGame:['다음 게임','次のゲーム','Next game'],
  rank:['{n}위','{n}位','#{n}'],
  progress:['{n}% 이상','{n}% 以上','{n}% or more'],
  noArt:['아직 공개한 그림이 없어요.','公開中のイラストはありません。','I haven’t posted any drawings yet.'],
  prevDrawing:['이전 그림','前のイラスト','Previous drawing'],
  nextDrawing:['다음 그림','次のイラスト','Next drawing'],
  missing:['구름 너머로 사라진 페이지예요.','このページは雲の向こうに消えてしまいました。','This page disappeared behind the clouds.']
} satisfies Record<string,[string,string,string]>;

function buildUI(lang:Lang) {
  const index={ko:0,ja:1,en:2}[lang];
  return Object.fromEntries(Object.entries(text).map(([key,values])=>[key,values[index]])) as Record<keyof typeof text,string>;
}

const copy={ko:buildUI('ko'),ja:buildUI('ja'),en:buildUI('en')};
export const ui=(lang:Lang)=>copy[lang];
