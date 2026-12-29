import * as F from './foundry.js';
// Everything you can see move: heroes (animated bones), towers, the duck boat and castle parts.
import {THREE,Kit,models,clay,boneDepth,setV,hex,mixC,BOLT,PAL,TEAM} from './engine.js';

const J=PAL;
/* ---------- heroes ---------- */
export const HEROES={
  rook:{name:'Rook',role:'Defender',c:'#ff6a14',bg:'#ffb27a',h:2.26,piv:{legL:[-.34,.62,0],legR:[.34,.62,0],armL:[-.62,1.08,0],armR:[.62,1.08,0],head:[0,1.3,0],body:[0,.6,0]},gait:1.0,heavy:1},
  zip:{name:'Zip',role:'Runner',c:'#00bcc4',bg:'#8ceaec',h:2.18,piv:{legL:[-.24,.82,0],legR:[.24,.82,0],armL:[-.3,1.15,0],armR:[.3,1.15,0],head:[0,1.2,0],body:[0,.8,0],extra:[.16,1.3,-.2]},gait:.72,skate:1},
  patch:{name:'Patch',role:'Builder',c:'#3ecb92',c2:'#ffb41c',bg:'#a6efcf',h:1.84,piv:{legL:[-.25,.46,0],legR:[.25,.46,0],armL:[-.4,.95,0],armR:[.42,.95,0],head:[0,.98,0],body:[0,.45,0]},gait:1.15},
  nova:{name:'Nova',role:'Support',c:'#8a52f0',bg:'#cdb4ff',h:2.1,piv:{legL:[0,.3,0],legR:[0,.3,0],armL:[-.61,.79,.13],armR:[.61,.79,.13],head:[0,1.0,0],body:[0,.4,0]},gait:1,hover:1},
  duck:{name:'Quack',role:'Captain',c:'#ffb41c',bg:'#ffe08a',h:1.9,piv:{legL:[-.24,.34,0],legR:[.24,.34,0],armL:[0,.6,0],armR:[0,.6,0],head:[0,.8,0],body:[0,.3,0]},gait:1.4,waddle:1},
  ali:{name:'Ali',role:'Secret',c:'#e9edf2',bg:'#bfe3f5',h:3.14,piv:{legL:[-.345,.62,0],legR:[.345,.62,0],armL:[-.744,1.28,0],armR:[.744,1.28,0],head:[0,1.61,0],body:[0,.62,0],extra:[0,1.52,-.64]},gait:.81,heavy:1}};
