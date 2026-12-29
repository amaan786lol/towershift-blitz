import {openStudio,playHush} from './launch.js';
import * as F from './foundry.js';
// Starts the game and moves between the menus and matches.
import {loadModels} from './engine.js';
import {Stage} from './stage.js';
import {HERO_IDS} from './models.js';
import {portrait,skinOf,SKINS} from './view.js';
import {PIC,ico} from './icons.js';
import {Lobby} from './lobby.js';
import {Input} from './input.js';
import {Hud,esc} from './hud.js';
import {S as SC,PRICE} from './ui.js';
import {Match,blitzTeams,rallyField,mapInfo} from './match.js';
import {MAPS,ARENAS} from './maps.js';
import {MUTES} from './blitz.js';
import {round} from './tour.js';
import {CHALS} from './tour.js';
import {mission,available} from './realms.js';
import {HID} from './netcode.js';
import {Online,invited} from './net.js';
import * as SV from './save.js';
import {canHush,role,owns} from './verified.js';
import {echoTeam} from './echo.js';import {watchEvent,isGuest,state as eventState} from './event.js';
import {prepare} from './meshdata.js';
import {remember,watchLogo} from './secret.js';
import * as AU from './audio.js';
const $=s=>document.querySelector(s),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const NAMES=['Rocket','Pixel','Turbo','Comet','Waffles','Nugget','Pickle','Biscuit','Marble','Rumble','Noodle','Mango'];
class App{
  constructor(){this.ui=$('#ui');this.scr='';this.arg=undefined;this.over=[];this.match=null;this.lobby=null}
  async boot(hot){const say=(p,m)=>{$('#bootbar').style.width=p+'%';if(m)$('#bootmsg').textContent=m};if(!SV.badge)SV.load();const P=SV.P;if(!P.name)P.name=NAMES[Math.random()*NAMES.length|0]+(10+Math.random()*89|0);if(!P.seen.dev){P.seen.dev=1;P.set.q=matchMedia('(pointer:coarse)').matches?1:2}SV.save(true);
    try{this.stage=new Stage($('#gl'),$('#ov'));if(this.stage.r.software)throw Error('No WebGL')}catch(e){console.error(e);say(100,'This game needs 3D graphics (WebGL). Please turn it on, or try another browser.');return}
    this.input=new Input($('#hud'));this.hud=new Hud(this.input);this.input.onPause=()=>this.pause();document.body.classList.toggle('touch',this.input.touch);
    try{await Promise.all([loadModels('models.json',f=>say(10+f*80)),Promise.race([document.fonts?.load('900 20px Archivo'),new Promise(r=>setTimeout(r,1800))]).catch(()=>{})])}catch(e){console.error(e);say(100,'The models did not load. Check your connection and refresh the page.');return}
    say(100);this.apply();this.wire();remember();this.star();watchLogo(r=>{this.star();if(!this.match&&SC[this.scr])this.redraw();if(r)AU.sfx('level')});const link=SV.linkCloud();link.then(b=>{if(b){this.apply();if(!this.match&&this.lobby&&SC[this.scr])this.redraw()}});await Promise.race([link,new Promise(r=>setTimeout(r,1500))]);
    // Render the three visible portraits first. Defer the full roster until needed.
    if(window.privateBuild){
     for(const [h,i] of [['lava',0],['ali',5],['frost',0]])PIC[h+i]??=portrait(this.stage,h,skinOf(h,i))
    }else this.fillPortraits();
    this.lobby=new Lobby(this.stage);this.online=new Online(this);this.invite=invited()||hot?.room||'';this.go(window.privateBuild?'testArena':hot&&!hot.room?'hub':'title',this.invite);if(location.hash==='#echo'&&role()==='dev')this.echoFight();watchEvent(this);globalThis.claude?.hot?.snapshot?.(()=>({room:this.online.code||''}));addEventListener('resize',()=>{this.stage.resize()});this.t=performance.now();requestAnimationFrame(t=>this.loop(t));setTimeout(()=>$('#boot').classList.add('off'),Math.max(120,(globalThis.TOWERSHIFT_APP?.hold||0)-performance.now()));window.done=1}
  fillPortraits(){if(this.portraitsDone)return;this.portraitsDone=true;
    for(const h of HERO_IDS.filter(h=>!F.units[h]||SV.P.own.includes(h)))for(const i of[0,SV.P.heroes[h].skin])PIC[h+i]??=portrait(this.stage,h,skinOf(h,i));PIC.ali5=portrait(this.stage,'ali',skinOf('ali',5));for(const hero of Object.keys(SV.seasonSkins))PIC[hero+5]=portrait(this.stage,hero,skinOf(hero,5));
  }
  // The Hush belongs to verified players: load him when he may be needed, and put someone else in if the badge is gone
  async star(){
    if(!canHush()){if(SV.P.hero==='hush'){SV.P.hero='rook';SV.save(true);if(this.lobby&&!this.match&&SC[this.scr])this.redraw()}return}
    try{await prepare();if(!this.stage.r.software)PIC.hush0??=portrait(this.stage,'hush',null);if(this.lobby&&!this.match&&SC[this.scr])this.redraw()}catch(e){console.error(e)}
  }
  apply(){const s=SV.P.set;this.stage.setQ(s.q);this.stage.motion=!!s.shake&&!matchMedia('(prefers-reduced-motion:reduce)').matches;AU.volume(s.sfx,s.mus);document.body.classList.toggle('lefty',!!s.left)}
  loop(t){requestAnimationFrame(q=>this.loop(q));const dt=cl((t-this.t)/1000,0,.06);this.t=t;if(!dt||this.studio)return;this.stage.resize();if(this.match)this.match.frame(dt);else if(this.lobby&&this.scr!=='testArena'){this.lobby.update(dt);this.stage.render(dt)}this.tickers?.forEach(f=>f(dt))}
  /* ---------- screens ---------- */
  invite_(){const h=this.ui.querySelector('[data-share]');if(!h)return;let e=this.sh;if(!e){e=this.sh=document.createElement('claude-share');e.hidden=true;const b=document.createElement('button');b.className='btn y';b.innerHTML=ico('share')+'Invite';e.append(b)}h.replaceWith(e)}
  html(h,still){const a=document.activeElement,k=a?.dataset?.a?[a.dataset.a,a.dataset.v]:null,pn=this.ui.querySelector('.panel'),sc=pn?.scrollTop||0;const fold=still&&a?.closest?.('details[data-fold]')?.dataset.fold;
    this.ui.innerHTML=h;
    if(fold){const opened=this.ui.querySelector('details[data-fold="'+fold+'"]');if(opened)opened.open=true}
    this.invite_();if(still){this.ui.firstElementChild?.style.setProperty('animation','none');const p=this.ui.querySelector('.panel');if(p)p.scrollTop=sc;if(k)for(const b of this.ui.querySelectorAll('[data-a]'))if(b.dataset.a===k[0]&&b.dataset.v===k[1]){b.focus({preventScroll:true});break}}}
  go(s,v){if(window.privateBuild&&!SV.badge)s="title";
    if(s!=='testArena'&&s!=='title')this.fillPortraits();
    if(s==='pack')for(const h of HERO_IDS)PIC[h+0]??=portrait(this.stage,h,skinOf(h,0));
    if(s==='market'||s==='heroes'){
      const [id,i]=(v||'').split('/');
      const preview=(h,n)=>{if(F.units[h])PIC[h+n]??=portrait(this.stage,h,skinOf(h,n))};
      if(s==='market'&&F.units[id])preview(id,+i||0);
      else for(const h of F.ids)preview(h,SV.P.heroes[h].skin)
    }
    const still=this.scr===s;this.scr=s;this.arg=v;this.top=null;this.html(SC[s](v),still);this.scene();if(!this.match)AU.music('menu')}
  redraw(){this.html(this.top?SC[this.top](null,!!this.match):SC[this.scr]?SC[this.scr](this.arg):'',true);this.scene()}
  dialog(s,v){this.top=s;const d=document.createElement('div');d.innerHTML=SC[s](v,!!this.match);this.ui.querySelector('.dlg')?.remove();this.ui.append(d.firstElementChild)}
  close(){this.top=null;this.ui.querySelector('.dlg')?.remove();if(this.match?.paused)this.dialog('pause')}
  scene(){if(!this.lobby||this.match)return;const P=SV.P,s=this.scr,h=s==='heroes'?this.arg||P.hero:P.hero;{const far=h==='hush'&&canHush()&&!!PIC.hush0&&s!=='title';if(far!==!!this.lobby.cosmic){this.lobby.dispose();this.lobby=new Lobby(this.stage,far)}}const hid=h==='ali'&&!P.own.includes('ali'),mates=['rook','zip','patch','nova'].filter(x=>x!==P.hero).slice(0,s==='title'?4:3);
    this.lobby.set({mode:s==='title'?'title':s==='heroes'?(hid?'away':'heroes'):s==='fort'?'fort':s==='reveal'?'reveal':s==='hub'?'hub':'away',hero:hid?P.hero:s==='reveal'?'ali':h,skin:SV.hero(h).skin,squad:mates.map(x=>[x,P.heroes[x].skin]),hull:P.hull,colour:P.fc})}
  roomList(o){const e=$('#rooms');if(!e)return;const h=SC.rooms(o);if(e._h!==h){e._h=h;e.innerHTML=h}}
  toast(t){const d=document.createElement('div');d.textContent=t;$('#toast').append(d);setTimeout(()=>d.remove(),2600)}
  /* ---------- starting matches ---------- */
  meB(){const P=SV.P,h=P.heroes[P.hero];return{hero:P.hero,name:P.name,mod:h.mod,skin:h.skin}}
  meR(){const b=this.meB();return{...b,hero:b.hero==='hush'?'rook':b.hero,hull:P_hull(),c:SV.P.fc}}
  pick(L,k){if(L.length<2)return L[0];const w=this['l'+k];let m;do m=L[Math.random()*L.length|0];while(m===w);return this['l'+k]=m}
  async start(cfg){this.last=cfg;this.top=null;this.scr='match';AU.sfx('ok');const b=$('#boot'),inf=mapInfo(cfg.kind,cfg.map);b.innerHTML=`<div class="stripes"></div><div class="mapn"><div class="tag"><svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M14.6 1 4.2 13.7h6L8 23 20 9.4h-6.4L17.4 1z"/></svg><b>${esc(cfg.mode||(cfg.kind==='rally'?'FORT RALLY':'TOWER BLITZ'))}</b></div><h1>${inf.name.toUpperCase()}</h1><p>${inf.blurb||''}</p></div>`;b.classList.remove('off');this.ui.innerHTML='';AU.music('off');
    await new Promise(r=>setTimeout(r,380));this.leave();const go=cfg.make?{...cfg,...cfg.make()}:cfg;if(go.kind==='blitz'&&(go.starMatch||go.players.some(p=>p.hero==='hush')))await prepare();this.match=new Match(this,go);if(this.stage.r.software&&go.kind==='blitz')this.stage.r.match=this.match;this.stage.labels(true);this.match.V.update(.016,this.match.S,1);this.stage.render(.016);this.t=performance.now();await new Promise(r=>setTimeout(r,520));this.t=performance.now();b.classList.add('off')}
  leave(){if(this.stage.r.software)this.stage.r.match=null;this.match?.dispose();this.match=null;this.lobby?.dispose();this.lobby=null}
  home(s='hub',v){this.leave();this.lobby=new Lobby(this.stage);this.go(s,v)}
  // THE LIVE EVENT: starts the boss fight against The Echo
  eventOpen(){return !!SV.badge}
  echoFight(){return this.start({kind:'blitz',tag:'echo',live:eventState()==='live',map:'sky',mode:'THE ECHO',label:'The Last Normal Day',time:900,make:()=>echoTeam(isGuest()?{...this.meB(),hero:'ali',skin:0,mod:0}:this.meB())})}
  quick(k=SV.P.mode){const P=SV.P;if(k==='rally')return this.start({kind:'rally',tag:'quick',map:P.arena||this.pick(Object.keys(ARENAS),'a'),time:150,make:()=>({players:rallyField(this.meR()),skill:cl(SV.rivalSkill()+.05,.15,.97)})});
    const first=P.stats.play===0;return this.start({kind:'blitz',tag:'quick',map:first?'sky':P.map||this.pick(SV.mapsOpen(),'m'),time:180,make:()=>({players:blitzTeams(this.meB(),first),skill:[0,first?.62:.55,SV.rivalSkill()]})})}
  realm(id){const q=mission(id);if(!q||!available(SV.P.campaign,id))return this.toast('Complete the previous quest first.');this.start({kind:'blitz',tag:'realm',realm:id,map:q.map,mode:'FROSTFALL · '+q.title.toUpperCase(),time:q.time,make:()=>{const players=blitzTeams(this.meB());if(id==='guardian'){players[7]={team:2,hero:'frost',name:'Frost King',mod:1,skin:0}}return {players,skill:[0,.67,q.skill]}}})}
  tour(){const r=round(),[k,m,mu]=r.m;this.start({kind:k,tag:'tour',map:m,mode:r.title,mut:mu?{[mu]:1}:{},time:k==='rally'?150:180,make:()=>k==='rally'?{players:rallyField(this.meR()),skill:r.sk}:{players:blitzTeams(this.meB()),skill:[0,.55,r.sk]}})}
  chal(id){const c=CHALS.find(q=>q[0]===id);this.start({kind:'blitz',tag:'chal',ch:id,map:c[1],mode:MUTES[id].name.toUpperCase(),mut:{[id]:id==='mirror'?SV.P.hero==='hush'?'ali':SV.P.hero:1},time:150,make:()=>({players:blitzTeams(this.meB()),skill:[0,.55,cl(SV.rivalSkill(),.3,.9)]})})}
  pause(){const m=this.match;if(m?.editing)m.cosBar.close();if(!m||m.over||this.top)return;if(!m.net)m.paused=true;this.input.on=!!m.net;this.dialog('pause',m.net?1:0);return true}
  // a phone's Back button: one step back, or false when there is nothing left to step back from
  back(){if(this.top){const p=this.top==='pause';this.act[p?'resume':'close'].call(this);return true}if(this.match)return this.match.over?false:!!this.pause();if(this.scr==='results'){this.act.home.call(this);return true}const b=this.ui.querySelector('.bar button[aria-label=Back]');b?.click();return!!b}
  finished(m){if(m.cfg.starMatch&&m.cfg.tag==='trial'){
      const id=m.L[m.me].hero;this.home('testArena');openStudio(this,id).then(()=>{if(m.won)this.studio?.choose(id,id==='hush'?21:14)});return
    }if(m.cfg.tag==='ranked'&&F.units[m.L[m.me].hero]&&F.openSeason)SV.P.foundry[m.L[m.me].hero].streak=this.savedRun||0;
    this.res=m.settle();this.res.hush=!!m.cfg.starMatch&&m.cfg.tag==='quick';m.net?.over();this.res.online=!!m.net;this.input.on=false;this.hud.hide();this.scr='results';this.top=null;this.html(SC.results(this.res));AU.music('menu');if(this.res.up)AU.sfx('level')}
  /* ---------- taps ---------- */
  wire(){const wake=()=>AU.start();for(const e of['pointerdown','pointerup','click','keydown'])addEventListener(e,wake,{capture:true});// iPhones allow sound only once the finger lifts
    
    this.ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=this.act[b.dataset.a];if(f)f.call(this,b.dataset.v,b)});
    this.ui.addEventListener('input',e=>{const r=e.target.dataset.r;if(r){SV.P.set[r]=+e.target.value;AU.volume(SV.P.set.sfx,SV.P.set.mus);if(r==='sfx')AU.sfx('ui');SV.save()}else if(e.target.id==='rc'){const v=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);if(v!==e.target.value)e.target.value=v}else if(e.target.id==='nm'){const v=e.target.value.replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,12);if(v!==e.target.value)e.target.value=v;if(v.trim()){SV.P.name=v.trim();SV.save()}}});
    $('#b-pause').addEventListener('click',()=>this.pause());addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='giftCode'&&!e.repeat){e.preventDefault();this.act.gift.call(this)}if(e.key==='Enter'&&e.target.id==='rc')this.act.joincode.call(this);if(e.key==='Escape'&&this.top||e.key.toLowerCase()==='p'&&this.top==='pause'){this.top==='pause'?this.act.resume.call(this):this.act.close.call(this)}});
    document.addEventListener('visibilitychange',()=>{const h=document.hidden;AU.pause(h);if(h&&this.match&&!this.match.net&&this.match.S.phase!=='over')this.pause();this.t=performance.now()});
    // tap the hero to say hi, drag to spin
    let d=null;const gl=$('#gl');gl.addEventListener('pointerdown',e=>{if(!this.match&&this.lobby){d={x:e.clientX,m:0};try{gl.setPointerCapture(e.pointerId)}catch{}}});gl.addEventListener('pointermove',e=>{if(d&&this.lobby){const x=e.clientX-d.x;d.x=e.clientX;d.m+=Math.abs(x);this.lobby.drag(x)}});gl.addEventListener('pointerup',()=>{if(d&&d.m<8&&this.lobby){this.lobby.tap();AU.sfx('pop')}d=null})}
  act={
    studio(){openStudio(this,'hush')},
    echodev(){if(role()==='dev')this.echoFight()},
    hushplay(){if(!canHush())return;const m=document.getElementById('h-map-choice')?.value;if(m)SV.P.map=m;SV.P.hero='hush';SV.P.mode='blitz';SV.save();this.quick('blitz')},
    start(){if(this.invite)return this.act.mode.call(this,'online');AU.sfx('ok');this.go('hub')},
    hub(){if(this.fromRank&&this.scr==='heroes'){const dest=this.fromRank;this.fromRank=false;return this.go('season',dest)}this.fromRank=false;AU.sfx('back');this.go('hub')},
    season(tab){AU.sfx('ui');this.go('season',tab)},
    passresults(){this.res=null;this.home('season','pass')},
    takepass(){const items=SV.claimPass();if(!items.length)return;AU.sfx('level');this.redraw();this.toast(items.join(' · '))},
    rankplay(){
      if(this.scr!=='season'&&this.scr!=='results')return;
      const p=SV.P;
      if(F.units[p.hero]&&F.openSeason){this.savedRun=p.foundry[p.hero].streak;p.foundry[p.hero].streak=0}
      const entry=SV.enterRanked(),tier=SV.division(entry);
      this.start({kind:'blitz',tag:'ranked',entry,mode:'RANKED · '+SV.divisions[tier].toUpperCase(),
        map:this.pick(SV.mapsOpen(),'m'),time:180,
        make:()=>({players:blitzTeams(this.meB(),false,true),skill:[0,.59,.38+tier*.115]})})
    },
    async gift(){
      const field=this.ui.querySelector('#giftCode');if(!field)return;
      if(window.privateBuild&&/^TS/i.test(field.value.trim())){
        const feedback=this.ui.querySelector('#giftResult');
        if(SV.badge){feedback.textContent='Lock your panel before switching testers.';return}
        try{
          const id=await SV.identify(field.value);
          if(!field.isConnected||SV.badge)return;
          if(!id){feedback.textContent='Invalid tester code. Check all three groups.';return}
          SV.switchProfile(id,SKINS);this.apply();this.go('testArena');return
        }catch{feedback.textContent='Open this file in Chrome or Edge to verify your code.';return}
      }
      if(window.privateBuild&&!SV.badge){this.ui.querySelector("#giftResult").textContent="Use your TS tester code to enter.";return}
      const typed=field.value,msg=await SV.redeemOwner(typed).catch(()=>'')||SV.redeemCode(typed),ok=msg.startsWith('+');if(!field.isConnected)return;if(msg==='+pack')return this.act.openpack.call(this);
      if(ok){field.value='';field.blur();AU.sfx('level');this.ui.querySelector('.marketbar span').lastChild.textContent=SV.P.coins.toLocaleString('en')}
      const result=this.ui.querySelector('#giftResult');result.textContent=msg;result.style.color=ok?'#74ffda':'#ffd585';
    },
    openpack(){if(!SV.packReady())return;AU.sfx('level');this.go('pack',{pick:new Set(),all:SV.packItems(SKINS)})},
    packpick(v){
      const s=this.arg?.pick;if(!s||!this.arg.all.includes(v))return;
      if(s.has(v)){s.delete(v);if(!v.includes('/'))for(const x of [...s])if(x.startsWith(v+'/'))s.delete(x)}
      else if(s.size>=SV.PACK_MAX)return AU.sfx('no');
      else s.add(v);
      AU.sfx('ui');this.redraw()
    },
    packclaim(){
      const n=this.arg?.pick?.size;if(!SV.claimPack([...(this.arg?.pick||[])],this.arg?.all||[]))return;
      AU.sfx('level');this.go('hub');this.toast(n?n+' items unlocked. Thanks for testing!':'You already own everything!')
    },
    browse(v){this.go('market',v||'all')},
    inspect(v){this.go('market',v);this.ui.querySelector('.panel').scrollTop=0},
    deal(v){
      const [id,n]=v.split('/'),i=+n,p=SV.P,h=p.heroes[id];
      if(!F.units[id]||!h)return;
      if(p.own.includes(id)&&h.skins.includes(i)){p.hero=id;h.skin=i;this.toast('Equipped '+F.units[id].name)}
      else if(F.purchase(p,id,i)){AU.sfx('level');this.toast(i?'Paint unlocked':'Hero unlocked')}
      else return;
      SV.save();this.redraw()
    },
    deploy(id){if(!SV.P.own.includes(id))return;SV.P.hero=id;SV.save();this.go('season','rank')},
    redeem(v){
      const [id,t]=v.split('/'),p=SV.P;
      if(p.foundry[id]?.claimed!==+t)return;
      const prize=F.collect(p,id);if(!prize)return;
      SV.save();AU.sfx('level');this.redraw();this.toast('Unlocked '+prize)
    },
    testmenu(){if(window.privateBuild&&!SV.badge)return this.go('market','all');this.go('testArena')},
    lockpanel(){if(!SV.badge)return;SV.switchProfile('',SKINS);location.reload()},
    refill(){if(!SV.badge)return;SV.P.coins+=10000;SV.save();this.redraw();this.toast('+10,000 tester coins')},
    tryking(id){
      if((window.privateBuild&&!SV.badge)||this.scr!=='testArena'||!F.reserved(id))return;
      const me={hero:id,skin:id==='ali'?5:0,mod:0,name:SV.P.name};
      this.start({kind:'blitz',tag:'trial',mode:'ROYAL TRIAL',map:'sky',time:90,make:()=>({players:blitzTeams(me,false),skill:[0,.5,.67]})})
    },
    passback(){this.go('season','pass')},
    royal(){this.go('royalPass')},
    aliClaim(v){const item=SV.claimAli(+v);if(item){this.redraw();this.toast('Claimed '+item)}},
    solar(){if(SV.P.own.includes('ali')&&SV.P.heroes.ali.skins.includes(5)){SV.P.heroes.ali.skin=5;SV.P.hero='ali';SV.save();this.go('hub')}},
    mode(v){if(v==='arenaTest')return this.act.testmenu.call(this);if(v==='shop')return this.go('market','all');if(v==='rank'||v==='pass')return this.go('season',v);AU.sfx('ui');const P=SV.P;if(v==='tour'||v==='chal'||v==='campaign'||v==='online'){if(v==='online'){if(!HID.includes(P.hero)){this.toast('Select a classic hero for online rooms. New heroes are solo for now.');return this.go('heroes',P.hero)}return this.online?.open();}return this.go(v)}P.mode=v;SV.save();this.go('hub')},
    play(){this.quick()},realmgo(v){this.realm(v)},again(){const c=this.last;if(c.tag==='ranked')return this.act.rankplay.call(this);if(c.tag==='realm')return this.res?.realm?.pass?this.home('campaign'):this.realm(c.realm);if(c.tag==='tour')return this.home('tour');if(c.starMatch&&c.tag==='quick'&&canHush())return this.start(c);if(c.tag==='quick')return this.quick(c.kind);this.start(c)},home(){AU.sfx('back');const s=this.res?.secret;if(this.res?.online)this.online.leave();this.res=null;this.home(s?'reveal':(this.last?.tag==='trial'||this.last?.starMatch)?'testArena':this.last?.tag==='ranked'?'season':this.last?.tag==='tour'?'tour':this.last?.tag==='chal'?'chal':this.last?.tag==='realm'?'campaign':'hub')},swap(){AU.sfx('ui');this.home('heroes')},
    heroes(v){if(this.scr==='season')this.fromRank=this.arg||'rank';AU.sfx('ui');const P=SV.P,id=v||P.hero;if(v&&owns(P,v)){P.hero=v;SV.save()}this.go('heroes',id)},
    fort(){AU.sfx('ui');this.go('fort')},hull(v){AU.sfx('build');SV.P.hull=v;SV.save();this.redraw()},fc(v){AU.sfx('ui');SV.P.fc=+v;SV.save();this.redraw()},
    mod(v){AU.sfx('ui');SV.hero(this.arg||SV.P.hero).mod=+v;SV.save();this.redraw()},
    skin(v){const P=SV.P,i=+v,h=SV.hero(this.arg||P.hero);if((i>=5||!Number.isInteger(i)||i<0)&&!h.skins.includes(i))return this.toast('Claim this skin in the Battle Pass.');if(!h.skins.includes(i)){if(i===4){AU.sfx('no');return this.toast('Reach level 8 with this hero to get the golden look.')}if(P.coins<PRICE[i]){AU.sfx('no');return this.toast(`You need ${PRICE[i]-P.coins} more coins.`)}P.coins-=PRICE[i];h.skins.push(i);AU.sfx('level')}else AU.sfx('ui');h.skin=i;SV.save();this.redraw()},
    locked(v){AU.sfx('no');this.toast(v+'.')},tourgo(){this.tour()},chalgo(v){this.chal(v)},
    map(){AU.sfx('ui');this.dialog('maps')},pickmap(v){AU.sfx('ok');const P=SV.P;if(P.mode==='rally')P.arena=v;else P.map=v;SV.save();this.top=null;this.redraw()},
    account(){if(window.privateBuild)return this.toast('Tester saves stay on this device.');AU.sfx('ui');import('./account.js').then(A=>A.open(Object.fromEntries(A.HEROES.map(h=>[h,PIC[h+'0']])),t=>{if(t)location.reload()})).catch(()=>{})},
    settings(){AU.sfx('ui');this.dialog('settings')},quests(){AU.sfx('ui');this.dialog('quests')},close(){AU.sfx('back');if(this.online)this.online.key='';if(this.scr==='room')this.online.mine();this.close();if(!this.match&&SC[this.scr])this.redraw()},
    set(v,b){const [k,x]=v.split(':');SV.P.set[k]=+x;SV.save();this.apply();AU.sfx('ui');for(const q of b.parentElement.children)q.classList.toggle('on',q===b)},
    qp(){AU.sfx('ok');this.online.quick()},mkroom(){this.online.make()},joinroom(v){this.online.enter(v)},joincode(){this.online.enter($('#rc')?.value)},exitroom(){AU.sfx('back');this.online.leave();this.go('online',this.online)},toroom(){AU.sfx('ok');this.res=null;this.online.toRoom()},
    rstart(){this.online.start()},rseat(v){this.online.move(+v)},rsay(v){this.online.say(+v)},ropt(v){AU.sfx('ui');const i=v.indexOf(':');this.online.opt(v.slice(0,i),v.slice(i+1));if(this.top)this.close();this.online.key=''},rmaps(){AU.sfx('ui');this.dialog('roommaps',this.online)},rlook(){AU.sfx('ui');this.dialog('look',this.online)},
    rhero(v){if(!HID.includes(v)||!owns(SV.P,v))return;AU.sfx('ok');SV.P.hero=v;SV.save();this.online.mine();this.dialog('look',this.online)},rhull(v){AU.sfx('ok');SV.P.hull=v;SV.save();this.online.mine();this.dialog('look',this.online)},rcol(v){AU.sfx('ui');SV.P.fc=+v;SV.save();this.online.mine();this.dialog('look',this.online)},
    copycode(v,b){const A=globalThis.TOWERSHIFT_APP;if(v==='share')return A.share('Join my Towershift Blitz room. The code is '+this.online.code+'.');const t=v==='link'?location.href.split('#')[0]+'#room-'+this.online.code.toLowerCase():this.online.code;const ok=()=>this.toast(v==='link'?'Link copied. Send it to a friend.':'Code copied.'),no=()=>this.toast('Copying is blocked here. The code is '+this.online.code+'.');if(A?.copy)return A.copy(t),ok();try{navigator.clipboard.writeText(t).then(ok,no)}catch{no()}},
    async pin(){AU.sfx('ok');this.pinned=await globalThis.TOWERSHIFT_APP.pin();this.toast(this.pinned?'Shortcut added to your desktop.':'The shortcut could not be added.');if(this.pinned)this.redraw()},
    quitapp(){globalThis.TOWERSHIFT_APP.quit()},
    full(){AU.sfx('ui');if(globalThis.TOWERSHIFT_APP?.full)return globalThis.TOWERSHIFT_APP.full();const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen({navigationUI:'hide'})).catch(()=>this.toast('Full screen is blocked here.'))},
    resume(){AU.sfx('ok');const m=this.match;this.top=null;this.ui.querySelector('.dlg')?.remove();if(m){m.paused=false;this.input.reset();this.input.on=true;this.t=performance.now()}},
    quit(){AU.sfx('back');const t=this.match?.cfg.tag;if(this.match?.net)return this.online.quit();this.home((t==='trial'||this.match?.cfg.starMatch)?'testArena':t==='ranked'?'season':t==='tour'?'tour':t==='chal'?'chal':t==='realm'?'campaign':'hub')}
  }
}
const P_hull=()=>SV.P.hull;
const app=window.app=new App(),hot=globalThis.claude?.hot;if(hot?.ready)hot.ready(d=>app.boot(d&&'room' in d?d:null));else app.boot(null);
