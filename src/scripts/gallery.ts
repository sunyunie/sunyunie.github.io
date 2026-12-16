import {renderer,reduced} from './render';
const get=(id:string)=>document.getElementById(id)!;
const dialog=document.querySelector<HTMLDialogElement>('#exhibit')!;
const works=[...document.querySelectorAll<HTMLButtonElement>('.work')];
const piece=get('fragment'),stage=get('stage'),message=get('instruction');
const controls=document.querySelectorAll<HTMLButtonElement>('.motion');
const effects=[...document.querySelectorAll<HTMLCanvasElement>('canvas')].map(canvas=>renderer(canvas,canvas.dataset.fx!));
let paused=reduced.matches, current=-1;
function motion(){
 document.body.classList.toggle('still',paused);
 controls.forEach(el=>{
   el.title=paused?'애니메이션 재생':'애니메이션 일시 정지';
   el.setAttribute('aria-label',el.title);
 });
 effects.forEach((fx,i)=>fx?.pause(paused||(!!document.querySelector('dialog[open]')&&(!dialog.open||current!==i))));
}
controls.forEach(el=>el.onclick=()=>{paused=!paused;motion()});
reduced.addEventListener('change',()=>{paused=reduced.matches;motion()});
motion();
const observer=new MutationObserver(motion);
document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));

// Keep discoveries from the original collection.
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
   card.setAttribute('aria-label',card.querySelector('.name')!.textContent+' 열기'+(done?', 달 조각 수집 완료':''));
 });
 if(found.size===works.length)hint.textContent='세 조각을 모았어요. 첫 화면에서 초승달을 찾아보세요.';
}
update();
function showHint(value:boolean){hint.hidden=!value;count.setAttribute('aria-expanded',String(value))}
count.onclick=()=>showHint(hint.hidden);
document.addEventListener('click',e=>{if(!count.parentElement!.contains(e.target as Node)) showHint(false)});
function restore(){
 if(current>=0) works[current].querySelector('.frame')!.append(stage.querySelector('.art')!);
}
function display(n:number){
 restore();
 current=(n+works.length)%works.length;
 const card=works[current],data=card.dataset;
 get('title').textContent=card.querySelector('.name')!.textContent;
 message.textContent=effects[current]?data.text!:'SVG 감상 모드 · 실시간 효과는 WebGL 2에서 지원돼요.';
 piece.style.left=data.x+'%';piece.style.top=data.y+'%';
 piece.hidden=found.has(data.id!);
 stage.prepend(card.querySelector('.art')!);
 if(!dialog.open)dialog.showModal();
 motion();
}
piece.onclick=()=>{
 found.add(works[current].dataset.id!);update();
 try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
 message.textContent=found.size===works.length?'모두 찾았어요! 첫 화면에 초승달이 떴어요.':'달 조각을 찾았어요!  '+found.size+' / '+works.length;
 piece.hidden=true;
 get('close').focus();
 if(!paused)for(let j=0;j<8;j++){
   const dot=document.createElement('i');
   dot.className='burst';dot.style.left=piece.style.left;dot.style.top=piece.style.top;
   stage.append(dot);
   const a=j*Math.PI/4;
   dot.animate([{transform:'scale(1)'},{transform:`translate(${Math.cos(a)*94}px,${Math.sin(a)*94}px) scale(0)`}],{duration:720,easing:'ease-out'}).onfinish=()=>dot.remove();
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
