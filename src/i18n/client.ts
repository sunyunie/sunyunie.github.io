import type {Lang} from './ui';

const lang = document.documentElement.lang as Lang;
export const messages = {
  ko:{
    count:(n:number)=>n+'개 게임',favorite:'최애',unwritten:'아직 작성한 후기가 없어요.'
  },
  ja:{
    count:(n:number)=>n+'本のゲーム',favorite:'一番のお気に入り',unwritten:'まだ感想を書いていません。'
  },
  en:{
    count:(n:number)=>n===1?'1 game':n+' games',favorite:'All-time favorite',unwritten:'I haven’t written a review yet.'
  }
}[lang];
