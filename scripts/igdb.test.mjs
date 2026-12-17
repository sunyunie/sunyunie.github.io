import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog,match,resolveCovers} from './igdb.mjs';

const data=path=>JSON.parse(readFileSync('src/'+path+'.json','utf8'));
const entries=catalog(data('data/games'),data('i18n/games'),data('data/igdb'));
const row=(slug,name,year=2000)=>({name,slug,cover:{image_id:'co0001'},first_release_date:Date.UTC(year,1)/1000});

test('pinned records distinguish original games, editions and paired versions',()=>{
  const slug=title=>entries.find(item=>item.title===title).slug;
  assert.equal(slug('洞窟物語'),'cave-story');
  assert.equal(slug('오딘 스피어: 레이브스라시르'),'odin-sphere-leifthrasir');
  assert.equal(slug('포켓몬스터 소울실버'),'pokemon-soulsilver-version');
  assert.equal(slug('포켓몬스터 화이트2'),'pokemon-white-version-2');
  assert.equal(slug('역전재판 2'),'phoenix-wright-ace-attorney-justice-for-all');
  assert.equal(slug('역전재판 3'),'phoenix-wright-ace-attorney-trials-and-tribulations');
});

test('skip collisions, wrong years, missing images, and invalid URLs',()=>{
  const entry=entries.find(e=>e.title==='The Messenger');
  assert.equal(match(entry,[row('the-messenger--1','The Messenger',2000)]),undefined);
  const other={names:['VectorMan']};
  assert.equal(match(other,[row('a','Vector Man'),row('b','VectorMan')]),undefined);
  assert.equal(match(other,[row('vectorman-2','VectorMan 2')]),undefined);
  assert.equal(match(other,[row('../path','VectorMan')]),undefined);
  assert.equal(match(other,[{slug:'vectorman',name:'VectorMan'}]),undefined);
  assert.equal(match(other,[row('vectorman','Vector Man')]).slug,'vectorman');
  assert.deepEqual(catalog([{title:'Hidden'}],{},{Hidden:false}),[]);
});

test('batch and search results stay attached to the right title even out of order',async()=>{
  const list=Array.from({length:55},(_,n)=>({title:'Game '+n,names:['Game '+n],slug:'game-'+n}));
  const paths=[];
  const result=await resolveCovers(list,async (path,body)=>{
    paths.push(path);
    if(path==='games'){
      const slugs=[...body.matchAll(/"game-(\d+)"/g)];
      assert(slugs.length<=50);
      return slugs.filter(([,n])=>+n>9).reverse().map(([,n])=>row('game-'+n,'Game '+n));
    }
    const queries=[...body.matchAll(/query games "(g\d+)" \{ search "Game (\d+)"/g)];
    assert(queries.length>0&&queries.length<=8);
    return queries.reverse().map(([,name,n])=>({name,result:+n===0?[]:[row('alt-'+n,'Game '+n)]}));
  });
  assert.deepEqual(paths,['games','games','multiquery','multiquery']);
  assert.equal(Object.keys(result).length,54);
  assert.equal(result['Game 0'],undefined);
  assert.deepEqual(result['Game 1'],{slug:'alt-1',image:'co0001'});
  assert.deepEqual(result['Game 54'],{slug:'game-54',image:'co0001'});
});

test('missing multiquery results retry only the affected names and tolerate no hits',async()=>{
  const list=catalog([{title:'kirubiru'},{title:'Second'},{title:'Third'}],{},{});
  const retries=[];
  const result=await resolveCovers(list,async (path,body)=>{
    if(path==='multiquery')return [{name:'g0'},{name:'g2',result:[row('third','Third')]}];
    retries.push(body.split(';')[0]);
    return body.includes('"Second"')?[row('second','Second')]:[];
  });
  assert.deepEqual(retries,['search "kirubiru"','search "Second"']);
  assert.equal(result.kirubiru,undefined);
  assert.equal(result.Second.slug,'second');
  assert.equal(result.Third.slug,'third');
});

test('newer mobile games with the same name stay out of the gallery',async()=>{
  const list=entries.filter(e=>e.title==='슈퍼액션히어로'||e.title==='미니게임천국');
  const review=[];
  const result=await resolveCovers(list,async()=>[
    {name:'g0',result:[row('minigame-party','미니게임천국',2023)]},
    {name:'g1',result:[]},{name:'g2',result:[]},
    {name:'g3',result:[row('super-action-hero','Super Action Hero',2020)]},
    {name:'g4',result:[]}
  ],(title,slugs)=>review.push([title,...slugs]));
  assert.equal(Object.keys(result).length,0);
  assert.deepEqual(review,[['미니게임천국','minigame-party'],['슈퍼액션히어로','super-action-hero']]);
});

test('a labelled compilation is only used for missing individual covers',async()=>{
  const list=entries.filter(e=>e.collection==='ys-i-and-ii-chronicles');
  const result=await resolveCovers(list,async path=>path==='games'
    ? [row('ys-i-chronicles','Ys I Chronicles'),row('ys-i-and-ii-chronicles','Ys I & II Chronicles')]
    : [{name:'g0',result:[]}]);
  assert.equal(result['イースI クロニクルズ'].collection,undefined);
  assert.equal(result['イースII クロニクルズ'].collection,'Ys I & II Chronicles');
});
