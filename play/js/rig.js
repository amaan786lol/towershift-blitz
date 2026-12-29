// Geometry is sampled from the posed Blender meshes. Each chunk has one local pivot.
import {THREE as T} from './engine.js';
import {unpack} from './meshdata.js';
import {LIFT,brace,tailor,stride,legParents} from './trousers.js';
export const pi=Math.PI, tau=2*pi, clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)), windowed=(t,a,b,f=.14)=>ease((t-a)/f)*ease((b-t)/f);
const V=T.Vector3, geometries={};
function load(id){
 if(geometries[id])return geometries[id];
 const bytes=unpack(id),n=bytes.indexOf(10),d=new DataView(bytes.buffer),raw=JSON.parse(new TextDecoder().decode(bytes.subarray(0,n)));let i=n+1;
 let parts={};
 for(const [part,N,K] of raw.parts){
  const pos=new Float32Array(N*3),nm=new Float32Array(N*3),rgb=new Float32Array(N*4),idx=new Uint16Array(K);
  for(let j=0;j<N;j++,i+=13){
   for(let k=0;k<3;k++){pos[3*j+k]=d.getInt16(i+2*k,true)/3400;nm[3*j+k]=d.getInt8(i+6+k)/127;rgb[4*j+k]=bytes[i+9+k]/255}
   rgb[4*j+3]=bytes[i+12]
  }
  for(let j=0;j<K;j++,i+=2)idx[j]=d.getUint16(i,true);
  let g=parts[part]=new T.BufferGeometry();
  for(let [a,v,k] of [['position',pos,3],['normal',nm,3],['pigment',rgb,4]])g.setAttribute(a,new T.BufferAttribute(v,k));
  g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
 }
 if(id==='hush')tailor(parts,raw.pivot);
 return geometries[id]={parts,piv:raw.pivot};
}
export const bodyShader=()=>shader();
function shader(){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,forceSinglePass:true,uniforms:{t:{value:0},flash:{value:0},alpha:{value:1},charge:{value:0},tint:{value:new T.Color(0x99bbff)},ghost:{value:0},erase:{value:0},lux:{value:0}},vertexShader:`
 attribute vec4 pigment; varying vec4 v;varying vec3 n,p,viewDir;
 void main(){v=pigment;p=position;n=normalMatrix*normal;vec4 a=modelViewMatrix*vec4(position,1.);viewDir=-a.xyz;gl_Position=projectionMatrix*a;}`,
 fragmentShader:`
 varying vec4 v; varying vec3 n,p,viewDir; uniform float t,flash,alpha,charge,ghost,erase,lux;uniform vec3 tint;
 float hash(vec2 a){vec3 q=fract(a.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 x){vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 // studio light for The Hush: cool softbox in front, burning eclipse behind
 vec3 box(vec3 R){
 vec3 c=mix(vec3(.015,.012,.05),vec3(.17,.2,.5),smoothstep(-.35,.95,R.y));
 c+=vec3(.95,1.,1.25)*smoothstep(.8,.96,dot(R,normalize(vec3(-.5,.62,.6))));
 c+=vec3(.42,.5,.95)*smoothstep(.86,.97,dot(R,normalize(vec3(.75,.25,.6))))*.7;
 c+=vec3(1.5,.55,.2)*smoothstep(.55,1.,-R.z)*(.55+.45*abs(R.x));
 return c;}
 vec3 studio(vec3 N,vec3 V,float rim){
 vec3 R=reflect(-V,N),E=box(R/max(length(R),1e-4));float key=max(0.,dot(N,normalize(vec3(-.45,.7,.55)))),fill=.5+.5*N.y,fr=pow(1.-clamp(dot(N,V),0.,1.),4.);
 vec3 warm=(lux>1.5?.3:1.)*vec3(1.7,.62,.22)*pow(1.-clamp(dot(N,V),0.,1.),3.2)*.72*(.35+.65*abs(N.x)),c;
 if(v.w>3.5){ // oiled obsidian
  float s=pow(max(0.,dot(N,normalize(vec3(-.3,.52,.8)))),14.);
  c=v.rgb*vec3(.86,.84,.92)*(.12+1.5*key*key+.25*fill)+vec3(.42,.45,.7)*s*.72*(.45+2.2*v.b)+E*(.1+.5*fr)*(.25+3.*v.b);
  return c+warm*.62;}
 if(v.w>2.5){ // hammered gold
  float g=noise(p.xy*26.+p.z*19.)*.16+.9;
  c=v.rgb*vec3(1.,.84,.66)*(.06+.6*key*key+.13*fill)*g+E*v.rgb*vec3(2.4,1.85,1.35)*g;
  return c+warm*.5;}
 if(v.w>1.5){ // crystal: clean facets, a slow drift of colour, a few stars
  float w=smoothstep(.31,.39,v.b),d=noise(p.xy*.85+p.z*.5+vec2(t*.05,0.));
  vec3 base=v.rgb*mix(vec3(.75,.75,1.),vec3(1.15,1.3,1.9),w);
  base+=mix(vec3(.13,.03,.24),vec3(.02,.12,.3),d)*mix(.55,.8,w)*smoothstep(.25,.8,noise(p.xy*2.1-t*.04));
  c=base*(.2+.95*key+.35*fill)+E*mix(.3,.5,w)*(.55+.8*fr);
  vec2 q=p.xy*9.;float st=step(.975,hash(floor(q)))*(1.-smoothstep(.02,.13,length(fract(q)-.5)))*(1.-smoothstep(.2,.7,fwidth(q.x)+fwidth(q.y)));
  return mix(vec3(dot(c,vec3(.3,.5,.2))),c,.84)+st*.8+warm*.55;}
 if(v.w>.5)return v.rgb*1.55+.04;
 return v.rgb*(.35+1.1*key+.3*fill)+E*.22+warm*.5;}
 void main(){
 vec3 N=n/max(length(n),1e-4),V=normalize(viewDir); if(dot(N,V)<0.)N=-N;
 float rim=pow(max(0.,1.-abs(dot(N,V))),2.6),h=dot(N,normalize(vec3(-.45,.81,.47))),spec=pow(max(0.,dot(N,normalize(vec3(-.25,.45,.83)))),21.);
 vec3 c=v.rgb*(.64+.41*max(0.,h)+.06*N.y)+.13*spec;
 if(v.w>2.5)c=v.rgb*(.74+.34*h)+vec3(.65,.53,.17)*spec;
 else if(v.w>1.5){
 vec2 q=p.xy*1.8+p.z*vec2(.5,.8)+vec2(t*.036,0);
 float a=noise(q)*.5+noise(q*3.)*.24+noise(q*9.)*.16+noise(q*23.)*.1;
 float star=step(.966,hash(floor(q*12.)))*(1.-smoothstep(.03,.16,length(fract(q*12.)-.5)));
 star*=1.-smoothstep(.25,.8,fwidth(p.x*12.)+fwidth(p.y*12.)); // stars fade out before they turn to speckle
 c+=mix(vec3(.36,.04,.54),vec3(.03,.48,.91),noise(q*2.+3.))*smoothstep(.38,.82,a)+star*.92;
 }else if(v.w>.5)c=v.rgb*1.32+vec3(.045);
 if(lux>.5){c=studio(N,V,rim);if(lux>1.5&&(v.w<.5||v.w>1.5))c=c*1.3+v.rgb*(v.w>2.5&&v.w<3.5?vec3(.42,.36,.3):vec3(.5,.6,1.05));}
 else c+=rim*(vec3(.27,.26,.47)+tint*charge);
 if(lux>.5)c+=rim*tint*charge;
 c+=charge*.085*tint+flash*.54;
 if(erase>0. && noise(p.xy*8.)*.24+.76*fract(p.y*.25+.1)<erase)discard;
 gl_FragColor=vec4(mix(c,tint*(.65+rim),ghost),alpha);
 }`});
}
const imgs={};
function sigil(id,x,y,z,w,h){
 let tex=imgs[id];
 if(!tex){tex=imgs[id]=new T.TextureLoader().load('data:image/webp;base64,'+unpack(id,true))}
 const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,alphaTest:.035});
 const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.renderOrder=4;return q
}
import {live} from './dynamics.js';
export class Rig{
 constructor(id,ghost=0){
  this.id=id;this.hush=id==='hush';this.g=new T.Group();this.root=new T.Group();this.g.add(this.root);this.mat=shader();this.u=this.mat.uniforms;this.u.ghost.value=ghost;this.u.lux.value=this.hush?1:0;
  const {parts,piv}=load(id);this.b={};this.meshes=[];
  const h=this.hush,main=h?'body':'Body',parents=h?{...legParents,vesper:'hand.R','forearm.R':'upper_arm.R','hand.R':'forearm.R','forearm.L':'upper_arm.L','hand.L':'forearm.L'}:{crown:'Head'};
  const bone=k=>{
   if(this.b[k])return this.b[k];
   const q=this.b[k]=new T.Group(),base=new V(...(piv[k]||[0,0,0])),up=k===main?null:parents[k]||main;
   q.name=k;q.position.copy(base);if(up){bone(up).add(q);q.position.sub(new V(...piv[up]))}else this.root.add(q);
   q.origin=q.position.clone();
   if(parts[k]){let m=new T.Mesh(parts[k],this.mat);q.add(m);m.position.copy(base).negate();m.renderOrder=1;this.meshes.push(m)}
   return q
  };
  Object.keys(parts).forEach(bone);
  if(h){
   this.eyes=sigil('eyes',0,.44,.414,1.04,1.32);this.heart=sigil('blackhole',0,.72,1.024,1.856,1.856);
   this.b.head.add(this.eyes);this.b.body.add(this.heart)
  }
  this.reset();
 }
 reset(t=0,run=0){
  for(const q of Object.values(this.b)){q.position.copy(q.origin);q.rotation.set(0,0,0);q.scale.setScalar(1);q.visible=true}
  const h=this.hush,b=this.b,u=this.u;this.root.scale.setScalar(h?.45:1);this.root.position.set(0,h?1.1+LIFT:0,0);this.root.rotation.set(0,0,0);
  u.t.value=t;u.charge.value=0;u.flash.value=0;u.erase.value=0;u.alpha.value=1;
  if(h){
   b.body.position.y+=Math.sin(t*1.8)*.13;b.head.rotation.y=Math.sin(t*1.1)*.082;
   for(const i of ['L','R']){const s=i==='L'?1:-1;b['wing.'+i].rotation.y=s*(.08+.11*Math.cos(t*2.1));b['wing.'+i].rotation.z=.048*s*Math.sin(t*2.1);b['forearm.'+i].rotation.z=s*.057*Math.sin(t*1.9)}
   brace(b);live(this,t,run,this.turn||0,this.surge||0);stride(b,this.gait??t*9,run,Math.sin(t*1.8)*.13);
   b.vesper.rotation.z=.033*Math.sin(t*2.3);this.eye(1-.72*windowed(t%4.2,2.55,2.76,.1),1+.13*Math.sin(t*3));this.heart.scale.setScalar(.84+.035*Math.sin(4*t));this.heart.rotation.z=.07*Math.sin(2*t);this.heart.material.opacity=1
  }else{
   b.Body.position.y+=.052*Math.sin(t*2.45);b.Body.rotation.x=run*.21;
   b.Head.rotation.y=Math.sin(t*1.23)*.08;b.Head.rotation.x=Math.sin(t*1.8)*.05;
   if(b.crown)b.crown.position.y+=.024*Math.cos(t*2.45);
   for(let k of ['L','R']){const s=k==='L'?1:-1;b['Arm.'+k].rotation.z=-s*(.046+.055*Math.sin(t*2.45));b['Arm.'+k].rotation.x=run*.34;b['Leg.'+k].rotation.x=-run*(.36+s*.13*Math.cos(4*t))}
   if(b.cape)b.cape.rotation.x=.085*Math.sin(t*3.3);if(b.sky)b.sky.rotation.y=.1*Math.sin(1.55*t)
  }
 }
 eye(s=1,pow=1,c=0){
  const a=this.eyes;if(!a)return;
  a.scale.set(1,s,1);a.position.y=.44-.08*(1-s);a.material.color.setRGB(pow,pow+c,pow+c*2.4);a.material.opacity=Math.min(1,pow);
 }
 dispose(){this.g.removeFromParent();this.mat.dispose();for(let o of [this.eyes,this.heart])if(o){o.material.dispose();o.geometry.dispose()}}
}
