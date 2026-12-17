import translations from './games.json';
import type {playlog} from '../data/portfolio';
import type {Lang,ui} from './ui';

const terms: Record<string,{ja:string;en:string}>=translations;
export function localizeGame(game:typeof playlog[number],lang:Lang,t:ReturnType<typeof ui>) {
  const translate=(value?:string)=>{
    if(!value || lang==='ko') return value;
    return terms[value]?.[lang] ?? value;
  };
  const title=translate(game.title)!;
  const aliases=new Set([game.title,...(game.aliases??[]),...Object.values(terms[game.title]??{})]);
  aliases.delete(title);
  const progress=game.progress==null?null:t.progress.replace('{n}',String(game.progress));
  return {
    ...game,title,aliases:[...aliases].join('|')||undefined,
    info:[progress,translate(game.ending),translate(game.note)].filter(Boolean).join(' · '),
    rankLabel:game.kind==='rated'?t.rank.replace('{n}',String(game.rank)):undefined,
    review:translate(game.review)
  };
}
