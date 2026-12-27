// Foundry season 01. Change the active season with the next release.
// Ownership and earned cosmetics are permanent, even when the track closes.
export const reserved=id=>['ali','frost','lava'].includes(id);
export const activeSeason=1;
export const openSeason=activeSeason===1;
const roles=['Brawler','Runner','Medic','Gunner','Controller'];
const tech=[
 ['Rush','Dash in your aim direction and damage enemies on the path.'],
 ['Phase','Slip through incoming attacks for 1.3 seconds and accelerate.'],
 ['Pulse','Restore 330 HP to nearby allies and yourself.'],
 ['Rail','Fire a heavy piercing lance.'],
 ['Pull','Drag nearby enemies inward and slow them.'],
 ['Aegis','Gain 650 shield for 5 seconds.'],
 ['Arc','Send eight bolts in a ring.'],
 ['Relay','Shield and accelerate nearby allies.'],
 ['Surge','Boost damage and firing speed for 3 seconds.'],
 ['Snare','Stop nearby enemies for one second.']
];
const finals=[
 ['Meltdown','Rapid fire, haste and a 500 shield for 6 seconds.'],
 ['Starfall','Fire 18 piercing shots in every direction.'],
 ['Lifeline','Heal all living allies for 600 and give them 350 shield.'],
 ['Broadside','Fire seven heavy piercing shells in a fan.'],
 ['Blackout','Stun and damage nearby rivals.'],
 ['Quake','Smash nearby enemies and repair 450 HP.'],
 ['Afterburn','Gain brief immunity and leave a ring of slowing shots.'],
 ['Overclock','Restore team abilities and boost team damage for 5 seconds.'],
 ['Supernova','Fire three piercing shockwaves that widen as they travel.'],
 ['Polar Sun','Slow all rivals for 3 seconds and shield your team.']
];
const patterns=[
 ['Crimson Claw','A close slash that hits harder as your armour breaks.'],
 ['Split Spark','Two fast bolts with a tight spread.'],
 ['Bloom','A healing orb that also damages opponents.'],
 ['Pinpoint','One long-range piercing slug.'],
 ['Rip Tide','A widening wave that slows its targets.'],
 ['Hammer','A short, wide impact that knocks enemies back.'],
 ['Crossfire','Alternating left and right bursts of three.'],
 ['Spore','A slowing healing orb.'],
 ['Salvo','Five shells spread in a broad cone.'],
 ['Draw','A piercing bolt that pulls targets closer.'],
 ['Fault','A punch wave. Every third strike doubles in size.'],
 ['Needle','Rapid, narrow single shots. Every fourth pierces.'],
 ['Lantern','A large, slow healing orb.'],
 ['Siege','A heavy shell with extra knockback.'],
 ['Prism','Three piercing beams in a fan.'],
 ['Blades','Two short-range slashes with strong knockback.'],
 ['Comet','Every third shot fires a wide freezing comet.'],
 ['Chime','A piercing pulse. Every fourth restores 85 HP to you.'],
 ['Twin Rail','Parallel piercing rounds.'],
 ['Eclipse','A slow expanding blast with a strong inward pull.']
];
// Name, armour, light, HP, pace, interval, reach, damage, skill, ultimate,
// exclusive paint, exclusive glow, ranked objective and target.
const catalog=[
 ['Havoc','222332','ff354d',2400,7.8,.35,4,265,0,0,'Redline','ff1535','ko',55],
 ['Volt','ffc728','60ffff',1220,9,.27,10,102,1,1,'Stormwire','37eaff','cap',35],
 ['Lotus','ff83b8','fff2b2',1380,7.4,.42,11,260,2,2,'Rose Quartz','ff81ce','heal',12000],
 ['Scope','334bad','ff9c36',1180,7,.78,16,560,3,3,'Firewatch','ffad42','dmg',88000],
 ['Tide','047790','73fff0',1640,7,.63,10,335,4,4,'Abyss','3efbd7','cap',30],
 ['Atlas','e68a31','ffe089',2650,6.1,.57,5,490,5,5,'Iron Summit','ffdf84','ko',48],
 ['Jet','31bada','fffdec',1160,9.4,.34,9,98,6,6,'Slipstream','b9fffc','cap',40],
 ['Clover','41aa59','dfff6c',1500,7.6,.48,10,305,7,7,'Wildheart','baff39','heal',6500],
 ['Fuse','ec4c19','fff55a',1410,6.9,.71,9,136,8,8,'Sunburst','ffdd26','ko',60],
 ['Orbit','7c57d0','ffc2ff',1550,7.3,.49,11,285,9,9,'Dark Matter','cd9cff','dmg',67000],
 ['Rumble','986749','ffda4b',2320,6.9,.49,5,418,6,4,'Bedrock','ffa240','cap',32],
 ['Wisp','99e9ec','758bff',1080,9.6,.16,10,135,8,6,'Blue Ghost','98aaff','ko',65],
 ['Halo','e4cf8d','fffcce',1440,7.1,.54,12,360,5,2,'Daybreak','fff0bd','heal',10500],
 ['Bastion','506c89','7cffcf',2030,6.2,.91,14,680,9,3,'Battleship','60ffc5','dmg',93000],
 ['Prism','db42d4','82ffff',1340,7.7,.55,12,166,1,9,'Spectrum','ff73f3','ko',58],
 ['Talon','93213b','ffa583',2080,8,.39,4.6,200,4,5,'Blood Moon','ff624c','ko',54],
 ['Meteor','ed613b','8ce8ff',1390,8.9,.33,10,235,0,1,'Reentry','73ceff','cap',38],
 ['Sonar','268676','fed479',1570,7.5,.46,11,280,2,7,'Resonance','ffbc67','heal',14500],
 ['Vector','6bb633','fafae5',1280,7.1,.52,14,215,7,8,'Neon Divide','ceff69','dmg',96000],
 ['Umbra','362551','b96aff',1740,6.8,.73,10,445,3,0,'Event Horizon','994bff','ko',70]
];
export const units={},ids=[];
catalog.forEach(([name,c,light,hp,spd,cd,range,dmg,a,u,rare,glow,goal,target],i)=>{
 const id=name.toLowerCase(),[atk,atkInfo]=patterns[i],[ab,abInfo]=tech[a],[ult,ultInfo]=finals[u];
 const role=roles[i%5],price=i===0?0:350+Math.floor(i/5)*150;
 const kit={hp,spd,cd,range,atk,atkInfo,ab,abInfo,abCd:[5,7,6,5,7,8,5,7,8,7][a],ult,ultInfo,
  stats:[Math.round(hp/530),Math.round(spd/2),Math.round(range/3.25)],
  mods:[['Hot core','Deal 15% more basic damage.'],['Quick cycle','Reduce ability cooldown by 25%.']]};
 const skins=[null,{n:'Porcelain',c:'#e6eefb',glow:'#699eff'},{n:'Infrared',c:'#7e1d37',glow:'#ff6449'},{n:'Ultraviolet',c:'#5431af',glow:'#ff80ff'},{n:'Golden',c:'#e8a91c',glow:'#fff3b8',gold:1},
 {n:name+' Aurora',c:'#'+glow,glow:'#ffffff'},{n:rare,c:'#12172d',c2:'#'+glow,glow:'#'+glow}];
 units[id]={id,name,i,c:'#'+c,light:'#'+light,role,price,kit,dmg,a,u,skins,goal,target};
 ids.push(id)
});
export const statsText={ko:'knockouts',cap:'tower captures',heal:'HP restored',dmg:'damage'};
export function foundrySave(raw){
 const all={};
 for(const id of ids){
  const d=all[id]={wins:0,points:0,record:0,streak:0,claimed:0};
  for(const key in d){const n=raw?.[id]?.[key];if(Number.isSafeInteger(n)&&n>=0)d[key]=n}
  d.claimed=Math.min(8,d.claimed);
 }
 return all
}
export const tiers=[[1,.04,100],[2,.1,150],[3,.2,200],[5,.32,5],[7,.45,300],[10,.62,400],[13,.8,600],[16,1,6]];
export function track(p,id){
 const r=p.foundry[id],u=units[id];
 return tiers.map(([wins,f,prize],i)=>{
  const points=Math.ceil(u.target*f),need=i===7?3:0;
  return {wins,points,prize,need,done:r.wins>=wins&&r.points>=points&&r.record>=need,
   skin:prize<10?u.skins[prize]:null}
 })
}
export function advance(p,me,won,draw){
 const id=me.hero,u=units[id];if(!u||!openSeason||!p.own.includes(id))return;
 const r=p.foundry[id];
 if(won){r.wins++;r.streak++;r.record=Math.max(r.record,r.streak)}else if(!draw)r.streak=0;
 const key={ko:'k',cap:'cap',dmg:'dmg',heal:'heal'}[u.goal];
 r.points+=Math.max(0,Math.floor(me[key]||0));
 return {id,ready:track(p,id).filter(t=>t.done).length-r.claimed}
}
export function collect(p,id){
 if(!units[id]||!p.own.includes(id))return;
 const r=p.foundry[id],t=track(p,id)[r.claimed];if(!t?.done)return;
 r.claimed++;
 if(t.skin){const h=p.heroes[id];if(!h.skins.includes(t.prize))h.skins.push(t.prize);return t.skin.n}
 p.coins+=t.prize;return t.prize+' coins'
}
export const prices=[0,150,250,400];
export function purchase(p,id,i){
 const u=units[id];if(!u||!Number.isInteger(i)||i<0||i>3)return false;
 const owned=p.own.includes(id),h=p.heroes[id];
 if(i?!owned||h.skins.includes(i):owned)return false;
 const cost=i?prices[i]:u.price;
 if(p.coins<cost)return false;
 p.coins-=cost;if(i)h.skins.push(i);else p.own.push(id);
 return true
}

