import {THREE as T} from './engine.js';
import {Rig,pi,tau,clamp,ease} from './rig.js';
export const blue=0x62dfff,purple=0xb67cff,amber=0xffbd55,pink=0xff6092,white=0xfff9ee;
const Y=new T.Vector3(0,1,0),V=T.Vector3,v=new V(),d=new V(),o=new T.Object3D();
const shapes={ball:new T.SphereGeometry(1,24,16),star:new T.OctahedronGeometry(),bar:new T.BoxGeometry(),hoop:new T.TorusGeometry(1,.013,6,80),rim:new T.TorusGeometry(1,.04,7,72),cut:new T.RingGeometry(.875,1,54,1,0,pi*1.37),disc:new T.CircleGeometry(1,64),line:new T.CylinderGeometry(1,1,1,7),shard:new T.ConeGeometry(.6,1,5)};
const flare=()=>{
 const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64);for(let [k,a] of [[0,1],[.09,.79],[.26,.33],[.56,.082],[1,0]])r.addColorStop(k,'rgba(255,255,255,'+a+')');ctx.fillStyle=r;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
};
let glow;
export const phase=(i)=>{let n=Math.sin(i*379.68+2.292)*9658.23;return n-Math.floor(n)};
const C=new T.Color();
function colour(m,c){m.setHex(c,T.LinearSRGBColorSpace)}
export class FX{
 constructor(parent){
  this.g=new T.Group();parent.add(this.g);this.pool=[];this.sprites=[];this.si=0;this.ghosts={};this.i=0;this.n=0;this.lift=0;
  this.dust=new T.InstancedMesh(shapes.star,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),720);this.dust.frustumCulled=false;this.dust.renderOrder=8;this.g.add(this.dust);this.dust.count=0
 }
 clear(){
  this.i=0;this.si=0;this.n=0;for(let a of this.pool)a.visible=false;for(let a of this.sprites)a.visible=false;
  for(let a of Object.values(this.ghosts))a.g.visible=false;
 }
 flush(){let q=this.dust;q.count=this.n;q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true}
 mesh(k,c,x,y,z,a,b=a,f=a,opacity=1,rx=0,ry=0,rz=0){
  y+=this.lift*clamp(y/.9);
  const sprite=k==='glow';const pool=sprite?this.sprites:this.pool,slot=sprite?this.si++:this.i++;let m=pool[slot];
  if(!m){
   const opts={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
   m=pool[slot]=sprite?new T.Sprite(new T.SpriteMaterial({...opts,map:glow??=flare()})):new T.Mesh(shapes[k],new T.MeshBasicMaterial({...opts,side:T.DoubleSide}));
   m.frustumCulled=false;this.g.add(m)
  }
  if(!sprite)m.geometry=shapes[k];
  let mt=m.material;colour(mt.color,c);mt.opacity=clamp(opacity);mt.blending=c===0?T.NormalBlending:T.AdditiveBlending;mt.depthWrite=c===0;
  m.renderOrder=c===0?2:sprite?7:6;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(a,b,f);m.visible=opacity>.001;return m
 }
 light(x,y,z,r,c,a=1){this.mesh('glow',c,x,y,z,r,r,1,a)}
 link(A,B,r,c,a=1,k='line'){
  d.set(...B).sub(v.set(...A));const len=d.length();v.addScaledVector(d,.5);
  let m=this.mesh(k,c,v.x,v.y,v.z,r,len,r,a);if(len>.001)m.quaternion.setFromUnitVectors(Y,d.normalize());return m
 }
 ring(x,y,z,r,c,a=1,rx=-pi/2,ry=0,rz=0,k='hoop'){this.mesh(k,c,x,y,z,r,r,r,a,rx,ry,rz)}
 spark(x,y,z,r,c,angle=0,l=r){
  if(this.n>=720||r<.0002)return;
  o.position.set(x,y+this.lift*clamp(y/.9),z);o.rotation.set(.3,angle,angle);o.scale.set(r,l,r);o.updateMatrix();this.dust.setMatrixAt(this.n,o.matrix);colour(C,c);this.dust.setColorAt(this.n++,C)
 }
 burst(x,y,z,r,c,u,n=44){
  if(u<0||u>1)return;
  const a=1-u;this.light(x,y,z,(1+u)*r,c,a*a*.88);this.ring(x,y,z,.06+r*(1-a*a),c,a);
  for(let i=0;i<n;i++){
   const t=i*2.399,k=r*(.43+phase(i)*.74)*(1-a**3),w=phase(i+96)*2-1;
   this.spark(x+k*Math.sin(t),y+k*.7*w-.48*u*u,z+k*Math.cos(t),(.02+phase(i+47)*.045)*a,i%4?c:white,t,.25*a*a)
  }
 }
 galaxy(x,y,z,r,c,t,a=1,n=185){
  this.light(x,y,z,r*1.8,c,a);this.light(x,y,z,r*.48,white,a);
  for(let i=0;i<n;i++){let f=(i+.1)/n,k=r*(f+.05),b=f*6.1+i%3*tau/3+t*1.8+phase(i)*.54;
   this.spark(x+k*Math.cos(b),y+k*.37*Math.sin(b)+r*(phase(i+74)-.5)*.12,z+k*.74*Math.sin(b),r*(.004+.016*phase(i+3))*a,i%7?i%5?c:purple:white,b)
  }
 }
 singularity(x,y,z,r,c,t,a=1){
  this.mesh('ball',0,x,y,z,r,r,r,a);this.ring(x,y,z,r*1.04,c,a,0,0,0,'rim');
  this.ring(x,y,z,r*1.68,amber,a,1.31,.32,t,'rim');this.ring(x,y,z,r*1.93,white,a*.65,1.26,.33);
  this.light(x,y,z,5*r,c,.65*a);
  for(let i=0;i<42;i++){let u=(i/42+t*.6)%1,k=(1-u)*2*r+r,f=i*2.4+u*6;this.spark(x+k*Math.cos(f),y+k*.3*Math.sin(f+.85),z+k*.64*Math.sin(f),.032*a,i%3?c:white,f,.09*a)}
 }
 fissure(x,y,z,l,c,a,theta=0){
  let last;
  for(let i=0;i<11;i++){let t=(i/10-.5)*l,s=phase(i+15)*.095*l,p=[x+s*Math.cos(theta)+t*Math.sin(theta),y+t*Math.cos(theta)-s*Math.sin(theta),z];
   if(last){this.link(last,p,.018*l,c,.32*a);this.link(last,p,.004*l,white,a)}last=p
  }
 }
 weapon(k,x,y,z,r,ang,c,a=1){
  const pt=(v,w=0)=>[x+(v*Math.sin(ang)+w*Math.cos(ang))*r,y+(v*Math.cos(ang)-w*Math.sin(ang))*r,z];
  this.link(pt(-.6),pt(.55),.056*r,amber,a);
  if(k===0){this.link(pt(.43,-.4),pt(.43,.4),.067*r,amber,a);
   this.mesh('star',c,...pt(1.22),.21*r,1.06*r,.1*r,a,0,0,-ang);this.link(pt(.46),pt(2.19),.034*r,white,a)}
  if(k===1){this.mesh('bar',c,...pt(.79),1.12*r,.55*r,.57*r,.77*a,0,0,-ang);for(let side of [-1,1])this.mesh('bar',amber,...pt(.79,side*.55),.1*r,.62*r,.61*r,a,0,0,-ang)}
  if(k===2){this.link(pt(.25),pt(1.39),.215*r,c,.45*a);for(let s of [-1,1])this.link(pt(.17,.19*s),pt(1.45,.19*s),.07*r,amber,a);this.light(...pt(1.48),r,c,a)}
  this.light(...pt(.54),r*.8,c,.8*a)
 }
 ghost(id,i,x,y,z,scale,h,c,opacity,t){
  const k=id+i;let a=this.ghosts[k];if(!a){a=this.ghosts[k]=new Rig(id,1);this.g.add(a.g);a.mat.depthWrite=false;a.mat.blending=T.AdditiveBlending;a.mat.side=T.FrontSide}
  a.g.visible=opacity>.002;a.g.position.set(x,y,z);a.g.rotation.y=h;a.g.scale.setScalar(scale);a.reset(t,.65);
  if(a.hush){a.eyes.visible=false;a.heart.visible=false}
  a.u.alpha.value=opacity;colour(a.u.tint.value,c);return a
 }
 dispose(){this.g.removeFromParent();for(let q of [...this.pool,...this.sprites])q.material.dispose();for(let q of Object.values(this.ghosts))q.dispose();this.dust.dispose();this.dust.material.dispose()}
}
