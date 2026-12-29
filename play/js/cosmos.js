// The Hush's eclipse: burning ring, light ribbons, drifting debris and the glow pass that ties them together.
import {THREE as T} from './engine.js';
const {sin,cos,PI,max,min}=Math,TAU=PI*2,rnd=i=>{const n=sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const NOISE=`
 float hash(vec2 a){vec3 q=fract(a.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 x){vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const tag=o=>{o.userData.gl=true;o.frustumCulled=false;return o};

// A ring that always faces the camera. sky=true also paints the nebula behind it.
export class Eclipse{
 constructor({radius=3,depth=3,sky=false,order=0}={}){
  const span=sky?6:1.75;
  this.u={t:{value:0},k:{value:1},open:{value:1},R:{value:radius},depth:{value:depth},span:{value:span},sky:{value:sky?1:0}};
  this.mesh=tag(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:this.u,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  vertexShader:`uniform float R,depth,span;varying vec2 q;void main(){q=position.xy*span;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelViewMatrix[0].xyz);m.xy+=q*R*s;m.z-=depth*s;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float t,k,open,sky;varying vec2 q;${NOISE}
  float bandy(float x,float c,float w){return smoothstep(w,0.,abs(x-c));}
  float gem(vec2 p,vec2 s){return abs(p.x)/s.x+abs(p.y)/s.y;}
  void main(){
   vec2 p=q/max(.02,open);float r=length(p),a=atan(p.y,p.x),px=fwidth(r)*1.2;vec3 c=vec3(0.);
   // corona: hot inner lip, flame that breaks into rays
   vec2 d=vec2(cos(a),sin(a));
   float ray=fbm(d*5.5+vec2(t*.05,-t*.11)),fine=noise(vec2(a*38.,r*3.-t*.7))*.5+.5*noise(vec2(a*91.,r*2.-t*.4));
   float outr=max(0.,r-1.),inr=max(0.,1.-r);
   float lip=exp(-outr*44.)*exp(-inr*60.),flame=exp(-outr*(10.-7.*ray))*exp(-inr*42.)*(.45+.75*fine*ray*1.6);
   c+=vec3(1.55,.68,.27)*lip*.95+vec3(.95,.23,.06)*flame*.62+vec3(.2,.035,.075)*exp(-outr*3.4)*exp(-inr*30.)*(.1+ray*.9);
   c+=vec3(1.6,.75,.35)*bandy(r+.012*noise(d*9.+t*.3)-.006,1.035,.006+px)*.9;
   // engraved rings and ticks
   float ta=a+t*.05,tick=smoothstep(.09,.0,abs(fract(ta*72./6.28318)-.5)/.5-.0)*0.;
   float n=72.,f=abs(fract(ta*n/6.28318+.5)-.5)*6.28318*r/n,big=step(abs(fract(ta*8./6.28318+.5)-.5),.012);
   c+=vec3(1.,.66,.4)*(bandy(r,1.19,.0025+px)*.75+bandy(r,1.115,.002+px)*.45);
   c+=vec3(1.,.72,.45)*smoothstep(.004+px,0.,f)*smoothstep(1.125,1.13,r)*smoothstep(1.16,1.155,r)*.8;
   float ia=a-t*.09;c+=vec3(.45,.55,1.1)*(bandy(r,.93,.002+px)*step(.35,noise(vec2(ia*1.6,2.)))+bandy(r,.895,.0025+px)*step(.6,noise(vec2(ia*2.3+4.,7.))))*.55;
   // eight eclipse blades
   float sect=6.28318/8.,g=mod(a+t*.05+sect*.5,sect)-sect*.5;vec2 b=vec2(g*r,r-1.13);
   float e=gem(b,vec2(.062,.17)),aa=fwidth(e)*1.3;
   c*=smoothstep(1.02,1.1,e)*.85+.15;
   c+=vec3(1.15,.72,.4)*(smoothstep(.13+aa,.09,abs(e-.93))*1.05+smoothstep(.07+aa,.04,abs(e-.62))*.8)+vec3(1.9,1.45,1.05)*smoothstep(.36+aa,.3,e)*1.05;
   float s2=mod(a+t*.05,sect)-sect*.5;float e2=gem(vec2(s2*r,r-1.19),vec2(.016,.038));c+=vec3(1.5,1.1,.75)*smoothstep(1.+fwidth(e2),.8,e2);
   c*=k;float A=clamp(max(c.r,max(c.g,c.b)),0.,1.)*k;
   if(sky>.5){
    vec2 w=q*.62+vec2(t*.006,0.);float m=fbm(w*1.7+fbm(w*2.3)*1.4),m2=fbm(w*3.1+11.);
    vec3 v=vec3(.008,.007,.028)+vec3(.13,.05,.27)*pow(m,2.2)*1.5+vec3(.03,.05,.2)*pow(m2,2.)*1.1;
    v+=vec3(.12,.025,.06)*k*exp(-abs(length(q)-1.12*open)*2.4)*(.35+m);
    v*=mix(1.,.5,k*smoothstep(1.02*open,.8*open,length(q)))*smoothstep(5.6,1.2,length(q)*.95+.2);
    vec2 S=q*21.;float h=hash(floor(S)),st=step(.955,h)*smoothstep(.13,.0,length(fract(S)-.5))*(.5+.5*sin(t*(1.+h*3.)+h*90.));v+=vec3(.75,.8,1.2)*st;
    c+=v*(1.-A*.6);A=1.;
   }else c*=smoothstep(1.7,1.4,r);
   gl_FragColor=vec4(c,A);
  }`})));
  this.mesh.renderOrder=order
 }
 set(t,k=1,open=1){this.u.t.value=t;this.u.k.value=k;this.u.open.value=open;this.mesh.visible=k>.004||this.u.sky.value>0}
 dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()}
}

// A thread of light along points, always turned to the camera, with brightness flowing down it.
export class Ribbon{
 constructor(P,{width=.02,color=0xaeb8ff,flow=.25,tail=.6,power=1.3}={}){
  const n=P.length,pos=[],dir=[],uv=[],idx=[];
  for(let i=0;i<n;i++){const a=P[max(0,i-1)],b=P[min(n-1,i+1)];for(const s of [-1,1]){pos.push(...P[i]);dir.push(b[0]-a[0],b[1]-a[1],b[2]-a[2]);uv.push(i/(n-1),s)}if(i<n-1){const k=i*2;idx.push(k,k+1,k+3,k,k+3,k+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(dir,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  this.u={t:{value:0},k:{value:1},w:{value:width},flow:{value:flow},tail:{value:tail},c:{value:new T.Color().setHex(color,T.LinearSRGBColorSpace).multiplyScalar(power)}};
  this.mesh=tag(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:this.u,
  vertexShader:`uniform float w;varying vec2 q;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);vec3 d=mat3(modelViewMatrix)*normal;d/=max(length(d),1e-5);vec3 s=cross(d,normalize(-m.xyz));s/=max(length(s),1e-3);float z=length(modelViewMatrix[0].xyz);m.xyz+=s*uv.y*w*z*(.3+.7*sin(3.1416*uv.x));gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float t,k,flow,tail;uniform vec3 c;varying vec2 q;void main(){float e=1.-abs(q.y),f=fract(q.x-t*flow),b=mix(.22,1.,pow(f,2.+tail*4.)),ends=smoothstep(0.,.08,q.x)*smoothstep(1.,.92,q.x);gl_FragColor=vec4(c*(pow(e,2.)+.9*smoothstep(.6,1.,e))*b*ends*k,1.);}`})));
  this.mesh.renderOrder=6
 }
 set(t,k=1){this.u.t.value=t;this.u.k.value=k;this.mesh.visible=k>.004}
 dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()}
}
const path=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));

// Threads that belong to him: coiled up the scythe and swirling in his free palm.
export function threads(rig){
 const L=[],piv=[-3.31,1.08,1.18];
 // shaft runs from the spike to the blade, in the scythe's own space
 const A=[-2.2,-1.75,1.2],B=[-4.35,3.35,1.2],d=B.map((z,i)=>z-A[i]),l=Math.hypot(...d),Y=d.map(z=>z/l),X=[Y[1],-Y[0],0];
 for(const [o,c,p] of [[0,0xb9b2ff,1.5],[2.4,0xffc79a,1.2],[4.1,0x8fb0ff,1.1]]){
  const r=new Ribbon(path(150,u=>{const a=u*TAU*3.2+o,R=.17+.26*sin(PI*u)**.7*(.6+.4*sin(u*9+o));return A.map((z,i)=>z+d[i]*u+R*(X[i]*cos(a)+(i===2?sin(a):0))-piv[i])}),{width:.034,color:c,flow:.35,power:p});
  rig.b.vesper.add(r.mesh);L.push(r)
 }
 for(const [o,c] of [[0,0xcfd8ff],[2.1,0x8f9dff],[4.2,0xffd9b0]]){
  const r=new Ribbon(path(90,u=>{const a=u*TAU*1.6+o,R=.08+.85*u*u;return[R*cos(a)*.95,-.75-.12*u+R*sin(a)*.75,.45+R*sin(a)*.5]}),{width:.03,color:c,flow:-.5,power:1.25});
  rig.b['hand.L'].add(r.mesh);L.push(r)
 }
 return{set(t,k=1){for(const r of L)r.set(t,k)},dispose(){for(const r of L)r.dispose()}}
}

// Everything around him in the sandbox.
export class Cosmos{
 constructor(scene){
  this.g=new T.Group();scene.add(this.g);
  this.ring=new Eclipse({radius:2.62,depth:3.2,sky:true,order:-10});this.ring.mesh.position.y=2.75;this.g.add(this.ring.mesh);
  this.loops=new T.Group();this.g.add(this.loops);this.L=[];
  const add=(P,o)=>{const r=new Ribbon(P,o);this.loops.add(r.mesh);this.L.push(r)};
  for(const [o,c,p] of [[0,0xbfc4ff,1.5],[.22,0x7f8dff,1.1],[3.3,0xd9c4ff,1.2],[3.45,0xffcaa0,.8]])
   add(path(200,u=>{const a=u*TAU*1.7+o,R=1.95-.75*u+.12*sin(u*8+o);return[R*cos(a),.12+1.75*u+.1*sin(a*2+o),R*sin(a)*.95]}),{width:.021,color:c,flow:.16,tail:.45,power:p});
  for(const [R,c,p] of [[1.72,0xdfe2ff,1.4],[1.63,0xffbd80,1.2],[1.5,0x8b8cff,.8]])add(path(150,u=>[R*cos(u*TAU*.985),.03,R*sin(u*TAU*.985)]),{width:.016,color:c,flow:.12,tail:.2,power:p});
  // splinters of a broken world
  const N=130,geo=new T.OctahedronGeometry(1,0),mat=new T.ShaderMaterial({uniforms:{},vertexShader:`varying vec3 n,e;void main(){vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying vec3 n,e;void main(){vec3 N=normalize(cross(dFdx(e),dFdy(e)));N=normalize(n);float f=pow(1.-abs(dot(N,e)),2.);gl_FragColor=vec4(vec3(.018,.016,.045)+vec3(.35,.42,.95)*max(0.,dot(N,normalize(vec3(-.4,.7,.5))))*.35+vec3(1.3,.55,.22)*f*.75,1.);}`});
  this.bits=tag(new T.InstancedMesh(geo,mat,N));this.bits.renderOrder=1;this.g.add(this.bits);this.o=new T.Object3D();this.N=N
 }
 set(t,k,open,life){
  this.ring.set(t,k,open);this.loops.rotation.y=t*.22;this.loops.scale.setScalar(max(.001,life));this.loops.visible=life>.01;for(const r of this.L)r.set(t,life);
  const o=this.o;for(let i=0;i<this.N;i++){
   const a=rnd(i)*TAU+t*(.05+.1*rnd(i+50)),low=rnd(i+9)**1.7,R=1.25+2.1*rnd(i+100)+.5*low,s=(.012+.055*rnd(i+200)**3)*life;
   o.position.set(R*cos(a),.12+3.3*low+.08*sin(t*.8+i),R*sin(a));o.rotation.set(t*(.2+rnd(i+3))+i,i*2.1+t*.3,i);o.scale.set(s*.55,s*(1.3+2.2*rnd(i+7)),s*.8);o.updateMatrix();this.bits.setMatrixAt(i,o.matrix)
  }
  this.bits.instanceMatrix.needsUpdate=true
 }
 dispose(){this.ring.dispose();for(const r of this.L)r.dispose();this.bits.geometry.dispose();this.bits.material.dispose();this.bits.dispose();this.g.removeFromParent()}
}

// Glow: keep what is bright, blur it at three sizes, add it back, then roll off the highlights.
export class Glow{
 constructor(renderer){
  this.r=renderer;const o={type:T.HalfFloatType,depthBuffer:false};this.main=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});
  this.a=[0,1,2].map(()=>new T.WebGLRenderTarget(4,4,o));this.b=[0,1,2].map(()=>new T.WebGLRenderTarget(4,4,o));
  const vertexShader='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',m=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  this.pick=m({s:{value:null},cut:{value:1}},'uniform sampler2D s;uniform float cut;varying vec2 q;void main(){vec3 c=min(texture2D(s,q).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));if(!(l<100.))c=vec3(0.);gl_FragColor=vec4(c*mix(1.,smoothstep(.8,1.5,l),cut),1.);}');
  this.blur=m({s:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D s;uniform vec2 d;varying vec2 q;void main(){vec3 c=texture2D(s,q).rgb*.227;c+=(texture2D(s,q+d*1.385).rgb+texture2D(s,q-d*1.385).rgb)*.316;c+=(texture2D(s,q+d*3.231).rgb+texture2D(s,q-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  this.mix=m({s:{value:null},a:{value:null},b:{value:null},c:{value:null}},'uniform sampler2D s,a,b,c;varying vec2 q;void main(){vec2 e=vec2(dFdx(q.x),dFdy(q.y))*.75;vec3 o=texture2D(s,q).rgb,n1=texture2D(s,q+e).rgb,n2=texture2D(s,q-e).rgb,n3=texture2D(s,q+e*vec2(1.,-1.)).rgb,n4=texture2D(s,q-e*vec2(1.,-1.)).rgb;vec3 lo=min(min(n1,n2),min(n3,n4)),hi=max(max(n1,n2),max(n3,n4));float jag=clamp(length(min(hi,vec3(1.5))-min(lo,vec3(1.5)))*1.4,0.,1.);vec3 x=mix(o,min(min((o+n1+n2+n3+n4)*.2,o+.6),vec3(9.)),jag*.8)+texture2D(a,q).rgb*.3+texture2D(b,q).rgb*.24+texture2D(c,q).rgb*.2;vec2 v=q-.5;x*=1.-dot(v,v)*.65;float m=max(x.r,max(x.g,x.b)),t=m<.6?m:.6+.4*(1.-exp(-(m-.6)/.4));x=mix(x*(t/max(m,1e-4)),vec3(t),smoothstep(1.,3.2,m)*.6);gl_FragColor=vec4(x,1.);}');
  this.scene=new T.Scene();this.quad=tag(new T.Mesh(new T.PlaneGeometry(2,2),this.pick));this.scene.add(this.quad);this.cam=new T.Camera()
 }
 size(w,h){this.main.setSize(w,h);for(let i=0;i<3;i++){const k=2<<i;for(const t of [this.a[i],this.b[i]])t.setSize(max(1,w/k|0),max(1,h/k|0))}}
 pass(m,to){this.quad.material=m;this.r.setRenderTarget(to);this.r.render(this.scene,this.cam)}
 render(scene,cam){
  const r=this.r;r.setRenderTarget(this.main);r.clear();r.render(scene,cam);let from=this.main;
  for(let i=0;i<3;i++){const a=this.a[i],b=this.b[i];this.pick.uniforms.s.value=from.texture;this.pick.uniforms.cut.value=i?0:1;this.pass(this.pick,a);
   for(let j=0;j<2;j++){this.blur.uniforms.s.value=a.texture;this.blur.uniforms.d.value.set(1/a.width,0);this.pass(this.blur,b);this.blur.uniforms.s.value=b.texture;this.blur.uniforms.d.value.set(0,1/a.height);this.pass(this.blur,a)}from=a}
  const u=this.mix.uniforms;u.s.value=this.main.texture;u.a.value=this.a[0].texture;u.b.value=this.a[1].texture;u.c.value=this.a[2].texture;this.pass(this.mix,null)
 }
 dispose(){for(const t of [this.main,...this.a,...this.b])t.dispose();for(const m of [this.pick,this.blur,this.mix])m.dispose();this.quad.geometry.dispose()}
}
