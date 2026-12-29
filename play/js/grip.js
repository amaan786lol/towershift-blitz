// Moving the arena while the fight goes on. Pure numbers: the same code runs on the host, on guests and without a screen.
// A piece is an island, a bridge, a pillar, a rock or a tree. Everything standing on an island comes with it.
import {MAPS,Nav,strip,sdIsle,sdStrip,clamp} from './maps.js';
const copy=o=>JSON.parse(JSON.stringify(o)),hyp=Math.hypot;
const LIST={isle:'isles',bridge:'bridges',wall:'solids',deco:'deco'};
export const KINDS=['isle','bridge','wall','deco'];
export function blocks(m){
 m.home=[null,m.towers.find(t=>t.home===1),m.towers.find(t=>t.home===2)];
 m.block=[...m.towers.map(t=>({x:t.x,z:t.z,r:t.home?2.25:1.85,shot:1,tower:1})),...m.deco.map(o=>({x:o.x,z:o.z,r:o.r,shot:o.k==='rock'?1:0})),
  ...m.gems.map(o=>({x:o.x,z:o.z,r:.75,shot:0})),...m.solids.map(o=>({x:o.x,z:o.z,r:o.r,shot:1}))]
}
// maps are shared by every match, so take a private copy before touching one
export function own(S){if(S.ownMap)return;S.ownMap=true;const nav=S.m;S.m=copy(nav);blocks(S.m)}
const centre=(t,o)=>t==='bridge'?[o.cx,o.cz]:[o.x,o.z];
export function links(m,t,i){
 const o=m[LIST[t]][i],l=[],pt=(q,x='x',z='z')=>l.push({q,x,z,x0:q[x],z0:q[z]});
 if(t==='bridge'){pt(o,'ax','az');pt(o,'bx','bz')}else pt(o);
 if(t==='isle'){
  const on=(x,z)=>sdIsle(o,x,z)<.18;
  for(const q of [...m.towers,...m.deco,...m.solids,...m.gems,...m.plates,...(m.chest?[m.chest]:[])])if(on(q.x,q.z))pt(q);
  for(const q of m.pads){if(on(q.x,q.z))pt(q);if(on(q.tx,q.tz))pt(q,'tx','tz')}
  for(const q of m.bridges){if(on(q.ax,q.az))pt(q,'ax','az');if(on(q.bx,q.bz))pt(q,'bx','bz')}
 }
 return l
}
export function place(S,G,dx,dz){
 const m=S.m;for(const l of G.links){l.q[l.x]=l.x0+dx;l.q[l.z]=l.z0+dz}
 for(const b of m.bridges)if(G.links.some(l=>l.q===b)){const {ax,az,bx,bz}=b;Object.assign(b,strip(ax,az,bx,bz,b.w,{kind:b.kind,arch:b.arch,link:b.link,sw:b.sw}))}
 G.dx=dx;G.dz=dz;blocks(m);
 S.T.forEach((t,i)=>{t.x=m.towers[i].x;t.z=m.towers[i].z})
}
export function begin(S,t,i){
 own(S);const o=S.m[LIST[t]]?.[i];if(!o)return null;const [x0,z0]=centre(t,o);
 return {t,i,x0,z0,dx:0,dz:0,r:t==='bridge'?o.hl:o.r||Math.max(o.w,o.d),links:links(S.m,t,i),o}
}
// what is he pointing at? Walk along his aim until something is there; look wider if there is nothing.
export function aimed(S,p,h){
 let span=null;const m=S.m,mine=m.isles.filter(o=>sdIsle(o,p.x,p.z)<.4),home=o=>m.towers.some(t=>t.home&&sdIsle(o,t.x,t.z)<1);
 for(const a of [0,.2,-.2,.45,-.45,.8,-.8,1.3,-1.3,2,-2,3.1]){
  const s=Math.sin(h+a),c=Math.cos(h+a);
  for(let d=3;d<34;d+=.8){
   const x=p.x+s*d,z=p.z+c*d;let i;
   if(d<15){i=m.solids.findIndex(o=>hyp(o.x-x,o.z-z)<o.r+.8);if(i>=0)return ['wall',i];i=m.deco.findIndex(o=>o.k==='rock'&&hyp(o.x-x,o.z-z)<o.r+.8);if(i>=0)return ['deco',i]}
   i=m.isles.findIndex(o=>!mine.includes(o)&&!home(o)&&sdIsle(o,x,z)<-.6);if(i>=0)return ['isle',i];
   if(!span&&!m.isles.some(o=>sdIsle(o,x,z)<0)){i=m.bridges.findIndex(o=>!o.sw&&sdStrip(o,x,z)<0&&sdStrip(o,p.x,p.z)>.5);if(i>=0)span=['bridge',i]}
  }
  if(span&&Math.abs(a)>.5)return span
 }
 // nothing solid nearby: a tree will do
 let best=-1,bd=26;m.deco.forEach((o,i)=>{const d=hyp(o.x-p.x,o.z-p.z);if(d<bd){bd=d;best=i}});return best<0?span:['deco',best]
}
export const onPiece=(G,x,z)=>G.t==='isle'?sdIsle(G.o,x,z)<.15:G.t==='bridge'?sdStrip(G.o,x,z)<.15:false;
// towers must keep a gap, or two capture rings would share one spot
const crowded=m=>{for(let i=0;i<m.towers.length;i++)for(let j=0;j<i;j++)if(hyp(m.towers[i].x-m.towers[j].x,m.towers[i].z-m.towers[j].z)<9.4)return true;return false};
// drag the piece towards a point at a steady pace; returns how far it moved
export function drag(S,G,tx,tz,dt,speed=20){
 const B=MAPS[S.map].bounds;let dx=clamp(tx,B[0]-12,B[2]+12)-G.x0-G.dx,dz=clamp(tz,B[1]-12,B[3]+12)-G.z0-G.dz;const l=hyp(dx,dz);if(l<.02)return [0,0];
 const k=Math.min(1,dt*speed/l,1-Math.exp(-6*dt)+.0001);dx*=k;dz*=k;
 const was=[G.dx,G.dz],ride=S.P.filter(p=>p.st==='alive'&&!p.jp&&onPiece(G,p.x,p.z)),tower=G.t==='isle'&&G.links.some(q=>S.m.towers.includes(q.q));
 place(S,G,was[0]+dx,was[1]+dz);if(tower&&crowded(S.m)){place(S,G,...was);return [0,0]}
 for(const p of ride){p.x+=dx;p.z+=dz}return [dx,dz]
}
export const renew=S=>{S.nav=new Nav(S.m)};
// ---- for guests: replay finished moves on a fresh copy of the arena ----
export function replay(S,ops){
 S.m=copy(MAPS[S.map]);S.ownMap=true;blocks(S.m);S.T.forEach((t,i)=>{t.x=S.m.towers[i].x;t.z=S.m.towers[i].z});
 for(const [t,i,dx,dz] of ops){const G=begin(S,KINDS[t],i);if(G)place(S,G,dx/10,dz/10)}
}
