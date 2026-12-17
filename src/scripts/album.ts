// Original, self-contained prints. Only palette values and numbers enter the SVG.
const palettes=[
  ['#111d4a','#27499b','#6495ed','#c3deff','#ffbf59'],
  ['#171b49','#594fa1','#a88ce9','#ffe9dd','#ff9369'],
  ['#111c42','#264982','#418eb9','#d6f5e5','#ffc36b'],
  ['#171d41','#374795','#687de1','#b9dbff','#ff9175'],
  ['#111d4a','#205781','#58afae','#d6f1ee','#ffb156']
];
export function album(art:string,key:string){
  let seed=0;
  for(const c of key) seed=(Math.imul(seed,31)+c.codePointAt(0)!)>>>0;
  const pick=(max:number)=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%max;
  const [ink,deep,blue,ice,gold]=palettes[key==='洞窟物語'?0:key==='Rabi-Ribi'?1:pick(palettes.length)];
  const paper='#fffbeb';
  const path=(d:string,color:string)=>`<path d="${d}" fill="${color}"/>`;
  const disc=(x:number,y:number,r:number,color:string)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const line=(d:string,color:string,w=3)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const repeat=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const mirror=(shape:string)=>shape+'<g transform="translate(480) scale(-1 1)">'+shape+'</g>';
  const x=130+pick(220);
  const skyline=disc(x,60,27+pick(18),paper)+repeat(2,j=>{
    let d='M-50 190';
    for(let i=-50;i<530;i+=44)d+='L'+i+' '+(36+pick(76)+j*42);
    return path(d+'V190Z',j?deep:blue);
  });
  const waves=repeat(3,i=>{
    const y=91+i*32;
    let d='M-50 180V'+y;
    for(let width=0;width<540;){
      const span=28+pick(91);
      const h=10+pick(42);
      d+='c'+Math.round(span*.19)+' -'+h+' '+Math.round(span*.77)+' -'+h+' '+span+' '+(pick(13)-6);
      width+=span;
    }
    return path(d+'V192Z',[blue,deep,ink][i]);
  });
  const gem=path('M240 23l47 61-47 66-47-66z',paper)+path('M240 23v127l47-66z',gold)+path('M193 84h94l-47 66z',blue)+path('M240 84h47l-47 66z',ice);
  const rays=repeat(4,i=>{
    const start=pick(455);
    return path('M'+start+' 0h'+(6+pick(42))+'L240 90Z',i%2?blue:ink);
  });
  function scene(){
    switch(art){
      case 'cave':return disc(264,53,32,paper)+disc(278,42,28,deep)+waves+
        path('M0 0h178l-44 20-21 48-7-22-37 56 26 39 62 6 56 29H0ZM480 0H342l22 11 20 44 12-20 35 64-32 33-72 15-22 29h175Z',ink)+
        path('M123 158l10-42 11 42 10-24 3 24Z',ice)+path('M356 140l8-27 8 27Z',gold);
      case 'ribbon':return disc(240,88,72,blue)+disc(240,88,48,deep)+
        repeat(4,i=>`<ellipse cx="240" cy="88" rx="${140+i*17}" ry="${33+i*6}" stroke="${[ice,gold,ink,paper][i]}" stroke-width="${i*2+2}" fill="none" transform="rotate(${(i%2?1:-1)*(12+pick(15))} 240 88)"/>`)+disc(240,88,21,paper)+disc(330,55,12,gold);
      case 'tree':return disc(240,90,81,blue)+disc(240,90,69,ink)+waves+
       mirror(line('M240 156V70L191 38V18M220 57H162L120 23M184 57V88L142 74M220 57V23M240 121L208 98L171 110M240 140L178 159H87',ice,5)+disc(120,23,7,gold)+disc(220,23,5,paper)+disc(142,74,5,paper))+
       '<g transform="translate(144 37) scale(.4)">'+gem+'</g>';
      case 'law':return rays+disc(240,90,73,blue)+mirror(path('M0 0H145L48 176H0Z',ink)+line('M98 176L183 0',ice,5))+
       line('M240 28V151M188 151H292M154 55H326',paper,7)+disc(240,36,11,gold)+mirror(line('M119 103L154 55L189 103',paper)+path('M116 102H192A40 34 0 0 1 116 102',gold));
      case 'window':return path('M0 0H480L342 44H138ZM0 176H480L342 132H138Z',ink)+
       repeat(6,i=>line('M'+(i*96)+' 176L240 88',blue,2))+
       path('M187 16H293V149H187Z',ice)+path('M197 28H283V149H197Z',gold)+path('M197 28L261 48V176L197 149Z',ink)+disc(248,102,4,paper)+
       repeat(9,i=>path('M'+(i%2?320+pick(145):pick(126))+' '+pick(160)+'h'+(12+pick(56))+'v7h-46Z',i%2?blue:ice));
      case 'spire':return skyline+mirror(path('M240 14L219 65H227V115H209L194 82L184 121V140H139L85 176H240Z',ink)+line('M234 72V97M198 124V135',gold,4))+disc(240,12,6,gold);
      case 'clock':return rays+repeat(4,i=>disc(240,88,115-i*17,[ink,blue,deep,ink][i]))+
       repeat(24,i=>`<path transform="rotate(${15*i} 240 88)" d="M240 17v${i%3?7:15}" stroke="${ice}" stroke-width="4"/>`)+
       `<g transform="rotate(${pick(360)} 240 88)">${line("M203 66L240 88L275 48",paper,6)}</g>`+disc(240,88,8,gold)+mirror(path('M0 59L137 88L0 117Z',gold));
      case 'road':return disc(x,80,58,gold)+repeat(19,i=>path('M'+i*27+' 120v-'+(15+pick(72))+'h29V120Z',i%3?blue:ink))+
       path('M0 116H480V176H0Z',ink)+path('M228 116H252L411 176H69Z',deep)+mirror(line('M222 116L51 176',ice,4))+path('M239 122H241L247 176H233Z',gold);
      case 'isle':return disc(x,55,34,gold)+path('M0 90H480V176H0Z',blue)+
       repeat(30,()=>path('M'+pick(470)+' '+(96+pick(80))+'h'+(8+pick(39))+'v3h-18Z',ice))+
       path('M92 137L219 91L246 96L275 64L301 102L389 137Z',ink)+path('M215 102L228 62L242 102Z',paper)+disc(228,55,9,paper);
      case 'stone':return waves+disc(240,88,76,ink)+disc(240,88,66,deep)+gem;
      case 'peak':return skyline+waves;
      case 'bolt':return skyline+path('M271 0H339L248 74H314L145 176L224 99H173Z',ink)+path('M249 0H317L226 74H292L123 176L202 99H151Z',gold);
      default:return repeat(19,i=>`<rect width="56" height="56" x="${i*27-30}" y="${pick(153)-13}" rx="9" fill="${[ice,ink,blue,gold][pick(4)]}" transform="rotate(${pick(60)-30} ${i*27} 80)"/>`);
    }
  }
  return `<svg viewBox="0 0 480 176" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="176" fill="${deep}"/>${scene()}</svg>`;
}
