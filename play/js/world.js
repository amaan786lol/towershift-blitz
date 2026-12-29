// Builds the places you play in: floating islands, bridges, trees, water, the stadium and the rally arena.
import {THREE,Kit,clay,PAL,BOLT,hex,mixC,shade,models,TEAM,setV} from './engine.js';
import {MAPS,ARENAS,sdIsle,sdStrip,rng,hyp,lerp,TAU,clamp} from './maps.js';

export const THEMES={
  garden:{sky:['#2f93ee','#7cc8ff','#dff3ff'],fog:'#b9e2ff',top:'#7ccb55',rim:'#b2ec80',lip:'#4f9f45',side:['#4a5792','#2c3768'],plaza:'#e8dfca',tree:['#2c9a56','#46b963','#86d970'],rock:'#9a9dc0',cloud:'#ffffff',spire:'#8d84dc',flower:['#ffd84a','#ff8fc2','#ffffff']},
  river:{sky:['#1f86d8','#5cc3f2','#c9f1ff'],fog:'#aee6fb',top:'#86cf57',rim:'#ecdca0',lip:'#c9a86a',side:['#b58a55','#7c5a3c'],plaza:'#e9e0c8',tree:['#23905a','#3fb164','#7bd070'],rock:'#93a3b4',cloud:'#ffffff',spire:'#7f9ad8',water:['#1d8fe0','#48c9f5','#ffffff'],flower:['#ffd84a','#ffffff','#ff9d5c']},
  autumn:{sky:['#4a7fd6','#9cc4f5','#ffe9cf'],fog:'#d8dcf0',top:'#e0a04a',rim:'#ffd27a',lip:'#b06c2f',side:['#6d5688','#3d315f'],plaza:'#efe2c9',tree:['#d9582b','#f0802f','#ffb547'],rock:'#a99bb8',cloud:'#fff7ee',spire:'#a07fce',flower:['#fff1c4','#ff7a4a','#ffd35a']},
  pink:{sky:['#8c6cf0','#ff9fd0','#ffe3ea'],fog:'#f6c9e6',top:'#7fd0b4',rim:'#c8f5df',lip:'#4c9a92',side:['#6b55b8','#3f3384'],plaza:'#f5e8f2',tree:['#f0669f','#ff8fbd','#ffc4dc'],rock:'#a694d6',cloud:'#fff0f8',spire:'#9a74e8',blossom:1,flower:['#ffffff','#ffe17a','#c49bff']},
  snow:{sky:['#3a4bb8','#7fa4ee','#e4efff'],fog:'#c3d5fb',top:'#c9d6f0',rim:'#eaf1ff',lip:'#9db4e2',side:['#5a63ae','#343a7c'],plaza:'#cfd8f0',tree:['#3f8f9e','#74bccb','#eefaff'],rock:'#8b95c9',cloud:'#f4f8ff',spire:'#8a7fe6',flower:['#b98cff','#7fe0ff','#d9c4ff'],gemmy:1},
  stadium:{sky:['#0c1235','#1d2a68','#3d4fa8'],fog:'#26336f',top:'#8f95bd',rim:'#c6cbea',lip:'#2b3466',side:['#2a3468','#161d42'],plaza:'#dfe3f5',tree:['#2c9a56','#46b963','#86d970'],tree2:['#d9582b','#f0802f','#ffb547'],rock:'#6f78a6',spire:'#4a55a0',flower:['#6fd0ff','#ffffff','#ff9a8f'],arena:1},
  rallypark:{sky:['#3a9bf0','#8fd2ff','#e4f6ff'],fog:'#bfe2fb',floor:'#b9b7d6',floor2:'#a9a7cb',grass:'#7ccb55',cloud:'#ffffff',arena:1},
  rallysnow:{sky:['#4457c4','#8db0f2','#eaf2ff'],fog:'#cbdcfb',floor:'#b7cdea',floor2:'#a3bfe2',grass:'#eef5ff',cloud:'#ffffff',arena:1}};
THEMES.frostvillage={...THEMES.snow,sky:['#345eaa','#a9d8ed','#f3f9ff'],top:'#dae5ed',rim:'#f5faff',tree:['#346b7d','#5c9ca0','#f6ffff'],spire:'#43aabd'};
THEMES.frostthrone={...THEMES.snow,sky:['#151846','#3b539b','#a1b9e1'],fog:'#8dabe0',top:'#b5c8e8',rim:'#d7edff',side:['#455388','#22284d'],plaza:'#adc1e8',spire:'#b3edff',flower:['#58e5ff','#eafdff','#8c9cff']};
const J=PAL;
export function skyTex(cols){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;return t}
const bolt=(k,s,d,st)=>k.at(0,0,0,{s:[s,s,1]},q=>q.slab(BOLT,d,st,.02));
const flatBolt=(k,x,y,z,s,ry,st)=>k.at(x,y,z,{ry},q=>q.mat(BOLT.map(p=>[p[0]*s,-p[1]*s]),0,st));
const chev=(w,l,t)=>[[-w/2,l/2],[0,-l/2],[w/2,l/2],[w/2,l/2+t],[0,-l/2+t],[-w/2,l/2+t]];

