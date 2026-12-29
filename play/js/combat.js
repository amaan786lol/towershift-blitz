// Local arena rules. No network IDs or currency grants for the two preview roles.
import {prices,edicts,modes,rules,weapons,meta} from './catalog.js';
import {CHANTS,chantOf,lineAt} from './chant.js';
import {attachDomain,snapshotField} from './domain.js';
import {begin,aimed,drag,onPiece,renew,KINDS} from './grip.js';
import {ground} from './maps.js';
const dist=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z),alive=p=>p.st==='alive',tau=Math.PI*2;
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const az=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const inside=(g,x,z)=>ground(g.m,g.st,x,z,.42).d<-.18;
const foes=(g,p,r=1e4)=>g.P.filter(e=>e.team!==p.team&&alive(e)&&!e.erased&&dist(p,e)<r).sort((u,v)=>dist(u,p)-dist(v,p));
const allies=(g,p,r)=>g.P.filter(e=>e.team===p.team&&alive(e)&&dist(p,e)<=r);
export const isStar=k=>k==='zenith'||k==='hush';
export function setupHero(p){
 p.cos={h:p.hero==='hush',mode:2,cd:[0,0,0,0],dash:3,auth:0,stacks:0,weapon:2,queue:[],combo:0,comboEnd:0,lastHit:-10,shots:0,hold:0,events:[],used:false,serial:0};
 clip(p,'spawn',3.4)
}
export function clip(p,key,len,extra={}){
 const s=p.cos,e={key,t:0,len:len||meta(p.hero,key)?.[2]||1,serial:++s.serial,mode:s.mode,...extra};
 if(s.h){
  s.events=[];
  if(['world','override','edict','ultimate','end','reshape'].includes(key)){
   s.lock=Math.max(s.lock||0,Math.min(.48,e.len*.42));
   s.channel=false
  }
 }
 s.events=s.events.filter(q=>q.key!==key&&(key!=='combo'||q.key!=='stream'));
 s.events.push(e);if(s.events.length>7)s.events.shift()
}
function tell(p,str,d=1.4){p.cos.msg=str;p.cos.msgTime=d}
function push(e,p,n){const t=az(p,e);e.kx+=n*Math.sin(t);e.kz+=n*Math.cos(t)}
function field(g,p,r,d,k=0,stun=0){
 for(let e of foes(g,p,r)){g.hurt(e,d,p,0,0,'pulse');push(e,p,k);e.stun=Math.max(e.stun,stun)}
 if(p.cos&&!(p.cos.lastBass>g.t)){p.cos.lastBass=g.t+.16;g.ev('bass',p.id)}
}
function shield(p,n,d){p.sh=Math.max(n,p.sh);p.shT=Math.max(p.shT,d)}
function shoot(g,p,h,damage,reach=15,k='wave',r=.5){g.shoot(p,k,h,30,r,damage,reach/30,{pen:true,grow:k==='wave'?1.4:0,kb:1})}
// Time the actual hits to the poses. Attack trails and anyone affected by a power
// live on the arena, so the next body animation cannot make them disappear.
function trace(g,key,a,b=a,life=.64,more={}){
 const list=g.traces??=[];
 list.push({key,x:a.x,z:a.z,tx:b.x,tz:b.z,t:0,life,...more});
 if(list.length>58)list.shift()
}
function after(p,seconds,run){(p.cos.beats??=[]).push({seconds,run})}
function moveTo(p,o){
 Object.assign(p,{x:o.x,z:o.z,y:0,vx:0,vz:0,kx:0,kz:0,jp:0,dt:0,tub:0,fly:0,slamT:0});
}
function landing(g,x,z){
 for(let i=0;i<55;i++){
  const a=i*2.4,r=.43*Math.sqrt(i),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
  if(inside(g,X,Z)&&!g.m.block.some(b=>Math.hypot(X-b.x,Z-b.z)<b.r+.66))return {x:X,z:Z}
 }
}
function face(p,h,forTime=.34){p.aimT=forTime;p.aimH=h}
function cast(p,key,len,hit,exe,extra={}){
 const q=p.cos;
 clip(p,key,len,extra);q.lock=hit+.07;p.cd=Math.max(p.cd,hit+.06);
 after(p,hit,exe)
}
function hushTick(g,p,dt){
 const q=p.cos;
 gripTick(g,p,dt);
 q.lock=Math.max(0,(q.lock||0)-dt);
 if(q.beats?.length){
  const pending=q.beats;q.beats=[];
  for(const beat of pending)if((beat.seconds-=dt)<=0)beat.run();else q.beats.push(beat)
 }
 if(q.anchor&&(q.anchor.left-=dt)<=0)q.anchor=null;
 if(q.stolen&&(q.stolen.left-=dt)<=0)q.stolen=null;
 if(q.beam>0)q.beam-=dt;
 if(!p.in.fire)q.channel=false;
 if(q.free>0&&q.lock>0)p.cd=Math.max(p.cd,q.lock);
}
function scythe(g,p,h,k,hold){
 const q=p.cos;
 // Tap chains have three different contacts. The fourth is an automatic echo.
 if(hold){
  p.cd=.145;
  if(!q.channel){q.channel=true;clip(p,'stream',.68)}
  q.beam=.19;q.angle=h;
  shoot(g,p,h,330,39,'wave',.62);
  if(q.clone>0)shoot(g,p,h+.095,142,33,'bolt');
  return
 }
 const len=(p.peer==='rival'?[.5,.5,.72]:[.38,.38,.56])[k];p.cd=len-.04;q.channel=false;
 clip(p,'combo',len,{hit:k});
 after(p,len*.47,()=>{
  const reach=[13,15,17][k],sx=Math.sin(h),sz=Math.cos(h);
  {const w=k===2?1.6:1.25;shoot(g,p,h,[860,700,1450][k],reach+7,'wave',w);for(const a of [-.22,.22])shoot(g,p,h+a,[430,350,725][k],reach+3,'wave',w*.8)}
  if(q.clone>0)shoot(g,p,h-.12,310,reach,'bolt');
  // the blade itself: everyone close is cut on the spot. While time is stopped it reaches the whole arena
  if(p.peer!=='rival'){
   const mine=g.stop?.owner===p.id;
   for(const e of foes(g,p,mine?1e3:k===2?9.5:8)){g.hurt(e,[430,390,700][k],p,0,0,'pulse');if(mine&&k===2)trace(g,'cleave',e)}
  }
  for(const e of foes(g,p,k===1?11:5.3)){
   if(Math.cos(az(p,e)-h)<(k===1?.69:.03))continue;
   if(k===1){push(e,p,-17);trace(g,'hook',p,e,.36)}
   if(k===2){e.stun=Math.max(e.stun,.34);trace(g,'cleave',e,e,.5)}
   if(g.stop){e.x+=sx*.27;e.z+=sz*.27}
  }
  if(k===2)after(p,.42,()=>{
   if(!q.lock&&!q.channel)clip(p,'combo',.46,{hit:3});
   trace(g,'echo',p,p,.57);field(g,p,6.8,465,9,.13);shoot(g,p,h,301,18,'wave',1.16)
  })
 })
}
function recast(g,p,i){const q=p.cos;
 if(i===0&&q.anchor){
  const a=q.anchor;q.anchor=null;
  face(p,az(p,a));cast(p,'return',.59,.19,()=>{
   const spot=landing(g,a.x,a.z);
   if(spot){trace(g,'rift',p,spot);moveTo(p,spot);p.inv=.34}
   const e=a.foe;
   if(e&&alive(e)&&!e.erased&&e.hero!=='zenith'&&!g.stop){
    trace(g,'void',e,e,2.05);e.erased=2;e.byVoid=p.id;e.inv=2.02;e.y=6;e.stun=2;tell(p,'Erased · 2s')
   }else if(e&&alive(e))g.hurt(e,640,p);
   field(g,p,5,272,7)
  });return true
 }
 if(i===2&&q.stolen){
  const {hero}=q.stolen;q.stolen=null;
  const power=g.skills[hero]?.ult||'Eclipse';tell(p,power);
  cast(p,'unleash',.86,.32,()=>{
   if(isStar(hero)){q.eclipse=10;field(g,p,23,1120,7)}
   else{
    const old=p.hero,ult=p.ult;
    try{p.hero=hero;p.amp=6;g.ultimate(p)}
    finally{p.hero=old;p.ult=ult}
   }
   trace(g,'echo',p,p,.55)
  });return true
 }
 if(i===3&&q.well){releaseWell(g,p);return true}
 return false
}
function releaseWell(g,p){
 const q=p.cos;if(!q.well)return;
 const n=q.well.shots,emp=q.well.emp;q.well=null;
 cast(p,'release',.76,.21,()=>{
  field(g,p,1000,600+Math.min(1100,n*55)+(emp?650:0),emp?30:22,emp?.9:.28);
  trace(g,'blast',p,p,.91);for(const e of foes(g,p))trace(g,'cleave',e);
  for(let i=0;i<Math.min(18,n);i++)shoot(g,p,tau*i/Math.min(18,n),210,21,'bolt')
 },{emp})
}
// ---- the grip: he takes hold of a piece of the arena and moves it, with everyone on it ----
const GRIP={time:7,cd:5};
function grab(g,p){
 const q=p.cos;
 if(q.grip)return drop(g,p);
 if(q.gripCD>0){tell(p,'Grip · '+q.gripCD.toFixed(1)+'s',.7);return}
 if(g.stop&&g.stop.owner!==p.id||g.domain||g.paradox)return;
 const h=g.in_aim(p),hit=aimed(g,p,h),G=hit&&begin(g,...hit);
 if(!G){tell(p,'Nothing here to move');return}
 const d=Math.max(7,Math.min(30,dist(p,{x:G.x0,z:G.z0})));
 q.grip=G;Object.assign(G,{left:GRIP.time,reach:d,hit:{},age:0});G.h=az(p,{x:G.x0,z:G.z0});
 clip(p,'seize',.55);q.lock=.2;g.ev('grab',p.id,KINDS.indexOf(G.t));tell(p,'Walk or aim to move it · tap to slam',2.4)
}
export function drop(g,p,quiet=false){
 const q=p.cos,G=q.grip;if(!G)return;q.grip=null;q.gripCD=q.free>0?1:GRIP.cd;
 (g.moves??=[]).push([KINDS.indexOf(G.t),G.i,Math.round(G.dx*10),Math.round(G.dz*10)]);place10(g,G);renew(g);g.memory=[];g.nextSnap=0;
 const x=G.x0+G.dx,z=G.z0+G.dz;g.ev('drop',p.id,x,z,G.r);if(quiet)return;
 clip(p,'slam',.7);
 for(const e of foes(g,p)){
  const on=onPiece(G,e.x,e.z),d=Math.hypot(e.x-x,e.z-z);
  if(on){g.hurt(e,420,p,0,0,'slam');e.stun=Math.max(e.stun,.8)}
  else if(d<G.r+4){const a=Math.atan2(e.x-x,e.z-z);g.hurt(e,760,p,Math.sin(a)*17,Math.cos(a)*17,'slam');e.stun=Math.max(e.stun,.45)}
 }
 trace(g,'quake',{x,z},{x:p.x,z:p.z},.95,{r:G.r+4})
}
// settle on the same rounded numbers the guests will use
function place10(g,G){const dx=Math.round(G.dx*10)/10,dz=Math.round(G.dz*10)/10;drag(g,G,G.x0+dx,G.z0+dz,1,1e4)}
function gripTick(g,p,dt){
 const q=p.cos,G=q.grip;q.gripCD=Math.max(0,(q.gripCD||0)-dt);if(!G)return;
 G.age+=dt;if((G.left-=dt)<=0||p.stun>0||p.lift>0||p.erased>0)return drop(g,p);
 // it hangs in front of him: aim to swing it, walk to carry it
 const I=p.in,aim=I.fire&&(I.ax||I.az)?Math.atan2(I.ax,I.az):Math.hypot(I.mx,I.mz)>.25?Math.atan2(I.mx,I.mz):G.h;
 let turn=Math.atan2(Math.sin(aim-G.h),Math.cos(aim-G.h));G.h+=turn*(1-Math.exp(-3.4*dt));
 const near=6+Math.min(9,G.r*.95);G.reach+=(near-G.reach)*(1-Math.exp(-1.5*dt));
 const [dx,dz]=drag(g,G,p.x+Math.sin(G.h)*G.reach,p.z+Math.cos(G.h)*G.reach,dt);
 G.v=Math.hypot(dx,dz)/dt;p.aimT=.2;p.aimH=G.h;
 // anything it ploughs through gets hit
 if(G.v>4)for(const e of foes(g,p)){
  if(onPiece(G,e.x,e.z)||G.hit[e.id]>g.t)continue;const x=G.x0+G.dx,z=G.z0+G.dz,d=Math.hypot(e.x-x,e.z-z);
  if(d<Math.min(G.r,5)+1.2){G.hit[e.id]=g.t+.7;const a=Math.atan2(e.x-x,e.z-z);g.hurt(e,360,p,Math.sin(a)*13,Math.cos(a)*13,'slam')}
 }
}
// ---- chants ----
// Holding a skill speaks its chant. Letting go early casts the plain version; a stun breaks it.
const chantable=(g,p,k)=>{
 const q=p.cos;
 if(!g.live()||!alive(p)||q.chant||g.domain||g.stop||g.paradox)return false;
 if(k==='erase')return !q.anchor&&!(q.cd[0]>0);
 if(k==='rewind')return !(q.cd[1]>0)&&g.memory.length>0;
 if(k==='collapse')return !q.well&&!(q.cd[3]>0);
 if(k==='ultimate')return p.ult>=100&&!g.clashReady;
 if(k==='domain')return !(p.domainCD>0)&&foes(g,p).length>0;
 return true
};
export {chantable};
function chant(g,p,key,run){
 const q=p.cos,n=chantOf(key),c=CHANTS[n];
 if(!chantable(g,p,key)){if(!c.auto)run(false);return}
 q.lock=0;q.channel=false;q.beam=0;q.tapUntil=0;q.chant={n,key,t:0,i:-1,run};
 clip(p,'chant',c.len+.2,{variant:n})
}
function endChant(p){const q=p.cos;q.chant=null;q.events=q.events.filter(e=>e.key!=='chant')}
function chantTick(g,p,dt){
 const q=p.cos,s=q.chant;if(!s)return false;
 const c=CHANTS[s.n];
 if(p.stun>0||p.lift>0||p.erased>0||p.jp||g.domain||g.stop||g.paradox){endChant(p);tell(p,'Chant broken');g.ev('chantbreak',p.id);return false}
 s.t+=dt;p.cd=Math.max(p.cd,.12);q.tapUntil=0;
 const i=lineAt(c,s.t);if(i!==s.i){s.i=i;g.ev('chant',p.id,s.n,i)}
 for(const e of foes(g,p,6))e.slow=Math.max(e.slow,.3);
 if(s.t>=c.len){endChant(p);q.chanted={n:s.n,t:g.t};g.ev('chantdone',p.id,s.n);trace(g,'litany',p,p,.95,{n:s.n});s.run(true)}
 else if(!c.auto&&!q.holding){endChant(p);s.run(false)}
 return true
}
const held=[
 (g,p)=>chant(g,p,'erase',e=>hushSkill(g,p,0,e)),(g,p)=>chant(g,p,'rewind',e=>hushSkill(g,p,1,e)),
 (g,p)=>hushSkill(g,p,2),(g,p)=>chant(g,p,'collapse',e=>hushSkill(g,p,3,e)),
 (g,p)=>chant(g,p,'ultimate',e=>finish(g,p,e)),
 (g,p)=>chant(g,p,'domain',e=>{p.cos.sovereign=e;g.invoke(p)})
];
function hushSkill(g,p,i,emp=false){
 const q=p.cos;if(q.lock>0){q.buffer={i,until:g.t+.45};return}
 if(recast(g,p,i))return;
 if(q.cd[i]>0&&!(q.free>0)){tell(p,q.cd[i].toFixed(1)+'s to recharge',.64);return}
 const enemy=foes(g,p)[0],h=g.in_aim(p);
 if(i===0){
  const useTarget=enemy&&dist(p,enemy)<(emp?27:18)&&Math.cos(az(p,enemy)-h)>.55;
  let spot,heading=useTarget?az(p,enemy):h;
  const from={x:p.x,z:p.z};
  for(let n=useTarget?dist(p,enemy)+2.4:emp?24:14;n>=2&&!spot;n-=.6)
   spot=landing(g,p.x+n*Math.sin(heading),p.z+n*Math.cos(heading));
  if(!spot||dist(spot,p)<1){tell(p,'Aim at a landing spot');return}
  face(p,heading);cast(p,'erase',.74,.235,()=>{
   trace(g,'rift',from,spot,.67);
   if(emp)trace(g,'fracture',from,spot,1.5);
   q.anchor={...from,left:emp?7:4,foe:useTarget?enemy:null};moveTo(p,spot);p.inv=.43;
   for(let e of foes(g,p,26)){
    const dx=e.x-from.x,dz=e.z-from.z,v=dx*Math.sin(heading)+dz*Math.cos(heading);
    if(v>-1&&v<dist(from,spot)+2&&Math.abs(dx*Math.cos(heading)-dz*Math.sin(heading))<(emp?5:3)){
     g.hurt(e,emp?980:516,p);if(emp)after(p,.58,()=>{if(alive(e)&&!e.erased){e.stun=Math.max(e.stun,.9);g.hurt(e,640,p);trace(g,'cleave',e)}});e.slow=2;trace(g,'cleave',e)
    }
   }
   tell(p,useTarget?'Return to erase your mark':'Return to your anchor',1.15)
  },{emp})
 }else if(i===1){
  if(!g.memory.length){tell(p,'History is empty');return}
  cast(p,'rewind',1.06,.43,()=>{
   const snap=g.memory[0];if(!snap)return;
   for(const e of g.P)if(e!==p&&alive(e)&&snap.P[e.id].alive&&!e.erased)trace(g,'time',e,snap.P[e.id],.9);
   rewind(g,p);shield(p,emp?1900:810,emp?5:3);trace(g,'rewind',p,p,.92);
   // the moment remains: rivals stay locked in the past
   if(emp){g.mend(p,1200,p);for(const e of foes(g,p)){e.stun=Math.max(e.stun,2.4);trace(g,'stop',e,e,1.6)}}
  },{emp})
 }else if(i===2){
  if(!enemy){tell(p,'No target alive');return}
  const hero=enemy.hero,name=isStar(hero)?'Eclipse':g.skills[hero].ult;
  face(p,az(p,enemy));trace(g,'steal',enemy,p,.68);
  cast(p,'borrow',.82,.41,()=>{
   enemy.ult=Math.max(0,enemy.ult-35);q.stolen={hero,name,left:12};shield(p,440,3);
   tell(p,'Stolen · '+name+' · Tap Cast',2)
  })
 }else{
  cast(p,'collapse',.93,.29,()=>{q.well={x:p.x,z:p.z,shots:emp?10:0,life:emp?5.2:3.8,mode:0,emp};
   for(let e of foes(g,p))trace(g,'hook',p,e,.64);
   tell(p,'Release to repel the entire arena')
  },{emp})
 }
 q.cd[i]=q.free>0?0:[6,12,14,18][i];p.ab=q.cd[0];g.ev('shield',p.id,-1)
}

