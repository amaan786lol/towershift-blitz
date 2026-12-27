// Turns a running match into small snapshots and back again. Pure logic: no screen and no network in here.
import {clamp,hyp,lerp,angDiff,platPos,gatePos,ground} from './maps.js';
import {KIT} from './blitz.js';
import {PART,HULL} from './rally.js';
import {reserved} from './foundry.js';
export const HID=['rook','zip','patch','nova','duck','ali','rift','frost','ember','moss','echo','flint'],HUL=['duck','cart','siege'],PID=Object.keys(PART);
const SK=['bolt','wrench','orb','bub','wave','twr','tur','rain','spark'],SR=[.32,.62,.58,.5,.8,.45,.34,1.9,1.1],SP=[31,19,17.5,14.5,19,22,27,0,0],MINE={bolt:1,wrench:1,orb:1,bub:1,wave:1},WK=['wall','turret','well'],PH=['ready','play','sudden','over'],WHY=['','time','sudden','kos','home','draw'];
const EV=['go','final','ten','sudden','end','bron','brwarn','broff','spawn','call','ack','pad','land','gem','chest','ko','atk','guard','dash','wall','shield','tub','bass','gslam','slam','ult','heal','pop','hit','break','alarm','stand','open','cap','neu','contest','twr','tfire','splat','fizz','double','rush','drone','offer','part','jump','bonk','gate','scat','ram','block','wreck','fire','get'],EI=Object.fromEntries(EV.map((k,i)=>[k,i]));
const SMALL=new Set(['fizz','tfire','heal','splat','get','fire','land']); // dropped first when space is short
const r=Math.round,N=(v,a=-1e6,b=1e6)=>{v=+v;return v>=a?v<=b?v:b:v<a?a:0},b2=v=>v?1:0;
const C62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',D62=Object.fromEntries([...C62].map((c,i)=>[c,i])),e2=v=>{v=clamp(r(v),0,3843);return C62[v/62|0]+C62[v%62]},d2=(s,i)=>(D62[s[i]]||0)*62+(D62[s[i+1]]||0);
const MINE_EV=new Set(['atk','fizz','dash','pad','land','tub']);
const evOut=e=>{const o=[e[0],EI[e[1]]];for(let i=2;i<Math.min(e.length,7);i++){let v=e[i];if(typeof v==='string')v=e[1]==='end'?WHY.indexOf(v):e[1]==='part'?PID.indexOf(v):0;o.push(typeof v==='boolean'?b2(v):Math.abs(v)>=100?r(v):r(v*10)/10)}while(o.length>2&&o.at(-1)===0&&o[1]!==EI.end)o.pop();return o};
const evIn=o=>{const k=EV[o[1]];if(!k)return null;const e=[N(o[0],0,1e9),k];for(let i=2;i<7;i++)e.push(N(o[i]));if(k==='end')e[3]=WHY[e[3]]||'';if(k==='part')e[3]=PID[e[3]]||'keep';return e};

