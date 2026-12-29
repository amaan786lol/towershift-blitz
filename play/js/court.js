// Cathedral of Silence. A suspended astrolabe, two colonnades, an eclipse,
// and a real curved barrier that breaks apart a panel at a time.
import {THREE as T} from './engine.js';
import {LAW} from './domain.js';
const {PI,sin,cos,max,min,pow}=Math,tau=2*PI,lerp=(a,b,x)=>a+(b-a)*x,clamp=x=>min(1,max(0,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x)),rad=LAW.radius;
const rng=(a=245177)=>()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);
function surface(w,h){
 const v=document.createElement('canvas');v.width=w;v.height=h;return v.getContext('2d')
}
function ring(c,x,y,r,col,w=1,s=0,e=tau){
 c.beginPath();c.arc(x,y,r,s,e);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function poly(c,pts,col,w=1,fill=false){
 c.beginPath();for(const p of pts)c.lineTo(...p);
 if(fill){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function haze(c,x,y,r,f){
 const g=c.createRadialGradient(x,y,0,x,y,r);for(const [i,v] of f)g.addColorStop(i,v);
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function heavens(ratio){
 const w=Math.round(1620*min(1,ratio)),h=Math.round(1620*min(1,1/ratio)),R=rng();
 const c=surface(w,h),sky=c.createLinearGradient(0,0,0,h),x=w*.5,y=h*(ratio<.9?.245:.18),r=min(w*.191,h*.104);
 for(const [k,v] of [[0,'#040315'],[.23,'#1f113e'],[.42,'#59306c'],[.47,'#241343'],[.75,'#100a24'],[1,'#030410']])sky.addColorStop(k,v);
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.globalCompositeOperation='lighter';
 for(let i=0;i<650;i++){
  const ax=w*R(),j=ax/w,b=y+h*(.078*sin(8*j-2)+.19*(R()-.5)),d=h*(.008+R()**2*.15);
  haze(c,ax,b,d,[[0,i%5?'#45137219':'#2d418323'],[1,'#28002400']])
 }
 for(let i=0;i<1960;i++){
  const X=R()*w,Y=R()*h,D=R()**7*1.8+.25;
  c.fillStyle=i%6?'#e3caff92':'#ffd7a7be';c.fillRect(X,Y,D,D);
  if(i%60===0)haze(c,X,Y,6*D,[[0,'#dbdcffbc'],[.31,'#9cbaff32'],[1,'#8000ff00']])
 }
 haze(c,x,y,4.7*r,[[0,'#ffc899'],[.21,'#ff7a46cc'],[.33,'#ce48126c'],[.56,'#932a5838'],[1,'#44219600']]);
 c.translate(x,y);
 for(let j=0;j<980;j++){
  const a=j*tau/980,l=r*(1+pow(R(),4)*.77+sin(6*a)*.075*(1+sin(a*12)));
  poly(c,[[cos(a)*r,sin(a)*r],[cos(a+.065)*l,sin(a+.065)*l]],'#ff8b2818',r*(.014+.048*R()))
 }
 for(let i=0;i<25;i++){
  const a=R()*tau;
  ring(c,0,0,r*(1+R()**2*.26),i%4?'#ff9b4340':'#fff5b490',R()*2+.5,a,a+R()*2.6)
 }
 for(const k of [1.21,1.29,1.9,2.86])ring(c,0,0,r*k,'#ffdda33c',1);
 for(let i=0;i<96;i++){
  const a=i*tau/96,b=i%8?1.305:1.43;
  poly(c,[[cos(a)*r*1.27,sin(a)*r*1.27],[cos(a)*r*b,sin(a)*r*b]],'#ffe7b29c',i%8?1:2)
 }
 c.globalCompositeOperation='source-over';
 c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle='#040413';c.fill();
 ring(c,0,0,r,'#ffa359',r*.064);ring(c,0,0,r,'#fffad1',r*.027);
 c.globalCompositeOperation='lighter';
 c.rotate(-.157);
 for(let i=0;i<46;i++){
  const rr=(1.54+R()**2*3.3)*r,ry=(.11+R()*.07)*r;
  c.beginPath();c.ellipse(0,0,rr,ry,0,i%7===0?0:PI*.08,PI*(i%7===0?2:.92));
  c.strokeStyle=i%2?'#ffb05157':'#ff93432f';c.lineWidth=.5+R()*1.6;c.stroke()
 }
 for(const s of [-1,1]){
  const x=s*r*.99;
  haze(c,x,r*.12,r*.82,[[0,'#ffffef'],[.1,'#ffb130c0'],[.48,'#ea782044'],[1,'#ff8e3500']]);
  poly(c,[[x-s*r*.36,r*.11],[x+s*r*5,r*.11]],'#ffdd9999',2)
 }
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
 // Successive silhouettes of a distant spired city below the glowing horizon.
 for(let j=0;j<3;j++){
  const y0=h*(.385+j*.052);
  for(let X=0;X<w;){
   const b=R()*h*.043+3,t=y0-h*(R()**3*.137+R()*.072)*(.46+Math.abs(X/w-.5));
   c.fillStyle=['#170f3688','#100b27b4','#0c071ef9'][j];c.fillRect(X,t,b,h*.16);
   poly(c,[[X,t],[X+.5*b,t-.97*b],[X+b,t]],c.fillStyle,0,true);X+=b
  }
 }
 return c.canvas
}
function chart(){
 const c=surface(1536,1536),r=768,R=rng();
 c.translate(r,r);c.fillStyle='#0b091c';c.fillRect(-r,-r,2*r,2*r);
 haze(c,0,0,815,[[0,'#433666'],[.2,'#251f48'],[.62,'#191433'],[.86,'#352349'],[1,'#100d23']]);
 for(let n=0;n<48;n++){
  c.rotate(tau/48);const q=tau/48;
  for(const [a,b] of [[178,368],[370,562],[566,691],[694,754]]){
   poly(c,[[a,0],[b,0],[b*cos(q),b*sin(q)],[a*cos(q),a*sin(q)]],n%2?'#1108203a':'#8b83ff07',1,true)
  }
  poly(c,[[188,0],[756,0]],n%6?'#8570ce60':'#e2a882b7',n%6?1.6:3);
  const major=n%6===0;
  if(major){
   poly(c,[[70,0],[286,-52],[576,0],[286,52],[70,0]],'#ba94fc88',2);
   poly(c,[[183,0],[295,-21],[441,0],[295,21]],'#f1c3875e',1,true);
   poly(c,[[552,0],[636,-35],[715,0],[636,35],[552,0]],'#ffcb8a',4);
   poly(c,[[589,0],[636,-14],[690,0],[636,14]],'#e39a66',1,true);
   haze(c,636,0,70,[[0,'#ffd2805a'],[1,'#ffaa7700']]);
  }else{
   poly(c,[[609,-13],[639,0],[609,13]],'#c7acf7ab',3);
   poly(c,[[622,-13],[652,0],[622,13]],'#bf94f877',2)
  }
 }
 for(let i=0;i<24;i++){
  c.rotate(tau/24);
  c.beginPath();c.moveTo(145,0);c.quadraticCurveTo(368,89,550,0);
  c.quadraticCurveTo(368,-89,145,0);c.strokeStyle='#b786e155';c.lineWidth=2.3;c.stroke()
 }
 for(const q of [39,52,117,131,176,183,193,362,369,373,467,551,561,573,692,697,707,728,751,762]){
  ring(c,0,0,q,[117,183,369,561,697,751,762].includes(q)?'#f5b073dc':'#927ee076',q===751?6:2)
 }
 for(let i=0;i<288;i++){
  c.rotate(tau/288);poly(c,[[710,0],[i%6?718:731,0]],'#f7c591aa',i%6?1.9:3.8)
 }
 for(let i=0;i<2500;i++){const a=R()*tau,d=R()*755;c.fillStyle='#efd9ff70';c.fillRect(d*cos(a),d*sin(a),1.5,1.5)}
 return c.canvas
}
const color=hex=>new T.Color().setHex(hex,T.LinearSRGBColorSpace);
const basic=(hex,props={})=>new T.MeshBasicMaterial({color:color(hex),...props});
function add(g,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o
}
function batch(g,geo,materials,transforms){
 const o=new T.InstancedMesh(geo,materials,transforms.length),temp=new T.Object3D();
 transforms.forEach(([x,y,z,w,h,l,rx=0,ry=0,rz=0],i)=>{
  temp.position.set(x,y,z);temp.scale.set(w,h,l);temp.rotation.set(rx,ry,rz);temp.updateMatrix();o.setMatrixAt(i,temp.matrix)
 });
 o.frustumCulled=false;g.add(o);return o
}
function arcade(g){
 // Two rings of lancet arches. Each opening has paired gold tracery and a suspended point.
 const stone=[],gold=[],gems=[],spikes=[],steps=[],fins=[];
 for(let s of [-1,1]){
  for(let j=0;j<9;j++){
   const a=s*(.31+j*.21),r=19.5,X=r*sin(a),Z=-r*cos(a),h=3.75+2.12*(j%3===0)+1.78*sin(a)**2;
   const part=(list,x,y,z,w,H,l,rot=0)=>list.push([X+cos(a)*x-sin(a)*z,y,Z+sin(a)*x+cos(a)*z,w,H,l,0,-a,rot]);
   part(stone,0,h/2-3,0,1.12,h+6,1.15);
   part(spikes,0,h+1.43,0,.85,3.55,.88);
   part(fins,0,h+2,0,.11,4.78,.15);
   for(const m of [-1,1]){
    part(steps,m*.45,h/2-2,.47,.23,h+4,.24);
    part(gold,m*.27,h/2,.624,.062,h,.065);
    if(j<12){
     part(stone,s*1.17*m,3.46,0,.41,3.52,.54,-s*m*.8);
     part(gold,s*1.17*m,3.46,.317,.072,3.54,.06,-s*m*.8)
    }
   }
   for(let y of [0,h-.16,h+.2])part(gold,0,y,0,1.38,.14,1.35);
   if(j<11)part(gems,s*2.06,3.3,.25,.12,.65,.12);
  }
 }
 const cube=new T.BoxGeometry(1,1,1);
 batch(g,cube,basic(0x100d23),stone);batch(g,cube,basic(0x352454),steps);
 batch(g,cube,basic(0xbf814d),gold);batch(g,cube,basic(0xffc981),fins);
 batch(g,new T.ConeGeometry(1,1,4),basic(0x211637),spikes);
 batch(g,new T.OctahedronGeometry(1),basic(0xffebc8),gems)
}
function veil(){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0},on:{value:0},pulse:{value:0}},
  vertexShader:`varying vec2 v;varying vec3 p;
   void main(){v=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;varying vec3 p;uniform float clock,on,pulse;
   void main(){
    float u=v.x*60.,h=v.y,back=1.-smoothstep(-3.,7.,p.z);
    float rim=exp(-h*14.)+.4*exp(-abs(h-.012)*124.);
    float gate=pow(max(0.,cos(6.283185*u)),87.);
    float fall=pow(max(.0,1.-fract(h*.6+clock*.23+sin(floor(u)*47.3))),4.);
    float k=fract(3.*abs(fract(u)-.5)+h*13.-clock*.43);
    float thread=1.-smoothstep(.0,.07,abs(k-.5));
    float wave=pow(max(0.,1.-abs(fract(h-clock*.44)-.5)*6.),4.);
    float fade=(.12+.88*back)*(1.-smoothstep(.22,1.,h));
    float f=(rim+(.22*gate+.052*thread+.04+.55*gate*fall+.034*wave)*fade)*(1.+pulse*.72);
    gl_FragColor=vec4(mix(vec3(.42,.22,.9),vec3(1.,.58,.19),rim*.6+pulse*.25),min(1.,f*on));
   }`})
}
import {Throne} from './throne.js';
export class Court{
 constructor(view){
  this.view=view;this.st=view.st;
  this.root=new T.Group();this.root.visible=false;view.st.scene.add(this.root);
  this.portal=new T.Group();this.root.add(this.portal);
  this.shards=[];this.temp=new T.Object3D();this.screens=[];
 }
 build(){
  const g=this.portal;
  this.floorImage=chart();
  const map=new T.CanvasTexture(this.floorImage);map.anisotropy=4;
  const floor=add(g,new T.CircleGeometry(rad,128),basic(0xffffff,{map}));floor.rotation.x=-PI/2;
  add(g,new T.CylinderGeometry(rad,11.55,.77,96),basic(0x1c142e),0,-.42,0);
  for(const [r,y,tint,width] of [[rad,.015,0xffcc91,.063],[11.69,-.49,0xff994d,.037],[11.33,-.8,0xb66dff,.039]]){
   add(g,new T.TorusGeometry(r,width,6,120),basic(tint),0,y,0).rotation.x=PI/2
  }
  this.arcade=new T.Group();this.root.add(this.arcade);arcade(this.arcade);
  const pieces=[],R=rng();
  for(let i=0;i<200;i++){
   const angle=tau*R(),r=13.8+R()*12.2,t=R()**2;
   pieces.push([sin(angle)*r,-1-R()*2.45,cos(angle)*r,.04+.68*t,.13+1.18*t,.04+.62*t,angle,R()*4,R()*4])
  }
  this.rocks=batch(this.root,new T.OctahedronGeometry(),basic(0x493368),pieces);
  const stars=[],colors=[];
  for(let i=0;i<1300;i++){
   const a=tau*R(),d=7+R()*24;stars.push(d*cos(a),R()*23-5,d*sin(a));
   colors.push(...(i%4?[.57,.42,1]:[1,.75,.4]))
  }
  const specks=new T.BufferGeometry();specks.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  specks.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  this.dust=new T.Points(specks,new T.PointsMaterial({vertexColors:true,size:.055,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.88}));
  this.root.add(this.dust);
  const wall=this.wall=add(g,new T.CylinderGeometry(11.98,11.98,8,120,1,true),veil(),0,4,0);wall.renderOrder=3;
  const ceiling=this.ceiling=add(g,new T.SphereGeometry(12,32,12,0,tau,0,PI/2),basic(0xb080ff,{transparent:true,opacity:.16,depthWrite:false,wireframe:true,blending:T.AdditiveBlending}));
  ceiling.renderOrder=3;
  this.waves=[0,1].map(i=>{
   const o=add(g,new T.RingGeometry(.979,1,112),basic(i?0xb995ff:0xffcf91,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,.065+i*.013,0);
   o.rotation.x=-PI/2;return o
  });
  const diamond=new T.OctahedronGeometry(),gold=basic(0xffda9d);
  this.marks=Array.from({length:8},(_,i)=>{
   const slot=new T.Group();g.add(slot);
   const gem=add(slot,diamond,gold);gem.scale.set(.17,.64,.17);
   const circle=add(slot,new T.TorusGeometry(.42,.022,4,24),gold);
   circle.rotation.z=PI/4;return slot
  });
  // Individual positions and launch velocities for the pieces of the broken wall.
  const shapes=[];
  for(let i=0;i<196;i++){
   const a=i*2.4,q=R();
   this.shards.push({a,y:R()*6,q,w:R(),tilt:tau*R()});shapes.push([0,0,0,1,1,1])
  }
  const sh=new T.OctahedronGeometry(1),sm=basic(0xffffff,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  this.glass=batch(this.root,sh,sm,shapes);this.glass.renderOrder=5;
  shapes.forEach((_,i)=>this.glass.setColorAt(i,color(i%6?i%2?0xa77bff:0xffc082:0xffffff)));
  this.glass.instanceColor.needsUpdate=true
 }
 background(){
  const ratio=this.st.w/this.st.h;
  let m=this.screens.find(q=>Math.abs(q.ratio-ratio)<.012);
  if(!m){
   const image=heavens(ratio),tex=new T.CanvasTexture(image);
   tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
   m={ratio,image,tex};this.screens.push(m);
   if(this.screens.length>3)this.screens.shift().tex.dispose()
  }
  this.sky=m.image;this.st.scene.background=m.tex
 }
 sync(d,dt){
  const view=this.view,st=this.st;
  if(!d){
   if(this.current){
    view.W.g.visible=true;st.scene.background=view.W.bg;view.nums=[];
    this.root.visible=false;this.current=null;
    for(const v of view.T)v.g.visible=v.baseRing.visible=true;
    const p=view.S.P[view.me];view.cam.x=p.x;view.cam.z=p.z;view.cam.d=st.portrait?41:30;
    st.pitch=st.portrait?1.02:.95;st.yaw=view.yaw;st.roll=0;
    this.out=.35
   }
   this.out=Math.max(0,(this.out||0)-dt);return
  }
  if(this.current!==d){
   this.current=d;this.originYaw=st.yaw;this.startPitch=st.pitch;this.startD=st.dist;
   this.initFace=view.H[d.caster.id].hh??d.caster.h;this.landing=false;
   this.startX=st.focus.x;this.startZ=st.focus.z;
   view.nums=[];for(const v of view.T)v.g.visible=v.baseRing.visible=false;
   if(!this.wall)this.build();
   this.background();st.scene.background=view.W.bg
  }
  if(!d.inside)return;
  this.background();
  if(!this.landing){
   this.landing=true;this.root.visible=true;
   view.W.g.visible=false;view.nums=[];this.aimX=this.aimZ=0
  }
  const appear=d.phase==='opening'?smooth((d.age-LAW.seal)/.82):1;
  const breaking=d.phase==='closing',t=d.age,after=breaking?max(0,t-LAW.hit):0;
  const pulse=d.phase==='active'?max(0,1-(t-d.next+1.25)*2.13):0;
  this.clock=(this.clock||0)+dt;
  const arc=breaking?smooth((t-.14)/.64):0;
  const burst=smooth(after/.78);
  this.burst=burst;this.appear=appear;
  this.arcade.position.y=-11*(1-appear)-12*burst;
  this.rocks.rotation.y=this.clock*.051;this.rocks.position.y=sin(this.clock*1.95)*.31+2*arc;
  this.dust.rotation.y=this.clock*.052;this.dust.position.y=sin(this.clock*.94)*.72;
  if(d.sov&&!this.throne&&!this.st.r.software){this.throne=new Throne();this.throne.g.scale.setScalar(2.15);this.root.add(this.throne.g)}
  if(this.throne){this.throne.set(this.clock,d.sov?appear*(1-burst):0);this.throne.g.position.z=-13.6;this.throne.g.position.y-=.6}
  const k=.14+.86*appear;this.portal.scale.set(k,1,k);
  const wall=this.wall.material.uniforms;
  wall.clock.value=this.clock;wall.on.value=1-smooth(after/.27);
  wall.pulse.value=pulse*.74+arc*1.23;
  this.wall.visible=after<.31;this.wall.scale.y=.18+.82*appear;this.wall.position.y=4*this.wall.scale.y;
  this.ceiling.rotation.y=this.clock*.085;
  this.ceiling.material.opacity=(.021+.18*(1-appear)+.016*pulse+.092*arc)*(1-smooth(after/.28));
  this.ceiling.visible=after<.33;
  this.waves.forEach((o,i)=>{
   const t=after>0?after/.58:appear<1?appear:1-pulse;
   const v=clamp(t-i*.164);
   o.scale.setScalar(.04+11.94*(1-(1-v)**2));o.material.opacity=(1-v)*.75
  });
  this.marks.forEach((slot,i)=>{
   const a=tau*(i+.5)/8+this.clock*.07;
   const r=11.6-arc*1.12;
   slot.visible=i<d.marks&&after<=.02;slot.position.set(sin(a)*r,1.32+.14*sin(a*8+this.clock)+arc*2.87,cos(a)*r);
   slot.rotation.y=a;slot.children[0].rotation.y=this.clock*2
  });
  const temp=this.temp;
  this.glass.visible=after>0||appear<1;
  if(this.glass.visible){
   const q=after>0?min(1,after):1-appear;
   this.glass.material.opacity=after>0?max(0,1-q*q):q*.38;
   this.shards.forEach(({a,y,w,tilt,q:seed},i)=>{
    const f=q*(.37+seed*.82),r=after>0?rad+(seed-.45)*17*q:k*rad*(.9+w*.34);
    temp.position.set(sin(a)*r,y+(6+16*w)*f-17*f*f,cos(a)*r);
    temp.rotation.set(tilt+7*f,a+8*f,tilt+3*f);
    temp.scale.set(.07+.13*seed,.18+.9*w,.041);temp.updateMatrix();this.glass.setMatrixAt(i,temp.matrix)
   });this.glass.instanceMatrix.needsUpdate=true
  }
 }
 camera(d,dt){
  const st=this.st,view=this.view,p=view.H[d.caster.id],t=d.age,portrait=st.portrait;
  const ratio=st.w/st.h,base=portrait?Math.min(60,24/ratio):max(33,32/ratio);
  const opening=d.phase==='opening',closing=d.phase==='closing',reduced=!st.motion;
  const pull=opening?smooth((t-1.57)/.99):1;
  const smash=closing?smooth((t-.77)/.57):0;
  const close=closing&&!reduced?smooth(t/.56)*(1-smash):0;
  const height=portrait?1.32:1.68;
  const wide=portrait?.73:.505;
  const zoom=13.9*max(1,1.04/ratio);
  st.up=0;
  if(!d.inside){
   const u=reduced?0:smooth(t/.62);
   st.focus.set(lerp(this.startX,p.x,u),lerp(.4,3.37,u),lerp(this.startZ,p.z,u));
   st.yaw=this.originYaw+u*(-.42+t*.54);
   st.dist=lerp(this.startD,zoom*(1-.31*smooth((t-.37)/.89)),u);st.pitch=lerp(this.startPitch,.125,u)
  }else{
   const aim=portrait?.67:.16,follow=1-Math.exp(-dt*8);
   this.aimX+=((p.x*aim)-this.aimX)*follow;this.aimZ+=((p.z*(portrait?.35:.11))-this.aimZ)*follow;
   const near=reduced?0:max(1-pull,close);
   const angle=closing?.36*cos(3.4*t):.24-.4*smooth((t-1.3)/1.12);
   st.focus.set(lerp(this.aimX,p.x,near),lerp(height,opening?5.45:3.12,near),lerp(this.aimZ,p.z,near));
   st.dist=lerp(base*(1+.13*smash),zoom*(opening?1.26:1.4),near);
   st.yaw=near*angle;
   st.pitch=lerp(wide,opening?.114:.23,near)
  }
  st.place(dt,18)
 }
 face(d,v,dt){
  const end=d.phase==='closing',sealed=d.phase==='opening';
  if(!sealed&&!end)return;
  const h=d.inside?0:this.originYaw;
  const a=h-v.hh;
  v.hh+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-12*dt));
  v.g.rotation.y=v.hh
 }
 dispose(){
  const geos=new Set(),mats=new Set();
  this.root.traverse(x=>{if(x.geometry)geos.add(x.geometry);if(x.material)mats.add(x.material);if(x.isInstancedMesh)x.dispose()});
  for(const g of geos)g.dispose();for(const m of mats){m.map?.dispose();m.dispose()}
  for(const t of this.screens)t.tex.dispose();this.root.removeFromParent()
 }
}
