#version 300 es
precision highp float;
uniform vec2 size, pointer;
uniform float t;
out vec4 frag;

float hash(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float stars(vec2 p,float density){
  vec2 g=p*density;
  vec2 i=floor(g);
  float s=hash(i);
  vec2 d=fract(g)-.16-.68*vec2(hash(i+2.5),hash(i-4.3));
  float r=length(d);
  float k=pow(s,5.)*(.7+.3*sin(t*(1.+s)+s*311.));
  return k*(1.6*exp(-r*r*530.)+.23*exp(-r*12.));
}
// The tail tapers in flight and fades before the next pass.
float streak(vec2 p, vec2 origin, float age){
  if(age>1.6)return 0.;
  vec2 dir=vec2(.916515,.4);
  vec2 d=p-origin+dir*age*.49;
  float along=dot(d,dir);
  float crossD=abs(dot(d,vec2(-dir.y,dir.x)));
  float tail=exp(-crossD*670.)*smoothstep(-.002,.002,along)*exp(-max(along,0.)*11.);
  return (tail+1.3*exp(-length(d)*225.))*smoothstep(0.,.25,age)*(1.-smoothstep(.85,1.6,age));
}
vec3 sky(vec2 p,vec2 uv){
  float horizon=smoothstep(0.,.87,1.-uv.y);
  vec3 col=mix(vec3(.012,.021,.094),vec3(.05,.157,.55),horizon*horizon);
  vec2 q=uv-vec2(.72,.38);
  col+=vec3(.09,.24,.45)*exp(-dot(q,q)*9.);
  p+=pointer*.007;
  col+=vec3(.75,.88,1.)*(stars(p,16.)*.80+stars(p+1.,38.)*.35);
  float aspect=size.x/size.y;
  col+=vec3(.64,.83,1.)*(streak(p,vec2(.165*aspect,.37),mod(t+.03,13.))
    +streak(p,vec2(.47*aspect,.3),mod(t+5.,17.)));
  return col;
}
vec3 tide(vec2 p){
  float line=-.068, dy=p.y-line;
  float x=p.x-pointer.x*min(.38,.33*size.x/size.y);
  vec3 blue=vec3(.18,.54,1.);
  vec2 c=vec2(x,dy-.19);
  float r=length(c);
  vec3 col=vec3(.022,.05,.195)+blue*exp(-r*4.)*.68;
  col+=stars(p,20.)*.84+blue*.3*exp(-dy*7.);
  col+=vec3(.81,1.,1.)*(1.-smoothstep(.1,.103,r));
  if(dy<0.){
    float w=.06-dy;
    vec2 z=vec2(x*6./w,6./w+t*1.35);
    float rip=noise(z+noise(2.*z+t*.3));
    float ridge=abs(rip-.5);
    float glint=exp(-abs(x+(rip-.5)*w)*6./w);
    col=vec3(.015,.04,.16)+blue*(rip*.35+exp(-ridge*16.)*.43+glint*.28);
    col+=vec3(.64,.85,1.)*glint*pow(rip+.45,4.);
  }
  return col;
}
vec3 petal(vec2 p){
  p*=max(1.,size.y/size.x); p-=pointer*.09;
  float a=atan(p.y,p.x), r=length(p);
  vec3 col=vec3(.065,.022,.157)+vec3(.24,.057,.295)*exp(-r*3.);
  col+=stars(p,17.)*vec3(1.,.64,.9);
  for(int j=0;j<20;j++){
    float i=float(j);
    float b=a+.022*i+t*.09+pointer.x*.48;
    float wave=sin(b*3.+.35*sin(t*.42+i*.12)+r*2.);
    float radius=.072+(.365+.098*pointer.y)*abs(wave)+.003*i;
    float d=abs(r-radius);
    vec3 tint=mix(vec3(.29,.15,1.),vec3(1.,.19,.43),i/19.);
    col+=tint*(.0014/(.006+d)+.27*exp(-d*400.));
    float u=fract((a+3.14159)*4.13803-t*.32-i*.214);
    col+=vec3(1.,.64,.8)*exp(-length(vec2((u-.5)*r*.25,d))*188.);
  }
  return col+vec3(1.,.5,.8)*exp(-r*18.);
}
vec3 aurora(vec2 p){
  vec3 col=vec3(.018,.055,.16)+stars(p,21.)*.87;
  vec3 emerald=vec3(.05,.98,.74),ice=vec3(.08,.46,.98);
  for(int j=0;j<3;j++){
    float i=float(j);
    float x=p.x+.24*p.y+i*2.+t*.042;
    float y=p.y+.12+sin(3.6*x+t*.14)*.135+noise(vec2(x*5.,t*.16))*.12-.13*i-pointer.y*.2;
    float beam=.63+.23*noise(vec2(x*93.,i))+.14*noise(vec2(x*296.,t*.4));
    float curtain=smoothstep(-.05,.035,y)*exp(-max(0.,y)*5.)*beam;
    col+=mix(emerald,ice,.5+.49*sin(x*3.+i+pointer.x*3.))*curtain;
  }
  col+=vec3(.05,.27,.4)*exp(-abs(p.y+.26)*6.);
  for(int j=0;j<3;j++){
    float i=float(j),x=p.x+i*4.-pointer.x*.012*i;
    float h=-.30+.25*abs(p.x)-.072*i+.14*noise(vec2(x*7.5,i))+.047*noise(vec2(x*45.,i))+.016*hash(vec2(floor(x*320.),i));
    if(p.y<h) col=vec3(.02,.11,.19)*(1.-i*.42);
  }
  return col;
}
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec2 p=(uv-.5)*vec2(size.x/size.y,1.);
  vec3 col=EFFECT(p);
  frag=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}
