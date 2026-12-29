// The Hush's body: sculpted muscle, trousers, belt and boots. Same units and materials as his Blender parts:
// material 0 = matte, 1 = glowing, 2 = galaxy cloth, 3 = gold, 4 = muscle.
import {THREE as T} from './engine.js';
const {sin,cos,abs,max,min,PI,sign}=Math,TAU=2*PI,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const CLOTH=[.115,.1,.205,0],FOLD=[.065,.055,.13,0],GALAXY=[.18,.17,.32,2],LEATHER=[.13,.085,.12,0],GOLD=[.74,.52,.26,3],DEEP=[.5,.34,.17,3],GLOW=[1,.62,.3,1],VOID=[.012,.01,.03,0];
const WAIST=.56,CZ=-.05;

// legs are LONG times their drawn length; feet keep their shape
const TORSO=.62,LONG=1.56,tall=y=>y>WAIST?y:y>-2.2?WAIST+(y-WAIST)*(y>-.1?mix(1,LONG,(WAIST-y)/(WAIST+.1)):LONG):y-(2.2+WAIST)*(LONG-1);
export const LIFT=((2.2+WAIST)*(LONG-1)+TORSO)*.45;

export class Part{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 // a smooth surface from f(u,v); col can change per face
 surf(f,nu,nv,col){
  const e=1e-3,N=(u,v)=>{const a=f(u-e,v),b=f(u+e,v),c=f(u,v-e),d=f(u,v+e),x=b.map((q,k)=>q-a[k]),y=d.map((q,k)=>q-c[k]);
   const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1;return n.map(q=>q/l)};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const k=this.p.length/3,C=typeof col==='function'?col((i+.5)/nu,(j+.5)/nv):col;
   for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){this.p.push(...f(a/nu,b/nv));this.n.push(...N(a/nu,b/nv));this.c.push(...C)}
   this.i.push(k,k+1,k+2,k,k+2,k+3)
  }
  return this
 }
 // a sculpted surface: shared vertices and fine normals, coloured by depth
 skin(f,nu,nv,col){
  const e=2e-3,base=this.p.length/3;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const u=i/nu,v=j/nv,q=f(u,v),a=f(u-e,v),b=f(u+e,v),c=f(u,max(0,v-e)),d=f(u,min(1,v+e)),x=b.map((z,k)=>z-a[k]),y=d.map((z,k)=>z-c[k]);
   const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1;
   this.p.push(...q);this.n.push(...n.map(z=>z/l));this.c.push(...(typeof col==='function'?col(u,v):col));
   if(i<nu&&j<nv){const k=base+j*(nu+1)+i;this.i.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1)}
  }
  return this
 }
 // a fine tube along a list of points
 tube(P,r,col,n=5){
  const T3=P.map((q,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],d=b.map((z,k)=>z-a[k]),l=Math.hypot(...d)||1;return d.map(z=>z/l)});
  const at=(i,a)=>{const t=T3[i],o=abs(t[2])<.9?[0,0,1]:[1,0,0],x=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]],l=Math.hypot(...x)||1,X=x.map(z=>z/l),Y=[t[1]*X[2]-t[2]*X[1],t[2]*X[0]-t[0]*X[2],t[0]*X[1]-t[1]*X[0]];
   const R=typeof r==='function'?r(i/(P.length-1)):r,N=X.map((z,k)=>z*cos(a)+Y[k]*sin(a));return[P[i].map((z,k)=>z+N[k]*R),N]};
  for(let i=0;i<P.length;i++)for(let j=0;j<=n;j++){const [q,N]=at(i,j/n*TAU);this.p.push(...q);this.n.push(...N);this.c.push(...col);
   if(i<P.length-1&&j<n){const k=this.p.length/3-1;this.i.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}}
  return this
 }
 // a faceted plate: an outline pushed out and bevelled, placed by m(x,y,z)
 plate(pts,d,m,face,edge,bevel=.8){
  const mx=pts.reduce((s,q)=>s+q[0],0)/pts.length,my=pts.reduce((s,q)=>s+q[1],0)/pts.length,B=pts.map(([x,y])=>[mix(mx,x,bevel),mix(my,y,bevel)]);
  const tri=(a,b,c,C)=>{const x=b.map((q,k)=>q-a[k]),y=c.map((q,k)=>q-a[k]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1,k=this.p.length/3;
   for(const q of [a,b,c]){this.p.push(...q);this.n.push(...n.map(z=>z/l));this.c.push(...C)}this.i.push(k,k+1,k+2)};
  for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length,a=m(...pts[i],0),b=m(...pts[j],0),c=m(...B[j],d),e=m(...B[i],d);tri(a,b,c,edge);tri(a,c,e,edge);tri(m(mx,my,d*1.25),e,c,face)}
  return this
 }
 ring(f,r,nu,col){return this.surf((u,v)=>f(u,r*cos(v*TAU),r*sin(v*TAU)),nu,6,col)}
 geo(long){
  if(long)for(let k=1;k<this.p.length;k+=3)this.p[k]=tall(this.p[k])-TORSO;
  const g=new T.BufferGeometry();
  for(const [k,a,n] of [['position',this.p,3],['normal',this.n,3],['pigment',this.c,4]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n));
  g.setIndex(new T.BufferAttribute(new Uint16Array(this.i),1));g.computeBoundingSphere();return g
 }
}

