import {z} from 'astro/zod';
import games from './games.json';
import work from './projects.json';

export const profiles = [
  ['GitHub', 'https://github.com/sunyunie'],
  ['Asset Store', 'https://assetstore.unity.com/publishers/114900'],
  ['itch.io', 'https://sunyunie.itch.io/'],
  ['YouTube', 'https://www.youtube.com/@Sunyunie']
];

const project = z.object({
  year:z.number().int(), type:z.enum(['게임','툴']), title:z.string().min(1),
  description:z.string().min(1), art:z.enum(['film','blocks','game']).default('game'),
  links:z.array(z.object({name:z.string(),url:z.url({protocol:/^https$/})})).min(1)
});
export const projects = project.array().parse(work);
export const years = [...new Set(projects.map(p=>p.year))].sort((a,b)=>b-a);

const record = z.object({
  title:z.string().trim().min(1),
  online:z.boolean().default(false),
  ending:z.string().trim().min(1).optional(),
  progress:z.number().min(0).max(100).optional(),
  note:z.string().trim().min(1).optional()
}).strict();
const review = z.string().trim().min(1);
const favorite = record.extend({
  favorite:z.literal(true), art:z.enum(['cave','ribbon','game']).default('game'),
  review:review.optional()
});
const rating = record.extend({score:z.number().min(0).max(10), review});
const list = z.union([favorite,rating,record]).array().parse(games).map(game=>({
  ...game,
  status:game.ending ? 'ending' : (game.progress ?? 0) >= 70 ? 'near' : 'other',
  info:[game.progress == null ? null : game.progress+'% 이상',game.ending,game.note].filter(Boolean).join(' · ')
}));

function category(online:boolean, id:string, label:string) {
  const entries = list.filter(game=>game.online===online);
  const favorites = entries.filter(game=>'favorite' in game);
  const played = entries.filter(game=>!('favorite' in game || 'score' in game));
  const scored = entries.filter(game=>'score' in game).sort((a,b)=>b.score-a.score);
  let rank=0;
  const rankings=scored.map((game,i)=>{
    if(game.score!==scored[i-1]?.score)rank=i+1;
    return {...game,rank};
  });
  const count = (status:string)=>entries.filter(game=>game.status===status).length;
  return {id,label,favorites,rankings,played,total:entries.length,ending:count('ending'),near:count('near')};
}

export const categories = [category(false,'package','패키지 게임'),category(true,'online','온라인 서비스')];