function track(g,p){
 const q=p.cos;q.hold=p.in.fire?q.hold+1/60:0;
 if(q.burst&&g.t>=q.burst){q.burst=0;
  for(let e of foes(g,p))if(e.mark===p.id){g.hurt(e,530,p);e.mark=null;g.ev('splat',e.x,e.z)}}
}
function strike(g,p){
 const q=p.cos,h=g.aim(p),hold=q.hold>.35,k=g.t>q.comboEnd?0:q.combo;
 if(q.h)q.tapUntil=0;
 p.aimT=.3;p.aimH=h;if(!(q.second>0))p.inv=0;p.alt^=1;p.shots++;g.ev('atk',p.id,p.alt);q.comboEnd=g.t+.96;
 if(!hold)q.combo=(k+1)%(q.h?3:5);
 const speed=(1+q.stacks*.02)*(q.star>0?3:1);
 p.cd=(hold?.14:q.h?.36:.26)/speed;
 if(q.h)return scythe(g,p,h,k,hold);
 if(hold){if(!q.events.some(e=>e.key==='stream'&&e.t<e.len*.77))clip(p,'stream',.75)}
 else clip(p,'combo',Math.max(.13,p.cd),{hit:k});
 const pow=hold?168:[294,317,372,422,605][k];
 shoot(g,p,h,pow,13,'bolt',hold?.48:.75);
 if(!hold){
  if(k===2)for(let e of foes(g,p,4)){e.stun=.53;e.lift=.51}
  if(k===3){const e=foes(g,p,10)[0];if(e){let x=e.x-1.3*Math.sin(h),z=e.z-1.3*Math.cos(h);if(inside(g,x,z)){p.x=x;p.z=z}}}
  if(k===4||q.stacks>=50)field(g,p,k===4?6:3.8,k===4?630:135,4);
 }
 if(q.forge>0||q.star>0){
  if(q.star>0||q.weapon===0)for(let e of foes(g,p,6))if(Math.cos(az(p,e)-h)>-.2)g.hurt(e,198,p);
  if(q.star>0||q.weapon===1)field(g,p,4.3,143,3,.09);
  if(q.star>0||q.weapon===2)shoot(g,p,h,184,23,'wave',.69)
 }
}
function incAuth(p,n){
 const q=p.cos,prev=q.auth;q.auth=clamp(q.auth+n,0,100);
 if(prev<100&&q.auth===100){if(!q.lock&&!q.channel)clip(p,'true',1.45);tell(p,'TRUE NOTHINGNESS')}
}
function pulse(g,p){
 const q=p.cos,n=q.well?.shots||0;
 if(q.h)field(g,p,18,705+n*46,16,.3);
 else for(let i=0;i<Math.max(n,5);i++)shoot(g,p,g.aim(p)+(i-(Math.max(n,5)-1)*.5)*.13,224+n*17,18,'bolt');
 q.well=null;if(p.cos&&!(p.cos.lastBass>g.t)){p.cos.lastBass=g.t+.16;g.ev('bass',p.id)}
}
function rewind(g,p){
 const frame=g.memory[0];if(!frame)return;
 for(let e of g.P){let snap=frame.P[e.id];if(p===e||!alive(e)||e.erased||!snap.alive)continue;
  Object.assign(e,{x:snap.x,z:snap.z,y:0,kx:0,kz:0,vx:0,vz:0,jp:0,dt:0,tub:0,h:snap.h,ab:snap.ab,ult:snap.ult});
  e.hp=Math.min(e.hp,snap.hp);e.inv=0
 }
 g.S=frame.S.map(s=>({...s,hit:s.hit?.slice()||null}));g.W=frame.W.map(w=>({...w}));
 g.T.forEach((t,i)=>Object.assign(t,frame.T[i]));g.gem=frame.gem.slice();
 if(p.cos&&!(p.cos.lastBass>g.t)){p.cos.lastBass=g.t+.16;g.ev('bass',p.id)}
}
function seal(g,p,i){
 const q=p.cos,e=foes(g,p)[0];if(q.auth<prices[i]){tell(p,'Need '+prices[i]+' Authority');return}
 if(i===0&&!g.S.some(s=>s.team!==p.team)){tell(p,'Wait for a shot');return}
 incAuth(p,-prices[i]);clip(p,'edict',.97,{variant:i});tell(p,edicts[i].toUpperCase());
 if(i===0){let s=g.S.filter(s=>s.team!==p.team).sort((a,b)=>dist(p,a)-dist(p,b))[0];s.team=p.team;s.by=p.id;s.vx*=-1;s.vz*=-1;s.h+=Math.PI;s.hit=null;s.life=.9;s.dmg*=2}
 if(i===1&&e){e.ab=Math.max(e.ab,5);e.cd=1.8;e.stun=1.4;e.storm=e.over=e.guard=e.tub=e.sh=e.amp=e.haste=0;e.ult=Math.max(0,e.ult-40);if(e.cos){e.cos.star=e.cos.forge=0;e.cos.well=null;e.cos.cd.fill(4)}}
 if(i===2){q.clone=9;q.copy=e?.hero}
 if(i===3)rewind(g,p);
 if(i===4)lift(g,p,true);
 if(i===5){q.free=8;q.boss=8;shield(p,1800,8);q.cd.fill(0);p.ult=100}
}
function override(g,p,i){
 let q=p.cos;clip(p,'override',1.28,{variant:i});tell(p,rules[i].toUpperCase());
 if(i===0){for(let e of foes(g,p))trace(g,'gravity',e,e,1.25);field(g,p,1e3,920,0,2);for(let e of foes(g,p)){e.slow=5;e.lift=0}}
 if(i===1){q.free=12;q.cd.fill(0);p.ult=100}
 if(i===2){q.clone=14;q.copy='hush'}
 if(i===3)q.sing={remaining:100,next:0};
 if(i===4){for(const e of g.P.filter(p=>alive(p)&&!p.erased)){let s=landing(g,-e.x,-e.z)||landing(g,-e.x,e.z);if(s){trace(g,'rift',e,s);moveTo(e,s)}}g.invert=5}
 if(i===5){q.boss=16;shield(p,4500,16);p.hp=p.max;p.ult=100}
}
function lift(g,p,global=false){
 for(let e of foes(g,p,global?1e3:13)){e.lift=3;e.slammer=p.id;e.stun=3;e.kx=e.kz=0}
 for(let s of g.S)if(global||dist(s,p)<13)s.float=3
}
function skill(g,p,i){
 if(p.cos.h)return hushSkill(g,p,i);
 const q=p.cos,e=foes(g,p)[0],h=g.in_aim(p),z=q.mode;
 if((!q.h&&i===0||q.h&&i===3)&&q.well){pulse(g,p);return}
 if(i===2&&!q.h&&q.forge>0){q.weapon=(q.weapon+1)%3;tell(p,weapons[q.weapon]);clip(p,'forge',1.05,{mode:q.weapon});return}
 if(q.cd[i]>0&&!(i===1&&!q.h&&q.star>0))return;
 if(q.h&&(i===0||i===2)&&(!e||dist(e,p)>17)){tell(p,'Move closer to a rival');return}
 if(!(q.second>0))p.inv=0;p.aimT=.28;p.aimH=h;
 const tag=(q.h?['erase','rewind','borrow','collapse']:['well','dash','forge','lift'])[i];
 q.cd[i]=(q.h?[5,12,15,20]:[6,8,15,22])[i];
 if(!q.h){
  if(i===0){
   const k=Math.min(7,e?dist(e,p):4);q.well={x:p.x+Math.sin(h)*k,z:p.z+Math.cos(h)*k,shots:0,life:3.35,mode:z};
   if(z!==0)for(let m of allies(g,p,9))shield(m,490,4)
  }
  if(i===1){
   let a=Math.hypot(p.in.mx,p.in.mz)>.17?Math.atan2(p.in.mx,p.in.mz):h,n=6;
   while(n>0&&!inside(g,p.x+Math.sin(a)*n,p.z+Math.cos(a)*n))n-=.25;
   if(n<.4){q.cd[1]=0;tell(p,'Aim toward solid ground');return}
   if(q.star<=0||!q.star)q.dash--;if(q.dash>0||q.star>0)q.cd[1]=.21;
   for(let d=0;d<=n;d+=.5){
    const spot={team:p.team,x:p.x+d*Math.sin(a),z:p.z+d*Math.cos(a)};
    if(z!==1)for(let m of foes(g,spot,2.4))m.mark=p.id;
    if(z!==0)for(let m of allies(g,spot,2))if(!(m.starHeal>g.t)){m.starHeal=g.t+.19;g.mend(m,195,p)}
   }
   q.burst=g.t+(q.dash===0?.16:.86);p.dt=.15;p.dx=Math.sin(a)*n/.15;p.dz=Math.cos(a)*n/.15;p.kx=p.kz=0;p.inv=Math.max(p.inv,.28);
   g.ev('dash',p.id,a)
  }
  if(i===2){q.weapon=z;q.forge=10;tell(p,weapons[z])}
  if(i===3){if(z!==1)lift(g,p);if(z!==0)for(let a of allies(g,p,13)){shield(a,825,5);a.floatAlly=3}}
 }
 clip(p,tag,i===1&&!q.h?.56:i===2?1.6:undefined);
 if(q.free>0)q.cd[i]=0;p.ab=q.cd[0];g.ev('shield',p.id,-1)
}
function finish(g,p,emp=false){
 const q=p.cos;if(g.paradox||q.star>0||g.stop)return;
 let rival=foes(g,p).find(e=>e.cos&&e.cos.h!==q.h);
 g.clashReady=false;p.ult=0;p.uu=(p.uu||0)+1;q.last=g.t;g.ev('ult',p.id);
 if(rival&&((g.t-rival.cos.last)<=1||rival.peer==='rival'&&rival.ult>=100&&dist(p,rival)<18)){
  rival.ult=0;g.stop=null;
  g.paradox={left:10,pair:p.peer==='rival'?[rival,p]:[p,rival],score:0,beat:-1};
  for(let e of [p,rival]){e.cos.star=0;e.cos.events=[];clip(e,'paradox',10)}
  return
 }
 if(q.h){g.stop={owner:p.id,left:emp?12:8,cuts:[],emp};clip(p,'ultimate',1.13,{emp});trace(g,'stop',p,p,1.27);if(p.peer!=='rival')for(const e of foes(g,p))g.hurt(e,900,p,0,0,'pulse')}
 else{q.star=15;q.dash=3;q.cd[1]=0;clip(p,'ultimate',3.7);tell(p,'THE LAST STAR',2.6)}
}
function worldPower(g,p,i){
 const targets=foes(g,p),q=p.cos;
 clip(p,'world',1.22,{variant:i});
 tell(p,['Nightfall','Dominion','Summon','Stillness','Sanctuary','Lockdown'][i],1.4);
 if(i===0){
  for(let j=0;j<3;j++)after(p,.26+j*.29,()=>{
   for(const e of foes(g,p)){trace(g,'gravity',e,e,.49);g.hurt(e,385,p,0,0,'slam')}
   g.ev('bass',p.id)
  })
 }
 if(i===1)after(p,.38,()=>{
  for(const t of g.T)if(!t.home&&t.own!==p.team){
   t.own=p.team;t.v=p.team===1?100:-100;t.hot=0;trace(g,'shape',t,t,1.08);g.ev('cap',t.i,p.team)
  }
 });
 if(i===2)after(p,.37,()=>{
  targets.forEach((e,n)=>{
   if(!alive(e)||e.erased)return;
   const a=n*tau/targets.length,s=landing(g,p.x+Math.sin(a)*3.7,p.z+Math.cos(a)*3.7)||landing(g,p.x,p.z);
   if(s){trace(g,'hook',s,e);moveTo(e,s);e.stun=.54}
  })
 });
 if(i===3){for(const e of targets){e.stun=5;e.kx=e.kz=0;trace(g,'stop',e,e,1.2)}for(const s of g.S)if(s.team!==p.team)s.float=5}
 if(i===4){for(const e of allies(g,p,1e3)){shield(e,1850,9);g.mend(e,1400,p);e.haste=9;trace(g,'sanctuary',e,e,1.4)}}
 if(i===5){
  g.m.bridges.forEach((b,j)=>{if(b.sw)g.st.br[j]=Math.max(90,g.st.br[j])});
  for(const e of targets){e.ab=Math.max(9,e.ab);e.ult=0;e.over=e.amp=e.storm=0;if(e.cos)e.cos.cd.fill(9);trace(g,'void',e,e,.78)}
 }
}

