import * as F from './foundry.js';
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
// Season one is permanent. Ranked records are separate from quick-play trophies.
export const divisions=['Bronze','Silver','Gold','Crystal','Champion','Legend'];
export const division=rp=>Math.min(5,Math.floor(rp/100));
export const rewards=[40,50,60,70,'rook',80,90,100,110,'zip',120,130,140,150,'nova',180,220,260,340,'lava'];
export const seasonSkins={
 rook:{n:'Black Ice',c:'#263564',glow:'#58fcff'},
 zip:{n:'Solar Flare',c:'#ff542d',glow:'#fff24b'},
 nova:{n:'Polar Light',c:'#09ad94',glow:'#ff9cf5'}
};
export const goals=[['wins',3,'Win 3 ranked games'],['caps',12,'Capture 12 ranked towers'],['games',10,'Finish 10 ranked games']];
function seasonData(raw){
 const s={rp:0,best:0,wins:0,games:0,caps:0,xp:0,claimed:0};
 for(const key in s)if(Number.isSafeInteger(raw?.[key])&&raw[key]>=0)s[key]=raw[key];
 s.best=Math.max(s.rp,s.best);s.xp=Math.min(s.xp,100*rewards.length);
 s.claimed=Math.min(s.claimed,Math.floor(s.xp/100));return s
}
// Reserve a loss on entry. A completed game settles against the original score.
export function enterRanked(){
 const s=P.season,rp=s.rp;
 s.rp=Math.max(division(rp)*100,rp-12);
 save();return rp
}
export function finishSeason(tag,entry,won,draw,caps){
 const s=P.season,ranked=tag==='ranked',before=s.xp;
 let bonus=0,delta=0,promotion=false;
 if(ranked){
  const met=goals.map(([key,n])=>s[key]>=n);
  s.games++;if(won)s.wins++;s.caps+=caps;
  goals.forEach(([key,n],i)=>{if(!met[i]&&s[key]>=n)bonus+=100});
  if(won||draw)s.rp=entry+(won?25:0);
  delta=s.rp-entry;promotion=division(s.rp)>division(entry);
  s.best=Math.max(s.best,s.rp);
 }
 const boost=boostTimes(),gain=((ranked?50:25)+(won?25:0)+bonus)*boost;
 s.xp=Math.min(rewards.length*100,s.xp+gain);
 return {ranked,delta,promotion,gain:s.xp-before,bonus,boost,ready:Math.floor(s.xp/100)-s.claimed}
}
// Friend Release: ten times the Battle Pass XP for one day after claiming.
const DAY=864e5;
const left=(until,span)=>{const t=(until||0)-Date.now();return t>0&&t<=span?t:0},OWNER=72e5;
export const ownerLeft=()=>left(P.ownerBoost,OWNER);
export const boostLeft=()=>ownerLeft()||left(P.boost,DAY);
export const boostTimes=()=>ownerLeft()?1000:left(P.boost,DAY)?10:1;
export const boostText=()=>{const t=boostLeft();return t?(t>36e5?Math.ceil(t/36e5)+' h':Math.ceil(t/6e4)+' min'):''};
export function claimPass(){
 const s=P.season,items=[];
 while(s.claimed<Math.floor(s.xp/100)){
  const prize=rewards[s.claimed++];
  if(prize==='lava'){if(!P.own.includes('lava'))P.own.push('lava');items.push('Lava King')}
  else if(typeof prize==='number'){P.coins+=prize;items.push(prize+' coins')}
  else{
   const h=P.heroes[prize];if(!h.skins.includes(5))h.skins.push(5);
   items.push(seasonSkins[prize].n);
  }
 }
 if(items.length)save();return items
}

// A separate ranked track for Ali. Recording a reward and its claim is one save.
export const aliRewards=[
 [1,400,150],[3,1600,250],[5,3500,400],[8,6000,600],[10,8500,'Solar Emperor']
];
function aliData(raw){
 const r={wins:0,heal:0,claimed:0};
 for(const k in r)if(Number.isSafeInteger(raw?.[k])&&raw[k]>=0)r[k]=raw[k];
 r.claimed=Math.min(aliRewards.length,r.claimed);return r
}
export function aliReady(i){
 const a=P.aliPass,t=aliRewards[i];
 return !!t&&P.own.includes('ali')&&a.wins>=t[0]&&a.heal>=t[1]
}
export function recordAli(me,won){
 if(!F.openSeason||me.hero!=='ali'||!P.own.includes('ali'))return;
 P.aliPass.wins+=won?1:0;P.aliPass.heal+=Math.max(0,Math.floor(me.heal||0))
}
export function claimAli(i){
 if(i!==P.aliPass.claimed||!aliReady(i))return;
 const prize=aliRewards[i][2];P.aliPass.claimed++;
 if(typeof prize==='number')P.coins+=prize;
 else if(!P.heroes.ali.skins.includes(5))P.heroes.ali.skins.push(5);
 save();return typeof prize==='number'?prize+' coins':prize
}

