import {messages} from '../i18n/client';
import {setupMedia} from './gameMedia';
import {blockMotion} from './blockMotion';

const tabs = document.querySelector<HTMLElement>('.gameTabs')!;
const buttons = [...tabs.querySelectorAll('button')];
const panel = document.querySelector<HTMLElement>('#gamePanel')!;
const tools = panel.querySelector<HTMLElement>('.gameTools')!;
const filters = tools.querySelector<HTMLElement>('.statusFilters')!;
const search = tools.querySelector('input')!;
const games = [...panel.querySelectorAll<HTMLButtonElement>('[data-game]')];
const empty = panel.querySelector<HTMLElement>('.noGames')!;
const count = panel.querySelector<HTMLElement>('.gameCount')!;
const topLink = panel.querySelector<HTMLElement>('.gameTop')!;
const normalize = (value:string)=>value.normalize('NFKC').toLowerCase().replaceAll('é','e').replace(/[\s\p{P}]/gu,'');
const groups=[...panel.querySelectorAll<HTMLElement>('.tier')];
const dialog=document.querySelector<HTMLDialogElement>('#gameDetail')!;
const media=setupMedia(games,dialog);
const motion=blockMotion(games);
let categoryGames = games;
let visible = games;
let status = 'all';

function update(enter=false) {
  media.dismiss();
  motion.finish();
  const query=normalize(search.value);
  visible=categoryGames.filter(game=>
    (status==='all'||game.dataset.status===status) && (normalize(game.dataset.game!).includes(query) || normalize(game.dataset.aliases??'').includes(query))
  );
  const matches=new Set(visible);
  for(const game of games) game.hidden=!matches.has(game);
  for(const group of groups){
    const total=group.querySelectorAll('.gameBlock:not([hidden])').length;
    group.querySelector('small')!.textContent=String(total);
    group.hidden=!total && (!!query || status!=='all' || !categoryGames.includes(games[0]));
  }
  if(!enter) motion.reveal(visible);
  empty.hidden=visible.length>0;
  count.textContent=messages.count(visible.length);
  topLink.hidden=visible.length<20;
  filters.querySelectorAll('button').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.filter===status));
  });
}

function selectTab(index:number) {
  const selected=buttons[index];
  buttons.forEach((button,i)=>{
    button.setAttribute('aria-selected',String(i===index));
    button.tabIndex = i===index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby',selected.id);
  const category=selected.dataset.category;
  categoryGames=games.filter(game=>category==='all'||game.dataset.category===category);
  filters.hidden=true;
  for(const button of filters.querySelectorAll('button')) {
    const badge=button.querySelector('span');
    if(!badge) continue;
    const n=categoryGames.filter(game=>game.dataset.status===button.dataset.filter).length;
    badge.textContent=String(n);
    button.hidden=n===0;
    if(n) filters.hidden=false;
  }
  status='all';
  search.value='';
  update(true);
}
buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>selectTab(i));
  button.addEventListener('keydown',event=>{
    const keys:Record<string,number> = {
      ArrowRight:(i+1)%buttons.length, ArrowLeft:(i+buttons.length-1)%buttons.length,
      Home:0, End:buttons.length-1
    };
    const index=keys[event.key];
    if(index===undefined) return;
    event.preventDefault();
    selectTab(index);
    buttons[index].focus();
  });
});
filters.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
  status=button.dataset.filter!;
  update();
}));
search.addEventListener('input',()=>update());
selectTab(0);
tabs.hidden=tools.hidden=false;

const kind=dialog.querySelector<HTMLElement>('#gameKind')!;
const title=dialog.querySelector<HTMLElement>('#gameTitle')!;
const info=dialog.querySelector<HTMLElement>('.gameInfo')!;
const review=dialog.querySelector<HTMLElement>('#gameReview')!;
const bottom=dialog.querySelector<HTMLElement>('.bottom')!;
const [close,prev,next]=dialog.querySelectorAll('button');
let current=0;

function show(index:number) {
  current=(index+visible.length)%visible.length;
  const game=visible[current];
  const data=game.dataset;
  const label=buttons.find(button=>button.dataset.category===data.category)!.dataset.label;
  kind.textContent=[label,data.tier,data.rating].filter(Boolean).join(' · ');
  media.open(game);
  title.textContent=data.game!;
  info.hidden=!data.info;
  const [gold,silver]=info.querySelectorAll('svg');
  gold.style.display=data.status==='ending'?'':'none';
  silver.style.display=data.status==='near'?'':'none';
  info.querySelector('span')!.textContent=data.info??'';
  review.textContent=data.review||messages.unwritten;
  review.classList.toggle('unwritten',!data.review);
  bottom.hidden=visible.length===1;
  bottom.querySelector('span')!.textContent=(current+1)+' / '+visible.length;
  if(!dialog.open) {
    motion.finish();
    const box=game.getBoundingClientRect();
    dialog.style.setProperty('--from-x',(box.left+box.width/2-innerWidth/2)*.08+'px');
    dialog.style.setProperty('--from-y',(box.top+box.height/2-innerHeight/2)*.08+'px');
    dialog.showModal();
  }
  dialog.scrollTop=0;
}
games.forEach(game=>game.addEventListener('click',()=>show(visible.indexOf(game))));
prev.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
close.onclick=()=>dialog.close();
dialog.onclick=event=>{if(event.target===dialog) dialog.close()};
dialog.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft') show(current-1);
  if(event.key==='ArrowRight') show(current+1);
});