/* ---------- islands ---------- */
function outline(s,n,R,j=.018,out=.45){const P=[];for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,ux=Math.sin(a),uz=Math.cos(a);let t=s.r||0;if(!s.r)while(sdIsle(s,s.x+ux*t,s.z+uz*t)<0)t+=.08;t=t*(1+(R()-.5)*j)+out;P.push([ux*t,uz*t])}return P}
function island(k,s,T,R,far){
  const n=s.r?Math.max(9,Math.round(s.r*1.35)):22,O=outline(s,n,R),half=T.arena?(s.x>.1?1:s.x<-.1?-1:0)*(T.flip?-1:1):0;const top=T.arena?mixC(T.top,half<0?'#5f86e0':half>0?'#d8707f':'#9a8fd0',.32):T.top;
  k.at(s.x,s.y||0,s.z,q=>{
    const lv=[0,.4,.72,.9],P=(i,f,y=0)=>[O[i%n][0]*f,y,O[i%n][1]*f];
    for(let i=0;i<n;i++){for(let l=0;l<3;l++){const c=()=>shade(top,.965+R()*.07);if(l===0)q.poly([[0,0,0],P(i,lv[1]),P(i+1,lv[1])],{c:c(),gl:.1});else{q.poly([P(i,lv[l]),P(i,lv[l+1]),P(i+1,lv[l+1])],{c:c(),gl:.1});q.poly([P(i,lv[l]),P(i+1,lv[l+1]),P(i+1,lv[l])],{c:c(),gl:.1})}}
      const r=shade(T.rim,.97+R()*.05);q.poly([P(i,.9),P(i,1,-.05),P(i+1,1,-.05),P(i+1,.9)],{c:r,gl:.15});
      q.poly([P(i,1,-.05),P(i,1.012,-.55),P(i+1,1.012,-.55),P(i+1,1,-.05)],{c:shade(T.lip,.95+R()*.12),gl:.15});}
    const sz=(s.r||Math.min(s.w,s.d))/10,L=[[1.012,-.55],[.965,-1.7],[.86,-3.4*sz-.6],[.55,-6*sz-.6],[.18,-8.6*sz-.8]],jit=L.map((_,l)=>O.map(()=>[1+(R()-.5)*.08*(l>0),(R()-.5)*.7*(l>0)]));
    if(T.arena){for(let i=0;i<n;i++){const e=L[0],b=[.99,-3.2];q.poly([P(i,e[0],e[1]),P(i,b[0],b[1]),P(i+1,b[0],b[1]),P(i+1,e[0],e[1])],{c:shade(T.side[0],.9+R()*.2),gl:.4});q.poly([P(i,1.02,-1.2),P(i,1.02,-1.5),P(i+1,1.02,-1.5),P(i+1,1.02,-1.2)],{c:half<0?'#5fc8ff':half>0?'#ff8a86':'#ffd76a',g:1});q.poly([P(i,b[0],b[1]),P(i,.8,-6),P(i+1,.8,-6),P(i+1,b[0],b[1])],{c:T.side[1],gl:.3})}}
    else for(let l=0;l<L.length-1;l++)for(let i=0;i<n;i++){const a=jit[l][i],b=jit[l+1][i],c=jit[l+1][(i+1)%n],d=jit[l][(i+1)%n],p=(ii,lv2,j)=>P(ii,L[lv2][0]*j[0],L[lv2][1]+j[1]),t=l/(L.length-1);const A=p(i,l,a),B=p(i,l+1,b),C=p(i+1,l+1,c),D=p(i+1,l,d);q.poly([A,B,C],{c:shade(mixC(T.side[0],T.side[1],t),.9+R()*.24),gl:.2});q.poly([A,C,D],{c:shade(mixC(T.side[0],T.side[1],t),.9+R()*.24),gl:.2})}
    if(T.gemmy&&!far)for(let i=0;i<3;i++){const a=R()*TAU,p=O[(a/TAU*n)|0];q.at(p[0]*.94,-2.4,p[1]*.94,{rz:(R()-.5),rx:(R()-.5)},z=>z.octa(.6+R()*.4,2,{c:'#b98cff',g:.7,gl:.8}))}});
}
/* ---------- bridges ---------- */
function bridge(k,b,T,R){
  const L=b.hl*2,ry=Math.atan2(b.ux,b.uz),W=b.w,h=u=>(1-u*u)*(b.arch||0);
  k.at(b.cx,0,b.cz,{ry},q=>{
    if(b.kind==='wood'){const n=Math.round(L/.62);for(let i=0;i<n;i++){const u=((i+.5)/n)*2-1,c=shade(i%3===0?'#c98f56':'#b87c47',.92+R()*.16);q.at((R()-.5)*.08,h(u)-.1,u*b.hl,{rx:-2*u*(b.arch||0)/b.hl*-1*-1},p=>p.box(W,.2,.54,.05,{c,gl:.25,seg:1}))}}
    else{const n=Math.max(6,Math.round(L/1.5)),stage=b.kind==='stage';for(let i=0;i<n;i++){const u0=i/n*2-1,u1=(i+1)/n*2-1,z0=u0*b.hl,z1=u1*b.hl,y0=h(u0),y1=h(u1),x=W/2,c=stage?shade('#7f86b5',.95+R()*.08):shade(i%2?'#cfc8dc':'#bfb8d0',.97+R()*.05);
        q.poly([[-x,y0,z0],[-x,y1,z1],[x,y1,z1],[x,y0,z0]],{c,gl:.25});for(const s of[-1,1]){const A=[s*x,y0,z0],B=[s*x,y1,z1],C=[s*x,y1-.6,z1],D=[s*x,y0-.6,z0];q.poly(s>0?[A,B,C,D]:[A,D,C,B],{c:stage?'#2b3466':'#8d86ab',gl:.2})}
        if(stage)for(const s of[-1,1])q.poly([[s*(x-.3)-.09,y0+.02,z0],[s*(x-.3)-.09,y1+.02,z1],[s*(x-.3)+.09,y1+.02,z1],[s*(x-.3)+.09,y0+.02,z0]],{c:((b.cx<0)!==!!T.flip?'#6fd0ff':'#ff8a86'),g:1});
        else if(i%2===0)q.at(0,(y0+y1)/2+.02,(z0+z1)/2,p=>p.mat(chev(1.5,.7,.32),0,{c:mixC('#bfb8d0','#5b6bb0',.35),gl:.2}))}}
    // posts with cyan caps, joined by rope or a rail
    const np=Math.max(2,Math.round(L/3.6));for(const s of[-1,1]){let prev=null;for(let i=0;i<=np;i++){const u=(i/np*2-1)*.97,y=h(u),x=s*(W/2-.08),z=u*b.hl;q.at(x,y-.25,z,p=>{p.cyl(.17,1.25,7,{c:J.navy,gl:.5},.03);p.at(0,1.22,0,o=>o.box(.4,.18,.4,.05,{c:b.kind==='wood'?'#7ff3ff':'#6fe3ff',g:.75,seg:1}))});
        if(prev){const [px,py,pz]=prev;if(b.kind==='wood')q.tube([[px,py+.85,pz],[(px+x)/2,(py+y)/2+.56,(pz+z)/2],[x,y+.85,z]],.055,{c:'#e2c48c'},6,5);else q.tube([[px,py+.72,pz],[x,y+.72,z]],.075,{c:b.kind==='stage'?'#39437a':'#6f7ab8',gl:.5},1,6)}prev=[x,y,z]}}});
}
const treeGeo=T=>{const k=new Kit(),c=T;k.cyl(.17,.7,6,{c:'#8a5a3c',gl:.1},.02);
  if(T.blossom){for(const [x,y,z,r] of[[0,1.35,0,.95],[.5,1.05,.3,.6],[-.48,1.1,-.2,.62],[.05,1.95,-.05,.62]]){const g=new THREE.IcosahedronGeometry(r,1);k.at(x,y,z,q=>q.geo(g,{c:'#ffffff',gl:.15,ao:(a,b)=>.8+.2*(b/r)}))}}
  else [[1.12,.45,1.25],[.9,1.15,1.15],[.62,1.85,1.15]].forEach(([r,y,h],i)=>k.at(0,y,0,{ry:i*.5},q=>q.lathe([[0,.06],[r*.7,.0],null,[r*.7,0],[r,-.05],null,[r,-.05],[0,h]],7,{c:['#ffffff'][0],flat:1,gl:.12,ao:(a,b)=>.72+.28*(b/h)})));
  const g=k.build(),col=g.attributes.acol,pos=g.attributes.position;const A=hex(T.tree[0]),B=hex(T.tree[1]),C=hex(T.tree[2]);for(let i=0;i<pos.count;i++){const y=pos.getY(i);if(col.getX(i)<.9)continue;const t=clamp((y-.4)/2.4,0,1),a=t<.5?A:B,b=t<.5?B:C,u=t<.5?t*2:t*2-1;col.setXYZ(i,...[0,1,2].map(j=>a[j]+(b[j]-a[j])*u))}return g};
