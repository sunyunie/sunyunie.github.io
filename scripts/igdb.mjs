// Runs before Astro in CI. Only public game slugs and image identifiers leave this step.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {setTimeout as sleep} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const fields='fields name,slug,cover.image_id,first_release_date;';
const slugPattern=/^[a-z0-9][a-z0-9-]*$/;
const imagePattern=/^[a-zA-Z0-9_-]+$/;
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');

export function catalog(games,translations,hints){
  const titles=new Set(games.map(game=>game.title));
  for(const key of Object.keys(hints)){
    if(!titles.has(key))throw Error('Unknown IGDB title: '+key);
  }
  return games.flatMap(({title})=>{
    const hint=hints[title];
    if(hint===false)return [];
    const {slug,year,names=[],collection}=typeof hint==='string'?{slug:hint}:hint??{};
    if([slug,collection].some(s=>s!==undefined&&!slugPattern.test(s))||!Array.isArray(names)||names.some(s=>!s.trim())||
       (year!==undefined&&!Number.isInteger(year)))throw Error('Invalid IGDB mapping: '+title);
    const choices=[...new Set([translations[title]?.en??title,...names])];
    return [{title,slug,year,names:choices,collection}];
  });
}

export function match(entry,rows){
  const candidates=rows.filter(row=>row.cover?.image_id && imagePattern.test(row.cover.image_id)
    && row.slug && slugPattern.test(row.slug) && row.name
    && (!entry.year||new Date(row.first_release_date*1000).getUTCFullYear()===entry.year));
  const pinned=entry.slug && candidates.find(row=>row.slug===entry.slug);
  if(pinned)return pinned;
  // Never take the first fuzzy hit. In particular, keep paired Pokémon versions distinct.
  const exact=candidates.filter(row=>entry.names.some(name=>normalize(name)===normalize(row.name)));
  return exact.length===1?exact[0]:undefined;
}

async function request(url,options){
  for(let attempt=0;attempt<3;attempt++){
    let response;
    try{
      response=await fetch(url,{...options,method:'POST',redirect:'error',signal:AbortSignal.timeout(18000)});
    }catch{
      if(attempt===2)throw Error('Connection to '+new URL(url).host+' failed');
    }
    if(response?.ok)return response.json();
    if(response&&((response.status<500&&response.status!==429)||attempt===2)){
      throw Error(new URL(url).host+' returned HTTP '+response.status);
    }
    await sleep(1000*2**attempt);
  }
}

async function authenticate(id,secret){
  const data=await request('https://id.twitch.tv/oauth2/token',{
    body:new URLSearchParams({client_id:id,client_secret:secret,grant_type:'client_credentials'})
  });
  if(typeof data.access_token!=='string'||!data.access_token)throw Error('Missing Twitch app access token');
  return async (endpoint,body)=>{
    await sleep(300);
    const result=await request('https://api.igdb.com/v4/'+endpoint,{
      headers:{'Client-ID':id,Authorization:'Bearer '+data.access_token,'Content-Type':'text/plain'},body
    });
    if(!Array.isArray(result))throw Error('Invalid IGDB response');
    return result;
  };
}

export async function resolveCovers(entries,api,review){
  const covers=Object.create(null);
  function save(entry,row){
    if(row)covers[entry.title]={slug:row.slug,image:row.cover.image_id};
  }
  const collections=new Map(entries.filter(e=>e.collection).map(e=>[e.collection,null]));
  const slugs=[...new Set([...entries.map(e=>e.slug).filter(Boolean),...collections.keys()])];
  for(let i=0;i<slugs.length;i+=50){
    const batch=slugs.slice(i,i+50);
    const where=batch.map(s=>JSON.stringify(s)).join(',');
    const rows=await api('games',fields+' where slug = ('+where+'); limit 50;');
    for(const row of rows){
      if(collections.has(row.slug)&&match({slug:row.slug,names:[]},[row]))collections.set(row.slug,row);
    }
    for(const entry of entries.filter(e=>batch.includes(e.slug))){
      save(entry,match(entry,rows.filter(r=>r.slug===entry.slug)));
    }
  }
  const unresolved=entries.filter(e=>!covers[e.title]);
  const searches=unresolved.flatMap(entry=>entry.names.map(name=>({entry,name})));
  const results=new Map(unresolved.map(e=>[e,new Map()]));
  for(let i=0;i<searches.length;i+=8){
    const batch=searches.slice(i,i+8);
    const query=batch.map(({name},j)=>
      'query games "g'+j+'" { search '+JSON.stringify(name)+'; '+fields+' limit 20; };'
    ).join('\n');
    const answers=await api('multiquery',query);
    for(const [j,{entry,name}] of batch.entries()){
      const answer=answers.find(a=>a.name==='g'+j);
      // An empty search can arrive without a result field. Confirm it separately.
      const rows=Array.isArray(answer?.result)?answer.result:
        await api('games','search '+JSON.stringify(name)+'; '+fields+' limit 20;');
      for(const row of rows)results.get(entry).set(row.slug,row);
    }
  }
  for(const [entry,rows] of results)save(entry,match(entry,[...rows.values()]));
  // A confirmed compilation may supply art only when an individual cover is missing.
  for(const {title,collection} of unresolved){
    const pack=collections.get(collection);
    if(pack&&!covers[title]){
      covers[title]={slug:pack.slug,image:pack.cover.image_id,collection:pack.name};
    }
  }
  // Report near matches for manual review without publishing unverified art.
  if(review)for(const [entry,rows] of results){
    if(covers[entry.title])continue;
    const options=[...rows.values()].filter(r=>r.cover?.image_id&&slugPattern.test(r.slug))
      .map(r=>r.slug).slice(0,6);
    if(options.length)review(entry.title,options);
  }
  return covers;
}

async function run(){
  const read=async path=>JSON.parse(await readFile('src/'+path+'.json','utf8'));
  const entries=catalog(await read('data/games'),await read('i18n/games'),await read('data/igdb'));
  const {TWITCH_CLIENT_ID:id,TWITCH_CLIENT_SECRET:secret}=process.env;
  if(!id&&!secret){
    console.log('IGDB credentials not configured. Using existing covers.');
    return;
  }
  if(!id||!secret)throw Error('Set both TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in GitHub Actions.');
  const api=await authenticate(id.trim(),secret.trim());
  const covers=await resolveCovers(entries,api,(title,options)=>
    console.log('Review IGDB: '+title+' — '+options.join(', ')));
  const count=Object.keys(covers).length;
  if(!count)throw Error('No IGDB covers matched. Keeping the previous deployment.');
  await mkdir('.local',{recursive:true});
  await writeFile('.local/igdb-covers.json',JSON.stringify(covers));
  console.log('IGDB covers: '+count+'/'+entries.length);
  console.log('Unmatched: '+entries.filter(e=>!covers[e.title]).map(e=>e.title).join(', '));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run();
