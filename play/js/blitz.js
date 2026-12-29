import * as F from './foundry.js';
// Tower Blitz: the full match rules. Runs at a fixed 60 steps a second with no graphics attached.
import {MAPS,ground,platPos,Nav,clamp,hyp,lerp,angDiff,rng,TAU} from './maps.js';

export const STEP=1/60;
export const KIT={
  rook:{hp:1750,spd:6.9,cd:.58,range:3.6,atk:'Mega Fists',atkInfo:'Heavy punches that knock rivals back.',ab:'Guard',abCd:8.5,abInfo:'Charge in behind your gauntlets, then slam.',ult:'Lightning Slam',ultInfo:'Leap in and stun everyone nearby.',stats:[5,2,4],mods:[['Wide Swing','Punches reach further.'],['Thick Plates','Guard heals back part of what it blocks.']]},
  zip:{hp:950,spd:8.4,cd:.34,range:10.5,atk:'Twin Bolts',atkInfo:'Fast lightning shots.',ab:'Dash',abCd:4.2,abInfo:'Burst forward. Crosses gaps.',ult:'Overdrive',ultInfo:'Six seconds of speed and rapid fire.',stats:[2,5,3],mods:[['Hot Wheels','Dashing leaves a trail that shocks rivals.'],['Second Wind','Dash recharges faster and heals a little.']]},
  patch:{hp:1200,spd:7,cd:.72,range:9.5,atk:'Boomerang Wrench',atkInfo:'Hits on the way out and the way back.',ab:'Wall',abCd:6.5,abInfo:'Drop a wall that only your team can walk through.',ult:'Turret',ultInfo:'Build a turret that guards the area.',stats:[3,3,3],mods:[['Big Bricks','Walls are much tougher.'],['Quick Fix','The wrench heals teammates it passes.']]},
  nova:{hp:1050,spd:7.2,cd:.66,range:12,atk:'Star Orb',atkInfo:'Hurts rivals and heals teammates.',ab:'Shield Drones',abCd:8,abInfo:'Shield yourself and the nearest teammate.',ult:'Gravity Well',ultInfo:'Pull rivals into one spot.',stats:[2,3,4],mods:[['Big Stars','Orbs are larger.'],['Long Orbit','Shields are stronger and last longer.']]},
  duck:{hp:1100,spd:7.3,cd:.6,range:9.5,atk:'Bubble Blast',atkInfo:'Three bubbles that slow rivals.',ab:'Tub Charge',abCd:8.5,abInfo:'Jump in the tub and ram through. Floats over gaps.',ult:'Duck Storm',ultInfo:'It rains rubber ducks around you.',stats:[3,4,4],mods:[['Extra Soap','Fires four bubbles.'],['Turbo Tub','Tub Charge lasts longer.']]},
  ali:{hp:2250,spd:7.5,cd:.2,range:9.2,atk:'Sound Wave',atkInfo:'Piercing waves deal 240 damage. Every fourth wave doubles its damage.',ab:'Bass Drop',abCd:2,abInfo:'Deal 320 damage, repel and slow rivals, and speed up nearby allies.',ult:'Encore',ultInfo:'Heal your squad for 700, refresh abilities and boost speed and damage for 6s.',stats:[5,4,5],mods:[['Surround Sound','Waves are wider.'],['Rewind','Bass Drop also heals teammates.']]}};
Object.assign(KIT,{
 flint:{"hp": 1620, "spd": 6.4, "cd": 0.94, "range": 12, "atk": "Rail Slug", "atkInfo": "Fire a fast heavy slug.", "ab": "Breach", "abCd": 9, "abInfo": "Shatter enemy shields within eight units.", "ult": "Iron Curtain", "ultInfo": "Shield your entire team.", "stats": [4, 5, 1], "mods": [["Wider breach", "Wider breach when equipped."], ["Thicker shields", "Thicker shields when equipped."]]},
 echo:{"hp": 1120, "spd": 7.4, "cd": 0.65, "range": 10, "atk": "Sonic Ring", "atkInfo": "Pierce and push back enemies.", "ab": "Silence", "abCd": 7, "abInfo": "Slow nearby rivals for two seconds.", "ult": "Shock Dome", "ultInfo": "Stun and repel nearby enemies.", "stats": [3, 3, 4], "mods": [["Longer slow", "Longer slow when equipped."], ["Wider dome", "Wider dome when equipped."]]},
 moss:{"hp": 1170, "spd": 7, "cd": 0.6, "range": 11, "atk": "Seed", "atkInfo": "Launch a piercing seed.", "ab": "Regrow", "abCd": 8, "abInfo": "Heal nearby allies and yourself.", "ult": "Spring Rain", "ultInfo": "Restore health and clear slows for the whole team.", "stats": [2, 3, 5], "mods": [["Extra healing", "Extra healing when equipped."], ["Stronger rain", "Stronger rain when equipped."]]},
 ember:{"hp": 1040, "spd": 7.7, "cd": 0.62, "range": 8, "atk": "Cinder Fan", "atkInfo": "Fire three bolts in a spread.", "ab": "Ignite", "abCd": 8, "abInfo": "Boost damage for three seconds.", "ult": "Firewheel", "ultInfo": "Launch a ring of 16 bolts.", "stats": [4, 2, 4], "mods": [["Hotter shots", "Hotter shots when equipped."], ["Longer boost", "Longer boost when equipped."]]},
 rift:{hp:1240,spd:7.2,cd:.56,range:10.5,atk:'Rift Lance',atkInfo:'A focused energy bolt pierces rivals in a line.',ab:'Beacon Field',abCd:8,abInfo:'Shield and speed up nearby teammates.',ult:'Rift Surge',ultInfo:'Release a pulse that pushes rivals back and charges allies.',stats:[3,3,4],mods:[['Long Signal','The field reaches farther.'],['Deep Charge','Transfer extra ultimate energy to allies.']]},
 frost:{hp:1950,spd:6.7,cd:.125,range:9.7,atk:'Ice Shards',atkInfo:'Twin shards slow rivals. Every third volley adds a piercing spear.',ab:'Glacier Armor',abCd:1,abInfo:'Gain 650 shield for 5 seconds and slow nearby rivals.',ult:'Royal Blizzard',ultInfo:'Freeze nearby rivals for 1.5 seconds and deal up to 480 damage.',stats:[5,2,5],mods:[['Permafrost','Ice shards slow for longer.'],['Royal Guard','Glacier Armor is stronger.']]}
});
for(const u of Object.values(F.units))KIT[u.id]=u.kit;
KIT.lava={hp:3500,spd:8.4,cd:.10,range:12,atk:'Magma Trident',atkInfo:'Three molten bolts deal 210 each. Every third volley pierces.',ab:'Molten Guard',abCd:.8,abInfo:'Gain 1,100 shield and scorch nearby enemies for 330 damage.',ult:'Caldera',ultInfo:'Erupt for up to 1,400 damage, stun rivals and restore 900 HP.',stats:[5,5,5],mods:[['Wildfire','Every bolt pierces.'],['Obsidian','Increase shield to 1,600.']]};
// Special roles stay out of the shop, CPU draft and multiplayer ID table.
Object.defineProperties(KIT,{
 zenith:{value:{hp:4200,spd:9,cd:.26,range:13,atk:'Binary Barrage',ab:'Event Horizon',abInfo:'Tap again to release stored shots.',abCd:6,ult:'The Last Star',ultInfo:'Unlimited dashes and three weapons for 15s.'}},
 hush:{value:{hp:6500,spd:9.2,cd:.36,range:14,atk:'Vesper',ab:'Rift Step',abInfo:'Cut through a rival. Return within 4s to erase them.',abCd:6,ult:'Absolute Zero',ultInfo:'Freeze time for 8s and stack cuts.',atkInfo:'Three heavy cuts. Hold for a piercing stream.',stats:[5,4,5],mods:[]}}
});
export const CALLS=['HOLD!','HELP!','GO!','BACK!'];
const RING=5.2,HRING=5.9;
export const ringOf=t=>t.home?HRING:RING;
export const MUTES={ // challenge rules
  noab:{name:'Abilities Off',info:'Only basic attacks. Pure aim and teamwork.'},
  ultra:{name:'Ultra Charge',info:'Ultimates charge four times faster.'},
  bouncy:{name:'Super Bouncy',info:'Everything knocks you miles away.'},
  speedy:{name:'Double Time',info:'Everyone runs much faster.'},
  giant:{name:'Giant Mode',info:'Huge heroes with double health.'},
  mirror:{name:'Mirror Match',info:'Bots copy your hero. Exclusive heroes face Rook instead.'}};