function rockGeo(c){const k=new Kit();for(const [x,z,r,s] of[[0,0,.9,.8],[.6,.35,.48,.7],[-.55,.3,.36,.8]]){const g=new THREE.IcosahedronGeometry(r,0);g.scale(1,s,1);g.computeVertexNormals();k.at(x,r*s*.55,z,{ry:x*3},q=>q.geo(g,{c,gl:.25,ao:(a,b)=>.85+.15*b/r}))}return k.build()}
function cloudGeo(c){const k=new Kit();for(const [x,y,z,r] of[[0,0,0,2.2],[2,-.3,.4,1.6],[-2.1,-.25,-.2,1.7],[3.4,-.7,-.2,1],[-3.6,-.7,.3,1.05],[.7,.8,-.4,1.5]]){const g=new THREE.IcosahedronGeometry(r,2);g.scale(1,.72,1);k.at(x,y,z,q=>q.geo(g,{c,gl:.05,ao:(a,b)=>.86+.14*(b/r)}))}return k.build()}
function inst(geo,list,mat,shadow,tint){const g=tint?geo.clone():geo,m=new THREE.InstancedMesh(g,mat,list.length),d=new THREE.Object3D();if(tint)g.setAttribute('itint',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(o=>o.tint||[1,1,1])),3));list.forEach((o,i)=>{d.position.set(o.x,o.y||0,o.z);d.rotation.set(o.rx||0,o.a||0,o.rz||0);d.scale.setScalar(o.s||1);if(o.sy)d.scale.y=o.sy;d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=!!shadow;m.receiveShadow=true;m.frustumCulled=false;return m}
function crowd(list){const k=new Kit();k.cyl(.36,.72,7,{c:'#ffffff'},.12);k.at(0,.98,0,q=>q.ball(.31,{c:'#ffe2c8'},7));k.at(.4,.75,0,{rz:-.6},q=>q.cyl(.09,.5,5,{c:'#ffffff'},.02));k.at(-.4,.75,0,{rz:.6},q=>q.cyl(.09,.5,5,{c:'#ffffff'},.02));return inst(k.build(),list,clay({instTint:1,bob:.5}),false,true)}
const CROWD=['#ff5b63','#ffc53a','#3f8cff','#36c98f','#ff9ad0','#ffffff','#9a74ff'];
function banner(k,w,h,c){k.box(.16,h+1.4,.16,.03,{c:J.navy,seg:1});k.at(w/2+.08,.35,0,q=>{q.box(w,h,.08,.02,{c,gl:.3,seg:1});for(const s of[1,-1])q.at(0,0,s*.07,{ry:s>0?0:Math.PI},p=>bolt(p,h*.26,.05,{c:'#ffffff',gl:.4}))})}

/* ---------- glowing ring shown around every tower ---------- */
export function ringMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uT:{value:0},uV:{value:0},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},uHot:{value:0},uR:{value:5.2},uS:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT,uV,uHot,uR,uS;uniform vec3 uA,uB;varying vec2 p;void main(){float r=length(p)/uR,a=atan(p.x,-p.y)/6.28318+.5;float w=fwidth(r)*1.2;
    float ring=smoothstep(.93-w,.93,r)*(1.-smoothstep(1.-w,1.,r)),fill=step(a,uV);float inner=smoothstep(.86-w,.86,r)*(1.-smoothstep(.9-w,.9,r));
    float seg=smoothstep(.06,.1,abs(fract(a*24.)-.5));float st=smoothstep(.35,.65,abs(fract(r*4.-uT*(uHot>.5?1.4:.25))-.5)*2.);
    vec3 c=mix(uA,uB,fill);float al=ring*(.45+.55*fill)+inner*seg*.75*(.35+.65*fill)+(1.-smoothstep(.0,.93,1.-r+.07))*.0;al+=step(r,.93)*(.10+.10*st*(.4+uHot)+.12*fill*r);al*=step(r,1.);if(uS>.5)c=mix(c,vec3(1.),.25);
    c*=1.+uHot*.25*sin(uT*9.);gl_FragColor=vec4(c,al);}`})}
export function disc(r,n=56){const g=new THREE.CircleGeometry(r,n);g.rotateX(-Math.PI/2);return g}
/* ---------- soft shield dome ---------- */
export function domeMat(c='#6fd0ff'){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,uniforms:{uC:{value:new THREE.Color().setRGB(...hex(c))},uT:{value:0},uA:{value:1}},
  vertexShader:'varying vec3 n,v,o;void main(){o=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 uC;uniform float uT,uA;varying vec3 n,v,o;void main(){float f=pow(1.-abs(dot(n,v)),2.);vec3 q=normalize(o);float b=smoothstep(.93,1.,abs(sin(q.y*14.-uT*2.)))*.35+smoothstep(.95,1.,abs(sin(atan(q.x,q.z)*9.)))*.18;gl_FragColor=vec4(mix(uC,vec3(1.),f*.55),(f*.85+b*.6+.07)*uA);}'})}

/* ---------- Tower Blitz world ---------- */
export function buildBlitz(id,q=2,flip=false,keep=null,before=null){
  const m0=typeof id==='string'?MAPS[id]:id,m=keep?{...m0,deco:m0.deco.filter(keep)}:m0,T={...THEMES[m.theme],flip},R=rng(m.seed*13+5),g=new THREE.Group(),W={g,T,bg:skyTex(T.sky),fog:T.fog,ticks:[],bridges:[],plats:[],gems:[],pads:[]};const mat=W.mat=clay();
  const k=new Kit();
  // Keep unchanged geometry batched. Only edited pieces need their own transforms.
  const shiftIn=(piece,kind,o)=>{
    if(piece===k)return;
    const mesh=new THREE.Mesh(piece.build(),mat),origin=o.departed;
    mesh.castShadow=q>1;mesh.receiveShadow=true;mesh.frustumCulled=false;g.add(mesh);
    const duration=kind==='pillar'?.34:kind==='bridge'?.51:.56;
    const animate=u=>{
      const eased=u*u*(3-2*u),v=1-eased;
      if(kind==='bridge'){
        // Unfold from the first point chosen in the editor.
        const a=Math.atan2(o.ux,o.uz);
        if(!mesh.userData.aligned){
          mesh.geometry.translate(-o.ax,0,-o.az).rotateY(-a);
          mesh.rotation.y=a;mesh.userData.aligned=true
        }
        mesh.scale.z=.001+.999*eased;
        mesh.position.set(o.ax,-1.25*v+.18*Math.sin(Math.PI*u),o.az)
      }else if(origin){
        mesh.position.set((origin.x-o.x)*v,1.45*Math.sin(eased*Math.PI),(origin.z-o.z)*v)
      }else{
        const rise=1-u;
        mesh.position.y=-(kind==='pillar'?4:6)*rise**3+.25*Math.sin(u*Math.PI*2)*rise;
        if(kind==='pillar')mesh.scale.y=1+.08*Math.sin(u*Math.PI*2)*rise;
      }
      if(u===1){mesh.position.y=0;mesh.scale.set(1,1,1)}
    };
    let t=0;animate(0);
    W.ticks.push(dt=>{if(t>=duration)return;t+=dt;animate(Math.min(1,t/duration))})
  };
  m.isles.forEach(s=>{
    const changed=before&&!before.isles.some(a=>a.x===s.x&&a.z===s.z&&a.r===s.r&&a.w===s.w&&a.d===s.d);
    const part=changed?new Kit():k;
    island(part,s,s.custom?{...T,rim:'#86e9df',lip:'#4477ab'}:T,R);
    shiftIn(part,'island',s)
  });
  m.bridges.forEach(b=>{
    if(b.sw)return;
    const changed=before&&!before.bridges.some(a=>a.ax===b.ax&&a.az===b.az&&a.bx===b.bx&&a.bz===b.bz);
    const part=changed?new Kit():k;
    bridge(part,b,T,R);shiftIn(part,'bridge',b)
  });
  // tiled plaza under each tower
  for(const t of m.towers){const r=t.home?4.1:3.4,n=t.home?16:12,c=T.plaza;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,p=(a,q2,y=.03)=>[t.x+Math.sin(a)*q2,y,t.z+Math.cos(a)*q2];k.poly([[t.x,.03,t.z],p(a0,r*.72),p(a1,r*.72)],{c:shade(c,.86),gl:.2});k.poly([p(a0+.02,r*.75,.035),p(a0+.02,r,.035),p(a1-.02,r,.035),p(a1-.02,r*.75,.035)],{c:shade(c,.97+(i%2)*.06),gl:.25})}}
  for(const o of m.solids){
    const changed=before&&!before.solids.some(a=>a.x===o.x&&a.z===o.z&&a.k===o.k);
    const part=changed?new Kit():k;
    part.at(o.x,0,o.z,{ry:o.x},p=>{if(o.k==='pillar'){p.cyl(1.05,.4,8,{c:shade(T.plaza,.86)},.08);p.at(0,.4,0,z=>z.cyl(.72,2.9,8,{c:T.plaza,gl:.25,ao:(x,y)=>.8+y*.07},.05));p.at(0,3.3,0,z=>z.cyl(1,.42,8,{c:shade(T.plaza,.92)},.08));p.at(0,2.3,0,z=>z.cyl(.76,.22,8,{c:'#6fe3ff',g:.8},.02))}else{p.at(0,.7,0,z=>z.box(o.r*1.7,1.4,o.r*1.35,.14,{c:shade(T.plaza,.9),gl:.2,seg:1}));p.at(.15,1.75,0,{ry:.3},z=>z.box(o.r*1.25,.75,o.r*1.05,.12,{c:T.plaza,gl:.2,seg:1}));p.at(0,.75,o.r*.7,z=>bolt(z,.42,.06,{c:'#6fe3ff',g:.8}))}});
    shiftIn(part,'pillar',o)
  }
  // plates
  for(const p of m.plates){k.at(p.x,0,p.z,z=>{z.cyl(1.45,.09,8,{c:J.navy,gl:.5},.03);z.at(0,.09,0,y=>y.cyl(1.12,.07,8,{c:'#4d7dff',g:.7},.02));flatBolt(z,0,.18,0,.7,0,{c:'#ffffff',g:.9})})}
  for(const p of m.pads){k.at(p.x,0,p.z,{ry:Math.atan2(p.tx-p.x,p.tz-p.z)},z=>{z.cyl(1.5,.12,12,{c:J.navy,gl:.5},.04);z.at(0,.12,0,y=>y.cyl(1.2,.06,12,{c:'#19c9ef',g:.8},.02));for(let i=0;i<3;i++)z.at(0,.2,-.55+i*.55,{ry:Math.PI},y=>y.mat(chev(1,.36,.22),0,{c:'#ffffff',g:1}))})}
  for(const p of m.gems)k.at(p.x,0,p.z,z=>{z.cyl(.75,.25,8,{c:shade(T.plaza,.85)},.06);z.at(0,.25,0,y=>y.cyl(.5,.55,8,{c:T.plaza,gl:.25},.05));z.at(0,.8,0,y=>y.cyl(.68,.14,8,{c:'#a56bff',g:.55},.03))});
  // little flowers and tufts
  const tuft=[];if(m.isles.length)for(let i=0;i<(m.lite?14:q>1?170:70);i++){const s=m.isles[R()*m.isles.length|0],a=R()*TAU,u=Math.sqrt(R())*.86,x=s.x+Math.sin(a)*u*(s.r||s.w),z=s.z+Math.cos(a)*u*(s.r||s.d);if(sdIsle(s,x,z)>-1||m.towers.some(t=>hyp(t.x-x,t.z-z)<4.6))continue;tuft.push([x,z,R()])}
  if(!T.arena)for(const [x,z,v] of tuft){if(v<.55)k.at(x,0,z,{ry:v*20},p=>{for(let i=0;i<3;i++)p.at((i-1)*.13,0,0,{rz:(1-i)*.35},y=>y.lathe([[.07,0],[0,.42]],4,{c:shade(T.rim,.92),flat:1}))});else k.at(x,.0,z,p=>{p.cyl(.03,.2,4,{c:T.lip},.005);p.at(0,.22,0,y=>y.ball(.12,{c:T.flower[(v*50|0)%3],gl:.3},6))})}
  if(T.arena)for(const s of m.isles){const c=s.x*(flip?-1:1)<-1?'#2f7df6':s.x*(flip?-1:1)>1?'#f0434f':'#ffc53a';flatBolt(k,s.x+(s.x<0?1:-1)*(s.r?0:s.w*.62)*(s.x?1:0),.04,s.z+(s.x?0:7.6),s.x?1.5:1.2,s.x?(s.x<0?Math.PI/2:-Math.PI/2):0,{c,gl:.3})}
  const base=new THREE.Mesh(k.build(),mat);base.receiveShadow=true;base.castShadow=q>1;base.frustumCulled=false;g.add(base);
  // trees and rocks
  const tr=m.deco.filter(o=>o.k==='tree'),rk=m.deco.filter(o=>o.k==='rock'),mk=o=>({...o,s:o.s*1.05,tint:(v=>[v,v,v])(.92+o.v*.16)});
  if(T.tree2){for(const [set,f] of[[T.tree,o=>o.x<0],[T.tree2,o=>o.x>=0]]){const l=tr.filter(f).map(mk);if(l.length)g.add(inst(treeGeo({...T,tree:set}),l,clay({sway:.012,instTint:1}),1,1))}}else if(tr.length)g.add(inst(treeGeo(T),tr.map(mk),clay({sway:.012,instTint:1}),1,1));
  if(rk.length)g.add(inst(rockGeo(T.rock),rk.map(o=>({...o,s:o.r*1.15})),clay(),1));
  // switch bridges slide open
  m.bridges.forEach((b,i)=>{if(!b.sw)return;const B=new THREE.Group(),n=Math.round(b.hl*2/1.7),M=clay();M.uniforms.uGlowK.value=1.15;B.position.set(b.cx,0,b.cz);B.rotation.y=Math.atan2(b.ux,b.uz);const kk=new Kit();kk.at(0,-.14,0,p=>p.box(b.w,.26,1.45,.06,{c:'#27408f',gl:.5,seg:1}));kk.at(0,.01,0,p=>p.mat(chev(b.w*.7,.55,.42),0,{c:'#7ff3ff',g:1}));for(const s of[-1,1])kk.at(s*(b.w/2-.12),.0,0,p=>p.box(.2,.26,1.5,.04,{c:'#6fe3ff',g:.8,seg:1}));const G=kk.build(),tiles=[];for(let j=0;j<n;j++){const t=new THREE.Mesh(G,M);t.receiveShadow=true;t.position.z=((j+.5)/n*2-1)*b.hl;t.userData.d=Math.min(j,n-1-j)/n*2;tiles.push(t);B.add(t)}g.add(B);W.bridges[i]={tiles,k:0,M};
    const lane=new THREE.Mesh(new THREE.PlaneGeometry(b.w*.55,b.hl*2-1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(.45,.85,1),transparent:true,opacity:.16,depthWrite:false}));lane.position.y=-.35;B.add(lane)});
  // moving platforms
  m.plats.forEach((p,i)=>{const kk=new Kit();if(p.kind==='raft'){for(let j=-3;j<=3;j++)kk.at(j*.78,-.12,0,{rx:Math.PI/2},z=>z.at(0,-Math.sqrt(Math.max(0,p.r*p.r-(j*.78)**2)),0,y=>y.cyl(.37,Math.sqrt(Math.max(0,p.r*p.r-(j*.78)**2))*2,8,{c:shade(j%2?'#c08750':'#a9713f',1),gl:.2},.05)));for(const s of[-1,1])kk.at(0,.24,s*1.4,z=>z.box(5,.12,.3,.05,{c:'#e2c48c',seg:1}));kk.at(0,.3,-.1,z=>flatBolt(z,0,.02,0,.8,0,{c:'#ffc53a',g:.3}))}
    else{kk.at(0,-.62,0,z=>z.cyl(p.r,.6,8,{c:J.navy,gl:.6},.12));kk.at(0,-.05,0,z=>z.cyl(p.r-.18,.06,8,{c:'#ffc53a',gl:.6},.02));kk.at(0,-.02,0,z=>z.cyl(p.r-.55,.06,8,{c:'#2c3f86',gl:.5},.02));flatBolt(kk,0,.06,0,1.1,0,{c:'#ffc53a',g:.6});for(let j=0;j<8;j++)kk.at(Math.sin((j+.5)*TAU/8)*(p.r-.1),-.32,Math.cos((j+.5)*TAU/8)*(p.r-.1),z=>z.box(.34,.2,.34,.06,{c:'#6fe3ff',g:.9,seg:1}))}
    const M=new THREE.Mesh(kk.build(),mat);M.receiveShadow=true;M.castShadow=true;g.add(M);W.plats.push(M);
    const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1],l=hyp(dx,dz),rail=new Kit();rail.at((p.a[0]+p.b[0])/2,p.kind==='raft'?-.95:-1,(p.a[1]+p.b[1])/2,{ry:Math.atan2(dx,dz)},z=>{if(p.kind!=='raft')for(const s of[-1,1])z.at(s*.9,0,0,y=>y.box(.18,.18,l,.05,{c:'#39437a',gl:.5,seg:1}));for(let j=0;j<l/2.4;j++)z.at(0,.02,(j+.5)*2.4-l/2,y=>y.box(p.kind==='raft'?.24:2.1,.1,p.kind==='raft'?.9:.22,.03,{c:p.kind==='raft'?'#bff4ff':'#ffc53a',g:p.kind==='raft'?.6:.2,seg:1}))});g.add(new THREE.Mesh(rail.build(),mat))});
  // purple charge crystals
  const gm=clay();gm.uniforms.uGlowOn.value=1;setV(gm.uniforms.uGlow,'#b77bff');gm.uniforms.uGlowK.value=1.3;W.gemMat=gm;m.gems.forEach(p=>{const c=new THREE.Mesh(models.crystal.geo,gm);c.scale.setScalar(.62);c.position.set(p.x,0,p.z);c.castShadow=true;g.add(c);W.gems.push(c)});
  if(m.chest){const kk=new Kit();kk.at(0,.35,0,z=>z.box(1.15,.62,.8,.08,{c:'#8a4f2c',gl:.3}));kk.at(0,.74,0,z=>z.box(1.2,.34,.86,.14,{c:'#a8632f',gl:.3}));for(const x of[-.42,.42])kk.at(x,.5,0,z=>z.box(.14,.94,.9,.03,{c:'#ffc53a',gl:.8,seg:1}));kk.at(0,.6,.44,z=>z.box(.26,.3,.1,.03,{c:'#ffc53a',g:.4,seg:1}));W.chest=new THREE.Mesh(kk.build(),mat);W.chest.position.set(m.chest.x,0,m.chest.z);W.chest.rotation.y=m.chest.x>0?-.5:.5;W.chest.scale.setScalar(.92);W.chest.castShadow=true;g.add(W.chest)}
  // surroundings
  const b=m.bounds,span=Math.max(b[2],-b[0]);
  if(m.lite);else if(T.water){const N=[168,120],ex=[84,60],D=new Uint8Array(N[0]*N[1]*4);for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++){const x=(i/(N[0]-1)*2-1)*ex[0],z=(j/(N[1]-1)*2-1)*ex[1];let d=1e9;for(const s of m.isles)d=Math.min(d,sdIsle(s,x,z));D[(j*N[0]+i)*4]=clamp(d*18+40,0,255);D[(j*N[0]+i)*4+3]=255}const tx=new THREE.DataTexture(D,N[0],N[1]);tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;
    const wm=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uD:{value:tx},uE:{value:new THREE.Vector2(...ex)},a:{value:new THREE.Color().setRGB(...hex(T.water[0]))},b:{value:new THREE.Color().setRGB(...hex(T.water[1]))},f:{value:new THREE.Color().setRGB(...hex(T.fog))}},vertexShader:'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 m=viewMatrix*q;z=-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform float uT;uniform sampler2D uD;uniform vec2 uE;uniform vec3 a,b,f;varying vec3 w;varying float z;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
      void main(){vec2 uv=w.xz/uE*.5+.5;float d=(texture2D(uD,clamp(uv,0.,1.)).r*255.-40.)/18.;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)d=12.;float k=n(w.xz*.35+vec2(uT*.5,uT*.12))+n(w.xz*.8-vec2(uT*.35,0.))*.5;vec3 c=mix(b,a,smoothstep(.0,7.,d+k*2.));c=mix(c,vec3(1.),smoothstep(1.12,1.2,k)*.35);float fo=smoothstep(.55,.35,abs(d-.75-sin(uT*1.4+k*3.)*.28))+smoothstep(.45,.15,abs(d-2.5-sin(uT*1.1+k*4.)*.4))*.45*step(.72,k);c=mix(c,vec3(1.),clamp(fo,0.,1.)*.85);c=mix(c,f,smoothstep(70.,150.,z));gl_FragColor=vec4(c,1.);}`});
    const w=new THREE.Mesh(new THREE.PlaneGeometry(420,320).rotateX(-Math.PI/2),wm);w.position.y=-1;g.add(w);W.ticks.push((dt,t)=>wm.uniforms.uT.value=t);W.water=1}
  if(m.lite);else if(!T.arena){const far=new Kit(),RR=rng(m.seed+99);for(let i=0;i<9;i++){const a=RR()*TAU,q2=span+16+RR()*34,s={x:Math.sin(a)*q2,z:Math.cos(a)*q2*.72-8,r:3+RR()*4.5,y:T.water?0:-5-RR()*9};if(Math.abs(s.z)<20&&Math.abs(s.x)<span+6)continue;if(T.water&&s.z>8)continue;island(far,s,T,RR,1);if(RR()<.7){const h=9+RR()*12,r=s.r*.62;far.at(s.x,s.y-.1,s.z,{ry:RR()*3},p=>{p.lathe([[r,0],[r*.55,h*.55]],6,{c:T.spire,flat:1,ao:(x,y)=>.7+.3*y/h});p.lathe([[r*.55,h*.55],[0,h]],6,{c:'#ffffff',flat:1,gl:.2})})}}
    const fm=new THREE.Mesh(far.build(),mat);fm.frustumCulled=false;g.add(fm);
    const cl=[];for(let i=0;i<(q>1?26:14);i++){const a=RR()*TAU,q2=RR();cl.push({x:(RR()*2-1)*(span+36),y:T.water?16+RR()*3:-10-RR()*12,z:T.water?-52-RR()*24:(RR()*2-1)*62,a,s:1+RR()*1.7})}const cm=clay(),C=inst(cloudGeo(T.cloud),cl,cm,0);C.receiveShadow=false;C.userData.cloud=1;g.add(C);W.ticks.push((dt,t)=>{C.position.x=Math.sin(t*.02)*9})}
  else stadium(g,W,m,span,q);
  W.tick=(dt,t,S)=>{for(const f of W.ticks)f(dt,t);if(!S)return;W.gems.forEach((c,i)=>{const on=S.gem[i]<=0,s=c.scale.x+((on?.62:.001)-c.scale.x)*(1-Math.exp(-9*dt));c.scale.setScalar(s);c.position.y=-.55+Math.sin(t*2.2+i)*.12;c.rotation.y=t*1.4;c.visible=s>.02});
    W.plats.forEach((p,i)=>{const s=S.st.pl[i];if(s){p.position.x=s.x;p.position.z=s.z;p.position.y=m.plats[i].kind==='raft'?-.12+Math.sin(t*1.7)*.05:0}});
    W.bridges.forEach((b,i)=>{if(!b)return;const v=S.st.br[i],on=v>0;b.k=clamp(b.k+(on?dt*2.4:-dt*3),0,1);const warn=v>0&&v<2&&Math.sin(t*22)>0;b.M.uniforms.uTint.value.setScalar(warn?.55:1);for(const c of b.tiles){const e=clamp(b.k*2-c.userData.d,0,1),s=e*e*(3-2*e);c.visible=s>.01;c.scale.set(s,1,s);c.position.y=(1-s)*-2.2}});
    if(W.chest)W.chest.visible=!!S.chest};
  return W;
}
function stands(g,W,w,d,q,list){ // rows of seats full of fans on three sides
  const k=new Kit(),fans=[],R=rng(5);for(let r=0;r<5;r++){const y=1.2+r*1.7,o=4+r*3.1;for(const [cx,cz,len,ry] of[[0,-d-o,w*2+o*1.6,0],[-w-o,0,d*2+o*1.2,Math.PI/2],[w+o,0,d*2+o*1.2,Math.PI/2],[0,d+o+2,w*2+o*1.6,0]]){if(cz>0&&r>1)continue;k.at(cx,y-2.2,cz,{ry},p=>{p.box(len,4.4,3.2,.1,{c:r%2?'#2c3a7a':'#243067',gl:.2,seg:1});p.at(0,2.2,0,z=>z.box(len,.12,3.2,.03,{c:'#3d4d9c',seg:1}))});const n=Math.floor(len/(q>1?1.5:2.6));for(let i=0;i<n;i++)if(R()<.82){const u=(i+.5)/n*len-len/2+(R()-.5)*.4;fans.push({x:cx+(ry?0:u),y:y+.05,z:cz+(ry?u:0),a:Math.atan2(-cx+(ry?0:-u),-cz+(ry?-u:0)),s:1.05+R()*.2,tint:hex(cx<0||cx===0&&u<0?(R()<.5?'#3f8cff':CROWD[R()*7|0]):(R()<.5?'#ff5b63':CROWD[R()*7|0]))})}}}
  const m=new THREE.Mesh(k.build(),W.mat);m.receiveShadow=true;g.add(m);g.add(crowd(fans));return fans.length}
