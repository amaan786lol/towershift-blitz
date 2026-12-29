// The 3D scene behind the menus: your squad in front of the home tower, like the shot in the video.
import {THREE,TEAM,hex} from './engine.js';
import {HeroView,TowerView,FortView,HEROES,HULLS,PART_IDS} from './models.js';
import {buildBlitz,dropWorld,ringMat,disc} from './world.js';
import {MAPS,angDiff,TAU} from './maps.js';
import {FCOL} from './rally.js';
import {FX} from './fx.js';
import {skinOf} from './view.js';
import {HushDoll} from './doll.js';
import {unpack} from './meshdata.js';
import {spaceOn,toSpace,Reality} from './space.js';
import {setV} from './engine.js';

function stripes(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#2b20a0';x.fillRect(0,0,1024,512);x.fillStyle='#4336bd';for(let i=-2;i<10;i++){const a=i*128;x.beginPath();x.moveTo(a+100,0);x.lineTo(a+126,0);x.lineTo(a+26,512);x.lineTo(a,512);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;return t}
const DEMO=[{},{keep:1},{keep:1,cannon:1},{keep:1,cannon:2,wall:1},{keep:2,cannon:2,wall:1,plow:1},{keep:3,cannon:3,wall:2,plow:1,boost:1},{keep:4,cannon:3,wall:2,plow:2,boost:2,drone:1,magnet:1,medic:1}];
export class Lobby{
  constructor(stage,cosmic=false){this.st=stage;this.cosmic=cosmic=cosmic&&!stage.r.software;spaceOn(cosmic);if(cosmic)this.real=new Reality();this.t=0;this.g=new THREE.Group();this.V={};this.mode='';this.pop=0;this.spin=0;this.yawO=0;this.yawV=0;this.fx=new FX(stage.scene,stage.q);{const h=MAPS.sky.home[1];stage.world(this.W=buildBlitz('sky',Math.min(2,stage.q),false,o=>o.x>h.x+3||o.x>h.x-5&&Math.abs(o.z-h.z)>8.2));if(cosmic){toSpace(this.W,setV);stage.world(this.W)}}stage.scene.add(this.g);this.bg=this.W.bg;this.str=stripes();
    const h=this.h=MAPS.sky.home[1];this.tw=new TowerView('beacon',1);this.tw.g.position.set(h.x,0,h.z);this.tw.set(1,true);this.tw.g.rotation.y=-Math.PI/2;this.g.add(this.tw.g);this.ring=ringMat();const d=new THREE.Mesh(disc(5.9),this.ring);d.position.set(h.x,.06,h.z);this.ring.uniforms.uR.value=5.9;this.ring.uniforms.uV.value=1;this.ring.uniforms.uA.value.setRGB(...hex(TEAM[1].c));this.ring.uniforms.uB.value.setRGB(...hex(TEAM[1].c));this.g.add(d);this.tw.ringM=d;
    this.c={y:-Math.PI/2,p:.16,d:9,f:30,sx:0,sy:0,x:h.x-5.6,h:1.2,z:h.z};this.first=1}
  hero(slot,id,skin){if(id==='hush'&&(!unpack('hush')||this.st.r.software))id='rook';const k=id+'/'+(skin|0),v=this.V[slot];if(v?.k===k)return v;v?.dispose();const n=this.V[slot]=id==='hush'?new HushDoll():new HeroView(id,{skin:skinOf(id,skin)});n.k=k;n.wv=Math.random()*5;this.g.add(n.g);return n}
  drop(slot){this.V[slot]?.dispose();delete this.V[slot]}
  // o: {mode, hero, skin, squad:[[id,skin]…], hull, parts, colour}
  set(o){const was=this.mode,wh=this.o?.hero+'/'+this.o?.skin;this.o=o;this.mode=o.mode;const fort=o.mode==='fort',title=o.mode==='title';
    this.W.g.visible=!title;this.tw.g.visible=this.tw.ringM.visible=!title;this.st.scene.background=title?this.str:this.bg;
    if(fort)this.drop('me');else{this.hero('me',o.hero,o.skin);if(was&&wh!==o.hero+'/'+o.skin&&!title){this.pop=1;const p=this.at('me');this.fx.confetti(p[0],p[2],[HEROES[o.hero].c||'#ffb56b','#ffffff','#ffd35a'],26,1.2)}}
    const sq=fort||o.mode==='heroes'||o.mode==='reveal'?[]:o.squad||[];for(let i=0;i<4;i++)if(sq[i])this.hero('s'+i,sq[i][0],sq[i][1]);else this.drop('s'+i);
    const fk=fort?o.hull+'/'+o.hero+'/'+o.skin:'';if(this.fk!==fk){this.fort?.dispose();this.fort=null;this.fk=fk;if(fort){this.fort=new FortView(o.hull,{parts:{},c:FCOL[o.colour||0],driver:o.hero==='hush'?'rook':o.hero,skin:skinOf(o.hero,o.skin)});this.g.add(this.fort.g);this.demo=0;this.dt=0;this.pop=1}}
    if(this.fort)this.fort.setColor(FCOL[o.colour||0]);if(was!==o.mode&&(title||was==='title'||!was))this.first=1;this.yawO=0}
  at(s){const h=this.h,b=h.x-6.4;return s==='me'?[b-.4,0,h.z]:s==='s0'?[b+1.25,0,h.z-2.1]:s==='s1'?[b+1.25,0,h.z+2.1]:s==='s2'?[b+2.4,0,h.z-4]:[b+2.4,0,h.z+4]}
  tap(){const v=this.V.me;if(!v)return;(this.tp=!this.tp)?v.punch():v.spell();v.squash=.7;const p=this.at('me');this.fx.spark(p[0]-.6,1.6,p[2],HEROES[this.o.hero].c||'#ffb56b',9)}
  drag(dx){this.yawO+=dx*.011;this.yawV=dx*.011*50}
  update(dt){const st=this.st,o=this.o,po=st.portrait,t=this.t+=dt;if(!o)return;this.fx.begin();this.W.tick(dt,t,null);if(this.real){const p=this.at('me');this.real.tick(dt,o.mode==='heroes'?9:7,p[0],p[2])}this.str.offset.x=-t*.02;this.str.repeat.x=Math.min(2.4,st.w/st.h/2);
    this.yawO+=this.yawV*dt;this.yawV*=Math.exp(-3*dt);if(Math.abs(this.yawV)<.05)this.yawO*=Math.exp(-.8*dt);this.pop=Math.max(0,this.pop-dt*2.2);
    const face=-Math.PI/2;for(const s in this.V){const v=this.V[s],p=this.at(s),me=s==='me';let x=p[0],z=p[2];if(o.mode==='title'){const i=me?0:+s[1]+1,q=po?[[0,0],[-1.45,1.15],[1.45,1.15],[-2.5,2.5],[2.5,2.5]][i]:[[0,0],[1.1,1.72],[1.0,-1.72],[2.3,.95],[2.3,-.95]][i];if(po){x=p[0]+q[1];z=this.h.z+q[0]}else{x=this.h.x-6.8+q[0];z=this.h.z+q[1]}}
      const h=face+(me?this.yawO:0)+(o.mode==='title'?0:me?0:(z<this.h.z?.25:-.25));v.g.position.set(x,0,z);v.g.rotation.y=h;v.wv-=dt;if(v.wv<0){v.wv=3+Math.random()*5;if(!me||o.mode!=='hub')Math.random()<.5?v.punch():v.spell()}v.pose(dt,{speed:0,h:0});v.g.scale.setScalar(me&&this.pop?1+Math.sin(this.pop*9)*.12*this.pop:1);if(o.mode!=='title'){this.fx.mark(x,z,.95,'#0a1030',1,0,0,0,.07);if(me)this.fx.mark(x,z,1.05,'#ffffff',.9,1,h,0,.08)}}
    this.tw.tick(dt,0);this.ring.uniforms.uT.value=t;
    if(this.fort){const p=this.at('me');this.fort.g.position.set(p[0],0,p[2]);this.fort.g.rotation.y=face-.75+this.yawO+Math.sin(t*.35)*.25;this.fort.tick(dt,{v:3.2,steer:Math.sin(t*.9)*.6,aim:Math.sin(t*.7)*.7});this.dt+=dt;if(this.dt>1.9){this.dt=0;this.demo=(this.demo+1)%DEMO.length;this.fort.setParts(DEMO[this.demo])}this.fx.mark(p[0],p[2],2.6,'#0a1030',1,0,0,0,.07)}
    // where the camera wants to be, and where on screen the hero should sit
    const M=o.mode,W={title:{p:.05,d:po?11.6:10.7,f:30,h:po?1.05:1.1,sx:po?0:.6,sy:po?.36:0},hub:{p:.13,d:po?14.2:10.4,f:30,h:po?1.4:1.55,sx:0,sy:po?.1:-.02},heroes:{p:.1,d:po?12.8:7.6,f:30,h:1.18,sx:po?0:.42,sy:po?.41:-.03},reveal:{p:.1,d:po?10.4:9.4,f:30,h:1.1,sx:0,sy:po?.34:.3},fort:{p:.3,d:po?17:13.6,f:30,h:1.7,sx:po?0:.42,sy:po?.66:-.02},away:{p:.34,d:24,f:36,h:3,sx:0,sy:0}}[M]||{p:.2,d:15,f:32,h:2.4,sx:0,sy:0};
    const c=this.c,k=this.first?1:1-Math.exp(-5*dt);this.first=0;for(const q of['p','d','f','sx','sy','h'])c[q]+=(W[q]-c[q])*k;const y=-Math.PI/2+Math.sin(t*.22)*(M==='title'?.03:.05);
    st.yaw=y;st.pitch=c.p;st.dist=c.d;st.fov=c.f;st.up=0;st.roll=0;st.focus.set(this.h.x-6.8,c.h,this.h.z);st.cam.setViewOffset(st.w,st.h,-c.sx*st.w/2,c.sy*st.h/2,st.w,st.h);st.place(dt,13);if(M==='title'){st.scene.fog.near=900;st.scene.fog.far=1200}this.fx.end(dt)}
  dispose(){this.real?.dispose();spaceOn(false);for(const s in this.V)this.V[s].dispose();this.fort?.dispose();this.tw.ringM.geometry.dispose();this.ring.dispose();this.tw.dispose();this.fx.dispose();this.g.removeFromParent();this.st.cam.clearViewOffset();this.st.scene.background=this.bg;this.st.world(null);dropWorld(this.W);this.str.dispose()}
}
