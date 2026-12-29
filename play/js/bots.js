// Bot brains. Each bot picks the most useful job for its team, walks there, and fights on the way.
import {hyp,clamp,angDiff,ground,TAU} from './maps.js';
import {KIT,ringOf} from './blitz.js';

const ROLE={rook:{def:16,run:-4,brave:.16},zip:{def:-10,run:16,brave:.34},patch:{def:10,run:0,brave:.26},nova:{def:0,run:-2,brave:.3,buddy:13},duck:{def:-2,run:6,brave:.24},ali:{def:0,run:4,brave:.26,buddy:7}};
Object.assign(ROLE,{flint:{def:5,run:2,brave:.3},echo:{def:5,run:2,brave:.3},moss:{def:5,run:2,brave:.3},ember:{def:5,run:2,brave:.3},rift:{def:4,run:3,brave:.27,buddy:9},frost:{def:9,run:0,brave:.25}});
const POKE={flint:7,echo:6,moss:8,ember:5,rook:2.5,zip:7.2,patch:6.4,nova:8.4,duck:6.2,ali:4.6,rift:7.4,frost:6.5};
ROLE.hush={def:2,run:4,brave:.12};POKE.hush=6;
import {units} from './foundry.js';
for(const u of Object.values(units)){
 ROLE[u.id]=ROLE[['rook','zip','nova','flint','echo'][u.i%5]];
 POKE[u.id]=u.kit.range*.62;
}
export class Brains{
  constructor(S){this.S=S;this.b=new Map()}
  step(dt){if(this.S.domain)return;for(const p of this.S.P)if(p.bot)this.think(p,dt)}
  mind(p){let b=this.b.get(p.id);if(!b){const R=this.S.R;b={goal:null,path:null,pi:0,tT:R()*.5,pT:0,sT:0,side:R()<.5?-1:1,stuck:0,lx:p.x,lz:p.z,cT:.4,off:R()*TAU,react:0,seen:-1,mood:R(),err:0,eT:0};this.b.set(p.id,b)}return b}
  think(p,dt){
    const S=this.S,I=p.in,b=this.mind(p),sk=S.skill[p.team],R=S.R;I.fire=0;I.ax=I.az=0;I.mx=I.mz=0;
    if(p.st!=='alive'||S.phase==='ready'||S.phase==='over'){b.path=null;b.goal=null;b.tT=0;return}
    if(p.jp){b.path=null;b.pT=0;return}
    b.tT-=dt;b.pT-=dt;b.cT-=dt;b.eT-=dt;
    if(b.tT<=0||!b.goal){b.tT=.55+R()*.6;const g=this.choose(p,b,sk);if(!b.goal||g.k!==b.goal.k||g.i!==b.goal.i){b.path=null;b.pT=0}b.goal=g}
    // nearest rival that matters
    let foe=null,fd=15;for(const e of S.P)if(e.team!==p.team&&e.st==='alive'&&e.inv<=0){const d=hyp(e.x-p.x,e.z-p.z)-(e.hp/e.max<.35?2:0);if(d<fd){fd=d;foe=e}}
    if(foe&&b.seen!==foe.id){b.seen=foe.id;b.react=.12+(1-sk)*.5}b.react-=dt;
    const G=b.goal,gx=G.x,gz=G.z,gd=hyp(gx-p.x,gz-p.z),at=gd<G.r,K=KIT[p.hero],rng=K.range;
    let mx=0,mz=0,want=1;
    if(at){ // hold the ring: circle, strafe, keep a nice distance
      b.path=null;b.sT-=dt;if(b.sT<=0){b.sT=.5+R()*.9;if(R()<.45)b.side*=-1}
      const a=Math.atan2(p.x-gx,p.z-gz)+b.side*.5,rr=Math.min(G.r*.72,G.min||3.6),tx=gx+Math.sin(a)*rr,tz=gz+Math.cos(a)*rr;mx=tx-p.x;mz=tz-p.z;want=foe&&fd<rng+2?1:.55;
      if(foe&&fd<rng+3){const keep=POKE[p.hero],dx=foe.x-p.x,dz=foe.z-p.z,q=fd<keep-1?-1:fd>keep+1.2?1:0,l=fd||1,nx=p.x+(dx/l*q+dz/l*b.side*.8)*1.6,nz=p.z+(dz/l*q-dx/l*b.side*.8)*1.6;if(hyp(nx-gx,nz-gz)<G.r-.4){mx=nx-p.x;mz=nz-p.z}}
    }else{
      if(!b.path||b.pT<=0){b.pT=1.1+R()*.8;const wk=S.W.length?(x,z)=>{for(const w of S.W)if(w.team!==p.team&&w.k==='wall'&&hyp(w.x-x,w.z-z)<2.3)return true;return false}:null;let q=S.nav.path(p.x,p.z,gx,gz,S.st,wk,b.mood<.62);if(!q&&wk)q=S.nav.path(p.x,p.z,gx,gz,S.st,null,b.mood<.62);b.path=q;b.pi=0}
      if(b.path&&b.pi<b.path.length){let w=b.path[b.pi];if(hyp(w[0]-p.x,w[1]-p.z)<(b.path.hop?.7:1.15)&&b.pi<b.path.length-1)w=b.path[++b.pi];mx=w[0]-p.x;mz=w[1]-p.z}else{mx=gx-p.x;mz=gz-p.z}
      if(foe&&fd<rng+1&&G.k!=='flee'&&G.k!=='sneak'){const fight=p.hp/p.max>.45&&(p.hero==='rook'?fd<7:fd<6);if(fight){const keep=POKE[p.hero],dx=foe.x-p.x,dz=foe.z-p.z,l=fd||1,q=fd<keep-1?-.9:fd>keep+1?1:0;b.sT-=dt;if(b.sT<=0){b.sT=.4+R()*.8;b.side*=R()<.5?-1:1}const m=hyp(mx,mz)||1,fx=dx/l*q+dz/l*b.side*.7,fz=dz/l*q-dx/l*b.side*.7,wt=foe.hp/foe.max<.5||p.hero==='rook'?.8:.6;mx=mx/m*(1-wt)+fx*wt;mz=mz/m*(1-wt)+fz*wt}}
    }
    // side-step shots
    if(sk>.35&&S.S.length)for(const s of S.S)if(s.team!==p.team&&s.k!=='rain'){const dx=p.x-s.x,dz=p.z-s.z,l=hyp(s.vx,s.vz);if(l<1)continue;const u=(dx*s.vx+dz*s.vz)/l,v=(dx*s.vz-dz*s.vx)/l;if(u>0&&u<7&&Math.abs(v)<1.2&&R()<sk*.5){const q=v>=0?1:-1,m=hyp(mx,mz)||1;mx=mx/m+s.vz/l*q*1.1;mz=mz/m-s.vx/l*q*1.1;break}}
    // give team-mates elbow room
    for(const a of S.P)if(a!==p&&a.team===p.team&&a.st==='alive'){const dx=p.x-a.x,dz=p.z-a.z,d=hyp(dx,dz);if(d<1.7&&d>.01){const m=hyp(mx,mz)||1;mx=mx/m+dx/d*.45;mz=mz/m+dz/d*.45}}
    const ml=hyp(mx,mz)||1;I.mx=mx/ml*want;I.mz=mz/ml*want;
    // stuck? wiggle, then re-plan, then break the wall in front
    if(!at){if(hyp(p.x-b.lx,p.z-b.lz)>.7){b.lx=p.x;b.lz=p.z;b.stuck=0}else if((b.stuck+=dt)>.7){const a=R()*TAU;I.mx=Math.sin(a);I.mz=Math.cos(a);if(b.stuck>1.1){b.stuck=0;b.path=null;b.pT=0}}}
    // shoot
    let tgt=foe&&fd<rng*(p.hero==='rook'?1.02:.96)&&b.react<=0?foe:null;
    if(!tgt&&b.stuck>.4)for(const w of S.W)if(w.team!==p.team&&hyp(w.x-p.x,w.z-p.z)<rng)tgt=w;
    if(!tgt)for(const w of S.W)if(w.team!==p.team&&w.k==='turret'&&hyp(w.x-p.x,w.z-p.z)<rng)tgt=w;
    const H=S.T[S.home[3-p.team]];if(!tgt&&S.t>45&&hyp(H.x-p.x,H.z-p.z)<rng*.9&&G.i===H.i)tgt=H;
    if(tgt){if(b.eT<=0){b.eT=.35;b.err=(R()-.5)*(1-sk)*.62}const d=hyp(tgt.x-p.x,tgt.z-p.z),sp={hush:30,zip:31,flint:32,echo:20,moss:21,ember:23,patch:18,nova:17,duck:15,ali:19,rift:25,frost:22}[p.hero]||60,l=d/sp*clamp(sk*1.15,.2,1),a=Math.atan2(tgt.x+(tgt.vx||0)*l-p.x,tgt.z+(tgt.vz||0)*l-p.z)+b.err;I.ax=Math.sin(a);I.az=Math.cos(a);I.fire=R()<.55+sk*.45?1:0}
    if(b.cT<=0){b.cT=.22+(1-sk)*.5;this.skills(p,b,foe,fd,at,sk)}
  }
  safe(p,h,d){const S=this.S,x=p.x+Math.sin(h)*d,z=p.z+Math.cos(h)*d;return ground(S.m,S.st,x,z,.2).d<-.6}
  skills(p,b,foe,fd,at,sk){const S=this.S,I=p.in,hp=p.hp/p.max,R=S.R;if(R()>.45+sk*.55)return;
    let near=0;for(const e of S.P)if(e.team!==p.team&&e.st==='alive'&&e.inv<=0&&hyp(e.x-p.x,e.z-p.z)<6.5)near++;let pals=0;for(const e of S.P)if(e.team===p.team&&e!==p&&e.st==='alive'&&hyp(e.x-p.x,e.z-p.z)<9)pals++;
    const u=units[p.hero];
    if(u){
      const aid=u.i%5===2&&S.P.some(a=>a.team===p.team&&a.st==='alive'&&a.hp<a.max*.65&&hyp(a.x-p.x,a.z-p.z)<8);
      if(p.ult>=100&&S.live()&&(aid||near||fd<9&&foe))I.ul=1;
      if(p.ab<=0&&!S.mut.noab&&(aid||foe&&fd<9)){
        if(u.a!==0||this.safe(p,Math.atan2(I.ax,I.az),7))I.ab=1;
      }
      return
    }
    if(p.ult>=100&&S.live()){const big=near>=2||near===1&&foe&&(foe.hp/foe.max>.4||at||R()<.12);
      if(p.hero==='rook'&&foe&&fd<9&&big||p.hero==='zip'&&(foe&&fd<9||b.path&&R()<.1)||p.hero==='patch'&&at||p.hero==='nova'&&foe&&fd<11&&(near>=2||at||R()<.15)||(['rift','frost','ember','moss','echo','flint'].includes(p.hero))&&near>=1||p.hero==='duck'&&near>=1||p.hero==='ali'&&(S.P.some(a=>a.team===p.team&&a.st==='alive'&&a.hp/a.max<.5)&&near>=1||R()<.03)){I.ul=1;return}}
    if(p.ab>0||S.mut.noab)return;const mvH=Math.atan2(I.mx,I.mz);
    if(p.hero==='rook'){if(foe&&(fd<8.5&&fd>3.2||hp<.6&&fd<9))I.ab=1}
    else if(p.hero==='zip'){if(b.goal.k==='flee'||hp<.35&&foe&&fd<6){if(this.safe(p,mvH,8.4))I.ab=1}else if(!at&&b.path&&this.safe(p,mvH,8.4)&&hyp(b.goal.x-p.x,b.goal.z-p.z)>10&&b.path[b.pi]&&hyp(b.path[b.pi][0]-p.x,b.path[b.pi][1]-p.z)>5)I.ab=1;else if(foe&&fd<7&&R()<.25*sk&&this.safe(p,Math.atan2(foe.x-p.x,foe.z-p.z),8.4)){const h=Math.atan2(foe.x-p.x,foe.z-p.z);I.mx=Math.sin(h);I.mz=Math.cos(h);I.ab=1}}
    else if(p.hero==='patch'){if(foe&&fd>3.4&&fd<11&&(at||hp<.5)){I.ax=foe.x-p.x;I.az=foe.z-p.z;I.ab=1}}
    else if(p.hero==='nova'){if(foe&&fd<11&&(hp<.8||S.P.some(a=>a.team===p.team&&a.st==='alive'&&a.hp/a.max<.75&&hyp(a.x-p.x,a.z-p.z)<9)))I.ab=1}
    else if(p.hero==='duck'){if(foe&&fd>1.5&&fd<9){const h=Math.atan2(foe.x-p.x,foe.z-p.z);if(this.safe(p,h,fd+4)&&this.safe(p,h,13)){I.ax=Math.sin(h);I.az=Math.cos(h);I.ab=1}}}
    else if(p.hero==='ali'){if(near>=1&&fd<4.8)I.ab=1}else if(['rift','frost','ember','moss','echo','flint'].includes(p.hero)){if(foe&&fd<9)I.ab=1}}
  choose(p,b,sk){const S=this.S,R=S.R,role=ROLE[p.hero],hp=p.hp/p.max,noise=()=>(R()-.5)*(26-sk*14);
    const go=(k,i,x,z,r,min)=>({k,i,x,z,r,min}),tw=t=>go('tower',t.i,t.x,t.z,ringOf(t)-.5,t.home?4.4:3.7);
    if(p.boss){const court=S.T.find(t=>!t.home&&Math.abs(t.x)<1);if(court)return tw(court)}
    if(S.guardian&&p.team===1&&S.guardian.st==='alive'&&S.t>18&&hp>.45){const king=S.guardian;return go('guardian',king.id,king.x,king.z,6,3)}
    if(S.realm==='heat'&&p.team===1){const heaters=S.T.filter(t=>t.type==='work'&&t.own!==1);if(heaters.length)return tw(heaters.sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0]);}
    let foes=0;for(const e of S.P)if(e.team!==p.team&&e.st==='alive'&&hyp(e.x-p.x,e.z-p.z)<8)foes++;
    if(hp<role.brave&&foes&&S.left>12){let best=null,bd=1e9;for(const t of S.T)if(t.own===p.team&&t.n[3-p.team]===0){const d=hyp(t.x-p.x,t.z-p.z)-(t.type==='work'?14:0);if(d<bd){bd=d;best=t}}if(best)return go('flee',best.i,best.x,best.z,ringOf(best)-.5,3.7)}
    // squad call from a human team-mate
    const o=S.order[p.team];if(o){const c=S.P[o.by],mates=S.P.filter(a=>a.bot&&a.team===p.team&&a.st==='alive').sort((x,y)=>hyp(x.x-c.x,x.z-c.z)-hyp(y.x-c.x,y.z-c.z)||x.id-y.id),rank=mates.indexOf(p),need=o.k===1?2:o.k===2?2:o.k===3?3:4;if(rank>=0&&rank<need){if(!o.ack?.[p.id]){(o.ack??={})[p.id]=1;S.ev('ack',p.id)}if(o.k===2&&c.st==='alive')return go('help',c.id,c.x,c.z,4.5,2.6);return tw(S.T[o.tw])}}
    if(p.ult<100||hp<.6)for(let i=0;i<S.gem.length;i++)if(S.gem[i]<=0){const g=S.m.gems[i],d=hyp(g.x-p.x,g.z-p.z);if(d<(hp<.6?15:9)&&!foes)return go('gem',i,g.x,g.z,.9,.2)}
    let best=null,bs=-1e9;const a=S.held(p.team),c=S.held(3-p.team),late=S.left<45;
    for(const t of S.T){const d=hyp(t.x-p.x,t.z-p.z),mine=t.own===p.team,E=t.n[3-p.team];let pals=0,near=0;for(const q of S.P)if(q!==p&&q.team===p.team&&q.st==='alive'){const g=this.b.get(q.id)?.goal;if(q.bot?g&&g.k==='tower'&&g.i===t.i:hyp(q.x-t.x,q.z-t.z)<8)pals++;if(hyp(q.x-t.x,q.z-t.z)<9)near++}
      let v=noise()-d*(.95-role.run*.012);
      if(t.home&&t.home!==p.team){if(S.t<40)continue;v+=18+(E===0&&hyp(t.x-p.x,t.z-p.z)<70?18:0)+(1000-t.hp)*.05+(a<c?16:0)+(late?a<=c?30:-10:0)+role.run*.8-role.def*.6-pals*9;if(b.mood>.8)v+=16}
      else if(t.home){const thr=S.P.filter(e=>e.team!==p.team&&e.st==='alive'&&hyp(e.x-t.x,e.z-t.z)<23).length;v+=thr?50+(1000-t.hp)*.07+thr*10:-30;v+=role.def-pals*(thr>1?8:22)}
      else if(mine){const hot=E>0||Math.abs(t.v)<96;v+=hot?52:4+role.def*.8;v-=pals*(hot?14:26);if(late&&a>=c)v+=12}
      else{v+=t.own?57:60;v+=(E===0?role.run:role.def*.3)-pals*(E>pals?9:21)+(role.buddy||0)*Math.min(2,near)*.6;if(S.t<9)v-=pals*14}
      if(v>bs){bs=v;best=t}}
    b.mood+=(R()-.5)*.24;b.mood=clamp(b.mood,0,1);return tw(best||S.T[0])}
}
export const BOT_NAMES=['Bolt','Pixel','Turbo','Comet','Waffles','Sprocket','Gizmo','Rocket','Nugget','Zappy','Biscuit','Orbit','Jet','Pogo','Marble','Dash','Toaster','Sparky','Mango','Domino','Blip','Cosmo','Ziggy','Noodle','Widget','Echo','Tango','Pebble','Rumble','Flick'];
