// What a spoken chant looks like: a sigil that gains a ring with every line, and one omen per chant.
import {THREE as T} from './engine.js';
import {pi,tau,ease,clamp} from './rig.js';
import {phase,white,amber,blue,pink,purple} from './effects.js';
import {CHANTS,beatOf,lineAt} from './chant.js';
const {sin,cos,min,max,abs}=Math,V=T.Vector3,Q=T.Quaternion;
const tones=[pink,blue,purple,0x9fc4ff,amber,amber,0xff8a4a];
// Put a palm at a point in chest space, whatever pose the chest is in.
function reach(b,side,goal,w,pole,palm){
 if(w<=0)return;const A=b['upper_arm.'+side],B=b['forearm.'+side],H=b['hand.'+side];
 const ray=goal.clone().sub(A.position),U=B.position.length()*A.scale.x,L=H.position.length()*A.scale.x,l=min(ray.length(),(U+L)*.985);ray.normalize();
 const d=(U*U-L*L+l*l)/(2*l);pole=pole.clone().addScaledVector(ray,-pole.dot(ray)).normalize();
 const arm=ray.clone().multiplyScalar(d).addScaledVector(pole,Math.sqrt(max(0,U*U-d*d))),fore=ray.clone().multiplyScalar(l).sub(arm);
 const qu=new Q().setFromUnitVectors(B.position.clone().normalize(),arm.normalize()),qf=new Q().setFromUnitVectors(H.position.clone().normalize(),fore.normalize());
 const qh=new Q().setFromUnitVectors(new V(side==='L'?.02:-.78,-1,.3).normalize(),palm.clone().normalize());
 A.quaternion.slerp(qu,w);B.quaternion.slerp(qu.clone().invert().multiply(qf),w);H.quaternion.slerp(qf.invert().multiply(qh),w)
}
export function litany(r,f,n,t,opts={}){
 const c=CHANTS[n],u=clamp(t/c.len),on=ease(u/.12),beat=beatOf(c,t),i=lineAt(c,t),lines=c.at.length,col=tones[n],b=r.b,solo=opts.show;
 r.u.tint.value.setHex(col,T.LinearSRGBColorSpace);r.u.charge.value=max(r.u.charge.value,.25*on+.45*beat+.25*u);
 r.eye(1-.35*on+.5*beat,1+.5*on+1.1*beat,.3);r.heart.scale.multiplyScalar(1+.35*beat);
 // the sigil: one more ring for each line he has spoken
 for(let k=0;k<=i;k++){
  const a=ease((t-c.at[k])/.35),R=(1.05+k*.62)*(1.35-.35*a),s=k%2?-1:1;
  f.ring(0,.1+k*.03,0,R,k%2?col:amber,a*.8,-pi/2,0,s*t*(.9-.15*k),'cut');f.ring(0,.11+k*.03,0,R*1.07,col,a*.4);
  const m=6+k*4;for(let j=0;j<m;j++){const q=j*tau/m+s*t*.55,l=j%2?.1:.22;f.link([sin(q)*R,.12,cos(q)*R],[sin(q)*(R+l),.12,cos(q)*(R+l)],.016,j%2?col:white,a*.85)}
 }
 // each word pushes a ring of air outwards
 for(let k=0;k<=i;k++){const v=(t-c.at[k])/.75;if(v<1){const e=1-(1-v)**3;f.ring(0,.16,0,.4+e*(solo?2.7:4.4),white,(1-v)*.8);f.ring(0,2.5,0,.3+e*1.9,col,(1-v)*.45,0,0,k,'cut')}}
 for(let j=0;j<46;j++){const v=(phase(j)+t*(.35+.3*phase(j+9)))%1,q=j*2.4+t*.7,R=(1+1.5*phase(j+20))*(1-.45*v);f.spark(sin(q)*R,.1+v*4.4,cos(q)*R,.03*on*sin(pi*v),j%3?col:white,q,.12*on*sin(pi*v))}
 if(n===0){ // Reality Fracture: the air splits around him, wider on every line
  for(let j=0;j<=i*2+2;j++){const s=j%2?1:-1,q=s*(1.35+.42*j)*(.8+.2*u);f.fissure(q,1.9+.3*sin(j*5),-.35-.24*j,(2.3+j*.5)*on*(.75+.35*beat),j%3?pink:purple,on*(.55+.45*beat),s*(.14+.06*j))}
 }else if(n===1){ // Temporal Authority: a clock behind him runs backwards, then stops dead
  const R=2.35,y=2.3,z=-.95,stop=ease((t-c.at[1])/.5),turn=-(t-.4*stop*(t-c.at[1]))*5*(1-stop)-stop*tau*1.5;
  f.ring(0,y,z,R*on,blue,on*.95,0,0,0,'rim');f.ring(0,y,z,R*.86*on,white,on*.4,0,0,0);
  for(let j=0;j<12;j++){const q=j*tau/12,l=j%3?.17:.36;f.link([sin(q)*(R-l),y+cos(q)*(R-l),z],[sin(q)*(R-.05),y+cos(q)*(R-.05),z],j%3?.024:.05,j%3?blue:amber,on)}
  for(const [q,l,w] of [[turn,1.9,.045],[turn/12-.6,1.25,.075]])f.link([0,y,z],[sin(q)*l,y+cos(q)*l,z],w*on,white,on);
  f.light(0,y,z,1.2+beat,blue,on)
 }else if(n===2){ // Event Horizon: light falls into his palms
  const y=1.95,z=1.0,s=(.08+.3*u*u+.05*beat)*on;f.singularity(0,y,z,s*(solo?1.25:1),purple,t*1.4,on);
  for(let j=0;j<70;j++){const v=(phase(j+3)+t*(.6+u))%1,d=(1-v)**1.6*4.4,q=j*2.4+4*v+t;f.spark(sin(q)*d,y+(phase(j+40)-.45)*d*.9,z+cos(q)*d*.8,.036*on*v,j%4?purple:amber,q,.2*on*v)}
 }else if(n===3){ // Absolute Silence: sound rings collapse to a point at his lips
  const m=1-ease((t-c.at[2])/.4);
  for(let j=0;j<5;j++){const v=1-(t*.85+j/5)%1;f.ring(0,2.62,.72,.15+2.7*v,j%2?0x9fc4ff:white,on*(1-v)*.75*(.25+.75*m),0,0,0,j%2?'hoop':'rim')}
  f.light(.1,2.6,1,.75+.8*beat,white,on*.8);
  for(const s of [-1,1])for(let j=0;j<9;j++){const h=(.12+.6*abs(sin(t*9+j*1.7)))*m*on;f.link([s*(.75+j*.17),2.62-h,.45-.05*j],[s*(.75+j*.17),2.62+h,.45-.05*j],.022,0x9fc4ff,on*.9)}
 }else if(n===4){ // The Last Sovereign: a crown of light, an eclipse, everything rises
  const R=1.1+1.1*u+.12*beat,y=2.75,z=-1.7;f.mesh('disc',0,0,y,z,R*on,R*on,1,on*.96);f.ring(0,y,z+.02,R*on,amber,on,0,0,t*.2,'rim');f.ring(0,y,z,R*1.07*on,white,on*.7);f.light(0,y,z-.1,R*4.2*on,amber,.35+.3*beat);
  for(let j=0;j<24;j++){const q=j*tau/24+t*.1,l=(j%4?.25:.75)*(1+.6*beat);f.link([cos(q)*R*1.13,y+sin(q)*R*1.13,z],[cos(q)*(R*1.13+l),y+sin(q)*(R*1.13+l),z],j%4?.014:.032,j%4?purple:amber,on*.9)}
  for(let k=0;k<=i;k++)f.ring(0,2.2,0,1.9+.35*k,k%2?purple:amber,.55*on,pi/2+(k-1)*.62,t*(k%2?-.8:.6),t);
  for(let j=0;j<26;j++){const q=j*2.4,d=1.7+phase(j)*1.9,h=((phase(j+7)+t*.22)%1);f.mesh('shard',j%3?0x4a3a90:amber,sin(q)*d,h*4.6,cos(q)*d,.07,.16+.2*phase(j),.07,on*sin(pi*h),t+j,j,q)}
 }else if(n===5){ // Sovereign's Decree: one throne, one kingdom, one command
  for(let j=0;j<7;j++){const q=(j-3)*.33,h=(j%2?.34:.62)*ease((t-c.at[0])/.4)*(1+.3*beat);f.link([sin(q)*.62,3.62+.05*cos(q*3),cos(q)*.4-.3],[sin(q)*.8,3.62+h*.8,cos(q)*.4-.3],.036,j%2?white:amber,on)}
  f.ring(0,3.6,0,.66,amber,on,-pi/2,0,t,'rim');
  if(i>0)for(let j=0;j<8;j++){const q=j*tau/8+t*.15,h=2.6*ease((t-c.at[1]-j*.03)/.35);f.link([sin(q)*2.5,0,cos(q)*2.5],[sin(q)*2.5,h,cos(q)*2.5],.045,j%2?purple:amber,on*.75)}
  if(i>1){const a=ease((t-c.at[2])/.25);f.link([.35,2.1,1.4],[.35+1.2*a,2.2,1.4+(solo?9:4)*a],.05*a,white,a);f.light(.35,2.1,1.4,2*a,amber,a)}
 }else{ // Eclipse Ascension
  const k=ease(u/.8),R=1.75;f.mesh('disc',0,0,2.6,-1.5,R*k,R*k,1,k);f.ring(0,2.6,-1.48,R*k,0xff8a4a,k,0,0,t*.4,'rim');f.light(0,2.6,-1.6,(5+4*beat)*k,0xff7a35,.6*k);
  for(let j=0;j<34;j++){const v=(phase(j)+t*.5)%1,q=j*2.4;f.spark(cos(q)*R*k*(1+v*.8),2.6+sin(q)*R*k*(1+v*.8),-1.45,.04*(1-v),j%2?amber:0xff8a4a,q,.3*(1-v))}
 }
 f.shake=max(f.shake||0,beat*.55)
}
// hands and head that need exact placement, after the pose has been set
export function gestureOf(r,n,t){
 const c=CHANTS[n],b=r.b,h=b.head.origin,on=ease(t/.4);
 if(n===3){const w=on;reach(b,'L',new V(.34,h.y-.62,h.z+1.12),w,new V(1,-.7,.1),new V(-.1,1,-.05));b.head.rotation.x+=.1*w;b.head.rotation.y-=.05*w}
 else if(n===2){const d=.62-.3*ease(t/c.len);reach(b,'L',new V(d,.62,1.35),on,new V(1,-.5,0),new V(-.6,.15,.5));reach(b,'R',new V(-d-.12,.55,1.3),on*.85,new V(-1,-.5,0),new V(.5,.2,.5))}
}
