import {messages as t} from '../i18n/client';
import type {Source} from '../data/portfolio';

function link(url:string,label:string){
  const a=document.createElement('a');
  a.href=url;
  a.rel='noopener noreferrer';
  a.target='_blank';
  a.textContent=label;
  return a;
}

export function setupMedia(games:HTMLButtonElement[],dialog:HTMLDialogElement){
  const preview=document.querySelector<HTMLElement>('#gamePreview')!;
  const media=document.querySelector<HTMLElement>('#gameMedia')!;
  const cover=media.querySelector<HTMLElement>('.officialCover')!;
  const credit=media.querySelector<HTMLElement>('.coverCredit')!;
  const title=media.querySelector<HTMLElement>('.previewTitle')!;
  const ratings=media.querySelector<HTMLElement>('.external')!;
  const links=media.querySelector<HTMLElement>('.destinations')!;
  const slot=dialog.querySelector<HTMLElement>('#mediaSlot')!;
  let timer=0;
  let active:HTMLButtonElement|undefined;

  function showCover({igdb,cover:asset}:Source,name:string){
    const url=igdb?'https://images.igdb.com/igdb/image/upload/t_cover_big/'+igdb.image+'.jpg':asset?.url;
    if(url&&cover.querySelector('img')?.src===url)return;
    cover.replaceChildren();
    credit.replaceChildren();
    cover.hidden=credit.hidden=!url;
    if(!url)return;
    const image=new Image();
    image.alt=igdb?.collection??name;
    image.referrerPolicy='no-referrer';
    image.decoding='async';
    image.onerror=()=>{
      if(!cover.contains(image))return;
      showCover(igdb&&asset?{cover:asset}:{},name);
    };
    const page=igdb?'https://www.igdb.com/games/'+igdb.slug:asset!.source;
    const original=link(page,'');
    original.append(image);
    cover.append(original);
    if(igdb){
      credit.append(link(page,igdb.collection?'IGDB · '+igdb.collection+' ↗':'IGDB ↗'));
    }else if(asset){
      credit.append(link(asset.source,asset.credit),' · ',link(asset.terms,asset.label));
      if(asset.notice)credit.append(' '+asset.notice);
    }
    image.src=url;
  }

  function render(game:HTMLButtonElement,container:HTMLElement){
    const name=game.dataset.game!;
    const key=game.dataset.key!;
    const source:Source=JSON.parse(game.dataset.source??'{}');
    if(media.parentElement!==container)container.append(media);
    media.hidden=false;
    showCover(source,name);
    title.textContent=name;
    links.replaceChildren();
    ratings.replaceChildren();
    const steam='https://store.steampowered.com/app/'+source.steam+'/';
    const wiki=source.wiki?'https://en.wikipedia.org/wiki/'+encodeURIComponent(source.wiki.replaceAll(' ','_')):'';
    if(source.steam) links.append(link(steam,'Steam'+(source.bundle?' · '+source.bundle:'')));
    if(source.url) links.append(link(source.url,t.official));
    else if(wiki&&(!source.steam||source.bundle)) links.append(link(wiki,'Wikipedia'));
    if(!links.childElementCount) links.append(link('https://www.google.com/search?q='+encodeURIComponent(key),t.search));
    const header=document.createElement('small');
    const found=source.positive!=null||source.mc||source.oc||source.gr;
    header.textContent=found?[t.ratings,source.edition].filter(Boolean).join(' · '):t.missing;
    ratings.append(header);
    function score(url:string,site:string,value:string){
      const a=link(url,site+' ');
      const b=document.createElement('b');
      b.textContent=value;
      a.append(b);
      ratings.append(a);
    }
    if(source.positive!=null)score(steam+'#app_reviews_hash','Steam'+(source.english?' EN · 2026-12-17':' · 2026-12-17'),source.positive+'% '+t.positive);
    if(source.mc){
      const [points,platform,slug]=source.mc;
      score(slug?'https://www.metacritic.com/game/'+slug+'/':wiki+'#Reception','Metacritic · '+platform,points+'/100');
    }
    if(source.gr){
      const [value,platform]=source.gr;
      score(wiki+'#Reception','GameRankings · '+platform,value+'%');
    }
    if(source.oc){
      const [points,path,date]=source.oc;
      score('https://opencritic.com/game/'+path,'OpenCritic · '+date,points+(points.endsWith('%')?' '+t.recommended:''));
    }
  }

  function dismiss(){
    window.clearTimeout(timer);
    preview.hidden=true;
    active=undefined;
  }
  function hideSoon(){
    window.clearTimeout(timer);
    timer=window.setTimeout(dismiss,170);
  }
  function peek(game:HTMLButtonElement){
    window.clearTimeout(timer);
    if(dialog.open||game===active||innerWidth<680)return;
    timer=window.setTimeout(()=>{
      if(dialog.open||game.hidden)return;
      active=game;
      render(game,preview);
      preview.hidden=false;
      const box=game.getBoundingClientRect();
      const {offsetWidth:w,offsetHeight:h}=preview;
      const side=Math.max(box.top,innerHeight-box.bottom)<h+20;
      if(side && (h>innerHeight-24 || Math.max(box.left,innerWidth-box.right)<w+24)){dismiss();return}
      const left=side?(box.left>w+22?box.left-w-9:box.right+9):box.left+(box.width-w)/2;
      const top=side?box.top+(box.height-h)/2:(box.top>=h+20?box.top-h-9:box.bottom+9);
      preview.style.left=Math.max(12,Math.min(innerWidth-w-18,left))+'px';
      preview.style.top=Math.max(12,Math.min(innerHeight-h-12,top))+'px';
    },170);
  }
  for(const game of games){
    game.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')peek(game)});
    game.addEventListener('pointerleave',hideSoon);
    game.addEventListener('focus',()=>{if(game.matches(':focus-visible'))peek(game)});
    game.addEventListener('blur',hideSoon);
  }
  preview.addEventListener('pointerenter',()=>window.clearTimeout(timer));
  preview.addEventListener('pointerleave',hideSoon);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
  window.addEventListener('scroll',dismiss,{passive:true});
  window.addEventListener('resize',dismiss);

  function open(game:HTMLButtonElement){
    render(game,slot);
    dismiss();
  }
  return {open,dismiss};
}
