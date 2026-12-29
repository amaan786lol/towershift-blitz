// A separate combat space. The normal world stays exactly where the caster left it.
// No Three.js dependencies here. All timings run on the fixed combat clock.
// How hard Sever lands. The Last Sovereign is the fully chanted domain.
export const severOf=(d,n=d.marks)=>d?.sov?900+700*n:600+500*n;
export const LAW={open:2.6,seal:1.32,life:10,close:1.94,hit:.87,cd:22,radius:12};
const coord=['x','y','z','h','vx','vz','kx','kz','dt','dx','dz','jp','jt','jT','jH','jx','jz','tx','tz','slamT','fly','air','tub','guard','aimT','aimH','lift','floatAlly','erased','byVoid','land','on'];
const live=p=>p.st==='alive';
const record=(o,keys)=>Object.fromEntries(keys.map(k=>[k,o[k]]));
const snap=p=>{p._x=p.x;p._z=p.z;p._y=p.y};
function stand(p,x,z,h){
 for(const k of coord)p[k]=0;
 Object.assign(p,{x,z,h});snap(p)
}
function defend(g,e,d){
 if(e.peer&&!e.bot&&e.peer!=='rival'){e.in.ab=e.in.ul=0;return} // a real player fights for themselves
 // No special abilities survive the seal, but rivals can still strafe and fight back.
 const I=e.in,p=d.caster,dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz)||1;
 const range=Math.min(9,g.skills[e.hero]?.range||9),k=L>range*.85?.84:L<range*.44?-.63:0;
 const strafe=Math.sin(d.age*1.73+e.id*2.1)*.44;
 let sx=0,sz=0;
 for(const o of d.foes)if(o!==e&&live(o)){
  const x=e.x-o.x,z=e.z-o.z,l=Math.hypot(x,z)||1;
  if(l<4.8){sx+=x*(4.8-l)*.39/l;sz+=z*(4.8-l)*.39/l}
 }
 Object.assign(I,{mx:(dx*k+dz*strafe)/L+sx,mz:(dz*k-dx*strafe)/L+sz,ax:dx/L,az:dz/L,ab:0,ul:0,call:0,
  fire:L<range+1.25&&d.age>.63&&(d.age+e.id*.307)%1.86<.94?1:0});
}
function contain(p){
 const L=Math.hypot(p.x,p.z),r=LAW.radius-.78;
 if(L<=r)return;
 const nx=p.x/L,nz=p.z/L;
 p.x=nx*r;p.z=nz*r;
 for(const [X,Z] of [['vx','vz'],['kx','kz']]){
  const outward=Math.max(0,p[X]*nx+p[Z]*nz);
  p[X]-=outward*nx;p[Z]-=outward*nz
 }
 p.fly=0
}
export function snapshotField(g){
 if(g.t<g.nextSnap)return;
 g.nextSnap=g.t+.1;
 g.memory.push({t:g.t,P:g.P.map(a=>({x:a.x,z:a.z,h:a.h,hp:a.hp,ab:a.ab,ult:a.ult,alive:live(a)})),
  S:g.S.map(s=>({...s,hit:s.hit?.slice()||null})),W:g.W.map(w=>({...w})),T:g.T.map(t=>({own:t.own,hp:t.hp,v:t.v})),gem:g.gem.slice()});
 while(g.memory[1]&&g.memory[1].t<=g.t-5)g.memory.shift()
}
export const hall=home=>({id:'cathedral',name:'Cathedral of Silence',isles:[{x:0,z:0,r:LAW.radius}],bounds:[-13,-13,13,13],
 bridges:[],gems:[],plates:[],pads:[],plats:[],deco:[],solids:[],block:[],towers:[],home});