Object.assign(HEROES,{
 rift:{name:'Rift Beacon',role:'Vanguard',c:'#8d64ff',bg:'#e0b9ff',h:2.56,piv:{legL:[-.25,.55,0],legR:[.25,.55,0],armL:[-.46,1.05,0],armR:[.46,1.05,0],head:[0,1.36,0],body:[0,.55,0],extra:[0,1.61,-.48]},gait:1.05},
 frost:{name:'Frost King',role:'Guardian',c:'#1662c8',bg:'#a7e9ff',h:3.28,piv:{legL:[-.33,.64,0],legR:[.33,.64,0],armL:[-.74,1.36,0],armR:[.74,1.36,0],head:[0,1.56,0],body:[0,.62,0],extra:[0,1.5,-.42]},gait:.78,heavy:1}
});
// Each chassis has its own pivot locations and locomotion.
function chassis(name,role,c,bg,h,hip,leg,shoulder,arm,neck,opts){
 return {name,role,c,bg,h,gait:1,piv:{legL:[-leg,hip,0],legR:[leg,hip,0],armL:[-arm,shoulder,0],armR:[arm,shoulder,0],head:[0,neck,0],body:[0,hip,0]},...opts};
}
Object.assign(HEROES,{
 ember:chassis('Ember','Skirmisher','#f33c24','#ffae58',2.36,.79,.23,1.12,.37,1.26,{skate:1,gait:.78}),
 moss:chassis('Moss','Medic','#20b78a','#abffca',2.12,.43,.24,.83,.44,1.04,{gait:1.18}),
 echo:chassis('Echo','Controller','#3758e8','#8decff',2.08,.35,0,.86,.65,1.06,{hover:1}),
 flint:chassis('Flint','Siege','#f3a31b','#ffd380',2.12,.55,.35,1.02,.59,1.26,{heavy:1,gait:.84})
});
function workshop(id){
 const k=new Kit(),d=HEROES[id],E=id==='ember',M=id==='moss',A=id==='echo',F=id==='flint';
 const paint={c:d.c,k:1,gl:.78},ink={c:'#19213b',gl:.45},glass={c:'#080f25',gl:.95},joint={c:'#435375',gl:.73},
 ivory={c:'#edf6ff',gl:.68},trim={c:E?'#ffb11c':M?'#beef42':A?'#f95fbc':'#ffe470',gl:.7},
 led={c:A?'#ff91f3':'#51ffff',g:1,gl:.92};
 const box=(x,y,z,w,h,l,r,m,o={})=>k.at(x,y,z,o,q=>q.box(w,h,l,r,m,r>.1?4:2)),
 oval=(x,y,z,w,h,l,m,o={})=>k.at(x,y,z,{...o,s:[w,h,l]},q=>q.ball(1,m,20)),
 ring=(x,y,z,r,t,m,o={})=>k.at(x,y,z,o,q=>q.torus(r,t,m)),
 disc=(x,y,z,r,t,m,o={rx:Math.PI/2})=>k.at(x,y,z,o,q=>q.cyl(r,t,20,m,Math.min(.025,t/3))),
 sides=[-1,1];
 // Core, collar, power cell and rear equipment
 const y=E?1.04:M?.76:A?.8:.94,w=E?.63:M?.8:A?.67:1.23;
 if(A){
  k.at(0,.32,0,q=>q.lathe([[0,0],[.14,.04],[.35,.44],[.34,.56],[.25,.66],[0,.68]],24,paint));
  for(const [r,h,m] of [[.17,.21,led],[.25,.37,trim],[.32,.51,ink],[.36,.92,ivory]])ring(0,h,0,r,.038,m,{rx:1.57});
  for(let j=-2;j<=2;j++)box(j*.078,.79,.349,.05,.26-Math.abs(j)*.08,.04,.02,led);
 }else{
  box(0,y,0,w,F?.71:.54,F?.73:.58,.19,M?ivory:paint);
  box(0,y-.24,0,w*.92,.19,F?.69:.54,.083,ink);
  box(0,y-.24,F?.355:.275,.31,.135,.07,.03,joint);
  for(let i=-1;i<=1;i++)box(.075*i,y-.24,F?.398:.32,.038,.071,.02,.009,led);
  if(M){
   box(0,y,.3,.39,.32,.092,.07,paint);
   for(const a of [0,1.57])box(0,y,.358,.083,.235,.032,.015,ivory,{rz:a});
   box(0,.86,-.34,.79,.73,.31,.12,paint);
   for(const s of sides){disc(s*.43,.58,-.34,.14,.61,ivory,{});disc(s*.43,.67,-.34,.144,.31,trim,{})}
  }else{
   const z=F?.39:.32;disc(0,y,z-.04,.205,.09,ink);ring(0,y,z+.046,.149,.026,joint);
   if(E)k.at(0,y,z+.066,q=>q.slab([[-.016,.119],[.072,.119],[.013,.024],[.071,.024],[-.043,-.122],[-.014,-.019],[-.075,-.019]],.026,led,.006));
   else for(const s of sides)box(s*.055,y,z+.058,.066,.18,.025,.01,trim,{rz:-.38});
   for(const s of sides){
    box(s*w*.32,y+.075,z-.067,w*.21,.073,.09,.025,ivory,{rz:s*.22});
    disc(s*w*.37,y-.23,-.36,.14,.65,joint,{});
    disc(s*w*.37,y+.32,-.36,.15,.15,ink,{});
    disc(s*w*.37,y+.46,-.36,.092,.023,trim,{});
   }
  }
 }
 disc(0,d.piv.head[1]-.15,0,.26,.21,ink,{});
 k.bone=1;
 const cy=E?1.63:M?1.39:A?1.48:1.58,hw=E?1.12:M?1.18:A?1.16:1.24;
 if(M)oval(0,cy,0,.635,.492,.49,paint);
 else box(0,cy,0,hw,A?.91:E?.8:.73,.91,F?.21:.36,paint);
 // Reinforced gasket behind the face shield
 const fw=hw-.076;
 box(0,cy,.314,fw,.592,.395,.19,M?ivory:ink);
 box(0,cy,.408,fw-.058,.506,.265,.131,glass);
 for(const s of sides){
  oval(s*(F?.223:.183),cy,.549,.052,F?.093:.112,.026,led,{rz:E?s*-.29:0});
  oval(s*.353,cy+.155,.521,.037,.013,.014,joint,{rz:-s*.33});
  for(const t of sides)disc(s*(fw*.5-.11),cy+t*.19,.487,.024,.025,joint);
  const ear={rz:-s*1.57};
  disc(s*(hw*.5-.095),cy,0,A?.346:.218,A?.23:.17,ink,ear);
  disc(s*(hw*.5+.05),cy,0,A?.285:.167,.119,A?trim:ivory,ear);
  disc(s*(hw*.5+.16),cy,0,A?.228:.105,.044,A?paint:joint,ear);
  disc(s*(hw*.5+.201),cy,0,A?.122:.057,.023,led,ear);
 }
 if(E){
  // Swept turbine fins and split racing stripe
  for(const s of sides){
   k.at(s*.42,cy+.19,-.04,{ry:-s*1.57,rz:.12},q=>q.slab([[-.46,.43],[.27,.094],[.18,-.07],[-.31,.05]],.1,paint,.025));
   box(s*.108,cy+.398,-.02,.095,.042,.39,.02,trim);
   box(s*.335,cy-.199,.502,.15,.039,.043,.018,trim,{rz:s*.34});
  }
  k.at(0,cy+.36,-.09,{rx:-.42},q=>q.lathe([[.14,0],[.134,.11],[.082,.244],[0,.39]],10,trim));
  // Streaming collar and two heat vents on each cuff.
  k.at(-.26,1.32,-.18,{ry:.33},q=>q.slab([[0,0],[-.59,.23],[-.51,.09],[-.71,.04],[-.13,-.096]],.073,trim,.01));
  ring(0,1.282,0,.314,.07,trim,{rx:1.57});
 }else if(M){
  // Sprout antenna and a ceramic medical cap
  oval(0,cy+.364,-.024,.542,.202,.442,ivory);
  disc(0,cy+.405,.338,.136,.102,ivory);
  for(const a of [0,1.57])box(0,cy+.405,.449,.056,.18,.029,.012,paint,{rz:a});
  disc(0,cy+.509,-.06,.092,.21,joint,{});
  for(const s of sides)oval(s*.13,cy+.713,-.06,.199,.071,.093,s<0?paint:trim,{rz:s*.54});
  for(const s of sides)for(let j=0;j<2;j++)oval(s*(.27+.055*j),cy-.1,.538,.018,.027,.011,trim);
 }else if(A){
  // Suspended tuning crystal.
  k.at(0,cy+.56,0,q=>q.octa(.114,1.31,trim));
  ring(0,cy+.56,0,.203,.02,led,{rx:1.34,ry:.32});
  k.tube([[-.617,cy+.08,0],[-.48,cy+.47,0],[0,cy+.53,0],[.48,cy+.47,0],[.617,cy+.08,0]],.052,ink);
  for(let j=-2;j<=2;j++)box(j*.075,cy-.118,.55,.043,.107-.031*Math.abs(j),.022,.011,trim);
 }else{
  box(0,cy+.304,.018,1.25,.21,1.03,.098,paint);
  for(const s of sides){
   box(s*.212,cy+.409,.025,.103,.029,.84,.013,ivory);
   box(s*.212,cy+.337,.531,.103,.14,.024,.01,ivory);
  }
  box(0,cy+.236,.495,1.12,.1,.172,.047,trim);
  box(0,cy+.335,.493,.29,.174,.165,.055,joint);
  disc(0,cy+.335,.566,.066,.038,led);
  for(const s of sides)for(let j=0;j<2;j++)disc(s*.41,cy+.137-j*.28,.477,.022,.023,joint);
 }
 for(const s of sides){
  k.bone=s<0?2:3;
  const x=d.piv.armR[0]*s,h=d.piv.armR[1];
  if(A){
   const ax=s*.782;
   for(const j of [-1,0,1])box(ax+j*.083,1.047,.085,.051,.067,.15,.021,ivory);
   oval(ax,.79,.07,.278,.304,.255,paint);
   disc(ax,.79,.195,.265,.12,ink);ring(ax,.79,.321,.212,.025,trim);
   disc(ax,.79,.303,.155,.03,joint);oval(ax,.79,.344,.094,.094,.045,led);
   for(let i=-1;i<2;i++)box(ax+.115*i,.553,.14,.098,.17,.137,.045,ink);
   continue;
  }
  oval(x,h,0,.18,.18,.18,joint);
  box(x*1.18,h-.146,0,.212,.359,.243,.088,ink,{rz:s*.29});
  const ax=x*1.27;
  if(F){
   box(ax,h+.062,0,.51,.454,.716,.14,paint);
   for(let j=-1;j<=1;j++)box(ax+j*.099,h+.072,.358,.048,.192,.032,.012,ink,{rz:-.32});
   box(ax,h-.302,.119,.53,.536,.74,.126,joint);
   for(const [z,r,l,m] of [[.28,.284,.21,paint],[.47,.258,.104,ink],[.544,.19,.046,joint],[.58,.138,.028,glass],[.605,.078,.021,trim]])disc(ax,h-.273,z,r,l,m);
  }else if(E){
   box(ax,h+.015,0,.31,.275,.393,.117,ivory);
   disc(ax,h-.46,.072,.198,.355,paint,{});disc(ax,h-.434,.072,.206,.069,trim,{});
   oval(ax,h-.489,.073,.15,.13,.151,ink);
   for(let i=-1;i<=1;i++)disc(ax+i*.093,h-.302,.218,.044,.079,ink);
  }else{
   oval(ax,h-.184,.055,.184,.22,.201,paint);
   oval(ax,h-.31,.114,.156,.148,.169,ink);
   if(s===1){disc(ax,.448,.266,.109,.455,joint,{});disc(ax,.565,.266,.118,.266,trim,{});oval(ax,.891,.266,.128,.086,.128,ivory)}
   else ring(ax,h-.193,.063,.184,.031,ivory,{rx:1.57});
  }
  k.bone=s<0?4:5;
  const lx=d.piv.legR[0]*s,H=d.piv.legR[1],W=F?.54:M?.415:.352;
  disc(lx,.144,0,W*.32,H-.074,ink,{});
  box(lx,H*.63,.026,W*.77,H*.51,.321,.077,ivory);
  box(lx,H*.63,.175,W*.63,.119,.073,.032,joint);
  box(lx,H*.63,.218,W*.33,.041,.017,.008,led);
  box(lx,.104,.078,W+.042,.186,F?.738:.581,.082,ink);
  box(lx,.212,.111,W,.178,F?.675:.553,.085,paint);
  for(const j of [-1,0,1])box(lx+j*.07,.213,F?.451:.39,.037,.078,.02,.01,ivory,{rz:-.26});
  if(E)for(const z of [-.121,.247]){
   disc(lx+s*.15,.111,z,.11,.069,joint,{rz:-s*1.57});
   disc(lx+s*.211,.111,z,.052,.023,led,{rz:-s*1.57});
  }
 }
 return {geo:k.build(),lum:.59,lum2:1};
}
HEROES.lava={...HEROES.frost,name:'Lava King',role:'Caldera',c:'#cc3211',bg:'#ffb52e',h:3.34};
Object.defineProperties(HEROES,{zenith:{value:{name:'Ali Zenith',h:3.8,role:'Celestial'}},hush:{value:{name:'The Hush',h:3.75,role:'Anomaly'}}});
export const HERO_IDS=['lava','rook','zip','patch','nova','rift','frost','ember','moss','echo','flint','ali','duck'];
// Art generated from the game's own clay material and articulated Kit geometry.
// Rift Beacon: a backpack gate, split emitter and stabilising gauntlet.
function riftGeo(){
 const k=new Kit(),paint={c:'#7845ed',k:1,gl:.76},ink={c:'#171637',gl:.55},
   glass={c:'#080d26',gl:.96},metal={c:'#464576',gl:.7},white={c:'#e2edff',gl:.78},
   trim={c:'#ffb63a',gl:.8},light={c:'#58ffff',g:1,gl:.92},plasma={c:'#e599ff',g:.88,gl:.85};
 const box=(x,y,z,w,h,l,r,m,o={})=>k.at(x,y,z,o,q=>q.box(w,h,l,r,m,3)),
   orb=(x,y,z,w,h,l,m,o={})=>k.at(x,y,z,{...o,s:[w,h,l]},q=>q.ball(1,m,14)),
   disk=(x,y,z,r,t,m,o={rx:Math.PI/2})=>k.at(x,y,z,o,q=>q.cyl(r,t,16,m,.015)),
   gem=(x,y,z,r,m)=>k.at(x,y,z,{s:[1,1.34,.56]},q=>q.octa(r,1,m));
 k.bone=0;
 box(0,.98,0,.86,.68,.61,.18,paint);
 box(0,.69,0,.77,.19,.57,.075,ink);
 box(0,.68,.29,.33,.12,.06,.03,metal);
 for(let i=-1;i<=1;i++)box(.08*i,.68,.325,.039,.065,.02,.008,light);
 box(0,1.28,0,.83,.16,.67,.073,white);
 disk(0,1,.28,.245,.094,ink);disk(0,1,.37,.187,.04,trim);disk(0,1,.41,.145,.03,glass);
 gem(0,1,.452,.097,light);
 box(0,1.19,-.35,.6,.67,.32,.1,ink);
 // World-facing gate with four interrupted ceramic arcs.
 k.bone=6;
 k.at(0,1.61,-.48,q=>{
  q.torus(.81,.041,light,48);
  for(let i=0;i<4;i++)q.at(0,0,0,{rz:i*Math.PI/2},r=>{
   r.at(0,0,0,{rz:.18},s=>s.torus(.82,.078,metal,14,1.21));
   r.at(0,0,.045,{rz:.24},s=>s.torus(.838,.043,white,14,1.09));
   r.at(0,.81,0,{rz:.785},s=>s.box(.21,.21,.18,.046,paint));
   r.at(0,.81,.105,s=>s.octa(.09,1.26,plasma));
  });
 });
 k.bone=1;
 box(0,1.73,0,1.11,.83,.92,.27,paint);
 box(0,1.71,.317,1.04,.63,.39,.19,ink);
 box(0,1.71,.416,.95,.52,.25,.122,glass);
 box(0,2.12,.012,.16,.069,.51,.033,white);
 gem(0,2.045,.412,.092,trim);
 for(const s of[-1,1]){
  orb(s*.18,1.715,.543,.05,.111,.023,light,{rz:-s*.14});
  disk(s*.49,1.73,0,.208,.14,ink,{rz:-s*1.57});
  disk(s*.624,1.73,0,.159,.055,white,{rz:-s*1.57});
  disk(s*.67,1.73,0,.1,.04,light,{rz:-s*1.57});
  box(s*.31,1.11,.298,.18,.044,.039,.015,trim,{rz:s*.34});
  k.bone=s<0?4:5;
  const x=s*.25;
  box(x,.45,0,.24,.4,.28,.082,metal);
  box(x,.355,.01,.337,.245,.397,.09,white);
  box(x,.104,.079,.42,.173,.61,.075,ink);
  box(x,.2,.09,.429,.22,.59,.095,paint);
  box(x,.157,.384,.238,.047,.033,.014,light);
  k.bone=s<0?2:3;
  orb(s*.493,1.08,0,.2,.2,.213,metal);
  box(s*.61,1.15,0,.37,.31,.51,.122,paint,{rz:-s*.22});
  box(s*.636,1.14,.25,.18,.045,.046,.019,white,{rz:-s*.22});
  box(s*.639,.935,0,.275,.36,.32,.111,ink);
  k.bone=1;
 }
 k.bone=2;
 box(-.69,.796,.099,.383,.363,.44,.126,white);
 box(-.69,.625,.135,.33,.262,.377,.102,ink);
 disk(-.69,.81,.3,.15,.07,paint);gem(-.69,.81,.39,.082,plasma);
 k.bone=3;
 disk(.701,.852,-.18,.256,.58,ink);
 disk(.701,.852,-.102,.27,.325,paint);
 disk(.701,.852,.21,.263,.069,trim);
 disk(.701,.852,.38,.187,.06,metal);
 disk(.701,.852,.431,.115,.08,light);
 for(const s of[-1,1]){
  box(.701+s*.197,.852,.426,.124,.228,.591,.057,white,{ry:s*.092});
  box(.701+s*.194,.852,.71,.076,.146,.05,.018,light);
 }
 return {geo:k.build(),lum:.46,lum2:1};
}
// The Frost King: layered royal armour, crystal crown and beard, fur mantle, cape (bone 6) and an ice axe.
function frostGeo(lava=false){
 const k=new Kit(),d=lava?HEROES.lava:HEROES.frost,paint={c:d.c,k:1,gl:.8},navy={c:lava?'#391620':'#102452',gl:.6},ink={c:lava?'#20151e':'#111a3c',gl:.5},glass={c:'#060c22',gl:.95},
 gold={c:'#ffbf45',gl:.85},fur={c:lava?'#512332':'#f3f9ff',gl:.15},led={c:lava?'#ffde4b':'#5cffff',g:1,gl:.9},
 box=(x,y,z,w,h,l,r,m,o={})=>k.at(x,y,z,o,q=>q.box(w,h,l,r,m,r>.09?4:2)),
 oval=(x,y,z,w,h,l,m,o={})=>k.at(x,y,z,{...o,s:[w,h,l]},q=>q.ball(1,m,16)),
 disc=(x,y,z,r,t,m,o={rx:Math.PI/2})=>k.at(x,y,z,o,q=>q.cyl(r,t,20,m,Math.min(.025,t/3))),
 // faceted ice, deep blue at the root and white at the tip
 ice=(x,y,z,r,h,o={},n=6)=>k.at(x,y,z,o,q=>q.lathe([[r*.72,0],[r,h*.24],null,[r,h*.24],[0,h]],n,{flat:1,gl:.95,g:.3,cf:(a,t)=>mixC(lava?'#fa3006':'#2f9df0',lava?'#fff156':'#f2ffff',Math.min(1,Math.max(0,t/h*1.25)))}));
 // body
 k.bone=0;
 box(0,1.12,0,1.22,.72,.78,.2,paint);box(0,.72,0,.96,.24,.66,.09,ink);
 box(0,1.2,.36,.92,.46,.14,.07,navy);
 for(const s of[-1,1]){box(s*.3,1.2,.42,.34,.4,.12,.06,paint,{rz:s*.1,ry:s*.16});box(s*.33,.95,.41,.27,.05,.06,.02,gold,{rz:s*.22})}
 disc(0,1.16,.4,.215,.09,gold);disc(0,1.16,.44,.17,.07,ink);k.at(0,1.16,.52,{s:[1,1,.5]},q=>q.octa(.13,1.25,led));
 box(0,.76,.33,.98,.13,.1,.04,gold);box(0,.76,.38,.27,.23,.08,.05,navy);k.at(0,.76,.43,{s:[1,1,.45]},q=>q.octa(.07,1.1,led));
 k.at(0,.55,.36,{rx:-.08},q=>q.slab([[-.19,.14],[.19,.14],[.16,-.2],[0,-.34],[-.16,-.2]],.07,navy,.015));
 k.at(0,.54,.4,{rx:-.08},q=>q.slab([[-.035,.1],[.035,.1],[.035,-.17],[0,-.24],[-.035,-.17]],.04,gold,.008));
 // fur mantle
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,j=i%2;oval(Math.sin(a)*.57,1.5+j*.03,Math.cos(a)*.4,.18,.135+j*.02,.16,fur)}
 // head
 k.bone=1;const y=2.02;
 box(0,y,0,1.12,.84,.92,.26,paint);box(0,y-.02,.32,1.0,.64,.36,.17,navy);box(0,y,.4,.92,.5,.26,.13,glass);
 for(const s of[-1,1]){
  // narrowed, angry eyes under a heavy brow
  k.at(s*.215,y+.005,.54,q=>q.slab([[-.13*s,-.085],[.12*s,-.06],[.14*s,.1],[-.13*s,-.005]],.05,led,.012));
  k.at(s*.27,y+.235,.5,{rz:s*.3},q=>q.box(.52,.13,.2,.05,paint,3));
  disc(s*.5,y,0,.24,.14,ink,{rz:-s*1.57});disc(s*.61,y,0,.19,.08,gold,{rz:-s*1.57});disc(s*.67,y,0,.12,.05,led,{rz:-s*1.57});
  ice(s*.66,y+.06,-.06,.1,.46,{rz:-s*.62});ice(s*.62,y-.06,-.12,.075,.3,{rz:-s*1.05});
 }
 if(lava)for(const s of [-1,1]){
  k.at(s*.59,2.22,-.17,{rz:-s*.76},q=>q.lathe([[.16,0],[.13,.33],[.045,.62]],7,ink));
  ice(s*.91,2.55,-.17,.082,.44,{rz:-s*.15});
 }
 // Armoured jaw with a tapered crystal respirator
 box(0,1.81,.42,.76,.22,.24,.09,ink);
 for(const s of[-1,1]){
  box(s*.39,1.845,.445,.2,.29,.17,.06,navy,{rz:-s*.56});
  box(s*.34,1.8,.533,.19,.046,.035,.014,gold,{rz:s*.48});
 }
 for(const i of[-1,0,1])ice(i*.126,1.82,.56,.084,i?.245:.35,{rx:Math.PI-.12,rz:i*.12},5);
 // Stepped diadem with a gold frame around the central ice blade
 k.at(0,2.345,0,q=>q.lathe([[.48,0],[.57,.04],[.55,.19],[.48,.22],[.42,.16]],12,{...gold,flat:1}));
 disc(0,2.42,0,.575,.07,navy,{});
 for(const s of[-1,1]){
  ice(s*.39,2.48,.16,.166,.59,{rz:-s*.37});
  ice(s*.32,2.48,-.29,.145,.4,{rz:-s*.46,rx:-.25});
  box(s*.35,2.47,.44,.15,.15,.08,.03,led,{ry:s*.68,rz:.785});
 }
 ice(0,2.5,.22,.215,.77);
 for(const [z,r,m] of[[.54,.23,gold],[.58,.174,ink],[.621,.123,led]])
  k.at(0,2.48,z,{s:[1,1.34,.44]},q=>q.octa(r,1,m));
 for(const s of[-1,1]){
  k.bone=s<0?2:3;const x=s*.86;
  oval(s*.72,1.36,0,.2,.2,.2,ink);
  // pauldron with a ridge of ice
  k.at(s*.9,1.45,0,{rz:-s*.2},q=>{q.box(.58,.36,.74,.16,paint,4);q.at(0,-.15,0,t=>t.box(.62,.09,.78,.04,gold));q.at(s*.02,.02,.37,t=>t.box(.26,.14,.04,.015,navy))});
  // Swept shoulder fins leave a gap beside the visor
  ice(s*1.02,1.54,-.14,.175,.56,{rz:-s*.68,rx:-.3});
  ice(s*1.10,1.48,.06,.135,.39,{rz:-s*1.04});
  box(s*.92,1.47,.398,.21,.045,.036,.015,led,{rz:-s*.2});
  box(s*.94,1.08,.02,.28,.34,.3,.09,ink,{rz:s*.1});
  box(s*.98,.86,.06,.44,.4,.46,.13,paint);box(s*.98,1.03,.06,.48,.08,.5,.035,gold);
  if(s<0){
   // A kite shield with a luminous six-point snowflake
   const outline=[[-.39,.22],[0,.39],[.39,.22],[.33,-.14],[0,-.51],[-.33,-.14]];
   for(const [z,f,m] of[[.41,1,gold],[.48,.88,navy],[.54,.72,paint]])
    k.at(-1,.92,z,{s:[f,f,1]},q=>q.slab(outline,.085,m,.025));
   if(lava){
    disc(-1,.92,.58,.23,.065,ink);
    k.at(-1,.92,.69,q=>q.octa(.167,1.41,led));
   }else for(let i=0;i<3;i++)box(-1,.9,.6,.045,.44,.035,.014,led,{rz:i*Math.PI/3});
   k.at(-1,.9,.63,q=>q.octa(.09,1,gold));
  }
  box(s*.98,.63,.12,.36,.23,.38,.1,ink);
  for(const j of[-1,0,1])box(s*.98+j*.11,.6,.31,.09,.15,.11,.035,navy);
  if(s===1){ // ice axe
   const ax=1.31,az=.47;box(1.14,.65,.36,.52,.24,.35,.07,ink);box(ax,.65,az,.24,.21,.25,.06,navy);k.at(ax,.12,az,q=>q.cyl(.062,2.1,10,navy,.02));
   for(const h of[.12,.52,.86,1.66])disc(ax,h,az,.075,.07,gold,{});
   if(lava){
    box(ax,2,az,1.12,.615,.54,.094,ink);
    box(ax,2,az+.257,.93,.419,.075,.035,paint);
    for(const s of [-1,1]){
     box(ax+s*.42,2,az,.121,.704,.637,.043,gold);
     ice(ax+s*.41,2.31,az,.081,.26)
    }
    disc(ax,2,az+.29,.209,.054,navy);
    k.at(ax,2,az+.39,q=>q.octa(.154,1.19,led));
   }else{
   const g=(X,Y)=>mixC('#2f9df0','#f2ffff',Math.min(1,Math.abs(X)/.5));
   for(const t of[-1,1]){const w=t>0?1.18:.69;k.at(ax,1.99,az,q=>q.slab([[.03,-.13],[.2,-.17],[.4,-.4],[.56,-.12],[.6,.06],[.5,.3],[.36,.42],[.2,.16],[.03,.13]].map(([X,Y])=>[X*t*w,Y]),.13,{cf:g,g:.3,gl:.95},.045))}
   box(ax,1.99,az,.24,.42,.22,.05,gold);k.at(ax,1.99,az+.13,{s:[1,1,.5]},q=>q.octa(.115,1.4,led));ice(ax,2.16,az,.135,.47);}
  }
  // legs
  k.bone=s<0?4:5;const lx=s*.33;
  box(lx,.42,0,.36,.44,.38,.1,ink);box(lx,.44,.17,.35,.3,.12,.055,paint);box(lx,.57,.2,.37,.07,.12,.03,gold);
  ice(lx,.5,.22,.075,.24,{rx:.5},5);
  box(lx,.1,.08,.52,.2,.76,.08,ink);box(lx,.2,.1,.48,.2,.7,.09,paint);
  box(lx,.18,.45,.32,.05,.04,.018,led);
 }
 // Raised royal insignia moves with the cape
 k.bone=6;
 k.at(0,.92,-.575,{rx:.14},q=>{
  for(const [z,r,m] of[[0,.31,gold],[-.026,.265,ink],[-.055,.155,led]])
   q.at(0,0,z,{s:[1,1.35,.2]},t=>t.octa(r,1,m));
  for(const s of[-1,1])q.at(s*.35,.035,0,{rz:-s*.57},t=>t.box(.061,.32,.046,.02,gold));
 });
 // cape: a folded sheet with a frosted, ragged hem, drawn on both sides
 k.bone=6;{const U=28,V=12,P=[],I=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U*2-1,v=j/V,e=j===V?(i%4===0?.15:i%2?.04:-.05):0;P.push(u*(.6+.42*v),1.52-1.33*v+e,-.4-.16*v+.12*u*u*(1-v*.4)-.045*Math.cos(u*13)*v)}
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+1,c=a+U+1,e=c+1;I.push(a,b,c,b,e,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal.array,cf=(x,t)=>mixC(lava?'#ff8200':'#bff3ff',lava?'#7d131d':'#2b2f9e',Math.min(1,Math.max(0,(t-.2)/.42)));
  k.add(P,N,I,{gl:.3,cf});k.add(P.map((v,i)=>i%3===2?v-.02:v),[...N].map(v=>-v),I.flatMap((v,i)=>i%3===0?[I[i],I[i+2],I[i+1]]:[]),{gl:.3,cf})}
 return {geo:k.build(),lum:.56,lum2:1};
}
// Ali pilots an open, headphone-linked sound mech.
function aliGeo(solar=false){
 const k=new Kit(),shell={c:'#b4c9d6',gl:.76,k:1},gold={c:'#ffbf42',gl:.91},
  dark={c:'#0c1920',gl:.51},steel={c:'#405664',gl:.77},blue={c:solar?'#862080':'#006048',gl:.74},
  cyan={c:solar?'#ffd767':'#59ffc1',gl:.97,g:1},glass={c:'#050c21',gl:.86};
 const box=(x,y,z,w,h,l,r,m,o={})=>k.at(x,y,z,o,q=>q.box(w,h,l,r,m,2)),
  disk=(x,y,z,r,t,m,o={rx:Math.PI/2})=>k.at(x,y,z,o,q=>q.cyl(r,t,20,m,Math.min(.02,t/3))),
  ring=(x,y,z,r,t,m)=>k.at(x,y,z,q=>q.torus(r,t,m)),
  jewel=(x,y,z,r,m)=>k.at(x,y,z,{s:[1,1.22,.6]},q=>q.octa(r,1,m));
 k.bone=0;
 box(0,1.04,0,1.27,.88,.91,.22,dark);
 box(0,1.19,-.42,1.03,.85,.36,.14,steel);
 box(0,1.1,-.61,.65,.47,.09,.04,dark);
 for(let i=-2;i<=2;i++)box(i*.107,1.1,-.669,.055,i%2?.31:.18,.04,.018,cyan);
 box(0,.689,0,1.09,.23,.79,.085,steel);
 box(0,.693,.411,.45,.16,.092,.04,gold);
 box(0,1.43,0,1.22,.16,.91,.078,gold);
 box(0,1.51,0,1.13,.19,.864,.091,dark);
 for(const s of[-1,1]){
  box(s*.391,1.148,.35,.56,.53,.32,.099,shell,{rz:s*.32,ry:s*.2});
  box(s*.466,1.104,.52,.32,.06,.055,.023,blue,{rz:s*.32});
  box(s*.51,1.484,-.1,.212,.356,.651,.087,shell,{rz:-s*.26});
  // Broad velvet collar, pinned with paired sonic crests
  box(s*.564,1.539,.094,.475,.273,.895,.119,blue,{rz:-s*.26});
  disk(s*.546,1.475,.508,.117,.07,gold);
  jewel(s*.546,1.475,.59,.068,cyan);
  box(s*.44,.892,.415,.29,.056,.072,.021,gold,{rz:s*.31});
  box(s*.43,.806,.389,.25,.068,.073,.019,shell,{rz:s*.31});
 }
 k.at(0,.475,.443,q=>q.slab([[-.2,.17],[.2,.17],[.143,-.14],[0,-.256],[-.143,-.14]],.045,blue,.012));
 jewel(0,.423,.489,.087,gold);
 // Rippled mantle, attached to the back rather than the arms
 k.bone=6;
 for(let i=-5;i<=5;i++){
  const x=i*.189;
  k.at(x,.889,-.76+.124*x*x,{rz:x*.42,rx:.15},q=>{
   q.box(.342,1.44,.148,.071,{c:solar?(i%2?'#531369':'#9f2077'):i%2?'#004432':'#00664a',gl:.16},1);
   q.at(0,-.68,0,t=>t.box(.34,.073,.157,.03,gold,1));
   if(Math.abs(i)===5)q.at(Math.sign(i)*.129,0,0,t=>t.box(.043,1.396,.15,.02,gold));
  });
 }
 k.bone=0;
 disk(0,1.114,.444,.307,.122,gold);disk(0,1.114,.56,.257,.066,glass);
 ring(0,1.114,.627,.209,.019,cyan);
 // Pilot badge
 for(const s of[-1,1])box(s*.059,1.126,.653,.049,.245,.043,.016,shell,{rz:s*.46});
 box(0,1.083,.655,.141,.033,.04,.012,gold);
 k.bone=1;
 k.at(0,.545,.025,{s:1.09},q=>q.model('ali',{bones:[1],mask:0,mask2:0}));
 if(solar){
  ring(0,2.02,-.56,.937,.044,gold);
  ring(0,2.02,-.56,.866,.022,cyan);
  for(let i=-5;i<=5;i++){
   const a=i*.287;
   k.at(1.015*Math.sin(a),2.02+1.015*Math.cos(a),-.56,{rz:-a},q=>q.octa(.084,i%2?1.89:1.33,gold));
  }
 }
 // Open hood with an arched, embroidered edge wrapping around the headset
 const cloth={c:solar?'#7a218f':'#00674c',gl:.23},lining={c:solar?'#390c52':'#003727',gl:.19};
 box(0,2.094,-.208,1.39,1.197,1.038,.469,lining);
 for(const side of[-1,1]){
  const outline=[[0,2.566],[.28,2.538],[.516,2.36],[.648,2.119],[.69,1.883],[.695,1.633]];
  for(let i=0;i<outline.length-1;i++){
   const [x,y]=outline[i],[u,v]=outline[i+1],len=Math.hypot(u-x,v-y);
   k.at(side*(x+u)/2,(y+v)/2,-.029,{rz:-side*Math.atan2(y-v,u-x)},q=>{
    q.box(len+.128,.192,.928,.088,cloth,2);
    q.at(0,-.037,.455,t=>t.box(len+.035,.031,.04,.014,gold));
   });
  }
  disk(side*.707,1.951,.011,.17,.094,steel,{rz:-side*1.57});
  disk(side*.784,1.951,.011,.126,.035,gold,{rz:-side*1.57});
  disk(side*.815,1.951,.011,.081,.034,cyan,{rz:-side*1.57});
 }
 // Crown is fixed to the pilot's head, clear of the headphone cups.
 k.at(0,2.568,-.012,{rx:.07},q=>{
  q.lathe([[.355,0],[.426,.028],[.421,.174],[.371,.195],[.334,.166],[.339,0]],28,gold);
  q.at(0,.095,0,{rx:1.57},t=>t.torus(.42,.032,blue));
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,h=j===0?.39:j%2?.264:.318;
   q.at(Math.sin(a)*.382,.147,Math.cos(a)*.382,{ry:a,rx:.255},t=>{
    t.slab([[-.166,0],[0,h],[.166,0]],.085,gold,.014);
    t.at(0,h,.001,u=>u.ball(.045,cyan,10));
   });
  }
 });
 jewel(0,2.736,.442,.142,gold);jewel(0,2.741,.496,.098,blue);jewel(0,2.751,.541,.061,cyan);
 for(const s of[-1,1]){
  k.bone=s<0?2:3;
  const x=s*.94;
  box(s*.737,1.195,0,.357,.47,.463,.13,steel);
  box(x,1.31,0,.69,.504,.821,.147,shell,{rz:-s*.14});
  box(x,1.166,.016,.665,.105,.837,.048,gold,{rz:-s*.14});
  for(const j of[-1,0,1])box(x+.103*j,1.358,.411,.059,j?.108:.186,.03,.013,blue,{rz:-s*.14});
  box(x,.985,0,.391,.395,.419,.1,dark);
  // Coaxial woofer and shock-resistant speaker grille
  disk(x,.848,-.24,.367,.707,blue);
  disk(x,.848,.035,.39,.262,shell);
  disk(x,.848,.414,.378,.129,dark);
  ring(x,.848,.548,.317,.037,gold);
  disk(x,.848,.54,.274,.033,glass);
  ring(x,.848,.577,.219,.019,cyan);
  disk(x,.848,.57,.151,.057,steel);
  jewel(x,.848,.629,.108,cyan);
  k.bone=s<0?4:5;
  const l=s*.345;
  box(l,.469,0,.433,.488,.478,.087,dark);
  box(l,.458,.203,.405,.332,.216,.074,blue);
  box(l,.448,.32,.26,.071,.051,.022,gold);
  box(l,.103,.058,.606,.205,.831,.077,dark);
  box(l,.222,.073,.587,.24,.808,.105,shell);
  box(l,.18,.47,.35,.065,.043,.02,cyan);
  disk(l+s*.241,.25,0,.124,.072,gold,{rz:-s*1.57});
 }
 return {geo:k.build(),lum:.966,lum2:1};
}
// Five rigs with interchangeable headpieces and hero-specific equipment.
for(const u of Object.values(F.units)){
 const r=u.i%5,w=[.71,.45,.53,.62,.55][r];
 HEROES[u.id]=chassis(u.name,u.role,u.c,u.light,2.5,.6,r===0?.32:.237,1.13,w,1.33,{heavy:r===0,skate:r===1,hover:r===4,gait:r===0?.9:1.1});
}
HERO_IDS.push(...F.ids);
function forgeBody(u){
 const k=new Kit(),i=u.i,r=i%5,frame=HEROES[u.id],w=frame.piv.armR[0],sides=[-1,1];
 const paint={c:u.c,k:1,gl:.8},ink={c:'#151e36',gl:.5},silver={c:'#d7edff',gl:.75},
 trim={c:i===0?'#e51430':u.light,k:.5,gl:.75},led={c:u.light,g:1,gl:.9},lens={c:'#060c21',gl:1};
 const box=(x,y,z,a,b,c,m,rz=0,rad=.063)=>k.at(x,y,z,{rz},q=>q.box(a,b,c,rad,m,rad>.12?3:1)),
 disc=(x,y,z,a,b,m,rz=0)=>k.at(x,y,z,rz?{rz}:{rx:Math.PI/2},q=>q.cyl(a,b,14,m,.012)),
 ball=(x,y,z,a,b,c,m)=>k.at(x,y,z,{s:[a,b,c]},q=>q.ball(1,m,12)),
 blade=(x,y,z,a,b,m,rz=0)=>k.at(x,y,z,{rz,s:[1,1,.52]},q=>q.octa(a,b/a,m)),
 ring=(x,y,z,a,m)=>k.at(x,y,z,q=>q.torus(a,.031,m,18));
 k.bone=0;
 box(0,.99,0,w*1.64,.75,.65,paint,0,.19);box(0,.673,0,w*1.55,.18,.61,ink);
 box(0,1.28,0,w*1.64,.11,.63,trim);
 box(0,1,-.353,.53,.59,.24,ink);box(0,1,-.48,.32,.31,.06,trim);
 disc(0,1,.295,.224,.093,ink);disc(0,1,.38,.17,.055,trim);disc(0,1,.43,.134,.027,lens);
 if(r===2){box(0,1,.466,.174,.059,.035,led);box(0,1,.466,.059,.174,.035,led)}
 else if(r===4)ring(0,1,.459,.086,led);
 else blade(0,1,.47,.079,.113,led);
 for(const s of sides){
  if(r===1||i===15||i===14)blade(.54*s,1.31,-.33,.153,.55,trim,-s*.78);
  if(r===2||i===0){box(s*.385,1.21,-.32,.17,.716,.213,ink);box(s*.385,1.43,-.32,.196,.146,.24,trim)}
  if(r===3)box(s*.484,1.25,-.34,.24,.64,.3,silver);
 }
 k.bone=1;
 const hw=[1.03,.87,1.08,.98,1][r],y=1.69;
 box(0,y,0,hw,.734,.82,paint,0,.241);
 box(0,y,.28,hw*.938,.565,.372,ink,0,.173);
 box(0,y,.371,hw*.854,.466,.248,lens,0,.121);
 for(const s of sides){
  disc(s*(hw*.5-.039),y,0,.186,.122,ink,-s*1.57);
  disc(s*(hw*.5+.068),y,0,.131,.064,trim,-s*1.57);
  if(r===0)box(s*.182,y,.501,.204,.074,.034,led,s*.33);
  else if(r===3){if(s<0)box(0,y,.506,.57,.066,.035,led);else ring(.174,y,.519,.125,trim)}
  else ball(s*.17,y,.5,.052,.109,.03,led);
 }
 switch(i){
 case 0:for(const s of sides)blade(s*.425,2.043,0,.145,.337,trim,-s*.47);break;
 case 1:blade(0,2.151,.07,.163,.347,trim,-.42);break;
 case 2:for(let j=-2;j<=2;j++)ball(j*.14,2.238-.038*j*j,0,.087,.162,.096,trim);break;
 case 3:box(0,2.026,.24,.98,.087,.586,silver);disc(0,2.148,.045,.145,.31,ink);disc(0,2.148,.36,.102,.038,led);break;
 case 4:blade(0,2.077,-.13,.179,.337,silver);for(const s of sides)blade(s*.592,1.84,0,.136,.265,trim,-s*.91);break;
 case 5:box(0,2.011,0,1.163,.221,.929,ink);box(0,2.131,0,.45,.146,.875,trim);break;
 case 6:for(const s of sides)blade(s*.42,1.981,-.12,.128,.352,silver,-s*.89);break;
 case 7:for(const s of sides){ball(s*.122,2.196,0,.146,.149,.094,trim);ball(s*.28,2.086,0,.111,.116,.083,trim)}break;
 case 8:box(.185,2.13,0,.051,.31,.061,ink,-.43);blade(.247,2.282,0,.109,.16,led);break;
 case 9:ring(0,1.837,-.259,.657,trim);ball(.482,2.283,-.246,.11,.11,.11,led);break;
 case 10:for(const s of sides)box(s*.432,2.003,.014,.255,.383,.587,silver,-s*.31);break;
 case 11:for(const s of sides){box(s*.26,2.164,0,.038,.402,.046,ink,-s*.24);ball(s*.309,2.36,0,.083,.083,.083,led)}break;
 case 12:k.at(0,2.231,0,{rx:1.57},q=>q.torus(.397,.047,led));break;
 case 13:for(let j=-1;j<=1;j++)box(j*.299,2.075,0,.196,.249,.568,silver);break;
 case 14:for(let j=-1;j<=1;j++)blade(.235*j,2.106,0,.137,j?.222:.363,j?trim:silver,-j*.46);break;
 case 15:blade(0,1.531,.52,.104,.154,trim);for(const s of sides)box(s*.32,1.946,.351,.54,.106,.18,paint,s*.33);break;
 case 16:for(let j=-1;j<=1;j++)blade(j*.16,2.119,-.04,.083,.254,trim,-.65);break;
 case 17:for(const s of sides){ring(s*.597,1.808,0,.186,trim);ball(s*.597,1.808,0,.09,.09,.09,led)}break;
 case 18:box(0,2.03,0,.14,.17,.866,trim);for(const s of sides)box(s*.315,2.108,0,.06,.327,.075,ink);break;
 case 19:disc(0,1.859,-.51,.61,.057,ink);ring(0,1.859,-.45,.607,led);break
 }
 for(const s of sides){
  const x=s*(w+.073),l=s*frame.piv.legR[0];
  k.bone=s<0?2:3;
  ball(w*s,1.12,0,.181,.181,.181,ink);
  box(x,1.144,0,r===0?.486:.32,.306,.514,paint,-s*.18,.122);
  box(x,1.124,.252,.237,.065,.043,trim,-s*.18);
  box(x,.883,0,.226,.41,.26,ink);
  if(r===0){
   box(x,.706,.115,.461,.425,.55,paint,0,.126);
   for(let j=-1;j<=1;j++)blade(x+j*.128,.599,.419,.057,i===0||i===15?.242:.131,trim,j*.14);
  }else if(r===3){
   const size=i===18?.122:.189;
   for(const t of i===18?[-1,1]:[0]){
    disc(x+t*.117,.809,-.221,size,.697,ink);disc(x+t*.117,.809,.191,size+.018,.184,paint);
    disc(x+t*.117,.809,.463,size*.811,.063,trim);disc(x+t*.117,.809,.518,size*.551,.029,lens)
   }
  }else if(r===4){ring(x,.81,.148,.182,trim);blade(x,.81,.16,.102,.15,led)}
  else {box(x,.741,.08,.296,.272,.386,r===2?silver:paint);disc(x,.717,.251,.1,.071,trim)}
  k.bone=s<0?4:5;
  if(r===4){blade(l*.71,.381,0,.132,.226,paint);ball(l*.71,.151,0,.072,.081,.08,led)}
  else{
   box(l,.427,0,.257,.392,.29,ink);box(l,.357,.124,.302,.187,.207,trim);
   box(l,.141,.057,r===0?.48:.372,.24,.56,paint,0,.091);
   box(l,.077,.064,r===0?.51:.39,.117,.589,ink);
   if(r===1)disc(l,.181,-.411,.16,.169,led)
  }
 }
 return {geo:k.build(),lum:hex(u.c).reduce((n,c,i)=>n+c*[.3,.55,.15][i],0),lum2:.73}
}

