import {LAW,severOf} from './domain.js';
import {CHANTS} from './chant.js';
import {seal} from './verified.js';
import {chantable} from './combat.js';
import {Atlas} from './atlas.js';
import {glyph} from './symbols.js';
import {sfx,music} from './audio.js';
// skills that can be spoken: index in the hold queue, and the chant it starts
const spoken={0:'erase',1:'rewind',3:'collapse',4:'ultimate',5:'domain'},HOLD=230;
import {prices,edicts,rules} from './catalog.js';
const skills=['Rift Step','Rewind','Borrow','Collapse','Grip'],keys=['Space','F','G','R','E'],code=[0,1,2,3,7],icons=['erase','rewind','borrow','collapse','fold'];
const desc=[
 ['Reflect the nearest hostile shot for double damage.','Silence the closest foe and drain 40 ultimate charge.','Fight beside a shadow double for 9 seconds.','Rewind the field by up to five seconds.','Lift all rivals and shots, then slam them down.','Full ultimate, shields and free skills for 8 seconds.'],
 ['Crush and slow every rival on the map.','Refresh skills and fill your ultimate for 12 seconds.','Summon an attacking double for 14 seconds.','Launch 100 piercing cuts in a spiral.','Mirror all fighters across the arena.','Grow, heal fully and boost damage for 16 seconds.'],
 ['Strike every enemy with three waves from the sky.','Capture every side tower, wherever you are.','Pull every living enemy into a ring around you.','Stop all rivals and hostile shots for 5 seconds.','Give your entire team shields, health and speed.','Open every switch bridge and silence enemy powers.']
];
const iconIds=[['return','break','borrow','rewind','up','edict'],['down','rewind','borrow','storm','shift','override'],['storm','tower','collapse','ultimate','veil','bridge']];
const names=[edicts,rules,['Nightfall','Dominion','Summon','Stillness','Sanctuary','Lockdown']];
const set=(o,v)=>{if(o.textContent!==v)o.textContent=v};
function reset(match){
 const input=match.app.input;input.reset();
 match.L[match.me].cos.tapUntil=0;
 Object.assign(match.I,{mx:0,mz:0,fire:0,ax:0,az:0,ab:0,ul:0,call:0});
 input.root.querySelectorAll('.pad.down').forEach(b=>{b.classList.remove('down');b.style.removeProperty('--kx');b.style.removeProperty('--ky')})
}
export class HushBar{
 constructor(m){
  this.m=m;this.p=m.L[m.me];this.ctrl=new AbortController();
  const root=this.area=document.querySelector('#hud');root.classList.add('cos-play','h-play');
  const el=this.el=document.createElement('div');el.className='h-command';root.appendChild(el);
  el.innerHTML=`<div class="h-vitals"><span class="h-life"><b>The Hush ${seal()}</b><span></span></span><i></i><em></em></div>
   <div class="h-side"><button data-h="map">${glyph('map')}Map<kbd>M</kbd></button><button data-h="guide" aria-label="How to play">${glyph('info')}</button></div>
   <output class="h-info" hidden></output>
   <button data-h="domain" class="h-domain" aria-label="Cast Cathedral of Silence"><i>${glyph('domain')}</i><span><b>Domain</b><small>V · Ready</small></span></button>
   <div class="ds-meter" hidden><strong>CATHEDRAL OF SILENCE</strong><span></span><div>${'<i></i>'.repeat(8)}</div></div>
   <div class="ds-veil" hidden></div><div class="ds-title" hidden><small></small><b></b><em></em></div>
   <div class="h-strip"><button data-h="power" aria-label="Powers"><i>${glyph('edict')}</i><b>Powers</b><small>C</small></button>
   ${skills.map((s,i)=>`<button data-skill="${i}"><i>${glyph(icons[i])}</i><b>${s}</b><small>${keys[i]}</small></button>`).join('')}</div>
   <div class="chant" hidden><small></small><p></p><i></i><em></em></div>
   <div class="cs-duel" hidden><span>PARADOX</span><button data-h="strike">STRIKE</button><small></small></div>`;
  const $=q=>el.querySelector(q);
  this.cast=$('[data-h=domain]');this.meter=$('.ds-meter');this.veil=$('.ds-veil');this.intro=$('.ds-title');
  this.verse=$('.chant');this.status=$('output');this.vitals=$('.h-vitals');this.duel=$('.cs-duel');
  this.slots=[...el.querySelectorAll('.h-strip button')].map(b=>({b,icon:b.querySelector('i'),name:b.querySelector('b'),key:b.querySelector('small')}));
  this.mini=root.querySelector('#mini');this.mini.title='Reshape arena · M';
  this.overlay=document.createElement('div');this.overlay.className='h-modal';this.overlay.hidden=true;this.overlay.setAttribute('role','dialog');this.overlay.setAttribute('aria-modal','true');document.body.appendChild(this.overlay);
  this.bind=(o,k,f,cap=false)=>o.addEventListener(k,f,{capture:cap,signal:this.ctrl.signal});
  // A quick press can start and finish between animation frames on a phone.
  const tap=()=>{
   if(!m.editing&&!m.paused&&m.app.input.on&&m.S.live()&&this.p.st==='alive'&&!m.S.paradox)
    this.p.cos.tapUntil=m.S.t+.23
  };
  this.bind(root.querySelector('#b-atk'),'pointerdown',tap);
  this.bind(root.querySelector('#zone'),'pointerdown',e=>{
   if(e.pointerType!=='touch'&&e.button===0)tap()
  });
  const zero=root.querySelector('#b-ul');
  this.bind(zero,'pointerdown',()=>{if(this.can(4))this.held={n:4,at:performance.now(),b:zero,native:true}});
  this.bind(window,'pointerup',()=>this.raise(),true);this.bind(window,'pointercancel',()=>this.raise(),true);
  this.bind(this.mini,'click',()=>this.open('map'));
  this.bind(el,'contextmenu',e=>e.preventDefault());
  this.bind(el,'pointerdown',e=>{
   const b=e.target.closest('button');if(!b||m.paused)return;
   b.setPointerCapture?.(e.pointerId);
   if(b.dataset.h==='domain'){this.press(5,b);return}
   if(b.dataset.skill==='4')this.skill(4);else if(b.dataset.skill!=null)this.press(+b.dataset.skill,b);
   else if(b.dataset.h==='strike')m.I.ab=1;
   else if(b.dataset.h==='power'){this.holdAt=performance.now();this.holdPointer=e.pointerId}
   // Open menus on click, after the tapping finger is up.
  });
  this.bind(el,'pointerup',e=>{if(this.holdPointer===e.pointerId){this.holdPointer=null;this.holdAt=null}});
  this.bind(el,'pointercancel',()=>{this.holdAt=null;this.holdPointer=null});
  this.bind(el,'click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.h==='domain'){if(!e.detail)this.invoke();return}
   if(b.dataset.skill!=null){if(!e.detail)this.skill(+b.dataset.skill)}
   else if(b.dataset.h==='strike'){if(!e.detail)m.I.ab=1}
   else this.open(b.dataset.h)
  });
  this.bind(window,'keydown',e=>{
   if(m.paused||e.ctrlKey||e.metaKey||e.altKey||m.over)return;
   const k=e.key.toLowerCase();
   if(m.editing){
    if(['escape','m','p','c','x','?'].includes(k)&&!e.repeat)this.close();
    if(k==='enter'&&this.atlas&&e.target===document.body)this.atlas.apply();
    if(!['tab','enter',' '].includes(k)){e.stopImmediatePropagation();e.preventDefault()}return
   }
   if(!m.app.input.on||e.repeat||e.target.matches?.('input,select,textarea'))return;
   if(k==='e'){e.preventDefault();e.stopImmediatePropagation();this.skill(4);return}
   const n=[' ','f','g','r','q','v'].indexOf(k);
   if(n>=0&&!(m.S.paradox&&n<5)){e.preventDefault();e.stopImmediatePropagation();this.key=k;m.app.input.setTouch(false);this.press(n,n===5?this.cast:n===4?zero:this.slots[n+1].b);return}
   if(k==='j')tap();
   if(['m','c','x','?','h'].includes(k)){
    e.preventDefault();e.stopImmediatePropagation();
    if(k==='c')this.holdAt=performance.now();else this.open(k==='m'?'map':k==='x'?'power':'guide',k==='x'?1:0)
   }
  },true);
  this.bind(window,'keyup',e=>{if(this.key&&e.key.toLowerCase()===this.key){this.key=null;this.raise()}
   if(e.key.toLowerCase()==='c'&&this.holdAt!=null){this.holdAt=null;this.open('power')}});
  this.bind(window,'blur',()=>{this.raise();this.holdAt=null;this.holdPointer=null});
  this.bind(root.querySelector('#b-ul'),'pointerup',()=>{if(this.p.ult<100&&!this.m.S.stop)this.notice('Charge Zero by dealing damage')});
  this.bind(this.overlay,'click',e=>{if(e.target===this.overlay)this.close()});
 }
 // ---- tap or hold ----
 can(n){const k=spoken[n];return !!k&&this.p.st==='alive'&&!this.m.paused&&!this.m.editing&&!this.m.over&&chantable(this.m.S,this.p,k)}
 press(n,b){this.raise();if(!this.can(n)){this.tapped(n);return}this.held={n,at:performance.now(),b}}
 tapped(n){if(n===5)this.invoke();else if(n===4)this.m.I.ul=1;else this.skill(n)}
 raise(){
  const h=this.held;if(!h)return;this.held=null;h.b?.classList.remove('speaking');
  if(h.on){this.p.cos.holding=false;if(h.n===4)this.p.cos.muteUl=this.m.S.t+.3}else if(!h.native)this.tapped(h.n)
 }
 recite(){
  const h=this.held,q=this.p.cos,el=this.verse,s=q.chant,g=this.m.S;
  if(h&&!h.on&&performance.now()-h.at>HOLD){
   if(this.can(h.n)){h.on=true;q.holding=true;q.queue.push(40+h.n);h.b?.classList.add('speaking')}else if(!h.native){this.held=null;this.tapped(h.n)}
  }
  this.area.classList.toggle('chanting',!!s);
  if(s){
   const c=CHANTS[s.n];el.hidden=false;el.classList.remove('done','broke');set(el.querySelector('small'),c.name);
   if(this.line!==s.serial+'-'+s.i||this.lineOf!==s){
    this.line=s.serial+'-'+s.i;this.lineOf=s;const i=Math.max(0,s.i),d=((c.at[i+1]??c.len)-c.at[i])*.62,w=c.lines[i].split(' ');
    el.querySelector('p').innerHTML=w.map((x,j)=>`<span style="animation-delay:${(j*d/w.length).toFixed(2)}s">${x}</span>`).join(' ')
   }
   el.style.setProperty('--done',Math.min(1,s.t/c.len));set(el.querySelector('em'),c.auto?'':'Keep holding to finish · let go to cast now');this.saying=s;this.fade=0
  }else if(this.saying){
   if(!this.fade){const ok=q.chanted?.n===this.saying.n&&g.t-q.chanted.t<.2;el.classList.add(ok?'done':'broke');set(el.querySelector('em'),'');this.fade=performance.now()}
   if(performance.now()-this.fade>620){this.saying=null;this.fade=0;el.hidden=true}
  }
 }
 notice(s){this.p.cos.msg=s;this.p.cos.msgTime=1.4}
 invoke(){
  const m=this.m;
  if(m.editing||m.paused||m.over||m.S.paradox)return;
  this.holdAt=null;this.holdPointer=null;
  this.p.cos.queue.push(6)
 }
 domainUI(g,p){
  const d=g.domain,active=d?.phase==='active',closing=d?.phase==='closing',opening=d?.phase==='opening';
  const shown=d&&!active,s=this.area,age=d?.age||0,next=p.domainCD||0;
  const pick=(o,v)=>{if(o.hidden!==!!v)o.hidden=!!v};
  pick(this.meter,!active);pick(this.intro,!shown);const out=this.m.V.court?.out||0;
  pick(this.veil,!shown&&!out);
  if(!shown&&out>0){this.veil.style.opacity=out/.35;this.veil.style.background='#050414'}
  const c=this.cast,mode=d?.phase||'off';
  if(this.phase!==mode){
    this.phase=mode;s.classList.toggle('ds-in',!!d);s.classList.toggle('ds-cine',!!shown);
    c.classList.toggle('ds-hot',!!d);c.querySelector('i').innerHTML=glyph(d?'sever':'domain');
    c.setAttribute('aria-label',d?'Sever the domain':'Cast Cathedral of Silence');
    set(c.querySelector('b'),d?'Sever':'Domain');
    if(d){
     set(this.intro.querySelector('small'),closing?'FINAL CUT':d.sov?'TRUE DOMAIN EXPANSION':'DOMAIN');s.classList.toggle('ds-sov',!!d.sov);set(this.meter.querySelector('strong'),d.sov?'THE LAST SOVEREIGN':'CATHEDRAL OF SILENCE');
     set(this.intro.querySelector('b'),closing?(d.broken?'Barrier broken':'Sever'):d.sov?'The Last Sovereign':'Cathedral of Silence');
     set(this.intro.querySelector('em'),closing?d.broken?'The field returns':d.marks+' marks   /   '+severOf(d).toLocaleString('en')+' damage':d.sov?'“Let reality kneel.”':d.foes.length+' sealed   /   Guaranteed hits')
    }
  }
  c.classList.toggle('ds-dim',next>0);
  const prefix=this.m.app.input.touch?'':'V · ';
  set(c.querySelector('small'),next>0?Math.ceil(next)+'s':d?prefix+severOf(d).toLocaleString('en')+' DMG':p.cos.request>0?'Queued':prefix+'Ready');
  if(shown){
   const t=age,u=closing?t/LAW.close:t/LAW.open;
   const clamp=x=>Math.max(0,Math.min(1,x));
   this.intro.style.opacity=clamp(Math.min((u-.031)*7,(.945-u)*6.4));
   this.intro.style.setProperty('--show',clamp(u*2.35));
   const dim=opening?Math.max(.36*clamp(1-t/1.28),1-Math.abs(t-LAW.seal)*5.4):clamp((t-1.62)/.29);
   const flash=closing&&!d.broken?Math.max(0,1-Math.abs(t-LAW.hit)*6.1):0;
   this.veil.style.opacity=clamp(Math.max(dim,flash*(this.m.app.stage.motion?.53:.12)));
   this.veil.style.background=flash?'#ffe5c7':'#050414'
  }
  if(active){
   set(this.meter.querySelector('span'),d.left.toFixed(1)+'s  ·  '+d.marks+'/8');
   for(const [i,e] of this.meter.querySelectorAll('i').entries())e.classList.toggle('lit',i<d.marks)
  }
 }
 skill(k){
  if(this.m.S.domain&&this.m.S.domain.phase!=='active')return;
  if(!this.m.S.live()&&this.m.S.phase==='ready'){this.notice('Skills unlock at GO');return}
  if(this.m.S.live()&&this.p.st==='alive'&&!this.m.editing&&!this.m.paused){this.p.cos.queue.push(code[k]??k);sfx('ui')}
 }
 open(k,tab=0){
  const {m,p}=this;
  if(m.S.domain&&k!=='guide'){this.holdAt=null;this.notice('Sever the domain first');return}
  if(m.paused||m.over||m.S.paradox||p.st!=='alive'||m.editing)return;
  this.holdAt=null;this.holdPointer=null;m.editing=true;m.app.input.on=false;reset(m);this.overlay.hidden=false;
  document.activeElement?.blur();sfx('ui');
  if(k==='map'&&m.net){this.close();this.notice('Online, use Grip to move the map');return}
  if(k==='map'){this.atlas=new Atlas(m,this.overlay,()=>this.close());return}
  if(k==='guide'){
   this.overlay.innerHTML=`<section class="power-panel"><header class="shade-top"><div><small>FIELD GUIDE</small><h2>The Hush</h2></div><button aria-label="Close">${glyph('close')}</button></header><div class="h-scroll"><div class="h-tips">
    ${[['wave','Chants · hold any glowing skill','Tap to cast at once. Hold and the words appear, then he casts a far stronger version. Let go early for the normal cast. A stun breaks the chant.'],['domain','Cathedral of Silence · V','Pull all living rivals into a sealed arena for 10 seconds. Their skills fall silent. You take 75% less damage. Hold to speak the full chant and open The Last Sovereign instead.'],['sever','Sever · V again','Each sure hit adds 500 damage to Sever and heals you. Wait for 8 marks to deal 4,600 damage per rival. The field resumes where you left it.'],['combo','Attack · J','Tap for a three-hit combo. Hold to channel Long Night. Drag the attack button to aim.'],['erase','Rift Step · Space','Cut through a rival. Return within 4 seconds to erase the marked foe.'],['rewind','Rewind · F','Reset the rest of the field by up to five seconds and gain a shield.'],['borrow','Borrow · G','Steal a rival’s ultimate from anywhere. Cast it within 12 seconds.'],['collapse','Collapse · R','Pull every enemy toward you. Release to throw them back.'],['ultimate','Absolute Zero · Q','Freeze time and stack cuts. Move enemies with Map. Press again to finish.'],['fold','Grip · E','Point at an island, a bridge or a rock and take hold of it. Walk or aim to swing it across the arena, with everyone on it. Tap again to slam it down.'],['map','Map · M','Solo only. Time stops. Drag islands, bridges, towers, trees and fighters around the real arena, then play it. Save a layout to use it again.'],['edict','Powers · C','Gain Authority near enemy casts. Override is free. World powers and Rewrite are spoken: Sovereign’s Decree and Eclipse Ascension.']].map(([ic,n,s])=>`<div>${glyph(ic)}<div><b>${n}</b><p>${s}</p></div></div>`).join('')}
    </div><p>Drag the ground or use WASD to move. Hold the most towers when time runs out.</p></div></section>`;
   this.overlay.onclick=e=>{if(e.target.closest('button'))this.close()};return
  }
  this.tabs(tab)
 }
 tabs(tab){
  const q=this.p.cos,auth=Math.floor(q.auth);
  this.overlay.innerHTML=`<section class="power-panel"><header class="shade-top"><div><small>${this.m.net?'THE FIGHT GOES ON':'TIME PAUSED'} &nbsp; / &nbsp; ${auth} AUTHORITY</small><h2>Hush powers</h2></div><button data-close aria-label="Close">${glyph('close')}</button></header>
   <nav>${['Authority','Override','World'].map((n,i)=>`<button data-tab="${i}" aria-pressed="${i===tab}">${n}</button>`).join('')}</nav>
   <div class="h-scroll"><div class="h-powers">${names[tab].map((n,i)=>`<button data-cast="${10+10*tab+i}" ${!tab&&prices[i]>auth?'disabled':''}>${glyph(iconIds[tab][i])}<span><b>${n}</b><p>${desc[tab][i]}</p></span>${tab?'':'<strong>'+prices[i]+'</strong>'}</button>`).join('')}</div>
   <p>${tab?tab===2?'He speaks Sovereign’s Decree, then the power lands. A stun breaks it.':'Free in tester matches. Select a power to cast and resume.':'Stay near enemy attacks to gain Authority. World and Override are free.'}</p></div></section>`;
  this.overlay.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.tab!=null)this.tabs(+b.dataset.tab);
   else if(b.hasAttribute('data-close'))this.close();
   else if(b.dataset.cast!=null){
    const n=+b.dataset.cast;this.close();
    if(!this.m.S.live()){this.p.cos.queue.push(n);this.notice('Power queued for GO');return}
    this.skill(n)
   }
  }
 }
 close(){
  if(!this.m.editing)return;
  this.atlas?.dispose();this.atlas=null;this.overlay.hidden=true;this.overlay.onclick=null;this.overlay.replaceChildren();reset(this.m);
  this.m.editing=false;this.m.app.input.on=!this.m.paused&&!this.m.over;this.m.app.t=performance.now()
 }
 update(dt){
  const {m,p}=this,q=p.cos,g=m.S;
  this.domainUI(g,p);this.recite();
  this.el.hidden=!!(m.paused||(!g.domain&&p.st!=='alive')||m.over);
  if(this.el.hidden){this.holdAt=null;this.raise();return}
  if(this.holdAt!=null&&performance.now()-this.holdAt>=700)this.open('power',1);
  const t=m.app.input.touch,stop=g.stop?.owner===p.id;
  let msg=q.msgTime>0?q.msg:!t&&g.t<5?'WASD move  ·  J attack  ·  H guide':'';
  if(!g.domain&&g.clashReady&&p.ult>=100)msg='Paradox ready · '+(t?'Tap Zero':'Q');
  if(g.domain&&g.domain.phase==='active'&&g.domain.marks===8)msg='Sever fully charged';
  if(stop)msg='Absolute Zero   '+g.stop.left.toFixed(1)+'s   /   '+g.stop.cuts.length+' cuts';
  if(this.holdAt!=null)msg='Hold for Override';
  this.status.hidden=!msg;set(this.status,msg);
  set(this.vitals.querySelector('.h-life span'),Math.ceil(Math.max(0,p.hp))+' HP');
  this.vitals.style.setProperty('--health',Math.max(0,p.hp/p.max)*100+'%');this.vitals.style.setProperty('--charge',Math.round(q.auth)+'%');
  const pads=this.area.querySelector('#pads'),u=pads.querySelector('#b-ul'),a=pads.querySelector('#b-atk');
  set(a.querySelector('span'),q.channel?'Long Night':t?'Vesper':'J · Vesper');
  set(u.querySelector('span'),stop?'Finish':(t?'':'Q · ')+(p.ult>=100?'Zero':Math.floor(p.ult)+'%'));
  u.classList.toggle('finisher',stop);u.setAttribute('aria-label',stop?'Finish Absolute Zero':'Absolute Zero');
  for(let i=-1;i<5;i++){
   const {b,key,name,icon}=this.slots[i+1];
   if(i===-1){set(key,(t?'':'C · ')+Math.floor(q.auth));continue}
   let n=skills[i],cd=i===4?q.gripCD||0:q.cd[i],ic=icons[i],sec;if(i===4&&q.grip){ic='down';n='Slam';sec=q.grip.left||.1}
   if(i===0&&q.anchor){ic='return';n='Return';sec=q.anchor.left}
   if(i===2&&q.stolen){ic='unleash';n='Cast';sec=q.stolen.left}
   if(i===3&&q.well){ic='release';n='Release';sec=q.well.life}
   if(b.dataset.ic!==ic){icon.innerHTML=glyph(ic);b.dataset.ic=ic}
   if(sec)cd=0;
   b.classList.toggle('waiting',cd>0);b.classList.toggle('again',!!sec);
   b.style.setProperty('--wait',(cd/[6,12,14,18,6][i]*100).toFixed(1)+'%');
   set(name,n);set(key,cd?cd.toFixed(1)+'s':sec?sec.toFixed(1)+'s':t?'Ready':keys[i])
  }
  this.duel.hidden=!g.paradox;
  if(g.paradox){
   const a=g.paradox,u=(10-a.left)%1;
   this.duel.style.setProperty('--ring',1.78-u*1.12);this.duel.classList.toggle('ok',Math.abs(u-.72)<.22);
   set(this.duel.querySelector('small'),'Strike on gold · '+a.score+' / 6')
  }
  const muted=!!(stop||g.domain);
  if(muted!==this.lastStop){if(this.lastStop!=null||muted)music(muted?'off':g.left<=60?'final':'match');this.lastStop=muted}
  m.app.stage.canvas.style.filter=stop?'grayscale(.8) contrast(1.09) hue-rotate(12deg)':g.invert>0?'hue-rotate(155deg)':''
 }
 dispose(){
  this.ctrl.abort();this.atlas?.dispose();this.overlay.remove();this.el.remove();this.mini.removeAttribute('title');
  this.area.classList.remove('cos-play','h-play','ds-in','ds-cine');this.area.querySelector('#b-ul').classList.remove('finisher');
  this.m.app.stage.canvas.style.filter=''
 }
}
