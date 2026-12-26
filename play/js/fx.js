// Particles, shock rings, ground markers and projectile meshes.
import {THREE,Kit,clay,PAL,hex,setV,BOLT,models,TEAM} from './engine.js';
import {domeMat} from './world.js';
const N=1100,TAU=Math.PI*2,R=Math.random;
const VS=`attribute vec4 a0,a1,a2,a3;attribute vec3 ac;uniform float uT;varying vec2 q;varying vec4 c;varying float k,kd,ad;
void main(){float t=uT-a0.w;k=t/a1.w;kd=a3.x;ad=a3.y;c=vec4(ac,1.);q=position.xy;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dr=a3.z;vec3 p=a0.xyz+a1.xyz*(dr>.01?(1.-exp(-dr*t))/dr:t);p.y-=a3.w*t*t*.5;if(kd<10.&&a3.w>0.)p.y=max(p.y,.06);float s=mix(a2.x,a2.y,1.-pow(1.-k,2.)),r=a2.z+a2.w*t;vec2 o=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*s;
 if(kd>9.5){gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(o.x,0.,o.y),1.);}else{vec4 v=viewMatrix*vec4(p,1.);if(kd>4.5&&kd<5.5){vec3 d=mat3(viewMatrix)*(a1.xyz*exp(-dr*t)-vec3(0.,a3.w*t,0.));vec2 u=normalize(d.xy+1e-4);o=u*position.y*s*(1.+length(d.xy)*.09)+vec2(-u.y,u.x)*position.x*s*.3;}v.xy+=o;gl_Position=projectionMatrix*v;}}`;
const FS=`varying vec2 q;varying vec4 c;varying float k,kd,ad;void main(){float r=length(q)*2.,a=0.;vec3 o=c.rgb;
 if(kd<.5)a=smoothstep(1.,.1,r)*(1.-k);
 else if(kd<1.5){vec2 p=abs(q)*2.;a=step(pow(p.x,.55)+pow(p.y,.55),1.)*(1.-k*k);}
 else if(kd<2.5)a=smoothstep(1.,.93,r)*smoothstep(.62+.3*k,.7+.3*k,r)*(1.-k);
 else if(kd<3.5){a=smoothstep(1.,.92,r)*(1.-smoothstep(.55,1.,k));o*=.88+.12*smoothstep(-.3,.4,q.y);}
 else if(kd<4.5)a=1.-smoothstep(.8,1.,k);
 else if(kd<5.5)a=smoothstep(1.,.6,r)*(1.-k*k);
 else if(kd<6.5){vec2 p=abs(q)*2.;a=max(step(p.x,.3)*step(p.y,.9),step(p.y,.3)*step(p.x,.9))*(1.-smoothstep(.6,1.,k));}
 else if(kd<10.5)a=smoothstep(1.,.96,r)*smoothstep(.72+.24*k,.78+.24*k,r)*(1.-k);
 else a=smoothstep(1.,.2,r)*(1.-k)*.8;
 if(a<.01)discard;gl_FragColor=vec4(o*a,a*(1.-ad));}`;