const fresh=()=>({v:1,aliPass:aliData(),foundry:F.foundrySave(),season:seasonData(),name:'',hero:'rook',hull:'duck',xp:0,lv:1,coins:0,tr:0,best:0,heroes:{},own:['havoc','rook','zip','patch','nova','rift','ember','moss','echo','flint'],campaign:campaignState(),quests:[],stats:{play:0,win:0,ko:0,cap:0,cry:0,pod:0,mvp:0,home:0},tour:{cup:0,q:[],st:0,sc:1,done:0},ch:{},chests:{},mode:'blitz',map:'',arena:'',fc:0,seen:{},streak:0,set:{sfx:.8,mus:.5,shake:1,q:2,left:0,auto:1},t:0});
export let P=fresh();
let cloud=null,timer=0;
const base=globalThis.privateBuild?'towershift.preview.242':'towershift.v1';
let KEY=base;
const badges=[];
export let badge='';
export async function identify(input){
 if(!globalThis.privateBuild||badge)return '';
 const token=input.toUpperCase().replace(/[\s-]/g,'');
 if(token.length>30)return '';
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const digest=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 const index=badges.indexOf(digest);
 return index<0?'':String(index+1).padStart(2,'0')
}
export function switchProfile(id,skins){
 if(!globalThis.privateBuild)return;
 save();badge=id;globalThis.activeTester=!!badge;KEY=badge?base+'.badge.'+badge:base;
 load();if(badge){testerAccess(skins);if(!P.name)P.name='Tester '+badge}
 save(true)
}
function clean(o){const f=fresh(),r={...f,...o,set:{...f.set,...o.set},stats:{...f.stats,...o.stats},tour:{...f.tour,...o.tour}};r.aliPass=aliData(o.aliPass);r.foundry=F.foundrySave(o.foundry);r.season=seasonData(o.season);r.campaign=campaignState(r.campaign);r.own=Array.isArray(r.own)?r.own.filter(h=>KIT[h]):[...f.own];for(const h of f.own)if(!r.own.includes(h))r.own.push(h);for(const h in KIT)r.heroes[h]={xp:0,lv:1,mod:0,skin:0,skins:[0],...r.heroes[h]};r.quests=(r.quests||[]).filter(q=>POOL.some(p=>p[0]===q.k)).slice(0,3);while(r.quests.length<3)r.quests.push(newQuest(r.quests.map(q=>q.k)));r.heroes.hush={xp:0,lv:1,mod:0,skin:0,skins:[0],...r.heroes.hush};if(!r.own.includes(r.hero)&&r.hero!=='hush')r.hero='rook';return r}
// Local rewards are per save. Keep the code table separate from tester privileges.
const codes=new Map([['CALDERA',2500],['SOLARALI',1500],['FROSTBITE',1000]]);
// The owner's code is checked against a one-way hash, so it cannot be read from these files.
export async function redeemOwner(value){
 const code=value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==16||!globalThis.crypto?.subtle)return '';
 const text=new TextEncoder(),key=await crypto.subtle.importKey('raw',text.encode(code),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:text.encode('towershift'),iterations:200000},key,256);
 const hash=[...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join(''),n=PACKS.indexOf(hash);
 if(n>=0){
  if(P.packOpen===n)return '+pack';
  if(P.packs?.length)return 'This save already had a Tester Pack.';
  P.packs=[n];P.packOpen=n;save();return '+pack'
 }
 if(hash!=='735a21b5c7031c378fc03253245726fc76de1cd0feebbf42cba2417cacee0bae')return '';
 P.ownerBoost=Date.now()+OWNER;save();return '+1,000x XP for 2 hours'
}
// Tester Packs: one personal code each, stored as one-way hashes. The tester picks the items.
const PACKS=["844d92579c1d39414b0349b2d977de2ce7feb1f9a8a72d49287e499cd761f09e", "3ea3460ca1df26c0a80d35b3a396af7b4cfe1767b514aea3ec2587463f3b0f52", "db99ab8de8496dd56565ada29bb072a999317303515a5142aebe4e7fa8f05f1c", "151e4927f19cd20f7cb22f9db2944f907a84f9fdca39bc14d9c3c81661b3841a", "e68c35b1601f05e4147deb7eee28b3be2b568f94c8de00ba03c704b9781d9035", "fa02d929ce98ca4c3eb969ec1d04377040bcbf311028a616e04faf259c99ece0", "f5c27ae95cbb69e08295c2355708e841e49b9cf3597bd6eaf4ddc5d85ae4e895", "dc1eec5f1a80895b0f9439ea60be4de29fe4debb38d377f372b702d3b392cd02", "f933d9ccdca6cb55ac823fff87c680809a9d47a6797d8214e1ad676538e90d8b", "ab2c4147e7a46dc90445e19812aaf72888d26a18af92bde28196802d3ebe0bef"];
export const PACK_MIN=10,PACK_MAX=15;
export const packReady=()=>Number.isInteger(P.packOpen);
// everything this save does not own yet: 'hero' or 'hero/skin'
export function packItems(skins){const out=[];for(const h in KIT){if(!P.own.includes(h))out.push(h);skins[h].forEach((s,i)=>{if(i&&!P.heroes[h].skins.includes(i))out.push(h+'/'+i)})}return out}
export function claimPack(items,all){
 if(!packReady()||new Set(items).size!==items.length||items.length<Math.min(PACK_MIN,all.length)||items.length>PACK_MAX)return false;
 for(const it of items){const [h,s]=it.split('/');if(!all.includes(it)||s&&!P.own.includes(h)&&!items.includes(h))return false}
 for(const it of items){const [h,s]=it.split('/');if(s)P.heroes[h].skins.push(+s);else P.own.push(h)}
 P.packOpen=null;save();return true
}
export function redeemCode(value){
 const code=value.toUpperCase().replace(/[^A-Z0-9]/g,''),amount=codes.get(code),boost=code==='FRIENDRELEASE';
 if(!code)return 'Enter a code first.';
 if(!amount&&!boost)return 'Unknown code. Check the spelling.';
 const used=Array.isArray(P.redeemed)?P.redeemed:[];
 if(used.includes(code))return boost&&left(P.boost,DAY)?'Already active. '+Math.ceil(left(P.boost,DAY)/36e5)+' h left.':'Already claimed on this save.';
 const next={...P,redeemed:[...used,code],coins:P.coins+(amount||0),t:Date.now()};
 if(boost)next.boost=Date.now()+DAY;
 try{localStorage.setItem(KEY,JSON.stringify(next))}catch{return 'Could not save this code. Free some storage and try again.'}
 P=next;save();
 return boost?'+10x Battle Pass XP for 24 hours':'+'+amount.toLocaleString('en')+' coins • '+code;
}
export function testerAccess(skins){
 if(!badge||P.testerGrant)return;
 P.own=Object.keys(KIT);P.lv=Math.max(P.lv,8);
 if(!P.testerGrant){P.coins+=100000;P.testerGrant=true}
 for(const id of P.own){
  const h=P.heroes[id];h.lv=Math.max(h.lv,8);h.skins=skins[id].map((_,i)=>i);
 }
 P.season.xp=rewards.length*100;P.season.claimed=rewards.length;
 P.aliPass={wins:10,heal:8500,claimed:aliRewards.length};
 for(const id of F.ids)Object.assign(P.foundry[id],{wins:16,points:F.units[id].target,record:3,claimed:F.tiers.length});
}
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
export async function linkCloud(){if(globalThis.privateBuild)return false;try{const c=globalThis.claude;if(!c?.use)return loggedIn()?(await import('./account.js')).link():false;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=user&&await user.id();if(!db||!id)return false;const d=db.doc('data/users/'+id+'/profile');
  return await new Promise(res=>{const off=d.onSnapshot(s=>{if(s.metadata?.fromCache||cloud)return;const r=s.exists?s.data():null,better=!!r&&further(r,P);if(better)P=clean(JSON.parse(JSON.stringify(r)));cloud=d;if(better)save(true);else if(!r&&P.stats.play||r&&further(P,r))push();res(better);setTimeout(()=>off?.(),0)},()=>res(false))})}catch{return false}}