/* ---------- season crew: layered armour and a theme for every robot ---------- */
function tools(k,c0,light){
 const u={c:c0,light},S=[-1,1],PI=Math.PI;
 const paint={c:u.c,k:1,gl:.86},dark={c:mixC(u.c,'#0b1030',.42),k:1,gl:.7},hi={c:mixC(u.c,'#ffffff',.3),k:1,gl:.92},
 ink={c:'#141b33',gl:.62},joint={c:'#46536f',gl:.85},metal={c:'#c3cfe2',gl:1},glass={c:'#050a1c',gl:1},
 trim={c:u.light,k:.5,gl:.9},deep={c:mixC(u.light,'#1a1440',.38),k:.5,gl:.8},led={c:u.light,g:1,gl:.9},white={c:'#ffffff',g:1};
 // rounded block that can taper (tx, tz) and lean (lz)
 const form=(x,y,z,w,h,d,rad,m,o={})=>{const q=new Kit();q.box(w,h,d,rad,{},rad>.1?3:Math.max(w,h,d)>.3&&rad>.04?2:1);const P=q.P;
  for(let j=0;j<P.length;j+=3){const t=P[j+1]/h*2;P[j]*=1+(o.tx||0)*t;P[j+2]=P[j+2]*(1+(o.tz||0)*t)+(o.lz||0)*t}
  k.at(x,y,z,o,K=>K.add(P,q.N,q.I,{ao:(a,b)=>.8+.2*(b/h+.5),...m}))},
 disc=(x,y,z,a,t,m,o={rx:PI/2})=>k.at(x,y,z,o,q=>q.cyl(a,t,a>.12?20:14,m,Math.min(.025,t/3))),
 ear=(s,x,y,z,a,t,m)=>disc(s*x,y,z,a,t,m,{rz:-s*PI/2}),
 oval=(x,y,z,a,b,c,m,o={})=>k.at(x,y,z,{...o,s:[a,b,c]},q=>q.ball(1,m,Math.max(a,b,c)>.1?14:9)),
 ring=(x,y,z,R,t,m,o={},arc)=>k.at(x,y,z,o,q=>q.geo(new THREE.TorusGeometry(R,t,t>.03?7:5,Math.max(12,Math.min(30,R*70|0)),arc),m)),
 bolt=(x,y,z,a=.026)=>k.at(x,y,z,{rx:PI/2},q=>q.lathe([[a,0],[a,.024],[a*.6,.03],[0,.03]],6,metal)),
 plate=(x,y,z,pts,t,m,o={},b=.018)=>k.at(x,y,z,o,q=>q.slab(pts,t,m,b)),
 spike=(x,y,z,a,h,m,o={},n=9)=>k.at(x,y,z,o,q=>q.lathe([[0,0],[a*.8,0],[a,h*.12],[a*.62,h*.55],[0,h]],n,m)),
 gem=(x,y,z,a,h,o={},n=6)=>k.at(x,y,z,o,q=>q.lathe([[a*.55,0],[a,h*.3],null,[a,h*.3],[a*.62,h*.74],null,[a*.62,h*.74],[0,h]],n,{flat:1,k:.5,gl:1,g:.28,cf:(X,Y)=>mixC(mixC(u.light,u.c,.35),'#ffffff',Math.max(0,Math.min(.85,Y/h)))})),
 // leaf or feather, root at the origin, pointing up
 leaf=(x,y,z,w,h,m,o={},t=.05,p=.42)=>plate(x,y,z,[[0,0],[w*.32,h*.1],[w*.5,h*p],[w*.36,h*.78],[0,h],[-w*.36,h*.78],[-w*.5,h*p],[-w*.32,h*.1]],t,m,o,.014),
 // horn: a tube that narrows along its path
 horn=(pts,a,b,m,n=22,rs=9)=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(cu,n,1,rs),P=[...g.attributes.position.array];for(let j=0;j<=n;j++){const c=cu.getPointAt(j/n),f=a+(b-a)*j/n;for(let q=0;q<=rs;q++){const o=(j*(rs+1)+q)*3;P[o]=c.x+(P[o]-c.x)*f;P[o+1]=c.y+(P[o+1]-c.y)*f;P[o+2]=c.z+(P[o+2]-c.z)*f}}k.add(P,g.attributes.normal.array,g.index.array,m)},
 rock=(x,y,z,a,m,o={})=>k.at(x,y,z,o,q=>{const g=new THREE.DodecahedronGeometry(a,0);q.geo(g,m)}),
 cloth=(y0,len,w0,w1,z,m1,m2,rag=.12)=>{const U=24,V=10,P=[],I=[];for(let j=0;j<=V;j++)for(let a=0;a<=U;a++){const e=a/U*2-1,v=j/V;P.push(e*(w0+(w1-w0)*v),y0-len*v+(j===V?(a%4===0?rag:a%2?.02:-.04):0),z-.18*v+.12*e*e*(1-v*.5)-.045*Math.cos(e*12)*v)}
  for(let j=0;j<V;j++)for(let a=0;a<U;a++){const n=j*(U+1)+a;I.push(n,n+1,n+U+1,n+1,n+U+2,n+U+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=[...g.attributes.normal.array];
  k.add(P,N,I,m1);k.add(P.map((v,j)=>j%3===2?v-.018:v),N.map(v=>-v),I.flatMap((v,j)=>j%3?[]:[I[j],I[j+2],I[j+1]]),m2)};

 return {S,PI,paint,dark,hi,ink,joint,metal,glass,trim,deep,led,white,form,disc,ear,oval,ring,bolt,plate,spike,gem,leaf,horn,rock,cloth}
}
function mech(u){
 const k=new Kit(),i=u.i,r=i%5,frame=HEROES[u.id],W=frame.piv.armR[0],hx=frame.piv.legR[0]||.237;
 const {S,PI,paint,dark,hi,ink,joint,metal,glass,trim,deep,led,white,form,disc,ear,oval,ring,bolt,plate,spike,gem,leaf,horn,rock,cloth}=tools(k,u.c,u.light);
 /* torso */
 k.bone=0;
 if(r===4){ // hover pod
  k.at(0,.2,0,q=>q.lathe([[0,0],[.1,.02],[.2,.12],[.27,.3],[.36,.44],[.36,.52],[.2,.56]],28,{...paint,ao:(x,y)=>.7+y*.55}));
  ring(0,.24,0,.13,.03,led,{rx:PI/2});ring(0,.36,0,.245,.026,trim,{rx:PI/2});ring(0,.12,0,.2,.018,led,{rx:PI/2});ring(0,.02,0,.13,.013,led,{rx:PI/2});
  for(let j=0;j<6;j++){const a=j/6*PI*2;k.at(0,.5,0,{ry:a},q=>q.at(0,0,.3,{rx:.38},t=>t.box(.17,.3,.05,.022,j%2?dark:hi)))}
 }else{
  form(0,.63,0,.5,.2,.42,.08,dark,{tx:.1});for(let j=0;j<3;j++)ring(0,.755+j*.052,0,.235+j*.012,.036,j%2?joint:ink,{rx:PI/2});
  form(0,.7,0,W*1.4,.1,.5,.045,ink);for(const s of S){form(s*W*.55,.67,.15,.15,.17,.2,.045,deep);bolt(s*W*.55,.67,.26,.02)}
  form(0,.69,.25,.2,.15,.07,.03,trim);form(0,.69,.292,.1,.06,.02,.01,led)
 }
 const cw=W*(r===0?1.74:1.6);
 form(0,1.06,0,cw,.55,.62,.2,paint,{tx:.13,tz:.05});
 form(0,.86,.235,cw*.6,.17,.16,.055,dark,{tx:.12});for(let j=-1;j<=1;j++)form(j*.105,.86,.317,.062,.075,.025,.011,j?ink:led);
 for(const s of S){
  form(s*cw*.255,1.16,.29,cw*.4,.25,.13,.055,hi,{rz:s*.13,ry:s*.13,tx:.08});form(s*cw*.29,1.285,.245,cw*.3,.045,.17,.018,trim,{rz:s*.13,ry:s*.13});
  bolt(s*cw*.4,1.2,.35);bolt(s*cw*.36,1.06,.345,.02);
  for(let j=0;j<3;j++)form(s*cw*.485,.95+j*.075,.02,.03,.032,.3,.012,ink)
 }
 disc(0,1.09,.29,.2,.09,ink);ring(0,1.09,.385,.168,.026,trim);disc(0,1.09,.37,.135,.03,glass);
 for(let j=0;j<8;j++){const a=j/8*PI*2+.39;bolt(Math.sin(a)*.198,1.09+Math.cos(a)*.198,.372,.012)}
 ring(0,1.345,0,.27,.055,ink,{rx:PI/2});ring(0,1.36,0,.3,.028,trim,{rx:PI/2});
 // back pack
 form(0,1.1,-.37,.58,.48,.2,.08,dark,{tx:.08});form(0,1.16,-.475,.3,.22,.05,.03,ink);for(let j=0;j<3;j++)form(0,1.1+j*.06,-.505,.22,.024,.02,.009,led);
 for(const s of S)k.at(s*.2,.86,-.4,{rx:PI-.25},q=>{q.lathe([[.05,-.05],[.075,0],[.095,.13],[.075,.14],[.05,.03],[0,.02]],18,joint);q.at(0,.05,0,t=>t.ball(.055,led,10))});

 /* head */
 k.bone=1;
 const hw=[1.04,.92,1.02,.98,1][r],hh=[.7,.7,.76,.7,.76][r],y=1.72,hr=[.2,.27,.31,.2,.33][r];
 k.at(0,1.33,0,q=>q.cyl(.16,.12,20,joint,.02));
 form(0,y,-.02,hw,hh,.82,hr,paint,{tx:[.03,-.07,-.03,.02,-.06][r]});
 form(0,y-.02,.27,hw*.9,hh*.76,.36,Math.min(hr,.2),ink);form(0,y-.02,.335,hw*.83,hh*.65,.28,Math.min(hr,.17),glass);
 form(0,y+hh*.41,.2,hw*.8,.085,.4,.04,hi,{rx:.12});form(0,y-hh*.46,.22,hw*.56,.12,.36,.05,dark,{tx:.1});for(const s of S)form(s*.08,y-hh*.46,.405,.1,.03,.02,.01,j_(s));
 function j_(){return led}
 form(0,y+hh*.46,-.12,.15,.08,.56,.035,trim);
 for(const s of S){
  form(s*hw*.44,y-hh*.27,.29,.12,.19,.26,.045,paint,{rz:s*.2});
  ear(s,hw*.5-.05,y,-.02,.215,.11,ink);ear(s,hw*.5+.05,y,-.02,.175,.05,paint);ear(s,hw*.5+.085,y,-.02,.125,.035,trim);ear(s,hw*.5+.105,y,-.02,.075,.03,led);
  ring(s*(hw*.5+.1),y,-.02,.15,.014,metal,{ry:PI/2});
 }
 const ez=.487,eye=(x,a,b,o={})=>{oval(x,y-.01,ez,a,b,.022,led,o);oval(x+a*.32,y+b*.4,ez+.016,a*.26,b*.2,.01,white)};
 if(r===0)for(const s of S)plate(s*.2,y+.01,ez-.012,[[-.12*s,-.07],[.1*s,-.05],[.13*s,.09],[-.12*s,0]],.035,led,{},.01);
 else if(r===3){form(-.15,y,ez-.005,.25,.05,.025,.012,led);ring(.185,y,ez+.02,.125,.026,trim);ring(.185,y,ez+.025,.085,.012,led);oval(.185,y,ez,.04,.04,.03,led);for(let j=0;j<4;j++)k.at(.185,y,ez+.02,{rz:j*PI/2},q=>q.at(0,.135,0,t=>t.box(.016,.05,.02,.006,led,1)))}
 else if(i===7||i===12||i===17)for(const s of S)ring(s*.19,y-.035,ez,.082,.026,led,{},PI);
 else if(r===1)for(const s of S)eye(s*.17,.06,.12,{rz:-s*.16});
 else if(r===4)for(const s of S){ring(s*.185,y,ez,.085,.02,led);oval(s*.185,y,ez,.042,.055,.02,led)}
 else for(const s of S)eye(s*.18,.066,.125);
 if(r!==0&&r!==3)for(const s of S)for(let j=0;j<2;j++)form(s*(.3+j*.045),y-.15,ez-.02,.022,.045,.016,.007,led,{rz:-s*.3});

 /* arms */
 for(const s of S){
  k.bone=s<0?2:3;const x=s*(W+.1),big=r===0;
  oval(s*W,1.13,0,.17,.17,.17,ink);ring(s*W*1.03,1.13,0,.16,.03,joint,{ry:PI/2});
  form(x,1.2,0,big?.52:.38,.29,big?.6:.52,.13,paint,{rz:-s*.2,tx:-.1});form(x+s*.02,1.085,0,big?.53:.39,.055,big?.62:.54,.025,trim,{rz:-s*.2});form(x-s*.02,1.325,0,big?.3:.22,.07,.32,.03,hi,{rz:-s*.2});
  for(const z of S)bolt(x,1.2,z*.0+.27+(big?.04:0),.024);form(x+s*.1,1.19,.262+(big?.04:0),.1,.05,.03,.012,led,{rz:-s*.2});
  if(r===4){ // floating gyroscope hand
   oval(x,.8,.1,.105,.105,.105,led);ring(x,.8,.1,.19,.028,trim);ring(x,.8,.1,.165,.02,metal,{ry:PI/2});ring(x,.8,.1,.215,.015,paint,{rx:PI/2});
   for(let j=0;j<3;j++)k.at(x,.8,.1,{rz:j*PI*2/3},q=>q.at(0,.23,0,t=>{t.box(.09,.13,.13,.03,paint,3);t.at(0,.03,.066,v=>v.box(.04,.05,.015,.005,led,1))}));
   k.at(x,1.0,.02,q=>q.lathe([[.05,-.08],[.11,.02],[.12,.1],[0,.1]],16,ink));continue
  }
  k.at(x,.9,0,q=>q.cyl(.1,.2,16,joint,.02));oval(x,.93,0,.125,.115,.13,ink);
  if(r===3){ // arm cannon
   const twin=i===18,R=twin?.12:i===8||i===13?.215:.185;
   form(x,.84,-.12,.32,.27,.34,.09,paint);form(x,.99,-.12,.2,.05,.26,.02,trim);
   for(const t of twin?S:[0])k.at(x+t*.125,.81,-.08,{rx:PI/2},q=>{
    q.lathe([[0,-.14],[R*.8,-.14],[R,-.08],[R,.14],null,[R,.14],[R*.8,.17],[R*.8,.32],null,[R*.8,.32],[R*1.05,.35],[R*1.05,.5],[R*.95,.54],[R*.72,.54],[R*.66,.42],[0,.4]],26,{...paint,k:1,cf:(X,Y)=>Y>.15&&Y<.34?'#46536f':u.c});
    for(const h of[.2,.25,.3])q.at(0,h,0,{rx:PI/2},t=>t.torus(R*.82,.014,led,26));q.at(0,.51,0,{rx:PI/2},t=>t.torus(R*.9,.026,trim,28));q.at(0,.41,0,t=>t.cyl(R*.6,.03,22,led,.01));
    for(let j=0;j<4;j++)q.at(0,.42,0,{ry:j*PI/2+.78},t=>t.at(0,0,R*1.05,v=>v.box(.06,.13,.03,.01,metal,1)))});
   continue
  }
  const fw=big?.44:.3,fh=big?.4:.32,fd=big?.5:.36,fy=big?.74:.76;
  form(x,fy,.07,fw,fh,fd,.11,paint,{tx:-.1});form(x,fy+fh*.5,.06,fw*.86,.06,fd*.86,.025,trim);form(x,fy-fh*.42,.07,fw*1.03,.07,fd*1.03,.03,dark);
  form(x+s*fw*.48,fy,.07,.04,fh*.5,fd*.42,.014,ink);form(x+s*fw*.505,fy,.07,.025,fh*.34,.045,.01,led);form(x,fy+.03,.07+fd*.49,fw*.5,fh*.4,.045,.018,hi);
  const py=fy-fh*.5-.07,f=big?1.35:1;form(x,py,.1,.22*f,.15*f,.23*f,.06,ink);
  for(let j=-1;j<=1;j++){form(x+j*.075*f,py-.02,.225*f,.062*f,.1*f,.09*f,.025,joint);form(x+j*.075*f,py-.085*f,.2*f,.056*f,.06*f,.1*f,.022,ink)}form(x-s*.12*f,py,.17*f,.06*f,.09*f,.1*f,.024,joint,{rz:s*.4});
  if(big)for(let j=-1;j<=1;j++)form(x+j*.1,py+.06,.33,.085,.09,.07,.025,trim);
 }
 /* legs */
 if(r!==4)for(const s of S){
  k.bone=s<0?4:5;const l=s*hx,b=r===0?1.2:1;
  k.at(l,.4,0,q=>q.cyl(.1*b,.2,18,joint,.02));oval(l,.57,0,.13*b,.11,.14*b,ink);oval(l,.42,.01,.115*b,.1,.12*b,ink);form(l,.425,.12,.19*b,.16,.09,.04,trim,{tx:.12});
  form(l,.275,.0,.27*b,.24,.32*b,.09,paint,{tx:.1});form(l,.28,.16*b,.1*b,.15,.035,.014,hi);form(l+s*.135*b,.275,.0,.025,.12,.045,.01,led);
  form(l,.17,.0,.3*b,.05,.36*b,.022,ink);form(l,.105,.075,.36*b,.17,.56*b,.08,paint,{tx:-.1});form(l,.105,.29*b,.32*b,.14,.17,.06,hi);form(l,.03,.075,.39*b,.06,.6*b,.026,ink);
  for(let j=-2;j<=2;j++)form(l,.015,.075+j*.11*b,.41*b,.032,.045,.012,joint);form(l,.17,.21*b,.16*b,.03,.14,.012,trim,{rx:.35});
  if(r===1){for(const z of[-.1,.24])for(const q of S)disc(l+q*.16,.075,z,.085,.045,q===s?trim:joint,{rz:-q*PI/2});k.at(l,.24,-.2,{rx:-PI*.62},q=>{q.lathe([[.05,0],[.09,.02],[.1,.14],[.08,.15],[.06,.05],[0,.04]],16,joint);q.at(0,.08,0,t=>t.ball(.05,led,10))});leaf(l+s*.17,.26,-.08,.13,.32,trim,{rx:-.9,rz:-s*.25},.03)}
 }

 /* themes */
 k.bone=0;const cz=.425,top=y+hh*.5;
 const cross=(a=.2,b=.062)=>{form(0,1.09,cz-.005,a,b,.03,.012,led);form(0,1.09,cz-.005,b,a,.03,.012,led)};
 const BLT=BOLT;
 switch(i){
 case 1:{ // Volt
  k.at(0,1.09,cz,{s:[.1,.1,1]},q=>q.slab(BLT,.04,led,.008));
  for(const s of S){k.bone=0;for(let j=0;j<2;j++)k.at(s*(.46+j*.17),1.42-j*.26,-.42,{rz:-s*(.75+j*.45),ry:s*.25,s:[s*.3-s*j*.06,.44-j*.1,1]},q=>q.slab(BLT,.06,j?deep:trim,.012));
   k.bone=1;k.at(s*.4,top+.08,-.1,{rz:-s*.42,s:[s*.17,.3,1]},q=>q.slab(BLT,.07,trim,.014));
   k.bone=s<0?2:3;const x=s*(W+.1);k.at(x,1.36,-.02,q=>{for(let j=0;j<4;j++)q.at(0,j*.052,0,{rx:PI/2},t=>t.torus(.1-j*.014,.022,j%2?joint:trim,22));q.at(0,.25,0,t=>t.ball(.06,led,14))})}
  k.bone=1;k.at(0,top+.27,.02,{rz:-.1,s:[.2,.34,1]},q=>q.slab(BLT,.1,trim,.02));break}
 case 2:{ // Lotus
  oval(0,1.09,cz,.045,.045,.03,led);for(let j=0;j<6;j++)k.at(0,1.09,cz,{rz:j*PI/3},q=>q.at(0,.078,0,{s:[.034,.055,.016]},t=>t.ball(1,led,10)));
  for(let j=0;j<10;j++)k.at(0,1.36,0,{ry:j*PI/5},q=>q.at(0,.02,.22,{rx:2.0},t=>t.slab([[0,0],[.1,.08],[.13,.2],[0,.36],[-.13,.2],[-.1,.08]],.035,j%2?trim:hi,.012)));
  for(let j=0;j<8;j++)k.at(0,.76,0,{ry:j*PI/4+.39},q=>q.at(0,0,.25,{rx:2.45},t=>t.slab([[0,0],[.13,.1],[.15,.22],[0,.4],[-.15,.22],[-.13,.1]],.035,j%2?hi:trim,.012)));
  k.bone=1;for(const [n,R,a,h,m] of[[9,.4,1.0,.42,hi],[7,.26,.55,.46,trim],[5,.14,.2,.46,hi]])for(let j=0;j<n;j++)k.at(0,top-.06,-.02,{ry:j/n*PI*2+R*3},q=>q.at(0,0,R*.6,{rx:a},t=>t.slab([[0,0],[.1,.08],[.13,h*.5],[0,h],[-.13,h*.5],[-.1,.08]],.04,m,.013)));
  oval(0,top+.2,-.02,.09,.1,.09,led);
  for(const s of S){k.bone=s<0?2:3;for(let j=-1;j<=1;j++)leaf(s*(W+.13),1.28,j*.14,.17,.34,j?hi:trim,{rz:-s*(1.0+Math.abs(j)*.2),rx:j*.35},.035)}break}
 case 3:{ // Scope
  ring(0,1.09,cz,.075,.014,led);for(let j=0;j<4;j++)k.at(0,1.09,cz,{rz:j*PI/2},q=>q.at(0,.085,0,t=>t.box(.018,.06,.02,.006,led,1)));
  k.bone=1;k.at(0,top-.1,-.02,q=>q.lathe([[.5,0],[.5,.07],[.42,.2],[.2,.26],[0,.27]],28,{...dark,sx:.98,sz:.86}));form(0,top-.05,.42,.72,.05,.4,.022,trim,{rx:.16});form(0,top+.05,.36,.26,.12,.05,.02,trim);k.at(0,top+.05,.395,{s:[1,1,.4]},q=>q.octa(.045,1.3,led));
  k.at(.46,top-.02,-.2,{rx:PI/2},q=>{q.lathe([[0,0],[.11,0],[.13,.04],[.13,.26],null,[.13,.26],[.1,.29],[.1,.46],null,[.1,.46],[.14,.5],[.14,.62],[.11,.63],[.1,.56],[0,.55]],24,{...paint,cf:(X,Y)=>Y>.27&&Y<.48?'#46536f':u.c});q.at(0,.56,0,t=>t.cyl(.095,.03,22,led,.01));q.at(0,.6,0,{rx:PI/2},t=>t.torus(.125,.02,trim,24))});form(.46,top-.17,-.05,.09,.16,.14,.03,joint);
  k.bone=0;for(const s of S){k.at(s*.22,1.0,-.52,q=>{q.cyl(.1,.5,18,joint,.03);for(const h of[.1,.25,.4])q.at(0,h,0,{rx:PI/2},t=>t.torus(.102,.018,trim,20));q.at(0,.5,0,t=>t.ball(.06,led,10))})}break}
 case 4:{ // Tide
  for(let j=0;j<3;j++)ring(0,1.05+j*.05,cz,.085-j*.022,.013,led,{},PI);
  k.bone=1;const fin=(x,Y,z,f,m,o)=>plate(x,Y,z,[[-.3*f,0],[.26*f,0],[.12*f,.2*f],[-.04*f,.42*f],[-.27*f,.62*f],[-.2*f,.3*f]],.075,m,o,.02);
  fin(0,top-.06,-.08,1.05,trim,{ry:-PI/2});fin(0,top-.05,-.08,.72,hi,{ry:-PI/2});
  for(const s of S){for(let j=0;j<3;j++)leaf(s*(hw*.5+.04),y+.02-j*.1,-.16,.16,.5-j*.09,j%2?hi:trim,{rz:-s*(.95+j*.36),ry:s*.45},.035,.35);k.bone=s<0?2:3;leaf(s*(W+.24),1.18,-.06,.24,.46,trim,{rz:-s*1.15,ry:s*.5},.04,.35);k.bone=1}
  k.bone=0;for(let j=0;j<6;j++){const a=j/6*PI*2+.5,sx=Math.sin(a),sz=Math.cos(a);k.tube([[sx*.24,.46,sz*.24],[sx*.42,.3,sz*.42],[sx*.36,.1,sz*.36],[sx*.5,-.02,sz*.5],[sx*.6,.08,sz*.6]],.042,j%2?paint:trim,18,9);oval(sx*.6,.09,sz*.6,.055,.055,.055,led)}break}
 case 5:{ // Atlas
  k.at(0,1.09,cz,{s:[1,1,.4]},q=>q.octa(.085,1.25,led));
  const peak=(x,Y,z,a,h,o={})=>k.at(x,Y,z,o,q=>q.lathe([[a,0],[a*.72,h*.36],null,[a*.72,h*.36],[a*.4,h*.68],null,[a*.4,h*.68],[0,h]],6,{flat:1,gl:.6,cf:(X,T)=>T>h*.6?'#ffffff':T>h*.34?'#9c7f6b':'#6e5650'}));
  k.bone=1;form(0,top+.0,-.02,hw*1.1,.17,.94,.07,dark);form(0,top+.1,-.02,hw*.8,.1,.7,.045,paint);form(0,top+.12,.33,.32,.12,.1,.035,trim);for(const s of S){form(s*.42,top+.03,.42,.16,.1,.08,.03,trim);bolt(s*.42,top+.03,.465,.028);form(s*hw*.53,y-.05,.13,.1,.52,.3,.04,dark)}peak(0,top+.13,-.12,.2,.4);peak(.22,top+.12,-.18,.14,.26);peak(-.22,top+.12,-.16,.15,.3);
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.12);peak(x,1.32,-.05,.24,.48,{rz:-s*.2});peak(x+s*.17,1.27,.12,.15,.3,{rz:-s*.42});peak(x+s*.1,1.27,-.24,.15,.32,{rz:-s*.35});for(const z of S)k.at(x+s*.2,.84,.07+z*.17,q=>{q.cyl(.035,.24,12,metal,.01);q.at(0,-.06,0,t=>t.cyl(.055,.14,12,joint,.01))})}break}
 case 6:{ // Jet
  plate(0,1.03,cz-.01,[[0,.17],[.05,.06],[.16,0],[.05,-.01],[.03,-.05],[-.03,-.05],[-.05,-.01],[-.16,0],[-.05,.06]],.03,led,{},.008);
  k.bone=1;form(0,top-.03,.3,.7,.07,.22,.03,ink);for(const s of S){k.at(s*.17,top+.0,.38,{rx:PI/2-.35},q=>{q.cyl(.145,.09,24,trim,.03);q.at(0,.075,0,t=>t.cyl(.11,.035,22,{c:'#1b63a8',gl:1},.012));q.at(-.035,.115,-.03,{s:[.04,.006,.02]},t=>t.ball(1,white,8))})}
  for(const s of S)leaf(s*.43,top-.08,-.2,.2,.44,trim,{rz:-s*.72,rx:-.35},.05,.3);
  k.bone=0;for(const s of S){plate(s*.3,1.2,-.45,[[0,.14],[s*.75,-.22],[s*.8,-.42],[s*.52,-.34],[0,-.18]],.06,hi,{ry:s*.25,rx:.1});plate(s*.3,1.2,-.43,[[s*.5,-.08],[s*.76,-.2],[s*.8,-.38],[s*.56,-.3]],.075,trim,{ry:s*.25,rx:.1});
   k.at(s*.62,1.02,-.62,{rx:PI/2},q=>{q.lathe([[.06,0],[.1,.03],[.125,.18],[.125,.36],[.1,.44],[.07,.44],[.06,.36],[0,.34]],22,paint);q.at(0,.36,0,t=>t.cyl(.07,.03,18,led,.01));q.at(0,.0,0,t=>t.ball(.06,led,12));q.at(0,.42,0,{rx:PI/2},t=>t.torus(.1,.02,metal,22))})}
  ring(0,1.35,0,.33,.075,trim,{rx:PI/2});k.tube([[.18,1.33,-.25],[.34,1.3,-.5],[.3,1.12,-.72],[.42,1.05,-.92]],.06,trim,18,9);break}
 case 7:{ // Clover
  const heart=(f)=>[[0,0],[.13*f,.1*f],[.2*f,.24*f],[.14*f,.35*f],[.06*f,.35*f],[0,.23*f],[-.06*f,.35*f],[-.14*f,.35*f],[-.2*f,.24*f],[-.13*f,.1*f]];
  for(let j=0;j<4;j++)plate(0,1.09,cz,heart(.34),.025,led,{rz:j*PI/2+PI/4},.006);
  k.bone=1;k.tube([[0,top-.05,0],[.03,top+.12,.02],[-.02,top+.4,.02]],.04,dark,12,9);for(let j=0;j<4;j++){k.at(-.02,top+.42,.04,{rx:-.32,rz:j*PI/2+PI/4+.12},q=>{q.slab(heart(1.3),.08,hi,.022);q.at(0,.02,.046,t=>t.slab(heart(.8),.02,trim,.006))})}k.at(-.02,top+.42,.1,q=>q.ball(.06,led,12));
  for(const s of S){leaf(s*.42,top-.12,.05,.2,.4,paint,{rz:-s*1.05,rx:.2},.045);leaf(s*.44,top-.16,-.15,.17,.32,hi,{rz:-s*1.35},.04)}
  k.bone=0;k.tube([[-.42,.8,.2],[-.2,.92,.37],[.02,.86,.38],[.3,.95,.33],[.46,1.12,.18],[.36,1.3,.05]],.026,deep,26,8);for(const [a,b,c,o] of[[-.3,.88,.33,.6],[.2,.9,.38,-.5],[.42,1.03,.26,-1]])leaf(a,b,c,.1,.17,hi,{rz:o,rx:.3},.025);
  for(const s of S){k.bone=s<0?2:3;for(let j=0;j<3;j++)plate(s*(W+.12),1.31,.0,heart(.8),.05,j===1?trim:hi,{ry:j*PI*2/3,rx:1.0},.014)}break}
 case 8:{ // Fuse
  k.at(0,1.09,cz,q=>{for(let j=0;j<8;j++)q.at(0,0,0,{rz:j*PI/4},t=>t.slab([[-.026,.02],[.026,.02],[0,j%2?.075:.115]],.03,led,.006))});
  const hz=(x,Y,z,w,o)=>{form(x,Y,z,w,.09,.03,.012,ink,o);const n=Math.round(w/.08);for(let j=0;j<n;j++)k.at(x,Y,z,o,q=>q.at((j+.5)/n*w-w/2,0,.017,{rz:-.5},t=>t.box(.03,.075,.012,.004,trim,1)))};
  for(const s of S)hz(s*cw*.25,1.05,.36,cw*.3,{rz:s*.13,ry:s*.13});
  for(let j=-1;j<=1;j++)k.at(j*.17,.96,-.56,q=>{q.cyl(.085,.44,18,{c:'#e8412a',k:0,gl:.7},.02);for(const h of[.08,.32])q.at(0,h,0,q2=>q2.cyl(.09,.05,18,trim,.01));q.at(0,.44,0,t=>t.cyl(.02,.1,8,{c:'#e9d9b8'},.005));q.at(0,.56,0,t=>t.ball(.035,led,8))});
  k.bone=1;k.at(0,top-.06,-.02,q=>{q.lathe([[.36,0],[.34,.08],[.2,.11],null,[.2,.11],[.2,.22],[.16,.24],[0,.24]],26,dark);q.at(0,.17,0,{rx:PI/2},t=>t.torus(.2,.024,trim,26))});k.tube([[0,top+.16,-.02],[.02,top+.3,-.02],[.15,top+.4,0],[.28,top+.36,.03]],.032,{c:'#e9d9b8',gl:.3},18,8);
  k.at(.3,top+.37,.04,q=>{q.ball(.075,led,12);for(let j=0;j<9;j++)q.at(0,0,0,{rz:j*.698,rx:j%2*.5},t=>t.at(0,.05,0,v=>v.lathe([[.026,0],[0,j%2?.13:.2]],6,led)))});break}
 case 9:{ // Orbit
  oval(0,1.09,cz,.06,.06,.03,led);ring(0,1.09,cz+.01,.1,.013,led,{rx:1.1,rz:.3});
  k.bone=1;k.at(0,y+.12,-.02,{rz:.36,rx:.16},q=>{for(const [a,b,m] of[[.74,.82,hi],[.84,.94,trim],[.96,.99,led]])q.lathe([[a,-.014],[b,-.014],null,[b,-.014],[b,.014],null,[b,.014],[a,.014],null,[a,.014],[a,-.014]],44,m);
   for(const [an,R,s,m] of[[.5,.9,.12,trim],[2.6,.9,.085,hi],[4.3,.9,.065,led]])q.at(Math.sin(an)*R,.05,Math.cos(an)*R,t=>{t.ball(s,m,18);for(let j=0;j<3;j++)t.at(0,0,0,{ry:j*2.1,rx:.3-j*.5},v=>v.at(0,0,s*.96,{rx:PI/2},w=>w.cyl(s*.24,.012,10,deep,.004)))})});
  for(const [a,b,c] of[[-.3,.2,.13],[.05,.27,.1],[.26,.16,.12]])k.at(a,top+b-.12,.1,{s:[1,1,.4]},q=>{q.octa(c*.42,1.7,led);q.at(0,0,0,{rz:PI/2},t=>t.octa(c*.34,1.7,led))});break}
 case 10:{ // Rumble
  k.at(0,1.09,cz,q=>{for(let j=0;j<3;j++)q.at((j-1)*.055,(j-1)*-.03,0,{rz:-.5},t=>t.box(.03,.16,.03,.01,led,1))});
  k.bone=1;for(const s of S){const P=[];for(let j=0;j<=12;j++){const t=j/12,a=2.2-t*5.3,R=.3-.13*t;P.push([s*(.4+t*.42),y+.12+Math.sin(a)*R,-.1+Math.cos(a)*-R*-1])}horn(P,.145,.02,trim,30,10);for(let j=1;j<9;j++){const t=j/12,a=2.2-t*5.3,R=.3-.13*t,f=.145-.125*t;k.at(s*(.4+t*.42),y+.12+Math.sin(a)*R,-.1+Math.cos(a)*R,{rx:-a},q=>q.torus(f*1.03,.014,deep,12))}ear(s,.38,y+.33,-.27,.15,.1,dark)}
  form(0,top-.02,.1,.46,.12,.5,.05,dark);form(0,top+.03,.2,.2,.1,.3,.04,trim);ring(0,y-.23,.52,.075,.018,trim);
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.12);for(const [a,b,c,f] of[[0,1.37,.0,.2],[.16,1.27,.2,.13],[.17,1.27,-.2,.14],[.02,1.33,.23,.11]])rock(x+s*a,b,c,f,{c:'#7f695b',gl:.4},{ry:a*9,rz:c*4});for(let j=0;j<3;j++)form(x+s*(j-1)*.11,1.43-Math.abs(j-1)*.04,.13,.035,.05,.12,.012,led,{rz:s*(j-1)*.4})}break}
 case 11:{ // Wisp
  k.at(0,1.09,cz,q=>q.slab([[0,.13],[.06,.03],[.075,-.05],[0,-.11],[-.075,-.05],[-.05,.03]],.03,led,.01));
  for(const s of S)for(const [Y,a,w,h,m] of[[1.3,.95,.42,.98,hi],[1.06,1.85,.34,.66,trim]]){leaf(s*.17,Y,-.46,w,h,m,{rz:-s*a,ry:s*.35},.045,.62);leaf(s*.2,Y,-.43,w*.62,h*.82,led,{rz:-s*a,ry:s*.35},.045,.62);oval(s*(.17+Math.sin(a)*h*.66),Y+Math.cos(a)*h*.66,-.52+.1,.07,.07,.03,white)}
  for(let j=0;j<14;j++){const a=j/14*PI*2;oval(Math.sin(a)*.32,1.36,Math.cos(a)*.27,.1,.085,.095,{c:'#f4fdff',gl:.2})}
  k.bone=1;for(const s of S){k.tube([[s*.15,top-.05,.1],[s*.22,top+.2,.12],[s*.38,top+.36,.16],[s*.52,top+.34,.22]],.02,ink,18,8);oval(s*.52,top+.34,.22,.075,.075,.075,led);for(let j=0;j<4;j++)leaf(s*(.2+j*.07),top+.14+j*.065,.13,.05,.15,trim,{rz:-s*(1.3-j*.12)+PI*(j%2)},.015)}
  for(let j=-1;j<=1;j++)spike(j*.13,top-.07,-.1,.11,.32-Math.abs(j)*.07,hi,{rx:-.7,rz:-j*.4});break}
 case 12:{ // Halo
  cross(.19,.055);const gold={c:'#f1b93a',gl:1};
  for(const s of S)for(let j=0;j<6;j++){leaf(s*.16,1.24,-.47-j*.012,.2,.98-j*.12,j%2?{c:'#ffffff',gl:.6}:{c:'#f6efd8',gl:.6},{rz:-s*(.62+j*.3),ry:s*.35},.035,.7);if(j<4)leaf(s*.16,1.24,-.43,.13,.45-j*.05,gold,{rz:-s*(.72+j*.33),ry:s*.35},.03,.7)}
  k.at(0,.6,.27,{rx:-.08},q=>q.slab([[-.15,.14],[.15,.14],[.13,-.26],[0,-.36],[-.13,-.26]],.035,{c:'#ffffff',gl:.5},.012));k.at(0,.57,.295,{rx:-.08},q=>{q.box(.04,.3,.02,.008,gold,1);q.at(0,.05,0,t=>t.box(.15,.04,.02,.008,gold,1))});
  k.bone=1;ring(0,top+.28,-.03,.37,.045,led,{rx:PI/2-.1});ring(0,top+.28,-.03,.44,.014,gold,{rx:PI/2-.1});for(let j=0;j<8;j++)k.at(0,top+.28,-.03,{rx:-.1},q=>q.at(0,0,0,{ry:j*PI/4},t=>t.at(0,0,.44,v=>v.octa(.034,1.5,gold))));
  form(0,top-.03,.3,.62,.07,.26,.03,gold);k.at(0,top+.04,.42,{s:[1,1,.5]},q=>q.octa(.075,1.5,led));for(const s of S)leaf(s*.13,top-.01,.4,.1,.22,gold,{rz:-s*.9},.03);break}
 case 13:{ // Bastion
  form(0,1.09,cz-.02,.17,.2,.03,.012,ink);for(let j=-1;j<=1;j++)form(j*.055,1.09,cz,.018,.19,.02,.007,led);for(const q of[-.045,.045])form(0,1.09+q,cz,.17,.018,.02,.007,led);
  const tower=(x,Y,z,a,h)=>k.at(x,Y,z,q=>{q.lathe([[a*1.1,0],[a,.05],[a*.92,h*.8],null,[a*.92,h*.8],[a*1.18,h*.88],[a*1.18,h],null,[a*1.18,h],[a*.85,h],[a*.8,h*.9],[0,h*.9]],20,paint);for(let j=0;j<6;j++)q.at(0,h+.03,0,{ry:j*PI/3},t=>t.at(0,0,a,v=>v.box(a*.55,.11,a*.4,.015,hi,2)));q.at(0,h*.79,0,{rx:PI/2},t=>t.torus(a*.98,.018,trim,22));for(let j=0;j<4;j++)q.at(0,h*.45,0,{ry:j*PI/2},t=>t.at(0,0,a*.93,v=>v.box(.045,.1,.03,.012,led,1)))});
  k.bone=1;k.at(0,top-.1,-.02,q=>{q.lathe([[.5,0],[.52,.05],[.5,.16],null,[.5,.16],[.44,.17],[.4,.1],[0,.1]],28,{...dark,sz:.86});for(let j=0;j<10;j++){const a=j*PI/5;q.at(Math.sin(a)*.48,.21,Math.cos(a)*.41,{ry:a},t=>{t.box(.17,.17,.11,.025,j%2?paint:hi,2);t.at(0,-.02,.058,v=>v.box(.03,.07,.01,.004,led,1))})}});ring(0,top-.02,-.02,.5,.024,trim,{rx:PI/2});
  k.tube([[-.1,top,-.1],[-.1,top+.5,-.1]],.02,metal,4,8);plate(-.1,top+.4,-.1,[[0,.1],[.34,.06],[.24,0],[.34,-.08],[0,-.1]],.02,trim,{},.006);oval(-.1,top+.52,-.1,.035,.035,.035,led);
  for(const s of S){k.bone=s<0?2:3;tower(s*(W+.12),1.32,-.03,.15,.3)}break}
 case 14:{ // Prism
  k.at(0,1.09,cz,q=>{q.slab([[0,.11],[.1,-.065],[-.1,-.065]],.03,led,.008)});
  const hue=['#ff5fa8','#ffb23e','#fff36b','#6bffa1','#66d9ff','#8f7dff'],shard=(x,Y,z,a,h,c,o)=>k.at(x,Y,z,o,q=>q.lathe([[a*.5,0],[a,h*.28],null,[a,h*.28],[a*.65,h*.76],null,[a*.65,h*.76],[0,h]],6,{flat:1,gl:1,g:.38,cf:(X,T)=>mixC(c,'#ffffff',Math.min(.8,T/h*.8))}));
  k.bone=1;gem(0,top-.1,-.02,.17,.62);for(let j=0;j<8;j++){const a=j*PI/4+.4;gem(Math.sin(a)*.26,top-.1,Math.cos(a)*.22-.02,.105,.42-(j%2)*.1,{rz:-Math.sin(a)*.5,rx:Math.cos(a)*.5})}
  k.bone=0;for(let j=0;j<6;j++){const a=-1.25+j*.5;shard(Math.sin(a)*.72,1.25+Math.cos(a)*.42,-.5,.075,.42,hue[j],{rz:-a})}
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.12);gem(x,1.28,0,.12,.44,{rz:-s*.35});gem(x+s*.15,1.24,.13,.08,.3,{rz:-s*.8,rx:.3});gem(x+s*.14,1.24,-.15,.085,.32,{rz:-s*.75,rx:-.3})}break}
 case 15:{ // Talon
  for(let j=-1;j<=1;j++)leaf(j*.055,1.0,cz-.01,.05,.19,led,{rz:-j*.35},.025,.6);
  k.bone=1;k.at(0,y-.1,.47,{rx:PI/2+.35},q=>q.lathe([[.13,0],[.12,.08],[.07,.2],[0,.3]],4,{...trim,flat:1,sx:1.1,sz:.8}));k.at(0,y-.2,.44,{rx:PI/2+.6},q=>q.lathe([[.09,0],[.06,.09],[0,.16]],4,{...deep,flat:1}));
  for(const s of S){leaf(s*.1,y+.17,.5,.13,.48,hi,{rz:-s*1.05,rx:.1},.06,.35);for(let j=0;j<3;j++)leaf(s*(hw*.5-.02),y+.1-j*.13,-.12,.15,.46-j*.06,j%2?trim:hi,{rz:-s*(.75+j*.3),rx:-.5},.035,.7)}
  for(let j=-2;j<=2;j++)leaf(j*.1,top-.08,-.05-Math.abs(j)*.03,.17,.55-Math.abs(j)*.09,j%2?trim:hi,{rx:-.75,rz:-j*.25},.04,.65);
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.1);for(let j=0;j<5;j++)leaf(x+s*.16,1.24-j*.06,-.12,.17,.78-j*.09,j%2?trim:paint,{rz:-s*(1.95+j*.2),ry:s*.6},.035,.72);for(let j=-1;j<=1;j++)k.at(x+j*.13,.5,.32,{rx:2.5},q=>q.lathe([[.05,0],[.045,.1],[0,.27]],8,trim))}
  k.bone=0;for(let j=-1;j<=1;j++)leaf(j*.08,.72,-.3,.18,.6,j?hi:trim,{rx:-2.2,rz:j*.35},.035,.7);break}
 case 16:{ // Meteor
  k.at(-.02,1.07,cz,q=>{q.ball(.045,led,10);for(let j=0;j<3;j++)q.at(.03+j*.018,.03+j*.02,0,{rz:-.8+(j-1)*.22},t=>t.box(.018,.12,.02,.007,led,1))});
  const flame=(x,Y,z,a,h,o)=>k.at(x,Y,z,o,q=>q.lathe([[a*.7,0],[a,h*.18],[a*.62,h*.55],[a*.2,h*.85],[0,h]],12,{gl:.7,g:.45,k:.5,cf:(X,T)=>mixC('#ffffff',u.light,Math.min(1,T/h*1.3))}));
  k.bone=1;for(let j=0;j<11;j++){const c=j%4-1.5,b=j/4|0;flame(c*.17,top-.06-b*.07,.12-b*.23,.12,.55-b*.05+(j%3)*.07,{rx:-.85-b*.3,rz:-c*.3})}
  const crater=(x,Y,z,a,o)=>k.at(x,Y,z,o,q=>{q.at(0,0,0,{rx:PI/2},t=>t.torus(a,a*.3,dark,18));q.cyl(a*.9,.01,14,ink,.003)});
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.12);rock(x,1.27,0,.25,{c:'#5b4550',gl:.35},{ry:.5});rock(x+s*.13,1.33,.13,.13,{c:'#6d525c',gl:.35},{rz:.8});rock(x+s*.12,1.3,-.16,.15,{c:'#6d525c',gl:.35},{rx:.8});for(let j=0;j<5;j++)k.at(x,1.27,0,{ry:s*(.3+j*.5),rz:j*.5},q=>q.at(0,.12,.19,{rz:j},t=>t.box(.025,.17,.04,.008,led,1)));flame(x+s*.05,1.33,-.18,.1,.46,{rx:-1.35,rz:-s*.35});flame(x+s*.16,1.24,-.15,.08,.36,{rx:-1.5,rz:-s*.7})}
  k.bone=1;crater(.3,y+.29,.33,.05,{rx:1.2});crater(-.33,y+.24,.36,.036,{rx:1.4});k.bone=0;crater(.29,.96,.32,.045,{rx:PI/2});crater(-.31,.98,.32,.034,{rx:PI/2});break}
 case 17:{ // Sonar
  for(let j=0;j<3;j++)ring(0,1.09,cz,.03+j*.036,.011,led);
  k.bone=1;k.at(0,top-.02,-.05,q=>{q.cyl(.06,.26,14,joint,.02);q.at(0,.32,-.02,{rx:1.05},t=>{t.lathe([[0,0],[.12,.02],[.24,.08],[.33,.17],null,[.33,.17],[.31,.19],[.22,.1],[.11,.045],[0,.03]],30,{...hi,k:1});t.at(0,.175,0,{rx:PI/2},v=>v.torus(.325,.02,trim,32));t.at(0,.03,0,v=>v.cyl(.016,.24,8,metal,.004));t.at(0,.28,0,v=>v.ball(.045,led,12));for(const a of[.12,.21])t.at(0,.03+a*.33,0,{rx:PI/2},v=>v.torus(a,.01,led,26))})});
  for(const s of S)for(const [a,b,m] of[[.31,.036,trim],[.25,.018,led]])ring(s*(hw*.5+.06),y,-.02,a,b,m,{ry:PI/2});k.at(0,y+.02,-.03,q=>q.torus(hw*.53,.04,ink,30,PI));
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.12);k.at(x,1.3,.02,{rz:-s*.5},q=>{q.lathe([[.1,0],[.16,.05],[.23,.15],null,[.23,.15],[.2,.16],[.11,.06],[0,.05]],24,dark);q.at(0,.15,0,{rx:PI/2},t=>t.torus(.215,.02,trim,26));q.at(0,.07,0,t=>t.ball(.065,led,12))})}
  k.bone=0;for(const s of S)k.at(s*.24,.9,-.5,q=>{q.cyl(.11,.42,18,metal,.03);for(const h of[.08,.3])q.at(0,h,0,t=>t.cyl(.116,.045,18,trim,.01));q.at(0,.42,0,t=>t.ball(.07,led,12))});break}
 case 18:{ // Vector
  const chev=(x,Y,z,f,m,o={},t=.03)=>plate(x,Y,z,[[0,.1*f],[.13*f,-.03*f],[.13*f,-.1*f],[0,.03*f],[-.13*f,-.1*f],[-.13*f,-.03*f]],t,m,o,.008);
  chev(0,1.12,cz,.75,led);chev(0,1.05,cz,.75,led);
  k.bone=1;for(let j=0;j<3;j++)chev(0,top+.02-j*.015,.2-j*.2,1.5,j%2?hi:trim,{rx:-PI/2+.1},.06);for(const s of S){plate(s*.4,top-.08,-.12,[[-.05,0],[.07,0],[.035,.56],[-.01,.62]],.06,trim,{rz:-s*.16,rx:-.15});plate(s*.4,top-.02,-.085,[[-.012,0],[.02,0],[.01,.46]],.03,led,{rz:-s*.16,rx:-.15},.005);plate(s*(hw*.5+.1),y,-.15,[[0,.1],[s*.3,.24],[s*.22,0],[s*.3,-.2],[0,-.1]],.045,hi,{ry:s*.5})}
  for(const s of S){k.bone=s<0?2:3;const x=s*(W+.13);form(x,1.4,-.04,.3,.24,.42,.045,dark,{rz:-s*.08});form(x,1.53,-.04,.24,.03,.36,.012,trim,{rz:-s*.08});for(const a of S)for(const b of S)k.at(x+a*.068,1.4+b*.055,.12,{rx:PI/2},q=>{q.cyl(.05,.07,16,ink,.012);q.at(0,.03,0,t=>t.lathe([[.034,0],[.03,.05],[0,.1]],12,led))});chev(x,1.2,.31,.6,led,{rz:-s*.2})}
  k.bone=0;for(const s of S){plate(s*.28,1.05,-.47,[[0,.2],[s*.52,.02],[s*.62,-.3],[s*.3,-.14],[0,-.18]],.055,hi,{ry:s*.35});plate(s*.28,1.05,-.45,[[s*.3,.04],[s*.5,-.02],[s*.58,-.24],[s*.38,-.1]],.07,trim,{ry:s*.35})}break}
 case 19:{ // Umbra
  disc(0,1.09,cz-.03,.085,.03,ink);ring(0,1.09,cz+.01,.092,.016,led);k.at(.035,1.115,cz+.01,q=>q.ball(.024,white,8));
  cloth(1.38,1.05,.42,.86,-.42,{gl:.25,k:0,cf:(X,T)=>mixC(u.light,'#1b1236',Math.min(1,Math.max(0,(T-.35)/.5)))},{gl:.25,c:'#1b1236'},.16);
  k.bone=1;const Y=y+.16;disc(0,Y,-.56,.66,.05,{c:'#0a0716',gl:1});ring(0,Y,-.52,.66,.036,led);ring(0,Y,-.5,.58,.01,led);for(let j=0;j<18;j++)k.at(0,Y,-.53,{rz:j*PI/9},q=>q.at(0,.68,0,t=>t.slab([[-.055,0],[.055,0],[0,j%3?.15:.3]],.03,j%3?trim:led,.006)));
  k.at(0,y+.02,-.06,q=>q.lathe([[.55,-.36],[.6,-.1],[.55,.18],[.38,.4],[.14,.52],[0,.56]],30,{...dark,gl:.45,sz:.8}));
  for(const s of S)horn([[s*.3,top-.14,.02],[s*.5,top-.02,.02],[s*.6,top+.2,.04],[s*.5,top+.42,.08],[s*.34,top+.5,.12]],.1,.012,trim,22,9);
  form(0,y-.02,.33,hw*.86,hh*.72,.3,.17,ink);form(0,y-.02,.385,hw*.78,hh*.6,.27,.13,glass);for(const s of S)plate(s*.2,y,.525,[[-.13*s,-.045],[.02*s,-.06],[.15*s,.1],[.0*s,.02]],.03,led,{},.004)
  k.bone=0;for(let j=0;j<5;j++){const a=j/5*PI*2+.6;gem(Math.sin(a)*.5,.14+(j%2)*.13,Math.cos(a)*.5,.05,.22)}break}
 }
 return {geo:k.build(),lum:hex(u.c).reduce((n,c,j)=>n+c*[.3,.55,.15][j],0),lum2:hex(u.light).reduce((n,c,j)=>n+c*[.3,.55,.15][j],0)}
}

