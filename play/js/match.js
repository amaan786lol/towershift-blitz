import {CHANTS} from './chant.js';
import {role} from './verified.js';
import {HushBar} from './console.js';
import {install,clip,isStar} from './combat.js';import {Bar} from './arena.js';
import * as F from './foundry.js';
import {attachEcho,EchoBots} from './echo.js';import {EchoView} from './echoview.js';import {World} from './event.js';
// One running match: rules and bots (or the network), picture, sound, announcements and the final score.
import {Blitz,STEP,KIT,MUTES} from './blitz.js';
import {Brains,BOT_NAMES} from './bots.js';
import {Rally,Drivers} from './rally.js';
import {BlitzView,RallyView,SKINS} from './view.js';
import {MAPS,ARENAS,hyp} from './maps.js';
import {HEROES,TOWERS,PARTS} from './models.js';
import {sfx,music} from './audio.js';
import {ord} from './hud.js';
import * as SV from './save.js';
import {played} from './tour.js';
import {mission,record} from './realms.js';

export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const POOL=()=>['rook','zip','patch','nova','rift','ember','moss','echo','flint',...['duck'].filter(h=>SV.P.own.includes(h))];
const bskin=h=>Math.random()<.35?1+(Math.random()*3|0):0;
export const botLook=(h,name)=>({hero:F.reserved(h)?'rook':h,name,mod:Math.random()*3|0,skin:bskin(h)});
export function blitzTeams(me,first,league=false){const n=shuffle(BOT_NAMES.filter(x=>x!==me.name)),L=league?[...POOL(),...F.ids]:POOL(),mates=first?['zip','patch','nova','rook'].filter(h=>h!==me.hero).slice(0,3):shuffle(L.filter(h=>h!==me.hero)).slice(0,3),foes=first?['rook','zip','patch','nova']:shuffle(L).slice(0,4);return[{team:1,peer:'me',...me},...mates.map((h,i)=>({team:1,...botLook(h,n[i])})),...foes.map((h,i)=>({team:2,...botLook(h,n[i+3])}))]}
export function rallyField(me){const n=shuffle(BOT_NAMES.filter(x=>x!==me.name)),L=shuffle([...POOL(),...POOL()]),hu=['duck','cart','siege'],col=shuffle([0,1,2,3,4,5,6,7].filter(c=>c!==me.c));return[{peer:'me',...me},...Array.from({length:7},(_,i)=>({...botLook(L[i],n[i]),hull:hu[Math.random()*3|0],c:col[i]}))]}
export const mapInfo=(k,id)=>k==='rally'?ARENAS[id]:MAPS[id];
const pscore=p=>Math.round(p.k*60+p.as*25+p.cap*120+p.def*60+p.heal*.06+p.dmg*.03);