export const hero=h=>P.heroes[h];
export function reset(){P=clean({});save()}
export function progress(k,n=1){let hit=0;for(const q of P.quests)if(q.k===k&&q.p<q.n){q.p=Math.min(q.n,q.p+n);if(q.p>=q.n)hit++}return hit}
// adds XP and coins; returns what was unlocked
export function reward(xp,coins,heroId){const out=[];P.coins+=coins;P.xp+=xp;while(P.xp>=lvNeed(P.lv)){P.xp-=lvNeed(P.lv);P.lv++;P.coins+=60;out.push({k:'level',lv:P.lv});for(const u in UNLOCK)if(UNLOCK[u]===P.lv){out.push({k:'unlock',u});}}
  const h=heroId&&heroId!=='hush'&&P.heroes[heroId];if(h){h.xp+=Math.round(xp*.8);while(h.xp>=heroNeed(h.lv)){h.xp-=heroNeed(h.lv);h.lv++;out.push({k:'hero',h:heroId,lv:h.lv});if(h.lv===2)h.mod=1;if(h.lv===8&&!h.skins.includes(4)){h.skins.push(4);out.push({k:'skin',h:heroId,i:4})}}}return out}
export const mapsOpen=()=>['sky','river',...['temple','duo','peaks','final'].filter(m=>P.lv>=UNLOCK[m])];
// rivals sharpen up as you climb
export const rivalSkill=()=>{const g=P.stats.play;if(g<1)return .08;if(g<3)return .22;return Math.min(.97,.3+P.tr/1100+Math.min(.12,P.streak*.03))};