function enter(g,d){
 const p=d.caster,q=p.cos;
 d.inside=true;
 d.world=record(g,['m','st','gem','chest','S','W','memory','nextSnap','traces']);
 // Navigation, capture timers, projectiles and deployables outside are suspended.
 g.m=hall(d.world.m.home);
 Object.assign(g,{st:{br:[],pl:[]},gem:[],chest:0,S:[],W:[],memory:[],traces:[],nextSnap:0});
 d.saved=g.P.map(a=>({pos:record(a,coord),st:a.st}));
 d.rift=q.anchor;d.well=q.well;q.anchor=q.well=null;
 for(const a of g.P)if(a!==p&&!d.foes.includes(a))a.st='beyond';
 stand(p,0,3.65,0);
 d.foes.forEach((e,i)=>{
  const angle=(i-(d.foes.length-1)/2)*.91;
  const x=8.82*Math.sin(angle),z=1.89-9.04*Math.cos(angle);
  stand(e,x,z,Math.atan2(-x,3.65-z));
  e.guard=e.inv=e.stun=e.sh=0;e.cd=.45+i*.14;
  if(e.cos){e.cos.queue=[];e.cos.events=[]}
 });
 g.ev('dsound','seal');if(d.sov)g.ev('chant',p.id,4,3)
}
function strike(g,d,finisher){
 const p=d.caster;
 if(!finisher){d.marks++;g.mend(p,d.sov?160:85,p)}
 for(const e of d.foes){
  if(!live(e))continue;
  // This is a domain hit, not a projectile. No aim, range or shield check.
  const kneel=d.sov&&d.phase==='active'?e.stun:0;
  e.erased=e.guard=e.inv=e.sh=e.stun=e.lift=0;e.stun=kneel;
  if(!e.jp)e.y=0;
  const damage=finisher?severOf(d):(88+5*d.marks)*(d.sov?1.8:1);
  g.hurt(e,damage,p,0,0,'verdict');
  g.traces.push({x:e.x,z:e.z,y:e.y,key:'verdict',t:0,life:finisher?.86:.51,heavy:finisher,dir:(e.id+d.marks)%2?1:-1})
 }
 g.ev('dsound',finisher?'shatter':'verdict')
}
function close(g,d,clip){
 if(d.phase!=='active')return;
 d.phase='closing';d.age=0;
 const p=d.caster,q=p.cos;
 if(live(p)){p.jp=p.slamT=p.dt=p.y=0;p.vx=p.vz=0}
 q.beats=[];q.channel=false;q.queue=[];q.buffer=null;q.lock=0;
 if(live(p))clip(p,'sever',LAW.close);
 g.ev('dsound','gather')
}
function leave(g,d){
 const delta=g.t-d.clock;
 g.t=d.clock;
 if(d.inside){
  Object.assign(g,d.world);
  for(const a of g.P){
   const s=d.saved[a.id];
   if(a.st==='beyond'){a.st=s.st;continue}
   const dead=!live(a);
   Object.assign(a,s.pos);
   if(dead){a.jp=a.tub=a.guard=a.slamT=a.lift=a.erased=a.y=0}
   else if(a.erased){a.erased=0;a.inv=a.stun=0;a.y=0}
   if(a.lastT>d.clock)a.lastT=d.clock;
   for(const k in a.hurtBy)if(a.hurtBy[k]>d.clock)a.hurtBy[k]=d.clock;
   snap(a);
   if(a.cos)for(const key of ['lastBass','comboEnd','lastHit','returning','cloneNext','eNext','last','burst']){
    if(a.cos[key]>d.clock)a.cos[key]-=delta
   }
  }
 }
 const p=d.caster,q=p.cos;
 q.anchor=live(p)&&d.rift||null;q.well=live(p)&&d.well||null;
 q.queue=[];q.beats=[];q.buffer=null;q.lock=q.hold=q.tapUntil=q.beam=0;q.channel=false;q.events=[];
 q.msg=d.broken?'Domain broken':'Domain released';q.msgTime=1.4;
 p.domainCD=LAW.cd;p.in.ab=p.in.ul=0;
 g.domain=null;g.ev('dsound','unseal');
 (g.traces??=[]).push({x:p.x,z:p.z,tx:p.x,tz:p.z,key:'shape',t:0,life:.74})
}
export function attachDomain(g,clip){
 const previousFall=g.fall.bind(g);
 g.fall=p=>{if(g.domain?.inside){contain(p);return}previousFall(p)};
 g.invoke=p=>{
  if(!p?.cos?.h||!live(p)||g.phase==='over'||g.paradox)return;
  const q=p.cos,d=g.domain;
  const say=msg=>{q.msg=msg;q.msgTime=1.2};
  if(d){
   if(d.caster===p&&d.phase==='active')close(g,d,clip);
   return
  }
  if(p.domainCD>0)return say('Domain recharges in '+Math.ceil(p.domainCD)+'s');
  if(g.stop)return say('Finish Absolute Zero first');
  if(g.phase==='ready'){q.request=1.5;return say('Domain queued for GO')}
  if(p.stun>0||p.jp||p.lift>0||p.erased>0||q.lock>0||q.beats?.length){
   q.request=1.5;return say('Domain queued')
  }
  const foes=g.P.filter(a=>live(a)&&a.team!==p.team);
  if(!foes.length)return say('Waiting for a rival to respawn');
  g.domain={caster:p,foes,phase:'opening',clock:g.t,age:0,marks:0,left:LAW.life,next:.82,inside:false,origin:{x:p.x,z:p.z},sov:!!q.sovereign};q.sovereign=false;
  q.request=0;q.queue=[];q.buffer=null;q.tapUntil=q.hold=q.beam=0;q.channel=false;q.msgTime=0;
  clip(p,'domain',LAW.open,{emp:g.domain.sov});g.ev('dsound','invoke')
 };
 g.domainStep=dt=>{
  const d=g.domain,p=d.caster;
  if(!g.live()){leave(g,d);return}
  d.age+=dt;
  if(d.phase==='opening'){
   p.in.ab=p.in.ul=0;
   if(d.age>=LAW.seal&&!d.inside)enter(g,d);
   if(d.age>=LAW.open){
    d.phase='active';d.age=0;p.h=Math.PI;p.stun=0;
    p.sh=Math.max(p.sh,1600);p.shT=Math.max(p.shT,LAW.life);
    p.cos.lock=0;p.cos.queue=[];p.cd=0;
    if(d.sov)for(const e of d.foes)if(live(e))e.stun=Math.max(e.stun,2.3)
   }
   return
  }
  if(d.phase==='closing'){
   p.in.ab=p.in.ul=0;
   if(d.age>=LAW.hit&&!d.struck){d.struck=true;if(!d.broken)strike(g,d,true)}
   if(d.age>=LAW.close)leave(g,d);
   return
  }
  // Domain time is distinct from the frozen match clock.
  g.t+=dt;d.left=Math.max(0,LAW.life-d.age);
  p.in.ul=0;
  snapshotField(g);
  if(live(p)){g.actor(p,dt);contain(p)}
  for(const e of d.foes)if(live(e)){
   defend(g,e,d);
   g.actor(e,dt);contain(e)
  }
  g.shots(dt);g.props(dt);
  g.S=g.S.filter(s=>Math.hypot(s.x,s.z)<LAW.radius);
  if(!live(p)){d.broken=true;close(g,d,clip);return}
  if(d.age>=d.next){strike(g,d,false);d.next+=1.25}
  if(!d.left||!d.foes.some(live))close(g,d,clip)
 }
}
