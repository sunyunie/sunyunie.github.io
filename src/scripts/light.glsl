#version 300 es
precision highp float;
uniform vec2 size, pointer;
uniform float t;
out vec4 frag;

const vec3 night=vec3(16,26,73)/255.;
const vec3 deep=vec3(28,52,134)/255.;
const vec3 blue=vec3(48,87,186)/255.;
const vec3 sky=vec3(100,149,237)/255.;
const vec3 ice=vec3(195,221,255)/255.;
const vec3 cream=vec3(255,251,236)/255.;
const vec3 sun=vec3(255,190,91)/255.;

// Smooth just the silhouette edges over one physical pixel.
float edge(float d){
  float w=max(fwidth(d),.00001);
  return 1.-smoothstep(-w*.5,w*.5,d);
}
vec3 tide(vec2 p){
  float x=p.x-pointer.x*.32;
  float y=p.y+.066;
  vec3 c=mix(deep,cream,edge(length(vec2(x,y-.19))-.115));
  c=mix(c,night,edge(y));
  for(int i=0;i<13;i++){
    float f=float(i),a=f*2.4+t*(1.+.035*f);
    float mid=.027*sin(a)+.023*cos(4.*f+t*.64);
    float halfW=(.103-.006*f)*(.84+.23*cos(a));
    float v=y+.015+f*.032+.006*sin(a+1.);
    float d=length(vec2(max(abs(x-mid)-halfW,0.),v))-.007;
    c=mix(c,i<6?cream:ice,edge(d));
  }
  for(int i=0;i<7;i++){
    float f=float(i);
    vec2 d=vec2(abs(p.x+.063*sin(f+t*.58))-.3-.24*abs(sin(5.*f)),y+.035+.062*f+.01*sin(t+f));
    c=mix(c,blue,edge(length(vec2(max(abs(d.x)-.08,0.),d.y))-.006));
  }
  return c;
}
vec3 petal(vec2 p){
  p-=pointer*.08;
  float angle=atan(p.y,p.x)+t*.24+pointer.x*1.2;
  float r=length(p);
  float curl=angle+r*(.8+pointer.y*1.7+.55*sin(t*.75));
  float wave=cos(curl*7.);
  float outer=.315+.103*wave;
  vec3 c=mix(blue,ice,edge(r-outer));
  float inner=.185-.075*cos((angle-r)*7.);
  c=mix(c,cream,edge(r-inner));
  c=mix(c,sun,edge(r-.078));
  return c;
}
float ridge(float x){
  return .11*sin(4.*x+1.)+.06*sin(13.*x)+.02*sin(21.*x+2.);
}
vec3 aurora(vec2 p){
  vec3 c=night;
  float x=p.x*4.+pointer.x*1.7+.38*t;
  for(int i=0;i<3;i++){
    float f=float(i);
    float y=.19+.15*sin(x+.52*f)+.059*cos(2.*x+t*.42)+pointer.y*.18-.095*f;
    float band=abs(p.y-y)-.042-.022*sin(x+f*.6);
    c=mix(c,i==0?blue:(i==1?sky:ice),edge(band));
  }
  float offset=pointer.x*.035;
  c=mix(c,blue,edge(p.y+.21-ridge(p.x+offset)));
  c=mix(c,deep,edge(p.y+.34-ridge(-p.x+.25+offset)));
  return mix(c,night,edge(p.y+.46-ridge(p.x-.38)));
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*size)/min(size.x,size.y);
  frag=vec4(EFFECT(p),1.);
}
