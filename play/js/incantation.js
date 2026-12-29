// Space for the palms is measured in chest coordinates. Solve each elbow from its
// segment lengths. The two sides of this Blender model have different bind poses.
import {THREE as T} from './engine.js';
import {ease,pi,tau,windowed as W} from './rig.js';
import {phase,white,amber,purple} from './effects.js';
const {sin,cos}=Math,V=T.Vector3,Q=T.Quaternion,sun=0xff9653,ice=0x9d86ff;
function sealHands(b,u){
 const grasp=W(u,.115,.62,.18),drop=W(u,.01,.92,.12),hold=ease((u-.14)/.38);
 if(!drop)return;
 const blade=b.vesper,hand=b['hand.R'];
 const startPos=blade.position.clone(),startRot=blade.quaternion.clone();
 if(grasp>0)for(const [side,s] of [['R',-1],['L',1]]){
  const A=b['upper_arm.'+side],B=b['forearm.'+side],H=b['hand.'+side];
  const goal=new V(s*(.63-.22*hold),.62+.36*hold,1.18+.17*hold);
  const ray=goal.clone().sub(A.position),l=ray.length();ray.normalize();
  const U=B.position.length()*A.scale.x,L=H.position.length()*A.scale.x;
  const d=(U*U-L*L+l*l)/(2*l),pole=new V(s*.92,-1,.09);
  pole.addScaledVector(ray,-pole.dot(ray)).normalize();
  const arm=ray.clone().multiplyScalar(d).addScaledVector(pole,Math.sqrt(Math.max(0,U*U-d*d)));
  const fore=goal.clone().sub(A.position).sub(arm);
  const qu=new Q().setFromUnitVectors(B.position.clone().normalize(),arm.normalize());
  const qt=new Q().setFromUnitVectors(H.position.clone().normalize(),fore.normalize());
  const qh=new Q().setFromUnitVectors((s===1?new V(.02,-1,.23):new V(-.78,-.22,.43)).normalize(),new V(-s*.65,.45+hold*.38,.21).normalize());
  A.quaternion.slerp(qu,grasp);B.quaternion.slerp(qu.clone().invert().multiply(qt),grasp);
  H.quaternion.slerp(qt.invert().multiply(qh),grasp)
 }
 // Release the scythe, orbit it behind his wings, then let the wrist catch the shaft.
 b.body.updateWorldMatrix(true,true);
 const hf=hand.matrixWorld.clone().invert().multiply(b.body.matrixWorld);
 const orbit=ease((u-.06)/.77),a=tau*orbit;
 const point=new V(-3.85*cos(a),.76+sin(a/2)*1.28+2.6*sin(a)**2,.35-4.91*sin(a/2)).applyMatrix4(hf);
 const orientation=new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(hf))
     .multiply(new Q().setFromEuler(new T.Euler(.1*sin(a),-a,1.34*sin(a))));
 blade.position.copy(startPos).lerp(point,drop);
 blade.quaternion.copy(startRot).slerp(orientation,drop);
}
export function incantation(r,f,key,u,t,opts){
 const opening=key==='domain',env=W(u,0,1,.14),b=r.b;
 r.u.tint.value.setHex(opening?ice:sun,T.LinearSRGBColorSpace);
 r.u.charge.value=.43*env;
 if(opening){
  sealHands(b,u);
  const tension=W(u,.1,.54,.095),flare=Math.exp(-Math.abs(u-.52)*22),spread=ease((u-.46)/.31);
  const turn=t*1.1+spread*2.8;
  r.heart.scale.multiplyScalar(1+tension*.55);r.eye(1-.87*tension,1+flare*3,.34);
  // Palm seal tracks the moving torso, rather than a screen-space overlay.
  b.body.updateWorldMatrix(true,false);
  const a=new V(0,1.22,1.69).applyMatrix4(b.body.matrixWorld).applyMatrix4(r.g.matrixWorld.clone().invert());
  const x=a.x,y=a.y-f.lift,z=a.z;
  if(tension>.001){
   const w=tension*(.245-.095*ease((u-.34)/.15));
   f.mesh('ball',0,x,y,z,w,w,w,tension);
   for(const s of [-1,1])f.ring(x,y,z,w*1.32,s===1?white:amber,tension,.37,s*.62,t*2*s,'rim');
   f.light(x,y,z,1.2,amber,tension*.68);
   for(let i=0;i<62;i++){
    const k=(phase(i)+t*.8)%1,d=2*(1-k)**2+.28,A=i*2.4+5*k;
    f.spark(x+cos(A)*d,y+sin(A)*d,z-.57*(1-k),.023*k*tension,i%3?amber:white,A,.067*k*tension)
   }
  }
  for(let i=0;i<3;i++){
   const d=.7+i*.31+spread*(opts.show?1.4:3.75);
   f.ring(0,.09+.06*i,0,d,i===1?amber:ice,env*(.38+.32*flare),-pi/2,0,turn*(i===1?1:-1),i===0?'hoop':'cut')
  }
  // The eclipse starts behind the caster and consumes the original sky before the cut.
  if(!opts.show&&u>.08&&u<.512){
   const s=ease((u-.08)/.405),l=.2+s*1.93+ease((u-.428)/.08)*11.5;
   f.mesh('disc',0,0,1.68,-2.53,l,l,l,s);
   f.ring(0,1.68,-2.51,l,amber,s,0,0,.15*t);
   f.ring(0,1.68,-2.51,l*1.043,white,.56*s,0,0,-.32*t);
   for(let j=0;j<60;j++){
    const v=j*2.4+t*.41,q=l*(1+.33*phase(j));
    f.spark(q*cos(v),1.68+q*sin(v),-2.48,.02*s,j%3?ice:amber,v,.15*s)
   }
  }
  const mantle=W(u,.3,.98,.14),k=.34+2.4*spread;
  if(mantle>.002){
   f.ring(0,2.1,-1.64,k,amber,mantle*.89,0,0,turn);
   f.ring(0,2.1,-1.64,k*.92,ice,mantle*.65,0,0,-turn,'cut');
   for(let i=0;i<36;i++){
    const a=i*tau/36+turn*.46,l=i%3?.12:.35;
    f.link([cos(a)*k,2.1+sin(a)*k,-1.63],[cos(a)*(k+l),2.1+sin(a)*(k+l),-1.63],.015,i%3?ice:amber,mantle)
   }
  }
  f.burst(x,y,z,opts.show?2.7:5,amber,(u-.505)*3.5,95);
  f.light(x,y,z,2.85,white,flare*.66)
 }else{
  const w=W(u,.05,.91,.17),snap=ease((u-.32)/.145),k=1-snap;
  r.eye(1-.68*w,1+2*w,.19);
  for(let i=0;i<8;i++){
   const a=i*pi/4+t*.49,d=3.2-.92*snap,x=d*cos(a),z=d*sin(a),y=1.7+sin(3*a+t)*.25+snap*1.1;
   f.mesh('star',amber,x,y,z,.103*k,.61*k,.103*k,w,0,a,.21);
   f.ring(0,.12+i*.051,0,d+.21*i,i%3?ice:amber,k*w*.17,-pi/2,0,a+t,'cut')
  }
  if(u>.38){
   const h=W(u,.38,.708,.08),d=1+ease((u-.39)/.19)*(opts.show?2.74:6.82);
   for(let s of [-1,1]){
    const q=s===1?amber:purple;
    const point=(v)=>[v*d,1.6-s*v*d*.43+.23*v*v,v*v*d*.28+.61];
    for(let j=0;j<12;j++){
     const x=j/6-1,y=x+1/6,w=Math.max(0,1-(x+.0833)**2);
     f.link(point(x),point(y),.055*w,white,h);
     f.link(point(x),point(y),.164*w,q,h*.3);
     const a=point(x);f.spark(a[0],a[1]+s*(.36+phase(j))*snap,a[2],.035*h,q,s*1.23,.56*h*w)
    }
   }
  }
  f.burst(0,.54,.61,opts.show?3.2:7,amber,(u-.442)*2.03,135)
 }
}
