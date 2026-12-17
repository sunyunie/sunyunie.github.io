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
  thumbnail:z.string().startsWith('/projects/').optional(),
  links:z.array(z.object({name:z.string(),url:z.url({protocol:/^https$/})})).min(1)
});
export const projects = project.array().parse(work);
export const years = [...new Set(projects.map(p=>p.year))].sort((a,b)=>b-a);

const gameCategory = z.enum(['package','online','web']);
const labels = {package:'패키지 게임',online:'온라인 서비스',web:'웹 · 플래시'};

const review = z.string().trim().min(1);
const record = z.object({
  review:review.optional(),
  title:z.string().trim().min(1),
  category:gameCategory.default('package'),
  ending:z.string().trim().min(1).optional(),
  progress:z.number().min(0).max(100).optional(),
  note:z.string().trim().min(1).optional()
}).strict();
const favorite = record.extend({favorite:z.literal(true)});
const rating = record.extend({score:z.number().min(0).max(10), review});
const list = z.union([favorite,rating,record]).array().parse(games).map(game=>({
  ...game,
  status:game.ending ? 'ending' : (game.progress ?? 0) >= 70 ? 'near' : 'other',
  info:[game.progress == null ? null : game.progress+'% 이상',game.ending,game.note].filter(Boolean).join(' · ')
}));

export const categories = [
  ...gameCategory.options.map(id=>({id,label:labels[id],total:list.filter(game=>game.category===id).length})),
  {id:'all',label:'전체',total:list.length}
];

// 전체 탭에서도 각 게임의 순위는 소속 탭 기준으로 유지한다.
const scored = list.filter(game=>'score' in game).sort((a,b)=>b.score-a.score);
const rankings = gameCategory.options.flatMap(category=>{
  const entries = scored.filter(game=>game.category===category);
  let rank=0;
  return entries.map((game,i)=>{
    if(game.score!==entries[i-1]?.score) rank=i+1;
    return {...game,rank};
  });
});
export const playlog = [
  ...list.filter(game=>'favorite' in game).map(game=>({...game,kind:'favorite' as const})),
  ...rankings.map(game=>({...game,kind:'rated' as const})),
  ...list.filter(game=>!('favorite' in game || 'score' in game)).map(game=>({...game,kind:'played' as const}))
];
