const tabs = document.querySelector<HTMLElement>('.gameTabs')!;
const buttons = [...tabs.querySelectorAll('button')];
const panels = [...document.querySelectorAll<HTMLElement>('.gamePanel')];
const pageSize = 12;
const normalize = (value:string)=>value.toLowerCase().replace(/[\s\p{P}]/gu,'');

function selectTab(index:number) {
  buttons.forEach((button,i)=>{
    button.setAttribute('aria-selected',String(i===index));
    button.tabIndex = i===index ? 0 : -1;
    panels[i].hidden = i!==index;
  });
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
selectTab(0);
tabs.hidden=false;

for(const panel of panels) {
  const tools = panel.querySelector<HTMLElement>('.gameTools')!;
  const filters = tools.querySelectorAll('button');
  const search = tools.querySelector('input')!;
  const games = [...panel.querySelectorAll<HTMLElement>('[data-game]')];
  const list = panel.querySelector('ul')!;
  const empty = panel.querySelector<HTMLElement>('.noGames')!;
  const pages = panel.querySelector<HTMLElement>('.gamePages')!;
  const [prev,next] = pages.querySelectorAll('button');
  const count = panel.querySelector<HTMLElement>('.gameCount')!;
  let status='all';
  let page=1;

  function update() {
    const query=normalize(search.value);
    let total=0;
    let rows=0;
    for (const game of games) {
      const match=(status==='all'||game.dataset.status===status) && normalize(game.dataset.game!).includes(query);
      game.hidden=!match;
      if(!match) continue;
      total++;
      // 최애와 순위는 목록의 페이지를 넘겨도 상단에 유지한다.
      if(game.parentElement===list) {
        rows++;
        game.hidden=Math.ceil(rows/pageSize)!==page;
      }
    }
    const last=Math.ceil(rows/pageSize);
    list.hidden=rows===0;
    empty.hidden=total>0;
    pages.hidden=last<=1;
    prev.disabled=page===1;
    next.disabled=page>=last;
    pages.querySelector('span')!.textContent=page+' / '+last;
    count.textContent=total+'개 게임'+(last>1?', '+last+'페이지 중 '+page+'페이지':'');
  }
  function turn(delta:number) {
    page+=delta;
    update();
    list.focus({preventScroll:true});
    list.scrollIntoView({block:'start',behavior:'instant'});
  }
  prev.addEventListener('click',()=>turn(-1));
  next.addEventListener('click',()=>turn(1));
  filters.forEach(filter=>filter.addEventListener('click',()=>{
    status=filter.dataset.filter!;
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button===filter)));
    page=1;
    update();
  }));
  search.addEventListener('input',()=>{page=1; update()});
  tools.hidden=false;
  update();
}
