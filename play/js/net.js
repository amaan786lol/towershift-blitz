// Playing together: rooms, seats and shared matches. One device runs the match and everyone else follows it.
// If that device leaves, the next one carries the match on.
import {reserved} from './foundry.js';
import {HostSide,Mirror,HID,HUL} from './netcode.js';
import {STEP,KIT} from './blitz.js';
import {MAPS,ARENAS} from './maps.js';
import {BOT_NAMES} from './bots.js';
import {shuffle,botLook} from './match.js';
import {sfx} from './audio.js';
import {prepare,unpack} from './meshdata.js';
import * as SV from './save.js';

export const SAY=['HI!','READY!','WAIT!','NICE ONE!','AGAIN!','GO GO GO!'];
const now=()=>performance.now()/1000,int=(v,a,b)=>{v=Math.floor(+v);return v>=a?v<=b?v:b:a},copy=o=>JSON.parse(JSON.stringify(o)),bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
const LET='BCDFGHJKLMNPQRSTVWXZ';
export const newCode=()=>Array.from({length:4},()=>LET[Math.random()*LET.length|0]).join('');
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
const nick=s=>String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12)||'Player';
// a seat is 0 (empty) or [name, hero, mod, skin, fort, colour, player id or 0]
const seat=q=>Array.isArray(q)?[nick(q[0]),int(q[1],0,HID.length-1),int(q[2],0,2),int(q[3],0,4),int(q[4],0,2),int(q[5],0,7),typeof q[6]==='string'?q[6].slice(0,64):0]:0;
const fresh=()=>({g:0,ph:0,m:SV.P.mode==='rally'?1:0,map:'',mp:'sky',sd:1,k:.5,o:0,s:[0,0,0,0,0,0,0,0]});
function readLobby(o){if(!o||!Array.isArray(o.s))return null;const m=int(o.m,0,1),M=m?ARENAS:MAPS,ok=k=>typeof k==='string'&&Object.hasOwn(M,k)&&!M[k].realm;return{g:int(o.g,0,1e6),ph:int(o.ph,0,1),m,map:ok(o.map)?o.map:'',mp:ok(o.mp)?o.mp:Object.keys(M)[0],sd:int(o.sd,1,1e9),k:Math.min(1,Math.max(0,+o.k||.5)),o:int(o.o,0,1),s:Array.from({length:8},(_,i)=>seat(o.s[i]))}}

/* ---------- the live room that a Claude page provides ---------- */
// Everyone who has the page open shares one live room. A game room is simply the people in it who carry the same code,
// because separate side rooms are not offered to every page.
const MINE=['g','n','h','m','k','u','c','e','w','s','i','hid','L','X'];
async function claudeLink(){const lob=await globalThis.claude.use('room');if(!lob)return null;let dead='';lob.onConnection(()=>{},e=>{dead=e?.code||'gone'});
  const all=()=>lob.peers().filter(p=>p.kind!=='agent'),wrap=(list,bye)=>({big:0,get dead(){return dead},peers:()=>list().map(p=>({id:p.peer,me:p.sameTab,p:p.presence||{}})),set(o){lob.presence(o).catch(e=>{if(e?.code==='invalid_argument')this.big=1})},on:()=>lob.connected(),leave:()=>bye?.()});
  return{kind:'claude',since:now(),lobby:wrap(all),join:async code=>{const g=code.toLowerCase();await lob.presence({g});return wrap(()=>all().filter(p=>p.presence?.g===g),()=>lob.presence(Object.fromEntries(MINE.map(k=>[k,null]))).catch(()=>{}))}}}

