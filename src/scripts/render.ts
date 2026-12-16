import shader from './light.glsl?raw';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const vertex = `#version 300 es
void main(){
 vec2 c=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(c*2.-1.,0.,1.);
}`;
export function renderer(canvas:HTMLCanvasElement,effect:string){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false});
 if(!gl) return;
 canvas.addEventListener('webglcontextlost',()=>{canvas.style.opacity='0'});
 const program=gl.createProgram()!;
 const source=shader.replace('EFFECT(p)',effect==='sky'?'sky(p,uv)':effect+'(p)');
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,source]] as const){
   const s=gl.createShader(type)!;
   gl.shaderSource(s,code); gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return}
   gl.attachShader(program,s);gl.deleteShader(s);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(program));return}
 gl.useProgram(program);
 const time=gl.getUniformLocation(program,'t'),size=gl.getUniformLocation(program,'size'),pointer=gl.getUniformLocation(program,'pointer');
 let visible=false, last=0, elapsed=0, x=0,y=0,tx=0,ty=0, raf=0, paused=reduced.matches;
 const target=canvas.parentElement!;
 const move=(e:PointerEvent)=>{
   const b=canvas.getBoundingClientRect();
   tx=(e.clientX-b.left)/b.width*2-1;ty=1-(e.clientY-b.top)/b.height*2;
   if(effect==='sky'&&!paused){
     target.style.setProperty('--dx',tx*9+'px');target.style.setProperty('--dy',ty*6+'px');
   }
   if(paused){x=tx;y=ty;paint()}
 };
 function paint(){
   gl!.uniform1f(time,elapsed);gl!.uniform2f(pointer,x,y);
   gl!.uniform2f(size,canvas.width,canvas.height);
   gl!.viewport(0,0,canvas.width,canvas.height);
   gl!.drawArrays(gl!.TRIANGLES,0,3);
 }
 function loop(now:number){
   if(!visible||paused) return;
   const delta=now-last;
   if(delta>=1000/(effect==='sky'?32:45)){
     last=now; elapsed+=Math.min(.08,delta*.001);
     x+=(tx-x)*.15;y+=(ty-y)*.15;
     paint();
   }
   raf=requestAnimationFrame(loop);
 }
 function sync(){
   cancelAnimationFrame(raf);
   if(visible&&!paused)raf=requestAnimationFrame(loop);
 }
 const resize=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const ratio=Math.min(devicePixelRatio,2,Math.sqrt((effect==='sky'?1150000:950000)/(w*h)));
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);paint();
   canvas.style.opacity='1';
 });
 const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
 resize.observe(canvas);view.observe(canvas);
 target.addEventListener('pointermove',move);
 return {
  pause(value:boolean){paused=value;sync()},
  destroy(){cancelAnimationFrame(raf);resize.disconnect();view.disconnect();target.removeEventListener('pointermove',move);gl.deleteProgram(program)}
 };
}
