// The throne of The Hush, and how he sits in it. Same units as his body (1 = 0.45 in the world).
import {THREE as T} from './engine.js';
import {Part,GOLD,DEEP,GLOW,VOID,LEATHER} from './trousers.js';
import {bodyShader} from './rig.js';
const {sin,cos,abs,max,min,PI,sign}=Math,TAU=PI*2,mix=(a,b,t)=>a+(b-a)*t,rnd=i=>{const n=sin(i*91.7+17.3)*24634.63;return n-Math.floor(n)};
const STONE=[.1,.088,.17,4],EDGE=[.2,.17,.33,4],NIGHT=[.05,.04,.1,4],CRYSTAL=[.24,.26,.42,2],VELVET=[.15,.035,.1,4],EMBER=[1,.42,.16,1];
const TWIST=1.4;
export const DAIS=.93,SEAT=2.72,ARM=4.42;

// push a flat outline through space with a bevelled lip. f(x,y,z) places it.
function slab(q,pts,d,f,face=STONE,lip=EDGE,b=.86){q.plate(pts,d,f,face,lip,b);q.plate(pts,d,(x,y,z)=>f(x,y,-z),face,lip,b)}
// a four-sided blade from a to b
function blade(q,a,b,w,t,mat,edge){
 const d=b.map((z,i)=>z-a[i]),l=Math.hypot(...d),Y=d.map(z=>z/l),X=[Y[1],-Y[0],0],k=Math.hypot(...X)||1,x=X.map(z=>z/k),at=(u,s,z)=>a.map((v,i)=>v+d[i]*u+x[i]*s+(i===2?z:0));
 for(const s of [-1,1])for(const z of [-1,1])for(const [u0,u1,uu] of [[0,.3,1],[1,.3,1]]){
  const A=at(u0,0,0),B=at(u1,s*w,0),C=at(u1,0,z*t),m=B.map((v,i)=>v-A[i]),n=C.map((v,i)=>v-A[i]),N=[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]],h=Math.hypot(...N)||1,c=q.p.length/3;
  if(N[2]*z<0)N.forEach((v,i)=>N[i]=-v);
  for(const P of [A,B,C]){q.p.push(...P);q.n.push(...N.map(v=>v/h));q.c.push(...mat)}q.i.push(c,c+1,c+2)
 }
 if(edge)for(const s of [-1,1])q.tube([at(0,0,.0),at(.3,s*w,0),at(1,0,0)],e=>.028*(1-.5*e),edge,4)
}
const curveOf=(P,n)=>{const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)));return Array.from({length:n+1},(_,i)=>c.getPoint(i/n).toArray())};
const eclipse=(q,x,y,z,r,rays=12)=>{
 const at=(X,Y,Z)=>[x+X*r,y+Y*r,z+Z*r];
 for(let i=0;i<rays;i++){const a=i/rays*TAU,l=i%3?1.45:2.1,w=i%3?.13:.19;q.plate([[l*sin(a),l*cos(a)],[.95*sin(a)+w*cos(a),.95*cos(a)-w*sin(a)],[.95*sin(a)-w*cos(a),.95*cos(a)+w*sin(a)]],.14,at,GOLD,DEEP,.7)}
 for(const [R,t,c] of [[1,.12,GOLD],[.8,.05,GLOW],[1.22,.035,GOLD]])q.surf((u,v)=>at((R+t*cos(v*TAU))*sin(u*TAU),(R+t*cos(v*TAU))*cos(u*TAU),t*sin(v*TAU)+.08),48,8,c);
 q.surf((u,v)=>at(.74*sin(v*PI/2)*sin(u*TAU),.74*sin(v*PI/2)*cos(u*TAU),.42*cos(v*PI/2)),30,10,VOID)
};

