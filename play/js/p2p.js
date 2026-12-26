// Rooms for a normal website. Players connect straight to each other; a free public helper (PeerJS) only introduces them.
// Nobody can find a room without its code. Every player keeps a line to every other player, so the match survives if one leaves.
const PRE='towershift-blitz-',CFG=globalThis.TOWERSHIFT_PEER||{},now=()=>performance.now()/1000,MAX=12;
const lib=()=>globalThis.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('../lib/peerjs.min.js',import.meta.url).href;s.onload=ok;s.onerror=()=>no(new Error('peerjs.min.js is missing'));document.head.append(s)});
// open a line to the helper; with a name, only one player at a time can hold it
const line=name=>new Promise((ok,no)=>{const p=name?new globalThis.Peer(name,CFG):new globalThis.Peer(CFG),t=setTimeout(()=>{p.destroy();no(Object.assign(new Error('the helper did not answer'),{type:'timeout'}))},9000);
  p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{if(!p.open&&!p.destroyed){clearTimeout(t);p.destroy();no(e)}})});

class Mesh{
  constructor(me,code){this.me=me;this.id=me.id;this.code=code;this.L=new Map();this.tried=new Map();this.mine={};this.q=0;this.sent=0;this.dirty=true;this.dead='';this.door=null;this.next=now()+3;
    this.hi=c=>this.hook(c);me.on('connection',this.hi);this.t1=setInterval(()=>this.flush(),34);this.t2=setInterval(()=>this.keep(),1000);this.bye=()=>{this.leave();this.dead='gone'};addEventListener('pagehide',this.bye)}
  // --- what the game uses ---
  peers(){const t=now(),out=[{id:this.id,me:true,p:this.mine}];for(const [id,q] of this.L)if(q.p&&t-q.t<6)out.push(q.e);return out}
  set(o){const m={...this.mine};for(const k in o)if(o[k]===null)delete m[k];else if(o[k]!==undefined)m[k]=o[k];this.mine=m;this.dirty=true}
  on(){return navigator.onLine!==false&&!this.me.destroyed}
  leave(){if(this.gone)return;this.gone=true;clearInterval(this.t1);clearInterval(this.t2);removeEventListener('pagehide',this.bye);this.me.off('connection',this.hi);this.say({bye:1});const L=[...this.L.values()],d=this.door;this.door=null;setTimeout(()=>{for(const q of L)q.c.close();d?.destroy()},document.hidden?0:150)}
  // --- lines to the other players ---
  hook(c){const id=c.peer;if(this.gone||this.L.size>=MAX&&!this.L.has(id)){c.close();return}
    const up=()=>{const q=this.L.get(id)||{p:null,q:0};q.c=c;q.t=now();this.L.set(id,q);this.dirty=true};c.open?up():c.on('open',up);c.on('data',m=>this.hear(id,m));c.on('close',()=>{if(this.L.get(id)?.c===c)this.L.delete(id)});c.on('error',()=>{})}
  hear(id,m){const q=this.L.get(id);if(!q||!m||typeof m!=='object')return;q.t=now();if(m.bye){this.L.delete(id);return}if(m.d)q.d=now();if(Array.isArray(m.who))this.meet(m.who);
    if(m.q>q.q&&m.p&&typeof m.p==='object'){q.q=m.q;q.p=m.p;q.e={id,me:false,p:m.p}}}
  meet(ids){const t=now();for(const id of ids.slice(0,MAX)){if(typeof id!=='string'||id===this.id||id.startsWith(PRE)||this.L.has(id)||(this.tried.get(id)||0)>t)continue;this.tried.set(id,t+4);const c=this.me.connect(id,{reliable:false,serialization:'json'});if(c)this.hook(c)}}
  say(m){for(const q of this.L.values())try{if(q.c.open&&(q.c.dataChannel?.bufferedAmount||0)<48e3)q.c.send(m)}catch{}}
  flush(){const t=now();if(!this.dirty&&t-this.sent<1.2)return;this.dirty=false;this.sent=t;this.say({q:++this.q,p:this.mine})}
  keep(){const t=now();for(const [id,q] of this.L)if(t-q.t>8){q.c.close();this.L.delete(id)}this.say({who:[...this.L.keys()],...(this.door?{d:1}:{})});
    if(this.me.disconnected&&!this.me.destroyed&&t>(this.rc||0)){this.rc=t+5;try{this.me.reconnect()}catch{}}
    // somebody has to answer the door for people who arrive later
    if(!this.door&&t>this.next&&![...this.L.values()].some(q=>t-(q.d||-9)<4)){this.next=t+3+Math.random()*3;this.knock().catch(()=>{})}}
  // --- the door: a well-known name made from the room code ---
  ask(){return new Promise(ok=>{const name=PRE+this.code,c=this.me.connect(name,{reliable:true,serialization:'json'});let t;const bad=e=>{if(e.type==='peer-unavailable'&&String(e.message).includes(name))end(null)},end=v=>{clearTimeout(t);this.me.off('error',bad);c?.close();ok(v)};t=setTimeout(()=>end(undefined),6000);this.me.on('error',bad);c?.on('data',m=>Array.isArray(m?.who)&&end(m.who))})}
  // takes the door if nobody has it, otherwise asks who is inside
  async knock(){if(this.door||this.busy||this.gone)return[];this.busy=true;let who=[];try{const p=await line(PRE+this.code).catch(e=>{if(e?.type==='unavailable-id')return null;throw e});if(p)this.gone?p.destroy():this.hold(p);else{who=await this.ask();if(who)this.meet(who)}}finally{this.busy=false}return who}
  hold(p){this.door=p;p.on('connection',c=>{c.on('open',()=>{c.send({who:[this.id,...this.L.keys()].slice(0,MAX)});setTimeout(()=>c.close(),3000)});c.on('error',()=>{})});p.on('error',()=>{});p.on('disconnected',()=>{if(this.door===p&&!p.destroyed)setTimeout(()=>{try{if(this.door===p&&!p.destroyed)p.reconnect()}catch{}},2000)});p.on('close',()=>{if(this.door===p)this.door=null})}
}
export async function p2pLink(){await lib();let me=await line();me.on('error',()=>{});const none={dead:'',peers:()=>[],set(){},leave(){},on:()=>true};
  return{kind:'p2p',since:now(),lobby:none,join:async code=>{if(me.destroyed){me=await line();me.on('error',()=>{})}const m=new Mesh(me,code.toLowerCase());
    try{for(let i=0;i<4;i++){const w=await m.knock();if(m.door)return m;if(w?.length){const t=now()+9;while(now()<t){if([...m.L.values()].some(q=>q.p))return m;await new Promise(r=>setTimeout(r,60))}break}await new Promise(r=>setTimeout(r,700))}}catch(e){m.leave();throw e}
    m.leave();throw new Error('someone is in that room but the connection did not get through')}}}
