// THE ECHO: what you see and hear. The rules are in echo.js.
// The body below is a stand-in. Put your own model at models/echo.glb and it is used instead.
// Name the parts in Blender: body, eye, mouth, hand_L, hand_R, ring_1, ring_2, ring_3.
import {THREE as T} from './engine.js';
import {HOME,PHASES,TUNE} from './echo.js';
import {sfx,music,volume} from './audio.js';
import * as SV from './save.js';import {giveStar,isGuest,NOTE} from './event.js';
export const MODEL='models/echo.glb';
const col=h=>new T.Color().setRGB((h>>16&255)/255,(h>>8&255)/255,(h&255)/255),ORANGE=0xffa63d,CREAM=0xfff0c4;
const glow=(h,o=1)=>new T.MeshBasicMaterial({color:col(h),transparent:o<1,opacity:o,side:T.DoubleSide,fog:false,depthWrite:o>=1});
const dark=(h=0x1b1424)=>new T.MeshLambertMaterial({color:col(h),emissive:col(0x0d0914),flatShading:true});

export function standIn(){
 const g=new T.Group(),add=(name,mesh,x=0,y=0,z=0)=>{const q=new T.Group();q.name=name;q.position.set(x,y,z);q.add(mesh);g.add(q);return q};
 // body: one tall hooded shape with a torn hem
 const P=[[2.35,.15],[1.95,.9],[1.55,2],[1.3,3.1],[1.42,3.9],[1.25,4.7],[.8,5.5],[.28,6.3],[0,6.9]].map(p=>new T.Vector2(...p));
 const lathe=new T.LatheGeometry(P,14),a=lathe.attributes.position;
 for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<.3)a.setY(i,(Math.round(Math.atan2(a.getX(i),a.getZ(i))*14/(2*Math.PI))&1)?-.35:.45);if(y>4.6)a.setZ(i,a.getZ(i)-(y-4.6)*.32)}
 lathe.computeVertexNormals();const body=add('body',new T.Mesh(lathe,dark()));body.children[0].material.side=T.DoubleSide;
 for(const s of[-1,1]){const h=new T.Mesh(new T.ConeGeometry(.3,1.9,5),dark(0x261b33));h.position.set(s*.72,5.5,-.3);h.rotation.z=-s*.38;body.add(h)}
 const eye=add('eye',new T.Mesh(new T.TorusGeometry(.62,.19,10,32),glow(ORANGE)),0,4.45,1.42);eye.add(new T.Mesh(new T.CircleGeometry(.24,20),glow(CREAM)));
 const m=new T.Mesh(new T.CircleGeometry(.62,24),glow(0xff7a2a));m.scale.y=.8;add('mouth',m,0,3.15,1.5);
 [[2.15,1.5],[1.95,2.35],[2.2,3.15]].forEach(([r,y],i)=>{const q=add('ring_'+(i+1),new T.Mesh(new T.TorusGeometry(r,.06,6,48),dark(0x8d6a3d)),0,y,0);q.children[0].rotation.x=Math.PI/2;q.children[0].material.emissive=col(0x4a3214);q.rotation.z=[.14,-.1,.08][i]});
 for(const s of[-1,1]){const h=add(s<0?'hand_L':'hand_R',new T.Mesh(new T.BoxGeometry(1,.62,1.05),dark(0x2a1f38)),s*3.1,2.6,1);for(let i=0;i<4;i++){const f=new T.Mesh(new T.ConeGeometry(.15,.95,5),dark(0x34274a));f.position.set((i-1.5)*.27,-.1,.88);f.rotation.x=Math.PI/2+.35;h.add(f)}
  const k=new T.Mesh(new T.TorusGeometry(.3,.07,8,20),glow(ORANGE));k.position.y=.34;k.rotation.x=Math.PI/2;h.add(k)}
 return g
}
export class EchoView{
 constructor(m){
  this.m=m;this.S=m.S;this.E=m.S.echo;this.V=m.V;this.t=0;this.g=new T.Group();this.g.position.set(HOME.x,0,HOME.z);m.app.stage.scene.add(this.g);
  this.lamp=new T.HemisphereLight(0xcdb6ff,0x4a3040,2.6);this.g.add(this.lamp);this.use(standIn());this.load();
  const flat=(geo,mat)=>{const q=new T.Mesh(geo,mat);q.rotation.x=-Math.PI/2;q.position.y=.14;q.renderOrder=3;q.visible=false;this.g.add(q);return q};
  this.rings=Array.from({length:7},()=>flat(new T.BufferGeometry(),glow(ORANGE,.95)));this.warn=flat(new T.CircleGeometry(1,48),glow(ORANGE,.25));
  this.arc=flat(new T.CircleGeometry(TUNE.sweep.reach,30,-TUNE.sweep.arc-Math.PI/2,TUNE.sweep.arc*2),glow(0xff5a3a,.3));this.arc.rotation.order='YXZ';
  // the eclipse: a dark purple shade over the arena, under the buttons
  this.shade=document.createElement('div');this.shade.id='echo-shade';document.querySelector('#gl').after(this.shade);
  document.body.classList.add('echo-fight');
  this.bar=document.createElement('div');this.bar.id='echo-bar';this.bar.setAttribute('role','status');this.bar.innerHTML='<b>THE ECHO</b><span></span><div><i></i><em style="left:33%"></em><em style="left:66%"></em></div>';document.body.append(this.bar)
 }
 use(g){this.body?.removeFromParent();this.body=g;this.g.add(g);this.part={};g.traverse(o=>{if(/^(body|eye|mouth|hand_[LR]|ring_[123])$/.test(o.name))this.part[o.name]=o});this.home={};for(const k in this.part)this.home[k]={p:this.part[k].position.clone(),s:this.part[k].scale.clone()}}
 async load(){
  try{
   if(!(await fetch(MODEL,{method:'HEAD'})).ok)return;
   const {GLTFLoader}=await import('../lib/GLTFLoader.js'),o=await new GLTFLoader().loadAsync(MODEL);if(this.gone)return;
   // the game draws colours directly, so turn the file's colours into the same kind
   o.scene.traverse(q=>{if(!q.isMesh)return;const a=q.material,e=a.emissive&&Math.max(a.emissive.r,a.emissive.g,a.emissive.b)>.2,c=(e?a.emissive:a.color).clone().convertLinearToSRGB();if(a.map)a.map.colorSpace='';
    q.material=e?new T.MeshBasicMaterial({color:c,fog:false,side:T.DoubleSide}):new T.MeshLambertMaterial({color:c,map:a.map||null,vertexColors:!!a.vertexColors,side:T.DoubleSide,emissive:col(0x0d0914)})});
   this.use(o.scene)
  }catch(e){console.warn('Your Echo model could not be loaded, using the stand-in.',e)}
 }
 quiet(on){const s=SV.P.set;if(this.isQuiet===on)return;this.isQuiet=on;volume(on?0:s.sfx,on?0:s.mus)}
 note(e){
  const [,k,a,b]=e,H=this.m.app.hud,st=this.m.app.stage,fx=this.V.fx;
  if(k==='echophase'){H.banner(PHASES[a].toUpperCase(),['','It heard you. Your own attack comes back.','No sound. Watch its mouth.'][a],'r',2.4,2);st.shake(.6);fx.burst(40,HOME.x,3,HOME.z,{c:['#ffa63d','#ffffff','#7a4bd0'],sp:13,up:6,s0:1,life:.9,k:1});if(a<2)sfx('shatter');if(a===2&&isGuest())this.letter=4}
  else if(k==='lastnote'){
   const p=this.S.P[a];this.quiet(false);sfx('bass');sfx('level');music('final');st.shake(1);
   for(const [r,c]of[[9,'#fff0c4'],[13,'#ffa63d'],[17,'#8f6bff']])fx.ring(p.x,p.z,.6,r,c,.8,1);fx.confetti(p.x,p.z,['#fff0c4','#ffa63d','#a98bff','#ffffff'],70,3);
   H.banner('THE LAST NOTE',(a===this.m.me?'You broke':'Ali broke')+' the silence. Hit it now!','b',2.6,2)}
  else if(k==='laststar'){
   giveStar();const d=this.star=document.createElement('div');d.id='star-fall';d.innerHTML='<i></i>';document.body.append(d);sfx('level');setTimeout(()=>d.remove(),5200)}
  else if(k==='echo'){
   if(a==='silence')H.banner('SILENCE','','w',1,1);
   if(a==='ring'||a==='hit'){st.shake(a==='hit'?.55:.2);if(a==='hit'){sfx('slam');fx.puff(HOME.x,HOME.z,16,'#d9c7ff',10)}}
   if(a==='slam'||a==='sweep')sfx('gather');if(a==='swung'){sfx('dash');st.shake(.35)}if(a==='listen')sfx('neutral');if(a==='threw')sfx('ult',{});
   if(a==='freeze'){this.quiet(false);sfx('shatter');st.shake(1);fx.burst(90,HOME.x,3.5,HOME.z,{c:['#fff0c4','#ffa63d','#ffffff','#7a4bd0'],sp:18,up:9,s0:1.2,life:1.4,k:1})}}
 }
 // where the opening is, drawn as a missing piece of the ring
 update(dt){
  const S=this.S,E=this.E,p=E.p,P=this.part,H=this.home;this.t+=dt;const t=this.t;
  this.V.H[p.id].g.visible=false;const mid=this.V.T.find((v,i)=>Math.hypot(S.T[i].x-HOME.x,S.T[i].z-HOME.z)<3);if(mid){mid.g.visible=false;if(mid.baseRing)mid.baseRing.visible=false}
  this.quiet(E.quiet&&S.phase!=='over');
  // the letter: The Echo stops for one player
  if(this.letter>0&&(this.letter-=dt)<=0&&p.st==='alive'&&S.phase!=='over'){
   p.stun=Math.max(p.stun,5);E.rings=[];this.gold=true;const d=document.createElement('div');d.id='letter';NOTE.forEach((t,i)=>{const q=document.createElement(['b','p','p','i'][i]);q.textContent=t;d.append(q)});document.body.append(d);setTimeout(()=>d.remove(),5600)}
  if(this.gold){const v=this.V.H[this.m.me],a=S.P[this.m.me];v.u.uRim.value.set(.75,.5,.08);if(a.st==='alive'&&Math.random()<dt*30){const q=Math.random()*6.28;this.V.fx.put(a.x+Math.sin(q)*1.4,.2+Math.random()*2.6,a.z+Math.cos(q)*1.4,0,1.5,0,Math.random()<.6?'#ffd35a':'#fff0c4',.5,.05,.8,5,{spin:4})}}
  const up=S.phase==='ready'?Math.max(0,1-(-S.t)/3.4):1,frozen=p.st!=='alive',B=this.body;
  B.scale.setScalar(E.size);B.rotation.order='YXZ';B.rotation.y=E.look;B.position.y=-7.5*(1-up*up*(3-2*up))+(frozen?0:Math.sin(t*3.1)*.18+.3);B.rotation.z=E.act==='listen'?.22:B.rotation.z*.85;this.lean=(this.lean??0)+((E.act==='answer'?-.5:-.3)-(this.lean??0))*Math.min(1,dt*9);B.rotation.x=this.lean;
  const set=(k,x,y,z,s=1)=>{const q=P[k];if(!q)return;q.position.copy(H[k].p);q.position.x+=x;q.position.y+=y;q.position.z+=z;q.scale.copy(H[k].s).multiplyScalar(s)};
  const raise=E.act==='slam'?E.hands*3.2:0,down=E.act==='float'&&E.rest>TUNE.slam.rest-.35?-1.8:0,sw=E.act==='sweep'?E.hands:E.act==='swung'?1-2*(1-E.t/E.len):0;
  set('hand_L',0,frozen?0:raise+down+Math.sin(t*2.4)*.18,down?.6:0);set('hand_R',sw*1.6,frozen?0:raise+down+Math.sin(t*2.4+1)*.18-(E.act==='swung'?1.9:0),E.act==='swung'?2.4:0);
  for(let i=1;i<4;i++)if(P['ring_'+i]&&!frozen)P['ring_'+i].rotation.y=t*[.9,-1.3,.7][i-1];
  if(P.eye)P.eye.scale.copy(H.eye.s).multiplyScalar(E.act==='listen'||frozen?(Math.sin(t*40)>0?1:.35):1+(S.P[p.id].hp<p._last?.12:0));p._last=p.hp;
  if(P.mouth){P.mouth.visible=E.mouth>.02;P.mouth.scale.copy(H.mouth.s).multiplyScalar(.2+E.mouth*1.1)}
  this.rings.forEach((q,i)=>{const o=E.rings[i];q.visible=!!o&&o.r<11.4;if(!q.visible)return;q.geometry.dispose();const len=Math.PI*2-o.gap*2;q.geometry=new T.RingGeometry(Math.max(.1,o.r-.3),o.r+.3,56,1,o.at+o.gap-Math.PI/2,len);q.material.opacity=(o.quiet?.55:.95)*Math.min(1,(11.6-o.r)*.6);q.material.color.copy(col(o.quiet?0xb9a4ff:ORANGE))});
  this.warn.visible=E.act==='slam';if(this.warn.visible)this.warn.scale.setScalar(1+3.2*(1-E.t/E.len));
  this.arc.visible=E.act==='sweep';this.arc.rotation.y=E.look;if(this.arc.visible)this.arc.material.opacity=.15+.3*E.hands;
  if(E.note>0){const a=S.P[E.noteBy];if(a?.st==='alive'&&Math.random()<dt*45){const q=Math.random()*6.28;this.V.fx.put(a.x+Math.sin(q)*1.3,.3+Math.random()*3,a.z+Math.cos(q)*1.3,0,1.8,0,['#fff0c4','#a98bff','#ffa63d'][Math.random()*3|0],.5,.05,.7,5,{spin:5})}}
  this.bar.querySelector('i').style.width=Math.max(0,p.hp/p.max*100)+'%';const n=PHASES[E.phase]+(E.world?.on?' · '+E.world.crowd+' fighting':'');if(this.name!==n)this.bar.querySelector('span').textContent=this.name=n;this.bar.hidden=S.phase==='over'
 }
 dispose(){this.gone=true;this.quiet(false);this.g.removeFromParent();this.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});this.bar.remove();this.shade.remove();document.body.classList.remove('echo-fight')}
}