export function fire(g,p,h,u){
 const i=u.i,k=u.kit,n=p.shots,mod=p.mod===1?1.15:1;
 const shot=(kind='bolt',angle=0,rad=.43,speed=28,opts={},mul=1)=>
  g.shoot(p,kind,h+angle,speed,rad,Math.round(u.dmg*mod*mul),k.range/speed,opts);
 const wave=(grow,kb,slow=0)=>shot('wave',0,.74,20,{grow,pen:1,kb,slow});
 switch(i){
  case 0:shot('wave',0,1,22,{grow:4,pen:1,kb:2},1+1.2*(1-p.hp/p.max));break;
  case 1:for(const t of [-1,1])shot('bolt',t*.046);break;
  case 2:shot('orb',0,.65,21);break;
  case 3:shot('bolt',0,.37,38,{pen:1});break;
  case 4:wave(3,4,1.2);break;
  case 5:wave(5,13);break;
  case 6:for(let t=0;t<3;t++)shot('bolt',t*.14*(p.alt?1:-1));break;
  case 7:shot('orb',0,.62,24,{slow:1.6});break;
  case 8:for(let t=-2;t<=2;t++)shot('bolt',t*.15,.4,23);break;
  case 9:shot('bolt',0,.65,25,{pen:1,kb:-9});break;
  case 10:shot('wave',0,n%3?.85:1.7,20,{grow:n%3?3:6,pen:1,kb:4});break;
  case 11:shot('bolt',0,.3,33,{pen:n%4===0});break;
  case 12:shot('orb',0,.95,17);break;
  case 13:shot('bolt',0,.74,25,{kb:12});break;
  case 14:for(let t=-1;t<=1;t++)shot('bolt',t*.19,.36,31,{pen:1});break;
  case 15:for(const t of [-1,1])shot('wave',t*.26,.73,25,{pen:1,kb:8,grow:1});break;
  case 16:if(n%3)shot();else shot('bub',0,.94,25,{slow:2,pen:1});break;
  case 17:wave(1.6,2);if(n%4===0)g.mend(p,85,p);break;
  case 18:for(const s of [-1,1]){
   shot('bolt',0,.35,34,{pen:1});const b=g.S.at(-1);
   b.x+=s*.39*Math.cos(h);b.z-=s*.39*Math.sin(h)
  }break;
  case 19:shot('wave',0,.83,15,{grow:3.5,kb:-12,pen:1});break
 }
}
const shield=(a,n,t)=>{a.sh=Math.max(a.sh,n);a.shT=Math.max(a.shT,t)};
function ring(g,p,h,count,dmg,slow=0){
 for(let i=0;i<count;i++)g.shoot(p,'bolt',h+2*Math.PI*i/count,22,.52,dmg,.5,{pen:1,slow})
}
export function skill(g,p,h,u){
 if(p.mod===2)p.ab*=.75;
 const dx=Math.sin(h),dz=Math.cos(h);
 switch(u.a){
 case 0:
  p.dt=.2;p.dx=dx*35;p.dz=dz*35;p.h=h;p.kx=p.kz=0;
  for(const e of g.P)if(e.team!==p.team&&e.st==='alive'){
   const x=e.x-p.x,z=e.z-p.z,along=x*dx+z*dz;
   if(along>-.5&&along<8&&Math.abs(x*dz-z*dx)<1.6)g.hurt(e,350,p,dx*6,dz*6,'dash')
  }
  g.ev('dash',p.id,h);return;
 case 1:p.inv=1.3;p.haste=3;break;
 case 3:g.shoot(p,'bolt',h,34,.74,580,.52,{pen:1,kb:9});break;
 case 5:shield(p,650,5);break;
 case 6:ring(g,p,h,8,215);break;
 case 8:p.amp=p.over=3;break;
 default:
  for(const e of g.P){
   const x=p.x-e.x,z=p.z-e.z,d=Math.hypot(x,z)||1;
   if(e.st!=='alive'||d>8)continue;
   if(e.team===p.team){
    if(u.a===2)g.mend(e,330,p);
    if(u.a===7){shield(e,300,4);e.haste=3}
   }else if(e.inv<=0){
    if(u.a===4){g.hurt(e,165,p,x*22/d,z*22/d,'bass');e.slow=2}
    if(u.a===9)e.stun=Math.max(e.stun,1)
   }
  }
 }
 g.ev('bass',p.id)
}
export function finishMove(g,p,h,u){
 const team=g.P.filter(a=>a.team===p.team&&a.st==='alive');
 switch(u.u){
 case 0:p.haste=p.over=6;shield(p,500,6);break;
 case 1:ring(g,p,h,18,315);break;
 case 2:for(const a of team){g.mend(a,600,p);shield(a,350,5)}break;
 case 3:for(let i=-3;i<=3;i++)g.shoot(p,'bolt',h+i*.14,29,.65,420,.5,{pen:1});break;
 case 4:g.boom(p,8,530,1.75,'bass');return;
 case 5:g.boom(p,6,690,.7,'bass');g.mend(p,450,p);return;
 case 6:p.inv=2.3;ring(g,p,h,12,290,2);break;
 case 7:for(const a of team){a.ab=0;a.amp=5}break;
 case 8:for(const a of [-.32,0,.32])g.shoot(p,'wave',h+a,20,.95,460,.69,{pen:1,grow:3,kb:7});break;
 case 9:for(const a of team)shield(a,450,5);
  for(const e of g.P)if(e.team!==p.team&&e.st==='alive'&&e.inv<=0)e.slow=3;break
 }
 g.ev('bass',p.id)
}