export class Online{
  constructor(app){this.app=app;this.state='off';this.tr=null;this.r=null;this.L=null;this.P=[];this.host=false;this.m=null;this.says=new Map();this.sn=0;this.playing=0;(app.tickers??=[]).push(()=>this.tick());
    document.addEventListener('visibilitychange',()=>this.hide(document.hidden));addEventListener('pagehide',()=>this.r?.set({e:0,hid:1}));
    addEventListener('hashchange',()=>{const c=invited();if(c&&c!==this.code&&!app.match)this.enter(c)})}
  /* ---------- getting connected ---------- */
  link(){return this.linking??=(async()=>{this.state='wait';this.paintOnline();let t=null;try{const ask=globalThis.claude?.use?claudeLink():import('./p2p.js').then(m=>m.p2pLink());ask.then(x=>{if(x&&!this.tr&&this.state==='none'){this.tr=x;this.state='on';this.linking=Promise.resolve(true);this.paintOnline()}},()=>{});t=await Promise.race([ask,new Promise(r=>setTimeout(r,9000))])}catch(e){console.info('online play is not available:',e?.message||e)}if(this.tr)return true;this.tr=t||null;this.state=t?'on':'none';if(!t)this.linking=null;this.paintOnline();return!!t})()}
  off(){this.tr=null;this.linking=null;this.state='none'}
  async open(){const a=this.app;if(this.r)return a.go('room',this);const c=a.invite;a.invite=null;if(c)return this.enter(c);a.go('online',this);this.link()}
  paintOnline(){if(this.app.scr==='online'&&!this.app.match)this.app.redraw()}
  // open rooms other people have put on the list
  rooms(){if(!this.tr)return[];const out=[];for(const p of this.tr.lobby.peers()){const r=p.p.r;if(p.me||!Array.isArray(r))continue;const c=cleanCode(r[0]);if(c.length===4)out.push({c,n:nick(r[1]),m:int(r[2],0,1),k:int(r[3],1,8),ph:int(r[4],0,1)})}return out.sort((a,b)=>b.k-a.k)}
  async quick(){const a=this.app;if(!await this.link())return;const w=2.2-(now()-this.tr.since);if(w>0){a.toast('Looking for a room…');await new Promise(r=>setTimeout(r,w*1000))}if(this.r)return;const q=this.rooms().find(x=>x.k<8);if(q)this.enter(q.c);else this.make(1)}
  make(open=0){this.enter(newCode(),{create:1,open})}
  async enter(code,o={}){const a=this.app;code=cleanCode(code);if(code.length!==4){sfx('no');return a.toast('A room code has four letters.')}
    this.leave(true);this.code=code;const tk=this.tk=(this.tk||0)+1;a.go('room',this);if(!await this.link()){if(tk===this.tk){this.code='';a.go('online',this)}return}
    let r=null;let why='';try{r=await this.tr.join(code,o)}catch(e){why=e?.code||'';console.info('could not join:',why,e?.message||e)}
    if(tk!==this.tk){r?.leave();return}if(!r){this.code='';if(['not_granted','not_permitted','revoked','capability_disabled','capability_removed'].includes(why))this.off();else a.toast('Could not get into that room. Please try again.');return a.go('online',this)}
    this.r=r;this.P=[];this.host=false;this.lost=0;this.L=null;this.playing=0;this.maxE=0;this.says.clear();this.key='';this.jT=now();this.mine({e:0,w:null,s:null,hid:document.hidden?1:0});if(o.create){this.jT=-9;this.L=fresh();this.L.o=o.open?1:0;this.claim()}
    try{location.hash='room-'+code.toLowerCase()}catch{}sfx('ok');a.redraw()}
  leave(quiet){const r=this.r;this.tk=(this.tk||0)+1;this.r=null;this.L=null;this.host=false;this.code='';this.hs=this.mi=null;if(r){r.set({e:0,hid:1,L:null,X:null,i:null});r.leave();this.tr?.lobby.set({r:null});this.ann='';if(!quiet)try{location.hash=''}catch{}}}
  // what everyone sees about me
  mine(more){const P=SV.P,h=SV.hero(P.hero);this.r?.set({n:nick(P.name),h:Math.max(0,HID.indexOf(P.hero)),m:HID.includes(P.hero)?h.mod:0,k:HID.includes(P.hero)?h.skin:0,u:HUL.indexOf(P.hull),c:P.fc,...more})}
  say(i){if(!this.r||now()-(this.sT||-9)<.6)return;this.sT=now();this.r.set({s:[i,++this.sn+Math.floor(Math.random()*1e4)*100]})}
  hide(h){const r=this.r;if(!r)return;const others=this.P.some(p=>!p.me&&!p.p.hid);if(h&&this.host&&others){this.host=false;r.set({hid:1,e:0,X:null});this.lost=now();if(this.m)this.follow()}else r.set({hid:h?1:0})}
  seatOf(id){return this.L?this.L.s.findIndex(q=>q&&q[6]===id):-1}
  get people(){return this.L?this.L.s.filter(q=>q&&q[6]).length:0}
  /* ---------- every frame ---------- */
  tick(){const r=this.r;if(!r){if(this.app.scr==='online'&&this.tr&&!this.app.match&&now()>(this.lT||0)){this.lT=now()+.5;this.app.roomList?.(this)}return}
    const t=now();if(r.dead)return this.back(t);const P=this.P=r.peers(),me=P.find(p=>p.me);if(!me)return;this.id=me.id;
    let h=null;for(const p of P){const e=+p.p.e||0;this.maxE=Math.max(this.maxE,e);if(e>0&&!p.p.hid&&(!h||e>h.p.e||e===h.p.e&&p.id<h.id))h=p}
    if(this.host){if(h&&h.id!==this.id)this.step_down();else if(!h)r.set({e:this.ep})}
    if(!this.host){if(h){if(this.hid!==h.id){this.hid=h.id;this.mi?.rehost();this.lastX=null;this.xT=t}this.lost=0;if(h.p.L!==this.rawL){this.rawL=h.p.L;const L=readLobby(h.p.L);if(L){this.L=L;this.seats()}}}
      else{this.lost||=t;const C=P.filter(p=>p.me||!p.p.hid).map(p=>p.id).sort(),k=C.indexOf(this.id),alone=!P.some(p=>!p.me&&p.p.n!==undefined&&!p.p.hid);if(!document.hidden&&t-this.lost>(this.L?.35:alone?2.6:10)+k*.8){if(!this.L)this.app.toast('Nobody was here yet, so this room is yours.');this.claim()}}}
    for(const p of P){const s=p.p.s;if(Array.isArray(s)&&this.says.get(p.id)?.n!==s[1]){const first=!this.says.has(p.id)&&!p.me&&t-this.jT<1.5;this.says.set(p.id,{n:s[1],k:int(s[0],0,SAY.length-1),t:first?-9:t});if(!first&&!this.m)sfx('call',{k:1+int(s[0],0,3),me:p.me})}}
    if(this.host)this.run(t);this.watch();this.paint(t)}
  // the connection dropped for so long that the room let go of me: walk back in and carry on
  async back(t){if(this.bk||t<(this.bkT||0))return;this.bk=1;this.bkT=t+3;const c=this.code,k=this.tk;let r=null;try{r=await this.tr.join(c,{})}catch(e){console.info('still trying to get back in:',e?.code||e?.message)}this.bk=0;if(k!==this.tk||c!==this.code){r?.leave();return}
    if(r){this.r=r;this.rawL=null;this.lost=0;const h=this.host;this.host=false;this.mine({e:0,w:null,s:null,hid:document.hidden?1:0});if(h&&this.m)this.follow()}else if((this.bkN=(this.bkN||0)+1)>8){this.bkN=0;this.app.toast('The room is gone.');this.leave();if(this.m)this.app.home('online',this);else this.app.go('online',this)}}
  /* ---------- running the room ---------- */
  claim(){const r=this.r;this.ep=this.maxE+1;this.maxE=this.ep;this.host=true;this.hid=this.id;this.L??=fresh();r.set({e:this.ep,L:copy(this.L)});if(this.m&&!this.hs)this.takeOver()}
  step_down(){this.host=false;this.r.set({e:0,L:null,X:null});this.tr.lobby.set({r:null});this.ann='';this.rawL=null;if(this.m)this.follow()}
  run(t){const L=this.L,P=this.P,S=L.s;let ch=0;
    for(let i=0;i<8;i++){const q=S[i];if(!q||!q[6]||P.some(p=>p.id===q[6]))continue;ch=1;if(L.ph){this.tell(q[0]+' left. A bot took over.');S[i]=[...q.slice(0,6),0];S[i][0]=this.botName();if(reserved(HID[q[1]]))S[i][1]=S[i][2]=S[i][3]=0;}else S[i]=0}
    for(const p of P){if(p.p.n===undefined||p.p.hid&&!p.me&&this.seatOf(p.id)<0)continue;const i=this.seatOf(p.id),c=seat([p.p.n,p.p.h,p.p.m,p.p.k,p.p.u,p.p.c,p.id]);
      if(i<0){const free=[0,1,2,3,4,5,6,7].filter(j=>!S[j]||!S[j][6]);if(!free.length)continue;const n=a=>S.slice(a,a+4).filter(q=>q&&q[6]).length,b=L.m?0:n(0)<=n(4)?0:4;const j=free.find(j=>j>=b&&j<b+4)??free[0];if(L.ph&&L.m){c[4]=S[j][4];c[5]=S[j][5]}S[j]=c;ch=1;if(!p.me){this.tell(c[0]+' joined');sfx('pop')}}
      else if(!L.ph){if(JSON.stringify(S[i])!==JSON.stringify(c)){S[i]=c;ch=1}const w=p.p.w;if(Array.isArray(w)&&(this.moves??={})[p.id]!==w[1]){this.moves[p.id]=w[1];const j=int(w[0],0,7);if(!S[j]||!S[j][6]){S[j]=S[i];S[i]=0;ch=1}}}}
    if(ch){this.seats();this.push()}
    if(L.o&&t>(this.aT||0)){this.aT=t+.5;const a=JSON.stringify([this.code,nick(SV.P.name),L.m,this.people,L.ph]);if(a!==this.ann){this.ann=a;this.tr.lobby.set({r:JSON.parse(a)})}}else if(!L.o&&this.ann){this.ann='';this.tr.lobby.set({r:null})}}
  push(){this.r.set({L:copy(this.L)})}
  tell(s){if(this.m)this.app.hud.news(s,true);else this.app.toast(s)}
  botName(){const u=this.L.s.map(q=>q&&q[0]);return shuffle(BOT_NAMES.filter(n=>!u.includes(n)))[0]}
  opt(k,v){if(!this.host||this.L.ph)return;const L=this.L;if(k==='m'){L.m=+v;L.map='';SV.P.mode=L.m?'rally':'blitz';SV.save()}else if(k==='map')L.map=v;else if(k==='o')L.o=+v;this.push()}
  move(i){sfx('ui');this.r?.set({w:[i,Math.random()*1e9|0]})}
  start(){const L=this.L;if(!this.host||L.ph)return;const M=L.m?Object.keys(ARENAS):SV.mapsOpen();L.mp=L.map||M[Math.random()*M.length|0];
    const names=shuffle(BOT_NAMES.filter(n=>!L.s.some(q=>q&&q[0]===n))),used=new Set();for(let i=0;i<8;i++){if(!L.s[i]||!L.s[i][6]){const team=L.s.slice(i<4?0:4,i<4?4:8).map(q=>q&&q[1]),pool=shuffle([0,1,2,3,4].filter(h=>L.m||!team.includes(h))),b=botLook(HID[pool[0]??0],names.pop());L.s[i]=[b.name,HID.indexOf(b.hero),b.mod,b.skin,Math.random()*3|0,Math.random()*8|0,0]}}
    if(L.m)for(const pass of[1,0])for(const q of L.s)if(!!q[6]===!!pass){while(used.has(q[5]))q[5]=(q[5]+1)%8;used.add(q[5])}
    L.g++;L.ph=1;L.sd=1+Math.random()*1e9|0;L.k=Math.min(.8,Math.max(.4,SV.rivalSkill()));this.push()}
  /* ---------- following the room into and out of matches ---------- */
  watch(){const L=this.L,a=this.app;if(!L)return;if(L.ph){const i=this.seatOf(this.id);if(i>=0&&this.playing!==L.g){this.playing=L.g;this.begin(i)}}else if(this.m&&!this.host&&!this.m.over){a.toast('That match has ended.');this.toRoom()}}
  begin(me){const L=this.L,R=!!L.m,X=this.P.find(p=>p.id===this.hid)?.p.X,late=!this.host&&X?.G===L.g&&X.T>2000;const players=L.s.map((q,i)=>({name:q[0]||'Bot',hero:R&&HID[q[1]]==='hush'?'rook':HID[q[1]||0],mod:q[2],skin:q[3],hull:HUL[q[4]||0],c:q[5]||0,team:i<4?1:2,peer:q[6]||null}));
    this.app.start({kind:R?'rally':'blitz',tag:'online',map:L.mp,make:()=>({players,me,seed:L.sd,time:R?150:180,skill:R?L.k:[0,L.k,L.k],net:this,late})})}
  attach(m){this.m=m;this.hs=this.mi=null;this.lastX=null;this.nS=this.nI=0;this.xT=now()+2.5;this.al=1;this.c={ab:0,abA:-999,ul:0,ulA:-999,ca:0,caK:1,pi:0,piK:0};if(this.host)this.hs=new HostSide(m.S);else this.mi=new Mirror(m.S,m.me);this.seats()}
  ended(){this.m=null;this.hs=this.mi=null;if(this.r&&this.host)this.r.set({X:null})}
  over(){if(this.host&&this.L?.ph){const L=this.L;L.ph=0;L.s=L.s.map(q=>q&&q[6]?q:0);this.push()}}
  toRoom(){if(!this.r)return this.app.home('online',this);this.key='';this.app.home('room',this)}
  quit(){this.leave();this.app.home('hub')}
  // keep names, heroes and who-is-a-bot in step with the seats
  seats(){const m=this.m,L=this.L;if(!m||!L||!L.ph)return;(m.kind==='rally'?m.S.F:m.S.P).forEach((p,i)=>{const q=L.s[i];if(!q)return;p.name=q[0];if((p.peer||0)!==q[6]){p.peer=q[6]||null;p.bot=!p.peer;this.hs?.forget(i);if(i!==m.me)p.in={mx:0,mz:0,fire:0,ax:0,az:0,ab:0,ul:0,call:0,bo:0,pick:-1}}const h=!q[6]&&reserved(HID[q[1]])||m.kind==='rally'&&HID[q[1]]==='hush'?'rook':HID[q[1]];if(h==='hush'&&p.hero!==h&&!unpack('hush')){prepare().then(()=>this.seats());return}p.skin=q[3];if(p.hero!==h){p.hero=h;if(m.kind==='blitz'){p.mod=q[2];p.max=KIT[h].hp;if(this.hs){p.hp=0;p.st='dead';p.rt=.3;p.ult=0;p.guard=p.tub=p.over=p.storm=0;p.jp=0}else p.hp=Math.min(p.hp,p.max);m.adopt(i)}}})}
  takeOver(){const m=this.m;this.mi?.release();this.mi=null;this.hs=new HostSide(m.S);this.hs.seen=m.S.en;m.acc=0;m.last=m.S.en;m.L[m.me].in=m.I;Object.assign(m.I,{ab:0,ul:0,call:0,pick:-1});for(const p of m.L){p._x=p.x;p._z=p.z;p._y=p.y;p._h=p.h}this.xT=now()}
  follow(){const m=this.m;this.hs=null;this.mi=new Mirror(m.S,m.me);this.mi.late=1;this.lastX=null;this.xT=now()}
  /* ---------- one picture of a shared match ---------- */
  frame(m,dt){const t=now(),S=m.S,r=this.r;if(!r)return;
    if(this.hs){const gone=new Set();for(const p of this.P){if(p.me)continue;const i=this.seatOf(p.id);if(i<0)continue;if(p.p.hid)gone.add(i);if(p.p.i)this.hs.input(i,p.p.i)}this.hs.away(m.me,i=>gone.has(i));
      m.acc+=dt;let n=0;while(m.acc>=STEP&&n<8){m.V.pre(S);m.brain.step(STEP);S.step(STEP);m.acc-=STEP;n++;m.events()}if(n===8)m.acc=0;this.al=m.acc/STEP;
      if(t>=this.nS){this.nS=t+.05;const L=this.L,room=4040-bytes({n:SV.P.name,h:0,m:0,k:0,u:0,c:0,e:this.ep,hid:0,w:[0,1e9],s:[0,1e6],g:'xxxx',r:L.o?[this.code,SV.P.name,1,8,1]:0,L,X:0})-(r.big?500:0),X=this.hs.snap(Math.min(3300,room-20));X.G=L.g;r.set({X})}
      this.app.hud.net(r.on()?'':'Your connection dropped');return}
    const mi=this.mi;if(!mi)return;const X=this.P.find(p=>p.id===this.hid)?.p.X;this.al=1;
    if(X&&X!==this.lastX&&X.G===this.playing){this.lastX=X;this.xT=t;if(mi.late){mi.late=0;mi.seen=X.e?.at(-1)?.[0]||0}mi.push(X,t)}
    const mc=m.L[m.me]?.cos,cq=this.c;if(mc){cq.star=1;cq.hold=(mc.holding?1:0)|(mc.muteUl>S.t?2:0);const L=mc.queue.splice(0);if(L.length){cq.qn=(cq.qn||0)+L.length;cq.qs=[...(cq.qs||[]),...L].slice(-6);this.nI=0}}
    const I=m.I,c=this.c,press=I.ab||I.ul||I.pick>=0||I.call,ang=()=>I.ax||I.az?Math.round(Math.atan2(I.ax,I.az)*100):-999;
    if(I.ul){c.ul++;c.ulA=ang()}if(I.call){c.ca++;c.caK=I.call}if(I.pick>=0){c.pi++;c.piK=I.pick}mi.act=null;for(const e of mi.frame(dt,t,I)){m.V.event(e,sfx);m.note(e)}if(I.ab){c.ab++;c.abA=mi.act!=null?Math.round(mi.act*100):ang()}
    I.ab=I.ul=I.call=0;I.pick=-1;if(press||t>=this.nI){this.nI=t+.05;r.set({i:mi.pack(I,c,t)})}
    if(S.phase==='over'&&!m.over)m.end(S.win,S.why);
    const q=t-this.xT;this.app.hud.net(m.over?'':!r.on()?'Your connection dropped':q>1.4?'Waiting for the match':'');
    // the device running the match has gone silent: the next one in line carries on
    if(q>4&&!m.over&&r.on()){const C=this.P.filter(p=>p.id!==this.hid&&!p.p.hid&&this.seatOf(p.id)>=0).map(p=>p.id).sort(),k=C.indexOf(this.id);if(k>=0&&q>4+k*1.6)this.claim()}}
  /* ---------- redraw the room screen only when something on it changed ---------- */
  said(id,t=now()){const s=this.says.get(id);return s&&t-s.t<3.4?SAY[s.k]:''}
  paint(t){const a=this.app;if(a.scr!=='room'||a.match||a.top)return;const L=this.L,k=L?JSON.stringify([L.s,L.ph,L.m,L.map,L.o,this.host,this.hid,this.P.map(p=>this.said(p.id,t)+(p.p.hid?1:0))]):'';if(k!==this.key){this.key=k;a.redraw()}}
}
export const invited=()=>{const m=/^#room-([a-z]{4})$/i.exec(location.hash||'');return m?m[1].toUpperCase():''};
