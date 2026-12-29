import {Edge} from './wake.js';
import {THREE as T} from './engine.js';
import {Rig,pi,tau,clamp} from './rig.js';
import {FX,blue,pink,amber,purple,white} from './effects.js';
import {animate} from './motion.js';
import {trail} from './dynamics.js';
import {footfall,sole} from './steps.js';
import {modes,hues,prices,edicts,rules,heroes,weapons} from './catalog.js';
// The Hush's size in matches. 1 is the original.
const HUSH_SIZE=1.85;
// moves that open the eclipse behind him: [fade in, fade out] as parts of the clip
const OMENS={spawn:[.5,.9],ultimate:[.04,.9],end:[.05,.8],true:[.3,.9],override:[.15,.85],win:[.1,1],edict:[.15,.6],chant:[.12,1]};
import {LIFT} from './trousers.js';
import {Eclipse,threads} from './cosmos.js';
import {isStar} from './combat.js';
import {sfx,music} from './audio.js';

export class StarView{
 constructor(p){
  this.p=p;this.g=new T.Group();this.rig=new Rig(p.hero);this.g.add(this.rig.g);this.fx=new FX(this.g);
  if(p.cos.h)this.edge=new Edge(this.rig);
  this.u={uRim:{value:new T.Vector3()},uFlash:{value:0},uAlpha:{value:1},uGlowK:{value:1}};
  this.t=0;this.boom=0;this.fx.lift=p.cos.h?LIFT:0;this.big=p.cos.h?HUSH_SIZE:1;if(p.cos.h){this.rig.u.lux.value=2;this.threads=threads(this.rig);this.omen=new Eclipse({radius:2.5,depth:1.4,order:.5});this.omen.mesh.position.y=2.5;this.omen.k=0;this.g.add(this.omen.mesh)}this.lean=new T.Vector3();this.up=new T.Vector3(0,1,0)
 }
 setTeam(team){this.team=team}
 explode(){this.boom=.01}
 revive(){this.boom=0}
 punch(){}
 spell(){}
 pose(dt,state){
  let p=this.p,q=p.cos,r=this.rig,f=this.fx,t=this.t+=dt;
 // lean into turns and take-offs, with a little lag
  if(p.cos.h&&dt>0){
   const h=state.h||0,v=clamp(state.speed/8),d=Math.atan2(Math.sin(h-(this.ph??h)),Math.cos(h-(this.ph??h)));this.ph=h;
   const e=1-Math.exp(-9*dt);r.turn=(r.turn||0)+(Math.max(-1,Math.min(1,d/dt*.16))-(r.turn||0))*e;
   this.go=(this.go||0)+(v-(this.go||0))*(1-Math.exp(-11*dt));r.surge=v-this.go;
  }
  const seq=q.events;
  let ev=seq.at(-1);
  if(q.h&&q.channel&&q.beam>0&&(!ev||ev.key==='stream'||ev.key==='combo')){
   this.streamTime=(this.streamTime||0)+dt;
   ev={key:'stream',t:.52-.31*Math.cos(this.streamTime*4.5),len:1,serial:'held'}
  }else this.streamTime=0;
  const tag=ev?.serial??(state.speed>1?'run':'rest');
  if(q.h&&this.prevTag!==tag){
   this.blend=0;this.prevTag=tag;
   this.from=[r.root,...Object.values(r.b)].map(o=>[o,o.quaternion.clone(),o.position.clone()])
  }
  if(q.h){ // legs cover the ground he actually covers; each contact is reported to the arena floor
   const g0=this.gait||0;this.gait=g0+dt*Math.max(2.4,Math.min(6.4,state.speed*.72))*Math.min(1,(this.go||0)*3);r.gait=this.gait;
   this.foot=!state.air&&(this.go||0)>.28?footfall(g0,this.gait):null;
   if(this.wasAir&&!state.air&&!this.boom)(this.falls??=[]).push({big:true});this.wasAir=state.air;
   this.idle=!ev&&state.speed<.6&&!state.stun?(this.idle||0)+dt:0
  }
  r.reset(t,q.h?this.go||0:clamp(state.speed/8));f.clear();f.shake=0;
  if(this.boom){this.boom+=dt;r.u.erase.value=clamp(this.boom*1.7);f.burst(0,1.2,0,2.48,pink,this.boom)}
  else if(ev)animate(r,f,ev.key,ev.t/ev.len,ev.t,ev.mode,ev);
  else if(q.grip)animate(r,f,'carry',t%3/3,t,0);
  else if(state.speed>1&&q.h)animate(r,f,'move',t%3/3,t,0);
  else if(this.idle>4.5){const c=(this.idle-4.5)%8.5,n=Math.floor((this.idle-4.5)/8.5)%3;if(c<3.4)animate(r,f,'idle',c/3.4,c,0,{variant:n})}
  if(q.h){
   const span=ev?.key==='combo'?.09:.16;
   this.blend=Math.min(1,this.blend+dt/span);
   if(this.blend<1&&!this.boom&&ev?.key!=='spawn'){
    const w=1-this.blend*this.blend*(3-2*this.blend);
    for(const [o,rot,pos] of this.from){o.quaternion.slerp(rot,w);o.position.lerp(pos,w)}
   }
   if(!this.boom&&ev?.key!=='domain'&&ev?.key!=='sever')trail(r,dt,ev?.key==='chant'?.6:1);else if(r.sway)r.sway.p=null;
   this.edge.sample(ev&&['combo','stream','return','erase','release','unleash','end','win','reshape','sever'].includes(ev.key),t,tag)
  }
  if(!q.h&&q.stacks>=50){r.b.crown.position.y+=.34;r.u.charge.value=.88}
  if(q.boss>0)r.root.scale.multiplyScalar(1.29);
  if(q.star>0||q.eclipse>0||q.forge>0){
   let all=q.star>0||q.eclipse>0;
   for(let i=0;i<3;i++)if(all||q.weapon===i){const a=all?t*3+tau*i/3:1.7;f.weapon(i,Math.sin(a)*1.82,1.5+Math.sin(2*a)*.27,Math.cos(a)*1.82,.68,all?a:.35,hues[i])}
  }
  if(q.well&&!q.h){
   let x=q.well.x-p.x,z=q.well.z-p.z,X=x*Math.cos(this.hh)-z*Math.sin(this.hh),Z=z*Math.cos(this.hh)+x*Math.sin(this.hh);
   if(q.well.mode!==1)f.singularity(X,1,Z,.92, purple,t);else f.galaxy(X,1,Z,1.55,blue,t);
   f.ring(X,.1,Z,5.8,hues[q.well.mode],.54)
  }
  if(q.h){
   // lean him back from the camera so the high view shows his face and wings, not just his cloak
   if(!this.boom){
    const a=(this.view||0)-(state.h||0),lean=(ev?.key==='domain'||ev?.key==='sever')?.08:.4;this.lean.set(-Math.sin(a)*lean,1,-Math.cos(a)*lean).normalize();
    r.g.quaternion.setFromUnitVectors(this.up,this.lean);f.g.quaternion.copy(r.g.quaternion);
   }
   if(q.clone>0)f.ghost(isStar(q.copy)?q.copy:'hush',1,2,.2,0,.74,0,purple,.2,t);
   if(q.auth>=100)r.eye(.73,1.55,.89);
   for(let i=0;i<q.shots;i++){
    const a=i*2.4+t*2;f.spark(2.34*Math.sin(a),1.43+.27*Math.cos(a),2.34*Math.cos(a),.14,amber,a)
   }
  }
  if(this.foot)(this.falls??=[]).push(sole(r,this.foot));
  r.u.flash.value+=this.u.uFlash.value;r.u.alpha.value=this.u.uAlpha.value;f.flush();
  if(this.omen){
   let want=0;for(const e of seq){const w=OMENS[e.key];if(w){const x=e.t/e.len;want=Math.max(want,clamp((x-w[0])/.08)*clamp((w[1]-x)/.1))}}
   if(q.boss>0||q.auth>=100)want=Math.max(want,.55);if(this.boom)want=0;
   this.omen.k+=(want-this.omen.k)*(1-Math.exp(-7*dt));const k=this.omen.k<.01?0:this.omen.k;
   this.omen.set(t,k*.85*this.u.uAlpha.value,.35+.65*k);this.threads.set(t,this.boom?0:.8*this.u.uAlpha.value)
  }
 }
 dispose(){this.edge?.dispose();this.threads?.dispose();this.omen?.dispose();this.rig.dispose();this.fx.dispose();this.g.removeFromParent()}
}
const marks=['◉','➤','✦','⇅','◈','◌','✧','⌾'];
const names=[['Horizon','Dash','Forge','Reverse'],['Erase','Rewind','Borrow','Collapse']];
const keys=['Space','F','G','R'];
export class Bar{
 constructor(match){
  this.m=match;this.p=match.L[match.me];const h=this.p.cos.h;
  this.ctrl=new AbortController();this.buttons=new Set();
  const node=this.el=document.createElement('div');node.className='starbar '+(h?'dark':'light');this.area=document.querySelector('#hud');this.area.classList.add('cos-play');this.area.append(node);
  node.innerHTML=`<output></output><div class="cs-keyset"><button data-id="4" aria-label="${h?'Authority':'Switch Duality'}"><span>${h?'◈':'✧'}</span><b></b><small></small></button>${names[+h].map((s,i)=>`<button data-id="${i}"><span>${marks[i+4*h]}</span><b>${s}</b><small>${keys[i]}</small></button>`).join('')}</div><div class="cs-wheel" hidden></div><div class="cs-duel" hidden><span>PARADOX</span><button data-id="5">STRIKE</button><small></small></div>`;
  this.keys=node.querySelector('.cs-keyset');this.wheel=node.querySelector('.cs-wheel');this.duel=node.querySelector('.cs-duel');this.status=node.querySelector('output');
  const bind=(o,k,fn)=>o.addEventListener(k,fn,{signal:this.ctrl.signal});
  bind(node,'contextmenu',e=>e.preventDefault());
  bind(node,'pointerdown',e=>{
   let b=e.target.closest('button');if(!b||this.m.paused)return;
   e.preventDefault();e.stopPropagation();let k=+b.dataset.id;
   if(k<5){b.setPointerCapture?.(e.pointerId);this.buttons.add(k);if(k===4&&h){this.begin=performance.now();return}}
   this.do(k)
  });
  const release=e=>{let id=e.target.closest('button')?.dataset.id;if(id==null)return;let k=+id;
   if(k===4&&h&&this.buttons.has(k)&&!this.held&&e.type==='pointerup')this.do(4);
   this.buttons.delete(k);this.held=false
  };
  bind(node,'pointerup',release);bind(node,'pointercancel',release);
  bind(window,'keydown',e=>{
   if(e.repeat||match.paused||!match.app.input.on)return;
   let k=[' ','f','g','r','c'].indexOf(e.key.toLowerCase());
   if(k===-1)return;
   this.buttons.add(k);if(k>0)this.do(k)
  });
  bind(window,'keyup',e=>this.buttons.delete([' ','f','g','r','c'].indexOf(e.key.toLowerCase())));
  bind(window,'blur',()=>{this.buttons.clear();this.held=false})
 }
 do(k){
  const s=this.m.S,p=this.p,q=p.cos;
  if(k===5){p.in.ab=1;return}
  if(k===4&&q.h){if(!this.wheel.hidden)this.wheel.hidden=true;else this.showWheel(false);return}
  if(k===-1){this.wheel.hidden=true;return}
  if(k>=10)this.wheel.hidden=true;
  if(!s.live()||p.st!=='alive')return;
  q.queue.push(k);sfx('ui')
 }
 showWheel(override){
  const q=this.p.cos;
  this.wheel.innerHTML='<div>'+ (override?'/override':'AUTHORITY · '+Math.floor(q.auth))+'</div>'+(override?rules:edicts).map((s,i)=>`<button data-id="${(override?20:10)+i}" style="--x:${42*Math.sin(i*pi/3)}%;--y:${40*Math.cos(i*pi/3)}%">${s}${override?'':'<small>'+prices[i]+'</small>'}</button>`).join('')+'<button data-id="-1" aria-label="Close">×</button>';
  this.wheel.hidden=false
 }
 update(dt){
  let p=this.p,q=p.cos,g=this.m.S,paused=this.m.paused;
  this.el.hidden=paused||p.st!=='alive'||g.phase==='over';
  if(this.el.hidden){this.buttons.clear();this.wheel.hidden=true;return}
  const down=this.buttons.has(4)||[0,1,2,3].every(i=>this.buttons.has(i));
  if(q.h&&down){
   this.hold=(this.hold||0)+dt;
   if(this.hold>2.98&&!this.held){this.held=true;this.showWheel(true)}
  }else{this.hold=0;this.held=false}
  let info=q.h?'AUTHORITY '+Math.floor(q.auth):'LIMITLESS '+Math.floor(q.stacks)+'/50';
  if(g.clashReady&&p.ult>=100)info='Q · PARADOX READY';
  if(q.star>0)info='LAST STAR · '+q.star.toFixed(1);
  if(q.second>0)info='ONE MORE · '+q.second.toFixed(1);
  if(q.msgTime>0)info=q.msg;
  if(g.stop)info='ABSOLUTE ZERO · '+g.stop.left.toFixed(1)+' s · '+g.stop.cuts.length+' cuts';
  if(q.h&&this.hold>.15)info='/override  '+Math.min(100,Math.floor(this.hold/3*100))+'%';
  this.status.textContent=info;
  this.el.style.setProperty('--ray',q.h?'#ffaf77':'#'+hues[q.mode].toString(16));
  for(let b of this.keys.children){
   let i=+b.dataset.id,clock=q.cd[i]||0;
   if(i===4){
    b.querySelector('b').textContent=q.h?'Authority':modes[q.mode];
    b.querySelector('small').textContent=q.h?'C · hold 3s':'C · switch';continue
   }
   let txt=names[+q.h][i];if(i===1&&!q.h)txt+=' ×'+q.dash;
   if((q.h&&i===3||!q.h&&i===0)&&q.well){txt='Release';clock=0}
   if(!q.h&&i===2&&q.forge>0){txt=['Blade','Hammer','Cannon'][q.weapon];clock=0}
   b.querySelector('small').textContent=clock?clock.toFixed(1):keys[i];
   b.querySelector('b').textContent=txt;b.classList.toggle('cool',clock>.05)
  }
  const clash=g.paradox;
  this.duel.hidden=!clash;
  if(clash){
   let u=(10-clash.left)%1;
   this.duel.style.setProperty('--ring',1.78-u*1.12);this.duel.classList.toggle('ok',Math.abs(u-.72)<.22);
   this.duel.querySelector('small').textContent='Hit on gold · '+clash.score+' / 6 · '+Math.ceil(clash.left)+'s'
  }
  let stop=!!g.stop;
  if(stop!==this.silent){if(this.silent!=null||stop)music(stop?'off':'match');this.silent=stop}
  this.m.app.stage.canvas.style.filter=stop?'grayscale(.95) contrast(1.1)':g.invert>0?'hue-rotate(155deg)':'';
 }
 dispose(){this.ctrl.abort();this.area.classList.remove('cos-play');this.el.remove();this.m.app.stage.canvas.style.filter=''}
}
