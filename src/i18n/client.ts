import type {Lang} from './ui';

const lang = document.documentElement.lang as Lang;
export const messages = {
  ko:{
    count:(n:number)=>n+'개 게임',
    official:'관련 페이지',search:'게임 검색',store:'Steam 상점 미리보기',ratings:'외부 평점',positive:'긍정',recommended:'추천',missing:'확인된 외부 평점 없음',
    unwritten:'아직 작성한 후기가 없어요.'
  },
  ja:{
    count:(n:number)=>n+'本のゲーム',
    official:'ゲーム情報',search:'ゲームを検索',store:'Steamストアのプレビュー',ratings:'外部評価',positive:'好評',recommended:'推奨',missing:'外部評価の情報なし',
    unwritten:'まだ感想を書いていません。'
  },
  en:{
    count:(n:number)=>n===1?'1 game':n+' games',
    official:'Related page',search:'Find game',store:'Preview Steam store',ratings:'External ratings',positive:'positive',recommended:'recommend',missing:'No verified ratings yet',
    unwritten:'I haven’t written a review yet.'
  }
}[lang];