function stadium(g,W,m,span,q){const b=m.bounds,w=span+3,d=Math.max(b[3],-b[1])+4,k=new Kit(),R=rng(3);k.at(0,-7,0,p=>p.box(w*2+40,.5,d*2+40,.1,{c:'#121838',seg:1}));for(let i=0;i<46;i++)k.at((R()*2-1)*w,-6.7,(R()*2-1)*d,p=>p.box(.5+R()*5,.06,.12,.02,{c:R()<.5?'#2f5fd0':'#c2405a',g:.7,seg:1}));
  for(const s of[-1,1])for(const z of[-d-6,d+3]){k.at(s*(w+2),-6,z,p=>{p.box(1.1,z<0?27:12,1.1,.1,{c:'#39437a',seg:1});p.at(0,z<0?13.5:6,0,y=>{y.box(6.4,3.4,.8,.15,{c:J.navy,seg:1});for(let i=0;i<8;i++)y.at(-2.3+(i%4)*1.53,i<4?.75:-.75,z<0?.45:-.45,x=>x.box(1.1,1.1,.12,.2,{c:'#fffbe0',g:1}))})})}
  for(let i=0;i<9;i++)k.at((i-4)*(w/4.6),-1,-d-1.8,p=>banner(p,2.1,3,i<4?'#2f7df6':i>4?'#f0434f':'#ffc53a'));
  const M=new THREE.Mesh(k.build(),W.mat);M.receiveShadow=true;g.add(M);stands(g,W,w,d,q)}

