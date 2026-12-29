// Combat effects in world space. Caster, weapon and target can move independently.
import {THREE as T} from './engine.js';
import {clamp,pi,tau,ease,windowed as W} from './rig.js';
import {Steps} from './steps.js';
import {FX,blue,purple,pink,amber,white,phase} from './effects.js';
const {sin,cos,max,min}=Math;
const teal=0x6bffde;
export function localMagic(r,f,key,u,t,opt){
 const n=opt.variant||0,a=W(u,0,1,.17),j=ease((u-.22)/.36),power=key==='world',map=key==='reshape';
 const color=power?[pink,amber,purple,blue,teal,amber][n]:map?teal:key==='unleash'?amber:key==='return'?blue:pink;
 r.u.tint.value.setHex(color);r.u.charge.value=a*.67;r.eye(1-.45*a,1+a,.47*a);
 if(key==='return'||key==='erase'){
  const back=key==='return',s=back?-1:1,k=W(u,.15,.69,.18);
  r.u.erase.value=k*.68;
  r.root.position.z+=s*(j-.5)*a*(opt.show?2.6:1.1);
  for(let d of [-1,1]){
   const z=d*1.13*s,v=a*(d<0?1-j:j),x=d*.49;
   f.ring(x,1.54,z,1.86,color,v,0,0,s*t,'rim');
   f.fissure(x,1.65,z,3.8,color,v,.33*s)
  }
  for(let i=0;i<26;i++){
   const d=phase(i)*tau,z=((u+phase(8+i))%1-.5)*4.6*s;
   f.spark(sin(d)*1.34,1.54+1.34*cos(d),z,.04*a,i%2?color:white,d,.14*a)
  }
 }else if(key==='unleash'||key==='release'){
  const push=key==='release',q=ease((u-.26)/.47),z=push?0:.82+q*1.9;
  for(let i=0;i<3;i++){
   const rad=.46+q*(push?3.3:1.54)-i*.14;
   f.ring(0,1.58,z-i*.23,rad,i===1?white:color,a*(1-q*.5),push?pi/2:0,0,t+i*2.1,i?'cut':'rim')
  }
  f.light(0,1.68,z,3*a,color,a);f.burst(0,1.6,z,4,color,(u-.26)*1.61,78)
 }else if(map){
  // A miniature battlefield follows his hand. Every tool has a different silhouette.
  const fall=sin(pi*j),z=.92;
  for(let i=0;i<3;i++){
   const x=(i-1)*1.42,center=i===1;
   const y=.4+(n===3&&center?j*.88:0)+(center&&n===5?.7*fall:0);
   const X=x+(center&&n===5?j*.79:0);
   if(n!==7||!center||j<.42){
    f.mesh('bar',0x343064,X,y,z,.99*a,.18,.99*a,.72,0,.73,0);
    f.ring(X,y+.11,z,.58*a,color,a,-pi/2,0,t,'rim')
   }
   if(n===2||n===6)f.mesh('bar',i===1?amber:color,X,y+.1+j*.6,z,.26*a,max(.001,1.2*j),.26*a,a,0,.78,0)
  }
  if(n===7)f.burst(0,.5,z,2.27,amber,(u-.38)*2,65);
  if(n===4)f.link([-1.45,.61,z],[-1.45+2.9*j,.61,z],.19,color,a,'bar');
  if(n===1||n===0){const x=(j-.5)*2.8,y=.84+fall*1.3;f.mesh('star',amber,x,y,z,.24*a,.46*a,.24*a,a,0,t*4);f.light(x,y,z,1.35,color,a)}
  f.link([.62,1.84,.76],[0,.54,z],.013,color,.69*a)
 }else if(power){
  for(let i=0;i<6;i++){
   const b=i*tau/6,rad=n===2?2.8-2*j:1.66+.61*a,x=sin(b)*rad,z=cos(b)*rad;
   if(n===0){
    const v=(u*2+phase(i))%1;f.link([x,4-v*4,z],[x,5-v*4,z],.048,pink,a);f.burst(x,.12,z,.83,amber,(v-.73)*4,11)
   }else if(n===1){f.mesh('bar',color,x,.45*j,z,.18*a,.94*j,.18*a,a,0,t);f.spark(x,1.22*j,z,.15*a,white,b,.34*a)}
   else if(n===2){f.link([x,.32,z],[0,1.52,0],.014,teal,a);f.spark(x,.78,z,.22*a,color,b,.37*a)}
   else if(n===3){f.link([0,1.57,-.6],[x,1.57+cos(b)*2.26,-.6],.024,color,a);f.ring(0,1.57,-.6,2.3,color,a*.21,0,0,b)}
   else if(n===4){f.ring(x,1.2+sin(t*4+b)*.35,z,.6*a,color,a,0,b,t,'cut');f.spark(x,1.1,z,.23*a,white,b)}
   else{f.link([x,.12,z],[x,.18+2.8*j,z],.037,color,a);f.ring(0,.21+i*.44,0,rad,amber,.38*a)}
  }
  f.burst(0,.12,0,3.14,color,(u-.36)*1.85,34)
 }
}
// The trail is attached to two real points along Vesper's edge. Samples are kept
// in rig space, so a teleport never leaves a giant streak spanning the map.
export class Edge{
 constructor(rig){
  this.rig=rig;this.buffer=[];
  const geometry=this.geo=new T.BufferGeometry(),position=this.pos=new T.BufferAttribute(new Float32Array(16*2*3),3);
  const colors=new Float32Array(16*2*3),idx=[];
  for(let i=0;i<16;i++){
   const q=(1-i/16)**1.23;colors.set([q,.65*q,.32*q,.39*q,.1*q,.86*q],i*6);
   if(i){let a=2*i;idx.push(a-2,a-1,a,a-1,a+1,a)}
  }
  geometry.setIndex(idx);geometry.setAttribute('position',position);geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  const trail=this.trail=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  trail.frustumCulled=false;trail.renderOrder=5;rig.g.add(trail);trail.visible=false
 }
 sample(key,time,serial){
  const r=this.rig,b=r.b.vesper,l=this.buffer;
  if(!key||this.serial!==serial||time<this.prev||time-this.prev>.18)l.length=0;
  this.serial=serial;this.trail.visible=false;
  if(!key||!b)return;
  if(l.length&&time===this.prev){this.trail.visible=l.length>1;return}
  this.prev=time;
  b.updateWorldMatrix(true,false);const mat=new T.Matrix4().copy(r.g.matrixWorld).invert().multiply(b.matrixWorld);
  const A=new T.Vector3(2.54,2.58,0).applyMatrix4(mat),B=new T.Vector3(.64,3.52,0).applyMatrix4(mat);
  l.unshift({A,B,time});while(l.length>16||time-l.at(-1).time>.143)l.pop();
  if(l.length<2)return;
  const v=A.distanceTo(l.at(-1).A);
  this.trail.visible=v>.08;this.trail.material.opacity=clamp(v*.67)*.77;
  for(let i=0;i<l.length;i++){
   const k=Math.round(i*15/(l.length-1));
   for(let j=i?Math.round((i-1)*15/(l.length-1))+1:0;j<=k;j++){
    l[i].A.toArray(this.pos.array,6*j);l[i].B.toArray(this.pos.array,6*j+3)
   }
  }
  this.geo.setDrawRange(0,90);this.pos.needsUpdate=true
 }
 dispose(){this.trail.removeFromParent();this.geo.dispose();this.trail.material.dispose()}
}
export class FieldFX{
 constructor(view){this.f=new FX(view.g);this.view=view;this.steps=new Steps(view.g,view.st.r.software);this.k=0}
 // turn reported footfalls into ripples on the ground under them
 walk(g,dt,snd){
  for(const [i,v] of this.view.H.entries()){
   const p=g.P[i],c=v.x**2+v.z**2;if(!v.falls?.length)continue;
   for(const s of v.falls){
    const big=s.big,x=big?v.x:s.x,z=big?v.z:s.z;if(p.st!=='alive'||p.erased||c>1e6)continue;
    this.steps.add(x,v.y,z,big?6.4:2.55,big?1.7:1.3);
    if(i===this.view.me)snd?.('step',{side:this.k++,big})
   }
   v.falls.length=0
  }
  const q=g.domain?.inside??false;if(q!==this.room){this.steps.clear();this.room=q}
  this.steps.tick(dt,this.f)
 }
 draw(g,dt=0,snd){
  const f=this.f;f.clear();const time=g.t;this.walk(g,dt,snd);if(!g.domain?.inside)this.view.carry?.draw(f,g,this.view.t);
  for(const e of g.traces||[]){
   let {x,z,tx,tz,key,t,life}=e,u=clamp(t/life),a=1-u,v=ease(u),y=1.1;
   if(key==='hook'||key==='steal'||key==='rift'||key==='time'||key==='veil'){
    const col=key==='hook'?purple:key==='rift'?pink:key==='steal'?amber:blue;
    const A=[x,y,z],B=[tx,y,tz];
    f.link(A,B,.036+sin(pi*u)*.054,col,a*.8);f.link(A,B,.021,white,a);
    if(key==='rift'||key==='time'){
     for(const [a0,,b0] of [A,B]){
      f.ring(a0,.14,b0,.45+v*2.1,col,a,-pi/2,0,u*4,'rim');f.light(a0,1.5,b0,3,col,a)
     }
    }
    const l=Math.min(44,10+Math.hypot(tx-x,tz-z));
    for(let i=0;i<l;i++){
     const s=(i/l+v)%1,j=i*2.4+v*7,r=sin(s*pi)*.54;
     f.spark(x+(tx-x)*s+sin(j)*r,y+cos(j)*r,z+(tz-z)*s,.073*a,i%5?col:white,j,.21*a)
    }
    f.light(x+(tx-x)*v,y,z+(tz-z)*v,1.72,col,a)
   }else if(key==='void'){
    const b=W(u,0,1,.1);
    f.singularity(x,1.45,z,.7*b,purple,t,b);f.ring(x,.13,z,1.47*b,pink,b,-pi/2,0,t*2,'cut')
   }else if(key==='gravity'){
    f.link([x,1,z],[x,14,z],.14,pink,a);
    f.link([x,1,z],[x,14,z],.044,white,a);f.burst(x,.2,z,4,pink,u)
   }else if(key==='verdict'){
    const k=e.dir,hot=e.heavy,w=1-ease(u),d=(hot?4.3:2.26)*ease(u/.19),cy=1.28+(e.y||0);
    for(let i=0;i<(hot?4:1);i++){
     const j=k*(i%2?-1:1),off=i*.16;
     const A=[x-j*d,cy+d*.61,z-d*.48+off],B=[x+j*d,cy-d*.61,z+d*.48+off];
     f.link(A,B,.14*w,i%2?purple:amber,.61*w);f.link(A,B,.046*w,white,w)
    }
    f.burst(x,cy,z,hot?4:2.26,amber,u,hot?64:26);
   }else if(key==='litany'){
    // the last word: a column, a wall of air, a ring of broken letters
    const col=[pink,blue,purple,white,amber,amber,0xff8a4a][e.n],q=1-(1-u)**4;
    f.link([x,0,z],[x,26*q,z],.5*a*a,col,a);f.link([x,0,z],[x,26*q,z],.16*a,white,a);f.burst(x,1.4,z,9,col,u,90);
    for(let j=0;j<4;j++)f.ring(x,.16+j*.05,z,(3+j*4.2)*q,j%2?white:col,a*.8,-pi/2,0,u*3*(j%2?-1:1),j%2?'cut':'rim');
    for(let i=0;i<30;i++){const b=i*2.4,r=1+q*(5+6*phase(i));f.mesh('shard',i%3?col:white,x+sin(b)*r,.5+q*3*phase(i+5)-3*u*u,z+cos(b)*r,.1*a,.5*a,.1*a,a,b,u*6+i,i)}
   }else if(key==='fracture'){
    // Reality Fracture: the cut stays open for a beat, then the seam bursts
    const dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,n=Math.ceil(L/1.4),wide=u<.38?.35+u:.73+1.6*ease((u-.38)/.2),o=u<.38?1:1-ease((u-.42)/.58);let last;
    for(let i=0;i<=n;i++){
     const s=i/n,w=(phase(i+3)-.5)*1.5,P=[x+dx*s+nx*w,.14,z+dz*s+nz*w];
     if(last){f.link(last,P,.3*wide*o,purple,.8*o);f.link(last,P,.1*wide*o,white,o)}last=P;
     const h=(.7+2.8*phase(i+9))*min(1,u*7)*(u<.38?1:1+ease((u-.38)/.15));
     f.link([P[0],0,P[2]],[P[0]+nx*w*.7,h,P[2]+nz*w*.7],.05*wide,i%2?pink:white,o*.9);
     f.mesh('shard',i%3?purple:pink,P[0]+nx*w*2*u,h*.8+u*2,P[2]+nz*w*2*u,.16*o,.62*o,.16*o,o,u*5+i,i,u*4)
    }
    if(u>.38)for(let i=0;i<=n;i+=3){const s=i/n;f.burst(x+dx*s,.6,z+dz*s,3.4,i%2?pink:purple,(u-.38)*1.7,14)}
   }else if(key==='quake'){
    // a whole island lands
    const q=1-(1-u)**3,r=e.r||8;
    for(let j=0;j<3;j++)f.ring(x,.16+j*.05,z,(r+5*j)*q,j%2?white:j?purple:amber,a*.95,-pi/2,0,u*2*(j%2?-1:1),j%2?'cut':'hoop');
    f.burst(x,.4,z,r*1.2,amber,u,70);
    for(let i=0;i<34;i++){const b=i*2.4,d=r*(.8+.5*phase(i))*(.6+.6*q),h=(3+5*phase(i+3))*sin(pi*min(1,u*1.25));f.mesh('shard',i%3?purple:amber,x+sin(b)*d,h,z+cos(b)*d,.17*a,.6*a,.17*a,a,b,u*7+i,i)}
   }else if(key==='cleave'){
    for(let i of [-1,1])f.link([x-i*a*1.9,2.7,z-1],[x+i*a*1.9,.14,z+1],.075,i>0?amber:white,a);
    f.burst(x,.74,z,2.46,amber,u)
   }else{
    const color=key==='stop'||key==='rewind'?blue:key==='shape'||key==='sanctuary'?teal:key==='blast'?pink:amber;
    const size=key==='blast'||key==='stop'?18:key==='shape'?5:7;
    f.burst(x,.19,z,size*.64,color,u,51);
    for(let j=0;j<2;j++)f.ring(x,.15+j*.13,z,.3+size*(1-a*a)*(1-.13*j),color,.82*a,-pi/2,0,u*5+j*pi,'rim')
   }
  }
  for(const p of g.P){
   const d=g.domain;
   if(d?.inside&&d.foes.includes(p)&&p.st==='alive'&&!p.erased){
    const t=d.age,r=1.27+.11*sin(4*t+p.id),c=amber;
    f.ring(p.x,.11,p.z,r,c,.72,-pi/2,0,t,'hoop');
    const lead=d.phase==='active'?1-clamp((d.next-t)/.48):d.phase==='closing'?1:0;
    if(lead>0)f.ring(p.x,.14,p.z,r+1.1*(1-lead),white,.71*lead,-pi/2,0,t*2,'cut');
    for(let i=0;i<d.marks;i++){
     const a=t*1.1+i*tau/8;f.spark(p.x+sin(a)*r,.27,p.z+cos(a)*r,.078,c,a,.24)
    }
   }
   if(p.cutCount&&g.stop)for(let i=0;i<min(5,p.cutCount);i++)f.link([p.x-1,1.8+i*.14,p.z+.64-i*.28],[p.x+1,.7+i*.23,p.z-.64+i*.28],.037,i%2?blue:white,.88);
   const q=p.cos;if(!q?.h||p.st!=='alive')continue;
   if(q.anchor){
    const {x,z,foe}=q.anchor;
    for(let i=0;i<2;i++)f.ring(x,.16,z,1.7-.22*i,i?purple:amber,.93,-pi/2,0,time*2+i*pi,'cut');
    if(foe?.st==='alive')f.ring(foe.x,foe.y+.14,foe.z,1.34,pink,.96,-pi/2,0,-time*3,'rim')
   }
   if(q.stolen){
    const x=p.x+Math.sin(time*3)*2.5,z=p.z+Math.cos(time*3)*2.5;
    f.light(x,2.43,z,1.7,amber);f.mesh('star',white,x,2.43,z,.18,.44,.18,.93,0,time*4)
   }
   if(q.well){
    const x=p.x,z=p.z;
    for(let i=0;i<85;i++){
     const s=(time*.75+phase(i))%1,a=i*2.4+s*2.5,r=13*(1-s);
     f.spark(x+sin(a)*r,.3+2.4*s,z+cos(a)*r,s*.1,i%3?purple:amber,a,.2)
    }
    for(let i=0;i<3;i++)f.ring(x,.2,z,2+8*(1-(time*.79+i/3)%1),purple,.43,-pi/2,0,time*2+i,'cut')
   }
   if(q.beam>0){
    const x=p.x,z=p.z,h=q.angle,s=sin(h),c=cos(h);
    f.link([x,1.1,z],[x+37*s,1.1,z+37*c],.068,purple,.63);
    for(let i=0;i<18;i++){
     const d=(time*32+i*2)%37,a=i*3.1+time*9;
     f.spark(x+s*d+c*.51*cos(a),1.1+.48*sin(a),z+c*d-s*.51*cos(a),.116,i%3?amber:white,a,.17)
    }
   }
  }
  f.flush()
 }
 dispose(){this.f.dispose();this.steps.dispose()}
}