function cycle(g,p,dt){
 const q=p.cos;
 q.msgTime-=dt;track(g,p);
 if(q.h){hushTick(g,p,dt);if(q.buffer&&!p.jp&&q.lock<=0){if(q.buffer.until>=g.t)q.queue.unshift(q.buffer.i);q.buffer=null}}
 q.cd=q.cd.map(n=>Math.max(0,n-dt));if(!q.cd[1]&&q.dash===0)q.dash=3;
 p.ab=q.well&&!q.h?0:q.cd[0];
 for(let m of ['free','boss','clone','forge','second','eclipse'])if(q[m]>0)q[m]-=dt;
 if(q.free>0){p.ult=100;if(!q.h)p.cd=0;q.cd.fill(0)}
 if(p.hp<p.max*.27&&!q.low&&!q.h){clip(p,'promise',1.1);q.low=true}else if(p.hp>p.max*.61)q.low=false;
 if(q.h){
  for(let e of foes(g,p,7)){e.slow=Math.max(e.slow,.16);if(e.cd>0)e.cd+=dt*.28}
  if(q.sing?.remaining>0&&(q.sing.next-=dt)<=0){
   const s=q.sing;s.next=.028;s.remaining--;shoot(g,p,s.remaining*2.4,118,24,'wave',.75)
  }
  if(q.clone>0&&(q.cloneNext=(q.cloneNext||0)-dt)<=0){q.cloneNext=.28;shoot(g,p,g.aim(p)+.11,204,14,'bolt')}
  if(q.eclipse>0&&(q.eNext=(q.eNext||0)-dt)<=0){q.eNext=.3;field(g,p,7,185)}
 }else{
  if(q.stacks&&g.t-q.lastHit>5)q.stacks=Math.max(0,q.stacks-3*dt);
  if(q.star>0){
   q.star-=dt;p.stun=0;p.kx=p.kz=0;
   if(q.star<3.5&&!q.beyond){q.beyond=1;clip(p,'beyond',3.2)}
   if(q.star<=0){q.beyond=0;field(g,p,1e3,2020,13,1.1);clip(p,'bang',2.45);tell(p,'BIG BANG')}
  }
 }
 let well=q.well;
 if(well){
  if(q.h){well.x=p.x;well.z=p.z}
  let center={...well,team:p.team};
  if(well.mode!==1)for(const m of foes(g,center,q.h?1e3:6))if(dist(m,center)>1.1)push(m,center,-dt*(q.h?well.emp?118:74:36));
  if(well.mode!==0)for(const m of allies(g,center,7))g.mend(m,dt*148,p);
  if((well.life-=dt)<=0)q.h?releaseWell(g,p):pulse(g,p)
 }
 for(const s of g.S){
  if(s.life<=0||s.team===p.team)continue;
  if(well&&well.mode!==1&&dist(s,well)<3){s.life=0;well.shots++}
  else if(q.h&&dist(s,p)<2.64){if(!q.shots&&!q.events.length)clip(p,'veil',.8);trace(g,'veil',s,p,.32);q.shots=Math.min(12,q.shots+1);incAuth(p,3);s.life=0}
 }
 if(q.h&&q.shots&&p.in.fire&&!(q.returning>g.t)){q.shots--;q.returning=g.t+.13;shoot(g,p,g.aim(p),173,15,'bolt')}
 if(p.peer==='rival'){
  const e=foes(g,p)[0];if(!e)return;
  let a=az(p,e);p.in.mx=dist(p,e)>4?Math.sin(a):0;p.in.mz=dist(p,e)>4?Math.cos(a):0;p.in.fire=dist(p,e)<12&&g.t%1.3<.65;
  if(g.t>(q.botNext||7)&&dist(p,e)<10){q.botNext=g.t+3.1;q.queue.push(Math.floor(g.t/3)%4)}
  if(p.ult>=100&&g.t>21&&g.t>(q.last??0)+17&&dist(p,e)<9&&!(e.cos&&e.ult>=100))p.in.ul=1
 }
 if(q.h&&q.queue.includes(6)){q.queue=q.queue.filter(n=>n!==6);g.invoke(p);if(g.domain?.inside===false)return}
 if(q.chant&&(p.stun>0||p.jp))chantTick(g,p,dt);
 if(p.stun>0||p.jp||g.mut.noab){
  if(q.h&&p.jp&&!g.mut.noab&&!p.stun&&(q.queue.length||p.in.ab)){
   q.buffer={i:p.in.ab?0:q.queue.at(-1),until:g.t+.38};
   p.in.ab=0
  }
  q.queue=[];return
 }
 if(q.h){
  if(p.in.ul&&(q.chant||q.muteUl>g.t))p.in.ul=0;
  if(q.chant){q.queue=[];p.in.ab=0;chantTick(g,p,dt);if(q.chant||g.domain)return}
 }
 for(let n of q.queue.splice(0)){
  if(q.h&&n===7){grab(g,p);continue}
  if(q.h&&n>=40&&n<46)held[n-40](g,p);
  else if(n<4)skill(g,p,n);
  else if(n===4&&!q.h){q.mode=(q.mode+1)%3;tell(p,modes[q.mode])}
  else if(g.domain)continue;
  else if(q.h&&n===15&&q.auth>=prices[5])chant(g,p,'ascend',()=>seal(g,p,5));
  else if(q.h&&n>=10&&n<16)seal(g,p,n-10);
  else if(q.h&&n>=20&&n<26){if(g.shared&&q.ovCD>g.t)tell(p,'Override · '+Math.ceil(q.ovCD-g.t)+'s');else{q.ovCD=g.t+45;override(g,p,n-20)}}
  else if(q.h&&n>=30&&n<36&&g.shared&&q.worldCD>g.t)tell(p,'World powers · '+Math.ceil(q.worldCD-g.t)+'s');
  else if(q.h&&n>=30&&n<36)q.worldCD=g.t+20,chant(g,p,'world',()=>worldPower(g,p,n-30))
 }
 if(p.in.ab){skill(g,p,0);p.in.ab=0}
 if(g.domain)p.in.ul=0;
 if(p.in.ul&&g.stop?.owner===p.id){g.stop.left=Math.min(g.stop.left,.64);p.in.ul=0}
 else if(p.in.ul&&p.ult>=100){finish(g,p);p.in.ul=0}
}
export function install(g,kit,rival){
 g.skills=kit;g.clashReady=!!rival;g.memory=[];g.nextSnap=0;
 const list=g.P.filter(p=>isStar(p.hero));g.stars=list;
 attachDomain(g,clip);
 g.adopt=p=>{const on=isStar(p.hero),i=list.indexOf(p);if(on&&(i<0||!p.cos)){if(i<0)list.push(p);setupHero(p)}else if(!on&&i>=0){if(p.cos.grip)drop(g,p,true);list.splice(i,1);p.cos=null}};
 for(const p of list){setupHero(p);if(rival){
   p.ult=100;
   // Put the opposing heroes in sight of one another on the central island.
   p.x=p.team===1?-5.1:5.1;p.z=9;p.h=p.team===1?Math.PI/2:-Math.PI/2;
  }}
 const old={};for(let n of ['actor','hurt','attack','ko','step','shots','speed','ability','ultimate','mend','capture','props'])old[n]=g[n].bind(g);
 g.capture=dt=>{if(!g.stop)old.capture(dt)};
 g.props=dt=>{if(!g.stop)old.props(dt)};
 const collect=(p,n)=>{for(let a of list)if(a.cos.h&&p.team!==a.team&&alive(a)&&dist(p,a)<18)incAuth(a,n)};
 g.mend=(e,n,p)=>{if(e.hp<e.max&&n>25)collect(e,3);return old.mend(e,n,p)};
 g.attack=p=>{collect(p,5);if(p.cos)return strike(g,p);old.attack(p)};
 g.ability=p=>{collect(p,12);return old.ability(p)};
 g.ultimate=p=>{collect(p,20);return old.ultimate(p)};
 g.speed=p=>old.speed(p)*(p.cos?.star>0||p.cos?.boss>0?1.36:1)*(p.cos?.chant?.62:1);
 g.hurt=(e,dmg,p,kx=0,kz=0,k)=>{
  if(e.erased||!alive(e)||e.inv>0)return 0;
  if(g.domain?.inside&&e===g.domain.caster){dmg*=.25;kx*=.3;kz*=.3}
  if(e.cos?.chant){dmg*=.6;kx*=.4;kz*=.4}
  if(g.stop&&e.id!==g.stop.owner){
   if(p?.id===g.stop.owner){g.stop.cuts.push([e,dmg,p,kx,kz,k]);e.cutCount=(e.cutCount||0)+1}
   return 0
  }
  const q=p?.cos;
  if(e.cos?.star>0)kx=kz=0;
  if(q?.h&&p.team!==e.team)dmg*=p.peer==='rival'?1.3:1.7; // he is earned, and he hits like it
  if(q){dmg*=1+.02*q.stacks;if(q.boss>0)dmg*=2.5;if(q.h)e.sh=0}
  const n=old.hurt(e,dmg,p,kx,kz,k);
  if(n&&q?.h&&p.team!==e.team)old.mend(p,n*(p.peer==='rival'?.08:.12),p);
  if(n&&q&&!q.h&&p.team!==e.team){
   let prev=q.stacks;q.stacks=Math.min(50,q.stacks+1);q.lastHit=g.t;
   if(q.stacks===50&&prev<50){clip(p,'ascend',1.5);tell(p,'ZENITH UNBOUND')}
   if(q.mode!==1)push(e,p,-3.2);
   if(q.second>0){const heal=Math.max(0,Math.min(n*.55,p.max*.5-p.hp));old.mend(p,heal,p)}
   else if(q.mode!==0)old.mend(p,n*.11,p)
  }
  return n
 };
 g.ko=(p,by)=>{
  if(p.cos&&!p.cos.h&&!p.cos.used){let q=p.cos;q.used=true;q.second=5;q.low=true;p.hp=1;p.inv=5;p.rgT=5;p.stun=0;clip(p,'second',2.2);tell(p,'ONE MORE · HIT TO HEAL',3);return}
  old.ko(p,by);
  // every knockout feeds him: faster for four seconds, skills come back sooner, Zero charges
  if(by?.cos?.h&&by.team!==p.team){const q=by.cos;by.haste=Math.max(by.haste,4);q.cd=q.cd.map(n=>Math.max(0,n-2.5));q.gripCD=Math.max(0,(q.gripCD||0)-2.5);by.domainCD=Math.max(0,(by.domainCD||0)-2.5);by.ult=Math.min(100,by.ult+12);q.auth=clamp(q.auth+6,0,100);old.mend(by,450,by)}
  if(by?.cos&&!by.cos.h){by.cos.dash=Math.min(3,by.cos.dash+1);by.cos.cd[1]=0}
 };
 g.actor=(p,dt)=>{
  if(g.stop&&g.stop.owner!==p.id)return;
  if(p.erased>0){
   p.erased=Math.max(0,p.erased-dt);if(!p.erased){p.inv=0;p.stun=0;p.y=0;trace(g,'cleave',p);g.hurt(p,p.hp*.52,g.P[p.byVoid],0,0,'erase')}return
  }
  if(p.lift>0){if(p.cos?.chant)endChant(p);p.lift=Math.max(0,p.lift-dt);p.y=1.76*Math.min(1,(3-p.lift)*6,p.lift*6);p.stun=p.lift;if(!p.lift)g.hurt(p,740,g.P[p.slammer],0,0,'slam');return}
  let alive0=alive(p);
  if(g.domain?.inside&&p!==g.domain.caster){
   // Silence every rival's kit, even when the opponent is a second special hero.
   p.in.ab=p.in.ul=0;old.actor(p,dt);return
  }
  if(p.cos&&g.live()&&alive0)cycle(g,p,dt);
  if(p.cos?.h&&p.cos.lock>0)p.cd=Math.max(p.cd,p.cos.lock+.025);
  const lateTap=p.cos?.h&&p.cos.tapUntil>g.t&&!p.in.fire&&alive0;
  if(lateTap)p.in.fire=1;
  old.actor(p,dt);
  if(lateTap)p.in.fire=0;
  if(p.cos&&!alive0&&alive(p)){let used=p.cos.used;setupHero(p);p.cos.used=used;p.cos.events[0].len=1.2}
  if(p.floatAlly>0){p.floatAlly-=dt;p.y+=.52}
 };
 g.shots=dt=>{
  let stuck=g.S.filter(s=>s.life>0&&(s.float>0||g.stop&&g.stop.owner!==s.by));
  if(stuck.length){let set=new Set(stuck);g.S=g.S.filter(s=>!set.has(s));for(let s of stuck)if(s.float>0)s.float-=dt}
  old.shots(dt);g.S.push(...stuck)
 };
 g.step=dt=>{
  for(const p of list)if(p.cos.grip&&(g.domain||p.st!=='alive'||!g.live()))drop(g,p,true);
  if(g.traces?.length)g.traces=g.traces.filter(e=>(e.t+=dt)<e.life);
  for(let p of list){const q=p.cos;for(let e of q.events)e.t+=dt;q.events=q.events.filter(e=>e.t<e.len)}
  if(g.domain){g.domainStep(dt);return}
  if(g.live())for(const p of list)if(p.cos.h){
   const q=p.cos;
   p.domainCD=Math.max(0,(p.domainCD||0)-dt);
   if(q.request>0){
    q.request-=dt;
    if(!alive(p)||q.request<=0){q.request=0;q.sovereign=false;continue}
    if(!(p.stun>0||p.jp||p.lift>0||p.erased>0||q.lock>0||q.beats?.length)){
     q.request=0;g.invoke(p);if(g.domain)return
    }
   }
  }
  if(g.paradox){
   const a=g.paradox,p=a.pair[0],I=p.in,beat=10-a.left,j=Math.floor(beat);
   if((I.fire||I.ab||I.ul||p.cos.queue.length)&&a.beat!==j){a.beat=j;a.score+=Math.abs(beat-j-.72)<.22?2:-1}
   I.ab=I.ul=0;p.cos.queue=[];
   if((a.left-=dt)<=0){g.paradox=null;const winner=a.pair[a.score>=6?0:1],loser=a.pair[a.score>=6?1:0];
    g.hurt(loser,loser.max*.78,winner);shield(winner,1300,5);clip(winner,winner.cos.h?'end':'bang',1.6);tell(winner,'PARADOX WON')}
   return
  }
  if(g.invert>0)g.invert-=dt;
  if(g.live())snapshotField(g);
  if(g.stop){
   let a=g.stop;const boss=g.P[a.owner];
   // enough cuts on everyone (or nobody left to cut): time starts again
   if(boss.peer!=='rival'&&a.left>.45){const L=foes(g,boss).filter(e=>!(e.inv>0));if(L.every(e=>a.cuts.reduce((n,c)=>n+(c[0]===e?c[1]:0),0)*1.5>e.hp))a.left=.45}
   if(a.left<=.74&&!a.final){a.final=1;clip(g.P[a.owner],'end',a.left+.26)}
   if((a.left-=dt)<=0||!alive(g.P[a.owner])){
    g.stop=null;trace(g,'blast',g.P[a.owner]);for(let p of g.P){if(p.cutCount)trace(g,'cleave',p);p.cutCount=0}for(let args of a.cuts){if(a.emp)args[1]*=1.5;g.hurt(...args)}field(g,g.P[a.owner],15,820,12)
   }
  }
  // Match time always advances, even if the tester chains multiple time stops.
  old.step(dt);
  if(!g.live()&&g.stop)g.stop=null
 };
}