function dais(){
 const q=new Part(),N=8,o=(r,a)=>[r*sin(a),r*cos(a)];
 [[4.9,0,.33],[4.1,.33,.64],[3.3,.64,DAIS]].forEach(([R,y0,y1],k)=>{
  for(let i=0;i<N;i++){
   const a=(i-.5)/N*TAU,b=(i+.5)/N*TAU,m=i/N*TAU,ap=R*cos(PI/N),hw=R*sin(PI/N);
   // riser with a recessed panel, then the tread
   const wall=(x,y,z)=>[(ap+z)*sin(m)+x*cos(m),y,(ap+z)*cos(m)-x*sin(m)],H=y1-y0;
   q.plate([[-hw,y0],[hw,y0],[hw,y1],[-hw,y1]],.012,wall,STONE,EDGE,.97);
   q.plate([[-hw*.8,y0+H*.24],[hw*.8,y0+H*.24],[hw*.8,y1-H*.24],[-hw*.8,y1-H*.24]],.03,wall,NIGHT,DEEP,.94);
   for(let j=-2;j<=2;j++)q.plate([[j*hw*.3,y0+H*.36],[j*hw*.3+.05,y0+H*.5],[j*hw*.3,y0+H*.64],[j*hw*.3-.05,y0+H*.5]],.05,wall,k===1?EMBER:GLOW,GOLD,.5);
   const c=q.p.length/3;for(const P of [[0,0],o(R,a),o(R,b)]){q.p.push(P[0],y1,P[1]);q.n.push(0,1,0);q.c.push(...(i%2?NIGHT:[.065,.055,.12,4]))}q.i.push(c,c+1,c+2);
   const A=o(R,a),B=o(R,b);q.tube([[A[0],y1,A[1]],[B[0],y1,B[1]]],.045,GOLD,6);q.tube([[A[0],y0,A[1]],[A[0],y1,A[1]]],.05,GOLD,6)
  }
 });
 // molten cracks running out from under the seat
 for(let i=0;i<13;i++){const a=(i+.35)/13*TAU,P=[];let b=a;for(let j=0;j<9;j++){const r=1.3+j*.235;b+=(rnd(i*13+j)-.5)*.26;P.push([r*sin(b),DAIS+.012,r*cos(b)])}q.tube(P,u=>.04*(1-u*.75),EMBER,4);
  if(i%2){const s=P[4],e=P[5];q.tube([s,[mix(s[0],e[0],.5)+.2*cos(b),s[1],mix(s[2],e[2],.5)-.2*sin(b)],[e[0]+.42*cos(b),e[1],e[2]-.42*sin(b)]],u=>.024*(1-u*.7),EMBER,4)}}
 return q.geo()
}
function chair(){
 const q=new Part();
 // plinth: carved block that narrows toward the floor
 const front=(x,y,z)=>[x,y,1.12+z+.18*(y-DAIS)/2],W=1.42;
 q.plate([[-1.12,DAIS],[1.12,DAIS],[W,SEAT-.1],[-W,SEAT-.1]],.05,front,STONE,GOLD,.94);
 q.plate([[-.92,DAIS+.18],[.92,DAIS+.18],[1.16,SEAT-.3],[-1.16,SEAT-.3]],.1,front,NIGHT,DEEP,.95);
 eclipse(q,0,1.78,1.36,.36,12);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)blade(q,[s*(.62+.2*i),DAIS+.24,1.36],[s*(.68+.24*i),SEAT-.42-.14*i,1.45],.075,.05,EDGE,EMBER);
  const side=(x,y,z)=>[s*(1.2+.28*(y-DAIS)/1.8+z),y,x];q.plate([[-1.6,DAIS],[1.15,DAIS],[1.3,SEAT-.1],[-1.6,SEAT-.1]],.05,side,STONE,EDGE,.95);
  // ribs that sweep from the floor up into the arm
  for(let i=0;i<6;i++){const z=1.02-.46*i,P=curveOf([[s*1.45,DAIS+.02,z+.12],[s*2.05,DAIS+.95,z+.16],[s*2.08,ARM-1.05,z+.05],[s*1.72,ARM-.22,z]],16);q.tube(P,u=>.115*(.55+.6*sin(PI*u)),i%2?STONE:EDGE,8);q.tube(P.map(p=>[p[0]+s*.095,p[1],p[2]+.05]),u=>.022*sin(PI*min(1,u+.05)),GLOW,4);
   for(const u of [4,12])q.surf((a,v)=>{const c=P[u],r=.15;return[c[0]+r*sin(a*TAU),c[1]+(v-.5)*.1,c[2]+r*cos(a*TAU)]},14,1,GOLD)}
 }
 // seat and cushion
 q.surf((u,v)=>[mix(-1.42,1.42,u),SEAT-.08,mix(-1.5,1.42,v)],1,1,STONE);
 q.skin((u,v)=>{const x=2*u-1,z=2*v-1,p=(1-x**6)*(1-z**6);return[1.2*x,SEAT-.1+.2*max(0,p)**.4-.025*abs(sin(x*7))*p,.02+1.28*z]},40,30,(u,v)=>{const k=.7+.3*abs(sin((2*u-1)*7));return[VELVET[0]*k,VELVET[1]*k,VELVET[2]*k,4]});
 q.tube([[-1.24,SEAT-.02,-1.2],[-1.24,SEAT-.02,1.32],[1.24,SEAT-.02,1.32],[1.24,SEAT-.02,-1.2]],.04,GOLD,6);
 return q.geo()
}
function arms(){
 const q=new Part();
 for(const s of [-1,1]){
  const X=1.62,sec=(u,v)=>{const a=u*TAU,z=mix(-1.55,1.35,v),k=1+.1*sin(v*PI),e=.6;return[s*X+.31*k*sign(sin(a))*abs(sin(a))**e,ARM-.17+.17*k*sign(cos(a))*abs(cos(a))**e,z]};
  q.surf(sec,28,14,(u,v)=>v>.9||v<.05?GOLD:abs(((v*14)%1)-.5)<.5&&(v*14|0)%4===3?DEEP:STONE);
  for(const o of [-1,1])q.tube(curveOf([[s*X+o*.3,ARM-.05,-1.5],[s*X+o*.335,ARM-.03,0],[s*X+o*.3,ARM-.05,1.3]],14),.03,GOLD,6);
  // the end of each arm is a taloned fist closed on an ember
  const E=[s*X,ARM-.22,1.52];
  q.surf((u,v)=>{const a=u*TAU,b=v*PI,r=.29;return[E[0]+r*sin(b)*sin(a),E[1]+r*cos(b),E[2]+r*sin(b)*cos(a)]},20,14,(u,v)=>abs(v-.5)<.09?EMBER:VOID);
  for(let i=0;i<5;i++){const a=(i-2)*.52,x=sin(a);q.tube(curveOf([[E[0]+.2*x,ARM-.02,1.2],[E[0]+.34*x,ARM+.13,1.5],[E[0]+.38*x,ARM-.06,1.84],[E[0]+.28*x,ARM-.42,1.86],[E[0]+.13*x,ARM-.58,1.68]],16),u=>.088*(1-u)**.65+.004,GOLD,8);
   q.surf((c,v)=>{const p=[E[0]+.34*x,ARM+.13,1.5],r=.115;return[p[0]+r*sin(c*TAU),p[1]+r*cos(c*TAU),p[2]+(v-.5)*.09]},12,1,DEEP)}
  // side blades and a chain that has long since snapped
  for(let i=0;i<4;i++)blade(q,[s*(X+.25),ARM-.2,-.95+.5*i],[s*(X+.82-.07*i),ARM+.62-.12*i,-1.15+.5*i],.1,.07,EDGE,EMBER);
  const C=curveOf([[s*1.95,ARM-.3,1.15],[s*2.35,ARM-1.6,1.5],[s*2.75,ARM-2.35,1.45],[s*3.15,ARM-3.2,1.25]],22);
  C.forEach((c,i)=>{if(i>19)return;const n=C[min(22,i+1)],d=n.map((v,k)=>v-c[k]),l=Math.hypot(...d),Y=d.map(v=>v/l),Z=[0,0,1],A=i%2?[Y[1],-Y[0],0]:Z;q.surf((u,v)=>{const a=u*TAU,r=.028;return c.map((p,k)=>p+Y[k]*.115*cos(a)+A[k]*.07*sin(a)+(k===2?1:0)*r*sin(v*TAU)*(i%2)+(k===0?1:0)*r*sin(v*TAU)*(1-i%2)+r*cos(v*TAU)*(Y[k]*cos(a)+A[k]*sin(a)))},12,5,DEEP)})
 }
 return q.geo()
}
function back(){
 const q=new Part(),lean=y=>-1.32-.13*(y-SEAT),at=(x,y,z)=>[x,y,lean(y)+z];
 // three stacked slabs, each one inside the last
 q.plate([[-1.5,2.1],[1.5,2.1],[1.72,5.2],[1.32,8.3],[.62,9.9],[0,10.7],[-.62,9.9],[-1.32,8.3],[-1.72,5.2]],.16,at,STONE,GOLD,.95);
 q.plate([[-1.22,2.6],[1.22,2.6],[1.4,5.2],[1.05,8.1],[.46,9.35],[0,9.95],[-.46,9.35],[-1.05,8.1],[-1.4,5.2]],.26,at,NIGHT,DEEP,.95);
 q.plate([[-1.5,2.1],[1.5,2.1],[1.72,5.2],[1.32,8.3],[.62,9.9],[0,10.7],[-.62,9.9],[-1.32,8.3],[-1.72,5.2]],.2,(x,y,z)=>at(x,y,-.05-z),STONE,EDGE,.9);
 for(const s of [-1,1]){
  // carved spines climbing the back
  for(let i=0;i<4;i++)q.tube(curveOf([[s*(.25+.27*i),2.9,0],[s*(.32+.29*i),5.2,0],[s*(.2+.24*i),7.7-.35*i,0],[s*.05,9.2-.5*i,0]].map(p=>at(p[0],p[1],.34)),24),u=>.05*(1-.6*u),i%2?EDGE:GOLD,6);
  for(let i=0;i<9;i++){const y=3.4+.62*i,w=1.55-(y>5.2?(y-5.2)*.13:-(y-5.2)*.02);q.plate([[s*w,y+.12],[s*w+.08,y],[s*w,y-.12],[s*w-.08,y]],.09,(x,Y,z)=>at(x,Y,.14+z),i%2?GLOW:EMBER,GOLD,.5)}
  // horns, in the shape of his own crown
  for(const [x,y,o,h,w] of [[1.3,8.2,1.35,2.6,.15],[1.62,6.6,1.7,2.1,.15],[.72,9.7,.62,2.5,.13],[1.7,5.2,1.75,1.4,.13]]){const P=curveOf([[s*x,y,0],[s*(x+o*.75),y+h*.12,.1],[s*(x+o),y+h*.55,.15],[s*(x+o*.55),y+h,.22]].map(p=>at(...p)),22);q.tube(P,u=>w*(1-u)**.7+.006,STONE,9);q.tube(P.map(p=>[p[0]+s*.03,p[1],p[2]+w*.8]),u=>.02*(1-u),EMBER,4);
   for(const i of [3,7])q.surf((a,v)=>{const c=P[i],r=w*1.05;return[c[0]+(v-.5)*.1*s,c[1]+r*cos(a*TAU),c[2]+r*sin(a*TAU)]},12,1,GOLD)}
 }
 eclipse(q,0,9.25,lean(9.25)+.42,.52,12);
 return q.geo()
}
function crown(){ // a black sun of blades behind everything
 const q=new Part(),C=[0,6.3,-2.5];
 for(let i=0;i<19;i++){const t=(i-9)/9,a=t*2.02,l=(i%2?3.9:5.7)*(1-.22*abs(t))+(i===9?1.1:0),r=1.5,z=C[2]-.25*(i%2);
  blade(q,[C[0]+r*sin(a),C[1]+r*cos(a),z],[C[0]+(r+l)*sin(a),C[1]+(r+l)*cos(a),z-.5],i%2?.2:.3,.14,i%2?CRYSTAL:NIGHT,i%2?null:EMBER)}
 return q.geo()
}

