// 버튼 자리는 고정하고 안쪽 면만 움직여 낙하 중에도 클릭 영역이 바뀌지 않는다.
export function blockMotion(buttons:HTMLButtonElement[]) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const paused=()=>reduced.matches || document.body.classList.contains('still');
  const playing=new Map<Element,Animation>();

  function settle(button:Element) {
    observer.unobserve(button);
    button.classList.remove('waiting');
    playing.get(button)?.cancel();
    playing.delete(button);
  }

  const observer=new IntersectionObserver(entries=>{
    // 한꺼번에 보인 묶음은 아래 줄부터, 같은 줄은 왼쪽부터 쌓는다.
    const batch=entries.filter(e=>e.isIntersecting && e.target.classList.contains('waiting'))
      .sort((a,b)=>b.boundingClientRect.top-a.boundingClientRect.top ||
        a.boundingClientRect.left-b.boundingClientRect.left);
    const interval=Math.min(58,480/Math.max(1,batch.length-1));
    batch.forEach(({target,boundingClientRect},i)=>{
      settle(target);
      if(paused() || target.matches(':focus')) return;
      const face=target.querySelector<HTMLElement>('.blockFace')!;
      const card=target.classList.contains('favorite');
      const drop=card?58:Math.min(120,boundingClientRect.height*1.8);
      const tilt=(i%2?1:-1)*(card?1:2.5);
      const animation=face.animate([
        {translate:`0 -${drop}px`,rotate:tilt+'deg',scale:'0',easing:'ease-out'},
        {offset:.17,translate:`0 -${drop*.92}px`,rotate:tilt+'deg',scale:'.96',easing:'cubic-bezier(.45,0,.8,.5)'},
        {offset:.55,translate:'0 0',rotate:'0deg',scale:'1',easing:'ease-out'},
        {offset:.61,translate:'0 0',scale:card?'1 .98':'1.02 .89',easing:'ease-out'},
        {offset:.77,translate:card?'0 -4px':'0 -8px',scale:'1 1.01',easing:'ease-in'},
        {offset:.92,translate:'0 0',scale:'1 .98'},
        {translate:'0 0',scale:'1'}
      ],{duration:card?510:460,delay:i*interval,fill:'backwards'});
      playing.set(target,animation);
      animation.onfinish=()=>playing.delete(target);
    });
  });

  for(const button of buttons) {
    button.classList.add('waiting');
    observer.observe(button);
    button.addEventListener('focus',()=>settle(button));
    button.addEventListener('pointerdown',()=>settle(button));
  }

  const finish=()=>playing.forEach((_,button)=>settle(button));
  const stop=()=>{if(paused()) finish()};
  reduced.addEventListener('change',stop);
  new MutationObserver(stop).observe(document.body,{attributes:true,attributeFilter:['class']});

  return {
    // 검색과 필터에서는 사용자가 찾는 작품을 즉시 보여 준다.
    reveal(matches:HTMLButtonElement[]) { matches.forEach(settle) },
    finish
  };
}