/* ---------- the host's side ---------- */
export class HostSide{
  constructor(S){this.S=S;this.L=S.kind==='rally'?S.F:S.P;this.r={}}
  // a guest's controls: [seq,mx,mz,fire,ax,az,abN,abA,ulN,ulA,callN,callK,boost,pickN,pickK]
  input(seat,i){const S=this.S,p=this.L[seat];if(!p||!p.peer||!Array.isArray(i))return;const q=this.r[seat]??={s:-1,ab:i[6],ul:i[8],ca:i[10],pi:i[13],at:S.t};if(i[0]===q.s)return;q.s=N(i[0],0,1e9);q.at=S.t;p.bot=false;const I=p.in;I.mx=N(i[1],-100,100)/100;I.mz=N(i[2],-100,100)/100;const l=hyp(I.mx,I.mz);if(l>1){I.mx/=l;I.mz/=l}
    if(S.kind==='rally'){I.bo=b2(i[12]);if(i[13]!==q.pi){q.pi=i[13];I.pick=N(i[14],0,2)|0}}else{I.fire=b2(i[3]);if(!I.ab&&!I.ul){I.ax=N(i[4],-100,100)/100;I.az=N(i[5],-100,100)/100}const one=(n,a,k)=>{if(i[n]!==q[k]){q[k]=i[n];I[k]=1;const h=+i[a];if(h>-900&&h<900){if(k==='ab'&&p.hero==='zip')I.dh=h/100;else{I.ax=Math.sin(h/100);I.az=Math.cos(h/100)}}else I.ax=I.az=0}};one(6,7,'ab');one(8,9,'ul')}
    if(i[10]!==q.ca){q.ca=i[10];I.call=clamp(N(i[11],1,4)|0,1,4)}}
  // nobody heard from for a while: stop them, then let a bot play until they are back
  away(mine,gone){const S=this.S;this.L.forEach((p,k)=>{if(!p.peer||k===mine)return;const q=this.r[k],d=S.t-(q?q.at:Math.max(0,this.t0??=S.t)+2);if(gone?.(k)||d>5){p.bot=!reserved(p.hero);if(!p.bot)p.in={mx:0,mz:0,fire:0,ab:0,ul:0,ax:0,az:0,bo:0,pick:-1,call:0}}else if(d>1&&!p.bot){p.in.mx=p.in.mz=p.in.fire=0;p.in.bo=0}})}
  forget(seat){delete this.r[seat]}
  // one snapshot, kept under `max` bytes of JSON
  snap(max=3000){const S=this.S,R=S.kind==='rally',o={T:r(S.t*1000),h:PH.indexOf(S.phase),l:r(S.left*10)},ak=[];for(const s in this.r)if(this.L[s].peer)ak.push([+s,this.r[s].s,r((S.t-this.r[s].at)*1000)]);if(ak.length)o.a=ak;
    if(R){o.f=S.F.map(f=>[r(f.x*20),r(f.z*20),r(f.y*10),r(f.h*100)%628,r((f.v||0)*10),r(f.steer*10),r(f.hp),r(f.cr),b2(f.st==='alive')|b2(f.bo)<<1|b2(f.stun>0)<<2|b2(f.inv>0)<<3|clamp(f.dr,0,3)<<4,r(f.boost),PID.map(k=>f.parts[k]||0).join(''),r(f.xp/f.need*100),r(f.rt*10),r(f.vx*10),r(f.vz*10),r((f.aim||0)*20),f.offer&&f.peer?[...f.offer.map(k=>PID.indexOf(k)),r(f.oT*10),f.oN]:0,f.lv,f.kd,f.rams]);let c='';for(const q of S.C.slice(0,150))c+=e2(q.id%3844)+e2((q.x+61)*31)+e2((q.z+61)*31)+(q.v>=4?'5':q.old?'o':'1');o.c=c;o.s=S.S.slice(0,24).map(s=>[s.id%1000,r(s.x*10),r(s.z*10),r(s.h*50),s.by])}
    else{o.p=S.P.map(p=>{const a=[r(p.x*20),r(p.z*20),r(p.y*10),r(angDiff(0,p.h)*50),r(p.hp),(p.st==='alive'?0:p.st==='dead'?1:2)|b2(p.jp)<<2|b2(p.guard>0)<<3|b2(p.stun>0)<<4|b2(p.slow>0)<<5|b2(p.haste>0)<<6|b2(p.over>0)<<7|b2(p.amp>0)<<8|b2(p.tub>0)<<9|b2(p.inv>0)<<10|b2(p.storm>0)<<11|b2(p.dt>0)<<12|b2(p.slamT&&p.jp)<<13,Math.floor(p.ult),r(p.ab*10),r(p.sh),r(p.vx*10),r(p.vz*10),p.st==='alive'?0:r(p.rt*10)];if(p.slamT&&p.jp)a.push(r(p.tx*10),r(p.tz*10),r(p.jt/p.jT*100));return a});
      o.t=S.T.map(t=>[t.own,r(t.home?t.hp:t.v),t.n[1],t.n[2],b2(t.ls>S.t)]);o.w=S.W.slice(0,14).map(w=>[w.id%1000,WK.indexOf(w.k),r(w.x*10),r(w.z*10),r(angDiff(0,w.h)*50),r(w.hp),w.max,w.team,r(w.life*10)]);o.s=S.S.slice(-30).map(s=>[s.id%1000,SK.indexOf(s.k),r(s.x*10),r(s.z*10),r(angDiff(0,s.h)*50),s.by,...(s.k==='wave'||s.k==='orb'?[r(s.r*10)]:s.k==='rain'?[r(s.life*100)]:[])]);
      if(S.st.br.some(b=>b>0))o.b=S.st.br.map(b=>r(b*10));o.g=S.gem.reduce((a,g,i)=>a|(g>0?1<<i:0),0);o.k=S.chest?1:0}
    if(S.phase==='over'){o.W=[S.win,WHY.indexOf(S.why)];if(!R)o.z=S.P.map(p=>[p.k,p.d,p.as,p.cap,p.def,r(p.dmg/10),r(p.heal/10),p.gems,p.uu||0])}
    const t0=S.t-.45;for(;(this.evT??=[]).length&&this.evT[0][0]<t0;)this.evT.shift();for(const e of S.E)if(e[0]>(this.seen||0)&&EI[e[1]]!==undefined)this.evT.push([S.t,evOut(e),e[1]]);this.seen=S.en;let ev=this.evT;o.e=ev.map(e=>e[1]);let n=JSON.stringify(o).length;if(n>max){ev=ev.filter(e=>!SMALL.has(e[2]));o.e=ev.map(e=>e[1]);n=JSON.stringify(o).length}while(n>max&&o.s?.length>6){o.s=o.s.slice(-(o.s.length*.6|0));n=JSON.stringify(o).length}while(n>max&&o.e.length>4){o.e=o.e.slice(-(o.e.length*.6|0));n=JSON.stringify(o).length}if(n>max&&o.c)o.c=o.c.slice(0,560);this.size=n;return o}
}

