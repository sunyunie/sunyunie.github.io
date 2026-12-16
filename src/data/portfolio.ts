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

const favorite=z.object({
  title:z.string().min(1),favorite:z.literal(true),
  review:z.string().optional(),art:z.enum(['cave','ribbon','game']).default('game')
}).strict();
const rating=z.object({
  title:z.string().min(1), score:z.number().min(0).max(10), review:z.string().trim().min(1)
}).strict();
const list=z.union([favorite,rating]).array().parse(games);
export const favorites=list.filter(row=>'favorite' in row);
const scored=list.filter(row=>'score' in row).sort((a,b)=>b.score-a.score);
let rank=0;
export const rankings=scored.map((row,i)=>{
  if(row.score!==scored[i-1]?.score)rank=i+1;
  return {...row,rank};
});