// The cloak and the plain torso under it are replaced by sculpted muscle. These are their vertex ranges in his mesh.
const CLOAK=[[13025,14885],[11241,13024],[11041,11240],[15616,15691],[10990,11040],[14919,14954],[14886,14918]];
function trim(g){
 const I=g.index.array,out=[],off=k=>CLOAK.some(([a,b])=>k>=a&&k<=b);
 const P=g.attributes.position,strap=k=>abs(P.getX(k))<.42&&P.getY(k)<1.12&&P.getZ(k)>.05; // the front spine that hid his abs
 for(let i=0;i<I.length;i+=3)if(!off(I[i])&&!(strap(I[i])&&strap(I[i+1])&&strap(I[i+2])))out.push(I[i],I[i+1],I[i+2]);
 g.setIndex(new T.BufferAttribute(new Uint16Array(out),1))
}

// ---- anatomy ----
const curve=(K,y)=>{if(y>=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(y>=K[i][0])return mix(K[i][1],K[i-1][1],smooth(K[i][0],K[i-1][0],y));return K[K.length-1][1]};
const gauss=(x,y,a,b)=>Math.exp(-(x*x)/(a*a)-(y*y)/(b*b));
// a muscle belly: full in the middle, falling away sharply at the edge
const belly=(x,y,a,b,p=.55)=>{const d=(abs(x)/a)**2.5+(abs(y)/b)**2.5;return d<1?(1-d)**p:0};
const turn=(x,y,a)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a)];
const RX=[[2.02,.24],[1.9,.42],[1.76,.74],[1.55,.93],[1.25,.96],[.95,.82],[.6,.65],[.25,.575],[-.12,.6]];
const RZ=[[2.02,.24],[1.9,.31],[1.72,.41],[1.45,.52],[1.15,.5],[.8,.42],[.4,.385],[.1,.4],[-.12,.45]];
function front(x,y){ // height of the muscles on his front, at |x|,y
 let h=0;const X=abs(x);
 { // chest: heavy, squared off underneath
  const [a,b]=turn(X-.43,y-1.43,-.18);h+=.17*belly(a,b,.43,b<0?.265:.36,.5);
  h+=.018*sin(b*34+a*9)*belly(a,b,.4,.24,1) // fibres
 }
 h-=.07*gauss(X,y-1.45,.05,.34); // breastbone
 [[.985,.13,.115],[.735,.137,.12],[.475,.14,.125],[.165,.142,.175]].forEach(([c,w,t])=>h+=.088*belly(X-.155,y-c-.02*(X/.15),w,t,.42)); // eight-pack
 h-=.05*gauss(X,y-.5,.026,.62); // centre line
 for(let i=0;i<4;i++){const [a,b]=turn(X-(.6-.035*i),y-(1.12-.165*i),.62);h+=.06*belly(a,b,.17,.068,.5)} // serratus
 {const [a,b]=turn(X-.455,y-.3,.16);h+=.062*belly(a,b,.15,.36,.5)} // obliques
 {const [a,b]=turn(X-.36,y+.02,-.78);h-=.05*gauss(b,a,.035,.3)} // hip line
 return h
}
function rear(x,y){
 let h=0;const X=abs(x);
 {const [a,b]=turn(X-.52,y-1.02,.35);h+=.13*belly(a,b,.34,.56,.5)} // lats
 {const [a,b]=turn(X-.3,y-1.62,-.5);h+=.07*belly(a,b,.4,.32,.9)} // traps
 {const [a,b]=turn(X-.55,y-1.42,.5);h+=.05*belly(a,b,.26,.2,.9)}
 h+=.07*belly(X-.15,y-.4,.12,.62,.5);h-=.09*gauss(X,y-.8,.045,.9);
 return h
}
const OBSIDIAN=[.185,.17,.31],PIT=[.03,.022,.07];
const shade=h=>{const k=smooth(-.05,.085,h);return[mix(PIT[0],OBSIDIAN[0],k),mix(PIT[1],OBSIDIAN[1],k),mix(PIT[2],OBSIDIAN[2],k),4]};
function chest(){
 const q=new Part();
 const P=(a,y,extra=0)=>{
  const rx=curve(RX,y),rz=curve(RZ,y),S=sin(a),C=cos(a),e=.82,x=rx*sign(S)*abs(S)**e,z=rz*sign(C)*abs(C)**e;
  const k=C>0?smooth(0,.38,C):0,m=C<0?smooth(0,.38,-C):0,h=k*front(x,y)+m*rear(x,y)+extra;
  const l=Math.hypot(S/rx,C/rz),nx=S/rx/l,nz=C/rz/l;return{p:[x+nx*h*.75,y,CZ+.02+z+nz*h],h:h-extra}
 };
 const at=(u,v)=>P(u*TAU,mix(2.0,-.12,v));
 q.skin((u,v)=>at(u,v).p,132,120,(u,v)=>shade(at(u,v).h));
 // gold inlay that follows the muscle lines
 const on=(x,y)=>{let a=0,b=PI/2;for(let i=0;i<18;i++){const m=(a+b)/2;P(m,y).p[0]<abs(x)?a=m:b=m}return P(sign(x)*a,y,.012).p};
 const draw=(F,n,r,c)=>{for(const s of [-1,1])q.tube(Array.from({length:n+1},(_,i)=>{const [x,y]=F(i/n);return on(s*max(.004,x),y)}),t=>r*(.25+.75*sin(PI*min(1,max(0,t)))**.6),c)};
 draw(t=>[mix(.1,.86,t),1.165-.045*sin(t*PI)+.2*t*t*t],26,.017,GOLD);
 draw(t=>[mix(.545,.17,t),mix(.3,-.08,t)-.05*sin(t*PI)],18,.016,GOLD);
 draw(t=>[.33+.06*sin(t*PI*2.4),mix(1.04,.22,t)],26,.011,GLOW);
 return q.geo()
}
// Muscle wrapped round a bone from A to B. side = which way is outward.
function flesh(A,B,s,R,bumps,nu=44,nv=40,from=0,to=1){
 const q=new Part(),d=B.map((z,k)=>z-A[k]),L=Math.hypot(...d),Y=d.map(z=>z/L);
 let X=[s,0,0],k=X[0]*Y[0];X=X.map((z,i)=>z-k*Y[i]);let l=Math.hypot(...X);X=X.map(z=>z/l);
 const Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]].map(z=>z*(s>0?-1:1));
 const f=(u,v)=>{const w=mix(from,to,v),a=u*TAU,h=bumps(a>PI?a-TAU:a,w),r=R(w)+h;return{h,p:A.map((z,i)=>z+d[i]*w+r*(X[i]*sin(a)+Z[i]*cos(a)))}};
 return q.skin((u,v)=>f(u,v).p,nu,nv,(u,v)=>shade(f(u,v).h-.02))
}
const wrap=a=>a-TAU*Math.round(a/TAU);
function arm(A,B,s){ // three-headed shoulder, biceps in front, triceps behind
 const cap=w=>w<.02?Math.sqrt(max(0,1-((.02-w)/.32)**2)):1;
 return flesh(A,B,s,w=>(w<.36?mix(.255,.17,smooth(.02,.4,w)):mix(.17,.15,smooth(.6,1,w)))*cap(w),(a,w)=>{
  let h=0;for(const c of [-.85,.35,1.55]){const x=wrap(a-c)/(1-.45*smooth(0,.45,w));h+=.105*belly(x,w-.1,.62,.36,.5)*cap(w)}
  h+=.022*sin(a*13)*belly(wrap(a-.35),w-.1,1.6,.3,1);
  h+=.115*belly(wrap(a+.25),w-.63,.72,.3,.5);h+=.1*belly(wrap(a-2.7),w-.56,.62,.34,.5);h+=.085*belly(wrap(a+2.3),w-.5,.5,.3,.5);
  return h},52,46,-.3,1.02).geo()
}
// thicken his own forearms around the bone, leaving the wrist alone
function swell(g,A,B,k){
 const P=g.attributes.position,d=B.map((z,i)=>z-A[i]),L=d.reduce((s,z)=>s+z*z,0);
 for(let i=0;i<P.count;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)],w=q.reduce((s,z,j)=>s+(z-A[j])*d[j],0)/L,m=1+k*sin(PI*min(1,max(0,w*.8+.22)))**1.2;
  const c=A.map((z,j)=>z+d[j]*w);P.setXYZ(i,...q.map((z,j)=>c[j]+(z-c[j])*m))}
}

