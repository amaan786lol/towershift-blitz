import {Court} from './court.js';
import {FieldFX} from './wake.js';
import {SPACE_ON,spaceOn,toSpace,Reality} from './space.js';
import {Carry} from './carry.js';
import {HushDoll} from './doll.js';
import {StarView} from './arena.js';
import {sealPic} from './verified.js';
import * as F from './foundry.js';
// Draws a running match. It only reads the match state, so it works the same for local and online games.
import {THREE,Kit,clay,PAL,BOLT,hex,setV,TEAM,models} from './engine.js';
import {HeroView,TowerView,FortView,HEROES,TOWERS} from './models.js';
import {buildBlitz,buildArena,dropWorld,ringMat,disc} from './world.js';
import {groundY,hyp,lerp,angDiff,clamp,TAU} from './maps.js';
import {KIT,CALLS,ringOf} from './blitz.js';
import {FCOL} from './rally.js';
import {FX} from './fx.js';
import {text,cut} from './stage.js';

/* ---------- skins: a recolour of the hero's own paint ---------- */
export const SKINS={
  rook:[null,{n:'Midnight',c:'#27407f',glow:'#ffd35a'},{n:'Lava',c:'#c4281c',glow:'#ffb02e'},{n:'Mint Tank',c:'#38b98a',glow:'#e9ffd0'},{n:'Golden',c:'#e8a91c',glow:'#fff3b8',gold:1}],
  zip:[null,{n:'Flamingo',c:'#f0589a',glow:'#fff07a'},{n:'Venom',c:'#58b62c',glow:'#eaff6a'},{n:'Shadow',c:'#3a3f66',glow:'#8a7bff'},{n:'Golden',c:'#e8a91c',glow:'#fff3b8',gold:1}],
  patch:[null,{n:'Road Crew',c:'#ff7a1c',c2:'#f4f4ec',glow:'#7ff3ff'},{n:'Berry',c:'#8a4be0',c2:'#ff8fd0',glow:'#fff07a'},{n:'Navy',c:'#2f5fd0',c2:'#ffd35a',glow:'#aef4ff'},{n:'Golden',c:'#e8a91c',c2:'#fff0c0',glow:'#fff3b8',gold:1}],
  nova:[null,{n:'Sunrise',c:'#ff7f50',glow:'#ffe17a'},{n:'Aurora',c:'#17a589',glow:'#a8ffdf'},{n:'Cosmic',c:'#2b2f6e',glow:'#7fe0ff'},{n:'Golden',c:'#e8a91c',glow:'#fff3b8',gold:1}],
  duck:[null,{n:'Bubblegum',c:'#ff8fc4'},{n:'Frost',c:'#bfe6ff'},{n:'Pirate',c:'#5a4a66'},{n:'Golden',c:'#ffd021',gold:1}],
  ali:[null,{n:'Night Mode',c:'#39415e'},{n:'Lime',c:'#b8e05a'},{n:'Sunset',c:'#ff8a5c'},{n:'Golden',c:'#e8b52c',gold:1}]};
for(const h of ['rift','frost','ember','moss','echo','flint'])SKINS[h]=[null,{n:'Midnight',c:'#364472',glow:'#b7e5ff'},{n:'Ember',c:'#d65c42',glow:'#ffe8a0'},{n:'Jade',c:'#31a68b',glow:'#bcffdc'},{n:'Golden',c:'#e8a91c',glow:'#fff3b8',gold:1}];
SKINS.ali.push({n:'Solar Emperor',solar:true,c:'#592699',glow:'#ffbb42'});
SKINS.lava=[null,{n:'Cinder',c:'#5b3549'},{n:'Sulfur',c:'#fff263'},{n:'Plasma',c:'#894ee2',glow:'#ff79dd'},{n:'Golden',c:'#ffc13b',gold:1}];
import {seasonSkins} from './save.js';
for(const [hero,skin] of Object.entries(seasonSkins))SKINS[hero].push(skin);
for(const u of Object.values(F.units))SKINS[u.id]=u.skins;
export const skinOf=(h,i)=>SKINS[h]?.[i]||null;
const BLUE='#4d9bff',REDC='#ff4d58';
// flat rings and discs are made fresh for every match, so free them afterwards
const dropDiscs=g=>g.traverse(o=>{if(/^(Circle|Plane|Sphere|Ring)Geometry$/.test(o.geometry?.type))o.geometry.dispose()});
// a head-and-shoulders picture of a hero as an image address
export function portrait(stage,h,skin){const N=176,r=stage.r,t=new THREE.WebGLRenderTarget(N,N,{samples:4}),s=new THREE.Scene(),v=h==='hush'?new HushDoll(true):new HeroView(h,{skin}),c=new THREE.PerspectiveCamera(24,1,.1,30),H=HEROES[h].h||2,L=new THREE.DirectionalLight(0xffffff,1);L.position.set(2,5,4);s.add(v.g,L,L.target);v.g.rotation.y=.32;v.pose(.016,{speed:0,h:0});c.position.set(0,H*.74+.25,H*2.55);c.lookAt(0,H*.7,0);if(h==='hush'){c.position.set(.25,2.35,4.1);c.lookAt(0,2.2,0)}else if(F.units[h]||h==='lava'||h==='ali'){c.position.set(0,H*.64,H*2.61);c.lookAt(0,H*.49,0)}
  const px=new Uint8Array(N*N*4);r.setRenderTarget(t);r.setClearColor(0,0);r.clear();r.render(s,c);r.readRenderTargetPixels(t,0,0,N,N,px);r.setRenderTarget(null);const cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),d=x.createImageData(N,N);for(let y=0;y<N;y++)d.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);x.putImageData(d,0,0);t.dispose();v.dispose();return cv.toDataURL('image/png')}

function wallGeo(){const k=new Kit(),st={c:'#2b4fb8',k:1,gl:.5};for(const [x,h] of[[-1.65,1.75],[0,2.35],[1.65,1.75]]){k.at(x,h/2,0,q=>{q.box(1.62,h,.8,.1,{c:PAL.navy,gl:.45});q.at(0,.06,0,p=>p.box(1.2,h-.55,.92,.08,{...st}));q.at(0,h/2-.02,0,p=>p.box(1.7,.2,.94,.06,{c:'#7ff3ff',g:.85,seg:1}));for(const s of[-1,1])q.at(0,.1,s*.48,{ry:s>0?0:Math.PI},p=>p.at(0,0,0,{s:[.3,.3,1]},z=>z.slab(BOLT,.05,{c:'#ffc53a',g:.5},.02)))})}k.at(0,.14,0,q=>q.box(5.05,.28,1.05,.08,{c:PAL.joint,seg:1}));return k.build()}
function turretGeo(){const k=new Kit();k.cyl(.95,.3,10,{c:PAL.navy,gl:.5},.08);k.at(0,.3,0,q=>q.cyl(.7,.55,10,{c:'#2b4fb8',k:1,gl:.5},.08));k.at(0,.8,0,q=>q.cyl(.78,.12,10,{c:'#7ff3ff',g:.8},.03));return k.build()}
function turretHead(){const k=new Kit();k.at(0,-.98*.95,0,{s:.95},q=>q.model('patch',{bones:[1],mask:0}));for(const s of[-1,1])k.at(s*.62,.2,.35,{rx:Math.PI/2},q=>q.lathe([[0,-.3],[.15,-.26],[.17,.5],null,[.17,.5],[.22,.52],[.22,.68],null,[.22,.68],[.12,.68],[.1,.4]],10,{c:PAL.joint,gl:.7}));return k.build()}
function wellMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uC:{value:new THREE.Color().setRGB(.7,.45,1)}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;uniform vec3 uC;varying vec2 p;void main(){float r=length(p),a=atan(p.y,p.x);float s=sin(a*3.+log(r+.05)*6.+uT*8.);float al=smoothstep(1.,.75,r)*(.35+.4*smoothstep(.0,.8,s))+smoothstep(.3,.0,r)*.7;vec3 c=mix(uC,vec3(.12,.05,.3),smoothstep(.55,.05,r));c=mix(c,vec3(1.),smoothstep(.6,1.,s)*.35*r);gl_FragColor=vec4(c,al*step(r,1.));}'})}
let G={};const ge=(k,f)=>G[k]??=f();