const idle=()=>({mx:0,mz:0,fire:0,ax:0,az:0,ab:0,ul:0,call:0});
export class Blitz{
  // players: [{team,hero,name,mod,skin,peer}] ; opts: map, time, seed, mut{}, skill[blue,red]
  constructor(o){this.kind='blitz';this.realm=o.realm||null;this.map=o.map;this.m=MAPS[o.map];this.seed=o.seed||(Math.random()*1e9|0);this.R=rng(this.seed);this.mut=o.mut||{};this.len=o.time||180;this.left=this.len;this.t=-3.4;this.phase='ready';this.skill=o.skill||[0,.55,.55];
    this.st={br:this.m.bridges.map(()=>0),pl:this.m.plats.map(p=>({...platPos(p,0,{}),dx:0,dz:0}))};this.nav=new Nav(this.m);
    this.T=this.m.towers.map((t,i)=>({i,x:t.x,z:t.z,type:t.type,home:t.home,own:t.home,v:t.home===1?100:t.home===2?-100:0,hp:1000,n:[0,0,0],cd:0,al:-99,hot:0}));
    this.S=[];this.W=[];this.E=[];this.en=0;this.uid=1;this.order=[null,null,null];this.gem=this.m.gems.map(()=>0);this.chest=this.m.chest&&o.chest!==false?1:0;this.home=[0,this.T.findIndex(t=>t.home===1),this.T.findIndex(t=>t.home===2)];
    this.guardianSeat=o.players.findLastIndex(p=>p.team===2&&p.hero==='frost');this.P=o.players.map((p,i)=>this.mk(p,i));this.win=0;this.why='';this.big=this.mut.giant?1.35:1;
    if(this.realm){this.heat=0;this.heatBest=0;if(this.realm==='guardian'){this.guardian=this.P.find(p=>p.team===2&&p.hero==='frost');if(!this.guardian)throw Error('Guardian missing');this.guardianPhase=1;this.guardian.max=3200;this.guardian.hp=3200;this.guardian.boss=1;this.guardian.rgT=999;this.guardianPulse=9;this.guardianWarning=0;}}}
  mk(p,i){const pick=this.mut.mirror||p.hero;
    const guardian=this.realm==='guardian'&&p.team===2&&p.hero==='frost'&&i===this.guardianSeat;
    const hero=!p.peer&&!guardian&&F.reserved(pick)?'rook':pick,k=KIT[hero],team=p.team,n=i%4;const q={id:i,team,hero,name:p.name,mod:p.mod||0,skin:p.skin||0,peer:p.peer||null,bot:!p.peer,in:idle(),x:0,z:0,y:0,h:team===1?Math.PI/2:-Math.PI/2,vx:0,vz:0,kx:0,kz:0,hp:0,max:Math.round(k.hp*(this.mut.giant?2:1)),st:'alive',rt:0,cd:0,ab:0,ult:0,sh:0,shT:0,guard:0,blk:0,stun:0,slow:0,haste:0,over:0,amp:0,tub:0,storm:0,inv:0,dt:0,dx:0,dz:0,air:0,fly:0,jp:0,rgT:0,lastBy:-1,lastT:-9,hurtBy:{},alt:0,aimT:0,aimH:0,callT:0,callK:0,k:0,d:0,as:0,cap:0,def:0,dmg:0,heal:0,gems:0,hits:0,shots:0,seq:0,safe:null};q.hp=q.max;this.place(q,n);return q}
  place(p,n=p.id%4){const h=this.T[this.home[p.team]],s=p.team===1?1:-1,o=[[5.2,-3],[6.2,0],[5.2,3],[3.2,5.6]][n];p.x=h.x+o[0]*s;p.z=h.z+o[1];p.y=0;p.vx=p.vz=p.kx=p.kz=0;p.h=s*Math.PI/2;p.jp=0;p.dt=0;p.air=0;p.fly=0;p.tub=0}
  ev(...a){this.E.push([++this.en,...a]);if(this.E.length>220)this.E.splice(0,60)}
  held(team){let n=0;for(const t of this.T)if(t.own===team)n++;return n}
  has(team,type){let n=0;for(const t of this.T)if(t.own===team&&t.type===type&&!t.home)n++;return n}
  speed(p){let s=KIT[p.hero].spd*(1+.07*this.has(p.team,'slip'));if(p.haste>0)s*=1.28;if(p.over>0)s*=1.38;if(p.slow>0)s*=.62;if(p.guard>0)s*=1.22;if(p.tub>0)s=14.5;if(p.chill>7)s*=.84;if(this.mut.speedy)s*=1.42;return s}
  /* ---------- one step ---------- */
  step(dt=STEP){
    this.t+=dt;const T=this.t;
    if(this.phase==='ready'){if(T>=0){this.phase='play';this.ev('go')}}
    else if(this.phase==='play'){const was=this.left;this.left=Math.max(0,this.len-T);if(was>60&&this.left<=60)this.ev('final');if(was>10&&this.left<=10)this.ev('ten');if(this.left<=0&&this.guardian){this.end(2,'guardianTime')}else if(this.left<=0){const a=this.held(1),b=this.held(2);if(a!==b)this.end(a>b?1:2,'time');else{this.phase='sudden';this.sd=45;this.ev('sudden')}}}
    else if(this.phase==='sudden'){this.sd-=dt;this.left=Math.max(0,this.sd);const a=this.held(1),b=this.held(2);if(a!==b)this.end(a>b?1:2,'sudden');else if(this.sd<=0){const k=t=>this.P.reduce((s,p)=>s+(p.team===t?p.k:0),0),x=k(1),y=k(2),hx=this.T[this.home[1]].hp,hy=this.T[this.home[2]].hp;if(x!==y)this.end(x>y?1:2,'kos');else if(hx!==hy)this.end(hx>hy?1:2,'home');else this.end(0,'draw')}}
    else if(this.phase==='over')this.ot=(this.ot||0)+dt;
    for(let i=0;i<this.st.pl.length;i++){const q=this.st.pl[i],x=q.x,z=q.z;platPos(this.m.plats[i],Math.max(0,T),q);q.dx=q.x-x;q.dz=q.z-z}
    for(let i=0;i<this.st.br.length;i++)if(this.st.br[i]>0){const b=this.st.br[i];this.st.br[i]=Math.max(0,b-dt);if(b>2&&this.st.br[i]<=2)this.ev('brwarn',i);if(this.st.br[i]===0)this.ev('broff',i)}
    for(const p of this.P)this.actor(p,dt);
    this.shots(dt);this.props(dt);if(this.phase==='play'||this.phase==='sudden')this.capture(dt);if(this.realm&&this.live())this.realmStep(dt);
    for(let i=0;i<this.gem.length;i++)if(this.gem[i]>0)this.gem[i]=Math.max(0,this.gem[i]-dt);
    for(let t=1;t<3;t++)if(this.order[t]&&this.order[t].until<T)this.order[t]=null;
  }
  realmStep(dt){
    // Cold builds away from a home or a captured furnace; warmth clears it.
    for(const p of this.P)if(p.st==='alive'&&!p.boss){const warm=this.T.some(t=>t.own===p.team&&(t.home||t.type==='work')&&hyp(p.x-t.x,p.z-t.z)<10);
      p.chill=clamp((p.chill||0)+(warm?-2.5:1)*dt,0,12);}
    if(this.realm==='heat'){
      this.heat=this.T.filter(t=>t.type==='work'&&t.own===1).length>=2?this.heat+dt:0;
      this.heatBest=Math.max(this.heatBest,this.heat);if(this.heat>=12)this.end(1,'heat');
    }
    const b=this.guardian;if(!b||b.st!=='alive')return;
    this.guardianPulse-=dt;
    if(this.guardianPulse<=1.5&&!this.guardianWarning){this.guardianWarning=1;this.ev('frostwarn',b.id);}
    if(this.guardianPulse<=0){this.guardianWarning=0;this.guardianPulse=this.guardianPhase===2?7:11;this.boom(b,this.guardianPhase===2?9:7,this.guardianPhase===2?280:190,.75,'frostpulse');}
  }
  end(team,why){if(this.phase==='over')return;this.phase='over';this.win=team;this.why=why;this.ot=0;this.ev('end',team,why)}
  live(){return this.phase==='play'||this.phase==='sudden'}
  actor(p,dt){
    const dec=k=>{if(p[k]>0)p[k]=Math.max(0,p[k]-dt)};
    for(const k of['stun','slow','haste','over','amp','inv','aimT','callT','storm','rgT'])dec(k);
    if(p.st!=='alive'){p.rt-=dt;if(p.st==='fall')p.y=Math.max(-14,p.y-(p.fv=(p.fv||0)+30*dt)*dt);if(p.rt<=0&&this.phase!=='over'){p.st='alive';p.hp=p.max;p.sh=0;p.inv=1.6;p.stun=0;p.slow=0;p.hurtBy={};this.place(p);this.ev('spawn',p.id)}return}
    const rate=(1+.22*this.has(p.team,'orbit'))*(p.over>0?1:1);if(p.cd>0)p.cd-=dt*(p.over>0?1.7:1);if(p.ab>0)p.ab=Math.max(0,p.ab-dt*rate);
    if(p.shT>0){p.shT-=dt;if(p.shT<=0)p.sh=0}
    const live=this.live(),I=p.in;
    if(live){p.ult=Math.min(100,p.ult+dt*.62*(this.mut.ultra?4:1));if(!p.boss&&p.rgT<=0&&p.hp<p.max)p.hp=Math.min(p.max,p.hp+p.max*.09*dt)}
    if(p.guard>0){p.guard-=dt;if(p.guard<=0)this.slam(p)}
    const free=live&&p.stun<=0&&!p.jp;
    if(I.call){p.callK=I.call;p.callT=2.4;this.ev('call',p.id,I.call);this.command(p,I.call);I.call=0}
    if(free&&I.ul&&p.ult>=100&&!this.mut.noab)this.ultimate(p);if(live)I.ul=0;
    if(free&&I.ab&&p.ab<=0&&!this.mut.noab&&p.tub<=0&&p.guard<=0)this.ability(p);if(live)I.ab=0;
    if(free&&I.fire&&p.cd<=0&&p.guard<=0&&p.tub<=0)this.attack(p);
    this.move(p,dt);
    if(p.st!=='alive')return;
    if(p.storm>0){p.sd=(p.sd||0)-dt;if(p.sd<=0){p.sd=.16;const a=this.R()*TAU,q=Math.sqrt(this.R())*6.4;this.S.push({id:this.uid++,k:'rain',x:p.x+Math.sin(a)*q,z:p.z+Math.cos(a)*q,vx:0,vz:0,r:1.9,dmg:135,team:p.team,by:p.id,life:.5,h:a,hit:null})}}
    if(p.tub>0){p.tub-=dt;for(const e of this.P)if(e.team!==p.team&&e.st==='alive'&&hyp(e.x-p.x,e.z-p.z)<2&&!(p.th?.[e.id]>this.t)){(p.th??={})[e.id]=this.t+.8;const l=hyp(p.vx,p.vz)||1;this.hurt(e,240,p,p.vx/l*15,p.vz/l*15,'ram')}if(p.tub<=0)p.fly=1}
    if(p.trail>0){p.trail-=dt}
    // things on the floor
    if(!p.jp&&p.dt<=0&&live){for(const q of this.m.pads)if(hyp(q.x-p.x,q.z-p.z)<1.35&&p.y<.4){const d=hyp(q.tx-p.x,q.tz-p.z);p.jp=1;p.jt=0;p.jT=.55+d*.022;p.jH=2.6+d*.13;p.jx=p.x;p.jz=p.z;p.tx=q.tx;p.tz=q.tz;p.kx=p.kz=0;p.tub=0;this.ev('pad',p.id);break}
      for(const q of this.m.plates)if(hyp(q.x-p.x,q.z-p.z)<1.4&&this.st.br[q.br]<8.5){if(this.st.br[q.br]<=0)this.ev('bron',q.br);this.st.br[q.br]=9.5}
      for(let i=0;i<this.gem.length;i++)if(this.gem[i]<=0){const g=this.m.gems[i];if(hyp(g.x-p.x,g.z-p.z)<1.75){this.gem[i]=22;p.gems++;p.ult=Math.min(100,p.ult+30);p.hp=Math.min(p.max,p.hp+350);this.ev('gem',p.id,i)}}
      if(this.chest&&!p.bot&&hyp(this.m.chest.x-p.x,this.m.chest.z-p.z)<1.6){this.chest=0;this.ev('chest',p.id)}}
  }
  /* ---------- movement (also used for prediction by online guests) ---------- */
  move(p,dt){
    if(p.jp){p.jt+=dt;const k=Math.min(1,p.jt/p.jT);p.x=lerp(p.jx,p.tx,k);p.z=lerp(p.jz,p.tz,k);p.y=4*p.jH*k*(1-k);p.h=Math.atan2(p.tx-p.jx,p.tz-p.jz);if(k>=1){p.jp=0;p.y=0;p.land=1;if(p.slamT){const d=p.slamT;p.slamT=0;this.boom(p,5.6,d,1,'slam')}else this.ev?.('land',p.id)}return}
    const I=p.in,sp=this.speed(p),on=p.stun>0||this.phase==='ready'||this.phase==='over'?0:1;let mx=I.mx,mz=I.mz;const ml=hyp(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    if(p.tub>0&&ml<.3){mx=Math.sin(p.h);mz=Math.cos(p.h)}
    const a=1-Math.exp(-(p.tub>0?4.5:15)*dt);p.vx+=(mx*sp*on-p.vx)*a;p.vz+=(mz*sp*on-p.vz)*a;
    let nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;const kn=hyp(p.kx,p.kz);
    if(p.dt>0){p.dt-=dt;nx+=p.dx*dt;nz+=p.dz*dt}
    if(kn>.05){nx+=p.kx*dt;nz+=p.kz*dt;const f=Math.exp(-4.6*dt);p.kx*=f;p.kz*=f}
    const flying=p.dt>0||kn>2.6||p.tub>0;
    // bodies and scenery
    const R=.55*this.big;for(const o of this.m.block){const dx=nx-o.x,dz=nz-o.z,rr=o.r+R*.9,d2=dx*dx+dz*dz;if(d2<rr*rr&&d2>1e-6){const d=Math.sqrt(d2),k=(rr-d)/d;nx+=dx*k;nz+=dz*k}}
    for(const w of this.W){if(w.team===p.team||w.hp<=0)continue;if(w.k==='wall'){const dx=nx-w.x,dz=nz-w.z,c=Math.cos(w.h),s=Math.sin(w.h),u=dx*c-dz*s,v=dx*s+dz*c,cu=clamp(u,-2.3,2.3),du=u-cu,d=hyp(du,v),rr=.45+R;if(d<rr){const k=(rr-d)/(d||1),pu=du*k,pv=(d?v:1)*k;nx+=pu*c+pv*s;nz+=-pu*s+pv*c}}else if(w.k==='turret'){const dx=nx-w.x,dz=nz-w.z,d=hyp(dx,dz)||1;if(d<1.4){nx=w.x+dx/d*1.4;nz=w.z+dz/d*1.4}}}
    for(const q of this.P)if(q!==p&&q.st==='alive'&&!q.jp){const dx=nx-q.x,dz=nz-q.z,d=hyp(dx,dz);if(d<.95&&d>.001){const k=(.95-d)*.35/d;nx+=dx*k;nz+=dz*k}}
    let g=ground(this.m,this.st,p.x,p.z,.3);if(g.k===2&&g.d<0&&!flying){nx+=this.st.pl[g.i].dx;nz+=this.st.pl[g.i].dz}
    p.x=nx;p.z=nz;g=ground(this.m,this.st,nx,nz,.3);p.on=g.d<.1?g.k:-1;
    if(!flying){if(g.d>.95){this.fall(p);return}if(g.d>-.3){p.x=g.x;p.z=g.z}p.fly=0}else p.fly=1;
    p.y=p.tub>0&&g.d>0?.25:0;
    // facing
    if(p.aimT>0)p.h+=angDiff(p.h,p.aimH)*(1-Math.exp(-26*dt));else if(hyp(p.vx,p.vz)>.8)p.h+=angDiff(p.h,Math.atan2(p.vx,p.vz))*(1-Math.exp(-13*dt));
  }
  fall(p){if(p.st!=='alive')return;if(p.boss){this.place(p);p.inv=1;return}p.st='fall';p.fv=2;p.guard=0;p.tub=0;p.d++;const by=this.t-p.lastT<5&&p.lastBy>=0?this.P[p.lastBy]:null;p.rt=this.respawn(p)+.4;if(by&&by.team!==p.team){by.k++;by.ult=Math.min(100,by.ult+16)}this.ev('ko',p.id,by?by.id:-1,1)}
  respawn(p){return Math.max(2.2,4.4-(this.has(p.team,'slip')?1:0))}
  /* ---------- fighting ---------- */
  target(p,range,wall=true){let b=null,bd=range;for(const e of this.P){if(e.team===p.team||e.st!=='alive'||e.inv>0||e.y>3)continue;const d=hyp(e.x-p.x,e.z-p.z);if(d<bd){bd=d;b=e}}
    if(!b&&wall)for(const w of this.W)if(w.team!==p.team&&w.hp>0&&w.k!=='well'){const d=hyp(w.x-p.x,w.z-p.z);if(d<bd*.8){bd=d;b=w}}
    if(!b&&!this.domain){const h=this.T[this.home[3-p.team]],d=hyp(h.x-p.x,h.z-p.z);if(d<Math.max(range,4.6)&&this.t>45)b=h}return b}
  aim(p){const I=p.in;if(I.ax||I.az)return Math.atan2(I.ax,I.az);const k=KIT[p.hero],e=this.target(p,k.range+1.6);if(e){const d=hyp(e.x-p.x,e.z-p.z),sp={lava:32,zip:31,flint:32,echo:20,moss:21,ember:23,patch:18,nova:17,duck:15,rift:25,frost:p.boss?22:26}[p.hero]||(F.units[p.hero]?25:0),l=sp?Math.min(.7,d/sp)*.75:0;return Math.atan2(e.x+(e.vx||0)*l-p.x,e.z+(e.vz||0)*l-p.z)}return p.h}
  shoot(p,k,h,sp,r,dmg,life,o){this.S.push({id:this.uid++,k,x:p.x+Math.sin(h)*(o?.off??.8),z:p.z+Math.cos(h)*(o?.off??.8),vx:Math.sin(h)*sp,vz:Math.cos(h)*sp,r,dmg,team:p.team,by:p.id,life,h,hit:null,...o})}
  attack(p){const h=this.aim(p),K=KIT[p.hero];p.cd=K.cd;p.aimT=.32;p.aimH=h;p.alt^=1;p.shots++;p.inv=0;this.ev('atk',p.id,p.alt);
    if(p.hero==='lava'){
      for(const angle of [-.052,0,.052])this.shoot(p,'bolt',h+angle,32,.53,210,.38,{pen:p.mod===1||p.shots%3===0,kb:1.1});
      return
    }
    if(F.units[p.hero])return F.fire(this,p,h,F.units[p.hero]);
    if(p.hero==='rook'){const reach=(p.mod===1?4.4:3.6)*this.big,arc=p.mod===1?1.25:1.05;let n=0;for(const e of this.P)if(e.team!==p.team&&e.st==='alive'&&e.y<2){const dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz);if(d<reach&&(d<1.1||Math.abs(angDiff(h,Math.atan2(dx,dz)))<arc)){n+=this.hurt(e,238,p,Math.sin(h)*8.5,Math.cos(h)*8.5,'punch')>0}}
      for(const w of this.W)if(w.team!==p.team&&w.hp>0&&hyp(w.x-p.x,w.z-p.z)<reach+.8)this.dent(w,238,p);this.chip(p,p.x+Math.sin(h)*2.2,p.z+Math.cos(h)*2.2,238);p.vx+=Math.sin(h)*5;p.vz+=Math.cos(h)*5}
    else if(p.hero==='zip'){const c=Math.cos(h)*.3,s=-Math.sin(h)*.3;for(const q of[-1,1])this.S.push({id:this.uid++,k:'bolt',x:p.x+Math.sin(h)*.8+c*q,z:p.z+Math.cos(h)*.8+s*q,vx:Math.sin(h)*31,vz:Math.cos(h)*31,r:.32,dmg:59,team:p.team,by:p.id,life:.35,h,hit:null})}
    else if(p.hero==='patch')this.shoot(p,'wrench',h,18,.62,186,1.5,{back:.52,t0:0,pen:1});
    else if(p.hero==='nova')this.shoot(p,'orb',h,17.5,p.mod===1?.85:.58,186,.74);
    else if(p.hero==='duck'){const n=p.mod===1?4:3;for(let i=0;i<n;i++)this.shoot(p,'bub',h+(i-(n-1)/2)*.13,14.5-Math.abs(i-(n-1)/2)*.8,.5,n===4?78:92,.7,{slow:.7})}
    else if(p.hero==='ali'){
      const downbeat=p.shots%4===0;
      this.shoot(p,'wave',h,22,downbeat?1.25:.8,downbeat?480:240,.4,{pen:1,grow:p.mod===1?6.4:4.2,kb:downbeat?6:2,off:.4});
    }
    else if(p.hero==='ember'){for(const a of [-.18,0,.18])this.shoot(p,'bolt',h+a,23,.34,p.mod===1?80:71,.35)}
    else if(p.hero==='moss')this.shoot(p,'bolt',h,21,.47,132,.53,{pen:1});
    else if(p.hero==='echo')this.shoot(p,'wave',h,20,.52,144,.5,{pen:1,grow:1.6,kb:7});
    else if(p.hero==='flint')this.shoot(p,'bolt',h,32,.43,246,.38);
    else if(p.hero==='rift')this.shoot(p,'bolt',h,25,.48,155,.46,{pen:1});
    else if(p.hero==='frost'){
      if(p.boss){
        p.cd=.72;
        for(const a of[-.10,.10])this.shoot(p,'bub',h+a,22,.46,105,.47,{slow:p.mod===1?1.3:.85});
        return;
      }
      const slow=p.mod===1?1.55:1;
      for(const a of[-.055,.055])this.shoot(p,'bub',h+a,26,.46,130,.40,{slow});
      if(p.shots%3===0)this.shoot(p,'bub',h,30,.67,135,.40,{slow,pen:1,kb:3});
    }}
  ability(p){const h=this.in_aim(p);p.inv=0;p.ab=KIT[p.hero].abCd;const s=Math.sin(h),c=Math.cos(h);
    if(p.hero==='lava'){
      p.sh=Math.max(p.sh,p.mod===2?1600:1100);p.shT=5;
      this.boom(p,6,330,.15,'bass');this.ev('shield',p.id,-1);return
    }
    if(F.units[p.hero])return F.skill(this,p,h,F.units[p.hero]);
    if(p.hero==='rook'){p.guard=2;p.blk=0;this.ev('guard',p.id)}
    else if(p.hero==='zip'){const q=p.in.dh,mv=q!=null?q:hyp(p.in.mx,p.in.mz)>.3?Math.atan2(p.in.mx,p.in.mz):h;p.in.dh=null;p.dt=.24;p.dx=Math.sin(mv)*35;p.dz=Math.cos(mv)*35;p.h=mv;p.kx=p.kz=0;if(p.mod===2){p.ab*=.72;p.hp=Math.min(p.max,p.hp+90)}if(p.over>0)p.ab=1;for(const e of this.P)if(e.team!==p.team&&e.st==='alive'){const dx=e.x-p.x,dz=e.z-p.z,u=dx*Math.sin(mv)+dz*Math.cos(mv),v=Math.abs(dx*Math.cos(mv)-dz*Math.sin(mv));if(u>-.5&&u<9&&v<1.5)this.hurt(e,130,p,0,0,'dash')}
      if(p.mod===1)for(let i=0;i<5;i++)this.S.push({id:this.uid++,k:'spark',x:p.x+Math.sin(mv)*(i*1.7+.5),z:p.z+Math.cos(mv)*(i*1.7+.5),vx:0,vz:0,r:1.1,dmg:70,team:p.team,by:p.id,life:1.6,h:mv,hit:null,pen:1});this.ev('dash',p.id,Math.round(mv*100)/100)}
    else if(p.hero==='patch'){const mine=this.W.filter(w=>w.k==='wall'&&w.by===p.id&&w.hp>0);if(mine.length>=2)mine[0].hp=0;const hp=p.mod===1?1500:900;this.W.push({id:this.uid++,k:'wall',x:p.x+s*2.5,z:p.z+c*2.5,h,hp,max:hp,team:p.team,by:p.id,life:14});this.ev('wall',p.id)}
    else if(p.hero==='nova'){const am=p.mod===2?520:400,T=p.mod===2?6:4.2;let b=null,bd=11;for(const e of this.P)if(e!==p&&e.team===p.team&&e.st==='alive'){const d=hyp(e.x-p.x,e.z-p.z)+e.hp/e.max*4;if(d<bd){bd=d;b=e}}for(const e of[p,b])if(e){e.sh=Math.max(e.sh,am);e.shT=T}p.heal+=am*.3;this.ev('shield',p.id,b?b.id:-1)}
    else if(p.hero==='duck'){p.tub=p.mod===2?2.5:1.8;p.h=h;p.vx=s*12;p.vz=c*12;p.th={};this.ev('tub',p.id)}
    else if(p.hero==='ember'){p.amp=p.mod===2?5:3;this.ev('bass',p.id)}
    else if(p.hero==='moss'){for(const a of this.P)if(a.team===p.team&&a.st==='alive'&&hyp(a.x-p.x,a.z-p.z)<7)this.mend(a,p.mod===1?310:225,p)}
    else if(p.hero==='echo'){for(const a of this.P)if(a.team!==p.team&&a.st==='alive'&&hyp(a.x-p.x,a.z-p.z)<7)a.slow=Math.max(a.slow,p.mod===1?3:2);this.ev('bass',p.id)}
    else if(p.hero==='flint'){for(const a of this.P)if(a.team!==p.team&&a.st==='alive'&&a.sh>0&&hyp(a.x-p.x,a.z-p.z)<(p.mod===1?11:8)){a.sh=a.shT=0;this.ev('pop',a.id)}this.ev('bass',p.id)}
    else if(p.hero==='rift'){for(const e of this.P)if(e.team===p.team&&e.st==='alive'&&hyp(e.x-p.x,e.z-p.z)<(p.mod===1?11:7.5)){e.sh=Math.max(e.sh,245);e.shT=3.6;e.haste=Math.max(e.haste,2.5)}this.ev('shield',p.id,-1)}
    else if(p.hero==='frost'){
      const shield=p.boss?(p.mod===2?580:440):(p.mod===2?850:650);
      if(p.boss)p.ab=9;
      p.sh=Math.max(p.sh,shield);p.shT=p.boss?4.5:5;
      for(const e of this.P)if(e.team!==p.team&&e.st==='alive'&&hyp(e.x-p.x,e.z-p.z)<(p.boss?5:6))
        e.slow=Math.max(e.slow,p.boss?2.2:2.5);
      this.ev('shield',p.id,-1)
    }
    else if(p.hero==='ali'){for(const e of this.P){if(e.st!=='alive')continue;const dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz)||1;if(e.team!==p.team&&d<5.4){this.hurt(e,320,p,dx/d*15,dz/d*15,'bass');e.slow=1.3}else if(e.team===p.team&&d<9){e.haste=Math.max(e.haste,2.6);if(p.mod===2)this.mend(e,190,p)}}this.ev('bass',p.id)}}
  in_aim(p){const I=p.in;if(I.ax||I.az)return Math.atan2(I.ax,I.az);const e=this.target(p,13,false);if(e&&p.hero!=='zip')return Math.atan2(e.x-p.x,e.z-p.z);return hyp(I.mx,I.mz)>.3?Math.atan2(I.mx,I.mz):p.h}
  slam(p){p.guard=0;if(p.mod===2)this.mend(p,Math.min(420,p.blk*.45),p);this.boom(p,4.3,190,.25,'gslam')}
  boom(p,r,dmg,stun,k){for(const e of this.P)if(e.team!==p.team&&e.st==='alive'){const dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz)||1;if(d<r+.5&&e.y<2){if(this.hurt(e,dmg*(d<r*.5?1:.75),p,dx/d*9,dz/d*9,k)>0)e.stun=Math.max(e.stun,stun)}}for(const w of this.W)if(w.team!==p.team&&hyp(w.x-p.x,w.z-p.z)<r+1)this.dent(w,dmg,p);this.ev(k,p.id)}
  ultimate(p){const h=this.in_aim(p),e=this.target(p,13,false);p.ult=0;p.inv=0;p.uu=(p.uu||0)+1;this.ev('ult',p.id);
    if(p.hero==='lava'){this.boom(p,10,1400,2,'bass');this.mend(p,900,p);return}
    if(F.units[p.hero])return F.finishMove(this,p,h,F.units[p.hero]);
    if(p.hero==='rook'){const d=e?Math.min(10,hyp(e.x-p.x,e.z-p.z)):6;let tx=p.x+Math.sin(h)*d,tz=p.z+Math.cos(h)*d;const g=ground(this.m,this.st,tx,tz,.8);tx=g.x;tz=g.z;p.jp=1;p.jt=0;p.jT=.62;p.jH=4.6;p.jx=p.x;p.jz=p.z;p.tx=tx;p.tz=tz;p.slamT=520;p.guard=0}
    else if(p.hero==='zip'){p.over=6;p.ab=0}
    else if(p.hero==='patch'){this.W=this.W.filter(w=>!(w.k==='turret'&&w.by===p.id));this.W.push({id:this.uid++,k:'turret',x:p.x+Math.sin(h)*1.8,z:p.z+Math.cos(h)*1.8,h,hp:1300,max:1300,team:p.team,by:p.id,life:18,cd:.4});const w=this.W.at(-1),g=ground(this.m,this.st,w.x,w.z,.8);w.x=g.x;w.z=g.z}
    else if(p.hero==='nova'){const d=e?Math.min(11,hyp(e.x-p.x,e.z-p.z)):7;this.W.push({id:this.uid++,k:'well',x:p.x+Math.sin(h)*d,z:p.z+Math.cos(h)*d,h:0,hp:1,max:1,team:p.team,by:p.id,life:3.4})}
    else if(p.hero==='duck'){p.storm=4.6;p.sd=0}
    else if(p.hero==='ember'){for(let i=0;i<16;i++)this.shoot(p,'bolt',h+i*TAU/16,21,.55,265,.59,{pen:1})}
    else if(p.hero==='moss'){for(const a of this.P)if(a.team===p.team&&a.st==='alive'){this.mend(a,p.mod===2?470:360,p);a.slow=0}}
    else if(p.hero==='echo')this.boom(p,p.mod===2?9:7,260,1.45,'bass');
    else if(p.hero==='flint'){for(const a of this.P)if(a.team===p.team&&a.st==='alive'){a.sh=Math.max(a.sh,p.mod===2?490:375);a.shT=Math.max(a.shT,5)}this.ev('shield',p.id,-1)}
    else if(p.hero==='rift'){this.boom(p,6.6,240,.4,'bass');for(const a of this.P)if(a!==p&&a.team===p.team&&a.st==='alive'&&hyp(a.x-p.x,a.z-p.z)<10){a.ult=Math.min(100,a.ult+(p.mod===2?28:17));a.haste=3}}
    else if(p.hero==='frost')this.boom(p,p.boss?7.2:8,p.boss?330:480,p.boss?1.2:1.5,'frostpulse');
    else if(p.hero==='ali')for(const a of this.P)if(a.team===p.team&&a.st==='alive'){this.mend(a,700,p);a.haste=6;a.amp=6;a.ab=0}}
  mend(e,n,by){const a=Math.min(n,e.max-e.hp);if(a<=1)return;e.hp+=a;if(by){by.heal+=a;by.ult=Math.min(100,by.ult+a*.022*(this.mut.ultra?4:1))}this.ev('heal',e.id,Math.round(a))}
  hurt(e,dmg,by,kx=0,kz=0,k=''){if(e.st!=='alive'||e.inv>0||!this.live())return 0;if(by?.amp>0)dmg*=1.22;let kb=this.mut.bouncy?2.1:1;if(e.hero==='rook')kb*=.7;if(e.boss)kb*=.3;if(this.mut.giant)kb*=.8;
    if(e.guard>0){e.blk+=dmg*.75;dmg*=.25;kb*=.15}if(e.sh>0){const a=Math.min(e.sh,dmg);e.sh-=a;dmg-=a;if(e.sh<=0){e.shT=0;this.ev('pop',e.id)}}
    if(e.boss)dmg*=this.guardianPhase===2?.92:1;
    e.hp-=dmg;e.rgT=3.6;if(kx||kz){if(!e.jp){e.kx+=kx*kb;e.kz+=kz*kb;const l=hyp(e.kx,e.kz);if(l>26){e.kx*=26/l;e.kz*=26/l}}}
    if(by){e.lastBy=by.id;e.lastT=this.t;e.hurtBy[by.id]=this.t;by.dmg+=dmg;by.hits++;by.ult=Math.min(100,by.ult+dmg*.022*(this.mut.ultra?4:1))}
    this.ev('hit',e.id,Math.round(dmg),by?by.id:-1,k);if(e.hp<=0)this.ko(e,by);return dmg||1}
  ko(e,by){if(e.boss&&this.guardianPhase===1){this.guardianPhase=2;e.max=3700;e.hp=e.max;e.sh=0;e.stun=0;e.slow=0;e.inv=1.8;e.ult=60;this.guardianPulse=5;this.guardianWarning=0;this.ev('frostphase',e.id);return}
    if(e.boss){this.guardianDefeated=true;this.end(1,'guardian')}
    e.hp=0;e.st='dead';e.d++;e.guard=0;e.tub=0;e.over=0;e.storm=0;e.jp=0;e.rt=this.respawn(e);if(by&&by.team!==e.team){by.k++;by.streak=(by.streak||0)+1;by.ult=Math.min(100,by.ult+12)}e.streak=0;for(const id in e.hurtBy)if((!by||+id!==by.id)&&this.t-e.hurtBy[id]<7)this.P[id].as++;this.ev('ko',e.id,by?by.id:-1,0)}
  dent(w,dmg,by){if(w.hp<=0||w.k==='well')return;w.hp-=dmg;this.ev('dent',w.id,Math.round(w.x*10)/10,Math.round(w.z*10)/10);if(w.hp<=0)this.ev('break',w.k,Math.round(w.x*10)/10,Math.round(w.z*10)/10)}
  stand(t){t.ls=this.t+5;t.hp=Math.max(t.hp,480);this.ev('stand',t.i);for(const e of this.P)if(e.team!==t.home&&e.st==='alive'){const dx=e.x-t.x,dz=e.z-t.z,d=hyp(dx,dz)||1;if(d<9.5){e.stun=Math.max(e.stun,.45);if(!e.jp){e.kx+=dx/d*21;e.kz+=dz/d*21}}}}
  // attacks also chip the rival home tower
  chip(p,x,z,dmg){if(this.domain)return false;const h=this.T[this.home[3-p.team]];if((this.guardian||this.realm==='heat')&&p.team===1)return false;if(this.t<45||this.phase!=='play'&&this.phase!=='sudden')return false;if(hyp(h.x-x,h.z-z)<3.1){if(h.ls>this.t)return true;h.hp-=dmg*.07;if(h.hp<500&&!h.ls)this.stand(h);h.hot=this.t;h.by=p.id;this.alarm(h);if(h.hp<=0)this.lost(h,p.team);return true}return false}
  shots(dt){const L=this.S;for(const s of L){s.life-=dt;const by=this.P[s.by];
      if(s.k==='rain'){if(s.life<=0){for(const e of this.P)if(e.team!==s.team&&e.st==='alive'&&e.y<2&&hyp(e.x-s.x,e.z-s.z)<s.r+.4)this.hurt(e,s.dmg,by,0,0,'rain');this.ev('splat',Math.round(s.x*10)/10,Math.round(s.z*10)/10)}continue}
      if(s.back!==undefined){s.t0+=dt;if(s.t0>s.back){if(!s.ret){s.ret=1;s.hit=null}const dx=by.x-s.x,dz=by.z-s.z,d=hyp(dx,dz)||1;if(d<1.1||by.st!=='alive'){s.life=0;continue}s.vx=dx/d*21;s.vz=dz/d*21}}
      if(s.grow)s.r+=s.grow*dt;const n=s.k==='bolt'?2:1;
      for(let q=0;q<n&&s.life>0;q++){s.x+=s.vx*dt/n;s.z+=s.vz*dt/n;
        if(!s.ret&&s.k!=='wave'&&s.k!=='spark')for(const o of this.m.block)if(o.shot&&hyp(o.x-s.x,o.z-s.z)<o.r+s.r*.5){if(o.tower)this.chip(by,o.x,o.z,s.dmg);this.fizz(s);break}
        if(s.life<=0)break;
        if(!s.ret)for(const w of this.W)if(w.team!==s.team&&w.hp>0&&w.k!=='well'){let d;if(w.k==='wall'){const dx=s.x-w.x,dz=s.z-w.z,c=Math.cos(w.h),sn=Math.sin(w.h),u=dx*c-dz*sn,v=dx*sn+dz*c;d=hyp(u-clamp(u,-2.3,2.3),v)-.35}else d=hyp(w.x-s.x,w.z-s.z)-.8;if(d<s.r){if(s.hit?.includes('w'+w.id))continue;this.dent(w,s.dmg,by);if(s.k==='wave'||s.k==='spark')(s.hit??=[]).push('w'+w.id);else{this.fizz(s);break}}}
        if(s.life<=0)break;
        for(const e of this.P){if(e.st!=='alive'||e.y>2.2||s.hit?.includes(e.id))continue;const d=hyp(e.x-s.x,e.z-s.z);if(d>s.r+.62*this.big)continue;
          if(e.team===s.team){if(e.id===s.by)continue;if(s.k==='orb'&&e.hp<e.max-20){this.mend(e,150,by);this.fizz(s);break}if(s.k==='wrench'&&by.mod===2&&e.hp<e.max-20){(s.hit??=[]).push(e.id);this.mend(e,110,by)}continue}
          if(e.inv>0)continue;const l=hyp(s.vx,s.vz)||1;this.hurt(e,s.dmg,by,s.vx/l*(s.kb||1.6),s.vz/l*(s.kb||1.6),s.k);if(s.slow)e.slow=Math.max(e.slow,s.slow);
          if(s.pen)(s.hit??=[]).push(e.id);else{this.fizz(s);break}}}}
    this.S=L.filter(s=>s.life>0)}
  fizz(s){s.life=0;this.ev('fizz',s.k,Math.round(s.x*10)/10,Math.round(s.z*10)/10,s.team,s.by)}
  props(dt){for(const w of this.W){w.life-=dt;if(w.life<=0){w.hp=0;continue}
      if(w.k==='turret'){w.cd-=dt;let b=null,bd=11.5;for(const e of this.P)if(e.team!==w.team&&e.st==='alive'&&e.inv<=0){const d=hyp(e.x-w.x,e.z-w.z);if(d<bd){bd=d;b=e}}if(b){const h=Math.atan2(b.x+b.vx*.12-w.x,b.z+b.vz*.12-w.z);w.h+=angDiff(w.h,h)*(1-Math.exp(-12*dt));if(w.cd<=0){w.cd=.36;this.S.push({id:this.uid++,k:'tur',x:w.x+Math.sin(w.h)*1.1,z:w.z+Math.cos(w.h)*1.1,vx:Math.sin(w.h)*27,vz:Math.cos(w.h)*27,r:.34,dmg:74,team:w.team,by:w.by,life:.45,h:w.h,hit:null});this.ev('tfire',w.id)}}}
      if(w.k==='well')for(const e of this.P)if(e.team!==w.team&&e.st==='alive'){const dx=w.x-e.x,dz=w.z-e.z,d=hyp(dx,dz)||1;if(d<6.8){e.kx+=dx/d*30*dt*(d>1.2?1:0);e.kz+=dz/d*30*dt*(d>1.2?1:0);w.tk=(w.tk||0)+dt;e.wd=(e.wd||0)+dt;if(e.wd>.4){e.wd=0;this.hurt(e,46,this.P[w.by],0,0,'well')}}}}
    this.W=this.W.filter(w=>w.hp>0)}
  /* ---------- towers ---------- */
  alarm(t){if(this.t-t.al>5){t.al=this.t;this.ev('alarm',t.i)}}
  lost(t,team){if(this.phase==='over')return;t.hp=0;t.own=team;t.v=team===1?100:-100;this.ev('cap',t.i,team,1);this.end(team,'home')}
  capture(dt){const fin=this.left<=60||this.phase==='sudden';for(const t of this.T){const r=ringOf(t);t.n[1]=t.n[2]=0;for(const p of this.P)if(p.st==='alive'&&!p.jp&&p.y<1&&hyp(p.x-t.x,p.z-t.z)<r+.3)t.n[p.team]++;const [,a,b]=t.n;t.con=a>0&&b>0?1:0;
      if(t.home){if((this.guardian||this.realm==='heat')&&t.home===2){t.shd=1;continue}const foe=t.n[3-t.home],own=t.n[t.home];if(this.t<45){t.shd=1;continue}if(t.shd){t.shd=0;this.ev('open',t.i)}
        if(foe&&!own){t.hot=this.t;if(t.ls>this.t){this.alarm(t);continue}t.hp-=[0,56,86,108,124][foe]*dt*(fin?1.25:1);this.alarm(t);if(t.hp<500&&!t.ls)this.stand(t);if(t.hp<=0){for(const p of this.P)if(p.team!==t.home&&hyp(p.x-t.x,p.z-t.z)<r+.3)p.cap+=2;this.lost(t,3-t.home)}}else if(!foe&&this.t-t.hot>4)t.hp=Math.min(1000,t.hp+26*dt);else if(foe)this.alarm(t);continue}
      if(a&&b){t.idle=0;if(t.own)this.alarmMid(t,3-t.own);continue}
      if(a||b){const team=a?1:2,s=team===1?1:-1,n=Math.min(3,a||b);const slack=t.v*s<100||t.own!==team;t.idle=0;if(!slack)continue;t.v+=s*[0,22,32,40][n]*(fin?1.35:1)*dt;if(t.own&&t.own!==team){this.alarmMid(t,team);if(t.v*s>=0){this.ev('neu',t.i,team);t.own=0;for(const p of this.P)if(p.team===team&&p.st==='alive'&&hyp(p.x-t.x,p.z-t.z)<r+.3)p.def++}}
        if(t.v*s>=100){t.v=100*s;if(t.own!==team){t.own=team;for(const p of this.P)if(p.team===team&&p.st==='alive'&&hyp(p.x-t.x,p.z-t.z)<r+.3){p.cap++;p.ult=Math.min(100,p.ult+14)}this.ev('cap',t.i,team,0)}}}
      else{const g=t.own===1?100:t.own===2?-100:0;t.v+=clamp(g-t.v,-15*dt,15*dt)}
      // tower powers
      if(t.own&&t.type==='bastion'){t.cd-=dt;if(t.cd<=0){let e=null,bd=10.5;for(const p of this.P)if(p.team!==t.own&&p.st==='alive'&&p.inv<=0){const d=hyp(p.x-t.x,p.z-t.z);if(d<bd){bd=d;e=p}}if(e){t.cd=.95;const by=this.P.find(p=>p.team===t.own),h=Math.atan2(e.x-t.x,e.z-t.z);t.ah=h;this.S.push({id:this.uid++,k:'twr',x:t.x+Math.sin(h)*2.9,z:t.z+Math.cos(h)*2.9,vx:Math.sin(h)*22,vz:Math.cos(h)*22,r:.45,dmg:78,team:t.own,by:by.id,life:.5,h,hit:null,tw:1});this.ev('twr',t.i)}else t.cd=.2}}
      if(t.own&&t.type==='work'){t.cd-=dt;if(t.cd<=0){t.cd=.5;for(const p of this.P)if(p.team===t.own&&p.st==='alive'&&p.hp<p.max&&hyp(p.x-t.x,p.z-t.z)<9){p.hp=Math.min(p.max,p.hp+55);if(this.R()<.3)this.ev('heal',p.id,55)}}}}}
  alarmMid(t,by){if(this.t-t.al>6){t.al=this.t;this.ev('contest',t.i,by)}}
  /* ---------- squad calls: bots on your team really do listen ---------- */
  command(p,k){let near=0,bd=1e9;for(const t of this.T){const d=hyp(t.x-p.x,t.z-p.z);if(d<bd){bd=d;near=t.i}}const o={k,by:p.id,until:this.t+(k===2?8:11),tw:near};
    if(k===3){let s=-1e9;for(const t of this.T){if(t.own===p.team||(t.home&&this.t<40))continue;const d=hyp(t.x-p.x,t.z-p.z),f=Math.cos(angDiff(p.h,Math.atan2(t.x-p.x,t.z-p.z))),v=f*14-d*.6;if(v>s){s=v;o.tw=t.i}}}
    if(k===4)o.tw=this.home[p.team];if(!p.bot)this.order[p.team]=o}
}
