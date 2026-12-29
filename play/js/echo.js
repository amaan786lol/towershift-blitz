// THE ECHO: the live event boss. Rules only, no pictures (those are in echoview.js).
// The Echo sits in the normal Blitz match as player number 4 on team 2, so every hero's
// attacks, aim, damage numbers and knockouts already work on it.
import {KIT} from './blitz.js';
import {ground} from './maps.js';

// Every number you might want to change is here.
export const TUNE={
 hp:62000,size:2.3,            // health, and how wide its body is
 fair:{perSecond:330,store:1000,over:.06,bots:.45}, // keeps strong heroes from ending it in ten seconds; bots help, you do the work
 rise:2.2,                     // seconds before it can be hurt at the start
 slam:{rest:3.1,wind:1.35,rings:3,every:.85,speed:7.2,gap:1.25,dmg:430},   // gap = half width of the opening, in radians
 sweep:{wind:.7,swing:.42,reach:8.6,arc:1.05,dmg:460},
 answer:{listen:.55,wind:.45,speed:15,r:.95,min:240,max:480},
 grow:1.7,quiet:{rest:2.5,mouth:.95,speed:9,gap:1.05,dmg:520},
 back:3,                       // seconds until a knocked out player returns
 note:{time:6,cool:14,stun:2,more:1.5,heal:420}                           // Ali's Last Note
};
export const PHASES=['Voice','Echo','Oblivion'];
export const HOME={x:0,z:9};   // the middle island of Sky Gardens
const hyp=Math.hypot,TAU=Math.PI*2,turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

// You and three bots. Ali is always here: if you are not him, a bot is.
export function echoTeam(me){
 const you={...me,hero:me.hero==='hush'?'ali':me.hero,team:1,peer:'me'};
 const L=['ali','patch','nova','zip','rook'].filter(h=>h!==you.hero).slice(0,3);
 return {players:[you,...L.map(h=>({team:1,hero:h,name:{ali:'Ali',patch:'Patch',nova:'Nova',zip:'Zip',rook:'Rook'}[h],peer:'bot',skin:0,mod:0})),
  {team:2,hero:'rook',name:'THE ECHO',peer:'echo',skin:0,mod:0}],skill:[0,.8,.8]}
}