export class Match{
  // cfg: {kind,map,players,me,mut,skill,time,seed,tag,label,mode,net}
  constructor(app,cfg){this.app=app;this.cfg=cfg;this.kind=cfg.kind;const R=cfg.kind==='rally';this.net=cfg.net||null;
    const o={map:cfg.map,players:cfg.players,time:cfg.time,seed:cfg.seed,mut:cfg.mut||{},skill:cfg.skill,realm:cfg.realm,chest:cfg.tag!=='realm'||cfg.realm==='crest'};this.S=R?new Rally(o):new Blitz(o);this.brain=R?new Drivers(this.S):new Brains(this.S);this.me=cfg.me??0;
    const star=!R&&this.S.P.some(p=>isStar(p.hero));this.S.shared=!!cfg.net;if(!R&&(star||cfg.net))install(this.S,KIT,cfg.clash);if(cfg.tag==='echo'){attachEcho(this.S);if(cfg.live)this.S.echo.world=new World(this.S.echo);this.brain=new EchoBots(this.S)}
    this.V=R?new RallyView(app.stage,this.S,this.me):new BlitzView(app.stage,this.S,this.me);this.L=R?this.S.F:this.S.P;if(this.L[this.me])this.L[this.me].seal=role();this.team=R?0:this.L[this.me].team;this.I={mx:0,mz:0,fire:0,ax:0,az:0,ab:0,ul:0,call:0,bo:0,pick:-1};this.L[this.me].in=this.I;
    if(cfg.tag==='echo')this.echo=new EchoView(this);
    this.acc=0;this.last=0;this.ks=0;this.kt=-9;this.over=0;this.t=0;this.hT=0;this.hi=0;this.stat={move:0,ab:0,ul:0,call:0,ram:0,cry:0,gem:0,parts:0};this.lx=this.L[this.me].x;this.lz=this.L[this.me].z;this.paused=false;this.chest=0;this.had=R?[]:this.S.T.map(t=>t.own);this.place=9;
    app.hud.begin({kind:cfg.kind,mode:cfg.mode||(R?'FORT RALLY':'TOWER BLITZ'),label:(cfg.label||mapInfo(cfg.kind,cfg.map).name).toUpperCase(),hero:R?null:this.L[this.me].hero,noab:cfg.mut?.noab});app.hud.koBy='';this.realmHud=document.querySelector('#realm-status');if(this.realmHud){this.realmHud.hidden=cfg.tag!=='realm';this.realmHud.innerHTML=''}
    app.input.reset();app.input.on=true;if(!R&&this.L[this.me].cos)this.bar();const m=cfg.mut||{},mk=Object.keys(m)[0];if(cfg.tag==='realm')app.hud.banner(mission(cfg.realm).title.toUpperCase(),mission(cfg.realm).objective,'b',3,2);else if(cfg.tag==='echo')app.hud.banner('THE ECHO','Stand in the gap when a ring comes','r',3,2);else if(!cfg.late)app.hud.banner(R?'COLLECT CRYSTALS':'CAPTURE THE TOWERS',mk?MUTES[mk].info:R?'Grow your fort. Most crystals wins.':'Hold the most towers when time runs out',R?'v':'',2.3,1);music('off');this.net?.attach(this)}
  // a seat changed hands: give or take the powers that go with the hero
  adopt(i){const S=this.S,p=S.P[i];if(!S.adopt)return;S.adopt(p);if(p.cos?.h)this.V.awaken();if(i===this.me)this.bar()}
  bar(){this.cosBar?.dispose();this.cosBar=this.L[this.me].cos?this.L[this.me].cos.h?new HushBar(this):new Bar(this):null}
  /* ---------- input ---------- */
  read(){const r=this.app.input.read(),st=this.app.stage,I=this.I,S=this.S,d=st.dir(r.mx,r.my);I.mx=d[0];I.mz=d[1];const w=(x,y)=>{const q=st.dir(x,y/Math.sin(Math.max(.3,st.pitch))),l=hyp(q[0],q[1])||1;return[q[0]/l,q[1]/l]};
    if(r.call){I.call=r.call;this.stat.call++}
    if(this.kind==='rally'){I.bo=r.bo?1:0;if(r.pick>=0)I.pick=r.pick;if(r.cursor&&r.fire){const f=this.V.F[this.me],p=st.proj(f.x,.5,f.z),q=w(this.app.input.mouse.x-p.x,this.app.input.mouse.y-p.y);I.mx=q[0];I.mz=q[1]}return}
    if(S.phase==='ready'){r.ab=r.ul=0}
    if(r.ab&&this.L[this.me].ab<=0)this.stat.ab++;if(r.ul&&this.L[this.me].ult>=100)this.stat.ul++;
    const held=I.ab||I.ul;I.fire=r.fire?1:0;if(r.ab)I.ab=1;if(r.ul)I.ul=1;this.V.aim=null;
    if(r.sk){[I.ax,I.az]=w(...r.sk)}else if(r.aim){[I.ax,I.az]=w(...r.aim);this.V.aim=[I.ax,I.az,'at']}else if(r.cursor){const v=this.V.H[this.me],p=st.proj(v.x,1,v.z);[I.ax,I.az]=w(this.app.input.mouse.x-p.x,this.app.input.mouse.y-p.y)}else if(!held)I.ax=I.az=0;
    if(r.hold){const q=w(r.hold[0],r.hold[1]);this.V.aim=[q[0],q[1],r.hold[2]]}}
  /* ---------- one picture ---------- */
  frame(dt){if(this.editing&&!this.net)return;const S=this.S,A=this.app;this.t+=dt;if(!this.paused||this.net){this.read();const sl=this.over&&this.over<.9&&!this.net?.35:1;if(this.over)this.over+=dt;
      if(this.net){this.net.frame(this,dt)}else{this.acc+=dt*sl;let n=0;while(this.acc>=STEP&&n<5){this.V.pre(S);this.brain.step(STEP);S.step(STEP);this.acc-=STEP;n++;this.events()}if(n===5)this.acc=0}
      this.V.update(dt*sl,S,this.net?this.net.al:this.acc/STEP,sfx);this.echo?.update(dt*sl);this.watch(dt)}
    this.cosBar?.update(dt);if(this.done)A.stage.begin();else this.V.labels(this.paused?0:dt,S);A.stage.render(dt);A.hud.update(dt,S,this.me,A.stage,this.team);
    if(this.over>3.1&&!this.done){this.done=1;A.finished(this)}}
  events(){const S=this.S;for(const e of S.E)if(e[0]>this.last){this.V.event(e,sfx);this.note(e)}this.last=S.en}
  /* ---------- announcements ---------- */
  note(e){const [,k,a,b,c]=e,S=this.S,H=this.app.hud,me=this.L[this.me],T=this.team;this.echo?.note(e);
    if(k==='chant'){if(a===this.me){const l=CHANTS[b].lines.length;sfx('chant',{i:c,last:c>=l-1});this.app.stage.shake(.12)}return}
    if(k==='chantdone'){if(a===this.me){sfx('chantdone');this.app.stage.shake(.42)}return}
    if(k==='chantbreak'){if(a===this.me){sfx('chantbreak')}return}
    if(k==='grab'){if(a===this.me)this.app.stage.shake(.3);sfx('gather');return}
    if(k==='drop'){this.brain?.b?.clear?.();const d=hyp(b-me.x,c-me.z);sfx('shatter');this.app.stage.shake(d<30?.75:.3);return}
    if(k==='dsound'){sfx(a);if(a==='seal'||a==='shatter')this.app.stage.shake(a==='shatter'?.62:.43);return}
    if(k==='go'){H.banner('GO!','','m huge',.75,2);sfx('go');music(this.kind==='rally'?'rally':'match')}
    else if(k==='end'){this.end(a,b)}
    else if(this.kind==='rally')this.noteR(k,a,b,c);
    else if(k==='cap'){const t=S.T[a];if(t.home)return;const f=TOWERS[t.type],n=f.name.toUpperCase()+' · '+f.tag;if(b===T)H.banner(me.st==='alive'&&hyp(me.x-t.x,me.z-t.z)<6?'+1 TOWER':'TOWER CAPTURED',n,'b',1.5);else if(this.had[a]===T)H.banner('TOWER LOST',f.name.toUpperCase(),'r',1.4);else H.banner('RIVALS TOOK THE '+f.name.toUpperCase(),'','r',1.1,0);this.had[a]=b}
    else if(k==='open'){if(!this.opn){this.opn=1;H.banner('HOME SHIELDS DOWN','Take the rival home tower to win on the spot','',2.7,2)}}
    else if(k==='alarm'){const t=S.T[a];if(t.home===T){H.banner('HOME TOWER UNDER ATTACK','Get back and defend it','r',1.7,2);sfx('alarm')}else H.banner('RIVAL HOME UNDER ATTACK','','b',1.2,0)}
    else if(k==='contest'){if(S.T[a].own===T)H.banner(TOWERS[S.T[a].type].name.toUpperCase()+' UNDER ATTACK','','r',1.2,0)}
    else if(k==='stand'){if(S.T[a].home===T)H.banner('LAST STAND','Your home tower pushes them back','b',1.8,2);else H.banner('LAST STAND','The rival home hits back. Regroup.','r',1.8,1)}
    else if(k==='final'){H.banner('FINAL MINUTE','Towers capture faster','',1.8,2);music('final')}
    else if(k==='ten')this.ten=11;
    else if(k==='sudden'){H.banner('SUDDEN DEATH','First team to take the lead wins','r',2.2,2);music('final');sfx('alarm')}
    else if(k==='bron'){const q=S.m.bridges[a];if(hyp(q.cx-me.x,q.cz-me.z)<18)H.banner('SIDE ROUTE OPEN','','b',1.1,0)}
    else if(k==='gem'){if(a===this.me)this.stat.gem++}
    else if(k==='chest'){if(a===this.me){this.chest=1;H.banner(this.cfg.realm==='crest'?'ROYAL CREST RECOVERED':'TREASURE CHEST',this.cfg.realm==='crest'?'Win to secure the crest.':'Hidden coins found','',2,2)}}
    else if(k==='frostwarn')H.banner('BLIZZARD INCOMING','Move away from the Frost King!','r',1.5,2);
    else if(k==='frostphase')H.banner('THE CROWN AWAKENS','Phase two · Faster blizzards','r',2.3,2);
    else if(k==='ko'){const v=S.P[a],q=b>=0?S.P[b]:null;H.news(c?(q?`${q.name} knocked ${v.name} off`:`${v.name} fell off`):`${q?q.name:'Tower'} KO’d ${v.name}`,v.team!==T);if(a===this.me){H.koBy=q?(c?'KNOCKED OFF BY ':'KO’D BY ')+q.name.toUpperCase():c?'MIND THE GAP':'KNOCKED OUT';this.ks=0}
      else if(b===this.me){this.ks=S.t-this.kt<7?this.ks+1:1;this.kt=S.t;if(this.ks>1){H.banner(['','','DOUBLE KO','TRIPLE KO','TEAM WIPE'][Math.min(4,this.ks)],'','',1.2,1);sfx('coin')}}}}
  noteR(k,a,b,c){const S=this.S,H=this.app.hud,me=this.L[this.me];
    if(k==='rush')H.banner('CRYSTAL RUSH','Head for the middle','v',1.8);
    else if(k==='double'){H.banner('DOUBLE CRYSTALS','Last 30 seconds','v',2,2);music('final')}
    else if(k==='ten')this.ten=11;
    else if(k==='part'&&a===this.me){this.stat.parts++;H.banner('+ '+PARTS[b].name.toUpperCase(),PARTS[b].info,'m',1.4,0)}
    else if(k==='offer'&&a===this.me)sfx('coin');
    else if(k==='ram'&&a===this.me)this.stat.ram++;
    else if(k==='get'&&a===this.me)this.stat.cry+=b;
    else if(k==='wreck'){const v=S.F[a],q=b>=0?S.F[b]:null;H.news(q?`${q.name} wrecked ${v.name}`:`${v.name} was wrecked`,b===this.me);if(a===this.me)H.koBy=q?'WRECKED BY '+q.name.toUpperCase():'WRECKED'}}
  /* ---------- things to notice every frame ---------- */
  watch(dt){const S=this.S,me=this.L[this.me],H=this.app.hud,d=hyp(me.x-this.lx,me.z-this.lz);if(d<3)this.stat.move+=d;this.lx=me.x;this.lz=me.z;
    if(S.phase==='ready'){const n=Math.ceil(-S.t);if(n!==this.cn&&n>0&&n<4){this.cn=n;sfx('count')}}
    if(this.ten&&S.phase==='play'){const n=Math.ceil(S.left);if(n<this.ten&&n>0){this.ten=n;sfx('tick');if(n<=3)H.banner(String(n),'','w huge',.7,2)}}
    if(this.kind==='blitz'){if(me.ult>=100&&!this.ur){this.ur=1;sfx('level')}else if(me.ult<90)this.ur=0}else if(S.phase==='play'&&S.t>8){if(me.place!==this.place){if(me.place===1&&this.place<9)H.banner('1ST PLACE','You are in the lead','',1.5,1);else if(this.place===1)H.banner('LEAD LOST',S.order[0].name+' is in front','r',1.3,0);this.place=me.place}}
    if((this.hT-=dt)<=0){this.hT=.15;this.hints();this.realmStatus()}}
  realmStatus(){const e=this.realmHud,q=mission(this.cfg.realm);if(!e||!q)return;const S=this.S,p=this.L[this.me],chill=Math.round((p.chill||0)/12*100);
    let label='',value=0,target=q.target;
    if(q.kind==='guardian'){const b=S.guardian;label='Frost King · Phase '+S.guardianPhase+'/2';value=Math.max(0,b.hp);target=b.max}
    else if(q.kind==='heat'){label='Furnaces held together';value=S.heat||0}
    else if(q.kind==='capture'){label='Personal captures';value=p.cap}
    else if(q.kind==='gems'){label='Charge crystals';value=p.gems}
    else{label='Royal crest';value=this.chest?1:0}
    const pc=Math.min(100,Math.max(0,value/target*100));const v=q.kind==='guardian'?Math.ceil(value)+' HP':Math.min(q.target,Math.floor(value))+'/'+q.target+(q.kind==='heat'?' sec':'');
    e.innerHTML='<div class="realm-status-top"><b>'+label+'</b><span>'+v+'</span></div><div class="realm-meter"><i style="width:'+pc+'%"></i></div><small>'+ (chill>58?'❄ Chilled · seek a friendly furnace':'Warmth '+(100-chill)+'%')+'</small>';
  }
  hints(){if(this.echo||this.L[this.me].cos||this.cfg.tag==='trial')return;const S=this.S,H=this.app.hud,t=this.app.input.touch,s=this.stat,me=this.L[this.me],seen=SV.P.seen;if(this.over||S.phase==='over'){H.hint('');return}
    const T=this.kind==='rally'?[['drive','DRIVE',t?'Drag on the left. Point where you want to go.':'WASD or arrow keys. Point where you want to go.',s.move>14],['cry','GRAB CRYSTALS','Purple crystals score points and build your fort.',s.cry>=6],['part','PICK A PART',t?'Tap one of the three cards.':'Press 1, 2 or 3, or click a card.',s.parts>0],['boost','BOOST AND RAM',t?'Hold BOOST and hit a rival nose first. They drop crystals.':'Hold Space and hit a rival nose first. They drop crystals.',s.ram>0]]
      :[['move','MOVE',t?'Drag anywhere on the left side.':'WASD or arrow keys.',s.move>6],['ring','TAKE A TOWER','Stand inside a gold ring until it fills up.',me.cap>0],['atk','ATTACK',t?'Hold the big button. It aims for you.':'Hold the left mouse button. Aim with the mouse.',me.hits>2],...(S.mut.noab?[]:[['ab',KIT[me.hero].ab.toUpperCase(),(t?'Tap the small button. ':'Press Space. ')+KIT[me.hero].abInfo,s.ab>0]]),['call','CALL YOUR TEAM',t?'Tap GO! and your bots will follow the order.':'Press 3 for GO! Your bots will follow the order.',s.call>0]];
    if(!this.net&&this.kind==='blitz'&&me.ult>=100&&!seen.ult&&!S.mut.noab){H.hint('ult','ULTIMATE READY',(t?'Tap the gold button. ':'Press Q. ')+KIT[me.hero].ultInfo,1);if(s.ul){seen.ult=1;SV.save()}return}
    if(S.phase==='ready'){H.hint('');return}
    for(const [k,a,x,ok] of T){const id=this.kind[0]+k;if(seen[id])continue;if(ok){seen[id]=1;SV.save();sfx('coin');continue}if(k==='boost'&&S.t<20||k==='part'&&!me.offer)continue;H.hint(id,a,x);return}
    if(this.kind==='blitz'&&!seen.home&&S.t>46&&me.st==='alive'){H.hint('home','WIN EARLY','Empty the rival home tower and you win on the spot.',1);if(S.t>54){seen.home=1;SV.save()}return}H.hint('')}
  /* ---------- the end ---------- */
  end(a,b){if(this.over)return;const S=this.S,H=this.app.hud;this.over=.01;music('off');H.hint('');H.e.offer.innerHTML='';
    if(this.kind==='rally'){const f=this.L[this.me],p=S.order.indexOf(f)+1;this.pl=p;H.banner(p===1?'WINNER':ord(p)+' PLACE',`${f.cr|0} crystals`,p===1?'huge':p<=3?'b huge':'w huge',3,2);sfx(p<=3?'win':'lose');if(p<=3){const v=this.V.F[this.me];this.V.fx.confetti(v.x,v.z,['#ffd35a','#ffffff','#c99bff','#6fd0ff'],90,3)}return}
    const w=a===this.team,x=S.held(this.team),y=S.held(3-this.team),why={echo:'The Echo is broken',heat:'Both furnaces restored',guardian:'Frost King defeated',guardianTime:'The storm overwhelmed the expedition',time:`${x} – ${y} towers`,home:w?'Rival home tower captured':'Your home tower was captured',sudden:w?'You took the lead first':'They took the lead first',kos:'Decided on knockouts',draw:'Dead level'}[b]||'';if(w&&S.P[this.me].cos){S.P[this.me].cos.events=[];clip(S.P[this.me],'win',2.94)}this.won=w;this.draw=a===0;this.why=why;
    H.banner(a===0?'DRAW':w?'VICTORY':'DEFEAT',why,a===0?'w huge':w?'huge':'r huge',3,2);sfx(w?'win':'lose');const t=S.T[S.home[a||1]];if(w)for(const q of S.T)if(q.own===a)this.V.fx.confetti(q.x,q.z,['#6fd0ff','#ffffff','#ffd35a'],50,5)}
  // works out rewards and saves them; returns what the results screen shows
  settle(){const S=this.S,P=SV.P,me=this.L[this.me],R=this.kind==='rally',tag=this.cfg.tag,st=P.stats,out={kind:this.kind,un:[],q:[]};let sc,xp,coins,good;
    if(R){const p=this.pl;good=p<=3;sc=Math.round(me.cr);xp=[95,82,72,58,50,44,40,36][p-1]+Math.min(40,me.kd*8+me.rams);coins=[45,36,30,20,18,16,14,12][p-1];out.title=p===1?'WINNER':ord(p)+' PLACE';out.sub=`${sc} crystals`;out.cls=p===1?'':p<=3?'b':'w';out.pod=S.order.slice(0,3).map(f=>({n:f.name,c:f.c,v:f.cr|0,me:f===me}));out.rows=S.order.map((f,i)=>({n:f.name,a:f.kd,b:f.rams,s:f.cr|0,me:f===me,p:i+1}))}
    else{good=this.won;const L=[...S.P].sort((a,b)=>pscore(b)-pscore(a));sc=pscore(me);const mvp=L[0]===me;xp=(this.won?70:this.draw?45:32)+Math.min(75,Math.round(sc*.05));coins=(this.won?40:this.draw?25:18)+(mvp?15:0);if(mvp&&tag!=='trial')st.mvp++;out.mvp=mvp;out.title=this.draw?'DRAW':this.won?'VICTORY':'DEFEAT';out.cls=this.draw?'w':this.won?'':'r';out.sub=this.why;out.rows=L.map(p=>({n:p.name,h:p.hero,a:p.k,b:p.cap+p.def,s:pscore(p),t:p.team===this.team?1:2,me:p===me,top:p===L[0]}))}
    if(tag==='echo')return {...out,rows:out.rows.filter(r=>r.t===1),xp:0,coins:0,good,trial:true,echo:true,sub:'The Echo is broken'};
    if(tag==='trial')return {...out,xp:0,coins:0,good,trial:true,sub:'Practice only · no rewards'};
    if(tag==='ranked'&&me.hero==='ali'){
      SV.recordAli(me,good);
      out.un.push({ic:'crown',t:'Ali Pass · '+P.aliPass.wins+' wins · '+P.aliPass.heal+' HP restored'})
    }
    // streak and trophies only count in normal solo matches
    st.play++;if(!R&&this.won||R&&this.pl===1)st.win++;if(R&&good)st.pod++;if(tag==='quick'){if(good&&(!R||this.pl===1||this.pl<=3))P.streak++;else if(!this.draw)P.streak=0;const lg=SV.league(P.tr),fl=SV.LEAGUES[lg][0],loss=[0,6,10,14,18,20][lg];let d=R?[34,26,18,8,0,-loss*.4,-loss*.7,-loss][this.pl-1]:this.draw?6:this.won?30+Math.min(10,Math.max(0,P.streak-1)*2):-loss;d=Math.round(d);const b=P.tr;P.tr=Math.max(fl,P.tr+d);out.tr=P.tr-b;P.best=Math.max(P.best,P.tr);if(SV.league(P.tr)>lg){out.un.push({ic:'trophy',t:SV.LEAGUES[SV.league(P.tr)][1]+' league reached',c:50});coins+=50}if(P.streak>1&&good)out.streak=P.streak}
    if(tag==='tour')out.tour=played(good);
    if(tag==='chal'&&good&&!P.ch[this.cfg.ch]){P.ch[this.cfg.ch]=1;coins+=120;out.un.push({ic:'star',t:MUTES[this.cfg.ch].name+' beaten',c:120})}
    if(this.chest&&tag!=='realm'){const n=P.chests[this.cfg.map],c=n?25:80;P.chests[this.cfg.map]=1;coins+=c;const k=Object.keys(P.chests).length;out.un.push({ic:'chest',t:n?'Treasure chest':`Treasure chest ${k} of 6 found`,c});if(k>=4&&!P.own.includes('ali')){P.own.push('ali');out.secret=1}}
    const pr=(k,n)=>n>0&&SV.progress(k,Math.round(n));pr('play',1);if(R){pr('cry',this.stat.cry);pr('ram',me.rams);pr('ko',me.kd);pr('pod',good?1:0);pr('win',this.pl===1?1:0);pr('parts',me.lv);st.ko+=me.kd;st.cry+=sc}else{pr('cap',me.cap);pr('ko',me.k);pr('win',this.won?1:0);pr('gems',me.gems);pr('ult',me.uu||0);pr('heal',me.heal);pr('dmg',me.dmg);const h=this.won&&S.why==='home';pr('home',h?1:0);st.ko+=me.k;st.cap+=me.cap;if(h)st.home++}
    P.quests=P.quests.map(q=>{if(q.p<q.n)return q;coins+=q.c;out.un.push({ic:'check',t:SV.questText(q),c:q.c});return null});P.quests=P.quests.filter(Boolean);while(P.quests.length<3)P.quests.push(SV.newQuest(P.quests.map(q=>q.k)));
    if(tag==='realm'){
      out.realm=record(P,this.cfg.realm,{player:me,state:S,won:!!this.won,chest:!!this.chest});
      if(out.realm){const r=out.realm;xp+=r.xp;coins+=r.coins;out.un.unshift({ic:r.pass?'check':'quest',t:r.pass?(r.first?'Quest completed: '+r.title:'Quest replayed: '+r.title):'Objective incomplete: '+r.title,c:r.coins||0});if(r.hero)out.un.unshift({ic:'crown',t:'Frost King unlocked!'});}
    }
    if(tag==='ranked'&&F.units[me.hero]){
      const info=F.advance(P,me,!!good,!!this.draw);
      if(info)out.un.unshift({ic:'crown',t:F.units[info.id].name+' Pass · '+(info.ready?info.ready+' ready to claim':P.foundry[info.id].wins+' ranked wins')})
    }
    out.season=SV.finishSeason(tag,this.cfg.entry,!!good,!!this.draw,R?0:me.cap);
    if(SV.ownerLeft())xp*=1000;out.xp=xp;out.coins=coins;const lv0=P.lv,gained=SV.reward(xp,coins,me.hero);
    // After a huge jump, list only the final level reached.
    const last=k=>gained.findLast?.(q=>q.k===k),many=k=>gained.filter(q=>q.k===k).length>3;
    for(const u of gained){if((u.k==='level'||u.k==='hero')&&many(u.k)&&u!==last(u.k))continue;if(u.k==='level')out.un.push({ic:'star',t:'Level '+u.lv,c:60});else if(u.k==='unlock'){const n=MAPS[u.u]?'New map: '+MAPS[u.u].name:u.u==='siege'?'New fort: Siege Tank':'New hero: Captain Quack';out.un.push({ic:MAPS[u.u]?'map':u.u==='siege'?'fort':'team',t:n})}else if(u.k==='hero')out.un.push({ic:'team',t:`${HEROES[u.h].name} is level ${u.lv}`+(u.lv===2||u.lv===4?`. New mod: ${KIT[u.h].mods[u.lv===2?0:1][0]}`:'')});else if(u.k==='skin')out.un.push({ic:'crown',t:`Golden ${HEROES[u.h].name} unlocked`})}
    out.good=good;out.lv=P.lv;out.up=P.lv>lv0;SV.save();return out}
  dispose(){this.echo?.dispose();this.cosBar?.dispose();if(this.realmHud)this.realmHud.hidden=true;this.app.hud.hide();this.app.input.on=false;this.app.input.reset();this.net?.ended?.();this.V.dispose();this.app.stage.begin();this.app.stage.labels(false)}
}