const FLAME=`
 float hash(vec2 a){vec3 q=fract(a.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 x){vec2 a=floor(x),b=fract(x);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
export class Throne{
 constructor(){
  this.g=new T.Group();this.k=new T.Group();this.k.scale.setScalar(.45);this.g.add(this.k);this.mat=bodyShader();this.mat.uniforms.lux.value=1;this.u={t:{value:0},k:{value:1}};this.bits=[];
  for(const b of [crown,dais,back,chair,arms]){const m=new T.Mesh(b(),this.mat);m.renderOrder=.8;this.k.add(m);this.bits.push(m)}
  const glow=(geo,vertexShader,fragmentShader,order,mode)=>{const m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:this.u,vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}));m.userData.gl=true;m.frustumCulled=false;m.renderOrder=order;this.g.add(m);this.bits.push(m);return m};
  // dark fire climbing behind the throne, always facing the viewer
  glow(new T.PlaneGeometry(8.6,6.6),`varying vec2 q;void main(){q=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,2.9,0.,1.);m.xy+=position.xy;m.z-=1.55;gl_Position=projectionMatrix*m;}`,
  `uniform float t,k;varying vec2 q;${FLAME}
  void main(){vec2 p=q*vec2(1.3,1.);float y=(q.y+1.)*.5;float warp=fbm(p*vec2(1.6,1.1)+vec2(0.,-t*.32));
   float f=fbm(vec2(p.x*2.6+warp*1.5,p.y*1.5-t*.62)),tongue=fbm(vec2(p.x*5.2-warp,p.y*2.6-t*1.15));
   float edge=1.-abs(q.x)*(1.02+.35*y),body=smoothstep(.08,.62,f*.8+tongue*.45+edge*.62-y*.86-.12)*smoothstep(0.,.35,edge)*smoothstep(1.,.75,abs(q.y));
   float hot=smoothstep(.35,.95,body)*smoothstep(.42,.75,tongue);
   vec3 c=vec3(.03,.016,.1)*body*1.5+vec3(.05,.03,.2)*pow(body,2.)*tongue*(1.-hot)+vec3(.8,.24,.04)*hot*pow(1.-y,2.)*.8;
   gl_FragColor=vec4(c,body*.62)*k;}`,.5);
  // mist rolling off the steps
  glow(new T.CircleGeometry(4.6,64).rotateX(-PI/2),`varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,.05,position.z,1.);}`,
  `uniform float t,k;varying vec2 q;${FLAME}
  void main(){float r=length(q),a=atan(q.y,q.x);vec2 d=vec2(cos(a+r*.35-t*.07),sin(a+r*.35-t*.07));float m=fbm(d*r*1.3+vec2(t*.05,0.))*fbm(d*r*2.7-t*.08)*2.6;
   float A=smoothstep(1.4,2.3,r)*smoothstep(4.5,2.5,r)*m;gl_FragColor=vec4(vec3(.17,.09,.36)*A+vec3(.7,.2,.08)*A*exp(-abs(r-2.2)*3.),A*.35)*k;}`,2)
 }
 set(t,k=1){this.u.t.value=t;this.u.k.value=k;this.mat.uniforms.t.value=t;this.g.visible=k>.01;this.g.position.y=-3.2*(1-k)**2}
 dispose(){this.g.removeFromParent();for(const m of this.bits){m.geometry.dispose();m.material.dispose()}}
}

// ---- the slouch ----
const V=(x,y,z)=>new T.Vector3(x,y,z).normalize(),M=new T.Matrix4(),Q=()=>new T.Quaternion(),I=Q();
const limb=(down,front)=>{const Y=down.clone().negate(),X=new T.Vector3().crossVectors(Y,front).normalize(),Z=new T.Vector3().crossVectors(X,Y);return Q().setFromRotationMatrix(M.makeBasis(X,Y,Z))};
const from=(a,b)=>Q().setFromUnitVectors(a,b);
const rest={UL:V(.43,-.69,.11),FL:V(.18,-.72,.39),HL:V(-.2,-1.2,.55),UR:V(-.65,-.47,.17),FR:V(-.72,.14,.41)};
export function sit(r,t){
 const b=r.b,s=(f,o=0)=>sin(t*f+o),breath=s(1.15),bored=.5+.5*s(.31),nod=Math.max(0,s(.31,1.2))**3;
 for(const k in b){b[k].position.copy(b[k].origin);b[k].rotation.set(0,0,0);b[k].scale.setScalar(1)}
 r.root.rotation.set(0,0,0);r.root.position.set(.02,1.7,-.2);
 // sunk back and tipped onto one elbow
 b.body.rotation.set(-.2+.012*breath,.1,-.1);b.body.scale.setScalar(1+.012*breath);
 b.hips.quaternion.copy(b.body.quaternion).invert();
 // left foot planted, right ankle thrown over the knee, toes keeping lazy time
 const A=limb(V(.32,-.03,1),V(0,1,.1)),a=limb(V(.1,-1,.16),V(.25,.1,1));
 b['thigh.L'].quaternion.copy(A);b['shin.L'].quaternion.copy(A.clone().invert().multiply(a));
 const tap=.045*s(2.6)*(.4+.6*bored),D=V(-.62,.24+tap*.2,.8),C=limb(D,V(-.1,1,-.2)),c=limb(V(1,-.03+tap,.2),V(-.1,.92+tap,.42));
 b['thigh.R'].quaternion.copy(C);b['shin.R'].quaternion.copy(C.clone().invert().multiply(c));
 // left elbow on the arm of the throne, cheek against his knuckles
 for(const [k,o] of [['L',1],['R',-1]]){const u=b['upper_arm.'+k];u.position.x+=o*.12;u.position.y+=.03;u.scale.setScalar(1.17)}
 const u1=from(rest.UL,V(.66,-.66,.3)),f1=from(rest.FL,V(-.22,.95,.16)),hd=V(-.58,.8,.05),h1=Q().setFromAxisAngle(hd,TWIST).multiply(from(rest.HL,hd));
 b['upper_arm.L'].quaternion.copy(u1);b['forearm.L'].quaternion.copy(u1.clone().invert().multiply(f1));b['hand.L'].quaternion.copy(f1.clone().invert().multiply(h1));
 // right forearm along the other arm, scythe held as an afterthought
 const u2=from(rest.UR,V(-.6,-.74,.3)),f2=from(rest.FR,V(-.55,.04,.8)),h2=Q().setFromEuler(new T.Euler(.2,.42,.1+.02*s(.7)));
 b['upper_arm.R'].quaternion.copy(u2);b['forearm.R'].quaternion.copy(u2.clone().invert().multiply(f2));b['hand.R'].quaternion.copy(f2.clone().invert().multiply(h2));
 b.head.rotation.set(.16+.05*nod,-.06+.1*s(.23),-.36-.03*s(.5));b.head.position.x+=.06;
 for(const [o,k] of [[1,'L'],[-1,'R']]){b['wing.'+k].rotation.set(0,-o*.1,-o*(.3+.035*s(.8,o)))}
 r.eye(.62-.14*bored,1.25+.1*s(2));r.heart.scale.setScalar(.86+.04*s(1.6));r.heart.rotation.z=.06*s(.9)
}