/* ---------- a guest's side: replays the host's match a moment later, and moves its own player at once ---------- */
export class Mirror{
  constructor(S,me){this.S=S;this.me=me;this.R=S.kind==='rally';this.L=this.R?S.F:S.P;this.B=[];this.seen=0;this.loc=[];this.own=[];this.hist=[];this.sent=[];this.delay=.12;this.dl=.12;this.gap=.05;this.done=null;this.sh={};this.cy=new Map();this.dash=0;this.dashT=-9;this.tubD=2;this.pad=null;this.tubE=0;this.rtt=.15;this.over={hurt:()=>1,dent:()=>{},mend:()=>{},chip:()=>false,scatter:()=>{},fall:()=>{},boom:()=>{},ev:(...a)=>{if(MINE_EV.has(a[0]))this.loc.push([0,...a])}};Object.assign(S,this.over)}
  // hand the match back so this device can run it for everyone
  release(){for(const k in this.over)delete this.S[k];const S=this.S;S.en=this.seen+400;S.E=[];S.uid=(S.uid||1)+2000;S.S=[];
    if(this.R){for(const f of S.F){f.xp=(f.xpK||0)*f.need;f.due=0;f.offer=null;f.vy=0;f.ox=f.oz=0;f.in={mx:0,mz:0,bo:0,pick:-1,call:0}}for(const c of S.C)c.vx=c.vz=0;S.rk=0}
    else{S.sd=S.left;for(const p of S.P){p.kx=p.kz=0;p.rgT=2;p.ox=p.oz=0;p.slamT=0;p.shT=p.sh>0?3:0;p.hurtBy={};p.fv=8;if(p.st==='alive'&&p.jp){const g=ground(S.m,S.st,p.x,p.z,.3);p.x=g.x;p.z=g.z;p.y=0}p.jp=0;p.in={mx:0,mz:0,fire:0,ax:0,az:0,ab:0,ul:0,call:0}}for(const w of S.W){w.by??=S.P.findIndex(p=>p.team===w.team);w.cd??=.5}for(const t of S.T)t.con=0}return S}
  // a different device is running the match now
  rehost(){this.B=[];this.off=undefined;this.rt=undefined;this.done=null;this.sent=[];this.hist.length=0;this.pad=null}
  push(o,now){if(!o||typeof o.T!=='number')return;const T=o.T/1000,l=this.B.at(-1);if(l&&T<=l.T)return;const off=now-T;if(this.off===undefined)this.off=off;else this.off=off<this.off?lerp(this.off,off,.5):this.off+(off-this.off)*.012;if(l){const g=clamp(T-l.T,.01,.5);this.gap+=(g-this.gap)*.08}const late=off-this.off;this.jit=Math.max(late,(this.jit||0)*.985);this.dl+=(clamp(this.gap*1.25+this.jit*1.05+.012,.06,.38)-this.dl)*.06;this.B.push({T,o,at:now});if(this.B.length>40)this.B.shift();this.reconcile(o,now)}
  // compare where the host had me with where I was at that moment, and close the gap softly
  reconcile(o,now){const a=o.a?.find(x=>x[0]===this.me),b=(this.R?o.f:o.p)?.[this.me];if(!a||!b)return;const s=this.sent.find(q=>q[0]===a[1]);if(!s)return;const T=s[1]+N(a[2],0,3000)/1000;this.rtt+=(clamp(now-T,.01,1.5)-this.rtt)*.1;if(this.pad&&!this.R&&b[5]>>2&1)this.pad.ok=1;if(!this.free||this.pad||T>this.dashT-.06&&T<this.dashT+.34)return;const h=this.at(T);if(!h)return;let ex=b[0]/20-h[0],ez=b[1]/20-h[1];const d=hyp(ex,ez);this.err=d;if(d<.05)return;const k=d>(this.R?9:5)?1:d>1.6?.34:.2;ex*=k;ez*=k;const p=this.L[this.me];this.shift(p,p.x+ex,p.z+ez);let eh=0;if(this.R){eh=angDiff(h[2],b[3]/100)*.2;if(Math.abs(eh)<.5)p.h+=eh}for(const q of this.hist){q[1]+=ex;q[2]+=ez;if(this.R)q[3]+=eh}}
  // move my player without a visible jump: the picture catches up over a few frames
  shift(p,x,z){const dx=p.x-x+(p.ox||0),dz=p.z-z+(p.oz||0);p.x=x;p.z=z;if(dx*dx+dz*dz<50){p.ox=dx;p.oz=dz}else p.ox=p.oz=0}
  ease(p,dt){const f=Math.exp(-9.5*dt);p.ox=(p.ox||0)*f;p.oz=(p.oz||0)*f}
  at(t){const H=this.hist;for(let i=H.length-1;i>0;i--)if(H[i-1][0]<=t){const a=H[i-1],b=H[i],k=clamp((t-a[0])/((b[0]-a[0])||1),0,1);return[lerp(a[1],b[1],k),lerp(a[2],b[2],k),a[3]+angDiff(a[3],b[3])*k]}return null}
  get stale(){return this.B.length?this.lastNow-this.B.at(-1).at:9}
  /* one frame: returns the events to show, oldest first */
  frame(dt,now,I){this.lastNow=now;const out=[],S=this.S,B=this.B;if(!B.length)return out;this.rt=Math.min(Math.max((this.rt??-9)+dt*.5,now-this.off-this.dl),B.at(-1).T+.12);if(this.rt<B[0].T)this.rt=B[0].T;const t=this.rt;let i=B.length-1;while(i>0&&B[i].T>t)i--;const a=B[i],b=B[i+1]||a,k=b===a?0:clamp((t-a.T)/(b.T-a.T),0,1);
    if(a!==this.done){for(const s of B){if(this.done&&s.T<=this.done.T||s.T>a.T)continue;for(const e of s.o.e||[]){if(!(e[0]>this.seen))continue;this.seen=e[0];const q=evIn(e);if(q)out.push(q)}}this.done=a}
    while(B.length>2&&B[1]===a)B.shift();
    S.t=t;S.left=lerp(a.o.l,b.o.l,k)/10;S.phase=PH[N(a.o.h,0,3)];if(a.o.W){S.win=N(a.o.W[0],0,9);S.why=WHY[a.o.W[1]]||''}
    if(this.R)this.rally(a.o,b.o,k,dt,now,I);else this.blitz(a.o,b.o,k,dt,now,I,a.T);
    const keep=[];for(const e of out)if(this.fix(e))keep.push(e);for(const e of this.loc)keep.push(e);this.loc.length=0;return keep}
  // small side effects some events have on the copy; false hides an event I already showed
  fix(e){const [,k,a,b,c,,f]=e,L=this.L,me=this.me;if(k==='call'&&L[a]){L[a].callK=clamp(b,1,4);L[a].callT=2.4}if(k==='atk'||k==='dash')return a!==me;if(k==='tub')return a!==me||!(this.tubE>0);if(k==='pad'||k==='land')return a!==me||!this.pad;if(k==='fizz')return this.R||f!==me;if(k==='hit'&&c===me&&L[me].hits!==undefined)L[me].hits++;if(k==='twr'&&this.S.T?.[a]){const t=this.S.T[a];let bd=13;for(const p of this.S.P)if(p.team!==t.own&&p.st==='alive'){const d=hyp(p.x-t.x,p.z-t.z);if(d<bd){bd=d;t.ah=Math.atan2(p.x-t.x,p.z-t.z)}}}return true}
  blitz(a,b,k,dt,now,I,Ta){const S=this.S,me=this.me,n=k>.5?b:a;for(let i=0;i<S.P.length;i++){const p=S.P[i],u=a.p?.[i],v=b.p?.[i]||u;if(!u)continue;const d=n.p?.[i]||u,f=N(d[5],0,65535),st=['alive','dead','fall'][f&3]||'alive',mine=i===me,tp=Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1])>130,x=tp?d[0]/20:lerp(u[0],v[0],k)/20,z=tp?d[1]/20:lerp(u[1],v[1],k)/20,h=u[3]/50+angDiff(u[3]/50,v[3]/50)*k;
      const was=p.st;p.st=st;p.hp=N(d[4],0,9999);p.ult=N(d[6],0,100);if(!(mine&&this.dash>now))p.ab=N(d[7],0,200)/10;p.sh=N(d[8],0,2000);p.rt=N(d[11],0,200)/10;for(const [q,s,w] of[['guard',3,1],['stun',4,.2],['slow',5,.3],['haste',6,1],['over',7,1],['amp',8,1],['tub',9,1],['inv',10,1],['storm',11,1]])if(!mine||q!=='tub')p[q]=f>>s&1?w:0;const jp=f>>2&1;p.slamT=f>>13&1;if(p.slamT){p.tx=N(d[12])/10;p.tz=N(d[13])/10;p.jT=1;p.jt=N(d[14],0,100)/100}
      if(p.callT>0)p.callT-=dt;p.uy=lerp(u[2],v[2],k)/10;
      if(!mine){p.x=x;p.z=z;p.y=p.uy;p.h=h;p.vx=N(d[9])/10;p.vz=N(d[10])/10;p.jp=jp;p.dt=f>>12&1;p.aimT=0;continue}
      // my own player: moves at once here, then is nudged towards what the host says
      p.aimT=Math.max(0,p.aimT-dt);this.ease(p,dt);const L=this.B.at(-1).o.p?.[me],lf=L?N(L[5]):f,pad=this.pad;if(pad&&(now>pad.end||!pad.ok&&now>pad.t+this.rtt+.35)){this.pad=null;if(!pad.ok)p.jp=0}
      const tub=now<this.tubE||(lf>>9&1);if(now<this.tubE&&now>this.tubE-this.tubD+this.rtt+.3&&!(lf>>9&1))this.tubE=0;p.tub=tub?1:0;
      const free=st==='alive'&&!(lf&3)&&(!!this.pad||!jp&&!(lf>>2&1))&&S.phase!=='over';
      if(!free){if(this.free&&was==='alive'&&st==='alive')this.shift(p,x,z);else{p.x=x;p.z=z;if(was!=='alive'||st!=='alive')p.ox=p.oz=0}p.y=p.uy;p.h=h;p.vx=N(d[9])/10;p.vz=N(d[10])/10;p.dt=0;p.jp=jp;this.hist.length=0;this.tubE=0}
      else if(was!=='alive'||!this.free){p.x=x;p.z=z;p.h=h;p.jp=0;p.vx=N(d[9])/10;p.vz=N(d[10])/10;p.dt=0;this.hist.length=0}
      this.free=free;p.in=I;
      if(free){const live=S.phase==='play'||S.phase==='sudden',can=live&&I.ab&&p.ab<=0&&p.stun<=0&&!S.mut.noab&&!p.jp;if(p.cd>0)p.cd-=dt*(p.over?1.7:1);this.act=null;
        if(can&&p.hero==='zip'){const mv=hyp(I.mx,I.mz)>.3?Math.atan2(I.mx,I.mz):S.in_aim(p);p.dt=.24;p.dx=Math.sin(mv)*35;p.dz=Math.cos(mv)*35;p.h=mv;p.ab=KIT.zip.abCd;this.dash=now+.6;this.dashT=now;this.act=mv;S.ev('dash',me,mv)}
        else if(can&&p.hero==='duck'&&!p.tub){const q=S.in_aim(p);this.tubD=p.mod===2?2.5:1.8;this.tubE=now+this.tubD;p.tub=1;p.h=q;p.vx=Math.sin(q)*12;p.vz=Math.cos(q)*12;p.ab=KIT.duck.abCd;this.dash=now+.6;this.act=q;S.ev('tub',me)}
        const L0=S.S;S.S=this.own;if(live&&I.fire&&p.cd<=0&&p.stun<=0&&p.guard<=0&&!p.jp&&!p.tub)S.attack(p);S.move(p,dt);S.S=L0;if(!p.jp)p.y=0;
        if(live&&!p.jp&&!this.pad&&p.dt<=0)for(const q of S.m.pads)if(hyp(q.x-p.x,q.z-p.z)<1.3){const D=hyp(q.tx-p.x,q.tz-p.z);p.jp=1;p.jt=0;p.jT=.55+D*.022;p.jH=2.6+D*.13;p.jx=p.x;p.jz=p.z;p.tx=q.tx;p.tz=q.tz;p.kx=p.kz=0;this.tubE=0;this.pad={t:now,end:now+p.jT+this.rtt+.25,ok:0};S.ev('pad',me);break}
        this.hist.push([now,p.x,p.z,p.h]);while(this.hist.length>2&&this.hist[0][0]<now-1.6)this.hist.shift()}}
    // towers, bridges, platforms, crystals
    S.T.forEach((t,i)=>{const u=a.t?.[i],v=b.t?.[i]||u;if(!u)return;const d=n.t?.[i]||u;t.own=N(d[0],0,2);if(t.home)t.hp=lerp(u[1],v[1],k);else t.v=Math.abs(u[1]-v[1])>60?d[1]:lerp(u[1],v[1],k);t.n[1]=N(d[2],0,4);t.n[2]=N(d[3],0,4);t.con=t.n[1]&&t.n[2]?1:0;t.ls=d[4]?S.t+1:t.ls>S.t?S.t:t.ls});
    for(let i=0;i<S.st.br.length;i++)S.st.br[i]=N(a.b?.[i],0,200)/10;S.st.pl.forEach((q,i)=>{const x=q.x,z=q.z;platPos(S.m.plats[i],Math.max(0,S.t),q);q.dx=q.x-x;q.dz=q.z-z});S.gem=S.gem.map((_,i)=>a.g>>i&1);S.chest=a.k?1:0;
    const W=[];for(const w of n.w||[]){if(!WK[w[1]])continue;const o=S.W.find(q=>q.id===w[0]&&q.k===WK[w[1]])||{};W.push(Object.assign(o,{id:N(w[0]),k:WK[w[1]],x:N(w[2])/10,z:N(w[3])/10,h:N(w[4])/50,hp:N(w[5],1,9999),max:N(w[6],1,9999),team:N(w[7],1,2),life:N(w[8])/10}))}S.W=W;
    // shots: mine are flown here, everyone else's come from the host
    S.S=this.own;if(this.own.length)S.shots(dt);this.own=S.S;const M=new Map((a.s||[]).map(s=>[s[0]*10+s[1],s])),list=[];for(const s of b.s||[]){const kd=SK[s[1]];if(!kd||s[5]===me&&MINE[kd])continue;const p=M.get(s[0]*10+s[1]),h=N(s[4])/50,v=SP[s[1]],bk=(1-k)*(this.gap||.05);let x=s[2]/10,z=s[3]/10;if(p&&b!==a){x=lerp(p[2]/10,x,k);z=lerp(p[3]/10,z,k)}else if(b!==a){x-=Math.sin(h)*v*bk;z-=Math.cos(h)*v*bk}else{x+=Math.sin(h)*v*(S.t-Ta);z+=Math.cos(h)*v*(S.t-Ta)}list.push({id:s[0]+9000,k:kd,x:N(x),z:N(z),h,vx:Math.sin(h)*v,vz:Math.cos(h)*v,r:(kd==='wave'||kd==='orb')&&s[6]?N(s[6],1,60)/10:SR[s[1]],life:kd==='rain'?N(s[6],0,60)/100:.3,by:s[5],team:S.P[s[5]]?.team||1})}S.S=list.concat(this.own);
    if(a.z)a.z.forEach((q,i)=>{const p=S.P[i];if(p&&q){[p.k,p.d,p.as,p.cap,p.def]=q.slice(0,5).map(x=>N(x,0,999));p.dmg=N(q[5],0,1e5)*10;p.heal=N(q[6],0,1e5)*10;p.gems=N(q[7],0,99);p.uu=N(q[8],0,99)}})}
  rally(a,b,k,dt,now,I){const S=this.S,me=this.me,n=k>.5?b:a;for(let i=0;i<S.g.length;i++)gatePos(S.a.gates[i],Math.max(0,S.t),S.g[i]);
    for(let i=0;i<S.F.length;i++){const f=S.F[i],u=a.f?.[i],v=b.f?.[i]||u;if(!u)continue;const d=n.f?.[i]||u,fl=N(d[8],0,255),mine=i===me,tp=Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1])>220,x=tp?d[0]/20:lerp(u[0],v[0],k)/20,z=tp?d[1]/20:lerp(u[1],v[1],k)/20,h=u[3]/100+angDiff(u[3]/100,v[3]/100)*k,was=f.st;f.st=fl&1?'alive':'dead';f.hp=N(d[6],0,9999);f.cr=N(d[7],0,99999);f.stun=fl>>2&1?.2:0;f.inv=fl>>3&1?.5:0;f.dr=fl>>4&3;const ps=String(d[10]||'');if(ps!==f.ps){f.ps=ps;PID.forEach((q,j)=>{const c=clamp(+ps[j]||0,0,PART[q].max);if(c)f.parts[q]=c;else delete f.parts[q]});const hp=f.hp;S.fit(f);f.hp=hp}
      f.xpK=N(d[11],0,100)/100;f.xp=f.xpK*f.need;f.rt=N(d[12],0,99)/10;f.aim=N(d[15],-70,70)/20;f.lv=N(d[17],0,99);f.kd=N(d[18],0,99);f.rams=N(d[19],0,999);f.due=0;if(f.callT>0)f.callT-=dt;const o=d[16];
      if(mine){if(Array.isArray(o)&&o[4]!==this.pickd){f.offer=o.slice(0,3).map(q=>PID[q]).filter(Boolean);f.oT=N(o[3],0,99)/10;f.oN=N(o[4],0,99)}else f.offer=null;if(I.pick>=0&&f.offer){this.pickd=f.oN;f.offer=null}}
      if(!mine){f.x=x;f.z=z;f.y=lerp(u[2],v[2],k)/10;f.h=h;f.v=N(d[4])/10;f.steer=N(d[5],-10,10)/10;f.bo=fl>>1&1;f.boost=N(d[9],0,100);f.vx=N(d[13])/10;f.vz=N(d[14])/10;continue}
      const L=this.B.at(-1).o.f?.[me],free=f.st==='alive'&&(!L||L[8]&1)&&S.phase!=='over';this.ease(f,dt);if(!free||was!=='alive'||!this.free){if(!free||was!=='alive'){f.x=x;f.z=z;f.ox=f.oz=0;f.y=lerp(u[2],v[2],k)/10;f.h=h;f.vx=N(d[13])/10;f.vz=N(d[14])/10;f.boost=N(d[9],0,100)}this.hist.length=0}this.free=free;
      if(free){f.boost+=(N(d[9],0,100)-f.boost)*Math.min(1,dt*1.5);const of=f.offer,oT=f.oT,hp=f.hp,ct=f.callT;f.offer=null;f.in={mx:I.mx,mz:I.mz,bo:I.bo,pick:-1,call:0};S.drive(f,dt);for(const q of S.F)if(q!==f&&q.st==='alive'&&Math.abs(q.y-f.y)<1.8){const dx=f.x-q.x,dz=f.z-q.z,D=hyp(dx,dz)||1,o=(f.r+q.r-D)*.6;if(o>0){f.x+=dx/D*o;f.z+=dz/D*o;const vn=(f.vx*dx+f.vz*dz)/D;if(vn<0){f.vx-=dx/D*vn*.7;f.vz-=dz/D*vn*.7}}}f.offer=of;f.oT=oT;f.hp=hp;f.callT=ct;this.hist.push([now,f.x,f.z,f.h]);while(this.hist.length>2&&this.hist[0][0]<now-1.6)this.hist.shift()}}
    const cs=n.c||'';if(n!==this.cn){this.cn=n;const live=new Map();for(let i=0;i+6<cs.length;i+=7){const id=d2(cs,i),x=d2(cs,i+2)/31-61,z=d2(cs,i+4)/31-61,v=cs[i+6]==='5'?5:1,o=this.cy.get(id);if(o){o.tx=x;o.tz=z;o.v=v;live.set(id,o)}else live.set(id,{id,x,z,tx:x,tz:z,v,cool:0})}this.cy=live;S.C=[...live.values()]}const g=1-Math.exp(-14*dt),m=S.F[me];for(const c of S.C){c.x+=(c.tx-c.x)*g;c.z+=(c.tz-c.z)*g}
    const M=new Map((a.s||[]).map(s=>[s[0],s]));S.S=(b.s||[]).map(s=>{const p=M.get(s[0]),h=N(s[3])/50;let x=N(s[1])/10,z=N(s[2])/10;if(p&&a!==b){x=lerp(p[1]/10,x,k);z=lerp(p[2]/10,z,k)}else if(a!==b){x-=Math.sin(h)*27*(1-k)*.05;z-=Math.cos(h)*27*(1-k)*.05}return{id:N(s[0]),k:'ball',x,z,h,vx:Math.sin(h)*27,vz:Math.cos(h)*27,by:N(s[4],0,7),life:.3}});
    S.order=[...S.F].sort((x,y)=>y.cr-x.cr||x.id-y.id);S.order.forEach((f,i)=>f.place=i+1)}
  // my controls, packed for the host
  pack(I,c,now){const s=(this.sq=(this.sq||0)+1);this.sent.push([s,now]);if(this.sent.length>60)this.sent.shift();return[s,r(I.mx*100),r(I.mz*100),b2(I.fire),r(I.ax*100),r(I.az*100),c.ab,c.abA,c.ul,c.ulA,c.ca,c.caK,b2(I.bo),c.pi,c.piK]}
}
