// Shows pieces of the arena on the move. When he takes hold of one, it is lifted out of the arena into its own small
// model that can fly about freely; when he lets go, the arena is built again around it.
import {THREE as T} from './engine.js';
import {dropWorld} from './world.js';
import {blue,purple,pink,amber,white,phase} from './effects.js';
const {sin,cos,PI,max,min,hypot}=Math,tau=PI*2;
const parts=['towers','deco','solids','gems','plates','pads'];
const bare=m=>({...m,isles:[],bridges:[],towers:[],deco:[],solids:[],gems:[],plates:[],pads:[],plats:[],chest:null,lite:true});
export class Carry{
 constructor(view){this.v=view;this.held=new Map();this.n=0}
 // everything that is not in the air, and a way to look the right crystals and switches up in the match
 rest(S,all){
  const m=S.m,out=q=>all.some(G=>G.links.some(l=>l.q===q)),keep=k=>m[k].filter(q=>!out(q));
  const W=this.v.make({...m,isles:keep('isles'),bridges:keep('bridges'),towers:keep('towers'),deco:keep('deco'),solids:keep('solids'),gems:keep('gems'),plates:keep('plates'),pads:keep('pads').filter(p=>!out(p)),chest:m.chest&&!out(m.chest)?m.chest:null});
  const gi=m.gems.map((q,i)=>out(q)?-1:i).filter(i=>i>=0),bi=m.bridges.map((q,i)=>out(q)?-1:i).filter(i=>i>=0);
  W.pick=S=>({gem:gi.map(i=>S.gem[i]),st:{br:bi.map(i=>S.st.br[i]),pl:S.st.pl},chest:S.chest});return W
 }
 swap(W){const v=this.v,old=v.W;v.st.world(W);v.W=W;dropWorld(old)}
 lift(S,p,G){
  const v=this.v,m=S.m,on=q=>G.links.some(l=>l.q===q),g=new T.Group(),mini=bare(m);
  for(const k of parts)mini[k]=m[k].filter(on);if(m.chest&&on(m.chest))mini.chest=m.chest;
  if(G.t==='isle')mini.isles=[G.o];
  // pads and plates of a carried island ride with it; bridges stretch, so each one is its own model
  const main=v.make(mini,null,false),spans=[];g.add(main.g);
  for(const b of m.bridges.filter(on)){
   const W=v.make({...bare(m),bridges:[{...b}]},null,false),a=Math.atan2(b.ux,b.uz),outer=new T.Group(),turn=new T.Group();
   turn.rotation.y=-a;W.g.position.set(-b.ax,0,-b.az);turn.add(W.g);outer.add(turn);v.g.add(outer);spans.push({b,outer,W,len:b.hl,i:m.bridges.indexOf(b)})
  }
  v.g.add(g);const gi=m.gems.map((q,i)=>on(q)?i:-1).filter(i=>i>=0);
  return {G,g,main,spans,x:G.dx,z:G.dz,sx:G.dx,sz:G.dz,t:0,pick:S=>({gem:gi.map(i=>S.gem[i]),st:{br:[],pl:[]},chest:S.chest})}
 }
 free(h){h.g.removeFromParent();dropWorld(h.main);for(const s of h.spans){s.outer.removeFromParent();dropWorld(s.W)}if(h.G.o)h.G.o.up=0}
 tick(dt,S){
  const v=this.v,now=S.P.filter(p=>p.cos?.grip).map(p=>[p.id,p.cos.grip,p]),moves=(S.moves?.length||0);
  const same=now.length===this.held.size&&now.every(([id,G])=>this.held.get(id)?.G===G)&&moves===this.n;
  if(!same){
   for(const h of this.held.values())this.free(h);this.held.clear();this.n=moves;
   for(const [id,G,p] of now)this.held.set(id,this.lift(S,p,G));
   this.swap(now.length?this.rest(S,now.map(q=>q[1])):v.make(S.m));this.mini()
  }
  for(const h of this.held.values()){
   const G=h.G,k=1-Math.exp(-18*dt);h.t+=dt;h.x+=(G.dx-h.x)*k;h.z+=(G.dz-h.z)*k;
   const rise=min(1,h.t*3),up=(G.t==='isle'?.55:G.t==='bridge'?.9:2.6)*rise*rise*(3-2*rise)+.12*sin(h.t*2.3);h.up=up;G.o.up=G.t==='isle'?up:0;
   h.g.position.set(h.x-h.sx,up,h.z-h.sz);h.main.tick(dt,v.t,h.pick(S));
   if(G.t!=='isle'&&G.t!=='bridge'){h.g.position.set(0,0,0);h.main.g.position.set(-G.x0-h.sx,0,-G.z0-h.sz);h.g.position.set(G.x0+h.x,up,G.z0+h.z);h.g.rotation.y=h.t*.5}
   for(const s of h.spans){const b=s.b,far=G.t==='bridge';s.outer.position.set(b.ax,far?up:0,b.az);s.W.tick(dt,v.t,{gem:[],st:{br:[S.st.br[s.i]],pl:[]},chest:0});s.outer.rotation.y=Math.atan2(b.bx-b.ax,b.bz-b.az);s.outer.scale.z=max(.05,hypot(b.bx-b.ax,b.bz-b.az)/(2*s.len))}
   if((this.mT=(this.mT||0)-dt)<=0){this.mT=.12;this.mini()}
  }
  // towers are separate models: keep them on their island
  S.T.forEach((t,i)=>{const w=v.T?.[i];if(!w||!S.ownMap)return;let up=0;for(const h of this.held.values())if(h.G.t==='isle'&&h.G.links.some(l=>l.q===S.m.towers[i]))up=h.up;
   w.g.position.set(t.x,up,t.z);w.baseRing.position.set(t.x,.06+up,t.z)})
 }
 mini(){const h=globalThis.app?.hud;if(h)h.st=null}
 // threads of light from his open hand to the piece, and a halo of stars under it
 draw(f,S,time){
  for(const p of S.P){
   const G=p.cos?.grip;if(!G)continue;const h=this.held.get(p.id),v=this.v.H[p.id],x=G.x0+(h?.x??G.dx),z=G.z0+(h?.z??G.dz),y=(h?.up||0)+.3,r=min(G.r,11)+.6,k=min(1,(h?.t||0)*4);
   const hx=(v.x??p.x)+sin(v.hh||0)*1.6,hz=(v.z??p.z)+cos(v.hh||0)*1.6,L=hypot(x-hx,z-hz)||1;
   for(let j=0;j<5;j++){
    let last=[hx,3.6,hz];const a0=j*tau/5+time*.5,ex=x+sin(a0)*r*.8,ez=z+cos(a0)*r*.8;
    for(let i=1;i<=7;i++){const u=i/7,w=sin(u*PI)*(.9+.5*sin(time*3+j*2+u*5)),q=[hx+(ex-hx)*u+sin(a0)*w,3.6+(y-3.6)*u+w*1.2,hz+(ez-hz)*u+cos(a0)*w];f.link(last,q,.045*k*(1.3-u*.6),j%2?purple:amber,.75*k);last=q}
   }
   f.light(hx,3.6,hz,1.5*k,amber,k);
   for(let j=0;j<3;j++)f.ring(x,y-.75-j*.5,z,r*(1.02+.07*j),j===1?amber:purple,(.8-.2*j)*k,-PI/2,0,time*(j%2?-.7:.7),'hoop');
   for(let i=0;i<46;i++){const a=i*2.4+time*.6,q=(time*.5+phase(i))%1,d=r*(.75+.45*phase(i+7));f.spark(x+sin(a)*d,y-.3-3.4*q,z+cos(a)*d,.11*k*(1-q),i%4?i%2?purple:blue:amber,a,.2*k)}
  }
 }
 dispose(){for(const h of this.held.values())this.free(h);this.held.clear()}
}
