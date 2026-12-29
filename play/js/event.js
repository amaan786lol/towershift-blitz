// THE LIVE EVENT: when it starts, who gets it, and the one Echo that everybody shares.
// The address and key below are the public ones. The secret key never goes in the game.
export const EVENT={id:'last-normal-day-9pm',name:'The Last Normal Day',start:Date.parse('2026-12-29T21:00:00+02:00'),end:Date.parse('2026-12-29T21:45:00+02:00') /* 0 and 0 switch it off */,url:'https://ercgzxfygtmcbfdgsqey.supabase.co',key:'sb_publishable_unvNpl59U1WWj9_isA-x8w_NdEDtTS_'};
import {sha} from './lock.js';
import * as SV from './save.js';import {SKINS} from './view.js';
let off=0;export const now=()=>Date.now()+off;
export const state=()=>{if(!EVENT.start)return 'off';const t=now();return t<EVENT.start?'before':t<EVENT.end?'live':'after'};
const KEY='towershift.event.'+EVENT.id,seen=()=>{try{return !!localStorage.getItem(KEY)}catch{return !!seen.v}},mark=()=>{seen.v=1;try{localStorage.setItem(KEY,'1')}catch{}};
// phone clocks can be wrong, so ask the website what time it is
async function clock(){if(location.protocol==='file:')return;try{const a=Date.now(),r=await fetch('release-time.txt?'+a,{method:'HEAD',cache:'no-store'}),d=Date.parse(r.headers.get('date'));if(d)off=d+500-(a+Date.now())/2}catch{}}
// a small mark for whoever saw it. Nothing in the game says what it is
const STAR='towershift.laststar';export const hasStar=()=>{try{return !!localStorage.getItem(STAR)}catch{return false}},giveStar=()=>{try{localStorage.setItem(STAR,'1')}catch{}};
// one private link, for one person. Only a hash of it is kept here
const GUEST='towershift.guest',GUEST_LOCK='3752569c5b32a37866f5003839ea66fb7408ee10590f71da1ee8e9909d9c63b2';
export const NOTE=['ALI','You’re not playing the hero.','You are the hero.','Amaan'];
export const isGuest=()=>{try{return localStorage.getItem(GUEST)===GUEST_LOCK}catch{return false}};
function guest(app){const m=location.hash.match(/^#a-([0-9a-f]{10})$/);if(!m||sha(m[1])!==GUEST_LOCK)return;try{localStorage.setItem(GUEST,GUEST_LOCK)}catch{}history.replaceState(null,'',location.pathname+location.search);app.star?.()}
// the Ali Pack: once for each save, for being Ali
function gift(app){
 const P=SV.P;if(!isGuest()||P.aliPack||globalThis.privateBuild)return;P.aliPack=1;
 if(!P.own.includes('ali'))P.own.push('ali');const A=P.heroes.ali;SKINS.ali.forEach((s,i)=>{if(!A.skins.includes(i))A.skins.push(i)});
 P.season.xp=Math.min(2000,P.season.xp+1000);P.coins+=1000;SV.save(true);
 const d=document.createElement('div');d.className='door';d.id='ali-pack';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Ali Pack');
 d.innerHTML='<section><h2>THE ALI PACK</h2><p>For being Ali.</p><ul><li>Ali and all his skins</li><li>The Hush</li><li>+1,000 Battle Pass XP</li><li>+1,000 coins</li></ul><button class="h-primary">Thanks!</button></section>';
 d.onclick=e=>{if(e.target.closest('button')){d.remove();app.redraw?.();if(state()==='before')app.toast('See you at 9.')}};document.body.append(d);app.redraw?.()
}
const two=n=>String(n).padStart(2,'0');
export function left(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=s/3600|0;return (h?h+':':'')+two((s/60|0)%60)+':'+two(s%60)}
export function watchEvent(app){
 guest(app);
 const st=document.createElement('i');st.id='last-star';st.hidden=true;st.setAttribute('aria-hidden','true');document.body.append(st);setInterval(()=>{st.hidden=!(app.scr==='title'&&!app.match&&hasStar())},500);
 if(EVENT.start&&Date.now()>EVENT.end+864e5)return;if(EVENT.start)clock();setInterval(clock,3e5);
 const b=document.createElement('button');b.id='event-clock';b.type='button';b.hidden=true;document.body.append(b);
 b.onclick=()=>{if(state()==='live'&&!app.match){mark();app.echoFight()}};
 setInterval(()=>{
  const s=state(),menu=!app.match&&['title','hub','testArena','heroes','market','season','results'].includes(app.scr)&&!(globalThis.privateBuild&&!app.eventOpen?.()),soon=EVENT.start-now()<6*36e5;
  if(menu&&!app.top&&['title','hub'].includes(app.scr)&&!document.querySelector('.door'))gift(app);
  b.hidden=!menu||!['title','hub'].includes(app.scr)||s==='after'||s==='off'||(s==='before'&&!soon);
  b.classList.toggle('low',app.scr!=='title');if(!b.hidden){const t=s==='before'?`${EVENT.name}<b>${left(EVENT.start-now())}</b>`:`${EVENT.name}<b>Enter</b>`;if(b._t!==t)b.innerHTML=b._t=t;b.disabled=s==='before'}
  if(s==='live'&&menu&&!seen()&&!app.top&&!app.online?.code&&!document.querySelector('.door')){mark();app.echoFight()}
 },400)
}
const call=async(fn,body)=>{const r=await fetch(EVENT.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'content-type':'application/json',apikey:EVENT.key,...(EVENT.key.startsWith('ey')?{authorization:'Bearer '+EVENT.key}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout?.(6000)});if(!r.ok)throw Error(r.status);return r.json()};
const uuid=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
// One health bar for everyone. If the connection goes, the fight carries on by itself.
export class World{
 constructor(E){this.E=E;this.id=uuid();this.sum=0;this.t=0;this.fail=0;this.early=0;this.on=false;this.busy=false;this.dead=false;this.crowd=1;if(EVENT.url&&state()==='live')this.send()}
 add(n){this.sum+=n}
 async send(){
  if(this.busy||this.dead)return;this.busy=true;const n=Math.round(Math.min(4000,this.sum));this.sum=0;
  try{const r=await call('echo_hit',{p_player:this.id,p_dmg:n});this.fail=0;this.crowd=Math.max(1,r.fighting|0);
   if(r.hp>0&&r.live){this.on=true;this.pct=r.hp/r.max}else if(this.on&&r.hp<=0){this.pct=0;this.dead=true}else if(!r.live&&r.hp>0&&++this.early<8){}else{this.on=false;this.dead=true}} // a few seconds early is fine
  catch{if(++this.fail>3)this.on=false}
  this.busy=false
 }
 tick(dt){if((this.t+=dt)<2||this.dead)return;this.t=0;this.send()}
}