export class BlitzView{
  constructor(stage,S,me){this.st=stage;this.S=S;this.me=me;this.team=me>=0?S.P[me].team:1;this.flip=this.team===2;this.cosmic=S.P.some(p=>p.cos?.h)&&!stage.r.software;spaceOn(this.cosmic);if(this.cosmic)this.real=new Reality();stage.world(this.W=this.make(S.ownMap?S.m:S.map));this.fx=new FX(stage.scene,stage.q);this.g=new THREE.Group();stage.scene.add(this.g);this.t=0;this.nums=[];this.props=new Map();
    this.H=S.P.map(p=>this.hero(p));if(S.P.some(p=>p.cos?.h))this.magic=new FieldFX(this);this.carry=new Carry(this);this.T=S.T.map(t=>{const v=new TowerView(t.type,t.home);v.g.position.set(t.x,0,t.z);v.set(this.rel(t.own),true);this.g.add(v.g);const m=ringMat(),d=new THREE.Mesh(disc(ringOf(t)),m);m.uniforms.uR.value=ringOf(t);d.position.set(t.x,.06,t.z);d.renderOrder=1;this.g.add(d);v.baseRing=d;v.ring=m;v.heat=0;return v});
    this.cam={x:0,z:0,d:26,ox:0,oz:0};this.aim=null;this.spect=null;stage.pitch=.95;stage.fov=40;stage.up=.6;stage.roll=0;this.orient();stage.yaw=this.yaw}
  make(map,before=null,far=true){const W=buildBlitz(map,this.st.q,this.flip,null,before);return this.cosmic?toSpace(W,setV,far):W}
  // someone picked The Hush after the match began
  awaken(){if(this.cosmic||this.st.r.software)return;this.cosmic=true;spaceOn(true);this.real=new Reality();this.magic??=new FieldFX(this);this.rebuild(this.S.m,{})}
  rebuild(map,o=null){
    const next=this.make(map,o?this.st.motion?o.before:null:this.st.motion?this.S.m:null),old=this.W;
    this.st.world(next);this.W=next;dropWorld(old);
    map.towers.forEach((t,i)=>{
      const v=this.T[i],from=v.g.position.clone(),d=hyp(t.x-from.x,t.z-from.z);
      v.baseRing.position.set(t.x,.06,t.z);
      if(o||!this.st.motion||d<.08){v.g.position.set(t.x,0,t.z);return}
      let elapsed=0;
      next.ticks.push(dt=>{
        if(elapsed>=.56)return;
        elapsed+=dt;
        const u=Math.min(1,elapsed/.56),k=u*u*(3-2*u);
        v.g.position.set(lerp(from.x,t.x,k),from.y*(1-k)+Math.min(4.5,d*.3)*4*k*(1-k),lerp(from.z,t.z,k));
        if(u===1){
          v.g.position.set(t.x,0,t.z);
          this.fx.ring(t.x,t.z,1,5.6,'#a2fff4',.36);
          this.fx.puff(t.x,t.z,9,'#82ebff',7)
        }
      })
    })
  }
  hero(p){const foe=p.team!==this.team,v=p.cos?new StarView(p):new HeroView(p.hero,{skin:foe?null:skinOf(p.hero,p.skin)});if(foe&&!p.boss){v.setTeam(2);if(p.skin&&skinOf(p.hero,p.skin)?.gold)setV(v.u.uGlow,'#fff3b8')}else v.u.uRim.value.set(.0,.08,.2);v.sig=p.hero+p.skin+foe;v.fl=0;v.vis=1;this.g.add(v.g);return v}
  rel(t){return t===0?0:t===this.team?1:2}
  orient(){const p=this.st.portrait;this.yaw=p?(this.team===1?-Math.PI/2:Math.PI/2):(this.team===1?0:Math.PI)}
  gy(x,z){return groundY(this.S.m,x,z)}
  pre(S){for(const p of S.P){p._x=p.x;p._z=p.z;p._y=p.y}}
  num(x,y,z,s,c,big){if(this.nums.length>26)this.nums.shift();this.nums.push({x:x+(Math.random()-.5)*.8,y,z,s,c,t:0,big})}
  event(e,snd){const S=this.S,fx=this.fx,[,k,a,b,c,d]=e,p=typeof a==='number'?S.P[a]:null,me=this.me,near=(x,z)=>hyp(x-this.cam.x,z-this.cam.z)<26;const col=q=>q.team===this.team?'#6fd0ff':'#ff7a80';
    if(k==='atk'){this.H[a]?.punch(b);if(p&&near(p.x,p.z)){snd?.('atk',{h:p.hero,me:a===me,x:p.x-this.cam.x});if(p.hero==='rook'){const x=p.x+Math.sin(p.aimH)*2,z=p.z+Math.cos(p.aimH)*2;fx.burst(5,x,1.1,z,{c:['#ffffff',col(p)],sp:6,s0:.7,life:.2,k:1});fx.ring(x,z,.3,1.7,'#ffffff',.18,1)}else if(p.hero!=='ali')fx.spark(p.x+Math.sin(p.aimH)*1.1,1.15,p.z+Math.cos(p.aimH)*1.1,col(p),3)}}
    else if(k==='hit'){const v=this.H[a];if(v)v.fl=1;if(!p)return;const mine=c===me,toMe=a===me;if(near(p.x,p.z)){fx.hit(p.x,1.2+p.y,p.z,col(p));if(mine||toMe){this.num(p.x,2.6+p.y,p.z,b,toMe?'#ff6b72':'#ffffff',b>=230);snd?.(toMe?'hurt':'hit',{big:b>=230})}if(toMe)this.st.shake(b>200?.5:.28);else if(mine&&b>=230)this.st.shake(.22)}}
    else if(k==='heal'){if(p&&near(p.x,p.z)){fx.heal(p.x,p.z,2);if(a===me&&b>40){this.num(p.x,2.6,p.z,'+'+b,'#7dffb0')}}}
    else if(k==='ko'){if(!p)return;const v=this.H[a];if(c){if(this.W.water)fx.splash(p.x,p.z);else fx.puff(p.x,p.z,7);if(near(p.x,p.z))snd?.(this.W.water?'splash':'fall')}else{v.explode();fx.ko(p.x,p.z,col(p));if(near(p.x,p.z))snd?.('ko',{me:b===me||a===me})}if(b===me&&a!==me){this.num(p.x,3.4,p.z,'KO!','#ffd35a',1);this.st.shake(.3)}if(a===me)this.st.shake(.7)}
    else if(k==='spawn'&&p){this.H[a].revive();fx.ring(p.x,p.z,.4,2.6,col(p),.5);for(let i=0;i<9;i++)fx.put(p.x+(Math.random()-.5),.2,p.z+(Math.random()-.5),0,6+Math.random()*5,0,col(p),.5,0,.5,5);if(a===me)snd?.('spawn')}
    else if(k==='cap'){const t=S.T[a];const own=b===this.team;fx.capture(t.x,t.z,own?'#4d9bff':'#ff4d58',own?'#9fe0ff':'#ffb0a8');this.st.shake(near(t.x,t.z)?.35:0);snd?.(own?'capture':'lost')}
    else if(k==='neu'){const t=S.T[a];fx.ring(t.x,t.z,1,6,'#ffd35a',.5);if(near(t.x,t.z))snd?.('neutral')}
    else if(k==='stand'){const t=S.T[a],c2=this.rel(t.home)===1?'#6fd0ff':'#ff7a80';fx.ring(t.x,t.z,1,11,c2,.6);fx.ring(t.x,t.z,1,9,'#ffffff',.45);fx.burst(26,t.x,1.4,t.z,{c:[c2,'#ffffff'],sp:17,flat:1,s0:.9,life:.6,k:5,drag:2});this.st.shake(.5);snd?.('slam')}
    else if(k==='dash'&&p){for(let i=0;i<10;i++)fx.put(p.x-Math.sin(b)*Math.random()*1.5+(Math.random()-.5)*.7,.4+Math.random()*1.4,p.z-Math.cos(b)*Math.random()*1.5+(Math.random()-.5)*.7,Math.sin(b)*9,0,Math.cos(b)*9,Math.random()<.5?'#ffffff':col(p),.5,0,.35,5,{drag:3});if(near(p.x,p.z))snd?.('dash')}
    else if(k==='guard'&&p){if(near(p.x,p.z))snd?.('shield')}
    else if((k==='gslam'||k==='slam')&&p){const r=k==='slam'?6:4.3;fx.ring(p.x,p.z,.6,r,'#ffffff',.35);fx.ring(p.x,p.z,.4,r*.8,'#ffb64a',.45);fx.puff(p.x,p.z,12,'#fff3d8',8);if(k==='slam')for(let i=0;i<8;i++){const q=i/8*TAU;fx.put(p.x+Math.sin(q)*r*.7,5,p.z+Math.cos(q)*r*.7,0,-26,0,'#ffe27a',1.1,.4,.22,5)}if(near(p.x,p.z)){this.st.shake(k==='slam'?.75:.4);snd?.('slam')}}
    else if(k==='wall'&&p){if(near(p.x,p.z))snd?.('build')}
    else if(k==='shield'){for(const q of[S.P[a],S.P[b]])if(q)fx.ring(q.x,q.z,.5,2.2,'#8fe6ff',.35);if(p&&near(p.x,p.z))snd?.('shield')}
    else if(k==='pop'&&p){fx.burst(12,p.x,1.2,p.z,{c:['#bff4ff','#ffffff'],sp:8,s0:.5,life:.35,k:1});if(near(p.x,p.z))snd?.('pop')}
    else if(k==='tub'&&p){fx.bubble(p.x,p.z,12);if(near(p.x,p.z))snd?.('quack')}
    else if(k==='bass'&&p){fx.ring(p.x,p.z,.5,5.6,'#ffffff',.3);fx.ring(p.x,p.z,.3,4.6,col(p),.42);fx.ring(p.x,p.z,.2,3.4,'#ffffff',.55);if(near(p.x,p.z)){this.st.shake(.4);snd?.('bass')}}
    else if(k==='frostwarn'&&p){fx.ring(p.x,p.z,1,S.guardianPhase===2?9:7,'#8deaff',1.5,1)}
    else if(k==='frostpulse'&&p){fx.ring(p.x,p.z,1,9,'#c5faff',.7,1);fx.burst(28,p.x,1.25,p.z,{c:['#8deaff','#ffffff','#5489ff'],sp:10,up:3,s0:.8,life:.7,k:1});if(near(p.x,p.z))this.st.shake(.35)}
    else if(k==='frostphase'&&p){fx.ring(p.x,p.z,1,9,'#ffffff',1,1);fx.burst(40,p.x,2,p.z,{c:['#ffffff','#92eaff','#645cff'],sp:13,up:6,s0:1,life:1,k:1});}
    else if(k==='ult'&&p){this.H[a].spell();fx.ring(p.x,p.z,.5,4,'#ffd35a',.5);fx.burst(18,p.x,1.4,p.z,{c:['#ffd35a','#ffffff',col(p)],sp:9,up:4,s0:.7,life:.6,k:1,drag:1.5});if(near(p.x,p.z)||a===me)snd?.('ult',{me:a===me,h:p.hero})}
    else if(k==='pad'&&p){fx.ring(p.x,p.z,.4,2.4,'#19c9ef',.4);fx.puff(p.x,p.z,6);if(near(p.x,p.z))snd?.('pad')}
    else if(k==='land'&&p)fx.puff(p.x,p.z,7);
    else if(k==='gem'&&p){fx.gem(p.x,p.z);if(near(p.x,p.z))snd?.('gem',{me:a===me});if(a===me)this.num(p.x,3,p.z,'CHARGED','#d7b3ff')}
    else if(k==='chest'&&p){fx.confetti(p.x,p.z,['#ffd35a','#ffffff','#ff9ad0','#6fd0ff'],60,1);snd?.('chest')}
    else if(k==='fizz'){if(near(b,c))fx.spark(b,1,c,d===this.team?'#8fdcff':'#ff9aa0',2)}
    else if(k==='dent'){const v=this.props.get(a);if(v)v.fl=1;if(near(b,c))fx.spark(b,1,c,'#bfe9ff',2)}
    else if(k==='break'){fx.burst(14,b,1,c,{c:['#2b4fb8','#7ff3ff','#17223c'],sp:7,up:3,s0:.45,s1:.3,life:.7,k:4,grav:18,spin:8});if(near(b,c))snd?.('break')}
    else if(k==='splat'){fx.duck(a,b);if(near(a,b))snd?.('squeak')}
    else if(k==='tfire'||k==='twr'){const t=k==='twr'?S.T[a]:null;if(t){if(near(t.x,t.z))snd?.('tower')}else{const w=this.props.get(a);if(w&&near(w.g.position.x,w.g.position.z))snd?.('tur')}}
    else if(k==='bron'||k==='broff'){const q=S.m.bridges[a];if(q&&near(q.cx,q.cz))snd?.(k==='bron'?'bridge':'off')}
    else if(k==='call'&&p){if(p.team===this.team)snd?.('call',{k:b,me:a===me})}
    else if(k==='ack'&&p){const v=this.H[a];v.ack=1.3}}
  update(dt,S,al=1,snd){const st=this.st,fx=this.fx;this.S=S;this.t+=dt;fx.begin();this.orient();
    const court=S.domain;
    if(court&&!this.court)this.court=new Court(this);
    this.court?.sync(court,dt);
    if(!court){this.W.tick(dt,this.t,this.W.pick?this.W.pick(S):S);this.carry.tick(dt,S)}if(this.real)this.bend(dt,S);
    const me=S.P[this.me];
    for(let i=0;i<S.P.length;i++){const p=S.P[i];let v=this.H[i];const foe=p.team!==this.team;if(v.sig!==p.hero+p.skin+foe){v.dispose();this.boat?.[i]?.dispose();if(this.boat)this.boat[i]=null;v=this.H[i]=this.hero(p)}
      if(court&&p!==court.caster&&(!court.inside||!court.foes.includes(p))){
       v.g.visible=false;if(this.boat?.[i])this.boat[i].g.visible=false;
       fx.dome(i,0,0,0,1,'#fff',0);continue
      }
      const x=lerp(p._x??p.x,p.x,al),z=lerp(p._z??p.z,p.z,al),y=lerp(p._y??p.y,p.y,al);const far=Math.abs(x-p.x)+Math.abs(z-p.z)>6;v.x=(far?p.x:x)+(p.ox||0);v.z=(far?p.z:z)+(p.oz||0);v.y=y+(p.jp?0:this.gy(v.x,v.z));const g=v.g;
      if(!court||p!==court.caster||court.phase==='active'){const to=p.cos?.chant&&i===this.me?st.yaw:p.h;v.hh=(v.hh??p.h)+angDiff(v.hh??p.h,to)*(1-Math.exp(-(p.cos?.chant?9:22)*dt))}
      else{v.hh??=p.h;this.court.face(court,v,dt)}
      g.position.set(v.x,v.y,v.z);g.rotation.y=v.hh;g.rotation.x=0;g.rotation.z=0;v.fl=Math.max(0,v.fl-dt*7);v.u.uFlash.value=v.fl*.65;
      const sc=(S.big||1)*(p.boss?1.42:1)*(v.big||1);v.view=st.yaw;let vis=true;
      if(p.st==='dead'){if(!v.boom)v.explode();if(v.boom>1.05)vis=false}else if(p.st==='fall'){g.rotation.x=this.t*5;g.rotation.z=this.t*3;if(p.y<-9)vis=false}else if(v.boom)v.revive();
      const tub=p.tub>0&&p.st==='alive';
      if(tub){let b=(this.boat??=[])[i];if(!b){b=this.boat[i]=new FortView('duck',{c:foe?REDC:'#2f7df6',driver:p.hero==='duck'?'duck':p.hero});b.g.scale.setScalar(.78);this.g.add(b.g)}b.g.visible=true;b.g.position.set(v.x,v.y,v.z);b.g.rotation.y=v.hh;b.tick(dt,{v:14,boost:1,steer:0});vis=false;if(Math.random()<.7)fx.bubble(v.x-Math.sin(v.hh)*1.4,v.z-Math.cos(v.hh)*1.4,1);fx.put(v.x-Math.sin(v.hh)*1.7,.8,v.z-Math.cos(v.hh)*1.7,-Math.sin(v.hh)*6,0,-Math.cos(v.hh)*6,Math.random()<.5?'#7ff3ff':'#ffffff',.8,.1,.22,0,{add:.5})}else if(this.boat?.[i])this.boat[i].g.visible=false;
      g.visible=vis&&!p.erased;g.scale.setScalar(sc);if(vis)v.pose(dt,{speed:p.jp?0:hyp(p.vx,p.vz),h:v.hh,air:p.jp||p.dt>0?1:0,guard:p.guard>0,stun:p.stun>0});
      v.u.uAlpha.value=p.inv>0?.62+.2*Math.sin(this.t*16):1;v.u.uGlowK.value=p.over>0||p.amp>0?1.9:1;
      if(p.st==='alive'&&p.peer!=='echo'){const gy=v.y-(p.jp?p.y:0);fx.mark(v.x,v.z,(p.jp?.7:.95)*sc,'#0a1030',p.jp?.6:1,0,0,0,(p.jp?0:gy)+.07);const c=i===this.me?'#ffffff':foe?REDC:BLUE;fx.mark(v.x,v.z,.98*sc,c,i===this.me?.95:.8,1,v.hh,i===this.me?1:0,gy+.08);
        fx.dome(i,v.x,v.y+1.05,v.z,1.65*sc,p.guard>0?'#ffb64a':'#7fe6ff',court?.caster===p?(p.sh>0&&court.phase==='active'?.28:0):p.guard>0?.95:p.sh>0?.85:0);
        if(p.stun>0&&Math.random()<dt*14)fx.put(v.x+Math.sin(this.t*7)*.7,2.3,v.z+Math.cos(this.t*7)*.7,0,.4,0,'#ffe27a',.5,.2,.4,1,{spin:5});if(p.over>0&&Math.random()<dt*40)fx.put(v.x+(Math.random()-.5),.3+Math.random()*1.6,v.z+(Math.random()-.5),0,1,0,Math.random()<.5?'#fff07a':'#7ff3ff',.5,0,.3,1,{spin:6});if((p.haste>0||p.amp>0)&&Math.random()<dt*9)fx.put(v.x+(Math.random()-.5),.2,v.z+(Math.random()-.5),0,3,0,p.amp>0?'#ff9ad0':'#7dffb0',.4,.1,.5,p.amp>0?1:6,{rot:0});if(p.slow>0&&Math.random()<dt*8)fx.put(v.x+(Math.random()-.5),1.4,v.z+(Math.random()-.5),0,1,0,'#bff4ff',.35,.5,.5,2);
        if(p.storm>0)fx.mark(v.x,v.z,6.4,foe?'#ff4a55':'#5ec8ff',.5,2,0,0);if(p.slamT&&p.jp)fx.mark(p.tx,p.tz,5.6,foe?'#ff4a55':'#ffb64a',.9,2,0,p.jt/p.jT);if(!p.jp&&hyp(p.vx,p.vz)>5&&Math.random()<dt*7)fx.puff(v.x-Math.sin(v.hh)*.4,v.z-Math.cos(v.hh)*.4,1,'#ffffff',1,v.y+.15)}else fx.dome(i,0,0,0,1,'#fff',0)}
    // towers
    if(court)for(let i=0;i<S.T.length;i++)fx.dome(20+i,0,0,0,1,'#fff',0);
    else for(let i=0;i<S.T.length;i++){const t=S.T[i],v=this.T[i],r=v.ring.uniforms,n1=t.n?t.n[this.team]:0,n2=t.n?t.n[3-this.team]:0,hot=(n1&&n2)||(t.own&&t.own!==this.team?n1:n2)||(!t.own&&(n1||n2));v.set(this.rel(t.own));v.heat+=((hot?1:0)-v.heat)*(1-Math.exp(-5*dt));v.tick(dt,v.heat);let ty=st.yaw;if(t.type==='bastion'&&t.ah!==undefined&&this.t-(v.aT||-9)<1.4)ty=t.ah;if(t.ah!==v.la){v.la=t.ah;v.aT=this.t}v.ry=(v.ry??st.yaw)+angDiff(v.ry??st.yaw,ty)*(1-Math.exp(-7*dt));v.g.rotation.y=v.ry;
      const val=t.home?t.hp/1000:Math.abs(t.v)/100,side=t.home?this.rel(t.home):t.v===0?0:this.rel(t.v>0?1:2),pend=!t.home&&t.own&&Math.sign(t.v)!==(t.own===1?1:-1)?0:side;const A=TEAM[this.rel(t.own)].c,B=TEAM[t.home?this.rel(t.home):pend].c;r.uA.value.setRGB(...hex(t.home?(val<1?(side===1?REDC:BLUE):A):TEAM[t.own?this.rel(t.own):0].c));r.uB.value.setRGB(...hex(B));r.uV.value=val;r.uHot.value=v.heat;r.uT.value=this.t;
      if(t.home&&S.t<45){fx.dome(20+i,t.x,2.2,t.z,6.4,this.rel(t.home)===1?'#6fd0ff':'#ff8a90',S.t>42?.35+.3*Math.sin(this.t*20):.55)}else if(t.home&&t.ls>S.t)fx.dome(20+i,t.x,2.2,t.z,6.4,this.rel(t.home)===1?'#6fd0ff':'#ff8a90',.8);else fx.dome(20+i,0,0,0,1,'#fff',0);
      // fade towers that hide you
      const cx=st.cam.position.x,cz=st.cam.position.z;let a=1;if(me&&me.st==='alive'){const hx=me.x,hz=me.z,dx=hx-cx,dz=hz-cz,l=hyp(dx,dz),u=((t.x-cx)*dx+(t.z-cz)*dz)/l,w=Math.abs((t.x-cx)*dz-(t.z-cz)*dx)/l;if(u<l&&l-u<9.5&&w<2.6)a=.42}v.fa=(v.fa??1)+(a-(v.fa??1))*(1-Math.exp(-10*dt));v.mat.uniforms.uAlpha.value=v.cm.uniforms.uAlpha.value=v.fa>.98?1:v.fa}
    // built things
    const seen=new Set();for(const w of S.W){seen.add(w.id);let v=this.props.get(w.id);const foe=w.team!==this.team;if(!v){v={g:new THREE.Group(),k:w.k,fl:0,t:0};if(w.k==='well'){v.m=wellMat();const d=new THREE.Mesh(ge('disc1',()=>disc(1)),v.m);d.scale.setScalar(6.8);d.position.y=.12;v.g.add(d);v.d=d}else{v.m=clay();v.m.uniforms.uPaintOn.value=1;v.m.uniforms.uLum.value.set(.35,1,0,0);setV(v.m.uniforms.uPaint,foe?'#d8323f':'#2f6fe8');if(foe){v.m.uniforms.uGlowOn.value=1;setV(v.m.uniforms.uGlow,'#ffb0a0')}const b=new THREE.Mesh(w.k==='wall'?ge('wall',wallGeo):ge('tb',turretGeo),v.m);b.castShadow=b.receiveShadow=true;v.g.add(b);if(w.k==='turret'){v.h=new THREE.Mesh(ge('th',turretHead),v.m);v.h.position.y=1.05;v.h.castShadow=true;v.g.add(v.h)}}this.g.add(v.g);this.props.set(w.id,v);v.g.position.set(w.x,this.gy(w.x,w.z),w.z);v.g.rotation.y=w.k==='wall'?w.h:0;fx.puff(w.x,w.z,8)}
      v.t+=dt;v.w=w;const e=Math.min(1,v.t*5),s=e<1?1+Math.sin(e*Math.PI)*.25:1;if(w.k==='well'){v.m.uniforms.uT.value=this.t;v.d.scale.setScalar(6.8*Math.min(1,v.t*4)*Math.min(1,w.life*3));if(Math.random()<.8){const a=Math.random()*TAU,q=6;fx.put(w.x+Math.sin(a)*q,.4,w.z+Math.cos(a)*q,-Math.sin(a)*13,.8,-Math.cos(a)*13,'#d7b3ff',.5,.1,.42,5)}}else{v.g.scale.set(1,e*s,1);v.fl=Math.max(0,v.fl-dt*8);v.m.uniforms.uFlash.value=v.fl*.5;if(w.life<2)v.g.visible=Math.sin(this.t*24)>-.4;if(v.h)v.h.rotation.y=w.h}}
    for(const [id,v] of this.props)if(!seen.has(id)){v.g.removeFromParent();v.m.dispose();this.props.delete(id)}
    this.magic?.draw(S,dt,snd);
    fx.shots(S.S,dt,(x,z)=>this.gy(x,z));
    if(this.aim&&me&&me.st==='alive'){const h=Math.atan2(this.aim[0],this.aim[1]),k=KIT[me.hero],L=k.range,v=this.H[this.me];if(this.aim[2]==='ab'||this.aim[2]==='ul')fx.mark(v.x+Math.sin(h)*4,v.z+Math.cos(h)*4,2,'#ffd35a',.8,2,0,1);fx.mark(v.x+Math.sin(h)*L*.5,v.z+Math.cos(h)*L*.5,L*.5,'#ffffff',0,3,h);const n=6;for(let i=1;i<=n;i++)fx.mark(v.x+Math.sin(h)*L*i/n,v.z+Math.cos(h)*L*i/n,.42,'#ffffff',.75,1,0,0)}
    if(court)this.court.camera(court,dt);else this.camera(dt,S,me);fx.end(dt)}
  // space opens around him: wider while he speaks, everywhere while time is stopped
  bend(dt,S){const i=S.P.findIndex(p=>p.cos?.h&&p.st==='alive'&&!p.erased),p=S.P[i],v=this.H[i],q=p?.cos;if(S.domain?.inside)return;let want=0;
    if(p){const s=q.chant;want=S.stop?70:s?17+20*Math.min(1,s.t/3):q.grip||q.boss>0||q.free>0?24:15;const n=q.events?.at(-1)?.serial,k=q.events?.at(-1)?.key;
      if(n!==this.waveOf){this.waveOf=n;const big={ultimate:2.6,end:2.6,world:2.2,override:2.4,release:2.2,slam:2,rewind:1.6,erase:.8,return:.9,unleash:1.8,collapse:1.2,spawn:1.6}[k];if(big)this.real.wave(p.x,p.z,big)}
      this.lastX=v.x??p.x;this.lastZ=v.z??p.z;
      if(Math.random()<dt*18){const a=Math.random()*TAU,r=4.6;this.fx.put(this.lastX+Math.sin(a)*r,.3+Math.random()*3,this.lastZ+Math.cos(a)*r,-Math.sin(a+.7)*r*1.5,.5,-Math.cos(a+.7)*r*1.5,Math.random()<.5?'#ffcf87':'#a98bff',.36,.04,.6,1,{add:.6})}}
    this.real.tick(dt,want,this.lastX||0,this.lastZ||0);if(this.W.sky)this.W.sky.material.uniforms.uAmp.value=S.stop?1:q?.chant?.6:0}
  camera(dt,S,me){const st=this.st,c=this.cam;let fx=0,fz=0,d=st.portrait?34:26.5,p=st.portrait?1.02:.95;const m=S.m;
    if(S.phase==='ready'&&me?.cos?.h){fx=me.x;fz=me.z;const u=clamp((S.t+3.4)/3.4,0,1);d*=.92+u*.34;p=.42+.47*u;st.yaw=this.yaw;c.x=fx;c.z=fz}
    else if(S.phase==='ready'){const k=clamp((S.t+3.4)/2.9,0,1),e=k*k*(3-2*k),A=m.home[3-this.team],B=me||m.home[this.team];const C=[lerp(A.x,B.x,e),lerp(A.z,B.z,e)];fx=C[0];fz=C[1];d=lerp(d*1.5,d,e);p=lerp(.8,p,e);c.x=fx;c.z=fz}
    else if(S.phase==='over'){const t=S.T[S.home[3-(S.win||this.team)]];const f=S.echo?{x:0,z:9}:S.why==='home'?t:S.T.find(q=>q.own===S.win&&!q.home)||S.T[S.home[S.win||1]];fx=f.x;fz=f.z;d*=.9;st.yaw+=dt*.25;p=.7;this.noYaw=1}
    else if(me&&me.st==='alive'){const lx=clamp(me.vx*.28,-2.6,2.6)+Math.sin(me.aimH||0)*(me.aimT>0?1.3:0),lz=clamp(me.vz*.28,-2.6,2.6)+Math.cos(me.aimH||0)*(me.aimT>0?1.3:0);c.ox+=(lx-c.ox)*(1-Math.exp(-3*dt));c.oz+=(lz-c.oz)*(1-Math.exp(-3*dt));const v=this.H[this.me];fx=v.x+c.ox;fz=v.z+c.oz;if(S.echo){fx=v.x*.6;fz=9+(v.z-9)*.6;d*=1.12}if(me.jp)d*=1.12;{const G=me.cos?.grip,u=this.hold=(this.hold||0)+((G?1:0)-(this.hold||0))*(1-Math.exp(-3*dt));if(G){this.gx=G.x0+G.dx;this.gz=G.z0+G.dz}if(u>.01&&this.gx!==undefined){d*=1+.3*u;fx+=clamp((this.gx-v.x)*.4,-8,8)*u;fz+=clamp((this.gz-v.z)*.4,-8,8)*u}}if(v.big>1){this.near=(this.near||0)+((me.cos?.chant?1:0)-(this.near||0))*(1-Math.exp(-(me.cos?.chant?2.6:7)*dt));d*=(st.portrait?1.22:1.26)*(1-.2*this.near);p-=.09+(st.motion?.3:0)*this.near;fx-=Math.sin(st.yaw)*4.6*this.near;fz-=Math.cos(st.yaw)*4.6*this.near;const a=st.motion?v.fx.shake||0:0;d*=1-.055*a;if(a>.58)st.shake(.055*a)}}
    else if(me){const h=m.home[this.team];const k=me.rt<1?1:0;fx=k?h.x:c.x;fz=k?h.z:c.z}else{const t=S.T[Math.floor(this.t/7)%S.T.length];fx=t.x;fz=t.z;d*=1.1}
    const f=1-Math.exp(-(me?.jp?14:S.phase==='over'?2:9)*dt);c.x+=(fx-c.x)*f;c.z+=(fz-c.z)*f;c.d+=(d-c.d)*(1-Math.exp(-4*dt));st.focus.set(c.x,.4,c.z);st.dist=c.d;st.pitch+=(p-st.pitch)*(1-Math.exp(-4*dt));if(S.phase!=='over')st.yaw=this.yaw;st.up=0;st.place(dt,st.portrait?20:19)}
  labels(dt,S,opt={}){const st=this.st,c=st.begin(),me=S.P[this.me];
    if(S.domain&&S.domain.phase!=='active'){this.numbers(c,dt);return}
    // towers: name tag up close, arrows when something needs you
    if(!S.domain&&!S.echo)for(let i=0;i<S.T.length;i++){const t=S.T[i],inf=TOWERS[t.type],rel=this.rel(t.own),d=me?hyp(t.x-me.x,t.z-me.z):99,col=['#ffc53a','#4d9bff','#ff4d58'][rel],n1=t.n?t.n[this.team]:0,n2=t.n?t.n[3-this.team]:0,danger=rel===1&&n2>0;const top=st.proj(t.x,t.home?6.9:7.6,t.z);
      if(top.on&&top.x>0&&top.x<st.w&&top.y>0&&top.y<st.h){if(d<11&&S.phase!=='ready'){const s=t.home?(rel===1?'HOME TOWER':'RIVAL HOME'):inf.name.toUpperCase(),s2=t.home?(rel===1?'PROTECT IT':S.t<45?'SHIELDED':'CAPTURE TO WIN'):inf.tag;c.font='800 14px "Archivo",sans-serif';const w=Math.max(c.measureText(s).width,c.measureText(s2).width*.93,72)+26,y=Math.max(76,top.y-24);cut(c,top.x-w/2,y,w,39,8);c.fillStyle='rgba(11,20,38,.88)';c.fill();c.fillStyle=col;c.fillRect(top.x-w/2+8,y+36.5,w-16,2.5);text(c,s,top.x,y+12,14,'#fff');text(c,s2,top.x,y+27,13,col,null,'center',800);
          if(t.home){const bw=Math.max(w,96);c.fillStyle='#0b1426';c.fillRect(top.x-bw/2,y+43,bw,9);c.fillStyle=rel===1||t.home===this.team?'#4d9bff':'#ff4d58';c.fillRect(top.x-bw/2+1.5,y+44.5,(bw-3)*t.hp/1000,6)}}}
      else if(S.phase!=='over'&&(danger||t.home&&t.home===this.team&&t.hp<900||(S.t<14&&rel===0&&d<44))){this.arrow(c,t,danger||t.home?'#ff4d58':'#ffc53a',t.home?'HOME':'',danger)}}
    for(let i=0;i<S.P.length;i++){const p=S.P[i],v=this.H[i];if(p.erased||p.st!=='alive'||p.peer==='echo'||S.phase==='over'||i===this.me&&p.cos?.h)continue;const s=st.proj(v.x,v.y+(HEROES[p.hero].h*(v.big>1?1.18:1)+.55)*(S.big||1)*(p.boss?1.42:1)*(v.big||1),v.z);if(!s.on)continue;const mine=i===this.me,foe=p.team!==this.team,w=S.domain?36:mine?66:52,h=S.domain?4:mine?9:7,x=s.x-w/2,y=s.y-h,k=clamp(p.hp/p.max,0,1);v.lag=Math.max(k,(v.lag??k)-dt*.55);
      c.fillStyle='rgba(9,16,32,.9)';c.fillRect(x-1.5,y-1.5,w+3,h+3);c.fillStyle='#fff';c.globalAlpha=.75;c.fillRect(x,y,w*v.lag,h);c.globalAlpha=1;c.fillStyle=mine?'#5fe38f':foe?'#ff4d58':'#4d9bff';c.fillRect(x,y,w*k,h);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,y,w*k,h*.35);if(p.sh>0){c.fillStyle='#aef4ff';c.fillRect(x,y-3.5,w*Math.min(1,p.sh/520),3)}c.fillStyle='rgba(9,16,32,.55)';const seg=p.max/400;for(let q=1;q<seg;q++)c.fillRect(x+w*q/seg-.5,y,1,h);
      if(S.domain)continue;
      text(c,p.name,s.x,y-10,mine?14:13,mine?'#ffffff':foe?'#ffb3b8':'#bfe0ff','rgba(9,16,32,.9)','center',800,3);const sp=p.seal&&sealPic(p.seal);if(sp)c.drawImage(sp,s.x+c.measureText(p.name).width/2+3,y-19,18,18);if(p.ult>=100&&!foe){boltAt(c,x-10,y+h/2,7.5,'#ffd35a','#0b1426')}
      if(p.callT>0&&!foe){const a=Math.min(1,p.callT*3),b=1+Math.max(0,p.callT-2.15)*2.4;c.globalAlpha=a;const s2=CALLS[p.callK-1],z=21*b;text(c,s2,s.x,y-29,z,['','#ffd35a','#ff8fd0','#6dffa8','#7fe6ff'][p.callK],'#0b1426','center',900,6);c.globalAlpha=1}else if(v.ack>0){v.ack-=dt;text(c,'OK!',s.x,y-24,14,'#ffffff','#0b1426','center',900,4)}}
    for(const w of S.W)if(w.k!=='well'&&w.hp<w.max){const s=st.proj(w.x,2.9,w.z);if(s.on){c.fillStyle='rgba(9,16,32,.85)';c.fillRect(s.x-20,s.y,40,5);c.fillStyle=w.team===this.team?'#7fe6ff':'#ff8a90';c.fillRect(s.x-19,s.y+1,38*w.hp/w.max,3)}}
    this.numbers(c,dt)}
  numbers(c,dt){for(const n of this.nums){n.t+=dt;const s=this.st.proj(n.x,n.y+n.t*2.2,n.z);if(!s.on)continue;const k=n.t/.85,z=(n.big?25:17)*(n.t<.1?.6+n.t*5:1.1-Math.min(.1,(n.t-.1)*.4));c.globalAlpha=clamp(2.4-k*2.4,0,1);text(c,n.s,s.x,s.y,z,n.c,'#0b1426','center',900,n.big?6:4.5);c.globalAlpha=1}this.nums=this.nums.filter(n=>n.t<.85)}
  arrow(c,t,col,label,pulse){const st=this.st,s=st.proj(t.x,1,t.z);let dx=s.x-st.w/2,dy=s.y-st.h/2;if(s.z>1){dx=-dx;dy=-dy}const l=hyp(dx,dy)||1;dx/=l;dy/=l;const mx=st.w/2-46,my=st.h/2-(dy>0?(st.portrait?262:104):st.portrait?190:92),k=Math.min(mx/Math.max(.001,Math.abs(dx)),my/Math.max(.001,Math.abs(dy))),x=st.w/2+dx*k,y=st.h/2+dy*k,r=pulse?1+.16*Math.sin(this.t*10):1;c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.scale(r,r);c.beginPath();c.moveTo(20,0);c.lineTo(6,-13);c.lineTo(6,13);c.closePath();c.fillStyle=col;c.fill();c.rotate(-Math.atan2(dy,dx));c.beginPath();c.arc(0,0,13,0,7);c.fillStyle='#0b1426';c.fill();c.lineWidth=3;c.strokeStyle=col;c.stroke();c.restore();boltAt(c,x,y,8,col);if(label)text(c,label,x,y+26,13,'#fff','#0b1426')}
  dispose(){this.real?.dispose();spaceOn(false);this.carry?.dispose();this.court?.dispose();this.magic?.dispose();for(const v of this.H)v.dispose();for(const b of this.boat||[])b?.dispose();for(const v of this.T){v.ring.dispose();v.dispose()}for(const v of this.props.values())v.m.dispose();this.fx.dispose();dropDiscs(this.g);this.g.removeFromParent();this.st.world(null);dropWorld(this.W)}
}

