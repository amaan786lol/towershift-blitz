// Shared rendering core: model file reader, the Model Studio "clay" shader, and a sculpting kit.
import * as THREE from '../lib/three.module.min.js';
export {THREE};
import {SPACE_ON,CU,SPACE,WORLD_PARS,WORLD,FLOAT} from './space.js';

/* ---------- shader: same light recipe as the Model Studio, plus shadows, team paint, rim and bones ---------- */
const VERT=`
attribute vec4 acol, aext;
#ifdef BONES
uniform mat4 uB[7];
#endif
#ifdef INST_TINT
attribute vec3 itint;
#endif
uniform float uSway,uTime,uBob;
#ifdef SPACE
uniform vec4 uAli,uRip[3];uniform float uCT;
#endif
varying vec3 vN,vE; varying vec4 vC; varying vec3 vP;
#include <common>
#include <shadowmap_pars_vertex>
#include <fog_pars_vertex>
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal;
  #ifdef BONES
  mat4 bm=uB[int(aext.w*255.+.5)]; p=bm*p; n=mat3(bm)*n;
  #endif
  #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  if(uSway>0.){float h=max(p.y-instanceMatrix[3].y,0.);p.xz+=vec2(sin(uTime*1.3+instanceMatrix[3].x*.7),cos(uTime*1.1+instanceMatrix[3].z*.6))*h*h*uSway;}
  if(uBob>0.)p.y+=abs(sin(uTime*(3.+fract(instanceMatrix[3].x*7.3)*3.)+instanceMatrix[3].z*2.7))*uBob;
  #ifdef SPACE
  ${FLOAT}
  #endif
  #endif
  vec4 worldPosition=modelMatrix*p;
  vN=normalize(mat3(modelMatrix)*n);
  vec4 mvPosition=viewMatrix*worldPosition;
  gl_Position=projectionMatrix*mvPosition;
  vE=cameraPosition-worldPosition.xyz;
  vC=acol; vP=aext.xyz;
  #ifdef INST_TINT
  vC.rgb*=itint;
  #endif
  vec3 transformedNormal=(viewMatrix*vec4(vN,0.)).xyz;
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`;
const FRAG=`
uniform vec3 uPaint,uPaint2,uGlow,uRim,uTint,uSun; uniform vec4 uLum; uniform float uPaintOn,uPaintOn2,uGlowOn,uFlash,uAlpha,uGlowK;
varying vec3 vN,vE; varying vec4 vC; varying vec3 vP;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#ifdef SPACE
${SPACE}
${WORLD_PARS}
#endif
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){
  #ifdef DITHER
  if(uAlpha<1.){vec2 q=mod(floor(gl_FragCoord.xy),4.);float t=mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.;if(t>=uAlpha)discard;}
  #endif
  vec3 n=normalize(vN),e=normalize(vE); if(!gl_FrontFacing)n=-n;
  vec3 a=vC.rgb; float l=lum(a);
  float m1=step(.75,vC.a)*uPaintOn, m2=step(.25,vC.a)*(1.-step(.75,vC.a))*uPaintOn2;
  a=mix(a,mix(uPaint*min(l/uLum.x,1.),vec3(1.),clamp((l/uLum.x-1.)*.55,0.,.8)),m1);
  a=mix(a,mix(uPaint2*min(l/uLum.y,1.),vec3(1.),clamp((l/uLum.y-1.)*.55,0.,.8)),m2);
  a*=uTint;
  float key=max(dot(n,uSun),0.),fill=max(dot(n,vec3(.86,.25,.45)),0.);
  float sh=1.;
  #ifdef USE_SHADOWMAP
  sh=getShadowMask();
  #endif
  float k=key*sh;
  float base=(.655+k*.42+n.y*.119+fill*.10)*(vP.x*.97+.03);
  float ndv=clamp(dot(n,e),0.,1.),edge=pow(1.-ndv,3.)*(.32+.68*max(n.y,0.));
  vec3 h=normalize(e+uSun);
  float spec=(vP.y*.55*pow(max(dot(n,h),0.),10.+vP.y*60.)*sh+edge*.30*(.35+vP.y))*vP.x;
  vec3 c=base*a*mix(vec3(.86,.93,1.13),vec3(1.035,1.,.985),k)+spec*vec3(.95,1.,1.08);
  float g=vP.z*uGlowK; vec3 gc=mix(vC.rgb,uGlow*(.55+.45*min(l*1.15,1.)),uGlowOn);
  c=mix(c,gc*(.72+.42*base)+.04,vP.z)+gc*max(g-1.,0.)*.55*vP.z;
  #ifdef HQ
  // studio reflections for moulded, lacquered armour
  vec3 rf=reflect(-e,n);float shine=vP.y*vP.y*vP.x*(1.-vP.z);
  vec3 env=mix(vec3(.10,.13,.26),vec3(.55,.72,1.),smoothstep(-.25,.9,rf.y));
  env+=vec3(1.,.96,.88)*smoothstep(.86,.95,dot(rf,normalize(vec3(-.5,.72,.5))))*1.25;
  env+=vec3(.6,.8,1.)*smoothstep(.1,.02,abs(rf.x*.86+rf.y*.3-.66))*smoothstep(-.2,.3,rf.y)*.75;
  c=mix(c,env,shine*(.07+.62*pow(1.-ndv,3.5)));
  c+=env*shine*.05;
  c*=mix(vec3(.86,.87,.97),vec3(1.),clamp(vP.x*1.05+n.y*.12,0.,1.));
  c=max(mix(vec3(lum(c)),c,1.13),0.);
  #endif
  #if defined(SPACE)&&!defined(BONES)
  ${WORLD}
  #endif
  c+=uRim*pow(1.-ndv,2.4)*.85;
  c=mix(c,vec3(1.),uFlash);
  gl_FragColor=vec4(c,1.);
  #include <fog_fragment>
}`;
export const SUN=new THREE.Vector3(-.5,.8,.42).normalize();
const mats=new Set();
export function clay(o={}){
  const defines={}; if(o.bones)defines.BONES=1; if(o.dither||o.bones)defines.DITHER=1; if(o.instTint)defines.INST_TINT=1; if(o.hq)defines.HQ=1; if(SPACE_ON)defines.SPACE=1;
  const m=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,defines,lights:true,fog:true,side:o.side??THREE.FrontSide,
    uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      uPaint:{value:new THREE.Vector3(1,1,1)},uPaint2:{value:new THREE.Vector3(1,1,1)},uLum:{value:new THREE.Vector4(1,1,0,0)},uPaintOn:{value:0},uPaintOn2:{value:0},
      uGlow:{value:new THREE.Vector3(1,1,1)},uGlowOn:{value:0},uGlowK:{value:1},uRim:{value:new THREE.Vector3()},uTint:{value:new THREE.Vector3(1,1,1)},uSun:{value:SUN},
      ...(SPACE_ON?CU:{}),uFlash:{value:0},uAlpha:{value:1},uSway:{value:o.sway||0},uBob:{value:o.bob||0},uTime:{value:0},uB:{value:o.bones?Array.from({length:7},()=>new THREE.Matrix4()):[]}}});
  mats.add(m); m.addEventListener('dispose',()=>mats.delete(m)); return m;
}
export const tickMaterials=t=>{CU.uCT.value=t;for(const m of mats)m.uniforms.uTime.value=t};
// shadow pass for boned meshes
export function boneDepth(mat){
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  d.onBeforeCompile=s=>{s.uniforms.uB=mat.uniforms.uB;
    s.vertexShader='uniform mat4 uB[7];attribute vec4 aext;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(uB[int(aext.w*255.+.5)]*vec4(position,1.)).xyz;')};
  d.customProgramCacheKey=()=>'boneDepth'; return d;
}
export const hex=h=>{const n=typeof h==='number'?h:parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
export const toHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('');
export const mixC=(a,b,t)=>{a=hex(a);b=hex(b);return toHex(a.map((v,i)=>v+(b[i]-v)*t))};
export const shade=(c,f)=>f>1?mixC(c,'#ffffff',f-1):toHex(hex(c).map(v=>v*f));
export const setV=(u,c)=>{const v=typeof c==='string'||typeof c==='number'?hex(c):c;u.value.set(v[0],v[1],v[2])};
const lum=c=>c[0]*.3+c[1]*.55+c[2]*.15;

/* ---------- baked model file ---------- */
export const models={};
// Rounds long curved edges. An edge is split only when both ends have a single normal, so hard creases stay sharp and no gaps open.
function smooth(g,L=.045){
  const p=g.attributes.position.array,na=g.attributes.normal,ca=g.attributes.acol.array,xa=g.attributes.aext.array,ix=g.index.array,n=p.length/3;
  const key=i=>Math.round(p[i*3]*4e3)+','+Math.round(p[i*3+1]*4e3)+','+Math.round(p[i*3+2]*4e3),K=[],at=new Map();
  for(let i=0;i<n;i++){const k=K[i]=key(i),o=at.get(k),v=[na.getX(i),na.getY(i),na.getZ(i)];if(!o)at.set(k,{n:v,ok:true});else if(o.n[0]*v[0]+o.n[1]*v[1]+o.n[2]*v[2]<.97)o.ok=false}
  const P=[...p],N=[],C=[...ca],X=[...xa],I=[],mid=new Map();for(let i=0;i<n;i++)N.push(na.getX(i),na.getY(i),na.getZ(i));
  const split=(a,b)=>{if(!at.get(K[a]).ok||!at.get(K[b]).ok)return -1;const d=[0,1,2].map(j=>p[b*3+j]-p[a*3+j]),l=Math.hypot(...d);if(l<L)return -1;
    const A=[0,1,2].map(j=>N[a*3+j]),B=[0,1,2].map(j=>N[b*3+j]);if(A[0]*B[0]+A[1]*B[1]+A[2]*B[2]>.9995||A[0]*B[0]+A[1]*B[1]+A[2]*B[2]<.2)return -1;
    const k=a<b?a+'_'+b:b+'_'+a;let m=mid.get(k);if(m!==undefined)return m;m=P.length/3;mid.set(k,m);
    const wa=d[0]*A[0]+d[1]*A[1]+d[2]*A[2],wb=-(d[0]*B[0]+d[1]*B[1]+d[2]*B[2]);const nn=A.map((v,j)=>v+B[j]),nl=Math.hypot(...nn)||1;
    for(let j=0;j<3;j++)P.push((p[a*3+j]+p[b*3+j])/2-(wa*A[j]+wb*B[j])*-.125*-1);for(let j=0;j<3;j++)N.push(nn[j]/nl);
    for(let j=0;j<4;j++){C.push(Math.round((ca[a*4+j]+ca[b*4+j])/2));X.push(j===3?xa[a*4+3]:Math.round((xa[a*4+j]+xa[b*4+j])/2))}return m};
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],u=split(a,b),v=split(b,c),w=split(c,a),q=(u>=0)+(v>=0)*2+(w>=0)*4;
    if(!q)I.push(a,b,c);else if(q===7)I.push(a,u,w,u,b,v,w,v,c,u,v,w);
    else if(q===1)I.push(a,u,c,u,b,c);else if(q===2)I.push(a,b,v,a,v,c);else if(q===4)I.push(a,b,w,b,c,w);
    else if(q===3)I.push(a,u,c,u,v,c,u,b,v);else if(q===6)I.push(a,b,v,a,v,w,w,v,c);else I.push(a,u,w,u,b,w,b,c,w)}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N.map(v=>Math.round(v*127))),3,true));
  g.setAttribute('acol',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('aext',new THREE.BufferAttribute(new Uint8Array(X),4,true));
  g.setIndex(new THREE.BufferAttribute(P.length/3>65535?new Uint32Array(I):new Uint16Array(I),1))
}
export async function loadModels(url,onProgress){
  const r=await fetch(url); if(!r.ok)throw Error('models '+r.status);
  const total=1768000,chunks=[];let got=0;const rd=r.body?.getReader();
  if(rd)for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;onProgress?.(Math.min(1,got/total))}
  const h=JSON.parse(rd?await new Blob(chunks).text():await r.text()),s=atob(h.data),u=new Uint8Array(s.length),o=0;for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const buf=u.buffer;
  for(const [k,m] of Object.entries(h.meshes)){
    const g=new THREE.BufferGeometry(),src=new Int16Array(buf,o+m.pos,m.n*4),p=new Float32Array(m.n*3);
    for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)p[i*3+j]=src[i*4+j]*m.q;
    g.setAttribute('position',new THREE.BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(buf,o+m.nor,m.n*4),4),3,0,true));
    g.setAttribute('acol',new THREE.BufferAttribute(new Uint8Array(buf,o+m.col,m.n*4),4,true));
    g.setAttribute('aext',new THREE.BufferAttribute(new Uint8Array(buf,o+m.ext,m.n*4),4,true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o+m.ix,m.tri*3),1));
    smooth(g); g.computeBoundingSphere(); g.computeBoundingBox();
    models[k]={geo:g,lum:m.paint?lum(m.paint):1,lum2:m.paint2?lum(m.paint2):1,paint:m.paint,paint2:m.paint2,lo:m.lo,hi:m.hi};
  }
  return models;
}

