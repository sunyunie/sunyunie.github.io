import {z} from 'astro/zod';
import games from './games.json';
import sources from './gameSources.json';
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
  translations:z.object({ja:z.string().min(1),en:z.string().min(1)}),
  thumbnail:z.string().startsWith('/projects/').optional(),
  links:z.array(z.object({name:z.string(),url:z.url({protocol:/^https$/})})).min(1)
});
export const projects = project.array().parse(work);
export const years = [...new Set(projects.map(p=>p.year))].sort((a,b)=>b-a);

const percent=z.number().min(0).max(100);
const external=z.object({
  steam:z.number().int().positive().optional(),
  cover:z.object({
    url:z.url({protocol:/^https$/}),
    credit:z.string().min(1),
    source:z.url({protocol:/^https$/}),
    label:z.string().min(1),
    terms:z.url({protocol:/^https$/}),
    notice:z.string().min(1).optional()
  }).strict().optional(),
  url:z.url({protocol:/^https$/}).optional(),
  wiki:z.string().optional(),
  edition:z.string().optional(),
  bundle:z.string().optional(),
  positive:percent.optional(),
  english:z.boolean().optional(),
  mc:z.union([z.tuple([percent,z.string()]),z.tuple([percent,z.string(),z.string()])]).optional(),
  oc:z.tuple([z.string(),z.string(),z.iso.date()]).optional(),
  gr:z.tuple([percent,z.string()]).optional()
}).strict().refine(s=>s.positive==null||s.steam)
  .refine(s=>!!s.wiki||(!s.gr&&(!s.mc||!!s.mc[2])));
// Build-time metadata only. No OAuth client or token goes into the page.
const igdbRecord=z.object({
  slug:z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  image:z.string().regex(/^[A-Za-z0-9_-]+$/),
  collection:z.string().min(1).optional()
}).strict();
const manifests=import.meta.glob('/.local/igdb-covers.json',{eager:true,import:'default'});
const covers=z.record(z.string(),igdbRecord).parse(manifests['/.local/igdb-covers.json']??{});
export type Source=z.infer<typeof external> & {igdb?:z.infer<typeof igdbRecord>};
export const gameSources:Record<string,Source>=z.record(z.string(),external).parse(sources);
for(const [title,igdb] of Object.entries(covers)){
  gameSources[title]={...gameSources[title],igdb};
}

const gameCategory = z.enum(['package','online','web']);

const tier=z.enum(['Runner-Up','Liked','Brief Encounter','Buried']);
export const tiers=['All-Time Favorite',...tier.options] as const;
const review = z.string().trim().min(1);
const record = z.object({
  aliases:z.array(z.string().min(1)).optional(),
  review:review.optional(),
  title:z.string().trim().min(1),
  category:gameCategory.default('package'),
  ending:z.string().trim().min(1).optional(),
  progress:z.number().min(0).max(100).optional(),
  note:z.string().trim().min(1).optional()
}).strict();
const favorite = record.extend({favorite:z.literal(true)});
const regular = record.extend({tier:tier.default('Liked')});
const rating = regular.extend({score:z.number().min(0).max(10), review});
const list = z.union([favorite,rating,regular]).array().parse(games).map(game=>({
  ...game,
  tier:'favorite' in game ? tiers[0] : game.tier,
  status:game.ending ? 'ending' : (game.progress ?? 0) >= 70 ? 'near' : 'other'
}));

const titles=new Set(list.map(g=>g.title));
if(titles.size!==list.length) throw new Error('게임 제목이 중복되었습니다.');
for(const key of Object.keys(gameSources)){
  if(!titles.has(key)) throw new Error('게임 제목과 외부 정보가 일치하지 않습니다. '+key);
}

export const categories = [
  ...gameCategory.options.map(id=>({id,total:list.filter(game=>game.category===id).length})),
  {id:'all' as const,total:list.length}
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