/* ---------- extra gear for the first thirteen heroes ---------- */
const ACCENT={rook:'#5cf2ff',zip:'#c8ff4a',patch:'#ffc52e',nova:'#ff9df2',duck:'#ffffff',rift:'#5ff5ff',frost:'#ffc23d',lava:'#ffb02e',ember:'#ffb11c',moss:'#beef42',echo:'#ff7ad0',flint:'#ffe470',ali:'#39f0bd',solar:'#ffd45a'};
function dress(id,base){
 const k=new Kit(),g=base.geo,at=g.attributes,take=(a,f)=>{const o=[];for(let i=0;i<a.count*a.itemSize;i++)o.push(a.array[i]*f);return o};
 k.P=take(at.position,1);k.N=take(at.normal,at.normal.array instanceof Int8Array?1/127:1);k.C=take(at.acol,1);k.X=take(at.aext,1);k.I=[...g.index.array];
 const hero=HEROES[id==='solar'?'ali':id],{S,PI,paint,dark,hi,ink,joint,metal,glass,trim,deep,led,white,form,disc,ear,oval,ring,bolt,plate,spike,gem,leaf,rock,horn}=tools(k,hero.c,ACCENT[id]);
 const gold={c:'#f6b52f',gl:1},jet=(x,y,z,a,o={},f=1)=>k.at(x,y,z,o,q=>{q.lathe([[a*.6,0],[a*.95,.02],[a,.12*f],[a*1.12,.17*f],[a*1.1,.2*f],[a*.85,.2*f],[a*.7,.1*f],[0,.08*f]],16,joint);q.at(0,.11*f,0,t=>t.cyl(a*.72,.02,14,led,.005));q.at(0,.18*f,0,{rx:PI/2},t=>t.torus(a*1.08,a*.12,trim,18))}),
 vents=(x,y,z,w,n,o={})=>{for(let j=0;j<n;j++)form(x,y+j*.055,z,w,.026,.03,.01,j%2?ink:led,o)};
 switch(id){
 case 'rook':
  k.bone=0;for(const s of S){form(s*.7,1.5,-.02,.46,.13,.62,.055,hi,{rz:-s*.32});form(s*.72,1.41,-.02,.5,.05,.66,.022,trim,{rz:-s*.32});for(const z of[-.2,0,.2])k.at(s*.72,1.57,z,{rz:-s*.32},q=>q.cyl(.028,.03,6,metal,.008));
   k.at(s*.52,1.2,-.62,{rx:-.18},q=>{q.lathe([[.1,0],[.1,.5],null,[.1,.5],[.13,.54],[.13,.66],[.1,.68],[.08,.6],[0,.58]],16,metal);for(const h of[.12,.26,.4])q.at(0,h,0,{rx:PI/2},t=>t.torus(.102,.018,ink,16));q.at(0,.61,0,t=>t.cyl(.082,.02,14,{c:'#ff8a2b',g:1},.005))});
   form(s*.4,1.33,.4,.24,.06,.08,.02,trim,{rz:s*.18})}
  form(0,.66,.44,.36,.2,.07,.03,dark);for(let j=-1;j<=1;j++)form(j*.09,.66,.485,.05,.11,.02,.01,j?joint:led);
  k.bone=1;form(0,2.06,.4,.86,.09,.24,.035,hi,{rx:.2});form(0,1.34,.53,.54,.12,.14,.045,dark);for(let j=-1;j<=1;j++)form(j*.13,1.34,.605,.08,.045,.02,.01,led);
  for(const s of S){k.at(s*.52,2.08,.34,{rx:PI/2},q=>{q.cyl(.085,.16,16,joint,.02);q.at(0,.15,0,t=>t.cyl(.068,.03,14,led,.008))});form(s*.68,1.5,.34,.1,.22,.2,.035,hi)}
  form(0,2.1,-.06,.2,.09,.62,.035,trim);vents(0,1.62,-.475,.34,3);
  for(const s of S){k.bone=s<0?2:3;form(s*.71,.86,.38,.42,.2,.08,.03,hi);form(s*.71,.86,.425,.26,.06,.03,.012,led);form(s*1.0,.76,.08,.06,.3,.34,.022,trim);for(const y of[.68,.84])k.at(s*1.035,y,.08,{rz:-s*PI/2},q=>q.cyl(.03,.03,6,metal,.008));
   k.bone=s<0?4:5;form(s*.35,.52,.36,.3,.2,.12,.045,hi,{rx:-.1});form(s*.35,.52,.425,.12,.05,.03,.01,led);form(s*.35,.2,.45,.42,.1,.14,.035,trim);jet(s*.35,.34,-.3,.08,{rx:-PI*.6})}break;
 case 'zip':
  k.bone=0;for(const s of S){leaf(s*.2,1.22,-.16,.14,.44,trim,{rz:-s*1.0,rx:-.5},.035,.5);jet(s*.15,.98,-.24,.07,{rx:-PI*.72});form(s*.2,1.18,.2,.16,.07,.08,.022,hi,{rz:s*.2});form(s*.29,.82,.02,.07,.16,.2,.025,dark);form(s*.33,.82,.02,.02,.08,.08,.008,led)}
  horn([[0,.82,-.2],[.05,.7,-.42],[-.04,.72,-.66],[-.02,.94,-.8],[.06,1.12,-.78]],.06,.045,paint,20,9);horn([[.05,1.1,-.785],[.07,1.18,-.76],[.08,1.27,-.7]],.055,.008,led,8,9);for(const [a,b] of[[-.42,.7],[-.66,.72]])ring(0,b,a,.062,.012,trim,{ry:.2});
  k.bone=1;form(0,1.845,.02,.13,.07,.5,.028,trim,{rx:.06});for(const s of S){form(s*.085,1.835,.02,.024,.06,.44,.008,led,{rx:.06});leaf(s*.5,1.55,-.14,.12,.36,hi,{rz:-s*1.35,ry:s*.8},.03,.5);leaf(s*.5,1.46,-.12,.1,.27,trim,{rz:-s*1.55,ry:s*.8},.03,.5);for(let j=0;j<2;j++)form(s*(.36+j*.05),1.42,.5-j*.03,.026,.06,.02,.008,led,{rz:-s*.35})}vents(0,1.36,-.36,.24,2);
  for(const s of S){k.bone=s<0?2:3;leaf(s*.4,.92,-.06,.1,.32,trim,{rz:-s*2.3,rx:-.3},.028,.5);oval(s*.27,1.2,0,.13,.1,.13,hi);ring(s*.42,.88,.03,.105,.018,led,{rx:PI/2,rz:.3});
   k.bone=s<0?4:5;form(s*.25,.56,.1,.17,.15,.1,.035,hi);form(s*.25,.56,.155,.07,.05,.02,.008,led);leaf(s*.4,.36,-.05,.12,.34,trim,{rz:-s*.5,rx:-.7},.03,.5);leaf(s*.4,.25,-.05,.1,.27,hi,{rz:-s*.8,rx:-.85},.03,.5)}break;
 case 'patch':
  k.bone=0;for(const s of S){k.at(s*.23,.98,-.42,q=>{q.cyl(.075,.34,14,{c:s<0?'#f4f0df':'#6fb9ff',gl:.4},.012);for(const h of[.06,.26])q.at(0,h,0,t=>t.cyl(.08,.03,14,trim,.006))});form(s*.42,.56,.12,.12,.2,.2,.035,{c:'#c96f24',gl:.45});form(s*.42,.64,.12,.13,.05,.22,.02,trim)}
  k.at(0,.72,-.615,{rx:-PI/2},q=>{q.cyl(.15,.05,18,joint,.012);for(let j=0;j<8;j++)q.at(0,.0,0,{ry:j*PI/4},t=>t.at(0,.025,.155,v=>v.box(.06,.05,.05,.012,joint,1)));q.at(0,.05,0,t=>t.cyl(.085,.03,16,trim,.008));q.at(0,.08,0,t=>t.cyl(.04,.02,12,led,.005))});
  k.tube([[.33,.9,-.45],[.34,1.4,-.5],[.32,1.62,-.52]],.014,ink,8,6);oval(.32,1.64,-.52,.045,.045,.045,{c:'#ff5a4a',g:1});
  k.bone=1;k.at(0,1.67,.5,{rx:PI/2-.15},q=>{q.cyl(.13,.1,20,joint,.02);q.at(0,.09,0,t=>t.cyl(.105,.03,18,{c:'#fff7c4',g:1},.008));q.at(0,.11,0,{rx:PI/2},t=>t.torus(.12,.018,trim,20))});ring(0,1.555,.02,.545,.02,ink,{rx:PI/2});
  for(const s of S){for(let j=0;j<3;j++)form(s*(.36+j*.05),1.72-j*.045,-.02+j*.02,.03,.05,.2,.01,ink,{rz:-s*.7});form(s*.5,1.1,.3,.09,.16,.14,.03,hi)}form(0,.99,.5,.26,.08,.08,.025,dark);for(let j=-1;j<=1;j++)form(j*.07,.99,.545,.036,.03,.015,.005,led);
  for(const s of S){k.bone=s<0?2:3;form(s*.5,.9,.0,.26,.13,.3,.05,hi,{rz:-s*.35});form(s*.52,.84,0,.27,.035,.31,.014,trim,{rz:-s*.35});k.bone=s<0?4:5;form(s*.24,.34,.24,.24,.16,.1,.04,trim);form(s*.24,.34,.295,.1,.05,.02,.01,ink);form(s*.24,.1,.33,.32,.1,.08,.03,metal)}break;
 case 'nova':{
  k.bone=0;for(let j=0;j<6;j++)k.at(0,.5,0,{ry:j*PI/3+.52},q=>q.at(0,-.05,.3,{rx:2.65},t=>t.slab([[0,0],[.09,.08],[.1,.24],[0,.42],[-.1,.24],[-.09,.08]],.035,j%2?hi:trim,.012)));ring(0,1.0,0,.4,.03,gold,{rx:PI/2});ring(0,.13,0,.3,.016,led,{rx:PI/2-.2});
  const star=(x,y,z,a,m,o={},t=.05)=>plate(x,y,z,Array.from({length:10},(_,j)=>{const q=j*PI/5,f=j%2?a*.42:a;return[Math.sin(q)*f,Math.cos(q)*f]}),t,m,o,.012);
  star(0,.78,-.4,.19,led);star(0,.78,-.37,.25,gold);for(const s of S){leaf(s*.16,.98,-.34,.24,.66,hi,{rz:-s*1.0,ry:s*.4},.035,.65);leaf(s*.19,.98,-.31,.14,.5,led,{rz:-s*1.0,ry:s*.4},.03,.65);leaf(s*.16,.84,-.34,.18,.46,trim,{rz:-s*1.75,ry:s*.4},.035,.65)}
  k.bone=1;star(0,1.86,.44,.12,gold,{rx:-.5},.045);star(0,1.87,.47,.065,led,{rx:-.5},.03);for(const s of S){star(s*.66,1.44,.02,.17,gold,{ry:s*PI/2});star(s*.7,1.44,.02,.09,led,{ry:s*PI/2},.03);leaf(s*.46,1.78,-.14,.16,.42,hi,{rz:-s*.8,rx:-.4},.04,.5);for(let j=0;j<2;j++)oval(s*(.36+j*.06),1.2,.55-j*.04,.016,.024,.012,led)}form(0,1.0,.36,.3,.07,.1,.025,gold);
  for(const s of S){k.bone=s<0?2:3;star(s*.61,.79,-.13,.15,gold);star(s*.61,.79,-.16,.08,led,{},.03);ring(s*.61,.79,.1,.27,.018,trim,{ry:s*.3});leaf(s*.8,.86,.08,.14,.3,hi,{rz:-s*1.1},.035,.5)}break}
 case 'duck':{
  k.bone=0;const navy={c:'#1d2f7a',gl:.55},red={c:'#ee4148',gl:.6},O={c:'#ffc93a',gl:.6},O2={c:'#ffad1f',gl:.6};
  ring(0,1.0,.04,.53,.08,red,{rx:PI/2+.08});for(const s of S)plate(s*.02,.98,.6,[[0,.03],[s*.2,.13],[s*.24,0],[s*.2,-.14],[0,-.04]],.09,red,{ry:s*.35},.025);oval(0,.98,.62,.065,.065,.06,gold);
  for(const s of S){for(let j=0;j<4;j++)leaf(s*(.6-j*.01),.78-j*.07,.05-j*.13,.2,.44-j*.03,j%2?O2:O,{rx:-2.05,rz:-s*.12,ry:s*.35},.06,.65);form(s*.5,.93,.1,.24,.06,.24,.025,navy,{rz:-s*.5});for(let j=0;j<5;j++)k.at(s*(.63),.85,.0+j*.05,q=>q.cyl(.014,.1,6,gold,.003));ring(s*.5,.95,.1,.11,.015,gold,{rx:PI/2,rz:-s*.5})}
  for(let j=-2;j<=2;j++)leaf(j*.09,.62,-.62,.2,.42-Math.abs(j)*.05,j%2?O2:O,{rx:-.95,rz:-j*.32},.06,.6);
  for(const s of S)leaf(s*.06,1.86,.44,.09,.26,gold,{rz:-s*1.25,rx:-.1},.03,.6);for(let j=0;j<3;j++)horn([[(j-1)*.05,1.55,-.44],[(j-1)*.1,1.62,-.58],[(j-1)*.14,1.74,-.62]],.04,.01,O,8,7);
  k.at(0,.72,-.62,{rx:.35},q=>{});break}
 case 'rift':
  k.bone=0;for(const s of S){form(s*.2,1.22,.33,.28,.16,.09,.035,hi,{rz:s*.2});form(s*.4,.92,.0,.06,.3,.34,.025,dark);form(s*.435,.92,0,.02,.18,.06,.008,led);form(s*.36,1.42,0,.3,.09,.46,.035,hi,{rz:-s*.25})}
  form(0,1.08,-.51,.4,.4,.08,.05,hi);disc(0,1.08,-.55,.15,.05,ink,{rx:-PI/2});ring(0,1.08,-.61,.13,.022,gold);disc(0,1.08,-.595,.1,.02,led,{rx:-PI/2});for(const s of S)jet(s*.24,.86,-.48,.08,{rx:-PI*.85});form(0,.72,.33,.34,.1,.08,.03,gold);
  k.bone=1;form(0,2.08,.36,.9,.08,.26,.03,hi,{rx:.15});form(0,1.4,.45,.46,.1,.14,.035,dark);for(const s of S){leaf(s*.52,1.95,-.1,.2,.52,hi,{rz:-s*.55,rx:-.35},.05,.4);leaf(s*.54,1.96,-.06,.1,.4,led,{rz:-s*.55,rx:-.35},.04,.4);form(s*.5,1.44,.36,.1,.18,.18,.035,paint);for(let j=0;j<2;j++)form(s*(.35+j*.05),1.56,.525,.022,.05,.015,.006,led,{rz:-s*.3})}vents(0,1.55,-.47,.32,4);
  for(const s of S){k.bone=s<0?2:3;form(s*.6,1.24,0,.34,.13,.46,.05,hi,{rz:-s*.3});form(s*.62,1.16,0,.36,.04,.48,.016,gold,{rz:-s*.3});gem(s*.68,1.26,0,.08,.3,{rz:-s*.5});k.bone=s<0?4:5;form(s*.25,.46,.2,.24,.16,.1,.035,hi);form(s*.25,.46,.255,.1,.05,.02,.01,led);form(s*.25,.12,.38,.3,.12,.1,.035,gold)}break;
 case 'ember':
  k.bone=0;for(const s of S){form(s*.17,1.2,.3,.2,.12,.08,.03,hi,{rz:s*.22});k.at(s*.2,1.22,-.42,q=>{q.at(0,.26,0,t=>t.cyl(.1,.03,16,led,.008));for(const h of[-.3,-.1,.1])q.at(0,h,0,{rx:PI/2},t=>t.torus(.142,.016,trim,18))});for(let j=0;j<3;j++)k.at(s*.2,.76,-.42,{rx:PI,ry:j*2.1},q=>q.lathe([[.08-j*.02,0],[.1-j*.025,.05],[0,.3-j*.06]],8,{g:.9,k:.5,cf:(X,T)=>mixC('#fff3a8','#ff5a1c',Math.min(1,T/.25))}))}
  k.bone=1;for(let j=0;j<7;j++){const b=j-3;horn([[b*.09,2.14-Math.abs(b)*.03,-.02],[b*.12,2.34-Math.abs(b)*.05,-.16],[b*.15,2.42-Math.abs(b)*.06,-.42]],.085,.006,j%2?trim:hi,10,7)}form(0,2.08,.34,.78,.08,.26,.03,hi,{rx:.15});form(0,1.36,.46,.4,.1,.12,.035,dark);for(const s of S){form(s*.46,1.44,.38,.09,.18,.17,.03,paint);for(let j=0;j<3;j++)leaf(s*.62,1.76-j*.09,-.16,.1,.34-j*.05,j%2?hi:trim,{rz:-s*(.9+j*.3),rx:-.7},.028,.4)}vents(0,1.56,-.5,.28,3);
  for(const s of S){k.bone=s<0?2:3;for(let j=0;j<3;j++)spike(s*(.46+j*.07),1.24-j*.035,-.0,.07,.24-j*.03,j%2?hi:trim,{rz:-s*(.35+j*.3)},7);form(s*.46,.74,.26,.26,.14,.07,.025,hi);form(s*.62,.78,.02,.05,.24,.2,.02,trim);k.bone=s<0?4:5;form(s*.24,.6,.15,.2,.18,.08,.035,trim);form(s*.24,.6,.2,.08,.05,.02,.008,led);leaf(s*.4,.26,-.1,.12,.32,hi,{rx:-.85,rz:-s*.35},.03,.4);leaf(s*.4,.2,-.12,.1,.24,trim,{rx:-1.05,rz:-s*.5},.03,.4)}break;
 case 'moss':{
  const G1={c:'#2fae5c',gl:.5},G2={c:'#8ddc49',gl:.5};
  k.bone=0;form(0,1.2,-.6,.66,.14,.26,.04,{c:'#8a5a34',gl:.3});for(let j=0;j<11;j++){const a=j*2.4,b=(j%4)*.08;leaf((j/10-.5)*.56,1.24,-.62+Math.sin(j*5)*.06,.13,.3+b,j%2?G1:G2,{rz:-(j/10-.5)*1.5,rx:-.5+Math.sin(j*3)*.3,ry:a*.3},.025,.55)}
  for(const [x,y,c] of[[-.22,1.56,'#ff8fc0'],[.2,1.62,'#ffffff'],[0,1.5,'#ffd34d']]){k.tube([[x*.8,1.24,-.62],[x,y,-.72]],.014,G1,5,6);for(let j=0;j<5;j++)k.at(x,y,-.73,{rz:j*PI*.4},q=>q.at(0,.05,0,{s:[.032,.045,.015]},t=>t.ball(1,{c,gl:.4},8)));oval(x,y,-.745,.028,.028,.02,gold)}
  k.tube([[-.24,1.16,.16],[-.2,1.02,.33],[-.1,.9,.38]],.018,ink,10,7);k.tube([[.24,1.16,.16],[.22,1.0,.33],[.26,.9,.36]],.018,ink,10,7);disc(.26,.87,.35,.05,.03,metal);form(0,1.12,-.56,.7,.1,.2,.04,dark);form(0,.86,-.52,.3,.2,.04,.02,hi);form(0,.86,-.545,.17,.05,.02,.008,led);form(0,.86,-.545,.05,.17,.02,.008,led);
  for(const s of S)leaf(s*.42,1.06,.1,.2,.4,s<0?G1:G2,{rz:-s*1.25,rx:.2},.04);
  k.bone=1;for(let j=0;j<4;j++)leaf(0,2.0,0,.15,.34,j%2?G1:G2,{ry:j*PI/2+.6,rx:.95},.03);form(0,1.07,.47,.36,.08,.1,.03,dark);for(const s of S){form(s*.47,1.12,.36,.1,.16,.16,.035,hi);oval(s*.42,1.92,.2,.05,.05,.04,{c:'#ffffff',gl:.5})}ring(0,1.83,-.02,.51,.02,trim,{rx:PI/2});vents(0,1.36,-.48,.26,3);
  for(const s of S){k.bone=s<0?2:3;leaf(s*.46,.98,0,.2,.34,s<0?G2:G1,{rz:-s*1.2},.04);ring(s*.49,.66,.02,.17,.02,trim,{rx:PI/2});k.bone=s<0?4:5;form(s*.24,.36,.23,.22,.13,.09,.035,trim);form(s*.24,.11,.36,.3,.1,.07,.03,white.c?{c:'#ffffff',gl:.7}:hi)}break}
 case 'echo':
  k.bone=0;for(let j=0;j<8;j++)k.at(0,.72,0,{ry:j*PI/4+.39},q=>q.at(0,0,.36,{rx:.2},t=>t.box(.12,.34,.045,.02,j%2?dark:hi,1)));for(const s of S){leaf(s*.2,.98,-.28,.2,.5,hi,{rz:-s*1.1,ry:s*.4},.04,.5);leaf(s*.22,.98,-.25,.11,.38,led,{rz:-s*1.1,ry:s*.4},.035,.5)}
  ring(0,.1,0,.3,.018,led,{rx:PI/2});ring(0,1.02,0,.36,.026,trim,{rx:PI/2});
  k.bone=1;for(let j=0;j<7;j++){const h=[.12,.24,.34,.44,.3,.38,.16][j];form((j-3)*.1,1.62,-.455,.06,h,.035,.012,j%2?led:trim)}form(0,1.62,-.44,.8,.56,.03,.012,ink);
  for(const s of S){for(const [a,b,m] of[[.38,.03,trim],[.3,.02,led]])ring(s*.79,1.62,0,a,b,m,{ry:PI/2});for(let j=0;j<3;j++)k.at(s*.84,1.62,0,{ry:s*PI/2},q=>q.torus(.46+j*.09,.016-j*.003,led,18,.9));spike(s*.3,2.02,-.05,.07,.3,hi,{rz:-s*.35},7);form(s*.44,1.2,.4,.1,.16,.18,.035,hi)}form(0,1.16,.48,.42,.09,.12,.03,dark);for(let j=-1;j<=1;j++)form(j*.1,1.16,.545,.05,.035,.015,.006,led);form(0,2.02,.3,.8,.08,.28,.03,hi,{rx:.15});
  for(const s of S){k.bone=s<0?2:3;for(let j=0;j<3;j++)k.at(s*.78,.78,-.06,{rz:(j-1)*.7-s*PI/2},q=>q.at(0,.26,0,t=>t.slab([[-.07,0],[.07,0],[0,.2]],.04,j%2?hi:trim,.012)));ring(s*.78,.78,.12,.3,.014,led);disc(s*.78,.78,-.17,.13,.04,joint,{rx:-PI/2});disc(s*.78,.78,-.205,.08,.02,led,{rx:-PI/2})}break;
 case 'flint':{
  k.bone=0;for(const s of S){k.at(s*.34,1.28,-.46,q=>{q.lathe([[.09,0],[.09,.36],null,[.09,.36],[.13,.42],[.13,.52],[.1,.53],[.08,.46],[0,.45]],14,metal);q.at(0,.47,0,t=>t.cyl(.085,.02,12,{c:'#ff8a2b',g:1},.005));for(const h of[.1,.24])q.at(0,h,0,{rx:PI/2},t=>t.torus(.093,.016,ink,14))});form(s*.33,1.24,.4,.3,.1,.08,.03,hi,{rz:s*.12});bolt(s*.52,1.2,.41,.028);bolt(s*.52,.8,.4,.028)}
  form(0,.63,.42,1.0,.15,.14,.045,ink);for(let j=0;j<7;j++)k.at((j-3)*.135,.63,.495,{rz:-.5},q=>q.box(.06,.12,.02,.006,trim,1));form(0,1.0,-.53,.5,.42,.06,.03,dark);vents(0,.88,-.57,.36,5);
  k.bone=1;form(0,2.05,-.02,.94,.07,.7,.03,dark);for(const s of S){k.at(s*.3,2.08,.12,{rx:PI/2},q=>{q.cyl(.09,.14,16,joint,.02);q.at(0,.13,0,t=>t.cyl(.072,.03,14,led,.008));q.at(0,.145,0,{rx:PI/2},t=>t.torus(.085,.014,trim,16))});form(s*.52,1.36,.4,.1,.22,.18,.035,hi);k.at(s*.38,2.08,-.22,q=>{q.cyl(.08,.05,14,ink,.01);q.at(0,.04,0,t=>t.ball(.07,{c:'#ff9d1f',g:.9},12))})}form(0,1.3,.52,.5,.11,.12,.035,ink);for(let j=-2;j<=2;j++)form(j*.085,1.3,.585,.045,.06,.02,.008,joint);vents(0,1.5,-.52,.4,4);
  for(const s of S){k.bone=s<0?2:3;form(s*.74,1.33,-.05,.44,.12,.58,.045,hi,{rz:-s*.12});form(s*.74,1.42,-.05,.34,.12,.42,.035,dark,{rz:-s*.12});for(const a of S)k.at(s*.74+a*.08,1.43,.14,{rx:PI/2},q=>{q.cyl(.06,.06,14,ink,.012);q.at(0,.03,0,t=>t.lathe([[.045,0],[.04,.06],[0,.12]],10,{c:'#e8412a',gl:.7}))});for(let j=0;j<8;j++)k.at(s*.73,.75,.52,{rz:j*PI/4},q=>q.at(0,.25,0,{rx:PI/2},t=>t.cyl(.022,.03,6,metal,.006)));k.bone=s<0?4:5;form(s*.35,.46,.24,.3,.16,.1,.035,trim);form(s*.35,.1,.44,.42,.12,.08,.03,metal)}break}
 case 'frost':case 'lava':{
  const F2=id==='frost',a0=F2?'#2f9df0':'#c9230c',a1=F2?'#f2ffff':'#ffe24a',shard=(x,y,z,a,h,o={})=>k.at(x,y,z,o,q=>q.lathe([[a*.7,0],[a,h*.24],null,[a,h*.24],[0,h]],6,{flat:1,gl:.95,g:.32,cf:(X,T)=>mixC(a0,a1,Math.min(1,T/h*1.25))}));
  k.bone=0;for(let j=-3;j<=3;j++)shard(j*.17,1.42-Math.abs(j)*.05,-.52,.11,.85-Math.abs(j)*.13,{rz:-j*.3,rx:-.4});for(const s of S){form(s*.42,1.36,.44,.3,.07,.07,.025,gold,{rz:s*.2});for(let j=0;j<4;j++)oval(s*(.14+j*.1),1.28-Math.sin((j+.5)*.75)*.09,.5-j*.03,.026,.026,.02,gold);form(s*.4,.62,.36,.2,.26,.06,.025,dark,{rz:s*.12});form(s*.4,.5,.38,.2,.035,.06,.012,gold,{rz:s*.12});gem(s*.4,.62,.38,.045,.12)}
  k.bone=1;for(const s of S){shard(s*.52,2.35,-.2,.09,.55,{rz:-s*.45,rx:-.3});form(s*.5,1.76,.36,.12,.22,.18,.04,gold);k.at(s*.5,1.76,.46,{s:[1,1,.4]},q=>q.octa(.05,1.4,led))}ring(0,2.4,-.02,.5,.022,gold,{rx:PI/2});
  for(const s of S){k.bone=s<0?2:3;ring(s*.98,.86,.06,.3,.026,gold,{rx:PI/2});for(let j=0;j<3;j++)shard(s*(.82+j*.11),1.62-j*.05,-.24,.07,.36,{rz:-s*(.2+j*.3),rx:-.5});k.bone=s<0?4:5;shard(s*.33,.52,.2,.08,.34,{rx:.35});form(s*.33,.24,.36,.34,.05,.12,.018,gold);for(const q of S)shard(s*.33+q*.2,.12,.1,.05,.24,{rz:-q*1.0,rx:.4})}break}
 case 'ali':case 'solar':
  k.bone=0;for(const s of S){jet(s*.3,.95,-.6,.13,{rx:-PI*.8},1.3);gem(s*.62,1.6,-.1,.11,.5,{rz:-s*.4,rx:-.2});gem(s*.75,1.54,-.02,.08,.36,{rz:-s*.75});gem(s*.55,1.6,-.28,.08,.42,{rz:-s*.25,rx:-.45});form(s*.5,1.02,.52,.2,.05,.06,.02,gold,{rz:s*.3});bolt(s*.62,1.36,.5,.03)}ring(0,1.3,.02,.62,.022,led,{rx:PI/2});
  k.bone=1;for(const s of S){for(let j=0;j<3;j++)gem(s*(.62+j*.05),2.1-j*.2,-.3,.07,.34-j*.04,{rz:-s*(.8+j*.25),rx:-.4});ring(s*.84,2.05,-.12,.12,.022,gold,{ry:PI/2})}for(let j=0;j<5;j++)gem((j-2)*.14,2.5-Math.abs(j-2)*.04,-.5,.06,.34,{rx:-.7,rz:-(j-2)*.25});
  for(const s of S){k.bone=s<0?2:3;ring(s*.96,.95,.5,.36,.02,led);form(s*.92,1.5,0,.4,.07,.5,.028,gold,{rz:-s*.25});gem(s*1.02,1.5,0,.09,.36,{rz:-s*.55});k.bone=s<0?4:5;form(s*.345,.5,.3,.28,.2,.1,.04,gold);k.at(s*.345,.5,.36,{s:[1,1,.4]},q=>q.octa(.06,1.4,led));form(s*.345,.1,.48,.36,.12,.07,.03,gold);jet(s*.345,.3,-.32,.08,{rx:-PI*.62})}break
 }
 return {...base,geo:k.build()}
}