/* ---------- Fort Rally ---------- */
let cg;const crystalGeo=()=>cg??=(()=>{const k=new Kit();k.at(0,.62,0,q=>{const P=[],n=6;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,r=.42,p=(t,y,s=1)=>[Math.sin(t)*r*s,y,Math.cos(t)*r*s];q.poly([p(a,.12),p(b,.12),[0,.72,0]],{c:i%2?'#c99bff':'#a56bff',g:.55,gl:.9});q.poly([p(b,-.12),p(a,-.12),[0,-.6,0]],{c:i%2?'#8a4be8':'#7338d6',g:.5,gl:.9});q.poly([p(a,-.12),p(b,-.12),p(b,.12),p(a,.12)],{c:'#e2c8ff',g:.6,gl:.9})}});return k.build()})();
export class RallyView{
  constructor(stage,S,me){this.st=stage;this.S=S;this.me=me;stage.world(this.W=buildArena(S.map,stage.q));this.fx=new FX(stage.scene,stage.q);this.g=new THREE.Group();stage.scene.add(this.g);this.t=0;this.nums=[];this.F=S.F.map(f=>this.fort(f));this.cm=new THREE.InstancedMesh(crystalGeo(),clay(),170);this.cm.castShadow=true;this.cm.frustumCulled=false;this.cm.count=0;this.g.add(this.cm);this.o=new THREE.Object3D();this.age=new Map();this.cam={y:S.F[Math.max(0,me)].h+Math.PI,x:0,z:0,d:17,fov:58};stage.roll=0}
  fort(f){const v=new FortView(f.hull,{parts:f.parts,c:FCOL[f.c%8],driver:f.hero,skin:skinOf(f.hero,f.skin)});v.sig=f.hull+f.hero+f.skin+f.c;v.ps=JSON.stringify(f.parts);v.fl=0;this.g.add(v.g);return v}
  pre(S){for(const p of S.F){p._x=p.x;p._z=p.z;p._y=p.y;p._h=p.h}}
  num(x,y,z,s,c,big){if(this.nums.length>22)this.nums.shift();this.nums.push({x,y,z,s,c,t:0,big})}
  event(e,snd){const S=this.S,fx=this.fx,[,k,a,b,c,d]=e,f=typeof a==='number'?S.F[a]:null,me=this.me,mf=S.F[me],near=p=>p&&mf&&hyp(p.x-mf.x,p.z-mf.z)<32;
    if(k==='get'){fx.burst(3,c,1,d,{c:['#e2c8ff','#ffffff'],sp:5,s0:.4,life:.3,k:1});if(a===me){this.acc=(this.acc||0)+b;this.accT=.5;snd?.('crystal',{n:(this.combo=(this.accC>0?this.combo+1:0))});this.accC=1.1}}
    else if(k==='ram'){const v=S.F[b];if(near(v)){const x=(f.x+v.x)/2,z=(f.z+v.z)/2;fx.burst(16,x,1.4,z,{c:['#ffffff','#ffd35a','#ff8a3a'],sp:13,s0:.8,life:.4,k:5,drag:2});fx.ring(x,z,.5,4,'#ffffff',.3,1);snd?.('ram',{big:c>120})}if(a===me){this.num(v.x,4,v.z,'RAM!','#ffd35a',1);this.st.shake(.45)}if(b===me)this.st.shake(.65)}
    else if(k==='scat'){if(a===me){this.num(f.x,3.6,f.z,'-'+b,'#ff8a90',1);snd?.('drop')}if(near(f))fx.burst(8,f.x,1.4,f.z,{c:['#c99bff','#8a52f0','#ffffff'],sp:9,up:4,s0:.5,life:.5,k:1,grav:14})}
    else if(k==='hit'){this.F[a].fl=1;if(c===me||a===me)snd?.(a===me?'hurt':'hit',{});if(near(f))fx.hit(f.x,1.6,f.z,FCOL[f.c%8])}
    else if(k==='block'){if(near(f)){fx.ring(f.x,f.z,1,3.4,'#8fe6ff',.35);snd?.('pop')}}
    else if(k==='wreck'){if(near(f)){fx.ko(f.x,f.z,FCOL[f.c%8]);fx.burst(22,f.x,1.6,f.z,{c:['#f4f4ec',FCOL[f.c%8],'#17223c'],sp:11,up:6,s0:.7,s1:.5,life:1.1,k:4,grav:22,spin:9});snd?.('ko',{me:b===me||a===me})}if(b===me){this.num(f.x,5,f.z,'WRECKED! +5','#ffd35a',1);this.st.shake(.5)}if(a===me)this.st.shake(1)}
    else if(k==='fire'){const v=this.F[a],m=v.guns[b];if(m)m.position.z-=.0;if(near(f)){const h=f.h+(f.aim||0);fx.puff(f.x+Math.sin(h)*f.r*1.2,f.z+Math.cos(h)*f.r*1.2,2,'#ffffff',2,2.2);snd?.('cannon',{me:a===me})}}
    else if(k==='jump'){if(near(f)){fx.puff(f.x,f.z,8);snd?.('pad')}if(a===me)this.num(f.x,4,f.z,'AIR TIME!','#7ff3ff',1)}else if(k==='land'){fx.puff(f.x,f.z,9);if(a===me){this.st.shake(.3);snd?.('thud')}}
    else if(k==='bonk'){if(a===me){this.st.shake(.35);snd?.('thud')}fx.puff(f.x,f.z,4)}else if(k==='gate'){if(near(f)){fx.burst(12,f.x,1.4,f.z,{c:['#ff5b63','#ffd35a','#ffffff'],sp:10,s0:.7,life:.4,k:5});snd?.('gate')}if(a===me)this.st.shake(.6)}
    else if(k==='part'){fx.confetti(f.x,f.z,[FCOL[f.c%8],'#ffffff','#ffd35a'],a===me?40:12,2);if(a===me)snd?.('build')}else if(k==='spawn'){fx.ring(f.x,f.z,.5,4,FCOL[f.c%8],.5);if(a===me)snd?.('spawn')}else if(k==='rush'){const p=S.a.posts[0];fx.confetti(p.x,p.z,['#c99bff','#8a52f0','#ffffff'],70,3);fx.ring(p.x,p.z,2,14,'#c99bff',.8);snd?.('rush')}
    else if(k==='fizz')fx.spark(b,1.2,c,'#ffffff',3);else if(k==='call'&&a===me)snd?.('call',{k:b,me:1})}
  update(dt,S,al=1){const st=this.st,fx=this.fx;this.S=S;this.t+=dt;this.accC=Math.max(0,(this.accC||0)-dt);if(this.acc&&(this.accT-=dt)<=0){const f=S.F[this.me];this.num(f.x,4.2,f.z,'+'+this.acc,'#dcbcff',this.acc>7);this.acc=0}fx.begin();this.W.tick(dt,this.t,S);
    for(let i=0;i<S.F.length;i++){const f=S.F[i];let v=this.F[i];if(v.sig!==f.hull+f.hero+f.skin+f.c){v.dispose();v=this.F[i]=this.fort(f)}const ps=JSON.stringify(f.parts);if(ps!==v.ps){v.ps=ps;v.setParts(f.parts)}
      const jump=Math.abs((f._x??f.x)-f.x)+Math.abs((f._z??f.z)-f.z)>8;v.x=(jump?f.x:lerp(f._x??f.x,f.x,al))+(f.ox||0);v.z=(jump?f.z:lerp(f._z??f.z,f.z,al))+(f.oz||0);v.y=lerp(f._y??f.y,f.y,al);v.h=(f._h??f.h)+angDiff(f._h??f.h,f.h)*al;v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.h;const on=f.st==='alive';v.g.visible=on&&!(f.inv>0&&Math.sin(this.t*26)>.55);v.fl=Math.max(0,v.fl-dt*7);v.u.uFlash.value=v.fl*.55;if(!on)continue;
      v.tick(dt,{v:f.v||0,steer:f.steer,boost:f.bo,aim:f.aim||0,shieldUp:f.dr>0,wob:f.stun>0?1:0});fx.mark(v.x,v.z,f.r*1.35,'#0a1030',.9,0);fx.mark(v.x,v.z,f.r*1.4,i===this.me?'#ffffff':FCOL[f.c%8],.75,1,v.h,i===this.me?1:0);
      const sx=Math.sin(v.h),cx=Math.cos(v.h);if(f.bo){const k=2;for(let j=0;j<k;j++)fx.put(v.x-sx*(f.r+1)+(Math.random()-.5)*.6,.9+v.y,v.z-cx*(f.r+1)+(Math.random()-.5)*.6,-sx*9,.3,-cx*9,Math.random()<.5?'#7ff3ff':Math.random()<.5?'#ffffff':'#ffb64a',1.1,.1,.26,0,{add:.55})}if(Math.abs(f.v||0)>6&&Math.random()<dt*9)fx.puff(v.x-sx*f.r,v.z-cx*f.r,1,S.a.ice?'#ffffff':'#e9e6f7',1);if(f.hp/f.max<.35&&Math.random()<dt*9)fx.put(v.x,2.4,v.z,0,3,0,'#4a5270',.6,1.6,.8,3)}
    // crystals
    let n=0;const o=this.o;for(const c of S.C){if(n>=170)break;const a0=this.age.get(c.id)??this.t;if(!this.age.has(c.id))this.age.set(c.id,this.t);const g=Math.min(1,(this.t-a0)*4),big=c.v>=4?1.75:1;o.position.set(c.x,Math.sin(this.t*3+c.id)*.12+(c.cool>0?Math.sin(Math.min(1,(.45-c.cool)/.45)*Math.PI)*1.6:0),c.z);o.rotation.y=this.t*2+c.id;o.scale.setScalar(big*g);o.updateMatrix();this.cm.setMatrixAt(n++,o.matrix)}this.cm.count=n;this.cm.instanceMatrix.needsUpdate=true;if(this.age.size>500){const s=new Set(S.C.map(c=>c.id));for(const k of this.age.keys())if(!s.has(k))this.age.delete(k)}
    fx.shots(S.S.map(s=>({...s,team:0,r:.36})),dt,()=>.75);this.camera(dt,S);fx.end(dt)}
  camera(dt,S){const st=this.st,c=this.cam,f=S.F[this.me]||S.F[0],v=this.F[f.id],po=st.portrait;let d=(po?21:16.5)+S_size(f)*.32+(this.F[f.id].top||2)*.55,p=po?.62:.5,fov=(po?66:57)+(f.bo?9:0);
    if(S.phase==='ready'){const k=clamp((S.t+3.4)/3,0,1),e=k*k*(3-2*k);d=lerp(48,d,e);p=lerp(.75,p,e);c.y=f.h+Math.PI+(1-e)*1.7}else if(S.phase==='over'){c.y+=dt*.35;d=15;p=.4;fov=50}
    else if(f.st==='alive'){const want=f.h+Math.PI,sp=Math.min(1,Math.abs(f.v||0)/7);c.y+=angDiff(c.y,want)*(1-Math.exp(-(1.1+sp*1.9)*dt))}
    c.d+=(d-c.d)*(1-Math.exp(-3*dt));c.fov+=(fov-c.fov)*(1-Math.exp(-5*dt));st.pitch=p;st.yaw=c.y;st.dist=c.d;st.fov=c.fov;st.up=0;const a=po?2.5:3.6;st.focus.set(v.x-Math.sin(c.y)*a,1.7+v.y*.5,v.z-Math.cos(c.y)*a);st.place(dt,30)}
  labels(dt,S){const st=this.st,c=st.begin();const lead=S.order?.[0]?.id;for(let i=0;i<S.F.length;i++){const f=S.F[i],v=this.F[i];if(f.st!=='alive'||S.phase==='over')continue;const mf=S.F[this.me],mine=i===this.me,s=st.proj(v.x,v.y+(v.top||2)+1.5,v.z);if(!s.on||s.z>.9985||!mine&&mf&&hyp(f.x-mf.x,f.z-mf.z)>(i===lead?60:36))continue;const w=mine?74:58,x=s.x-w/2,y=s.y,k=clamp(f.hp/f.max,0,1);c.fillStyle='rgba(9,16,32,.9)';c.fillRect(x-1.5,y-1.5,w+3,9);c.fillStyle=mine?'#5fe38f':FCOL[f.c%8];c.fillRect(x,y,w*k,6);text(c,f.name,s.x,y-10,mine?14:13,'#fff','rgba(9,16,32,.9)','center',800,3.5);text(c,String(f.cr|0),s.x+7,y-25,14,'#e6d0ff','#0b1426','center',900,4);{const w2=c.measureText(String(f.cr|0)).width/2;c.save();c.translate(s.x-w2-5,y-25);c.beginPath();c.moveTo(0,-7);c.lineTo(5,0);c.lineTo(0,7);c.lineTo(-5,0);c.closePath();c.lineWidth=4;c.strokeStyle='#0b1426';c.stroke();c.fillStyle='#b77bff';c.fill();c.restore()};if(i===lead){c.save();c.translate(s.x,y-45);c.beginPath();for(const [px,py] of[[-12,6],[-14,-7],[-6,0],[0,-10],[6,0],[14,-7],[12,6]])c.lineTo(px,py);c.closePath();c.fillStyle='#ffc53a';c.strokeStyle='#0b1426';c.lineWidth=4;c.stroke();c.fill();c.restore()}}
    for(const n of this.nums){n.t+=dt;const s=st.proj(n.x,n.y+n.t*2.4,n.z);if(!s.on)continue;c.globalAlpha=clamp(2.6-n.t*2.6,0,1);text(c,n.s,s.x,s.y,n.big?23:17,n.c,'#0b1426','center',900,5);c.globalAlpha=1}this.nums=this.nums.filter(n=>n.t<1)}
  dispose(){for(const v of this.F)v.dispose();this.cm.material.dispose();this.cm.dispose();this.fx.dispose();dropDiscs(this.g);this.g.removeFromParent();this.st.world(null);dropWorld(this.W)}
}
export function boltAt(c,x,y,s,fill,stroke){c.beginPath();BOLT.forEach((p,i)=>c[i?'lineTo':'moveTo'](x+p[0]*s,y-p[1]*s));c.closePath();if(stroke){c.lineWidth=s*.45;c.lineJoin='round';c.strokeStyle=stroke;c.stroke()}c.fillStyle=fill;c.fill()}
const S_size=f=>{let n=0;for(const k in f.parts)n+=f.parts[k];return n};
