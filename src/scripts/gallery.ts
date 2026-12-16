import {renderer,reduced} from './render';
const get=(id:string)=>document.getElementById(id)!;
const dialog=document.querySelector('dialog')!;
const works=[...document.querySelectorAll<HTMLButtonElement>('.work')];
const star=get('hiddenStar'),stage=get('stage'),message=get('instruction');
const controls=document.querySelectorAll<HTMLButtonElement>('.motion');
const effects=[...document.querySelectorAll<HTMLCanvasElement>('canvas')].map(canvas=>renderer(canvas,canvas.dataset.fx!));
let paused=reduced.matches, current=-1;
function motion(){
 document.body.classList.toggle('still',paused);
 controls.forEach(el=>{
   el.title=paused?'애니메이션 재생':'애니메이션 일시 정지';
   el.setAttribute('aria-label',el.title);
 });
 effects.forEach((fx,i)=>fx?.pause(paused||(dialog.open&&current+1!==i)));
}
controls.forEach(el=>el.onclick=()=>{paused=!paused;motion()});
reduced.addEventListener('change',()=>{paused=reduced.matches;motion()});
motion();

works.forEach((card,i)=>{
 if(!effects[i+1])card.querySelector('.badge')!.textContent='SVG';
});
const key='sunyunie-stars-1';
let found=new Set<string>();
try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]');
 for(const card of works)if(saved.includes(card.dataset.id))found.add(card.dataset.id!);
}catch{}
const count=get('count'),hint=get('hint');
function update(){
 count.querySelector('b')!.textContent=found.size+' / '+works.length;
 document.body.classList.toggle('complete',found.size===works.length);
 works.forEach(card=>{const done=found.has(card.dataset.id!);
   card.classList.toggle('found',done);
   if(done)card.querySelector('.badge')!.textContent='✦ 발견';
 });
 if(found.size===works.length)hint.textContent='밤하늘에 별자리가 나타났어요!';
}
update();
function showHint(value:boolean){hint.hidden=!value;count.setAttribute('aria-expanded',String(value))}
count.onclick=()=>showHint(hint.hidden);
document.addEventListener('click',e=>{if(!count.parentElement!.contains(e.target as Node)) showHint(false)});
function restore(){
 if(current>=0) works[current].prepend(stage.querySelector('.art')!);
}
function display(n:number){
 restore();
 current=(n+works.length)%works.length;
 const card=works[current],data=card.dataset;
 get('title').textContent=card.querySelector('.name')!.textContent;
 message.textContent=effects[current+1]?data.text!:'SVG 감상 모드 · 실시간 효과는 WebGL 2에서 지원돼요.';
 star.style.left=data.x+'%';star.style.top=data.y+'%';
 star.hidden=found.has(data.id!);
 stage.prepend(card.querySelector('.art')!);
 if(!dialog.open)dialog.showModal();
 motion();
}
star.onclick=()=>{
 found.add(works[current].dataset.id!);update();
 try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
 message.textContent=found.size===works.length?'모두 찾았어요! 밤하늘에 별자리가 나타났어요.':'숨은 별을 찾았어요!  ✦  '+found.size+' / '+works.length;
 star.hidden=true;
 get('close').focus();
 if(!paused)for(let j=0;j<16;j++){
   const dot=document.createElement('i');
   dot.className='burst';dot.style.left=star.style.left;dot.style.top=star.style.top;
   stage.append(dot);
   const a=j*Math.PI/8;
   dot.animate([{transform:'scale(1)'},{transform:`translate(${Math.cos(a)*94}px,${Math.sin(a)*94}px) scale(0)`,opacity:0}],{duration:720,easing:'ease-out'}).onfinish=()=>dot.remove();
 }
};
works.forEach((card,i)=>card.onclick=()=>display(i));
get('close').onclick=()=>dialog.close();
get('prev').onclick=()=>display(current-1);
get('next').onclick=()=>display(current+1);
dialog.addEventListener('close',()=>{restore();current=-1;motion()});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')showHint(false);
 if(!dialog.open)return;
 if(e.key==='ArrowLeft')display(current-1);
 if(e.key==='ArrowRight')display(current+1);
});