export class FX{
  constructor(scene,q=2){this.g=new THREE.Group();scene.add(this.g);this.i=0;this.t=0;this.q=q;const g=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);this.A={};for(const [k,n] of[['a0',4],['a1',4],['a2',4],['a3',4],['ac',3]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);this.A[k]=a}for(let i=0;i<N;i++)this.A.a0.array[i*4+3]=-99;g.instanceCount=N;
    this.m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});const mesh=new THREE.Mesh(g,this.m);mesh.frustumCulled=false;mesh.renderOrder=5;this.g.add(mesh);this.lo=N;this.hi=-1;
    // ground markers refreshed every frame
    const M=96,mg=new THREE.InstancedBufferGeometry(),d=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);mg.index=d.index;mg.setAttribute('position',d.attributes.position);this.D={p:new Float32Array(M*4),c:new Float32Array(M*4),k:new Float32Array(M*4)};for(const k in this.D){const a=new THREE.InstancedBufferAttribute(this.D[k],4);a.setUsage(THREE.DynamicDrawUsage);mg.setAttribute('i'+k,a)}mg.instanceCount=0;this.mg=mg;this.mn=0;this.mM=M;
    this.dm=new THREE.ShaderMaterial({uniforms:{uT:this.m.uniforms.uT},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'attribute vec4 ip,ic,ik;varying vec2 q;varying vec4 c,k;void main(){q=position.xz*2.;c=ic;k=ik;float s=sin(ik.y),d=cos(ik.y);vec3 o=vec3(position.x*d+position.z*s,0.,-position.x*s+position.z*d)*ip.w*2.;gl_Position=projectionMatrix*viewMatrix*vec4(ip.xyz+o,1.);}',
      fragmentShader:`uniform float uT;varying vec2 q;varying vec4 c,k;void main(){float r=length(q),a=0.;vec3 o=c.rgb;if(k.x<.5)a=smoothstep(1.,.35,r)*.34;else if(k.x<1.5){float w=fwidth(r);a=smoothstep(.8-w,.8,r)*smoothstep(1.,1.-w*1.5,r)*.95+step(r,.8)*.16;float t=atan(q.x,-q.y);if(q.y<-.55&&abs(q.x)<(q.y+1.32)*.5&&k.z>.5){a=1.;o=vec3(1.);}}
       else if(k.x<2.5){float w=fwidth(r);a=(smoothstep(.93-w,.93,r)*smoothstep(1.,1.-w,r))*.95+step(r,1.)*(.13+.12*step(r,k.z));}
       else{float w=fwidth(q.x);float b=step(abs(q.x),1.)*step(-1.,q.y);a=b*(.16+.24*smoothstep(-1.,1.,-q.y))+smoothstep(.9-w,.9,abs(q.x))*b*.45;}
       gl_FragColor=vec4(o,a*c.a);}`});const dm=new THREE.Mesh(mg,this.dm);dm.frustumCulled=false;dm.renderOrder=2;this.g.add(dm);
    this.pool={};this.live=new Map();this.mats={};this.domes=[]}
  put(x,y,z,vx,vy,vz,c,s0,s1,life,kind=0,o){const i=this.i;this.i=(i+1)%N;const A=this.A,j=i*4;A.a0.array.set([x,y,z,this.t],j);A.a1.array.set([vx,vy,vz,life],j);A.a2.array.set([s0,s1,o?.rot??R()*6.3,o?.spin??0],j);A.a3.array.set([kind,o?.add??0,o?.drag??0,o?.grav??0],j);const q=typeof c==='string'?hex(c):c;A.ac.array.set(q,i*3);this.lo=Math.min(this.lo,i);this.hi=Math.max(this.hi,i)}
  burst(n,x,y,z,o){n=Math.ceil(n*(this.q>1?1:.6));for(let i=0;i<n;i++){const a=R()*TAU,u=o.flat?R()*.3:R()*2-1,h=Math.sqrt(1-u*u),s=(o.sp||6)*(.45+R()*.65),c=Array.isArray(o.c)?o.c[R()*o.c.length|0]:o.c;this.put(x+(R()-.5)*(o.sz||.2),y+(R()-.5)*(o.sz||.2),z+(R()-.5)*(o.sz||.2),Math.sin(a)*h*s,u*s+(o.up||0)*(.6+R()*.7),Math.cos(a)*h*s,c,(o.s0||.5)*(.7+R()*.6),o.s1??0,(o.life||.5)*(.7+R()*.6),o.k??1,o)}}
  ring(x,z,r0,r1,c,life=.4,y=.12){this.put(x,y,z,0,0,0,c,r0*2,r1*2,life,10,{rot:0})}
  pool2(x,z,r,c,life){this.put(x,.1,z,0,0,0,c,r*2,r*2.2,life,11,{rot:0})}
  mark(x,z,r,c,al,kind=0,rot=0,p=0,y=.07){if(this.mn>=this.mM)return;const j=this.mn++*4,q=typeof c==='string'?hex(c):c;this.D.p.set([x,y,z,r],j);this.D.c.set([q[0],q[1],q[2],al],j);this.D.k.set([kind,rot,p,0],j)}
  /* named effects */
  hit(x,y,z,c){this.burst(6,x,y,z,{c:['#ffffff',c],sp:8,s0:.55,life:.28,k:5,drag:3});this.put(x,y,z,0,0,0,'#ffffff',.5,1.9,.16,1,{spin:4})}
  puff(x,z,n=5,c='#ffffff',sp=3,y=.25){this.burst(n,x,y,z,{c,sp,flat:1,up:.8,s0:.35,s1:.95,life:.45,k:3,drag:3})}
  ko(x,z,c){this.burst(26,x,1.1,z,{c:['#ffffff',c,'#ffd35a'],sp:13,s0:.8,life:.6,k:5,drag:2.4});this.burst(10,x,.9,z,{c:['#ffffff','#e4e9ff'],sp:5,s0:.8,s1:2,life:.5,k:3,drag:2.5});this.ring(x,z,.5,4.2,c,.4)}
  confetti(x,z,cols,n=46,y=5){this.burst(n,x,y,z,{c:cols,sp:9,up:7,s0:.34,s1:.3,life:1.7,k:4,drag:1.1,grav:15,spin:9})}
  capture(x,z,c,g){this.ring(x,z,2,9,c,.7);this.ring(x,z,1,6.4,'#ffffff',.5);this.confetti(x,z,[c,g,'#ffffff','#ffd35a'],54);for(let i=0;i<14;i++){const a=i/14*TAU;this.put(x+Math.sin(a)*3,.3,z+Math.cos(a)*3,0,9+R()*5,0,g,.6,.1,.75,5,{drag:1.4})}}
  heal(x,z,n=3){for(let i=0;i<n;i++)this.put(x+(R()-.5)*1.3,.7+R(),z+(R()-.5)*1.3,0,2.2,0,'#6dffa8',.42,.3,.75,6,{rot:0})}
  spark(x,y,z,c,n=4){this.burst(n,x,y,z,{c:[c,'#ffffff'],sp:5,s0:.4,life:.3,k:1,drag:2})}
  gem(x,z){this.burst(14,x,1.2,z,{c:['#c99bff','#ffffff','#8a52f0'],sp:7,up:3,s0:.55,life:.55,k:1,drag:2,spin:4});this.ring(x,z,.4,2.6,'#c99bff',.35)}
  splash(x,z){for(let i=0;i<14;i++){const a=R()*TAU;this.put(x,-.8,z,Math.sin(a)*3,7+R()*4,Math.cos(a)*3,R()<.5?'#ffffff':'#8fe6ff',.6,.3,.7,3,{grav:18})}this.put(x,-.82,z,0,0,0,'#ffffff',1,7,.6,10,{rot:0})}
  bubble(x,z,n=8){this.burst(n,x,.9,z,{c:['#ffffff','#aef4ff','#dffaff'],sp:4,up:2,s0:.45,s1:.7,life:.6,k:2,drag:2.5})}
  duck(x,z){this.burst(9,x,.4,z,{c:['#ffc83a','#ffffff','#ff9a2e'],sp:7,up:3,s0:.5,life:.45,k:3,drag:2});this.ring(x,z,.3,2,'#ffd35a',.3)}
  /* projectile meshes, reused */
  mat(team,k){const id=team+k;if(this.mats[id])return this.mats[id];const m=clay();const c=team===1?'#5ec8ff':team===2?'#ff5a62':'#ffd35a';m.uniforms.uGlowOn.value=1;setV(m.uniforms.uGlow,k==='w'?(team===1?'#8fe0ff':'#ff9a9a'):c);m.uniforms.uGlowK.value=1.4;if(k==='p'){m.uniforms.uPaintOn.value=1;setV(m.uniforms.uPaint,team===1?'#2f7df6':'#f0434f')}return this.mats[id]=m}
  geo(k){const G=FX.G??={};if(G[k])return G[k];const q=new Kit(),gl={c:'#ffffff',g:1};
    if(k==='bolt'||k==='tur')q.at(0,0,0,{s:k==='bolt'?[.17,.17,.95]:[.2,.2,.7]},z=>z.octa(1,1,gl));
    else if(k==='wrench'){q.box(.16,.14,.95,.05,{c:PAL.joint,gl:.6,seg:1});q.at(0,0,.62,z=>{z.torus(.27,.09,{c:'#dfe7f5',gl:.8},12,4.6);});q.at(0,0,.6,{rx:Math.PI/2},z=>z.torus(.27,.1,{c:'#dfe7f5',gl:.8},12,4.4));q.at(0,0,-.5,z=>z.box(.26,.2,.2,.05,{c:'#fff',g:1,seg:1}))}
    else if(k==='orb'){q.ball(.4,gl,12);q.at(0,0,0,{rx:1.2},z=>z.torus(.62,.06,{c:'#ffffff',g:.8},20));q.at(0,0,0,{rx:1.9,ry:.6},z=>z.torus(.56,.04,{c:'#d9c0ff',g:.8},20))}
    else if(k==='wave'){for(let i=0;i<3;i++)q.at(0,.02*i,-.32*i,{rx:Math.PI/2,ry:0},z=>z.at(0,0,0,{rz:Math.PI*.18},y=>y.torus(1-i*.17,.075-.015*i,gl,18,Math.PI*.64)))}
    else if(k==='twr'){q.ball(.45,gl,10);q.at(0,0,-.5,{rx:-Math.PI/2},z=>z.lathe([[0,.9],[.34,0]],8,{c:'#fff',g:.9}))}
    else if(k==='rain'){q.at(0,-1.36*.62,0,{s:.62},z=>z.model('duck'))}
    else if(k==='ball'){q.ball(.36,{c:'#232c44',gl:.9},10);q.at(0,0,0,{rx:Math.PI/2},z=>z.torus(.37,.05,gl,14))}
    else if(k==='spark')q.at(0,.5,0,z=>z.slab(BOLT.map(p=>[p[0]*.6,p[1]*.6]),.1,gl,.02));
    else if(k==='bub')return G[k]=new THREE.SphereGeometry(.5,14,10);
    return G[k]=q.build()}
  shots(list,dt,gy,trail=true){const seen=this.seen??=new Set();seen.clear();for(const s of list){seen.add(s.id);let m=this.live.get(s.id);if(!m){const P=this.pool[s.k+s.team]??=[];m=P.pop();if(!m){const mt=s.k==='bub'?(this.mats['bub'+s.team]??=domeMat(s.team===1?'#7fe0ff':'#ff8fa0')):s.k==='rain'?(this.mats.duck??=clay()):s.k==='wrench'?this.mat(s.team,'p'):this.mat(s.team,'g');m=new THREE.Mesh(this.geo(s.k),mt);m.castShadow=s.k==='rain'||s.k==='wrench';this.g.add(m)}m.visible=true;m.userData.k=s.k+s.team;m.userData.t=0;this.live.set(s.id,m)}
      m.userData.t+=dt;const t=m.userData.t,y=gy(s.x,s.z);let h=1.05,sc=1;if(s.k==='rain'){h=Math.max(.2,s.life/.5*11);m.rotation.set(s.life*5,s.h,s.life*3);this.mark(s.x,s.z,s.r,s.team===1?'#5ec8ff':'#ff4a55',.8,2,0,1-s.life/.5)}else if(s.k==='wrench')m.rotation.set(0,t*17,0);else if(s.k==='wave'){sc=Math.max(.5,s.r*1.05);m.rotation.y=s.h;h=.9}else if(s.k==='orb'){sc=s.r/.58;m.rotation.set(t*3,t*5,0)}else if(s.k==='bub'){sc=s.r*(1+Math.sin(t*14)*.09)*1.15;h=1+Math.sin(t*6+s.id)*.18}else if(s.k==='spark'){h=.1;m.rotation.y=t*7+s.id;sc=.8+Math.sin(t*30)*.25}else m.rotation.y=s.h;
      m.position.set(s.x,y+h,s.z);if(s.k==='wave')m.scale.set(sc,1.6,sc);else m.scale.setScalar(sc);
      if(trail&&(s.k==='orb'||s.k==='twr'||s.k==='ball'||s.k==='wrench')&&R()<.55)this.put(s.x,y+h,s.z,(R()-.5),(R()-.5),(R()-.5),s.k==='ball'?'#ffffff':s.team===1?'#9ce2ff':'#ffa3a3',.5,.05,.3,s.k==='ball'?3:0,{add:.4})}
    for(const [id,m] of this.live)if(!seen.has(id)){m.visible=false;(this.pool[m.userData.k]??=[]).push(m);this.live.delete(id)}}
  dome(i,x,y,z,r,c,al){let d=this.domes[i];if(!d){d=this.domes[i]=new THREE.Mesh(FX.S??=new THREE.SphereGeometry(1,26,18),domeMat());d.renderOrder=4;this.g.add(d)}d.visible=al>0;if(al<=0)return;d.position.set(x,y,z);d.scale.setScalar(r);d.material.uniforms.uC.value.setRGB(...hex(c));d.material.uniforms.uA.value=al;d.material.uniforms.uT.value=this.t}
  begin(){this.mn=0}
  end(dt){this.t+=dt;this.m.uniforms.uT.value=this.t;if(this.hi>=0){for(const k in this.A){const a=this.A[k];a.clearUpdateRanges();a.addUpdateRange(this.lo*a.itemSize,(this.hi-this.lo+1)*a.itemSize);a.needsUpdate=true}this.lo=N;this.hi=-1}this.mg.instanceCount=this.mn;for(const k in this.D){const a=this.mg.attributes['i'+k];a.clearUpdateRanges();a.addUpdateRange(0,this.mn*4);a.needsUpdate=true}}
  dispose(){this.g.removeFromParent();this.g.traverse(o=>o.geometry?.dispose());this.m.dispose();this.dm.dispose();for(const k in this.mats)this.mats[k].dispose();for(const d of this.domes)d?.material.dispose()}
}