export function attachEcho(g){
 const b=g.P.find(p=>p.peer==='echo'),T=TUNE;
 // the arena without its middle tower: that is where The Echo stands
 g.m={...g.m,home:[null,HOME,HOME],block:g.m.block.filter(o=>!(o.tower&&hyp(o.x-HOME.x,o.z-HOME.z)<3))};
 const E=g.echo={p:b,phase:0,act:'rise',t:0,rest:T.rise,rings:[],hands:0,mouth:0,size:1,look:0,heard:null,note:0,noteCD:0,noteBy:-1,quiet:false,slams:0,time:0};
 b.boss=1;b.max=b.hp=T.hp;b.x=HOME.x;b.z=HOME.z;b.inv=T.rise;b.rgT=1e9;
 const old={hurt:g.hurt.bind(g),ko:g.ko.bind(g),place:g.place.bind(g),actor:g.actor.bind(g),step:g.step.bind(g),ability:g.ability.bind(g),shots:g.shots.bind(g)};
 const team=()=>g.P.filter(p=>p.team===1&&p.st==='alive');
 g.capture=()=>{};g.chip=()=>false;g.lost=()=>{};                         // towers do nothing in this fight
 g.respawn=()=>T.back;
 g.place=p=>{if(p===b)return;old.place(p);const a=Math.PI/2+(p.id-1.5)*.62;p.x=HOME.x+Math.sin(a+Math.PI)*8.6;p.z=HOME.z+Math.cos(a+Math.PI)*8.6;p.h=Math.atan2(HOME.x-p.x,HOME.z-p.z)};
 for(const p of g.P)if(p!==b)g.place(p);

 const act=(name,t)=>{E.act=name;E.t=t;E.len=t;g.ev('echo',name,E.phase)};
 const ring=(speed,gap,dmg,quiet)=>{
  // the opening is always near somebody, so there is always a fair way out
  const L=team(),p=L[Math.floor(g.R()*L.length)],at=p?Math.atan2(p.x-b.x,p.z-b.z)+(g.R()-.5)*1.5:g.R()*TAU;
  E.rings.push({r:1.6,speed,gap,at,dmg,quiet,hit:[]});g.ev('echo',quiet?'quietring':'ring',E.phase)
 };
 const next=()=>{
  const k=E.phase;
  if(k===2){act('mouth',T.quiet.mouth);return}
  if(k===1&&E.heard&&g.P[E.heard.by]?.st==='alive'){act('listen',T.answer.listen);return}
  const near=team().sort((p,q)=>hyp(p.x-b.x,p.z-b.z)-hyp(q.x-b.x,q.z-b.z))[0];
  if(E.slams%2===1&&near&&hyp(near.x-b.x,near.z-b.z)<T.sweep.reach){E.look=Math.atan2(near.x-b.x,near.z-b.z);act('sweep',T.sweep.wind);E.slams++;return}
  E.slams++;act('slam',T.slam.wind)
 };
 const rest=s=>{E.act='float';E.rest=s};
 const phase=n=>{
  E.phase=n;E.rings=[];E.after=null;E.heard=null;g.ev('echophase',n);
  if(n===2){E.quiet=true;act('grow',T.grow);b.inv=T.grow}else rest(1.6)
 };
 function boss(dt){
  b.x=HOME.x;b.z=HOME.z;b.vx=b.vz=b.kx=b.kz=0;b.slow=0;b.y=0;b.ult=0;
  if(b.st!=='alive')return;
  if(E.noteCD>0)E.noteCD-=dt;
  if(E.note>0&&(E.note-=dt)<=0&&E.phase===2){E.quiet=true;g.ev('echo','silence',2)}
  if(b.stun>0){E.act='stunned';E.mouth=0;E.hands=0;E.after=null;E.rest=.8;return}
  if(E.act==='stunned')E.act='float';
  const goal=E.act==='float'||E.act==='rise'?team().sort((p,q)=>q.dmg-p.dmg)[0]:null;
  if(goal)E.look+=turn(E.look,Math.atan2(goal.x-b.x,goal.z-b.z))*(1-Math.exp(-3*dt));
  b.h=E.look;
  // rings left in this slam
  if(E.after&&(E.after.t-=dt)<=0){ring(T.slam.speed,T.slam.gap,T.slam.dmg);E.after=--E.after.n>0?{...E.after,t:T.slam.every}:null}
  if(E.act==='rise'||E.act==='float'){if((E.rest-=dt)<=0)next();return}
  E.t-=dt;const u=1-Math.max(0,E.t)/E.len;
  E.hands=E.act==='slam'||E.act==='sweep'?Math.min(1,u*1.5):0;E.mouth=E.act==='mouth'?Math.min(1,u*1.4):0;
  if(E.act==='grow')E.size=1+.26*u;
  if(E.t>0)return;
  if(E.act==='slam'){ring(T.slam.speed,T.slam.gap,T.slam.dmg);const n=T.slam.rings-1-(E.phase?1:0);E.after=n>0?{n,t:T.slam.every}:null;g.ev('echo','hit',E.phase);rest(T.slam.rest)}
  else if(E.act==='sweep'){
   for(const p of team()){const x=p.x-b.x,z=p.z-b.z,d=hyp(x,z)||1;if(d<T.sweep.reach&&Math.abs(turn(E.look,Math.atan2(x,z)))<T.sweep.arc&&!(p.dt>0||p.jp))g.hurt(p,T.sweep.dmg,b,x/d*13,z/d*13,'slam')}
   E.t=E.len=T.sweep.swing;E.act='swung';g.ev('echo','swung',E.phase)}
  else if(E.act==='swung')rest(1.7);
  else if(E.act==='listen'){const p=g.P[E.heard.by];E.look=Math.atan2(p.x-b.x,p.z-b.z);act('answer',T.answer.wind)}
  else if(E.act==='answer'){
   // your own attack comes back at you, from where you were when it threw it
   const q=E.heard,p=g.P[q.by],h=Math.atan2(p.x-b.x,p.z-b.z);E.heard=null;
   g.S.push({id:g.uid++,k:'orb',x:b.x+Math.sin(h)*2.6,z:b.z+Math.cos(h)*2.6,vx:Math.sin(h)*T.answer.speed,vz:Math.cos(h)*T.answer.speed,r:T.answer.r,dmg:Math.max(T.answer.min,Math.min(T.answer.max,q.dmg)),team:2,by:b.id,life:1.5,h,hit:null,kb:7});
   g.ev('echo','threw',1);rest(E.slams%2?1.1:.7)}
  else if(E.act==='mouth'){ring(T.quiet.speed,T.quiet.gap,T.quiet.dmg,true);rest(T.quiet.rest)}
  else if(E.act==='grow'){E.size=1.26;rest(.6)}
 }
 function rings(dt){
  for(const o of E.rings){o.r+=o.speed*dt;for(const p of team()){
   if(o.hit.includes(p.id)||Math.abs(hyp(p.x-b.x,p.z-b.z)-o.r)>.55)continue;
   if(Math.abs(turn(o.at,Math.atan2(p.x-b.x,p.z-b.z)))<o.gap)continue;     // stood in the opening
   if(p.dt>0||p.jp||p.y>.8||p.inv>0){o.hit.push(p.id);continue}            // jumped or dashed over it
   o.hit.push(p.id);const x=p.x-b.x,z=p.z-b.z,d=hyp(x,z)||1;g.hurt(p,o.dmg,b,x/d*4,z/d*4,'slam')
  }}
  E.rings=E.rings.filter(o=>o.r<14)
 }
 g.actor=(p,dt)=>{if(p!==b){old.actor(p,dt);
   // nobody can walk inside it
   const x=p.x-b.x,z=p.z-b.z,d=hyp(x,z)||1,R=T.size*E.size*.8+.5;if(b.st==='alive'&&!p.jp&&d<R){p.x=b.x+x/d*R;p.z=b.z+z/d*R}return}
  for(const k of['inv','stun'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);if(g.live())boss(dt)};
 // it is wider than a hero, so shots have to be able to hit all of it
 g.shots=dt=>{
  if(b.st==='alive')for(const s of g.S){if(s.team!==1||s.life<=0||s.k==='rain'||s.hit?.includes(b.id))continue;
   if(hyp(s.x-b.x,s.z-b.z)<T.size*E.size+s.r){if(b.inv<=0)g.hurt(b,s.dmg,g.P[s.by],0,0,s.k);if(s.pen||s.back!==undefined)(s.hit??=[]).push(b.id);else g.fizz(s)}}
  old.shots(dt)};
 g.hurt=(e,dmg,by,kx,kz,k)=>{
  if(e!==b)return old.hurt(e,dmg,by,kx,kz,k);
  // every hero gets the same damage allowance per second, so the fight lasts about 90 seconds for everybody
  if(by){const q=by.echoFair??={left:T.fair.store,t:g.t};q.left=Math.min(T.fair.store,q.left+(g.t-q.t)*T.fair.perSecond);q.t=g.t;
   const full=Math.min(dmg,Math.max(0,q.left));q.left-=full;dmg=full+(dmg-full)*T.fair.over;if(by.peer!=='me')dmg*=T.fair.bots}
  if(E.note>0)dmg*=T.note.more;
  const n=old.hurt(e,dmg,by,0,0,k);if(!n)return n;
  if(E.phase===1&&by?.team===1&&!E.heard)E.heard={by:by.id,dmg:dmg,k:k||'hit'};
  if(E.world?.on){E.world.add(n);b.hp=Math.max(1,b.hp+n-n/E.world.crowd);return n}      // everybody's Echo: the shared bar decides
  if(b.st==='alive'){const f=b.hp/b.max;if(E.phase===0&&f<.66)phase(1);else if(E.phase===1&&f<.33)phase(2)}
  return n};
 g.ko=(e,by)=>{if(e!==b){old.ko(e,by);return}
  if(E.phase<2||E.world?.on){b.hp=1;return}                                            // it can never skip a phase
  b.st='frozen';b.hp=0;b.rt=1e9;E.act='freeze';E.rings=[];E.quiet=false;E.finisher=by?.id??-1;g.ev('echo','freeze',2);
  // it broke while a player's own Last Note was still ringing
  const s=g.P[E.noteBy];if(E.note>0&&s?.peer==='me'&&s.hero==='ali')g.ev('laststar',s.id);
  g.end(1,'echo')};
 // ALI'S LAST NOTE. The Echo took every sound away. Ali is the one it can't silence.
 g.ability=p=>{
  const r=old.ability(p);
  if(p.hero==='ali'&&E.phase===2&&E.act!=='grow'&&E.noteCD<=0&&b.st==='alive'){
   E.note=T.note.time;E.noteCD=T.note.cool;E.noteBy=p.id;E.quiet=false;E.rings=[];b.stun=T.note.stun;
   p.haste=Math.max(p.haste,T.note.time);p.amp=Math.max(p.amp,T.note.time);
   for(const q of team())g.mend(q,T.note.heal,p);
   g.ev('lastnote',p.id)}
  return r};
 g.step=dt=>{E.time=Math.max(0,g.t);old.step(dt);if(g.live())rings(dt);
  const W=E.world;if(!W||!g.live())return;W.tick(dt);
  if(W.pct!==undefined&&W.on){                                             // follow the shared bar, and change phase with everyone
   const f=W.pct;W.pct=undefined;b.hp=Math.max(1,f*b.max);
   if(E.phase===0&&f<.66&&f>0)phase(1);else if(E.phase===1&&f<.33&&f>0)phase(2);
   else if(f<=0&&b.st==='alive'){if(E.phase<2)phase(2);W.on=false;b.inv=0;b.hp=0;g.ko(b,g.P.find(p=>p.peer==='me'))}
  }};
 return E
}

// Three teammates who can play this fight. They dodge most rings, not all.
export class EchoBots{
 constructor(g){this.S=g;this.m={};this.b=new Map()}
 mind(p){return this.m[p.id]??={side:p.id%2?1:-1,want:0,seen:new Map()}}
 step(dt){
  const g=this.S,E=g.echo,b=E.p;
  for(const p of g.P){
   if(p===b||p.peer==='me'||p.st!=='alive')continue;
   const I=p.in,m=this.mind(p),x=p.x-b.x,z=p.z-b.z,d=hyp(x,z)||1,a=Math.atan2(x,z),reach=KIT[p.hero].range;
   let want=Math.min(8.6,Math.max(3.1,reach-.5)),go=m.side*.35;
   const o=E.rings.find(o=>o.r<d+.5&&d-o.r<6.5);
   if(o){if(!m.seen.has(o))m.seen.set(o,g.R()<.8);if(m.seen.get(o)){const q=turn(a,o.at);go=Math.abs(q)<o.gap*.7?0:Math.sign(q)*2.2}}
   if(E.act==='sweep'&&Math.abs(turn(E.look,a))<1.3&&g.R()<.9)go=Math.sign(turn(E.look,a)||1)*2.2;
   if(m.seen.size>12)m.seen.clear();
   const t=a+go*.25,X=b.x+Math.sin(t)*want-p.x,Z=b.z+Math.cos(t)*want-p.z,l=hyp(X,Z)||1,k=Math.min(1,l*.9);
   I.mx=X/l*k;I.mz=Z/l*k;if(ground(g.m,g.st,p.x+I.mx*1.2,p.z+I.mz*1.2,.3).d>.1){I.mx=-x/d;I.mz=-z/d}
   I.ax=-x/d;I.az=-z/d;I.fire=d<reach+3?1:0;
   I.ab=0;I.ul=0;if(p.ab<=0&&d<9&&g.R()<dt*(p.hero==='ali'&&E.phase===2?.22:.5))I.ab=1;if(p.ult>=100&&g.R()<dt*.4)I.ul=1
  }}
}
