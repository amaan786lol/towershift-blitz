// The arena editor. It works on the real 3D arena: touch a piece, drag it, let go.
// Everything happens to a draft. Only Apply writes to the match, never to the map catalogue.
import {MAPS,Nav,strip,sdIsle,sdStrip,ground,clamp,platPos,groundY} from './maps.js';
import {THREE as T} from './engine.js';
import {glyph} from './symbols.js';
import {clip} from './combat.js';
import {sfx} from './audio.js';
const copy=o=>JSON.parse(JSON.stringify(o)),dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const swatches=['#ffd187','#6ce7ff','#ff778d'],kinds={player:'Fighter',tower:'Tower',gem:'Crystal',pad:'Launch pad',land:'Landing spot',plate:'Bridge switch',chest:'Chest',wall:'Pillar',deco:'Tree',end:'Bridge end',bridge:'Bridge',size:'Island edge',isle:'Island',plat:'Moving platform'};
const adds=[['island','Island'],['bridge','Bridge'],['wall','Pillar'],['pad','Pad']];
const HELP='Touch anything and drag it. Drag the sky to look around, pinch to zoom.';
const parts=['isles','bridges','towers','deco','solids','pads','gems','plates','plats','chest'];
function bridge(a,b,old={}){return strip(a.x,a.z,b.x,b.z,old.w||5,{kind:old.kind||'stage',arch:old.arch??.22,link:old.link||null,sw:!!old.sw,custom:old.custom??true})}
function makeDais(m,p,r){if(!m.isles.some(o=>sdIsle(o,p.x,p.z)<=-r+.5))m.isles.push({x:p.x,z:p.z,r,custom:true,id:'Hush',y:.024})}
function refresh(m){
 m.home=[null,m.towers.find(t=>t.home===1),m.towers.find(t=>t.home===2)];
 m.block=[...m.towers.map(t=>({x:t.x,z:t.z,r:t.home?2.25:1.85,shot:1,tower:1})),...m.deco.map(o=>({x:o.x,z:o.z,r:o.r,shot:o.k==='rock'?1:0})),
 ...m.gems.map(o=>({x:o.x,z:o.z,r:.75,shot:0})),...m.solids.map(o=>({x:o.x,z:o.z,r:o.r,shot:1}))];
 for(const p of m.plates)p.br=m.bridges.findIndex(b=>b.link===p.link);
 m.plates=m.plates.filter(p=>p.br>=0)
}
function clean(m,p,r,not){const keep=o=>o===not||dist(p,o)>r+o.r;m.deco=m.deco.filter(keep);m.solids=m.solids.filter(keep)}
function protect(m){
 // Capture areas and respawn points stay valid even if the surrounding land is removed.
 for(const t of m.towers)makeDais(m,t,t.home?8.6:5.6);
 for(const p of [...m.gems,...m.pads,...m.plates,...(m.chest?[m.chest]:[])])makeDais(m,p,2.35);
 for(const p of m.pads)makeDais(m,{x:p.tx,z:p.tz},2.8)
}
function boxBounds(m){
 let b=[...MAPS[m.id].bounds];
 for(const o of m.isles){const x=o.r||o.w,z=o.r||o.d;b=[Math.min(b[0],o.x-x),Math.min(b[1],o.z-z),Math.max(b[2],o.x+x),Math.max(b[3],o.z+z)]}
 m.bounds=b
}
function snapPlayer(S,p,to){
 const on=ground(S.m,S.st,to.x,to.z,.7);let x=on.x,z=on.z;
 for(let i=0;i<98;i++){
  let a=i*2.4,r=.55*Math.sqrt(i),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
  if(ground(S.m,S.st,X,Z).d<-.4&&!S.m.block.some(b=>Math.hypot(b.x-X,b.z-Z)<b.r+.6)){x=X;z=Z;break}
 }
 Object.assign(p,{x,z,_x:x,_z:z,y:0,_y:0,kx:0,kz:0,vx:0,vz:0,jp:0,fly:0,dt:0,slamT:0,tub:0})
}
const store=id=>'ts-hush-arena-'+id;
export class Atlas{
 constructor(match,root,exit){
  this.match=match;this.root=root;this.exit=exit;this.history=[];this.V=match.V;this.st=match.app.stage;
  const S=match.S;
  this.d={m:copy(S.m),br:[...S.st.br],P:S.P.map(p=>({x:p.x,z:p.z,id:p.id,team:p.team,live:p.st==='alive'&&!p.erased}))};
  this.d.m.gems.forEach((o,i)=>o.src=i);refresh(this.d.m);
  const [x,z,X,Z]=MAPS[S.map].bounds;this.bounds=[x-16,z-16,X+16,Z+16];
  root.classList.add('atlas3d');document.body.classList.add('editing');
  root.innerHTML=`<canvas class="atlas-over" aria-label="Arena. Drag any piece to move it."></canvas>
   <header class="atlas-top"><div><small>TIME IS STOPPED</small><h2>Edit arena</h2></div>
   <div class="atlas-actions"><button data-map="undo" aria-label="Undo" disabled>${glyph('undo')}<span>Undo</span></button><button data-map="reset" aria-label="Restore original arena">${glyph('reset')}<span>Original</span></button><button data-map="exit" aria-label="Cancel">${glyph('close')}</button></div></header>
   <div class="atlas-dock"><p class="atlas-tip" role="status"></p>
    <nav class="atlas-add"><b>Add</b>${adds.map(([k,n])=>`<button data-add="${k}">${n}</button>`).join('')}</nav>
    <nav class="atlas-sel" hidden><b></b><button data-act="grow">Bigger</button><button data-act="shrink">Smaller</button><button data-act="copy">Copy</button><button data-act="delete" class="hot">Delete</button></nav>
    <footer><button data-map="save">Save layout</button><button data-map="load">Load</button><button class="h-primary" data-map="apply">Play it ${glyph('next')}</button></footer></div>`;
  const $=q=>root.querySelector(q);this.tip=$('.atlas-tip');this.undo=$('[data-map=undo]');this.canvas=$('canvas');this.ctx=this.canvas.getContext('2d');
  this.addBar=$('.atlas-add');this.selBar=$('.atlas-sel');this.loadB=$('[data-map=load]');this.loadB.disabled=!this.saved();
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;const k=b.dataset.map;
   if(b.dataset.add)this.add(b.dataset.add);else if(b.dataset.act)this.act(b.dataset.act);
   else if(k==='exit')exit();else if(k==='apply')this.apply();else if(k==='save')this.save();else if(k==='load')this.load();
   else if(k==='undo'&&this.history.length){const old=this.d;this.d=this.history.pop();this.pick1(null);this.build(old.m);this.say('Undone.')}
   else if(k==='reset'){this.remember();const old=this.d.m;this.d.m=copy(MAPS[S.map]);this.d.m.gems.forEach((o,i)=>o.src=i);refresh(this.d.m);this.d.br=this.d.m.bridges.map(()=>0);this.pick1(null);this.build(old);this.say('Original arena is back. Undo brings yours back.')}
  };
  this.fingers=new Map();const cv=this.canvas;
  cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}this.fingers.set(e.pointerId,[e.clientX,e.clientY]);if(this.fingers.size===2){this.cancelDrag();this.pinch=this.span()}else if(this.fingers.size===1)this.begin(e)};
  cv.onpointermove=e=>{
   if(!this.fingers.has(e.pointerId)){if(e.pointerType!=='touch'){this.at=[e.clientX,e.clientY];this.hover=this.find(this.world(e.clientX,e.clientY),e.pointerType);cv.style.cursor=this.hover?'grab':'default'}return}
   const was=this.fingers.get(e.pointerId);this.fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(this.fingers.size===2){const p=this.pinch,q=this.span();if(p){this.zoom(p.l/Math.max(20,q.l));this.slide(p.x,p.y,q.x,q.y)}this.pinch=q}
   else if(this.drag)this.move(this.world(e.clientX,e.clientY));else if(this.pan)this.slide(...was,e.clientX,e.clientY)
  };
  const up=e=>{if(!this.fingers.delete(e.pointerId))return;this.pinch=null;this.pan=false;if(this.drag)this.drop(e.type==='pointercancel')};
  cv.onpointerup=up;cv.onpointercancel=up;cv.onwheel=e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*.0012))};
  this.cost=60;this.time=0;this.last=performance.now();this.keep={up:this.st.up,roll:this.st.roll,fov:this.st.fov};this.fit();
  this.frame=now=>{this.raf=requestAnimationFrame(this.frame);this.tick(Math.min(.05,Math.max(0,(now-this.last)/1000)));this.last=now};
  this.st.begin();this.st.labels(false);
  this.pick1(null);this.say(HELP);this.raf=requestAnimationFrame(this.frame)
 }
 say(t){this.tip.textContent=t}
 // ---- camera ----
 aim(){
  const s=this.st;s.up=0;s.roll=0;s.fov=40;s.yaw=this.V.yaw??s.yaw;s.pitch=1.18;s.dist=this.dist;s.focus.set(this.fx,0,this.fz);s.shk=0;
  s.place(0,Math.min(46,this.dist*.62));s.cam.updateMatrixWorld()
 }
 fit(){
  const [x,z,X,Z]=this.d.m.bounds,s=this.st,pt=[[x,z],[X,z],[x,Z],[X,Z]];this.fx=(x+X)/2;this.fz=(z+Z)/2;
  const top=66,bottom=Math.min(210,s.h*.36),H=s.h-top-bottom;
  for(this.dist=36;this.dist<230;this.dist+=4){
   this.aim();const q=pt.map(p=>s.proj(p[0],0,p[1])),w=Math.max(...q.map(a=>a.x))-Math.min(...q.map(a=>a.x)),h=Math.max(...q.map(a=>a.y))-Math.min(...q.map(a=>a.y));
   if(w<s.w*1.02&&h<H*1.06){this.slide(0,(Math.max(...q.map(a=>a.y))+Math.min(...q.map(a=>a.y)))/2,0,top+H/2);break}
  }
  this.far=this.dist*1.25;this.aim()
 }
 zoom(k){this.dist=clamp(this.dist*k,22,this.far);this.aim()}
 slide(x,y,X,Y){const a=this.world(x,y),b=this.world(X,Y),[l,t,r,d]=this.bounds;this.fx=clamp(this.fx+a.x-b.x,l,r);this.fz=clamp(this.fz+a.z-b.z,t,d);this.aim()}
 span(){const [a,b]=[...this.fingers.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,l:Math.hypot(a[0]-b[0],a[1]-b[1])}}
 // a point on the screen, dropped straight onto the arena floor
 world(cx,cy){
  const s=this.st,c=s.cam,v=new T.Vector3(cx/s.w*2-1,1-cy/s.h*2,.5).unproject(c).sub(c.position),k=-c.position.y/Math.min(-.001,v.y),[x,z,X,Z]=this.bounds;
  return {x:clamp(c.position.x+v.x*k,x-60,X+60),z:clamp(c.position.z+v.z*k,z-60,Z+60)}
 }
 px(){return this.dist*.728/this.st.h} // world units under one pixel
 // ---- picking ----
 find(p,type){
  const m=this.d.m,reach=(type==='touch'?26:15)*this.px();let best=null,score=1;
  const near=(t,o,r,x=o.x,z=o.z,bias=0)=>{const d=Math.hypot(x-p.x,z-p.z)/Math.max(r,reach)+bias;if(d<score){score=d;best={t,o}}};
  const s=this.sel;
  if(s&&(s.t==='bridge'||s.t==='end')){near('end',s.o,1.5,s.o.ax,s.o.az,-.6);if(best?.t==='end')best.which='a';const k=score;near('end',s.o,1.5,s.o.bx,s.o.bz,-.6);if(score<k)best.which='b'}
  if(s&&(s.t==='isle'||s.t==='size')){const h=this.handle(s.o);near('size',s.o,1.4,h.x,h.z,-.6)}
  if(best)return best;
  for(const o of this.d.P)if(o.live){
   const q=this.st.proj(o.x,o.id===this.match.me?5.2:3.2,o.z);if(this.at&&Math.hypot(q.x-this.at[0],q.y-this.at[1])<(type==='touch'?19:12))return {t:'player',o};
   near('player',o,1.2,o.x,o.z,.35)
  }
  for(const o of m.gems)near('gem',o,1);for(const o of m.pads){near('pad',o,1.6);near('land',o,1.6,o.tx,o.tz,.1)}
  for(const o of m.plates)near('plate',o,1.5);if(m.chest)near('chest',m.chest,1);
  for(const o of m.solids)near('wall',o,o.r);for(const o of m.towers)near('tower',o,o.home?3.4:2.7);
  if(best)return best;
  // trees are small and everywhere: they need a direct touch, so islands stay easy to grab
  {let o=null,k=1;for(const q of m.deco){const d=dist(q,p)/Math.max(q.r*.9,(type==='touch'?8:7)*this.px());if(d<k){k=d;o=q}}if(o)return {t:'deco',o}}
  m.plats.forEach(o=>{const q=platPos(o,this.time,{});near('plat',o,o.r,q.x,q.z)});if(best)return best;
  let b=null,bd=Math.min(1,reach*.4);for(const o of m.bridges){const d=sdStrip(o,p.x,p.z);if(d<bd){bd=d;b=o}}
  let i=null,id=reach*.3;for(const o of m.isles){const d=sdIsle(o,p.x,p.z);if(d<id){id=d;i=o}}
  if(i&&(!b||id<-.4))return {t:'isle',o:i};return b?{t:'bridge',o:b}:i?{t:'isle',o:i}:null
 }
 handle(o){const a=Math.PI/4+(this.V.yaw||0);if(o.r)return {x:o.x+Math.sin(a)*o.r,z:o.z+Math.cos(a)*o.r};const s=Math.sign(Math.sin(a))||1,c=Math.sign(Math.cos(a))||1,k=(o.c||0)*.29;return {x:o.x+s*(o.w-k),z:o.z+c*(o.d-k)}}
 pick1(s){
  this.sel=s;this.addBar.hidden=!!s;this.selBar.hidden=!s;if(!s)return;
  this.selBar.querySelector('b').textContent=s.t==='deco'&&s.o.k==='rock'?'Rock':kinds[s.t];const on=(k,v)=>{this.selBar.querySelector(`[data-act=${k}]`).hidden=!v};
  const land=['isle','size','bridge','end'].includes(s.t);on('grow',land||s.t==='wall');on('shrink',land||s.t==='wall');on('copy',['isle','size','bridge','end','wall','deco','pad','land','gem'].includes(s.t));on('delete',!['player','tower','plat'].includes(s.t))
 }
 // ---- dragging ----
 begin(e){
  this.at=[e.clientX,e.clientY];const p=this.world(e.clientX,e.clientY),hit=this.find(p,e.pointerType);
  if(!hit){this.pick1(null);this.pan=true;this.say(HELP);return}
  this.pick1(hit);this.drag={p,start:copy(this.d),moved:false,links:this.grab(hit),px:[e.clientX,e.clientY]};sfx('ui');
  this.say({player:'Drag this fighter anywhere.',tower:'Drag the tower. Its capture ring comes along.',isle:'Drag the island. Everything standing on it moves too. Pull the gold dot to resize.',size:'Pull to resize the island.',bridge:'Drag the bridge, or pull a gold dot to re-aim one end.',end:'Pull this end wherever you want the bridge to go.',pad:'Drag the launch pad. Its landing spot is the dotted ring.',land:'This is where the pad throws you.',plate:'Step on this switch to open its bridge.'}[hit.t]||'Drag it where you want it.')
 }
 // every point that travels with the piece, with where it started
 grab({t,o,which}){
  const m=this.d.m,l=[],pt=(q,x='x',z='z')=>l.push({q,x,z,x0:q[x],z0:q[z]});
  if(t==='land')pt(o,'tx','tz');else if(t==='end')pt(o,which+'x',which+'z');else if(t==='bridge'){pt(o,'ax','az');pt(o,'bx','bz')}
  else if(t==='plat'){pt(o.a,0,1);pt(o.b,0,1)}else if(t!=='size')pt(o);
  if(t==='isle'){
   const inside=(x,z)=>sdIsle(o,x,z)<.18;
   for(const q of [...m.towers,...m.deco,...m.solids,...m.gems,...m.plates,...(m.chest?[m.chest]:[]),...this.d.P])if(inside(q.x,q.z))pt(q);
   for(const q of m.pads){if(inside(q.x,q.z))pt(q);if(inside(q.tx,q.tz))pt(q,'tx','tz')}
   for(const q of m.bridges){if(inside(q.ax,q.az))pt(q,'ax','az');if(inside(q.bx,q.bz))pt(q,'bx','bz')}
  }
  return l
 }
 move(p){
  const g=this.drag,s=this.sel,m=this.d.m,dx=p.x-g.p.x,dz=p.z-g.p.z,[x,z,X,Z]=this.bounds;
  if(!g.moved){if(Math.hypot(dx,dz)<7*this.px())return;g.moved=true;this.history.push(g.start);if(this.history.length>50)this.history.shift()}
  if(s.t==='size'){const o=s.o;if(o.r)o.r=clamp(Math.hypot(p.x-o.x,p.z-o.z),2.6,22);else{o.w=clamp(Math.abs(p.x-o.x),4,24);o.d=clamp(Math.abs(p.z-o.z),4,24);o.c=Math.min(o.c,o.w*.7,o.d*.7)}}
  else for(const l of g.links){l.q[l.x]=clamp(l.x0+dx,x,X);l.q[l.z]=clamp(l.z0+dz,z,Z)}
  if(['isle','bridge','end'].includes(s.t))for(const b of m.bridges)if(g.links.some(l=>l.q===b))Object.assign(b,bridge({x:b.ax,z:b.az},{x:b.bx,z:b.bz},b));
  this.bad=this.issue();this.live();
  // On a quick device the land itself follows the finger; otherwise its outline does, and it lands on release.
  if(!['player','tower'].includes(s.t)&&this.cost<20&&this.time-(g.at||0)>.06){g.at=this.time;this.build()}
 }
 issue(){
  const m=this.d.m,t=this.sel?.t;
  if(['tower','isle'].includes(t))for(let i=0;i<m.towers.length;i++)for(let j=0;j<i;j++)if(dist(m.towers[i],m.towers[j])<9)return 'Towers need more room between them.';
  if((t==='end'||t==='bridge')&&this.sel.o.hl*2<3)return 'Make the bridge a bit longer.';
  if(t==='gem'&&m.towers.some(o=>dist(o,this.sel.o)<2.6))return 'Keep the crystal clear of the tower.';
  return ''
 }
 cancelDrag(){const g=this.drag;this.drag=null;if(!g?.moved)return;this.d=this.history.pop();this.bad='';this.pick1(null);this.build()}
 drop(cancel){
  const g=this.drag,s=this.sel;if(cancel){this.cancelDrag();return}this.drag=null;if(!g.moved)return;
  if(this.bad){const why=this.bad;this.d=this.history.pop();this.bad='';this.pick1(null);this.build();this.say(why);sfx('no');return}
  this.settle(s);this.build();const o=s.o,at=s.t==='plat'?platPos(o,this.time,{}):s.t==='land'?{x:o.tx,z:o.tz}:s.t==='bridge'||s.t==='end'?{x:o.cx,z:o.cz}:o;
  this.V.fx.ring(at.x,at.z,.6,5,'#ffe2a6',.4);this.V.fx.puff(at.x,at.z,8,'#cfc3ff',7);sfx('build');this.say(kinds[s.t]+' placed. Undo if you don’t like it.');this.d.where={x:at.x,z:at.z};this.d.action=s.t
 }
 // nothing is ever left hanging in the air: a platform forms underneath
 settle({t,o}){
  const m=this.d.m,on=(q,r)=>makeDais(m,q,r);
  if(t==='player'&&!m.bridges.some(b=>sdStrip(b,o.x,o.z)<-.5))on(o,2.85);
  if(t==='tower'){on(o,o.home?8.6:5.6);clean(m,o,3.65)}
  if(t==='isle')for(const q of m.towers)clean(m,q,3);
  if(t==='size')protect(m);
  if(['gem','pad','plate','chest','wall','deco'].includes(t))on(o,2.35);if(t==='pad'||t==='land')on({x:o.tx,z:o.tz},2.8);
  if(t==='end'||t==='bridge'){on({x:o.ax,z:o.az},2.8);on({x:o.bx,z:o.bz},2.8)}
  refresh(m);boxBounds(m)
 }
 remember(){this.history.push(copy(this.d));if(this.history.length>50)this.history.shift()}
 add(k){
  const m=this.d.m;if(m.isles.length+m.bridges.length+m.solids.length>150)return this.say('That’s a full arena. Delete something first.');
  const s=this.st,c=this.world(s.w/2,66+(s.h-66-Math.min(210,s.h*.36))/2),prev=copy(m);this.remember();let sel;
  if(k==='island'){const o={...c,r:6.25,id:'Hush',custom:true,y:.02+(m.isles.length%8)*.004};m.isles.push(o);sel={t:'isle',o}}
  if(k==='wall'){let o={...c,r:1.27,k:'pillar',custom:true};for(let i=0;i<90&&m.block.some(b=>dist(b,o)<2.2+b.r);i++)Object.assign(o,{x:c.x+Math.sin(i*2.4)*Math.sqrt(i),z:c.z+Math.cos(i*2.4)*Math.sqrt(i)});m.solids.push(o);sel={t:'wall',o}}
  if(k==='bridge'){const a=this.V.yaw||0,o=bridge({x:c.x-7*Math.cos(a),z:c.z+7*Math.sin(a)},{x:c.x+7*Math.cos(a),z:c.z-7*Math.sin(a)});m.bridges.push(o);this.d.br.push(0);sel={t:'bridge',o}}
  if(k==='pad'){const a=this.V.yaw||0,o={...c,tx:c.x-14*Math.sin(a),tz:c.z-14*Math.cos(a)};m.pads.push(o);sel={t:'pad',o}}
  if(k!=='bridge')this.settle(sel);else{refresh(m);boxBounds(m)}
  this.pick1(sel);this.d.action=k;this.d.where=c;this.build(prev);sfx('build');this.say(kinds[sel.t]+' added. Now drag it into place.')
 }
 act(k){
  const s=this.sel,m=this.d.m;if(!s)return;const {o}=s,isle=s.t==='isle'||s.t==='size',br=s.t==='bridge'||s.t==='end';this.remember();const fail=t=>{this.history.pop();this.say(t);sfx('no')};
  if(k==='grow'||k==='shrink'){
   const f=k==='grow'?1.15:1/1.15;
   if(isle){if(o.r)o.r=clamp(o.r*f,2.6,22);else{o.w=clamp(o.w*f,4,24);o.d=clamp(o.d*f,4,24);o.c=Math.min(o.c,o.w*.7,o.d*.7)}protect(m)}
   else if(br)Object.assign(o,bridge({x:o.ax,z:o.az},{x:o.bx,z:o.bz},{...o,w:clamp(o.w*f,2.4,11)}));else o.r=clamp(o.r*f,.8,2.6)
  }else if(k==='copy'){
   const q=copy(o),d=isle?(o.r||o.w)*1.5+2:4;let sel;
   if(br){Object.assign(q,bridge({x:o.ax+5,z:o.az+5},{x:o.bx+5,z:o.bz+5},{...o,link:null,sw:false}));m.bridges.push(q);this.d.br.push(0);sel={t:'bridge',o:q}}
   else{q.x+=d*.7;q.z+=d*.7;q.custom=true;if(isle){m.isles.push(q);sel={t:'isle',o:q}}else{const t=s.t==='land'?'pad':s.t;delete q.src;({wall:m.solids,deco:m.deco,pad:m.pads,gem:m.gems})[t].push(q);sel={t,o:q};this.settle(sel)}}
   this.pick1(sel)
  }else{
   if(isle){if(m.isles.length<2)return fail('Keep at least one island.');m.isles.splice(m.isles.indexOf(o),1);const land=p=>m.isles.some(i=>sdIsle(i,p.x,p.z)<0);m.solids=m.solids.filter(land);m.deco=m.deco.filter(land);protect(m)}
   else if(br){const i=m.bridges.indexOf(o);m.bridges.splice(i,1);this.d.br.splice(i,1)}
   else if(s.t==='chest')m.chest=null;
   else{const key={wall:'solids',deco:'deco',pad:'pads',land:'pads',gem:'gems',plate:'plates'}[s.t];m[key]=m[key].filter(q=>q!==o)}
   this.pick1(null)
  }
  refresh(m);boxBounds(m);this.build();sfx(k==='delete'?'break':'build');this.say({grow:'Bigger.',shrink:'Smaller.',copy:'Copied. Drag the new one into place.',delete:'Gone. Undo brings it back.'}[k])
 }
 // ---- keeping a favourite ----
 saved(){try{return JSON.parse(localStorage.getItem(store(this.match.S.map)))}catch{return null}}
 save(){try{const o={};for(const k of parts)o[k]=this.d.m[k];localStorage.setItem(store(this.match.S.map),JSON.stringify(o));this.loadB.disabled=false;this.say('Layout saved for '+this.d.m.name+' on this device.');sfx('ok')}catch{this.say('This browser won’t let me save here.')}}
 load(){
  const o=this.saved();if(!o||!o.isles?.length||o.towers?.length!==this.d.m.towers.length)return this.say('No saved layout for this arena yet.');
  this.remember();const prev=this.d.m,m=this.d.m=copy(prev);for(const k of parts)m[k]=copy(o[k]??null)||(k==='chest'?null:[]);
  this.d.br=m.bridges.map(()=>0);refresh(m);boxBounds(m);this.pick1(null);this.build(prev);this.say('Your saved layout is in.');sfx('ok')
 }
 // ---- the 3D side ----
 build(before=null){
  const t=performance.now(),V=this.V;V.rebuild(this.d.m,{before});this.dirty=true;this.live();this.cost=performance.now()-t
 }
 // fighters and towers are separate models, so they always follow live
 live(){
  const V=this.V,m=this.d.m;
  m.towers.forEach((t,i)=>{const v=V.T[i],lift=this.drag?.moved&&this.drag.links.some(l=>l.q===t)?.9:0;v.g.position.set(t.x,lift,t.z);v.baseRing.position.set(t.x,.06,t.z)});
  for(const p of this.d.P)if(p.live){const v=V.H[p.id],up=this.drag?.moved&&this.sel?.o===p?1.2:0;v.g.position.set(p.x,groundY(m,p.x,p.z)+up,p.z)}
 }
 tick(dt){
  this.time+=dt;const V=this.V,S=this.match.S,m=this.d.m;
  V.W.tick(dt,this.time,{m,gem:m.gems.map(()=>0),chest:m.chest?1:0,st:{br:m.bridges.map(b=>b.sw?9:0),pl:m.plats.map(p=>platPos(p,this.time,{}))}});
  V.fx.begin();for(const v of V.T)v.tick(dt,0);
  for(const p of this.d.P)if(p.live){const v=V.H[p.id];if(v.pose&&v.rig)v.pose(dt,{speed:0,h:v.hh||0,air:0})}
  V.fx.end(dt);this.aim();this.st.render(dt);this.draw()
 }
 outline(o,grow=0,n=48){
  const l=[];if(o.r)for(let i=0;i<n;i++){const a=i*Math.PI*2/n;l.push([o.x+Math.sin(a)*(o.r+grow),o.z+Math.cos(a)*(o.r+grow)])}
  else{const c=o.c||.01;for(const [s,t,a0] of [[1,1,0],[1,-1,Math.PI/2],[-1,-1,Math.PI],[-1,1,Math.PI*1.5]])for(let i=0;i<8;i++){const a=a0+i*Math.PI/14;l.push([o.x+s*(o.w-c)+Math.sin(a)*(c+grow),o.z+t*(o.d-c)+Math.cos(a)*(c+grow)])}}
  return l
 }
 draw(){
  const c=this.ctx,cv=this.canvas,s=this.st,w=s.w,h=s.h,dpi=Math.min(devicePixelRatio||1,2);this.undo.disabled=!this.history.length;
  if(cv.width!==Math.round(w*dpi)||cv.height!==Math.round(h*dpi)){cv.width=Math.round(w*dpi);cv.height=Math.round(h*dpi)}
  c.setTransform(dpi,0,0,dpi,0,0);c.clearRect(0,0,w,h);
  const xy=(x,z,y=.1)=>{const p=s.proj(x,y,z);return [p.x,p.y]};
  const path=(l,shut=true)=>{c.beginPath();l.forEach((p,i)=>c[i?'lineTo':'moveTo'](...xy(...p)));if(shut)c.closePath()};
  const line=(col,lw,dash=[])=>{c.setLineDash(dash);c.lineDashOffset=-this.time*14;c.strokeStyle='#0b081bb0';c.lineWidth=lw+2.4;c.stroke();c.strokeStyle=col;c.lineWidth=lw;c.stroke();c.setLineDash([])};
  const ring=(x,z,r,col,lw=2.4,dash)=>{path(this.outline({x,z,r},0,30));line(col,lw,dash)};
  const strips=b=>{const nx=-b.uz*b.hw,nz=b.ux*b.hw;return [[b.ax+nx,b.az+nz],[b.bx+nx,b.bz+nz],[b.bx-nx,b.bz-nz],[b.ax-nx,b.az-nz]]};
  const knob=(x,z)=>{const p=xy(x,z);c.beginPath();c.arc(...p,9.5,0,7);c.fillStyle='#ffcf87';c.fill();c.lineWidth=3;c.strokeStyle='#1a0f2c';c.stroke()};
  c.lineCap=c.lineJoin='round';
  const mark=(q,main)=>{
   if(!q)return;const {t,o}=q,col=this.bad&&main?'#ff5d72':main?'#ffd38c':'#ffffffa8',lw=main?3:1.8;
   if(t==='isle'||t==='size'){path(this.outline(o));if(main){c.fillStyle=this.bad?'#ff5d7230':'#ffd38c24';c.fill()}line(col,lw)}
   else if(t==='bridge'||t==='end'){path(strips(o));if(main){c.fillStyle='#ffd38c30';c.fill()}line(col,lw)}
   else if(t==='pad'||t==='land'){ring(o.x,o.z,1.7,col,lw);path([[o.x,o.z],[o.tx,o.tz]],false);line('#8fe6ff',2,[5,8]);ring(o.tx,o.tz,2,'#8fe6ff',2,[4,6])}
   else if(t==='plat'){path([[...o.a],[...o.b]],false);line(col,2,[5,8]);const p=platPos(o,this.time,{});ring(p.x,p.z,o.r,col,lw)}
   else ring(o.x,o.z,t==='tower'?(o.home?5.9:5.2):Math.max(1.3,(o.r||1)+.45),col,lw);
   if(main&&(t==='isle'||t==='size')){const k=this.handle(o);knob(k.x,k.z)}
   if(main&&(t==='bridge'||t==='end')){knob(o.ax,o.az);knob(o.bx,o.bz)}
  };
  if(!this.drag)mark(this.hover&&this.hover.o!==this.sel?.o?this.hover:null);mark(this.sel,true);
  // fighters are small from up here: give each a clear marker
  for(const p of this.d.P)if(p.live){
   const you=p.id===this.match.me,[x,y]=xy(p.x,p.z,you?5.2:3.2);
   c.beginPath();c.moveTo(x,y+7);c.lineTo(x-6,y-3);c.lineTo(x+6,y-3);c.closePath();c.fillStyle=you?'#fff':swatches[p.team];c.fill();c.lineWidth=2;c.strokeStyle='#120d24';c.stroke();
   if(you){c.font='850 11px Archivo,sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeText('YOU',x,y-8);c.fillText('YOU',x,y-8)}
  }
 }
 apply(){
  if(!this.history.length){this.exit();return}
  const {d,match}=this,S=match.S,p=S.P[match.me],m=d.m;refresh(m);boxBounds(m);
  // Rebuild both representations and the walking grid from exactly the same layout.
  const nav=new Nav(m);this.V.rebuild(m,{});this.done=true;
  for(const o of m.isles){delete o.departed}
  S.gem=m.gems.map(o=>o.src!=null?S.gem[o.src]??0:0);S.chest=m.chest?S.chest:0;
  S.m=m;S.nav=nav;S.st.br=m.bridges.map((b,i)=>d.br[i]||0);S.st.pl=m.plats.map(q=>platPos(q,S.t,{}));
  m.towers.forEach((t,i)=>{const q=S.T[i];q.x=t.x;q.z=t.z});
  for(const a of d.P){
   if(!a.live)continue;const e=S.P[a.id],moved=dist(a,e)>.02;
   if(moved||(!e.jp&&ground(m,S.st,e.x,e.z,.3).d>-.18)||m.block.some(b=>dist(e,b)<b.r+.52)){
    const old={x:e.x,z:e.z};snapPlayer(S,e,a);(S.traces??=[]).push({...old,key:'rift',tx:e.x,tz:e.z,t:0,life:.8})
   }
  }
  S.memory=[];S.nextSnap=0;match.brain.b.clear();match.app.hud.st=null;
  const loc=d.where||p;(S.traces??=[]).push({x:loc.x,z:loc.z,tx:p.x,tz:p.z,t:0,life:1.12,key:'shape'});
  const act={player:1,tower:2,isle:5,size:3,island:3,bridge:4,end:4,wall:6}[d.action]??5;
  clip(p,'reshape',.96,{variant:act});p.cos.msg='Arena reshaped';p.cos.msgTime=1.35;match.app.stage.shake(.25);this.exit()
 }
 dispose(){
  cancelAnimationFrame(this.raf);this.root.onclick=null;this.root.classList.remove('atlas3d');document.body.classList.remove('editing');
  const V=this.V,S=this.match.S;if(this.dirty&&!this.done)V.rebuild(S.m,{});
  S.m.towers.forEach((t,i)=>{V.T[i].g.position.set(t.x,0,t.z);V.T[i].baseRing.position.set(t.x,.06,t.z)});
  this.st.labels(true);Object.assign(this.st,this.keep);const p=S.P[this.match.me];V.cam.x=p.x;V.cam.z=p.z
 }
}
