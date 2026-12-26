// Progress: kept in this browser, and in the page's own store when that is available.
import {KIT} from './blitz.js';
import {campaignState} from './realms.js';
export const LEAGUES=[[0,'Bronze','#d98b4a'],[100,'Silver','#b9c7dc'],[250,'Gold','#ffc53a'],[450,'Crystal','#b77bff'],[700,'Champion','#4d9bff'],[1000,'Legend','#ff5f8f']];
export const league=t=>{let i=0;while(i<LEAGUES.length-1&&t>=LEAGUES[i+1][0])i++;return i};
export const lvNeed=l=>90+l*45;
export const heroNeed=l=>60+l*50;
export const UNLOCK={temple:2,siege:2,duo:3,peaks:5,final:7};
const POOL=[['cap','Capture {n} towers',[4,6,9],[60,80,110]],['ko','Knock out {n} rivals',[5,9,14],[60,85,120]],['win','Win {n} matches',[1,2,3],[60,100,140]],['play','Finish {n} matches',[2,3,5],[50,70,110]],['gems','Grab {n} charge crystals',[3,5,8],[50,75,105]],['ult','Use your ultimate {n} times',[3,5,8],[55,80,110]],['heal','Heal {n} damage',[1500,3000,5000],[65,95,130]],['cry','Collect {n} rally crystals',[60,140,260],[60,90,130]],['ram','Ram {n} forts',[4,8,14],[55,80,115]],['pod','Finish on the rally podium {n} times',[1,2,3],[65,100,140]],['parts','Add {n} fort parts',[8,16,26],[55,80,115]],['home','Take a rival home tower',[1],[120]],['dmg','Deal {n} damage',[4000,8000,14000],[55,85,120]]];
export function newQuest(have=[]){const L=POOL.filter(q=>!have.includes(q[0])),q=L[Math.random()*L.length|0],i=Math.random()*q[2].length|0;return{k:q[0],n:q[2][i],c:q[3][i],p:0}}
export const questText=q=>{const t=POOL.find(p=>p[0]===q.k)[1].replace('{n}',q.n.toLocaleString('en'));return q.n===1?t.replace('towers','tower').replace('matches','match').replace('times','time').replace('rivals','rival'):t};
const fresh=()=>({v:1,name:'',hero:'rook',hull:'duck',xp:0,lv:1,coins:0,tr:0,best:0,heroes:{},own:['rook','zip','patch','nova','rift','ember','moss','echo','flint'],campaign:campaignState(),quests:[],stats:{play:0,win:0,ko:0,cap:0,cry:0,pod:0,mvp:0,home:0},tour:{cup:0,q:[],st:0,sc:1,done:0},ch:{},chests:{},mode:'blitz',map:'',arena:'',fc:0,seen:{},streak:0,set:{sfx:.8,mus:.5,shake:1,q:2,left:0,auto:1},t:0});
export let P=fresh();
let cloud=null,timer=0;
const KEY='towershift.v1';
function clean(o){const f=fresh(),r={...f,...o,set:{...f.set,...o.set},stats:{...f.stats,...o.stats},tour:{...f.tour,...o.tour}};r.campaign=campaignState(r.campaign);r.own=Array.isArray(r.own)?r.own.filter(h=>KIT[h]):[...f.own];for(const h of f.own)if(!r.own.includes(h))r.own.push(h);for(const h in KIT)r.heroes[h]={xp:0,lv:1,mod:0,skin:0,skins:[0],...r.heroes[h]};r.quests=(r.quests||[]).filter(q=>POOL.some(p=>p[0]===q.k)).slice(0,3);while(r.quests.length<3)r.quests.push(newQuest(r.quests.map(q=>q.k)));if(!r.own.includes(r.hero))r.hero='rook';return r}
export function load(){let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}P=clean(o);return P}
// quiet: keep the old time stamp (used while starting up, when nothing was really earned)
export function save(quiet){if(!quiet)P.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}if(cloud&&!quiet){clearTimeout(timer);timer=setTimeout(push,1500)}}
// one write at a time; the newest state always goes last
let busy=false,again=false;
async function push(){if(busy){again=true;return}if(!cloud)return;busy=true;try{await cloud.set(JSON.parse(JSON.stringify(P)))}catch(e){if(!['upstream_error','rate_limited','unavailable'].includes(e?.code))cloud=null}busy=false;if(again){again=false;push()}}
// Progress only ever grows, so the copy with more matches played is the real one. A fresh device never overwrites it.
export const further=(a,b)=>{const x=a.stats?.play||0,y=b.stats?.play||0;return x!==y?x>y:(a.t||0)>(b.t||0)};
// Used by accounts (account.js): where to save online, and swapping in another save.
export const attach=c=>{cloud=c;clearTimeout(timer)};
export function adopt(o){P=clean(JSON.parse(JSON.stringify(o)));save(true);return P}
export const loggedIn=()=>{try{return!!localStorage.getItem('towershift.acct')}catch{return false}};
// If the page has its own store, link it once the server (not a cache) has answered. Says true when a better copy was loaded.
export async function linkCloud(){try{const c=globalThis.claude;if(!c?.use)return loggedIn()?(await import('./account.js')).link():false;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=user&&await user.id();if(!db||!id)return false;const d=db.doc('data/users/'+id+'/profile');
  return await new Promise(res=>{const off=d.onSnapshot(s=>{if(s.metadata?.fromCache||cloud)return;const r=s.exists?s.data():null,better=!!r&&further(r,P);if(better)P=clean(JSON.parse(JSON.stringify(r)));cloud=d;if(better)save(true);else if(!r&&P.stats.play||r&&further(P,r))push();res(better);setTimeout(()=>off?.(),0)},()=>res(false))})}catch{return false}}
export const hero=h=>P.heroes[h];
export function reset(){P=clean({});save()}
export function progress(k,n=1){let hit=0;for(const q of P.quests)if(q.k===k&&q.p<q.n){q.p=Math.min(q.n,q.p+n);if(q.p>=q.n)hit++}return hit}
// adds XP and coins; returns what was unlocked
export function reward(xp,coins,heroId){const out=[];P.coins+=coins;P.xp+=xp;while(P.xp>=lvNeed(P.lv)){P.xp-=lvNeed(P.lv);P.lv++;P.coins+=60;out.push({k:'level',lv:P.lv});for(const u in UNLOCK)if(UNLOCK[u]===P.lv){out.push({k:'unlock',u});}}
  const h=heroId&&P.heroes[heroId];if(h){h.xp+=Math.round(xp*.8);while(h.xp>=heroNeed(h.lv)){h.xp-=heroNeed(h.lv);h.lv++;out.push({k:'hero',h:heroId,lv:h.lv});if(h.lv===2)h.mod=1;if(h.lv===8&&!h.skins.includes(4)){h.skins.push(4);out.push({k:'skin',h:heroId,i:4})}}}return out}
export const mapsOpen=()=>['sky','river',...['temple','duo','peaks','final'].filter(m=>P.lv>=UNLOCK[m])];
// rivals sharpen up as you climb
export const rivalSkill=()=>{const g=P.stats.play;if(g<1)return .08;if(g<3)return .22;return Math.min(.97,.3+P.tr/1100+Math.min(.12,P.streak*.03))};