/* ---------- sculpting kit: merges coloured primitives into one geometry ---------- */
const _v=new THREE.Vector3(),_n=new THREE.Vector3(),_m3=new THREE.Matrix3();
export class Kit{
  constructor(){this.P=[];this.N=[];this.C=[];this.X=[];this.I=[];this.stack=[new THREE.Matrix4()];this.bone=0}
  get m(){return this.stack[this.stack.length-1]}
  // at(x,y,z, {ry,rx,rz,s}) runs fn inside a moved frame
  at(x,y,z,o,fn){if(typeof o==='function'){fn=o;o={}}const q=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),Array.isArray(o.s)?new THREE.Vector3(...o.s):new THREE.Vector3(o.s||1,o.s||1,o.s||1));
    this.stack.push(this.m.clone().multiply(q));fn(this);this.stack.pop();return this}
  // raw add; st: {c:colour, k:mask(0/.5/1), g:glow, gl:gloss, ao:fn|number}
  add(pos,nor,idx,st){const base=this.P.length/3,m=this.m;_m3.getNormalMatrix(m);const c=hex(st.c??0xffffff),flip=m.determinant()<0;
    for(let i=0;i<pos.length;i+=3){_v.set(pos[i],pos[i+1],pos[i+2]);const ao=typeof st.ao==='function'?st.ao(_v.x,_v.y,_v.z):st.ao??1;
      const cc=st.cf?hex(st.cf(_v.x,_v.y,_v.z)):c;_v.applyMatrix4(m);_n.set(nor[i],nor[i+1],nor[i+2]).applyMatrix3(_m3).normalize();
      this.P.push(_v.x,_v.y,_v.z);this.N.push(_n.x,_n.y,_n.z);this.C.push(cc[0]*255,cc[1]*255,cc[2]*255,(st.k||0)*255);this.X.push(Math.max(0,Math.min(1,ao))*255,(st.gl??.45)*255,(st.g||0)*255,this.bone)}
    for(let i=0;i<idx.length;i+=3)flip?this.I.push(base+idx[i],base+idx[i+2],base+idx[i+1]):this.I.push(base+idx[i],base+idx[i+1],base+idx[i+2]);return this}
  geo(g,st){const p=g.getAttribute('position').array,n=g.getAttribute('normal').array,ix=g.index?g.index.array:[...Array(p.length/3).keys()];this.add(p,n,ix,st);return this}
  // add a baked model (optionally only some bones)
  model(name,o={}){const g=models[name].geo,p=g.attributes.position.array,na=g.attributes.normal,c=g.attributes.acol.array,x=g.attributes.aext.array,ix=g.index.array,m=this.m;_m3.getNormalMatrix(m);
    const map=new Map(),fix=o.fix;for(let t=0;t<ix.length;t+=3){if(o.bones&&!o.bones.includes(x[ix[t]*4+3]))continue;for(let k=0;k<3;k++){const i=ix[t+k];let j=map.get(i);
      if(j===undefined){j=this.P.length/3;map.set(i,j);_v.set(p[i*3],p[i*3+1],p[i*3+2]).applyMatrix4(m);_n.set(na.getX(i),na.getY(i),na.getZ(i)).applyMatrix3(_m3).normalize();
        this.P.push(_v.x,_v.y,_v.z);this.N.push(_n.x,_n.y,_n.z);const mk=c[i*4+3];let r=c[i*4],gg=c[i*4+1],b=c[i*4+2],k2=mk;
        if(fix&&mk>200){const q=(r*.3+gg*.55+b*.15)/255/models[name].lum,f=hex(fix),a=Math.min(q,1),w=Math.max(0,Math.min(.8,(q-1)*.55));r=(f[0]*a*(1-w)+w)*255;gg=(f[1]*a*(1-w)+w)*255;b=(f[2]*a*(1-w)+w)*255;k2=0}
        if(o.mask!==undefined)k2=mk>200?o.mask*255:o.mask2!==undefined&&mk>60?o.mask2*255:0;
        this.C.push(r,gg,b,k2);this.X.push(x[i*4],x[i*4+1],o.noGlow?0:x[i*4+2],this.bone)}
      this.I.push(j)}}return this}
  box(w,h,d,r,st,seg=st?.seg??2){r=Math.min(r,w/2,h/2,d/2);const H=[w/2,h/2,d/2],ax=k=>{const a=[];for(let i=0;i<=seg;i++)a.push(-H[k]+r-r*Math.cos(i/seg*Math.PI/2)*1);for(let i=0;i<=seg;i++)a.push(H[k]-r+r*Math.sin(i/seg*Math.PI/2));return a};
    const P=[],N=[],I=[];if(r<=.0001){const g=new THREE.BoxGeometry(w,h,d);return this.geo(g,st)}
    for(const [u,v,q,s] of [[0,1,2,1],[1,0,2,-1],[1,2,0,1],[2,1,0,-1],[2,0,1,1],[0,2,1,-1]]){const U=ax(u),V=ax(v),n=U.length,b=P.length/3;
      for(const y of V)for(const x of U){const p=[0,0,0];p[u]=x;p[v]=y;p[q]=s*H[q];const c=p.map((t,k)=>Math.max(-H[k]+r,Math.min(H[k]-r,t)));let dx=p[0]-c[0],dy=p[1]-c[1],dz=p[2]-c[2];const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;P.push(c[0]+dx*r,c[1]+dy*r,c[2]+dz*r);N.push(dx,dy,dz)}
      for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=b+j*n+i;I.push(a,a+1,a+n+1,a,a+n+1,a+n)}}
    return this.add(P,N,I,st)}
  // profile revolve: pts [[r,y],...]; null breaks smoothing; seg sides; st.flat for facets; st.sx/sz to squash into ovals
  lathe(pts,seg,st){const chains=[[]];for(const p of pts)p?chains[chains.length-1].push(p):chains.push([chains[chains.length-1].at(-1)]);const sx=st.sx||1,sz=st.sz||1,off=st.flat?Math.PI/seg:0;
    for(const ch of chains){if(ch.length<2)continue;const P=[],N=[],I=[],nr=ch.map((p,i)=>{const a=ch[Math.max(0,i-1)],b=ch[Math.min(ch.length-1,i+1)],dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy)||1;return[dy/l,-dr/l]});
      for(let s=0;s<seg;s++){const a0=s/seg*Math.PI*2+off,a1=(s+1)/seg*Math.PI*2+off,am=(a0+a1)/2,b=P.length/3;for(let i=0;i<ch.length;i++)for(const a of[a0,a1]){const r=ch[i][0],t=st.flat?am:a;P.push(Math.sin(a)*r*sx,ch[i][1],Math.cos(a)*r*sz);N.push(Math.sin(t)*nr[i][0]/sx,nr[i][1],Math.cos(t)*nr[i][0]/sz)}
        for(let i=0;i<ch.length-1;i++){const q=b+i*2;I.push(q,q+1,q+3,q,q+3,q+2)}}
      this.add(P,N,I,st)}return this}
  cyl(r,h,seg,st,b=.06){return this.lathe([[0,0],[r-b,0],[r,b],null,[r,b],[r,h-b],null,[r,h-b],[r-b,h],[0,h]],seg,st)}
  ball(r,st,seg=14){const g=new THREE.SphereGeometry(r,seg,Math.max(6,seg*.7|0));return this.geo(g,st)}
  torus(R,r,st,seg=24,arc=Math.PI*2){const g=new THREE.TorusGeometry(R,r,8,seg,arc);return this.geo(g,st)}
  octa(r,h,st){const g=new THREE.OctahedronGeometry(r,0);g.scale(1,h,1);g.computeVertexNormals();return this.geo(g,st)}
  // extruded flat outline [[x,y]...] with a small bevel
  slab(pts,depth,st,bevel=.03){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,depth-bevel*2),bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:8});g.translate(0,0,bevel-depth/2);return this.geo(g,st)}
  tube(pts,r,st,seg=20,rs=8){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,rs);return this.geo(g,st)}
  // flat polygon (fan) with one normal; points are [x,y,z]
  poly(pts,st){const a=pts[0],b=pts[1],c=pts[2];let nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const l=Math.hypot(nx,ny,nz)||1,P=[],N=[],I=[];for(const p of pts){P.push(...p);N.push(nx/l,ny/l,nz/l)}for(let i=1;i<pts.length-1;i++)I.push(0,i,i+1);return this.add(P,N,I,st)}
  // flat shape lying on the ground: outline is [[x,z]...]
  mat(pts,y,st){let ar=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];ar+=a[0]*b[1]-b[0]*a[1]}const q=ar>0?[...pts].reverse():pts,s=new THREE.Shape(q.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(s),p=g.attributes.position.array,P=[],N=[];for(let i=0;i<p.length;i+=3){P.push(p[i],y,-p[i+1]);N.push(0,1,0)}const I=[...g.index.array],e1=(k)=>[P[I[k]*3],P[I[k]*3+2]];const A=e1(0),B=e1(1),C=e1(2);if((B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])>0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];return this.add(P,N,I,st)}
  build(){const g=new THREE.BufferGeometry(),nv=this.P.length/3;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(this.N.map(v=>Math.round(v*127))),3,true));
    const u8=a=>{const r=new Uint8Array(a.length);for(let i=0;i<a.length;i++)r[i]=Math.max(0,Math.min(255,Math.round(a[i])));return r};
    g.setAttribute('acol',new THREE.BufferAttribute(u8(this.C),4,true));g.setAttribute('aext',new THREE.BufferAttribute(u8(this.X),4,true));
    g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();g.computeBoundingBox();return g}
}
export const BOLT=[[.10,1],[-.55,-.10],[-.08,-.10],[-.22,-1],[.55,.18],[.06,.18],[.38,1]];
export const PAL={navy:'#17223c',joint:'#2f3a52',slate:'#4f5b72',steel:'#8f9bb0',pearl:'#cfd9e6',white:'#f4f4ec',cream:'#fff3d2',teal:'#00bcc4',lagoon:'#00778c',aqua:'#00c6e8',ice:'#66ffff',brass:'#ee9030',yellow:'#ffb41c',orange:'#ff6a14',rust:'#c83a10',red:'#ff4a52',royal:'#1f5cf0',indigo:'#26308a',violet:'#8a52f0',lilac:'#bc9efc',mint:'#52d9a0',pine:'#0f766f',lime:'#c0f45c',pink:'#ff92ee',rubber:'#1b2230'};
export const TEAM=[{name:'Gold',c:'#ffc53a',glow:'#ffd76a',dark:'#c98412'},{name:'Blue',c:'#2f7df6',glow:'#6fd0ff',dark:'#1c4fc4'},{name:'Red',c:'#f0434f',glow:'#ff8a86',dark:'#b51f38'}];