/* ---------- Fort Rally arena ---------- */
export function buildArena(id,q=2){
  const a=ARENAS[id],T=THEMES[a.theme],R=rng(77),g=new THREE.Group(),W={g,T,bg:skyTex(T.sky),fog:T.fog,ticks:[],gates:[]};const mat=W.mat=clay();const k=new Kit(),w=a.w,d=a.d,box={x:0,z:0,w,d,c:15};
  const ring=(o,n=60)=>{const P=[];for(let i=0;i<n;i++){const t=(i+.5)/n*TAU,ux=Math.sin(t),uz=Math.cos(t);let r=0;while(sdIsle(box,ux*r,uz*r)<o)r+=.1;P.push([ux*r,uz*r])}return P};
  const F=ring(1.2),n=F.length,I=ring(-9),Q=ring(-3.2);k.mat(F,-.02,{c:T.floor,gl:.12});k.mat(I,.0,{c:T.floor2,gl:.12});
  // blue and white kerbs, then the wall
  const O=ring(1.4,96),E=ring(0,96),U=ring(2.2,96),N=96;for(let i=0;i<N;i++){const j=(i+1)%N,c=i%2?'#ffffff':'#2f7df6';k.poly([[E[i][0],.05,E[i][1]],[O[i][0],.16,O[i][1]],[O[j][0],.16,O[j][1]],[E[j][0],.05,E[j][1]]],{c,gl:.3});k.poly([[O[i][0],0,O[i][1]],[O[j][0],0,O[j][1]],[O[j][0],1.5,O[j][1]],[O[i][0],1.5,O[i][1]]].reverse(),{c:shade(J.navy,1+R()*.06),gl:.4});k.poly([[O[i][0],1.5,O[i][1]],[U[i][0],1.5,U[i][1]],[U[j][0],1.5,U[j][1]],[O[j][0],1.5,O[j][1]]],{c:i%2?'#ffc53a':'#f0434f',gl:.3});k.poly([[O[i][0]*.998,1.0,O[i][1]*.998],[O[j][0]*.998,1.0,O[j][1]*.998],[O[j][0]*.998,1.5,O[j][1]*.998],[O[i][0]*.998,1.5,O[i][1]*.998]].reverse(),{c:i%2?'#ffc53a':'#f0434f',gl:.3})}
  k.at(0,-.3,0,p=>p.box(w*2+70,.4,d*2+66,.1,{c:T.grass,seg:1}));
  // painted chevrons showing the way round, bolts in the middle
  for(let i=0;i<30;i++){const t=i/30*TAU,P=[Math.sin(t)*(w-8),Math.cos(t)*(d-7)],P2=[Math.sin(t+.05)*(w-8),Math.cos(t+.05)*(d-7)];k.at(P[0],.03,P[1],{ry:Math.atan2(P2[0]-P[0],P2[1]-P[1])+Math.PI},p=>p.mat(chev(2.6,1.1,.6),0,{c:i%2?'#ffffff':shade(T.floor,1.35),gl:.1}))}
  for(const s of[-1,1])flatBolt(k,s*w*.58,.03,0,4.2,s*Math.PI/2,{c:mixC(T.floor2,s<0?'#2f7df6':'#f0434f',.45),gl:.1});
  for(const o of a.walls)k.at(o.x,0,o.z,{ry:o.a},p=>{p.at(0,.85,0,z=>z.box(o.w*2,1.7,o.d*2,.16,{c:J.navy,gl:.45,ao:(x,y)=>.86+.1*y}));p.at(0,1.74,0,z=>z.box(o.w*2-.25,.2,o.d*2-.25,.08,{c:'#39488f',gl:.5,seg:1}));for(const s of[-1,1]){p.at(0,1.7,s*(o.d-.02),z=>z.box(o.w*2+.1,.2,.2,.05,{c:'#6fe3ff',g:.7,seg:1}));p.at(s*(o.w-.02),1.7,0,z=>z.box(.2,.2,o.d*2+.1,.05,{c:'#6fe3ff',g:.7,seg:1}))};for(let i=0;i<Math.floor(o.w*1.4);i++)for(const s of[-1,1])p.at(-o.w+.8+i*1.42,.85,s*(o.d+.02),{ry:s>0?0:Math.PI},z=>z.at(0,0,0,{rz:-Math.PI/2},y=>y.slab(chev(.9,.4,.3),.06,{c:i%2?'#ffc53a':'#2f7df6',gl:.4},.01)))});
  for(const o of a.posts)k.at(o.x,0,o.z,p=>{if(o.k==='fountain'){p.cyl(o.r,.8,12,{c:J.navy,gl:.5},.12);p.at(0,.8,0,z=>z.cyl(o.r-.35,.16,12,{c:'#6fe3ff',g:.6},.05));p.at(0,.9,0,z=>z.cyl(o.r-.75,.5,12,{c:'#39437a',gl:.5},.1));p.at(0,1.4,0,z=>z.cyl(1.2,1.1,8,{c:'#cfd3ee',gl:.4},.1));for(let i=0;i<4;i++)p.at(0,1.75,0,{ry:i*Math.PI/2+.4},z=>z.at(0,.2,1.22,y=>bolt(y,.42,.06,{c:'#ffc53a',g:.6})))}
    else if(o.k==='tower')p.at(0,0,0,{s:o.r/1.18},z=>{z.model('beacon',{fix:o.x<0||o.z<0?'#2f7df6':'#f0434f'});z.at(0,.2,0,y=>y.model('crystal'))});else{p.cyl(o.r,.5,8,{c:J.navy,gl:.5},.1);p.at(0,.5,0,z=>z.cyl(.4,1.5,8,{c:'#cfd3ee',gl:.4},.05));p.at(0,2.9,0,z=>{bolt(z,1,.34,{c:'#ffc53a',g:.45,gl:.6})})}});
  for(const r of a.ramps)k.at(r.x,0,r.z,{ry:r.a},p=>{const x=2.6,l0=-1.4,l1=1.6,h=1.25;p.poly([[-x,.02,l0],[-x,h,l1],[x,h,l1],[x,.02,l0]],{c:'#ffc53a',gl:.35});p.poly([[-x,0,l1],[x,0,l1],[x,h,l1],[-x,h,l1]],{c:J.navy});for(const s of[-1,1])p.poly(s>0?[[x,0,l0],[x,h,l1],[x,0,l1]]:[[-x,0,l0],[-x,0,l1],[-x,h,l1]],{c:J.navy});for(let i=0;i<2;i++)p.at(0,.36+i*.5,-.45+i*1.2,{rx:-.4,ry:0},z=>z.mat(chev(2.6,.7,.4).map(q2=>[q2[0],-q2[1]]),.0,{c:'#ffffff',g:.3}))});
  if(id==='frost')for(let i=0;i<26;i++){const x=(R()*2-1)*(w-7),z=(R()*2-1)*(d-7),r=1.4+R()*2.6,P=[];for(let j=0;j<7;j++){const t=j/7*TAU;P.push([x+Math.sin(t)*r*(.7+R()*.5),z+Math.cos(t)*r*(.5+R()*.4)])}k.mat(P,.015,{c:'#e6f6ff',gl:.95})}
  for(let i=0;i<14;i++){const t=(i+.5)/14*TAU;const p0=[Math.sin(t)*(w+3.1),Math.cos(t)*(d+3.1)];if(p0[1]>d*.6)continue;k.at(p0[0],0,p0[1],{ry:0},p=>banner(p,1.9,2.6,['#2f7df6','#f0434f','#ffc53a','#8a52f0'][i%4]))}
  const M=new THREE.Mesh(k.build(),mat);M.receiveShadow=true;M.castShadow=q>1;M.frustumCulled=false;g.add(M);stands(g,W,w+1,d+1,q);
  // sliding hazard gates
  for(const gt of a.gates){const kk=new Kit(),L=gt.len;kk.at(0,1.15,0,p=>p.box(L,.5,.4,.1,{c:'#ffc53a',gl:.5,seg:1}));kk.at(0,.45,0,p=>p.box(L,.32,.3,.08,{c:'#ffc53a',gl:.5,seg:1}));for(let i=0;i<L*1.6;i++)for(const s of[-1,1])kk.at(-L/2+.35+i*.62,1.15,s*.21,{rz:-.5},p=>p.box(.2,.52,.03,.01,{c:J.navy,seg:1}));for(const s of[-1,1]){kk.at(s*(L/2),0,0,p=>{p.cyl(.36,1.7,8,{c:J.navy,gl:.5},.06);p.at(0,1.7,0,z=>z.ball(.3,{c:'#ff5b63',g:1},10))})}kk.at(0,1.95,0,p=>{p.box(1.7,1.7,.26,.2,{c:'#f0434f',gl:.5});for(const s of[1,-1])for(const r of[-1,1])p.at(0,0,s*.15,{rz:r*Math.PI/4},z=>z.box(1.35,.3,.06,.04,{c:'#ffffff',g:.3,seg:1}))});
    const G=new THREE.Mesh(kk.build(),mat);G.castShadow=true;G.rotation.y=gt.a;g.add(G);W.gates.push(G)}
  const cr=new THREE.Mesh(models.crystal.geo,(()=>{const c=clay();c.uniforms.uGlowOn.value=1;setV(c.uniforms.uGlow,'#b77bff');c.uniforms.uGlowK.value=1.35;return c})());cr.scale.setScalar(1.7);cr.position.set(a.posts[0].x,-1.8,a.posts[0].z);g.add(cr);
  W.tick=(dt,t,S)=>{cr.rotation.y=t*.7;cr.position.y=-1.7+Math.sin(t*1.6)*.2;if(S)W.gates.forEach((G,i)=>{const p=S.g[i];G.position.set(p.x,0,p.z)})};
  return W;
}
export function dropWorld(W){W.g.traverse(o=>{if(o.isMesh){if(o.geometry!==models.crystal?.geo)o.geometry.dispose();o.material.dispose?.()}});W.bg.dispose();W.g.removeFromParent()}