function hips(){
 const q=new Part();
 const E=(rx,rz,y)=>(u,a,b)=>[(rx+a)*sin(u*TAU),y+b,CZ+(rz+a)*cos(u*TAU)];
 // seat of the trousers
 q.surf((u,v)=>{const y=mix(WAIST+.05,-.42,v),k=v<.45?mix(.58,.66,smooth(0,.45,v)):mix(.66,.24,smooth(.5,1,v)),z=v<.45?mix(.5,.54,v):mix(.54,.28,smooth(.45,1,v));
  const f=1+.05*max(0,-cos(u*TAU))*sin(PI*min(1,v*1.3))*(1-gauss(sin(u*TAU),0,.12,1));return [k*f*sin(u*TAU),y,CZ+z*f*cos(u*TAU)]},44,14,(u,v)=>(u*22|0)%2?cloth(.05):cloth(.035));
 // main belt: leather band, two gold rails and a row of plates
 const band=(u,v)=>[(.65)*sin(u*TAU),WAIST+.13-.27*v,CZ+.56*cos(u*TAU)];
 q.surf(band,48,3,LEATHER);
 q.ring(E(.66,.57,WAIST+.135),.032,48,GOLD);q.ring(E(.66,.57,WAIST-.145),.032,48,GOLD);
 for(let i=1;i<12;i++){
  const a=i/12*TAU,r=1.02;
  const at=(x,y,z)=>{const b=a+x*.95/.6;return[(.65*r+z)*sin(b),WAIST-.005+y,CZ+(.56*r+z)*cos(b)]};
  if(i%2)q.plate([[-.1,.085],[.1,.085],[.13,0],[.1,-.085],[-.1,-.085],[-.13,0]],.045,at,GOLD,DEEP,.72);
  else q.plate([[0,.075],[.055,0],[0,-.075],[-.055,0]],.05,at,GLOW,GOLD,.6)
 }
 // eclipse buckle
 const Z=CZ+.61,at=(x,y,z)=>[x*1.15,WAIST-.02+y*1.15,Z+z],oct=(r,t=0)=>Array.from({length:8},(_,i)=>[r*sin(i/8*TAU+t),r*cos(i/8*TAU+t)]);
 q.plate([[-.42,.1],[.42,.1],[.5,0],[.42,-.1],[-.42,-.1],[-.5,0]],.05,at,DEEP,GOLD,.86);
 q.plate(oct(.29,PI/8),.09,at,GOLD,DEEP,.86);
 for(let i=0;i<8;i++){const a=i/8*TAU,l=i%4?.34:.47,w=i%4?.05:.075;q.plate([[l*sin(a),l*cos(a)],[.2*sin(a)+w*cos(a),.2*cos(a)-w*sin(a)],[.2*sin(a)-w*cos(a),.2*cos(a)+w*sin(a)]],.07,at,GOLD,DEEP,.7)}
 q.surf((u,v)=>{const r=.19*v;return at(r*sin(u*TAU),r*cos(u*TAU),.125)},26,2,GLOW);
 q.surf((u,v)=>{const r=.145*sin(v*PI/2);return at(r*sin(u*TAU)-.012,r*cos(u*TAU)+.012,.1+.09*cos(v*PI/2))},22,6,VOID);
 // hip chain, hung on his left side
 for(const [drop,s,e] of [[.3,.22,1.5],[.44,.32,1.65]])for(let i=0;i<17;i++){
  const t=i/16,a=mix(s,e,t),y=WAIST-.17-drop*4*t*(1-t),r=1.05+.1*sin(t*PI),c=[.68*r*sin(a),y,CZ+.6*r*cos(a)];
  q.surf((u,v)=>{const x=.047*cos(u*TAU),w=.03*sin(u*TAU),h=.012;const R=1+h*cos(v*TAU)/.035,o=h*sin(v*TAU);
   return i%2?[c[0]+x*R*cos(a),c[1]+w*R,c[2]-x*R*sin(a)+o]:[c[0]+x*R*cos(a)+o,c[1]+o,c[2]-x*R*sin(a)+w*R]},9,4,GOLD)
 }
 return q.geo(1)
}

