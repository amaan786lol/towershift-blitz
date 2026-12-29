import {Edge} from './wake.js';
import {trail} from './dynamics.js';
import {Steps,footfall,sole} from './steps.js';
import {CHANTS,lineAt} from './chant.js';
import {glyph} from './symbols.js';
import {worldNames,reshapeNames} from './catalog.js';
import {LIFT} from './trousers.js';
import {Cosmos,Glow,threads} from './cosmos.js';
import {Throne,sit} from './throne.js';
import {renderer} from './soft.js';
import {THREE as T} from './engine.js';
import {Rig,pi,tau,ease,clamp,windowed as W} from './rig.js';
import {FX,phase,blue,pink,purple,amber,white} from './effects.js';
import {animate} from './motion.js';
import {modes,hues,variants,lists,heroes,rules,edicts,prices,weapons,meta} from './catalog.js';
import {start,sfx,music,speak,hushed} from './audio.js';

const glyphs={
 play:'M7 4L20 12 7 20Z',pause:'M7 4V20M17 4V20',next:'M5 5L15 12 5 19Z M19 5V19',back:'M19 5L9 12 19 19Z M5 5V19',
 replay:'M4 11A8 8 0 1 1 7 18 M4 5V11H10',view:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
 attack:'M4 20L10 14M6 11L13 18M9 13L17 4 21 3 20 8 12 16',fall:'M3 10L7 18H17L21 10 15 13 12 5 9 13Z M8 21H16',
 pin:'M4 12H20M12 4V20M12 7L17 12 12 17 7 12Z',time:'M12 3A9 9 0 1 0 12.01 3 M12 6V12L16 15',
 spin:'M9 7A7 7 0 1 0 15 17 M4 18Q-1 16 10 10T20 6Q25 9 14 14T4 18Z',
 menu:'M4 6H20M4 12H20M4 18H20',bolt:'M14 2L4 14H11L10 22 20 10H13Z',exit:'M11 5L4 12 11 19 M4 12H20',sound:'M3 9H7L12 4V20L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',mute:'M3 9H7L12 4V20L7 15H3Z M16 9L22 15M22 9L16 15',
 circle:'M12 3A9 9 0 1 0 12.01 3 M12 8A4 4 0 1 1 11.99 8',x:'M5 5L19 19M19 5L5 19',hand:'M4 10H20M4 10L8 6M4 10L8 14M20 10L16 6M20 10L16 14'
};
export const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(k==='play'||k==='bolt'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+glyphs[k]+'"/></svg>';
const label=n=>String(n).padStart(2,'0');
const button=(action,title,svg)=>'<button data-op="'+action+'" title="'+title+'" aria-label="'+title+'">'+icon(svg||action)+'</button>';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function universe(scene){
 let sky=new T.Group();scene.add(sky);
 const pos=[],colors=[];
 for(let i=0;i<1600;i++){
  const x=phase(i+31),a=phase(i+76)*tau,r=9+x*18;
  pos.push(r*Math.sin(a),phase(i+48)*22-8,r*Math.cos(a));colors.push(x*.78+.12,x*.7+.24,.87)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const stars=new T.Points(g,new T.PointsMaterial({vertexColors:true,transparent:true,opacity:.8,size:.041,depthWrite:false,blending:T.AdditiveBlending}));scene.add(stars);
 const stage=new T.Group();sky.add(stage);
 function disc(r,l,y,c,a,from=0,len=tau){
  const mesh=new T.Mesh(new T.RingGeometry(r,l,128,1,from,len),new T.MeshBasicMaterial({color:new T.Color().setHex(c,T.LinearSRGBColorSpace),transparent:true,opacity:a,side:T.DoubleSide,depthWrite:false}));
  mesh.rotation.x=-pi/2;mesh.position.y=y;stage.add(mesh);return mesh
 }
 disc(.01,2.74,-.075,0x0b1126,.89);disc(2.65,2.68,-.042,0x99b8ff,.43);disc(2.25,2.26,-.04,0xbc81ff,.6);disc(2.77,2.78,-.05,0x889eff,.37);
 for(let i=0;i<12;i++){disc(2.46,2.495,-.032,i%3?0x927eff:0xffc872,.79,i*tau/12,.37);disc(2.6,2.72,-.017,0xfedfa3,.84,i*tau/12,.012)}
 for(let i=3;i<10;i++)disc(i+.3,i+.312,-.13,0x908ade,.27);
 return {sky,stage,stars};
}
export class Studio{
 constructor({hero='hush',onPlay,onBack}){
  this.onPlay=onPlay;this.onBack=onBack;this.list=lists[hero];this.index=0;this.id=hero;this.variant=0;this.mode=2;this.speed=1;this.yaw=.13;this.pitch=.115;this.zoom=1;this.playing=true;this.autoplay=false;this.sound=false;this.time=0;this.total=0;
  const el=this.el=document.createElement('section');el.id='cosmos';document.body.append(el);
  el.innerHTML=`<header><div class="cs-brand">${onBack?button('exit','Tester panel'):icon('bolt')}<b>TOWER<span>SHIFT</span></b><small>ANIMATION SANDBOX</small></div>
  <div class="cs-pair"><button data-op="zenith">${icon('fall')}Ali Zenith</button><button data-op="hush">${icon('spin')}The Hush</button></div>
  <div class="cs-tools">${button('sound','Toggle sound','mute')}${button('camera','Reset camera','view')}<button data-op="test">Play 4v4 ${icon('attack')}</button></div></header>
  <div class="cs-body"><div class="cs-theatre">
  <div class="cs-stage"><canvas aria-label="3D character. Drag to orbit and scroll to zoom."></canvas><div class="cs-head"><small></small><h1></h1></div>
  <div class="cs-tag">VICTORY</div><div class="chant in-studio" hidden><small></small><p></p><i></i></div>
  <div class="cs-zoom"><button data-op="plus" aria-label="Zoom in">+</button><button data-op="minus" aria-label="Zoom out">−</button></div>
  <div class="cs-orbit">${icon('hand')} DRAG TO ORBIT</div></div>
  <div class="cs-bottom"><div class="cs-clip"><div><small></small><h2></h2></div><div class="cs-picks"></div></div>
  <p class="cs-notes"></p><div class="cs-transport">${button('back','Previous move')}${button('play','Play or pause','pause')}${button('next','Next move')}<input type="range" min="0" max="1000" value="0" aria-label="Animation position"><output></output><button data-op="speed" title="Change speed">1×</button>${button('replay','Restart clip')}</div></div>
  </div><aside><div class="cs-lhead"><strong>Moves <span></span></strong><button data-op="all">Play all</button></div>
  <nav></nav><footer></footer></aside></div>`;
  this.$=q=>el.querySelector(q);this.canvas=this.$('canvas');this.stage=this.$('.cs-stage');this.nav=this.$('nav');
  this.cam=new T.PerspectiveCamera(31,1,.05,70);this.scene=new T.Scene();
  this.renderer=renderer({canvas:this.canvas,antialias:true,alpha:true,powerPreference:'high-performance'});this.renderer.outputColorSpace=T.LinearSRGBColorSpace;
  this.env=universe(this.scene);this.steps=new Steps(this.scene,this.renderer.software);this.rigs={};this.fx=new FX(this.scene);
  this.gl=!this.renderer.software;if(this.gl){this.cosmos=new Cosmos(this.scene);this.glow=new Glow(this.renderer)}
  this.ctrl=new AbortController();const bind=(e,k,f)=>e.addEventListener(k,f,{signal:this.ctrl.signal});
  bind(el,'click',e=>{let q=e.target.closest('[data-op]');if(q)this.op(q.dataset.op)});
  bind(this.$('input'),'input',e=>{this.playing=false;this.time=this.span()*e.target.value/1000;this.updateIcon()});
  bind(this.canvas,'pointerdown',e=>{this.down=e;this.canvas.setPointerCapture(e.pointerId)});
  bind(this.canvas,'pointermove',e=>{if(!this.down)return;this.yaw-=(e.clientX-this.down.clientX)*.011;this.pitch=Math.min(1.36,Math.max(-.35,this.pitch+(e.clientY-this.down.clientY)*.009));this.down=e});
  bind(this.canvas,'lostpointercapture',()=>this.down=null);bind(this.canvas,'wheel',e=>this.magnify(Math.exp(-e.deltaY*.001)));
  bind(window,'keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat)return;const k={' ':'play',ArrowRight:'next',ArrowLeft:'back',r:'replay',Escape:'exit'}[e.key];if(k){e.preventDefault();this.op(k)}});
  this.choose(hero,0);this.last=performance.now();
  this.draw=now=>{if(!this.el.isConnected)return;let dt=Math.min(.115,Math.max(0,(now-this.last)/1000));this.last=now; // a frame stamp can be older than the slow first draw
   if(!document.hidden)this.frame(this.playing?dt*this.speed:0);this.raf=requestAnimationFrame(this.draw)};this.draw(this.last)
 }
 span(){return this.clip[0]==='chant'?CHANTS[this.variant].len+.7:this.clip[2]}
 magnify(k){this.zoom=Math.max(.58,Math.min(2.4,this.zoom*k))}
 op(k){
  if(k==='exit'){if(this.onBack){this.dispose();this.onBack()}return}
  if(k==='test'){this.showSetup();return}
  if(k==='close'){this.$('.cs-overlay')?.remove();return}
  if(k==='deploy'||k==='clash'){const id=this.id;this.dispose();this.onPlay(id,k==='clash');return}
  if(k==='plus'||k==='minus'){this.magnify(k==='plus'?1.13:.88);return}
  if(k==='sound'){this.sound=!this.sound;if(this.sound){start();sfx('ui')}this.$('[data-op=sound]').innerHTML=icon(this.sound?'sound':'mute');return}
  if(k==='camera'){this.zoom=1;this.pitch=.115;this.yaw=.13;return}
  if(k==='all'){this.autoplay=!this.autoplay;this.$('[data-op=all]').textContent=this.autoplay?'Stop reel':'Play all';if(this.autoplay)this.choose(this.id,0);return}
  if(k==='play'){this.playing=!this.playing;this.updateIcon();return}
  if(k==='speed'){this.speed=({1:.5,.5:.25,.25:1.5,1.5:1})[this.speed];this.$('[data-op=speed]').textContent=this.speed+'×';return}
  if(k==='zenith'||k==='hush'){this.choose(k,0);return}
  if(k.startsWith('m-'))this.mode=+k.slice(2);
  if(k.startsWith('v-'))this.variant=+k.slice(2);
  this.choose(this.id,k.startsWith('i-')?+k.slice(2):this.index+(k==='back'?-1:k==='next'?1:0))
 }
 showSetup(){
  if(this.$('.cs-overlay'))return;let h=this.id==='hush';
  this.el.insertAdjacentHTML('beforeend',`<div class="cs-overlay"><article>${button('close','Close','x')}<small>PRIVATE TRIAL · 90 SECONDS</small><h2>${heroes[this.id]}</h2>
  <p>Capture the most points with three teammates. No rank, coins or unlock progress. Drag on the left to move. Tap fire for combos, hold for range.</p>
  <p><b>${h?'Anomaly':'Celestial'}</b> · ${h?'Tap Domain to seal all rivals. Tap Sever for the final blow. Tap Powers for Authority. Choose Override or World for free powers. Map pauses the arena to edit it.':'Tap the leftmost control to switch modes. Starforge changes weapon when you tap again. A knockout restores one dash.'}</p>
  <p>Keys · WASD move · J fire · Space / F / G / R skills · Q ultimate · C ${h?'Powers · M map · V domain · X override':'Duality'} · P pause</p>
  <button data-op="deploy">Start 4v4</button><button data-op="clash">Rival trial · Paradox</button><small>Rival trial starts both ultimates charged. Cast near your rival for a ten-second clash. Tap Strike when the ring turns gold.</small></article></div>`)
 }
 updateIcon(){this.$('[data-op=play]').innerHTML=icon(this.playing?'pause':'play')}
 choose(id,i){
  let h=id==='hush',op=h?'zenith':'hush';
  if(this.id!==id||i!==this.index)this.variant=0;
  this.id=id;this.list=lists[id];this.index=(i+this.list.length)%this.list.length;
  const [key,name,len,desc,group]=this.clip=this.list[this.index];this.playing=true;this.time=0;this.updateIcon();
  this.el.dataset.who=id;this.el.dataset.clip=key;
  for(let o of [id,op]){
   this.$('[data-op='+o+']').setAttribute('aria-pressed',o===id);
   if(!this.rigs[o]&&(id===o||key==='paradox')){const r=this.rigs[o]=new Rig(o);this.scene.add(r.g);if(this.gl&&o==='hush')this.threads=threads(r)}
   if(this.rigs[o])this.rigs[o].g.visible=o===id||key==='paradox'
  }
  this.rig=this.rigs[id];if(h)this.edge??=new Edge(this.rig);this.$('.cs-head small').textContent=h?'ANOMALY  /  02':'CELESTIAL  /  ASCENDED';
  this.$('h1').textContent=heroes[id];
  this.$('.cs-lhead span').textContent=label(this.list.length);
  this.$('.cs-clip small').textContent='MOVE '+label(this.index+1)+'    /    '+label(this.list.length);
  this.$('h2').textContent=name;
  const options=group!=null?modes:key==='override'?rules:key==='edict'?edicts:key==='world'?worldNames:key==='reshape'?reshapeNames:key==='chant'?CHANTS.map(c=>c.name):[];
  this.$('.cs-picks').innerHTML=options.map((x,j)=>`<button data-op="${group!=null?'m':'v'}-${j}" aria-pressed="${(group!=null?this.mode:this.variant)===j}">${x}</button>`).join('');
  this.$('.cs-notes').textContent=(group==null?desc:desc+' '+variants[group][this.mode])+(key==='edict'?'  ·  '+prices[this.variant]+' points':'');
  this.$('footer').textContent=h?'Drag the timeline to inspect any pose':'Celestial · Free play in the sandbox';
  if(this.nav.dataset.id!==id){this.nav.dataset.id=id;this.nav.innerHTML=this.list.map(([k,n,l],j)=>`<button data-op="i-${j}"><em>${label(j+1)}</em>${glyph(({move:'bolt',spawn:'eye',chant:'wave',throne:'override',win:'override',paradox:'wave',forge:'combo',lift:'up',dash:'erase',end:'break',true:'eye',reshape:'map',world:'storm'})[k]||k)}<span>${n}</span><small>${l.toFixed(1)}s</small></button>`).join('')}
  for(let el of this.nav.children)el.setAttribute('aria-pressed',el===this.nav.children[this.index]);
  const cur=this.nav.children[this.index];if(cur)this.nav.scrollTop=Math.max(0,cur.offsetTop-this.nav.clientHeight*.46);
  if(this.sound&&!(h&&key==='spawn'))sfx(['ultimate','bang','end'].includes(key)?'ult':key==='move'?'dash':'spawn',{me:true})
 }
 frame(dt){
  let w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;
  if(this.w!==w||this.h!==h){this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));this.renderer.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.w=w;this.h=h;if(this.glow){const d=this.renderer.getPixelRatio();this.glow.size(w*d|0,h*d|0)}}
  const [key]=this.clip,len=this.span();
  let prev=this.time;this.time+=dt;this.total+=dt;
  if(this.time>len+.65){if(this.autoplay){if(this.index===this.list.length-1)this.choose(this.id==='zenith'?'hush':'zenith',0);else this.choose(this.id,this.index+1);return}this.time=0;prev=0}
  let u=clamp(this.time/len),t=Math.min(this.time,len),r=this.rig,f=this.fx,hush=r.hush,para=key==='paradox',end=key==='end'||key==='beyond',stop=hush&&key==='ultimate',spin=W(u,0,1,.23);
  this.verse(key,t,prev);
  if(key==='chant');else if(this.sound&&(key==='domain'||key==='sever')){
   if(prev===0&&t>0)sfx(key==='domain'?'invoke':'gather');
   const contact=key==='domain'?1.32:.87;
   if(prev<contact&&t>=contact)sfx(key==='domain'?'seal':'shatter')
  }else if(this.sound&&prev<len*.61&&t>=len*.61)sfx(key==='combo'?'hit':key==='win'?'level':'slam',{big:true});
  f.clear();f.shake=0;f.lift=hush&&!para?LIFT:0;
  const running=hush&&key==='move',was=r.gait||0;if(running)r.gait=was+dt*10.5;else r.gait=undefined;
  r.reset(t,key==='move'?1:0);r.g.position.set(0,0,0);r.g.scale.setScalar(1);r.g.rotation.y=.03;
  animate(r,f,key,u,t,this.mode,{show:true,variant:this.variant});
  if(hush&&!['domain','sever','throne','paradox'].includes(key)){if(this.swayOf!==key||t<this.swayT){r.sway=null;this.swayOf=key}this.swayT=t;trail(r,dt,key==='chant'?.6:1)}
  if(running){r.root.updateWorldMatrix(true,true);const k=footfall(was,r.gait);if(k){const p=sole(r,k);this.steps.add(p.x,-.03,p.z,1.75,1.5,-2.6)}}else if(this.steps.list.length&&key!=='move')this.steps.clear();
  this.steps.tick(dt,f);
  if(hush)this.edge.sample(['combo','stream','return','erase','unleash','release','win','end','reshape','sever'].includes(key),t,key+this.variant);
  const seated=key==='throne';
  if(seated){
   if(!this.throne){this.throne=new Throne();this.scene.add(this.throne.g)}
   r.g.rotation.y=0;sit(r,this.total)
  }
  if(this.throne)this.throne.set(this.total,seated&&hush?1:0);
  if(para){
   const foe=this.rigs[hush?'zenith':'hush'],k=1-ease((u-.71)/.2);
   foe.reset(t);foe.g.position.set(1.81*k,0,0);r.g.position.x=-1.81*k;foe.g.rotation.y=-1.05;r.g.rotation.y=1.05;
   foe.g.scale.setScalar(.75*k);r.g.scale.setScalar(.78+.22*(1-k));foe.u.charge.value=.98;
   let beat=(u*10)%1;f.ring(0,1.51,1.63,1.36*(1-beat),hush?blue:pink,k,0);f.link([-1.47,1.3,.7],[1.47,1.3,.7],.06+beat*.12,blue,k)
  }
  const env=this.env;
  if(this.gl){
   // the eclipse opens as he arrives, flares on impacts and is swallowed at the end
   const on=hush&&!para,k=key==='spawn'?ease((u-.5)/.35):end?1-ease((u-.72)/.2):1,open=key==='spawn'?.2+.8*ease((u-.45)/.4):end?1+.35*spin-1.3*ease((u-.7)/.25):1;
   this.cosmos.g.visible=on;if(on)this.cosmos.set(this.total,k*(key==='spawn'||key==='win'?.95:.72)*(1+.6*(f.shake||0)),Math.max(.02,open+.05*(f.shake||0)),k);
   this.cosmos.loops.scale.set(seated?1.75:1,seated?.8:1,seated?1.75:1).multiplyScalar(Math.max(.001,k));this.cosmos.ring.u.R.value=seated?3.25:2.62;this.cosmos.ring.mesh.position.y=seated?3.15:2.75;
   this.threads?.set(this.total,on?k:.6*k);env.stars.visible=!on;env.stage.visible=!on
  }
  env.stage.rotation.y=t*(key==='rewind'?-1.2:.115);
  env.stage.scale.setScalar(Math.max(.001,end?1-.98*spin:1));env.stage.position.set(key==='beyond'?spin:0,key==='beyond'?spin*2.13:0,key==='move'&&hush?t%1.5:0);
  env.stars.rotation.y=this.total*.019;env.stars.rotation.z=key==='rewind'?-u*1.3:0;
  const col=hush?pink:purple;
  for(let i=0;i<54;i++){let v=(phase(i+5)+this.total*.11)%1,angle=phase(i)*tau+t*.15,k=2+phase(i+55)*1.48;f.spark(k*Math.sin(angle),v*4.5,k*Math.cos(angle),.016*Math.sin(pi*v),i%3?col:white,angle)}
  if(key==='spawn'&&hush&&!reduced)this.canvas.style.transform='translateX('+W(u,0,.27,.05)*Math.sin(t*70)*5+'px)';else this.canvas.style.transform='';
  let rot=reduced?0:(key==='ultimate'?.36*spin:key==='win'?-.21*spin:key==='beyond'?-.68*spin:0);
  const az=this.yaw+rot,ph=this.pitch+(end&&!reduced?.21*spin:0);
  const size=(para?6.18:seated?8.1:hush?6.75:5.31)*Math.max(1,(para?1.55:1.24)*h/w)/this.zoom;
  let dist=size*1.81*(1+(end?.45*spin:0)-(key==='win'?.19*ease(u):0));
  this.cam.position.set(Math.sin(az)*Math.cos(ph)*dist,(seated?2.75:hush?2.45:1.83)+Math.sin(ph)*dist,Math.cos(az)*Math.cos(ph)*dist);this.cam.lookAt(0,seated?2.6:hush?2.45:1.82,0);
  if(hush&&!reduced&&f.shake>.02){const k=f.shake,z=this.total*60;this.cam.position.x+=.1*k*Math.sin(z*1.3);this.cam.position.y+=.13*k*Math.sin(z*1.7+1);this.cam.position.multiplyScalar(1-.045*k)}
  const tag=this.$('.cs-tag');tag.style.opacity=key==='win'?W(u,0,1,.16):0;tag.style.transform=hush?'translate(-50%,-50%) rotate('+u*160+'deg) scale('+(1-ease((u-.16)/.63))+')':'translate(-50%,95%)';
  this.stage.style.filter=(stop||key==='end')?'saturate('+(1-.94*spin)+')':'';
  // on a slow phone, drop the glow pass rather than stutter
  if(this.glow&&hush&&dt>0){this.slow=dt/this.speed>.05?(this.slow||0)+1:Math.max(0,(this.slow||0)-2);if(this.slow>110){this.glow.dispose();this.glow=null}}
  f.flush();if(this.glow&&hush&&!para)this.glow.render(this.scene,this.cam);else this.renderer.render(this.scene,this.cam);this.$('input').value=u*1000;this.$('output').textContent=t.toFixed(1)+' / '+len.toFixed(1)+'s'
 }
 // the words on screen, and his voice when sound is on
 verse(key,t,prev){
  const el=this.$('.chant'),on=key==='chant';if(el.hidden===on)el.hidden=!on;if(!on)return;
  const c=CHANTS[this.variant],over=t>=c.len,i=over?c.lines.length:lineAt(c,t),line=c.lines[i]||c.seal||c.lines.at(-1),tag=this.variant+'-'+i;
  el.style.setProperty('--done',Math.min(1,t/c.len));el.classList.toggle('done',over&&!c.seal);
  if(this.lineTag!==tag||(prev===0&&t>0&&i===0)){
   const fresh=c.lines[i]||c.seal;this.lineTag=tag;el.querySelector('small').textContent=c.name;
   if(fresh){el.querySelector('p').innerHTML=line.split(' ').map((w,j)=>`<span style="animation-delay:${j*.11}s">${w}</span>`).join(' ');if(this.sound&&this.playing){sfx('chant',{i,last:i>=c.lines.length-1});speak(this.variant,i)}}
   if(over&&this.sound&&this.playing)sfx('chantdone')
  }
 }
 dispose(){
  hushed();this.steps.dispose();cancelAnimationFrame(this.raf);this.edge?.dispose();this.cosmos?.dispose();this.threads?.dispose();this.throne?.dispose();this.glow?.dispose();this.ctrl.abort();this.fx.dispose();Object.values(this.rigs).forEach(a=>a.dispose());this.scene.traverse(x=>{x.geometry?.dispose();x.material?.dispose()});this.renderer.dispose();this.renderer.forceContextLoss();this.el.remove()
 }
}
