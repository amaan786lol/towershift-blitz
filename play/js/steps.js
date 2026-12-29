// Every footfall opens a small window into space: a crest of light, a trail of fainter waves,
// and a pool of stars that closes again behind him.
import {THREE as T} from './engine.js';
import {pi,tau} from './rig.js';
import {amber,blue,purple,white,phase} from './effects.js';
const {sin,cos,min,max,floor}=Math;
const plane=new T.PlaneGeometry(2,2).rotateX(-pi/2);
const make=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,
 polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
 blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 uniforms:{a:{value:0},s:{value:0},k:{value:1},big:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float a,s,k,big;varying vec2 q;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21)+s*.013);p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.29+n(p*4.3+9.1)*.16;}
 void main(){
  float r=length(q);if(r>1.)discard;
  float g=atan(q.y,q.x),out1=1.-a,F=.1+.88*(1.-out1*out1*out1);
  // the pool: opens fast, closes from the rim inwards
  float R=.62*(1.-pow(out1,5.))*(1.-smoothstep(.42,1.,a)),wob=(fbm(q*3.+s)-.5)*.2;
  float pool=smoothstep(R+.05,R-.13,r+wob*step(.001,R))*step(.03,R);
  float sw=g+3.*r-a*2.2;vec2 w=vec2(cos(sw),sin(sw))*r;
  float neb=fbm(w*3.4+s),fil=pow(max(0.,1.-abs(fbm(w*5.+s*2.)-.5)*5.),3.);
  vec3 c=mix(vec3(.02,.012,.09),vec3(.3,.09,.62),smoothstep(.35,.72,neb));
  c=mix(c,vec3(.09,.42,.85),smoothstep(.55,.85,fbm(w*2.6+s+7.))*.8);c+=vec3(.95,.45,.75)*fil*.28;
  // stars
  vec2 u=q*17.,id=floor(u);float z=h(id+s),d=length(fract(u)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6);
  c+=vec3(1.,.95,.85)*step(.74,z)*smoothstep(.17,.0,d)*(1.+sin(a*26.+z*40.));
  float edge=exp(-pow((r+wob-R)*17.,2.))*step(.03,R);
  // the crest and the waves that chase it
  float x=F-r,crest=exp(-pow(x*36.,2.)),wave=pow(max(0.,cos(x*44.)),6.)*exp(-x*6.5)*step(0.,x)*step(.05,x);
  float ticks=smoothstep(.55,.9,abs(sin(g*18.+s)))*exp(-pow((x-.045)*46.,2.));
  float fade=out1*out1*(3.-2.*out1);
  vec3 lit=(vec3(1.,.77,.42)*crest*1.25+vec3(.62,.5,1.)*wave*.85+vec3(.6,.9,1.)*ticks*.7)*fade;
  lit+=vec3(.72,.42,1.)*edge*.95*(1.-a)+vec3(1.,.9,1.)*exp(-r*r*46.)*exp(-a*11.)*1.6;
  float body=pool*(.94-.2*big);
  gl_FragColor=vec4((c*body+lit)*k,body*k);
 }`});
export class Steps{
 constructor(parent,soft=false,count=18){
  this.g=new T.Group();parent.add(this.g);this.soft=soft;this.list=[];this.n=0;
  this.pool=soft?[]:Array.from({length:count},()=>{const m=new T.Mesh(plane,make());m.visible=false;m.frustumCulled=false;m.renderOrder=1.5;this.g.add(m);return m});this.max=soft?6:count
 }
 add(x,y,z,size=2.7,life=1.35,drift=0){
  this.list.push({x,y,z,size,life,t:0,drift,s:phase(++this.n+4)*50});if(this.list.length>this.max)this.list.shift()
 }
 // f is any FX pool: it draws the motes that lift out of each pool
 tick(dt,f){
  this.list=this.list.filter(o=>(o.t+=dt)<o.life);
  for(let i=0;i<this.pool.length;i++){
   const m=this.pool[i],o=this.list[i];if(!(m.visible=!!o))continue;
   o.z+=o.drift*dt;const u=m.material.uniforms;m.position.set(o.x,o.y+.045+i*.0016,o.z);m.scale.set(o.size,1,o.size);
   u.a.value=o.t/o.life;u.s.value=o.s;u.big.value=o.size>4?1:0
  }
  if(f)for(const o of this.list){
   const a=o.t/o.life,k=1-a,n=o.size>4?26:9;
   if(this.soft)for(let j=0;j<2;j++)f.ring(o.x,o.y+.09,o.z,o.size*(1-k**3)*(1-.25*j),j?purple:amber,k*.8);
   for(let j=0;j<n;j++){
    const b=j*2.4+o.s,r=o.size*(.12+.36*phase(j+o.s))*(1-.3*a),y=o.y+.1+a*(.5+1.5*phase(j*3+o.s))*(o.size>4?2.1:1);
    f.spark(o.x+sin(b+a*2)*r,y,o.z+cos(b+a*2)*r,.045*min(1,a*8)*k,j%3?j%2?purple:blue:j%2?amber:white,b,.11*k)
   }
  }
 }
 clear(){this.list.length=0;for(const m of this.pool)m.visible=false}
 dispose(){this.g.removeFromParent();for(const m of this.pool)m.material.dispose()}
}
// Which boot has just come down, if any. The leg is furthest forward at gait = pi/2, 3pi/2, ...
const beat=g=>floor((g-pi/2-.3)/pi);
export function footfall(a,b){const n=beat(b);return n===beat(a)?null:n%2?'R':'L'}
const V=new T.Vector3();
export function sole(r,k,out={}){
 const b=r.b['shin.'+k],m=b.geometry?b:b.children.find(c=>c.geometry),g=m.geometry;
 if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox;
 b.updateWorldMatrix(true,false);V.set((B.min.x+B.max.x)/2,B.min.y,(B.min.z+B.max.z)/2).applyMatrix4(m.matrixWorld);
 out.x=V.x;out.y=V.y;out.z=V.z;return out
}