const heroGeo={};
// the duck was baked sitting in dark bathwater: brighten its belly when it is out of the tub
const liftShade=(k,f)=>{for(let i=0;i<k.X.length;i+=4)k.X[i]=k.X[i]*(1-f)+255*f};
// Havoc keeps his original look.
function geoFor(id){return heroGeo[id]||(heroGeo[id]=F.units[id]?bodyFor(id):dress(id,bodyFor(id)))}
function bodyFor(id){
  const heroGeo={};
  if(['ember','moss','echo','flint'].includes(id))return heroGeo[id]=workshop(id);
  if(F.units[id])return heroGeo[id]=id==='havoc'?forgeBody(F.units[id]):mech(F.units[id]);
  if(id==='solar')return heroGeo[id]=aliGeo(true);
  if(id==='lava')return heroGeo[id]=frostGeo(true);
  if(id==='ali')return heroGeo[id]=aliGeo();
  if(id==='frost')return heroGeo[id]=frostGeo();
  if(id==='rift')return heroGeo[id]=riftGeo();
  if(id!=='duck')return heroGeo[id]={geo:models[id].geo,lum:models[id].lum,lum2:models[id].lum2};
  const k=new Kit(); k.bone=0; k.at(0,-1.36,-.12,{s:1.22},()=>{}); k.at(0,.24-1.36*1.2,-.16,{s:1.2},q=>q.model('duck'));liftShade(k,.5);
  for(const s of[-1,1]){k.bone=s<0?4:5;k.at(s*.25,0,.1,q=>{q.slab([[-.17,-.12],[-.06,-.16],[.06,-.16],[.17,-.12],[.22,.22],[.09,.16],[0,.27],[-.09,.16],[-.22,.22]].map(p=>[p[0],p[1]]),.07,{c:J.orange,gl:.5},.02)});
    // lay foot flat
    k.at(s*.25,.16,-.02,q=>q.cyl(.07,.3,8,{c:J.orange,gl:.5}));}
  // rotate the flat feet (built in XY) down onto XZ
  const start=k.P.length;for(let i=0;i<start;i+=3){const b=k.X[(i/3)*4+3];if((b===4||b===5)&&k.P[i+1]<.45&&Math.abs(k.P[i+2]-.1)<.06&&k.P[i+1]>-.2){const y=k.P[i+1],z=k.P[i+2]-.1;k.P[i+1]=.05-z;k.P[i+2]=.1+y;const ny=k.N[i+1],nz=k.N[i+2];k.N[i+1]=-nz;k.N[i+2]=ny}}
  return heroGeo[id]={geo:k.build(),lum:models.duck.lum,lum2:1};
}
const q1=new THREE.Quaternion(),e1=new THREE.Euler(),v1=new THREE.Vector3(),v2=new THREE.Vector3(1,1,1),mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),mC=new THREE.Matrix4();
const BN=['body','head','armL','armR','legL','legR','extra'];
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export class HeroView{
  constructor(id,o={}){this.id=id;this.def=HEROES[id];const g=geoFor(id==='ali'&&o.skin?.solar?'solar':id);this.mat=clay({bones:true,hq:id!=='havoc'});this.u=this.mat.uniforms;
    this.u.uLum.value.set(g.lum,g.lum2,0,0);this.mesh=new THREE.Mesh(g.geo,this.mat);this.mesh.castShadow=o.shadow!==false;this.mesh.customDepthMaterial=boneDepth(this.mat);this.mesh.frustumCulled=false;
    this.g=new THREE.Group();this.g.add(this.mesh);this.B=this.u.uB.value;this.phase=Math.random()*6;this.spd=0;this.lean=0;this.turn=0;this.lastH=0;this.atk=0;this.alt=0;this.cast=0;this.wob=Math.random()*9;this.boom=0;this.squash=0;
    if(o.skin)this.setSkin(o.skin);if(o.enemy)this.setTeam(2);this.pose(0,{})}
  setSkin(s){if(s?.c){setV(this.u.uPaint,s.c);this.u.uPaintOn.value=1}else this.u.uPaintOn.value=0;if(s?.c2){setV(this.u.uPaint2,s.c2);this.u.uPaintOn2.value=1}else this.u.uPaintOn2.value=0;
    if(s?.glow){setV(this.u.uGlow,s.glow);this.u.uGlowOn.value=1}else this.u.uGlowOn.value=0}
  // rivals wear red head to toe, like the video
  setTeam(t){this.team=t;if(t===2){this.setSkin({c:'#ee3b48',c2:'#7d1c33',glow:'#ffd3a8'})}const r=t===2?[.42,.04,.06]:t===1?[.02,.16,.42]:[0,0,0];this.u.uRim.value.set(...r)}
  punch(){this.atk=1;this.alt^=1} spell(){this.cast=1}
  explode(){this.boom=.001;this.par=BN.map(()=>({v:[(Math.random()-.5)*7,5+Math.random()*5,(Math.random()-.5)*7],r:[(Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12]}))}
  revive(){this.boom=0;this.squash=1}
  pose(dt,s){const d=this.def,B=this.B,p=d.piv;this.wob+=dt;
    if(this.boom){this.boom+=dt;const t=this.boom,k=Math.max(0,1-Math.max(0,t-.55)*2.2);BN.forEach((n,i)=>{const P=p[n]||[0,.8,0],o=this.par[i];mA.makeTranslation(P[0]+o.v[0]*t,Math.max(.15,P[1]+o.v[1]*t-13*t*t),P[2]+o.v[2]*t);q1.setFromEuler(e1.set(o.r[0]*t,o.r[1]*t,o.r[2]*t));mB.compose(v1.set(0,0,0),q1,v2.set(k,k,k));mC.makeTranslation(-P[0],-P[1],-P[2]);B[i].copy(mA).multiply(mB).multiply(mC)});v2.set(1,1,1);return}
    this.spd=ease(this.spd,s.speed||0,12,dt);const run=Math.min(1,this.spd/6),idle=1-run;
    let dh=(s.h??0)-this.lastH;dh=Math.atan2(Math.sin(dh),Math.cos(dh));this.lastH=s.h??0;this.turn=ease(this.turn,dt?Math.max(-1,Math.min(1,dh/dt*.09)):0,8,dt);
    this.phase+=this.spd*dt*2.0*d.gait;const ph=this.phase,sn=Math.sin(ph),cs=Math.cos(ph);
    this.atk=Math.max(0,this.atk-dt*4.2);this.cast=Math.max(0,this.cast-dt*2.4);this.squash=Math.max(0,this.squash-dt*2.6);
    const A=this.atk>0?Math.sin(Math.min(1,(1-this.atk)*1.7)*Math.PI):0,Ck=Math.sin(this.cast*Math.PI),air=s.air||0,st=s.stun?1:0;
    let bob=run*Math.abs(cs)*.11*(d.heavy?1.25:1)+idle*Math.sin(this.wob*2.6)*.018, lean=run*.13+(d.skate?run*.16:0)-Ck*.2, roll=-this.turn*.16, yaw=run*sn*.07;
    if(d.hover){bob=.12+Math.sin(this.wob*2.4)*.07;lean=run*.24}
    if(d.waddle){roll+=run*sn*.2;bob=run*Math.abs(cs)*.14+idle*Math.sin(this.wob*3)*.02}
    if(st){roll+=Math.sin(this.wob*16)*.08;lean-=.12}
    if(air){bob+=.05;lean-=.18}
    const sq=this.squash?1+Math.sin(this.squash*9)*.22*this.squash:1,sy=(s.big||1)*sq*(1+idle*Math.sin(this.wob*2.6)*.012),sx=(s.big||1)/Math.sqrt(sq);
    const root=mC.compose(v1.set(0,bob,0),q1.setFromEuler(e1.set(lean,yaw,roll,'YXZ')),v2.set(sx,sy,sx)).clone();v2.set(1,1,1);
    const part=(i,P,rx,ry,rz,tx=0,ty=0,tz=0)=>{mA.compose(v1.set(P[0]+tx,P[1]+ty,P[2]+tz),q1.setFromEuler(e1.set(rx,ry,rz,'YXZ')),v2.set(1,1,1));mB.makeTranslation(-P[0],-P[1],-P[2]);B[i].copy(root).multiply(mA).multiply(mB)};
    B[0].copy(root);
    part(1,p.head,-lean*.75+run*Math.abs(cs)*.05+(st?Math.sin(this.wob*9)*.12:0),-yaw*1.2+this.turn*.35+idle*Math.sin(this.wob*.7)*.12,-roll*.7,0,run*Math.abs(cs)*.02,0);
    const sw=d.hover?0:d.waddle?0:(d.heavy?.55:.85)*run;
    if(d.hover){const w=this.wob*2;for(const [i,P,s1] of[[2,p.armL,-1],[3,p.armR,1]]){const mine=(this.alt?1:-1)===s1?A:0;part(i,P,-mine*.9-Ck*.8,0,s1*Ck*.7,s1*(.06+Ck*.25),Math.sin(w+s1)*.06+Ck*.35,mine*.55-run*.14)}}
    else for(const [i,P,s1] of[[2,p.armL,-1],[3,p.armR,1]]){const mine=((this.alt?1:-1)===s1||d.name==='Patch'&&s1===1)&&!(d.name==='Patch'&&s1===-1)?A:0;const guard=s.guard?1:0;
      // Keep cannon muzzles level and the medic's vial upright.
      const cannon=this.id==='flint',vial=this.id==='moss'&&s1===1;
      if(F.units[this.id]?.i%5===3){part(i,P,-s1*sn*sw*.25-Ck*.24,0,0,0,.06*mine,-.15*mine);continue}
      if(this.id==='ali'){
        // Alternate recoiling woofers. Both lift and spread on Bass Drop.
        part(i,P,-s1*sn*sw*.23-.16*mine-.42*Ck,-s1*.055,s1*.42*Ck,s1*.177*Ck,.09*mine+.18*Ck,-.173*mine+.15*Ck);
        continue
      }
      if(this.id==='rift'&&s1===1){
        part(i,P,-.12*sn*sw-.18*A-.33*Ck,-.08,0,.065*Ck,.068*A,-.16*A);
        continue
      }
      if(this.id==='frost'||this.id==='lava'){
        // Push the shield forward and swing the axe on every volley.
        if(s1===1)part(i,P,.22*A-.19*Ck-sn*sw*.25,-.26*A,-.16*Ck,.08*Ck,.24*A+.45*Ck,.4*A);
        else part(i,P,-.2*A+.22*sn*sw,.16*Ck,-.22*Ck,-.12*Ck,.17*Ck,.2*A);
        continue
      }
      if(cannon){part(i,P,-s1*sn*sw*.33-Ck*.25,-s1*.045,0,0,.025*mine,-.18*mine);continue}
      if(vial){part(i,P,-.18-s1*sn*sw*.32-mine*.4-Ck*.55,0,.12,0,Ck*.16,mine*.21);continue}
      part(i,P,-s1*sn*sw-mine*1.35-Ck*1.7-air*.9-guard*1.2,mine*-s1*.35+guard*-s1*.5,s1*(.05+air*.7+Ck*.35),0,mine*.05,mine*.42+guard*.25)}
    const legA=(d.skate?.75:d.heavy?.55:.8)*run;
    part(4,p.legL,sn*legA+air*.5,0,0,0,Math.max(0,cs)*.12*run,0);part(5,p.legR,-sn*legA-air*.35,0,0,0,Math.max(0,-cs)*.12*run,0);
    if(this.id==='rift')part(6,p.extra,0,0,this.wob*.38+Math.PI*.5*(1-this.cast),0,Ck*.12,-Ck*.12);
    else if(this.id==='ali')part(6,p.extra,.06+run*.36+Ck*.32+Math.sin(this.wob*3)*.041,-this.turn*.29,0);
    else if(this.id==='frost'||this.id==='lava')part(6,p.extra,.07+run*.5+air*.4+Math.sin(this.wob*(2+run*6))*.05,-this.turn*.3,Math.sin(this.wob*1.7)*.03);
    else if(p.extra)part(6,p.extra,Math.sin(this.wob*7)*.1*(1+run),Math.sin(this.wob*5)*.18-this.turn*.5,Math.sin(this.wob*9)*.12*(.4+run)+run*.18);else B[6].copy(root)}
  dispose(){this.mat.dispose();this.mesh.customDepthMaterial.dispose();this.g.removeFromParent()}
}

/* ---------- towers: the Beacon base plus a giant hero head ---------- */
export const TOWERS={
  beacon:{name:'Beacon',tag:'HOLD IT',info:'A plain tower. Every one you hold counts at the final whistle.'},
  bastion:{name:'Bastion',head:'rook',tag:'SHOOTS RIVALS',info:'Rook’s tower fires at rivals who come close.'},
  slip:{name:'Slipstream',head:'zip',tag:'TEAM SPEED',info:'Zip’s tower makes your whole team faster.'},
  work:{name:'Workshop',head:'patch',tag:'HEALS TEAM',info:'Patch’s tower heals teammates standing near it.'},
  orbit:{name:'Orbit',head:'nova',tag:'FASTER SKILLS',info:'Nova’s tower recharges your team’s abilities faster.'}};
const towerGeo={};
export function buildTower(type){
  if(towerGeo[type])return towerGeo[type];
  const k=new Kit(),h=TOWERS[type].head;
  k.at(0,-.0,0,q=>q.model('beacon',{mask:1}));
  if(h){
    // collar the head sits on
    k.lathe([[0,2.52],[.78,2.52],[.86,2.6],null,[.86,2.6],[.86,2.72],null,[.86,2.72],[.7,2.8],[0,2.8]],12,{c:J.joint,gl:.6});
    k.at(0,2.66,0,{rx:Math.PI/2},q=>q.torus(.9,.035,{c:J.ice,g:1},28));
    const S={rook:1.62,zip:1.7,patch:1.62,nova:1.62}[h],y0={rook:1.3,zip:1.2,patch:.98,nova:.98}[h];
    k.at(0,2.74-y0*S,.05,{s:S},q=>q.model(h,{bones:[1],mask:0}));
    if(h==='rook')for(const s of[-1,1]){k.at(s*.5,.98,.12,{s:1.12},q=>q.model('rook',{bones:[s<0?2:3],mask:0}));k.at(s*1.08,2.12,.1,{rz:s*.35},q=>q.box(.34,.3,.62,.1,{c:J.orange,gl:.6}));};
    if(h==='patch')k.at(.55,.95,.1,{s:1.3},q=>q.model('patch',{bones:[3],mask:0}));
    if(h==='zip')k.at(-.3,1.02,-.4,{s:1.8},q=>q.model('zip',{bones:[6],mask:0}));
  }
  const rings=[];
  return towerGeo[type]={geo:k.build(),lum:models.beacon.lum,h:h?5.0:3.0};
}
export class TowerView{
  constructor(type,home,shadow=true){this.type=type;const t=buildTower(type);this.g=new THREE.Group();this.mat=clay({dither:1,hq:1});this.mat.uniforms.uLum.value.set(t.lum,1,0,0);this.mat.uniforms.uPaintOn.value=1;this.mat.uniforms.uGlowOn.value=1;
    this.body=new THREE.Mesh(t.geo,this.mat);this.body.castShadow=shadow;this.g.add(this.body);const has=!!TOWERS[type].head;
    this.cm=clay({dither:1,hq:1});this.cm.uniforms.uGlowOn.value=1;this.cm.uniforms.uGlowK.value=1.25;this.cry=new THREE.Mesh(models.crystal.geo,this.cm);this.cry.castShadow=shadow;this.cs=has?.56:1;this.cry.scale.setScalar(this.cs);this.cy=has?{bastion:4.42,slip:4.62,work:4.3,orbit:4.85}[type]-2.68*.56:0;this.g.add(this.cry);
    if(type==='orbit'){this.dr=[-1,1].map(s=>{const k=new Kit();k.at(s*-.61*1.3,-.79*1.3,-.13*1.3,{s:1.3},q=>q.model('nova',{bones:[s<0?2:3],mask:0}));const m=new THREE.Mesh(k.build(),this.mat);m.castShadow=shadow;this.g.add(m);return m})}
    this.g.scale.setScalar(home?1.85:1.52);this.own=-1;this.pop=0;this.col=new THREE.Color();this.gl=new THREE.Color();this.t=Math.random()*9;this.set(0,true)}
  set(o,now){if(o===this.own)return;this.own=o;this.tc=new THREE.Color(TEAM[o].c).convertLinearToSRGB();this.tg=new THREE.Color(TEAM[o].glow).convertLinearToSRGB();const a=hex(TEAM[o].c),b=hex(TEAM[o].glow);this.tc.setRGB(...a);this.tg.setRGB(...b);if(now){this.col.copy(this.tc);this.gl.copy(this.tg)}else this.pop=1}
  tick(dt,heat=0){this.t+=dt;this.col.lerp(this.tc,1-Math.exp(-7*dt));this.gl.lerp(this.tg,1-Math.exp(-7*dt));const u=this.mat.uniforms,c=this.cm.uniforms;u.uPaint.value.set(this.col.r,this.col.g,this.col.b);u.uGlow.value.set(this.gl.r,this.gl.g,this.gl.b);c.uGlow.value.set(this.gl.r,this.gl.g,this.gl.b);
    this.pop=Math.max(0,this.pop-dt*1.6);const e=Math.sin(this.pop*Math.PI*3)*this.pop*.12;this.body.scale.set(1-e*.6,1+e,1-e*.6);u.uFlash.value=Math.max(0,this.pop-.65)*1.6;
    this.cry.position.y=this.cy+Math.sin(this.t*1.7)*.09+this.pop*.6;this.cry.rotation.y=this.t*(.7+heat*5+this.pop*9);const s=this.cs*(1+this.pop*.35);this.cry.scale.setScalar(s);
    if(this.dr)this.dr.forEach((m,i)=>{const a=this.t*1.1+i*Math.PI;m.position.set(Math.sin(a)*1.75,2.2+Math.sin(this.t*2+i)*.18,Math.cos(a)*1.75);m.rotation.y=a})}
  dispose(){this.mat.dispose();this.cm.dispose();this.g.removeFromParent()}
}

/* ---------- the duck boat, rebuilt ---------- */
const bolt=(k,s,d,st)=>k.at(0,0,0,{s:[s,s,1]},q=>q.slab(BOLT,d,st,.02));
function roundel(k,r){k.at(0,0,0,{rx:Math.PI/2},q=>q.cyl(r,.1,20,{c:J.brass,gl:.65},.03));k.at(0,0,.055,{rx:Math.PI/2},q=>q.cyl(r*.8,.05,20,{c:J.navy,gl:.6},.01));k.at(0,0,.12,q=>bolt(q,r*.55,.06,{c:J.yellow,g:.35,gl:.6}))}
export function wheelGeo(r=.5,w=.36,hub=J.brass,mask=0){const k=new Kit();k.at(0,0,0,{rz:Math.PI/2},q=>{q.at(0,-w/2,0,p=>p.lathe([[r*.55,0],[r*.86,0],[r*.97,.05],[r,.12],[r,w-.12],[r*.97,w-.05],[r*.86,w],[r*.55,w]],20,{c:J.rubber,gl:.3}));
    for(let i=0;i<12;i++)q.at(0,0,0,{ry:i/12*Math.PI*2},p=>p.at(0,0,r*.99,z=>z.box(r*.26,w*.92,.09,.03,{c:'#242c3e',gl:.25,seg:1})));
    for(const s of[-1,1])q.at(0,s*w*.42,0,{rx:s<0?Math.PI:0},p=>{p.cyl(r*.6,.09,16,{c:hub,k:mask,gl:.7},.03);p.at(0,.08,0,z=>z.cyl(r*.42,.04,16,{c:J.joint,gl:.6},.015));p.at(0,.11,0,z=>z.cyl(r*.2,.08,6,{c:J.pearl,gl:.8},.02));for(let i=0;i<5;i++)p.at(Math.sin(i/5*6.283)*r*.5,.085,Math.cos(i/5*6.283)*r*.5,z=>z.cyl(r*.06,.03,6,{c:J.cream,gl:.8},.005))})});return k.build()}
function hazard(k,w,h,d){k.box(w,h,d,.07,{c:J.slate,gl:.5});const n=Math.max(3,Math.round(w/.26));for(let i=0;i<n;i++){const x=(i+.5)/n*w-w/2;k.at(x,0,d/2+.005,{rz:-.42},q=>q.box(.1,h*.68,.03,.012,{c:J.yellow,gl:.55,seg:1}))}}
let tubG;
export function buildTub(){
  if(tubG)return tubG;const k=new Kit(),L=1.72,sx=.63;
  // hull: painted bathtub with a boat's sheer line and a pointed bow
  const s0=k.P.length,hull=(pts,st)=>k.at(0,.62,0,q=>q.lathe(pts,36,{...st,sx,gl:.72}));
  hull([[0,0],[.95,0],[1.18,.07],[1.34,.24],[1.42,.42]],{c:J.white,ao:(x,y)=>.72+y*.6});
  hull([[1.42,.42],[1.5,.74]],{c:J.royal,k:1});hull([[1.5,.74],[1.512,.80]],{c:J.ice,g:.55});
  hull([[1.512,.80],[1.56,.98]],{c:J.white});
  hull([[1.56,.98],[1.67,1.0],[1.74,1.07],[1.75,1.14],[1.70,1.21],[1.58,1.23],[1.49,1.18],[1.46,1.1]],{c:J.white});
  hull([[1.46,1.1],[1.42,.9]],{c:J.pearl,ao:.8});
  for(let i=s0;i<k.P.length;i+=3){let z=k.P[i+2]/L,y=k.P[i+1];const t=Math.abs(z);k.P[i]*=z>0?1-.16*z*z*z:1-.03*t;k.P[i+2]*=1+(z>0?.07:0);k.P[i+1]+=(z>0?.26:.14)*t*t*t*Math.min(1,Math.max(0,(y-.62)/1.1))}
  // water, foam and bubbles
  k.at(0,1.62,0,{s:[.62,1,1]},q=>q.lathe([[1.46,0],[1.1,.02],[.6,.035],[0,.03]],30,{c:'#35dcf2',g:.4,gl:.9}));
  const F=[[-.62,-.95,.2],[-.45,-1.16,.15],[.62,-.9,.19],[.4,-1.2,.16],[.78,-.35,.15],[-.8,-.3,.17],[-.76,.35,.15],[.78,.4,.17],[.55,.95,.14],[-.52,1.02,.16],[0,-1.32,.17],[.12,1.3,.13],[-.86,0,.11],[.86,.05,.12]];
  for(const [x,z,r] of F)k.at(x*.98,1.66,z,{s:[1,.72,1]},q=>q.ball(r,{c:'#ffffff',gl:.8,ao:(a,y)=>.86+y*.6},10));
  // twin roundels, lifebuoys, headlights, hazard bumper
  for(const s of[-1,1]){k.at(s*.975,1.2,.02,{ry:s*Math.PI/2,rx:-.14},q=>roundel(q,.37));
    k.at(s*.9,1.28,-.98,{ry:s*(Math.PI/2+.32)},q=>{q.torus(.25,.085,{c:J.white,gl:.7},20);for(let i=0;i<4;i++)q.at(0,0,0,{rz:i*Math.PI/2+.4},p=>p.torus(.25,.092,{c:J.orange,gl:.7},6,.72))});
    k.at(s*.46,1.3,1.52,{ry:s*.34},q=>{q.at(0,0,0,{rx:Math.PI/2},p=>p.cyl(.2,.16,16,{c:J.brass,gl:.7},.04));q.at(0,0,.15,{rx:Math.PI/2},p=>p.cyl(.145,.05,16,{c:J.cream,g:1},.02))});
    // booster rockets
    k.at(s*.4,1.0,-1.86,{rx:-Math.PI/2+.1},q=>{q.lathe([[0,-.3],[.17,-.26],[.2,-.1],[.2,.34],null,[.2,.34],[.25,.36],[.25,.46],null,[.25,.46],[.29,.66],null,[.29,.66],[.22,.66],[.17,.5]],14,{c:J.joint,gl:.7});q.at(0,.36,0,p=>p.torus(.001,.001,{c:J.brass},4));q.lathe([[.235,.1],[.255,.12],[.255,.2],[.235,.22]],14,{c:J.brass,gl:.8});q.at(0,.56,0,p=>p.cyl(.19,.03,12,{c:J.ice,g:1},.005))});
  }
  k.at(0,.98,1.62,q=>{hazard(q,1.18,.26,.2)});k.at(0,1.22,1.72,q=>{q.box(.44,.2,.08,.04,{c:J.navy,gl:.6});for(let i=-1;i<2;i++)q.at(0,i*.055,.04,p=>p.box(.34,.024,.03,.01,{c:J.steel,gl:.8,seg:1}))});
  // chassis, axles and springs
  k.at(0,.56,0,q=>q.box(.92,.2,2.7,.08,{c:J.joint,gl:.55}));for(const z of[-1.0,1.06]){k.at(0,.5,z,{rz:Math.PI/2},q=>q.at(0,-.92,0,p=>p.cyl(.09,1.84,10,{c:J.steel,gl:.8},.02)));for(const s of[-1,1])k.at(s*.62,.6,z,q=>{for(let i=0;i<4;i++)q.at(0,i*.06,0,{rx:Math.PI/2},p=>p.torus(.1,.024,{c:J.yellow,gl:.7},10))})}
  // brass tap on the bow with hot and cold handles
  k.tube([[0,1.86,1.36],[0,2.16,1.38],[0,2.36,1.56],[0,2.32,1.8],[0,2.16,1.86]],.085,{c:J.brass,gl:.85},18,10);k.at(0,2.1,1.86,q=>q.cyl(.12,.1,12,{c:J.brass,gl:.85},.02));k.at(0,1.84,1.36,q=>q.cyl(.17,.1,14,{c:J.brass,gl:.85},.03));
  for(const [s,c] of[[-1,J.red],[1,J.aqua]])k.at(s*.3,1.84,1.28,q=>{q.cyl(.07,.16,10,{c:J.brass,gl:.85},.02);q.at(0,.2,0,p=>{p.box(.24,.06,.07,.025,{c:J.white,gl:.8});p.box(.07,.06,.24,.025,{c:J.white,gl:.8});p.at(0,.03,0,z=>z.cyl(.05,.03,10,{c},.01))})});
  // shower-pole mast with flag
  k.tube([[.0,1.6,-1.5],[.0,2.5,-1.56],[.0,3.3,-1.56]],.04,{c:J.steel,gl:.8},12,8);k.at(0,3.34,-1.56,q=>q.ball(.1,{c:J.yellow,gl:.8},12));
  return tubG={geo:k.build(),flag:flagGeo(.95,.62)};
}
export function flagGeo(w,h){const k=new Kit(),n=8,P=[],N=[],I=[];for(const s of[1,-1]){const b=P.length/3;for(let i=0;i<=n;i++)for(let j=0;j<2;j++){const t=i/n,notch=i===n?0:0;P.push(0,(j-.5)*h,-t*w+notch);N.push(s,0,0)}for(let i=0;i<n;i++){const a=b+i*2;s>0?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}}
  k.add(P,N,I,{c:J.royal,k:1,gl:.3});for(const s of[1,-1])k.at(s*.012,0,-w*.42,{ry:s*Math.PI/2},q=>q.at(0,0,0,{s:h*.32},p=>p.slab(BOLT,.02,{c:'#ffffff',gl:.3},0)));return k.build()}
export const flutter=(g,t,amp=.12)=>{const p=g.attributes.position;if(!g.userData.b)g.userData.b=p.array.slice();const b=g.userData.b;for(let i=0;i<p.count;i++){const z=-b[i*3+2];p.array[i*3]=b[i*3]+Math.sin(t*7-z*4.2)*amp*z}p.needsUpdate=true};

/* ---------- castle parts for Fort Rally (team paint = mask 1) ---------- */
const TRIM={c:J.royal,k:1,gl:.6};
function cone(k,r,h,seg=8){k.lathe([[0,0],[r*1.12,0],null,[r*1.12,0],[r*1.16,.09],[r*1.1,.16],null,[r*1.1,.16],[r*.5,h*.62],[.05,h]],seg,{...TRIM,flat:1,ao:(x,y)=>.8+.25*y/h});k.at(0,h-.03,0,q=>{q.ball(r*.17,{c:J.yellow,gl:.85},10);q.at(0,r*.17,0,p=>p.lathe([[0,0],[.045,0],[0,.24]],6,{c:J.yellow,gl:.85}))})}
function windowSlit(k,h=.42){k.box(.24,h+.12,.06,.04,{c:J.navy,gl:.6,seg:1});k.at(0,0,.03,q=>q.box(.12,h,.04,.03,{c:J.yellow,g:.75,seg:1}))}
export function turret(k,r,h,roof=1){ // round castle tower
  k.lathe([[0,0],[r*1.18,0],[r*1.22,.06],[r*1.22,.2],null,[r*1.22,.2],[r*1.02,.28]],8,{c:J.joint,flat:1,gl:.55});k.lathe([[r*1.02,.28],[r*1.02,.44]],8,{...TRIM,flat:1});k.lathe([[r,.44],[r*.94,h-.26]],8,{c:J.white,flat:1,gl:.45,ao:(x,y)=>.84+.16*y/h});
  k.lathe([[r*.94,h-.26],[r*1.1,h-.14],[r*1.12,h]],8,{...TRIM,flat:1});for(let i=0;i<4;i++)k.at(0,h*.54,0,{ry:i*Math.PI/2},q=>q.at(0,0,r*.95,p=>windowSlit(p,h*.24)));
  if(roof)k.at(0,h,0,q=>cone(q,r,r*2.5));else{k.lathe([[r*1.12,h],[0,h+.02]],8,{c:J.slate,flat:1});for(let i=0;i<8;i++)k.at(0,h,0,{ry:(i+.5)/8*Math.PI*2},q=>q.at(0,.11,r*1.0,p=>p.box(r*.44,.26,.16,.03,{c:J.white,gl:.45,seg:1})))}}
function wallRun(k,w,h,banner){k.at(0,h/2,0,q=>q.box(w,h,.26,.04,{c:J.pearl,gl:.4,seg:1,ao:(x,y)=>.86+.14*(y/h+.5)}));k.at(0,.09,0,q=>q.box(w+.02,.18,.32,.04,{c:J.joint,seg:1}));k.at(0,h-.05,0,q=>q.box(w+.02,.12,.33,.04,{...TRIM,seg:1}));
  const n=Math.max(2,Math.round(w/.42));for(let i=0;i<n;i++)k.at((i+.5)/n*w-w/2,h+.13,0,q=>q.box(w/n*.6,.26,.28,.035,{c:J.white,gl:.45,seg:1}));
  if(banner)for(const s of[1,-1])k.at(0,h*.52,s*.15,{ry:s>0?0:Math.PI},q=>{q.box(.56,h*.72,.05,.03,{...TRIM,seg:1});q.at(0,.02,.05,p=>bolt(p,h*.24,.05,{c:J.yellow,g:.4,gl:.6}))})}
function keepFloor(k,s,h,i){k.at(0,h/2,0,q=>q.box(s,h,s,.05,{c:i%2?J.pearl:J.white,gl:.45,seg:1,ao:(x,y)=>.86+.14*(y/h+.5)}));k.at(0,h-.08,0,q=>q.box(s+.14,.18,s+.14,.05,{...TRIM,seg:1}));for(let a=0;a<4;a++)k.at(0,h*.5,0,{ry:a*Math.PI/2},q=>q.at(0,0,s/2+.02,p=>{if(a%2===0){p.box(s*.34,h*.72,.05,.03,{...TRIM,seg:1});p.at(0,0,.05,z=>bolt(z,h*.22,.05,{c:J.yellow,g:.4,gl:.6}))}else for(const x of[-.24,.24])p.at(x*s,0,0,z=>windowSlit(z,h*.34))}))}
export const HULLS={
  duck:{name:'Duck Boat',blurb:'Tiny, quick and hard to catch.',spd:1.16,hp:.82,turn:1.25,r:1.45,ax:.62,az:.95,y:1.72,scale:.74},
  cart:{name:'Castle Cart',blurb:'Balanced. Good at everything.',spd:1,hp:1,turn:1,r:1.75,ax:.98,az:1.35,y:1.16,scale:1},
  siege:{name:'Siege Tank',blurb:'Slow, tough and wins every shove.',spd:.9,hp:1.32,turn:1.12,r:1.85,ax:1.0,az:1.3,y:1.49,scale:1}};
function deckCart(k){k.at(0,.95,0,q=>q.box(2.66,.34,3.7,.1,{...TRIM}));k.at(0,1.1,0,q=>q.box(2.52,.12,3.56,.05,{c:J.white,gl:.45,seg:1}));k.at(0,.72,0,q=>q.box(1.7,.24,3.2,.08,{c:J.joint}));
  for(const s of[-1,1])for(let i=-2;i<=2;i++)k.at(s*1.34,.95,i*.7,{ry:Math.PI/2,rz:Math.PI/4},q=>q.box(.13,.13,.05,.02,{c:J.cream,g:.9,seg:1}));
  k.at(0,.82,1.9,q=>hazard(q,2.1,.3,.2));for(const s of[-1,1])k.at(s*1.0,1.02,1.86,{rx:Math.PI/2},q=>{q.cyl(.15,.1,14,{c:J.brass,gl:.7},.03);q.at(0,.08,0,p=>p.cyl(.1,.05,12,{c:J.cream,g:1},.02))})}
function deckSiege(k){k.at(0,0,0,{s:1.12},q=>{q.model('treads',{mask:1});});k.at(0,1.32,0,q=>q.box(2.7,.26,3.36,.1,{...TRIM}));k.at(0,1.44,0,q=>q.box(2.54,.12,3.2,.05,{c:J.white,gl:.45,seg:1}));k.at(0,.95,0,q=>q.box(1.7,.6,3.0,.12,{c:J.joint}));k.at(0,.98,1.6,q=>hazard(q,1.5,.36,.24));for(const s of[-1,1])k.at(s*.98,1.32,1.7,{rx:Math.PI/2},q=>{q.cyl(.14,.1,14,{c:J.brass,gl:.7},.03);q.at(0,.08,0,p=>p.cyl(.1,.05,12,{c:J.cream,g:1},.02))})}
export const PARTS={
  keep:{name:'Keep Floor',max:6,wt:1.1,info:'+15% crystals. Taller and heavier.',ic:'keep'},
  wall:{name:'Castle Wall',max:3,wt:.9,info:'+300 armour.',ic:'wall'},
  cannon:{name:'Cannon Tower',max:4,wt:.8,info:'Fires at the nearest rival.',ic:'cannon'},
  boost:{name:'Rocket Booster',max:3,wt:-.35,info:'Faster, with more boost.',ic:'boost'},
  plow:{name:'Ram Plow',max:3,wt:.4,info:'Rams hit much harder.',ic:'plow'},
  magnet:{name:'Crystal Magnet',max:3,wt:.1,info:'Pulls in crystals from further away.',ic:'magnet'},
  drone:{name:'Shield Drone',max:2,wt:.1,info:'Blocks a hit every few seconds.',ic:'drone'},
  medic:{name:'Repair Bot',max:2,wt:.3,info:'Patches your fort up as you drive.',ic:'medic'}};
export const PART_IDS=Object.keys(PARTS);
// one merged mesh per fort layout, cached by layout string
const fortCache=new Map();
export function buildFort(hull,p){
  const key=hull+PART_IDS.map(i=>p[i]||0).join('');if(fortCache.has(key))return fortCache.get(key);
  const k=new Kit(),H=HULLS[hull],y=H.y,ax=H.ax,az=H.az,S=H.scale;
  if(hull==='cart')deckCart(k);else if(hull==='siege')deckSiege(k);
  const small=hull==='duck',n=i=>p[i]||0,wl=n('wall'),kp=n('keep'),cn=n('cannon');
  const mounts=[];
  if(small&&(wl||kp||cn)){k.at(0,y-.02,-.62,q=>q.box(1.5,.14,1.7,.05,{c:J.white,gl:.5,seg:1}));k.at(0,y-.1,-.62,q=>q.box(1.6,.12,1.8,.05,{...TRIM,seg:1}))}
  const cz=small?-.62:-.1,cx=small?.66:ax,czz=small?.74:az,base=y+(small?.05:0);
  if(wl){const h=.42+wl*.26;k.at(0,base,cz,q=>{q.at(0,0,czz,p=>wallRun(p,cx*2,h*S,wl>1));q.at(0,0,-czz,p=>wallRun(p,cx*2,h*S,wl>1));for(const s of[-1,1])q.at(s*cx,0,0,{ry:Math.PI/2},p=>wallRun(p,czz*2,h*S,1))})}
  const cor=[[1,1],[-1,1],[1,-1],[-1,-1]];
  for(let i=0;i<4;i++){const [sx,sz]=cor[i],has=i<cn;if(!has&&wl<2)continue;const h=(1.0+wl*.22+(has?.12:0))*S+(small?.1:0),r=(has?.42:.36)*S*(small?1.02:1);k.at(sx*cx,base,cz+sz*czz,q=>{turret(q,r,h,!has)});if(has)mounts.push([sx*cx,base+h+.16,cz+sz*czz])}
  let top=base;const ks=(small?.92:1.28),fh=(small?.78:1.02);
  for(let i=0;i<kp;i++){k.at(0,top,cz-(small?0:.1),q=>keepFloor(q,ks*(1-i*.025),fh,i));top+=fh}
  if(kp){k.at(0,top,cz-(small?0:.1),q=>cone(q,ks*.56,1.15*S+.25,4===4?8:8))}
  const roofTop=kp?top+1.3*S+.25:base;
  for(let i=0;i<n('boost');i++){const x=(i===0?0:i===1?-.55:.55)*(small?.8:1);if(i===0&&n('boost')===2)continue;}
  const bn=n('boost');for(let i=0;i<bn;i++){const x=(i-(bn-1)/2)*.62*(small?.85:1);k.at(x,small?1.12:y-.12,-(small?2.0:az+.62),{rx:-Math.PI/2+.06},q=>{q.lathe([[0,-.5],[.2,-.42],[.26,-.2],[.26,.4],null,[.26,.4],[.32,.43],[.32,.54],null,[.32,.54],[.38,.84],null,[.38,.84],[.28,.84],[.2,.6]],12,{c:J.white,gl:.6});q.lathe([[.27,-.05],[.275,.2]],12,{...TRIM});q.at(0,.7,0,p=>p.cyl(.25,.03,12,{c:J.ice,g:1},.005));for(let f=0;f<3;f++)q.at(0,.1,0,{ry:f*2.094},p=>p.at(0,0,.36,z=>z.box(.05,.5,.24,.02,{c:J.orange,seg:1})))})}
  const pl=n('plow');if(pl){const w=(small?1.7:2.5)+pl*.18,hh=.5+pl*.16;k.at(0,.34+hh/2,(small?2.12:az+.98),{rx:-.22},q=>{hazard(q,w,hh,.16);q.at(0,-hh/2-.02,.06,p=>p.box(w+.08,.12,.26,.04,{c:J.steel,gl:.8,seg:1}));for(let i=0;i<pl+1;i++)q.at(((i+.5)/(pl+1)-.5)*w,.02,.12,{rx:Math.PI/2},p=>p.lathe([[0,0],[.14,0],[0,.42]],8,{c:J.pearl,gl:.8}))})}
  const mg=n('magnet');for(let i=0;i<mg;i++){const x=(i-(mg-1)/2)*.8;k.at(x,(kp?roofTop+.35:base+(wl?1.1:.75)),cz+(small?.1:.0)-(kp?0:.4),{ry:i*.6},q=>{q.at(0,0,0,{rz:0},p=>{p.torus(.27,.11,{c:J.red,gl:.75},14,Math.PI);for(const s of[-1,1]){p.at(s*.27,-.12,0,z=>z.box(.2,.26,.2,.04,{c:J.red,gl:.75,seg:1}));p.at(s*.27,-.32,0,z=>z.box(.21,.16,.21,.03,{c:J.white,gl:.8,seg:1}))}})})}
  for(let i=0;i<n('medic');i++)k.at((small?.0:(i?-.52:.52)),base+(small?.0:0),cz+czz*(small?.1:.5)+(small?i*.5:0),q=>q.at(0,-.98*.62,0,{s:.62},p=>p.model('patch',{bones:[1],mask:0})));
  const geo=k.build(),o={geo,mounts,top:Math.max(roofTop,base+1),key};fortCache.set(key,o);if(fortCache.size>90){const f=fortCache.keys().next().value;fortCache.get(f).geo.dispose();fortCache.delete(f)}return o;
}
let barrelG;export const barrelGeo=()=>barrelG??=(()=>{const k=new Kit();k.cyl(.26,.2,12,{c:J.joint,gl:.6},.04);k.at(0,.24,.1,{rx:Math.PI/2},q=>q.lathe([[0,-.3],[.2,-.26],[.22,-.1],[.19,.5],null,[.19,.5],[.24,.52],[.24,.64],null,[.24,.64],[.15,.64],[.13,.4]],12,{c:J.slate,gl:.75}));k.at(0,.24,.34,{rx:Math.PI/2},q=>q.lathe([[.2,0],[.215,.02],[.215,.1],[.2,.12]],12,{...TRIM}));return k.build()})();
export class FortView{
  constructor(hull,o={}){this.hull=hull;this.g=new THREE.Group();this.tilt=new THREE.Group();this.g.add(this.tilt);this.mat=clay({hq:1});this.u=this.mat.uniforms;this.u.uPaintOn.value=1;this.u.uLum.value.set(.36,1,0,0);this.body=new THREE.Mesh(new THREE.BufferGeometry(),this.mat);this.body.castShadow=true;this.body.frustumCulled=false;this.tilt.add(this.body);
    this.wheels=[];this.t=Math.random()*9;this.roll=0;
    if(hull==='duck'){const t=buildTub();this.tub=new THREE.Mesh(t.geo,this.mat);this.tub.castShadow=true;this.tilt.add(this.tub);
      this.duck=new THREE.Mesh(FortView.duckG??=(()=>{const k=new Kit();k.model('duck',{mask:0});liftShade(k,.4);return k.build()})(),FortView.duckMat??=clay({hq:1}));this.duck.castShadow=true;this.duck.scale.setScalar(.8);this.tilt.add(this.duck);this.flagG=t.flag.clone();this.flag=new THREE.Mesh(this.flagG,this.mat);this.flag.position.set(0,2.95,-1.58);this.tilt.add(this.flag);
      FortView.wg??=wheelGeo(.52,.4);for(const [x,z] of[[-.98,1.06],[.98,1.06],[-.98,-1.0],[.98,-1.0]]){const s=new THREE.Group(),w=new THREE.Mesh(FortView.wg,this.mat);w.castShadow=true;s.position.set(x,.52,z);s.add(w);this.g.add(s);this.wheels.push({s,w,front:z>0,r:.52})}}
    else if(hull==='cart'){FortView.wc??=wheelGeo(.6,.42,J.royal,1);for(const s1 of[-1,1])for(const z of[1.2,0,-1.2]){const s=new THREE.Group(),w=new THREE.Mesh(FortView.wc,this.mat);w.castShadow=true;s.position.set(s1*1.3,.6,z);s.add(w);this.g.add(s);this.wheels.push({s,w,front:z>.5,r:.6})}}
    this.guns=[];this.setColor(o.c||TEAM[1].c);this.setParts(o.parts||{});if(o.driver)this.setDriver(o.driver,o.skin)}
  setColor(c){this.color=c;setV(this.u.uPaint,c)}
  setDriver(id,skin){this.hero?.dispose();this.hero=null;if(id==='duck'&&this.hull==='duck')return;this.hero=new HeroView(id,{skin});this.tilt.add(this.hero.g);this.seat()}
  seat(){const y=HULLS[this.hull].y,p=this.parts,busy=p.wall||p.keep||p.cannon||p.medic;if(this.hull==='duck'){this.duck.position.set(0,1.58-1.36*.8,this.hero?.45:(busy?.42:.1));if(this.hero){this.hero.g.scale.setScalar(.72);this.hero.g.position.set(0,1.32,busy?-.1:-.55)}}else if(this.hero){const f=buildFort(this.hull,p);this.hero.g.scale.setScalar(.8);this.hero.g.position.set(0,y,p.keep?1.0:.1)}}
  setParts(p){this.parts={...p};const f=buildFort(this.hull,this.parts);this.body.geometry=f.geo;this.top=f.top;while(this.guns.length>f.mounts.length)this.guns.pop().removeFromParent();while(this.guns.length<f.mounts.length){const m=new THREE.Mesh(barrelGeo(),this.mat);m.castShadow=true;this.tilt.add(m);this.guns.push(m)}this.guns.forEach((m,i)=>{m.position.set(...f.mounts[i]);m.scale.setScalar(this.hull==='duck'?.8:1)});
    const dn=p.drone||0;this.drones??=[];while(this.drones.length>dn)this.drones.pop().removeFromParent();while(this.drones.length<dn){const k=new Kit();k.at(.61*1.1,-.79*1.1,-.13*1.1,{s:1.1},q=>q.model('nova',{bones:[2],mask:0}));const m=new THREE.Mesh(k.build(),FortView.dm??=clay());m.castShadow=true;this.tilt.add(m);this.drones.push(m)}
    this.seat();this.popT=1}
  tick(dt,s={}){this.t+=dt;const v=s.v||0;for(const w of this.wheels){w.w.rotation.x+=v*dt/w.r;if(w.front)w.s.rotation.y=(s.steer||0)*.45}
    this.roll=ease(this.roll,-(s.steer||0)*Math.min(1,Math.abs(v)/12)*.1,8,dt);this.tilt.rotation.z=this.roll+(s.wob||0)*Math.sin(this.t*30)*.05;this.tilt.rotation.x=ease(this.tilt.rotation.x,(s.boost?-.09:0)+(s.brake?.06:0),6,dt);this.tilt.position.y=Math.sin(this.t*17)*.012*Math.min(1,Math.abs(v)/6);
    if(this.popT){this.popT=Math.max(0,this.popT-dt*2.4);const e=Math.sin(this.popT*9)*this.popT*.16;this.body.scale.set(1-e*.5,1+e,1-e*.5)}
    if(this.flagG)flutter(this.flagG,this.t,.1+Math.abs(v)*.006);if(this.duck){this.duck.rotation.z=Math.sin(this.t*3)*.05-this.roll;this.duck.rotation.y=(s.steer||0)*.4;this.duck.position.y+=Math.sin(this.t*4)*.0008}
    if(this.hero)this.hero.pose(dt,{speed:0,h:0});if(s.aim!==undefined)for(const m of this.guns)m.rotation.y=s.aim;
    this.drones.forEach((m,i)=>{const a=this.t*1.6+i*Math.PI,R=HULLS[this.hull].r+1.1;m.position.set(Math.sin(a)*R,1.9+Math.sin(this.t*3+i)*.15,Math.cos(a)*R);m.rotation.y=a;m.visible=s.shieldUp!==false})}
  dispose(){this.hero?.dispose();this.mat.dispose();this.g.removeFromParent()}
}
