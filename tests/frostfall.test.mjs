import assert from 'node:assert/strict';
import {Blitz,KIT,STEP} from '../play/js/blitz.js';
import {Brains} from '../play/js/bots.js';
import {MAPS,ground,Nav,MAP_IDS} from '../play/js/maps.js';
import {mission,available,record,completed,campaignState,FROST} from '../play/js/realms.js';
import * as SV from '../play/js/save.js';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const players=['ember','moss','echo','flint','zip','rook','nova','frost'].map((hero,i)=>({hero,team:i<4?1:2,name:hero,peer:i===0?'me':undefined}));
const create=(realm,map=mission(realm).map)=>new Blitz({realm,map,players,time:mission(realm).time,seed:73});
for(const q of FROST.quests){const s=create(q.id);assert(s.m.realm==='frostfall');for(const p of s.P)assert(ground(s.m,s.st,p.x,p.z).d<0,'spawn must be on solid ground');for(const t of s.T)assert(ground(s.m,s.st,t.x,t.z).d<0,'tower must be on solid ground');for(const p of s.m.plates)assert(p.br>=0);const brain=new Brains(s);for(let i=0;i<900;i++){brain.step(STEP);s.step(STEP)}for(const p of s.P)assert(Number.isFinite(p.x)&&Number.isFinite(p.hp));}
assert.equal(MAP_IDS.length,6);
for(const map of MAP_IDS){const s=new Blitz({map,players,seed:4,time:120});const brain=new Brains(s);for(let i=0;i<120;i++){brain.step(STEP);s.step(STEP)}assert(s.P.every(p=>Number.isFinite(p.x)));}
const s=create('guardian');s.phase='play';s.t=10;s.guardian.inv=0;s.hurt(s.guardian,9999,s.P[0]);assert.equal(s.guardianPhase,2);assert.equal(s.guardian.hp,3700);assert.equal(s.phase,'play');s.guardian.inv=0;s.hurt(s.guardian,9999,s.P[0]);assert.equal(s.guardianDefeated,true);assert.equal(s.win,1);
const h=create('heat');h.phase='play';h.t=10;for(const t of h.T)if(t.type==='work')t.own=1;for(let i=0;i<721;i++)h.realmStep(STEP);assert.equal(h.win,1);assert(h.heatBest>=12);
SV.load();assert.deepEqual(SV.P.own,['havoc','rook','zip','patch','nova','rift','ember','moss','echo','flint']);assert(!available(SV.P.campaign,'guardian'));assert.equal(record(SV.P,'guardian',{player:{},state:s,won:true}),null);
const data=[{player:{cap:1},state:{},won:true},{player:{},state:{heatBest:12},won:true},{player:{gems:3},state:{},won:true},{player:{},state:{},won:true,chest:true},{player:{},state:s,won:true}];
for(let i=0;i<FROST.quests.length;i++){let q=FROST.quests[i];assert(available(SV.P.campaign,q.id));let r=record(SV.P,q.id,data[i]);assert(r.pass&&r.first);assert.equal(record(SV.P,q.id,data[i]).coins,0);}
assert.equal(completed(SV.P.campaign),5);assert(SV.P.own.includes('frost'));SV.save();SV.load();assert.equal(completed(SV.P.campaign),5);assert(SV.P.own.includes('frost'));
storage.set('towershift.v1',JSON.stringify({name:'Old',lv:11,coins:90,own:['rook','zip','patch','nova','duck','ali'],hero:'duck',stats:{play:22},heroes:{duck:{lv:8,xp:9,skin:4,skins:[0,4]}}}));SV.load();assert.equal(SV.P.name,'Old');assert.equal(SV.P.lv,11);assert.equal(SV.P.coins,90);assert.equal(SV.P.hero,'duck');assert.equal(SV.P.heroes.duck.lv,8);assert(SV.P.own.includes('rift'));assert(SV.P.own.includes('ali'));
console.log('PASS: all five missions, bot simulations on every map, guardian phases, progression gates, replay rewards, save persistence and legacy migration.');
const {HeroView,HEROES}=await import('../play/js/models.js');
const {HICO}=await import('../play/js/icons.js');
const {SKINS}=await import('../play/js/view.js');
const {S}=await import('../play/js/ui.js');
for(const id of ['rift','frost','ember','moss','echo','flint']){
  const v=new HeroView(id,{skin:SKINS[id][1]});v.pose(.016,{speed:3,h:1});
  assert(v.mesh.geometry.attributes.position.count>100);
  assert(v.mesh.geometry.attributes.position.array.every(Number.isFinite));
  assert(KIT[id]&&HICO[id]&&HEROES[id]);v.dispose();
}
assert(S.title('').includes('Realm Campaign'));
assert(S.campaign().includes('Frozen Village'));
assert(S.heroes('rift').includes('Rift Lance'));
console.log('PASS: actual 3D hero meshes and menu rendering, all dependencies loaded.');
assert.equal(Object.keys(KIT).length,12);
for(const id of ['ember','moss','echo','flint']){
 assert(SV.P.own.includes(id)&&S.heroes(id).includes(KIT[id].atk));
 const game=create('village'),p=game.P.find(x=>x.hero===id),enemy=game.P[4];
 enemy.x=p.x+1;enemy.z=p.z;enemy.sh=200;p.hp-=400;
 game.attack(p);assert.equal(game.S.length,id==='ember'?3:1);
 game.ability(p);assert(p.ab>0);
 assert(({ember:p.amp>0,moss:p.hp>p.max-400,echo:enemy.slow>0,flint:enemy.sh===0})[id]);
 game.ultimate(p);assert(p.uu===1);
}
console.log('PASS: twelve heroes, four new kits, transferred progress');
for(const id of ['ember','moss','echo','flint']){
 const v=new HeroView(id),g=v.mesh.geometry;
 assert(g.attributes.position.count>10000);
 for(let n=0;n<150;n++){
  if(n===24)v.punch();if(n===66)v.spell();
  v.pose(1/60,{h:.01*n,speed:6,air:n>120?1:0});
  assert(v.B.every(m=>m.elements.every(Number.isFinite)));
 }
 assert(g.index.array.every(i=>i<g.attributes.position.count));v.dispose();
}
console.log('PASS: running, attack, cast and jumping poses and mesh indices');