// One leg down his side s. Centre line and thickness by height.
const line=(y,s)=>[s*(y>-.95?mix(.55,.36,smooth(-.95,.3,y)):mix(.7,.55,smooth(-2.2,-.95,y))),y>-.95?mix(.1,CZ,smooth(-.95,.3,y)):mix(-.06,.1,smooth(-2,-.95,y))];
const KNEE=-.95;
const cloth=h=>{const k=smooth(-.045,.07,h);return[mix(.018,.062,k),mix(.016,.056,k),mix(.036,.105,k),4]};
function thigh(s){
 const q=new Part(),R=y=>mix(.225,.335,smooth(-1,-.2,y))-.015*smooth(-.1,.3,y);
 // quads, inner sweep, teardrop above the knee, hamstrings; a runs from the front round to the outside
 const M=(a,y)=>{let h=0;a=wrap(a);
  h+=.085*belly(a-.02,y+.33,.42,.56,.5);h+=.12*belly(wrap(a-1.02),y+.4,.6,.55,.5);h+=.105*belly(wrap(a+.8),y+.72,.46,.27,.5);h+=.085*belly(wrap(a+1.45),y+.2,.62,.5,.5);
  h+=.1*belly(wrap(a-2.45),y+.45,.55,.5,.5)+.09*belly(wrap(a+2.6),y+.45,.55,.48,.5);
  return h+.01*sin(v0(y)*26+2*sin(a))*smooth(-.7,-1.05,y)};
 const v0=y=>(.32-y)/1.44;
 const P=(a,y)=>{const [x,z]=line(y,s),h=M(a,y),r=R(y)+h;return{h,p:[x+s*r*sin(a),y,z+r*1.05*cos(a)]}};
 q.skin((u,v)=>P(u*TAU,mix(.32,-1.12,v)).p,64,56,(u,v)=>cloth(P(u*TAU,mix(.32,-1.12,v)).h));
 // gold piping down the outer seam, with a galaxy inset between
 const side=(a,k)=>Array.from({length:30},(_,i)=>{const y=mix(.22,-1.02,i/29),[x,z]=line(y,s),r=R(y)+M(a,y)+k;return[x+s*r*sin(a),y,z+r*1.05*cos(a)]});
 q.tube(side(1.36,.006),.016,GOLD);q.tube(side(1.78,.006),.016,GOLD);
 for(let i=0;i<5;i++){const y=-.62-.09*i,a=1.57,[x,z]=line(y,s),r=R(y)+M(a,y)+.008;q.plate([[0,.034],[.03,0],[0,-.034],[-.03,0]],.022,(X,Y,Z)=>{const b=a+X/r;return[x+s*(r+Z)*sin(b),y+Y,z+(r+Z)*1.05*cos(b)]},GLOW,GOLD,.6)}
 // two thigh straps and a glowing clasp
 for(const y of [-.3,-.48]){const [x,z]=line(y,s),r=R(y)+.128;
  q.surf((u,v)=>[x+s*r*sin(u*TAU),y+.05-.1*v+.03*sin(u*TAU),z+r*1.04*cos(u*TAU)],30,2,LEATHER);
  const m=(a,b,c)=>{const t=.55+a/r;return[x+s*(r+c)*sin(t),y+b+.03*sin(t),z+(r+c)*1.04*cos(t)]};
  q.plate([[-.08,.07],[.08,.07],[.08,-.07],[-.08,-.07]],.04,m,y<-.4?GOLD:GLOW,GOLD,.66)
 }
 return q.geo(1)
}
function shin(s){
 const q=new Part(),[kx,kz]=line(KNEE,s);
 const R=y=>y>-1.35?mix(.285,.26,smooth(-1.35,-.9,y)):mix(.2,.285,smooth(-2.1,-1.35,y));
 // calf and shin under tight cloth
 const M=(a,y)=>{a=wrap(a);return .1*belly(wrap(a-2.35),y+1.32,.72,.4,.5)+.115*belly(wrap(a+2.35),y+1.36,.72,.42,.5)+.04*belly(wrap(a-1),y+1.35,.5,.45,.5)+.05*belly(a,y+.93,.7,.16,.5)};
 const P=(a,y)=>{const [x,z]=line(y,s),h=M(a,y),r=R(y)*.86+h;return{h,p:[x+s*r*sin(a),y,z+r*1.04*cos(a)]}};
 q.skin((u,v)=>P(u*TAU,mix(-.84,-1.6,v)).p,56,34,(u,v)=>cloth(P(u*TAU,mix(-.84,-1.6,v)).h));
 // tall boot
 q.surf((u,v)=>{const y=mix(-1.42,-2.24,v),[x,z]=line(y,s),a=u*TAU,r=mix(.325,.2,smooth(.15,.85,v))+.075*max(0,-cos(a))*(1-smooth(.25,.75,v))+.03*smooth(.75,1,v);return[x+s*r*sin(a),y,z+r*1.05*cos(a)]},30,8,LEATHER);
 for(const [y,r] of [[-1.42,.365],[-1.78,.3],[-2.02,.235]]){const [x,z]=line(y,s);q.ring((u,a,b)=>[x+s*(r+a)*sin(u*TAU),y+b,z+(r+a)*1.05*cos(u*TAU)],y>-1.5?.036:.022,30,GOLD)}
 // knee guard: layered gold blades with a glowing slit
 const at=(x,y,z)=>[kx+x*.95,KNEE+y,kz+.25+z-.8*x*x];
 q.plate([[0,.43],[.2,.2],[.25,-.02],[.13,-.22],[0,-.3],[-.13,-.22],[-.25,-.02],[-.2,.2]],.11,at,GOLD,DEEP,.62);
 q.plate([[0,.2],[.045,.02],[0,-.17],[-.045,.02]],.05,(x,y,z)=>at(x,y,z+.12),GLOW,GOLD,.6);
 // shin blade
 const sz=y=>line(y,s);q.plate([[0,.34],[.16,.2],[.12,-.2],[0,-.42],[-.12,-.2],[-.16,.2]],.08,(x,y,z)=>{const Y=-1.7+y,[a,b]=sz(Y);return[a+x*.95,Y,b+.275-.05*(1-y)+z-.9*x*x]},GOLD,DEEP,.7);
 // foot, sole and three claws like his gauntlets
 const [fx,fz]=line(-2.24,s),end=v=>Math.sqrt(max(0,1-Math.pow(abs(2*v-1),5))),W=v=>mix(.215,.28,smooth(0,.6,v))*end(v);
 q.surf((u,v)=>{const a=u*PI-PI/2,h=mix(.36,.17,smooth(.2,.85,v))*end(v);return[fx+s*.05*v+W(v)*sin(a),-2.42+h*max(0,cos(a))**.7,fz-.3+.9*v]},18,18,(u,v)=>v>.8&&v<.86||v<.16&&v>.1?GOLD:LEATHER);
 // sole with a gold welt
 q.surf((u,v)=>[fx+s*.05*v+W(v)*(1.09-.05*abs(2*u-1))*(2*u-1),-2.46,fz-.32+.94*v],2,16,FOLD);
 for(const d of [-1,1])q.surf((u,v)=>[fx+s*.05*v+d*W(v)*1.09,mix(-2.46,-2.39,u),fz-.32+.94*v],1,18,DEEP);
 for(const i of [-1,0,1]){const x=fx+s*.05+i*.13,z=fz+.5;
  q.surf((u,v)=>{const r=.07*(1-v)+.004,a=u*TAU;return[x+i*.05*v+r*sin(a),-2.36+.05*sin(v*PI)-.06*v+r*cos(a),z+.36*v]},8,6,GOLD)}
 return q.geo(1)
}

