// Sends The Hush over the network: a compact picture of his powers, the moved arena and his domain. No screen in here.
import {begin,place,replay,renew} from './grip.js';
import {hall} from './domain.js';
const r=Math.round,b2=v=>v?1:0,num=(v,a,b)=>{v=+v;return v>=a?v<=b?v:b:v<a?a:0},lerp=(a,b,k)=>a+(b-a)*k;
const KEYS=['spawn','move','combo','stream','erase','return','rewind','borrow','unleash','collapse','release','edict','ultimate','end','true','override','world','reshape','chant','win','paradox','domain','sever','veil','seize','slam','carry'];
const TR=['hook','cleave','echo','rift','void','blast','fracture','time','rewind','steal','gravity','stop','shape','sanctuary','litany','verdict','veil','quake'];
const PHASE=['opening','active','closing'],CH=['erase','rewind','collapse','ultimate','domain','ascend','world'];
export function starSnap(S,o){
 if(S.moves?.length)o.mv=S.moves.slice(0,40);
 const L=S.stars||[];if(!L.length)return;
 o.y=L.map(p=>{const q=p.cos,G=q.grip,w=q.well,a=q.anchor,s=q.stolen,c=q.chant;return [p.id,q.cd.map(n=>r(n*10)),r(q.auth),q.shots,b2(q.clone>0)|b2(q.boss>0)<<1|b2(q.free>0)<<2|b2(q.eclipse>0)<<3|b2(q.channel)<<4|b2(q.beam>0)<<5|b2(q.request>0)<<6,r((q.angle||0)*50),
  c?[c.n,r(c.t*100),CH.indexOf(c.key)]:0,w?[r(w.life*10),w.shots,b2(w.emp)]:0,a?[r(a.x*10),r(a.z*10),r(a.left*10),a.foe?.id??-1]:0,s?[String(s.hero).slice(0,12),r(s.left*10)]:0,
  G?[KIND.indexOf(G.t),G.i,r(G.dx*10),r(G.dz*10),r(G.left*10)]:0,r((q.gripCD||0)*10),r((p.domainCD||0)*10),q.msgTime>0?String(q.msg).slice(0,44):0,
  q.events.slice(-2).map(e=>[KEYS.indexOf(e.key),e.serial%1000,r(e.t*100),r(e.len*100),e.hit??e.variant??0,b2(e.emp)]),q.chanted?[q.chanted.n,r(q.chanted.t*100)]:0]});
 const t=(S.traces||[]).slice(-10);if(t.length)o.tr=t.map(e=>[TR.indexOf(e.key),r(e.x*10),r(e.z*10),r((e.tx??e.x)*10),r((e.tz??e.z)*10),r(e.t*100),r(e.life*100),e.n??(e.heavy?1:0),r(e.r||0),e.dir||0,r((e.y||0)*10)]);
 if(S.stop)o.sp=[S.stop.owner,r(S.stop.left*10),S.stop.cuts.length,b2(S.stop.emp)];
 const d=S.domain;if(d)o.dm=[d.caster.id,d.foes.map(e=>e.id),PHASE.indexOf(d.phase),r(d.age*100),d.marks,r(d.left*10),r(d.next*100),b2(d.inside),b2(d.sov),b2(d.broken),r(d.clock*10)]
}
const KIND=['isle','bridge','wall','deco'];
// a guest's powers arrive as button codes: [how many so far, the last few]
export const codes=n=>Number.isInteger(n)&&(n>=0&&n<8||n>=10&&n<16||n>=20&&n<26||n>=30&&n<36||n>=40&&n<46);
export function starInput(S,p,q,i){
 if(!p.cos)return;const a=i[15],f=i[16]|0;
 if(Array.isArray(a)){const n=num(a[0],0,1e9),L=(a[1]||[]).slice(-6).map(Number);if(q.qn===undefined||n<q.qn)q.qn=Math.max(0,n-(q.qn===undefined?0:L.length));const fresh=Math.min(n-q.qn,L.length);q.qn=n;if(fresh>0&&p.cos.queue.length<12)p.cos.queue.push(...L.slice(-fresh).filter(codes))}
 p.cos.holding=!!(f&1);if(f&2)p.cos.muteUl=S.t+.3
}
export function starApply(S,a,b,k,T){
 const n=k>.5?b:a,mv=n.mv||[];
 if((S.moves?.length||0)!==mv.length&&!S.domain?.inside){for(const p of S.stars||[])if(p.cos)p.cos.grip=null;S.moves=mv.map(m=>m.map(x=>num(x,-9999,9999)|0));replay(S,S.moves)}
 const late=Math.max(0,S.t-T);S.memory=[1];
 S.traces=(a.tr||[]).map(e=>({key:TR[e[0]]||'echo',x:e[1]/10,z:e[2]/10,tx:e[3]/10,tz:e[4]/10,t:e[5]/100+late,life:e[6]/100||.5,n:e[7],heavy:!!e[7],r:e[8],dir:e[9],y:e[10]/10})).filter(e=>e.t<e.life);
 S.stop=n.sp?{owner:n.sp[0],left:n.sp[1]/10,cuts:{length:n.sp[2]},emp:!!n.sp[3]}:null;
 for(const u of n.y||[]){
  const p=S.P[u[0]],q=p?.cos;if(!q)continue;const f=u[4]|0;
  u[1].forEach((v,i)=>q.cd[i]=v/10);q.auth=u[2];q.shots=u[3];q.clone=f&1;q.boss=f>>1&1;q.free=f>>2&1;q.eclipse=f>>3&1;q.channel=!!(f>>4&1);q.beam=f>>5&1?.1:0;q.request=f>>6&1;q.angle=u[5]/50;q.copy='hush';
  if(u[6]){const c=q.chant?.n===u[6][0]?q.chant:q.chant={n:u[6][0],key:CH[u[6][2]],serial:0};c.t=u[6][1]/100;c.i=0}else q.chant=null;
  q.well=u[7]?{x:p.x,z:p.z,mode:0,life:u[7][0]/10,shots:u[7][1],emp:!!u[7][2]}:null;
  q.anchor=u[8]?{x:u[8][0]/10,z:u[8][1]/10,left:u[8][2]/10,foe:S.P[u[8][3]]||null}:null;q.stolen=u[9]?{hero:u[9][0],left:u[9][1]/10}:null;
  const g=u[10];if(g&&!S.domain?.inside){const t=KIND[g[0]];if(!q.grip||q.grip.t!==t||q.grip.i!==g[1])q.grip=begin(S,t,g[1]);if(q.grip){const A=a.y?.find(v=>v[0]===u[0])?.[10],B=b.y?.find(v=>v[0]===u[0])?.[10],two=A&&B&&A[0]===B[0]&&A[1]===B[1];place(S,q.grip,(two?lerp(A[2],B[2],k):g[2])/10,(two?lerp(A[3],B[3],k):g[3])/10);q.grip.left=(g[4]||1)/10}}else q.grip=null;
  q.gripCD=u[11]/10;p.domainCD=u[12]/10;if(u[13]){q.msg=String(u[13]);q.msgTime=.3}else q.msgTime=0;
  q.events=(u[14]||[]).map(e=>({key:KEYS[e[0]],serial:e[1],t:e[2]/100+(n===a?late:0),len:e[3]/100||1,variant:e[4],hit:e[4],emp:!!e[5],mode:2})).filter(e=>e.key&&e.t<e.len);
  if(u[15])q.chanted={n:u[15][0],t:u[15][1]/100}
 }
 // the domain: a different room, so swap the floor under everyone
 const d=n.dm;
 if(!d){leaveHall(S);return}
 let D=S.domain;if(!D||D.clock!==d[10]/10){leaveHall(S);D=S.domain={clock:d[10]/10,origin:{x:0,z:0},marks:0}}
 Object.assign(D,{caster:S.P[d[0]],foes:d[1].map(i=>S.P[i]).filter(Boolean),phase:PHASE[d[2]]||'opening',age:d[3]/100+(n===a?late:0),marks:d[4],left:d[5]/10,next:d[6]/100,sov:!!d[8],broken:!!d[9]});
 if(d[7]&&!D.inside){D.inside=true;D.old={m:S.m,st:S.st};S.m=hall(S.m.home);S.st={br:[],pl:[]}}
}
export function leaveHall(S){const D=S.domain;if(!D)return;if(D.world)Object.assign(S,D.world);else if(D.old)Object.assign(S,D.old);S.domain=null}
// this device takes over running the match: fill in what only a host keeps
export function starTake(S){
 leaveHall(S);S.memory=[];S.nextSnap=0;S.traces=[];if(S.stop)S.stop.cuts=[];if(S.ownMap)renew(S);
 for(const p of S.stars||[]){const q=p.cos;if(!q)continue;q.beats=[];q.queue=[];q.chant=null;q.buffer=null;q.lock=0;q.request=0;q.msgTime=0;q.combo=q.comboEnd=0;if(q.well)q.well.life=1;if(q.stolen&&!S.skills[q.stolen.hero])q.stolen=null;if(q.grip)Object.assign(q.grip,{left:.05,reach:12,hit:{},age:1,h:p.h})}
}
