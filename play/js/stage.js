import {renderer} from './soft.js';
import {SPACE_ON} from './space.js';
// The camera, renderer, shadows and the 2D label layer drawn above the 3D view.
import {THREE,SUN,hex,tickMaterials} from './engine.js';
const v=new THREE.Vector3();
export class Stage{
  constructor(canvas,overlay){this.canvas=canvas;this.ov=overlay;this.cx=overlay.getContext('2d');
    this.r=renderer({canvas,antialias:devicePixelRatio<2.5,powerPreference:'high-performance'});this.r.outputColorSpace=THREE.LinearSRGBColorSpace;this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(40,1,.5,520);this.L=new THREE.DirectionalLight(0xffffff,1);this.L.castShadow=true;this.L.shadow.normalBias=.05;this.L.shadow.bias=-.0007;this.scene.add(this.L,this.L.target);
    this.focus=new THREE.Vector3();this.look=new THREE.Vector3();this.shk=0;this.yaw=0;this.pitch=.94;this.dist=24;this.fov=40;this.up=0;this.t=0;this.q=2;this.scale=1;this.slow=0;this.fps=60;this.roll=0;this.motion=true;this.setQ(2);this.resize()}
  setQ(q){this.q=q;const s=[0,1024,1536,2048][q]||1536,S=this.L.shadow;this.L.castShadow=q>0;if(S.mapSize.x!==s&&s){S.mapSize.set(s,s);S.map?.dispose();S.map=null}this.scale=q===0?.7:q===1?.85:1;this.resize(1)}
  resize(force){const w=innerWidth,h=innerHeight;if(!force&&w===this.w&&h===this.h)return;this.w=w;this.h=h;const pr=Math.min(devicePixelRatio||1,this.q>1?2:1.5)*this.scale;this.r.setPixelRatio(pr);this.r.setSize(w,h,false);this.dpr=Math.min(devicePixelRatio||1,2);this.ov.width=w*this.dpr;this.ov.height=h*this.dpr;this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  world(W){if(this.W)this.scene.remove(this.W.g);this.W=W;if(!W)return;this.scene.add(W.g);this.scene.background=W.bg;this.scene.fog=new THREE.Fog(new THREE.Color().setRGB(...hex(W.fog)),60,170)}
  shake(a){if(this.motion)this.shk=Math.min(1,this.shk+a)}
  get portrait(){return this.h>this.w*1.05}
  // place the camera around focus: yaw, pitch, dist
  place(dt,shadow=17){const c=this.cam,p=this.pitch,d=this.dist;this.shk=Math.max(0,this.shk-dt*2.6);const s=this.shk*this.shk*.7,t=this.t;
    c.position.set(this.focus.x+Math.sin(this.yaw)*Math.cos(p)*d,this.focus.y+Math.sin(p)*d,this.focus.z+Math.cos(this.yaw)*Math.cos(p)*d);
    c.position.x+=Math.sin(t*61)*s;c.position.y+=Math.sin(t*73+1)*s;c.position.z+=Math.sin(t*67+2)*s;v.copy(this.focus);v.y+=this.up;c.lookAt(v);if(this.roll)c.rotateZ(this.roll);
    if(c.fov!==this.fov){c.fov=this.fov;c.updateProjectionMatrix()}
    if(this.scene.fog){this.scene.fog.near=d+42;this.scene.fog.far=d+165}
    const S=this.L.shadow.camera,e=shadow;if(this.L.castShadow){if(S.right!==e){S.left=S.bottom=-e;S.right=S.top=e;S.near=1;S.far=130;S.updateProjectionMatrix()}const g=e*2/this.L.shadow.mapSize.x*4,fx=Math.round((this.focus.x-Math.sin(this.yaw)*e*.18)/g)*g,fz=Math.round((this.focus.z-Math.cos(this.yaw)*e*.18)/g)*g;this.L.target.position.set(fx,0,fz);this.L.position.set(fx,0,fz).addScaledVector(SUN,70)}}
  render(dt){this.t+=dt;tickMaterials(this.t);this.r.render(this.scene,this.cam);
    // drop resolution a notch if the device struggles
    if(dt>0){this.fps+=((1/Math.max(dt,.004))-this.fps)*.03;if(this.auto!==false){if(this.fps<38){this.slow+=dt;if(this.slow>2.5){this.slow=0;if(this.scale>.62){this.scale-=.13;this.resize(1)}else if(this.q>1&&!this.dropped){this.dropped=1;this.L.shadow.mapSize.set(1024,1024);this.L.shadow.map?.dispose();this.L.shadow.map=null}}}else this.slow=0}}}
  // world to screen, in CSS pixels
  proj(x,y,z){v.set(x,y,z).project(this.cam);return{x:(v.x*.5+.5)*this.w,y:(-v.y*.5+.5)*this.h,on:v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.2,z:v.z}}
  // name tags are only for matches; hiding the layer also hides a last frame that some browsers keep after a clear
  labels(on){this.ov.style.visibility=on?'visible':'hidden'}
  begin(){const c=this.cx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);return c}
  dir(sx,sy){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);return[c*sx+s*sy,-s*sx+c*sy]}
}
export const FONT='"Archivo","Arial Black",system-ui,sans-serif';
export const FAR='"Oxanium","Archivo",system-ui,sans-serif';
export function text(c,s,x,y,size,fill,stroke,al='center',w=800,lw){c.font=`${w} ${size}px ${SPACE_ON?FAR:FONT}`;c.textAlign=al;c.textBaseline='middle';if(stroke){c.lineJoin='round';c.lineWidth=lw||size*.24;c.strokeStyle=stroke;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)}
export function cut(c,x,y,w,h,k){c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-k);c.lineTo(x+w-k,y+h);c.lineTo(x,y+h);c.lineTo(x,y+k);c.closePath()}