export const legParents={runes:'vesper',chest:'body','flesh.L':'upper_arm.L','flesh.R':'upper_arm.R','thigh.L':'hips','thigh.R':'hips','shin.L':'thigh.L','shin.R':'thigh.R'};
export function tailor(parts,piv){
 // the scythe's gems were exported with the body: hang them on the scythe so they follow each swing
 {const g=parts.body,X=g.attributes.position,I=g.index.array,far=[],near=[];
  for(let i=0;i<I.length;i+=3)([0,1,2].every(k=>X.getX(I[i+k])<-1.95)?far:near).push(I[i],I[i+1],I[i+2]);
  if(far.length){const r=parts.runes=new T.BufferGeometry();for(const k in g.attributes)r.setAttribute(k,g.attributes[k]);
   r.setIndex(new T.BufferAttribute(new Uint16Array(far),1));r.computeBoundingSphere();g.setIndex(new T.BufferAttribute(new Uint16Array(near),1));piv.runes=piv.vesper}}
 trim(parts.body);parts.chest=chest();piv.chest=piv.body;
 for(const [k,s] of [['L',1],['R',-1]]){
  const A=piv['upper_arm.'+k],E=piv['forearm.'+k],W=piv['hand.'+k];parts['flesh.'+k]=arm(A,E,s);piv['flesh.'+k]=A;swell(parts['forearm.'+k],E,W,.14);swell(parts['upper_arm.'+k],A,E,.12)
 }
 parts.hips=hips();piv.hips=[0,WAIST-TORSO,CZ];
 for(const [k,s] of [['L',1],['R',-1]]){
  parts['thigh.'+k]=thigh(s);piv['thigh.'+k]=[line(.2,s)[0],tall(.2)-TORSO,CZ];
  parts['shin.'+k]=shin(s);const [x,z]=line(KNEE,s);piv['shin.'+k]=[x,tall(KNEE)-TORSO,z]
 }
}
// Square his shoulders: same arms, set a little wider and heavier.
export function brace(b){
 for(const [k,s] of [['L',1],['R',-1]]){const a=b['upper_arm.'+k];a.position.x+=s*.12;a.position.y+=.03;a.scale.setScalar(1.17)}
}
// Standing, striding and a relaxed hover all come from here.
export function stride(b,g,run,bob){
 for(const [k,s] of [['L',1],['R',-1]]){
  const w=sin(g)*s,c=cos(g)*s,h=b['thigh.'+k],n=b['shin.'+k];if(!h)return;
  h.position.y-=bob*.8;h.rotation.x=-run*(.2+.4*w)-.05*(s>0?1:0);h.rotation.z=s*.035;
  n.rotation.x=run*(.34+.55*max(0,c)**1.25+.08*max(0,-c))+.06
 }
 b.hips.rotation.y=run*.07*sin(g);b.hips.rotation.z=run*.02*cos(g)
}
