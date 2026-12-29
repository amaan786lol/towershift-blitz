import {incantation} from './incantation.js';
import {localMagic} from './wake.js';
// All clips are functions of absolute time, so stepping and scrubbing work in either direction.
import {pi,tau,ease,windowed as W,clamp} from './rig.js';
import {phase,amber,blue,white,pink,purple} from './effects.js';
import {hues} from './catalog.js';
const {sin,cos,pow,abs}=Math;
import {act} from './dynamics.js';
import {CHANTS} from './chant.js';
import {litany,gestureOf} from './litany.js';
export function animate(r,f,key,u,time,mode=0,opts={}){
 if(key==='chant'||key==='idle'){
  const n=opts.variant||0,c=CHANTS[n];
  act(r,f,key,key==='chant'?clamp(time/c.len):u,time,opts);
  if(key==='chant'){litany(r,f,n,time,opts);gestureOf(r,n,time)}
  return
 }
 perform(r,f,key,u,time,mode,opts);
 if(opts.emp&&r.hush)crowned(r,f,key,u,time,opts)
}
// A chanted move leaves the body wearing its light.
function crowned(r,f,key,u,t,o){
 const a=W(u,0,1,.12),R=(o.show?2.6:3.4);r.u.charge.value=Math.max(r.u.charge.value,.55*a);
 f.burst(0,1.6,0,R*1.5,amber,u*2.1,80);
 for(let i=0;i<3;i++){const v=clamp(u*1.7-i*.16);f.ring(0,.12+i*.7*v,0,.4+R*(1-(1-v)**3),i%2?purple:amber,(1-v)*.95,-pi/2,0,t*2+i,'rim')}
 if(key!=='domain')for(let i=0;i<14;i++){const q=i*tau/14+t,h=ease(u*3)*(1-ease((u-.4)/.6));f.link([sin(q)*1.5,.1,cos(q)*1.5],[sin(q+.18)*1.75,.1+h*(i%2?2.6:4),cos(q+.18)*1.75],.03,i%2?purple:white,h)}
}
function perform(r,f,key,u,time,mode=0,opts={}){
 if(r.hush&&(key==='domain'||key==='sever')){
  act(r,f,key,u,time,opts);incantation(r,f,key,u,time,opts);return
 }
 if(r.hush&&['erase','return','unleash','release','world','reshape'].includes(key))localMagic(r,f,key,u,time,opts);
 else base(r,f,key,u,time,mode,opts);
 if(r.hush)act(r,f,key,u,time,opts)
}
function base(r,f,key,u,time,mode=0,opts={}){
 let h=r.hush,b=r.b,R=r.root,B=b[h?'body':'Body'],H=b[h?'head':'Head'],L=b[h?'forearm.R':'Arm.L'],A=b[h?'forearm.L':'Arm.R'],C=b.crown,S=b.vesper;
 const flash=x=>r.u.flash.value=Math.max(r.u.flash.value,clamp(x)),charge=x=>r.u.charge.value=Math.max(r.u.charge.value,clamp(x));
 const c=h?pink:hues[mode],p=sin(pi*u),t=time,a=W(u,0,1,.17),v=clamp(u),solo=opts.show,shift=x=>solo?x:0;
 r.u.tint.value.setHex(c);const loc=(x,y,z)=>[x,y,z];
 function wings(n){if(!h)return;for(let k of [-1,1]){const q=b[k>0?'wing.L':'wing.R'];q.rotation.y+=k*n*.65;q.rotation.z-=k*n*.35}}
 function arms(s){L.rotation.z-=s;A.rotation.z+=s}
 function flare(x,y,z,k,col){f.light(x,y,z,k,col,.87);f.mesh('star',white,x,y,z,k*.065,k*.19,k*.065,.9,0,t,0)}
 function split(q){
  let i=0;for(let part of Object.values(b)){let n=phase(i*5),s=ease(q*(1.3+n*.45));part.position.x+=sin(i*2.4)*s*(h?3.3:2.25);part.position.y+=(n-.2)*s*3;part.position.z+=cos(i*2.4)*s*1.1;part.rotation.y+=s*(n-.5)*5;i++}
 }
 switch(key){
 case 'spawn':
  if(h){
   let k=ease((u-.26)/.51),j=W(u,0,.87,.18);
   R.scale.multiplyScalar(.001+.999*k);R.position.z=-2.9*(1-k);r.u.erase.value=1-k;
   f.mesh('ball',0,0,1.88,-1.04,j*.99,j*2.41,.12,j);f.fissure(0,1.91,-.83,5*j,pink,j);
   for(let i of [-1,1])f.fissure(i*j*.81,2,-.89,3.5*j,purple,j,i*.16);
   for(let i=0;i<78;i++){let a=i*2.4,k=phase(i+1);f.spark(1.16*j*cos(a),2+2.33*j*sin(a),-.85+k*u*2,.044*j,i%2?pink:amber,a,.15*j)}
   wings(-1.4*(1-k));r.eye(.23+.77*k,k*1.4);H.rotation.x=.63*(1-k)
  }else{
   let k=ease((u-.32)/.32),j=W(u,.04,.64,.18);
   f.singularity(0,1.74,0,.03+j*.35,purple,t,j);f.galaxy(0,1.74,0,j*2.95,blue,t*1.85,j,290);
   R.scale.multiplyScalar(.001+.999*k);split(1-k);C.position.y+=2.2*(1-ease((u-.59)/.29));C.rotation.y+=tau*(1-ease((u-.59)/.29));B.position.y+=.46*p;arms(.44*p);
   f.burst(0,1.6,0,2.65,amber,(u-.57)*3);flash(.85*W(u,.54,.7,.07))
  }break;
 case 'move':case 'dash':{
  if(h){
   R.position.y+=.1*sin(u*tau);wings(.42*p);
   for(let i=0;i<11;i++){let j=(u*2+i/11)%1;f.ring(0,.08,3-j*6,.14+j*.34,purple,sin(j*pi)*.6,pi/2,0,0,'cut');f.link([-2,.09,3-j*6],[2,.09,3-j*6],.009,amber,sin(j*pi)*.47)}
   break
  }
  let n=key==='dash'?3:1,j=(u*n)%1;
  let w=W(j,.1,.84,.19),dir=n===1?1:Math.floor(u*3)%2?-1:1;
  let x=shift(dir*(ease((j-.19)/.48)-.5)*2.7*W(j,.0,.99,.18));R.position.x+=x;R.rotation.z=-dir*.32*w;B.rotation.x+=.63*w;B.scale.y*=1-.47*w;charge(w*2);
  for(let i=0;i<3;i++){
   let s=x-dir*(i+1)*.72;
   if(solo&&w>.08)f.ghost(i===0?'last':i===1?'after':'zenith',i,s,.03,-.15*i,1,.26,c,.26*w/(i+1),t);
   for(let m=0;m<6;m++){let y=.7+phase(m+3*i)*1.81;f.link([s-dir*1.5,y,0],[x,y+.04,.27],.01+phase(m)*.015,m%2?c:white,w*.55)}
  }
  f.light(x,1.5,.61,w*3,c,w);f.burst(x,1,.25,1.7,c,(j-.67)*3);break
 }
 case 'combo':case 'stream':{
  let held=key==='stream',n=held?1:h?4:5,i=opts.hit??Math.min(n-1,Math.floor(u*n)),q=opts.hit!=null?u:Math.min(.999,u*n-i);
  let s=i%2?-1:1,k=held?a:W(q,0,.93,.31),force=held?a:sin(pi*ease((q-.16)/.73));
  if(!h){
   let hand=i%2?L:A;
   B.rotation.y+=s*(k*.32-.16*sin(tau*q));B.rotation.x+=k*.13;H.rotation.x-=k*.12;
   if(i===2||held||i===4){L.rotation.x+=1.39*k;A.rotation.x+=1.48*k}else hand.rotation.x+=1.63*k;
   hand.position.z+=.58*k;
   if(i===2)B.position.y+=k*.64;
   if(i===3){R.position.y+=1.2*W(q,0,.61,.27);R.rotation.y+=tau*ease(q/.62);f.burst(0,.2,.6,2.76,c,(q-.47)*2)}
   if(i===4){arms(.43*k);f.burst(0,1.45,1.1,3.5,amber,(q-.32)*1.5,86);charge(k*1.6)}
   if(held){
    for(let j=0;j<16;j++){let z=(t*1.8+j/16)%1,x=cos(z*8+j*pi)*.91*(1-z);
     f.spark(x,1.48+sin(z*9+j*pi)*.24,1+3.1*z,.124*k,j%2?c:white,t,.28*k)}
    for(let i of [-1,1])f.light(i*.86,1.48,1.2,1.4*k,c,.7)
   }else{f.light(s*.95,1.48,1.46,1.92*force,c,.82);f.ring(s*.95,1.53,1.46,force*.68,c,force,.16,0,t,'rim');f.burst(s*.94,1.55,1.6,1.32,c,(q-.32)*1.6,21)}
  }else{
   const m=held?ease((u-.09)/.61):ease((q-.12)/.54);
   B.rotation.y+=s*(.41-m)*.86*k;L.rotation.y+=k*.89;L.rotation.z-=k*.36;
   S.rotation.z+=s*(.63-m)*1.68*k;wings(k*.5);r.eye(1-.47*k,1+k);
   const radius=(held?(solo?4.65:2.2):solo?2.49:1.9),theta=s*(m*3.2-1.54),z=.99;
   const fade=(held?a:W(q,.09,.94,.16))*(solo?1:.6);
   for(let j=0;j<(held?2:1);j++)f.ring(0,1.62,z+j*.03,radius-j*.094,j===0?amber:i===3?purple:pink,fade*(.28-j*.09),1.16,s*.24,theta-1.26,j===0?'cut':'rim');
   const edge=[sin(theta)*radius,1.6+cos(theta)*.65,cos(theta)*1.34+.72];
   f.link([-1,1.88,.61],edge,.052,purple,fade);f.light(...edge,2,pink,fade);if(i===2)f.fissure(.14,1.66,1.62,3.82,i===3?purple:amber,fade,s*1.04)
  }break
 }
 case 'well':case 'collapse':case 'veil':{
  let j=ease(u/.32)*ease((1-u)/.22),z=h?.67:1.29;
  if(h){wings(.99*j);arms(.49*j);r.heart.scale.multiplyScalar(1+.81*j);r.eye(1-j*.35,1+j)}
  else{L.rotation.x+=1.33*j;A.rotation.x+=1.12*j;B.rotation.y-=.29*j}
  if(key==='veil'){
   for(let i=0;i<11;i++){let a=i*tau/11+t*2;f.spark(1.96*sin(a),1.75+.47*sin(2*a),1.96*cos(a),.086*j,amber,a,.18*j)}
   f.ring(0,1.69,0,2,purple,j,1.48,.23,t);break
  }
  if(mode===1&&!h){f.galaxy(0,1.42,z,j*1.54,c,t);f.mesh('ball',blue,0,1.6,0,2.1*j,2.1*j,2.1*j,.085*j)}
  else f.singularity(0,1.63,z,j*(h?solo?1.06:.6:.75),c,t,j);
  for(let i=0;i<38;i++){let k=(u*2.6+i/38)%1,r=3.5*(1-k),a=i*2.4+k*2;f.spark(sin(a)*r,1.62+(phase(i)-.5)*r,cos(a)*r+z,.062*j,i%3?c:white,a,.16*j)}
  f.burst(0,1.52,z,3.84,c,(u-.77)*4);break}
 case 'forge':{
  let j=W(u,.04,.96,.14),swing=ease((u-.44)/.31);
  A.rotation.x+=j*(1.74-swing*.86);B.rotation.y+=j*(.53-swing*1.09);
  f.weapon(mode,1.11,1.55,1.12,j*.95,mode===2?1.17:-.51+1.87*swing,c);
  if(mode===0)f.ring(0,1.44,1,2.29,amber,W(u,.43,.82),1.22,-.25,2*swing,'cut');
  if(mode===1)f.burst(1.89,.56,1.09,2.92,blue,(u-.57)*2.32);
  if(mode===2){let l=W(u,.52,.94);f.link([1.24,1.5,1],[5,2.95,1.5],.18*l,blue,l);f.light(2.27,2,1.12,2*l,white,l)}
  break}
 case 'lift':{
  const j=W(u,.01,.83,.15);arms(1.85*j);B.position.y+=.44*j;
  for(let i=0;i<14;i++){let t=i*2.4,k=phase(i);f.mesh('star',i%2?c:white,2*sin(t),j*(1.62+k*1.72),2*cos(t),.084,.27,.1,j*.76,t+u*7,t*u*2)}
  for(let i=0;i<4;i++)f.ring(0,(i*.82+.12)*j,1e-3,2.28-.09*i,c,j*.61,1.57,0,t+i,'cut');
  f.burst(0,.13,0,3.51,c,(u-.766)*4.33);break}
 case 'ascend':case 'true':case 'promise':case 'second':{
  const low=key==='promise'||key==='second',j=ease((u-.38)/.32),k=low?W(u,0,.62,.27):0;
  H.rotation.x+=k*.68;B.rotation.x+=.29*k;arms(.82*j*a);charge(j*a*1.22);
  if(h){wings(j*1.55*a);r.eye(.62,1.73,1.4);H.position.y+=.14*a}
  else{
   C.rotation.z+=k*.51;C.position.y+=a*(.81*j-.23*k);
   if(low){flash(k*(.17+.19*sin(u*29)));L.rotation.x+=.95*k;A.rotation.x+=.76*k;
    for(let i of [-1,1])flare(i*1.11,1.31,1.02,.45+1.1*j*a,i<0?purple:blue)}
  }
  for(let i=0;i<4;i++){let g=(u*2+i*.25)%1;f.ring(0,g*3.66,0,(1+g)*a,c,a*(1-g),1.57,.16,i+t,'cut')}
  f.burst(0,1.81,0,3,c,(u-.53)*2.31);break}
 case 'ultimate':case 'beyond':case 'bang':case 'end':{
  const fin=key==='bang'||key==='end',j=W(u,0,.93,.21),k=ease((u-.39)/.32);
  if(h){
   wings(j*1.33);A.rotation.z+=1.86*j;A.rotation.x+=.32*j;H.rotation.x-=.21*j;r.eye(.83,1.4,.94*j);
   if(fin&&!solo){f.ring(0,1.68,.72,2.23*(1-k)+.15,pink,j,1.55,.2,t*8,'rim');charge(1.6*a);f.light(0,1.45,.69,3.2,white,j*.8)}
   else if(fin){f.singularity(0,1.9,-.63,j*(.28+2.15*k),pink,t,j);split(ease((u-.6)/.31)*.26);r.u.erase.value=ease((u-.68)/.3)}
   else for(let i=0;i<12;i++){const a=i*pi/6;if(!solo){f.link([0,1.65,0],[3.7*sin(a),1.64,3.7*cos(a)],.025,blue,j);continue}f.fissure(sin(a)*2,1.62+.73*cos(a*3),cos(a)*2,1.96,i%2?white:purple,W(u,i*.047,.91,.07)*.8,a*2)}
   f.burst(0,1.73,0,4,white,(u-.84)*6,94)
  }else{
   charge(j*1.38);H.rotation.x+=.24*p;B.position.y+=j*.49;
   A.rotation.x+=j*1.51;L.rotation.x+=j*1.46;
   let y=2.10+.7*(1-k);
   if(key==='ultimate'){
    C.position.y+=W(u,0,.77,.2)*(1-k*2.31);C.position.z+=1.34*W(u,.18,.75,.16);C.rotation.y+=tau*k;
    arms(-j*.42);for(let i=0;i<3;i++){let a=i*tau/3+t*2.7;f.weapon(i,1.94*cos(a),1.56+sin(2*a)*.49,1.37*sin(a),.65*W(u,.43,1),a,hues[i])}
    flare(0,y,1.42,j*2,amber)
   }else if(!fin){
    f.galaxy(1.04,2.13,1.3,Math.max(.02,(3.54-2.8*k)*j),purple,t,j,340);
    f.ring(1.04,2.13,1.3,.79*j,blue,j,1.02,.44,t);
    A.rotation.z-=.32*k
   }else{
    let x=ease(u/.45);arms(-.43*j+1.74*k*a);flare(0,1.94,1.33,(.38+x)*j,white);
    f.burst(0,2,1.21,5.4,amber,(u-.43)*1.78,220);f.burst(0,2,1.2,3.9,blue,(u-.52)*2.07,85)
   }
   if(key!=='bang')f.burst(0,y,1.14,3.78,c,(u-.69)*3,105)
  }break}
 case 'erase':case 'borrow':case 'rewind':case 'edict':case 'override':{
  let opt=opts.variant||0,back=key==='rewind'||key==='edict'&&opt===3,inv=key==='override',x=1.65;
  A.rotation.z+=a*1.26;S.rotation.z-=a*.51;B.rotation.y+=a*.23;wings(a*.55);charge(a*.66);
  let tone=back?blue:inv?amber:purple;
  if(back){
   f.ring(0,1.8,-.55,2.08,blue,a,0);for(let j=0;j<12;j++){let d=j*pi/6;f.link([1.8*sin(d),1.8+1.8*cos(d),-.49],[2*sin(d),1.8+2*cos(d),-.49],.023,white,a)}
   f.link([0,1.8,-.45],[-1.85*sin(2*tau*u),1.8+1.85*cos(2*tau*u),-.45],.044,blue,a);
   R.position.x-=shift(a*sin(u*6));if(solo)f.ghost('hush',0,-1.58*sin(u*6+.66),0,-.5,1,.1,blue,.11*a,t);
  }else if(key==='erase'||key==='borrow'){
   let s=W(u,.01,.99,.13),y=1.43;
   f.fissure(x,y,.92,3*s,pink,s);
   if(key==='erase'){f.singularity(x,y,1,.67*s,purple,t,s);if(solo){let q=1-W(u,.03,.97,.16);f.ghost('last',1,x,.12,1.36,.55*q,0,amber,.47*q,t)}}
   else {f.galaxy(x*(1-u),y,1,.9*a,amber,-t,a);if(solo)f.ghost('zenith',1,x,.23,.76,.52,0,amber,.22*a*(1-u),t);f.link([0,1.68,.55],[x,1.55,1.04],.055*a,amber,a)}
   f.burst(x,y,1.02,2.2,tone,(u-.76)*4)
  }else{
   let n=inv?6:6;
   for(let j=0;j<n;j++){let g=j*tau/n+1.12*u;f.ring(2*sin(g),1.85+1.68*cos(g),.15,j===opt?.47:.26,j===opt?white:tone,a,0,0,-u*3,'rim')}
   if(opt===0)for(let j=0;j<28;j++)f.spark(phase(j)*4-2,3.75*(1-(u*3+phase(j*4))%1),.95,.045*a,tone,0,.29*a);
   if(opt===1)f.ring(0,1.66,.25,2.39,blue,a,.51,.14,-u*tau*2,'cut');
   if(opt===2&&solo)for(let i of [-1,1])f.ghost('hush',i,i*1.8*a,.15,-.4,.76,0,tone,.23*a,t);
   if(opt===3)for(let i=0;i<100;i++){let k=i*2.4+u*3,y=.52+phase(i)*2.72;f.spark(2.45*sin(k),y,1.58*cos(k),.078*a,purple,k)}
   if(opt===4&&inv)R.rotation.z+=tau*ease(u);
   if(opt===5){R.scale.multiplyScalar(1+.32*a);f.singularity(0,1.62,.7,.72*a,pink,t,a)}
  }break}
 case 'win':
  if(h){
   let k=ease((u-.14)/.55);H.rotation.y=.76*(1-k);wings(.68*p);r.eye(1-.66*k,1.6);r.heart.scale.multiplyScalar(1+1.65*k);
   f.singularity(0,1.57,.83,k*.96,purple,t,k);f.galaxy(0,1.59,.7,(1-u)*3,pink,t,a)
  }else{
   let k=ease((u-.28)/.43),y=4.61-2.64*ease(u/.31)+1.56*k;A.rotation.x+=1.56*a;A.rotation.z-=k*.67*a;
   C.position.y+=.25*p;H.rotation.x-=.22*p;R.position.y+=2*ease((u-.74)/.26);
   flare(1-k,y,1-k,1.7*a,amber);f.burst(0,3.41,0,1.84,amber,(u-.63)*2.74)
  }break;
 case 'paradox':{
  const k=ease((u-.74)/.21);arms(.76*a);charge(a*1.42);B.rotation.y+=h?-.37:.37;
  if(h)wings(.93*a);else C.position.y+=a*.45;
  f.fissure(0,1.49,1.48,3.85,c,a*.86);f.singularity(0,1.56,1.45,.45*a,amber,t,a);
  f.burst(0,1.6,1.64,5,white,(u-.87)*7,140);break}
 }
}
