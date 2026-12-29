// The Hush's space. Wherever he goes the arena is a map floating in deep space, and the ground near him turns to glass.
// Grown from Galactic Ali's look: same sky, same bent gravity grid, in the colours of the eclipse.
import * as THREE from '../lib/three.module.min.js';
const V4=(...a)=>new THREE.Vector4(...a);
export let SPACE_ON=false;
function paint(){
 const N=256,rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(4711),grid=n=>Float32Array.from({length:n*n},rnd);
 const oct=[4,8,16,32,64].map(n=>[[n,grid(n)],[n,grid(n)],[n,grid(n)]]);
 const at=([n,g],x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i%n,b=(i+1)%n,c=j%n*n,d=(j+1)%n*n;return(g[a+c]*(1-u)+g[b+c]*u)*(1-v)+(g[a+d]*(1-u)+g[b+d]*u)*v};
 const f=(k,x,y)=>{let s=0,w=.5;for(const o of oct){s+=at(o[k],x,y)*w;w*=.5}return s/.97};
 const S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},D=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,a=f(0,x,y),b=f(1,x,y),c=f(2,x,y),fil=1-Math.min(1,Math.abs(a-b)*7),v=S(.42,.72,a),m=S(.46,.74,b),t=S(.5,.76,c),o=(j*N+i)*4;
  D[o]=255*Math.min(1,.030+.42*v+.80*m*m+.30*fil*fil*m+.10*t);D[o+1]=255*Math.min(1,.018+.09*v+.16*m+.50*t*t+.30*fil*fil*t);D[o+2]=255*Math.min(1,.085+.72*v+.42*m+.62*t+.15*fil*fil);D[o+3]=255*a}
 const M=512,E=new Uint8Array(M*M*4),dot=(x,y,r,k,tint)=>{for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){const q=Math.max(0,1-Math.hypot(i,j)/(r+.3)),o=(((y+j+M)%M)*M+(x+i+M)%M)*4;for(let c=0;c<3;c++)E[o+c]=Math.min(255,E[o+c]+255*k*q*q*tint[c])}};
 const tints=[[1,1,1],[.65,.85,1],[1,.82,.6],[.95,.7,1]];for(let i=0;i<620;i++){const u=rnd();dot(rnd()*M|0,rnd()*M|0,u<.72?1:u<.95?1.8:3.2,.45+rnd()*.55,tints[rnd()*4|0])}
 const tx=(d,n)=>{const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
 return [tx(D,N),tx(E,M)]
}
// one set of values shared by every material
export const CU={uNeb:{value:null},uStar:{value:null},uCT:{value:0},uAli:{value:V4(0,0,0,0)},uRip:{value:[V4(),V4(),V4()]}};
function wake(){if(!CU.uNeb.value)[CU.uNeb.value,CU.uStar.value]=paint()}
export function spaceOn(v){if(v)wake();SPACE_ON=!!v;globalThis.document?.body?.classList.toggle('cosmic',!!v)}
export const SPACE=`
uniform sampler2D uNeb,uStar;uniform float uCT;
vec3 space(vec2 u){vec4 a=texture2D(uNeb,u+vec2(uCT*.006,-uCT*.004));vec3 b=texture2D(uNeb,u*.47+(a.a-.5)*.16-vec2(uCT*.004,0.)).rgb;
 vec3 s=texture2D(uStar,u*1.7).rgb+texture2D(uStar,u.yx*.9+.37).rgb*(.6+.4*sin(uCT*2.4+a.a*60.));
 vec3 c=a.rgb*.72+b*.62;float L=dot(c,vec3(.4,.3,.3));c=mix(vec3(L),c,.72)*vec3(.92,.86,.98);c=c*c*c*vec3(.42,.5,.44)+c*vec3(.05,.045,.085)+vec3(.008,.006,.026);return c+s*.9;}
`;
// near him the ground turns to glass over deep space, with a bent gravity grid
export const WORLD_PARS='uniform vec4 uAli,uRip[3];';
export const WORLD=`
if(uAli.w>0.){vec3 wp=cameraPosition-vE;vec2 to=wp.xz-uAli.xy;float r=length(to);
 float edgeN=texture2D(uNeb,wp.xz*.045+uCT*.01).a-.5,in1=uAli.z+edgeN*4.-r,m=smoothstep(-.1,.7,in1)*step(.05,uAli.z),band=0.;
 for(int i=0;i<3;i++){if(uRip[i].w<=0.)continue;float d=distance(wp.xz,uRip[i].xy)-uRip[i].z;band+=exp(-d*d*(d>0.?2.2:.16))*uRip[i].w;}
 band=min(band,1.);float mm=clamp((m*(n.y>.55?.95:.42)+band*.6)*(1.-vP.z*.9),0.,.96);
 if(mm>.01){vec2 deep=wp.xz-vE.xz/max(vE.y,2.)*9.;vec3 s=space(deep*.028);
  vec2 q=wp.xz+to/max(r,.5)*(3.2/(.55+r*.42));vec2 gr=abs(fract(q*.5)-.5);float ln=smoothstep(.455,.495,max(gr.x,gr.y))*step(.55,n.y);
  vec3 hot=mix(vec3(1.,.62,.26),vec3(.62,.42,1.),smoothstep(1.,9.,r+sin(r*.55-uCT*3.)*1.6));
  s+=ln*hot*(.24+.95*exp(-r*.24)+band*.7);
  s+=max(n.y,0.)*.03+edge*hot*.8;c=mix(c,s,mm);}
 float rimw=exp(-in1*in1*16.)*step(.05,uAli.z);c+=rimw*mix(vec3(1.,.6,.28),vec3(.7,.45,1.),clamp(edgeN*2.+.5,0.,1.))*.75+band*band*(1.-vP.z)*vec3(.2,.1,.3);
}`;
// trees lose their gravity near him and hop when a wave passes
export const FLOAT=`
if(uAli.w>0.&&uSway>0.){vec2 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz;float r=distance(o,uAli.xy),f=smoothstep(uAli.z+3.,uAli.z*.35,r)*step(.05,uAli.z),y=f*(1.7+.5*sin(uCT*1.7+o.x));
 for(int i=0;i<3;i++){float d=distance(o,uRip[i].xy)-uRip[i].z;y+=exp(-d*d*.12)*uRip[i].w*1.6;}
 float a=f*.32*sin(uCT*1.1+o.y),h=p.y-instanceMatrix[3].y;p.x+=h*a;p.z+=h*a*.6;p.y+=y;}`;
// ringed planets and black holes far below the islands
function sky(){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const m=new THREE.ShaderMaterial({depthWrite:false,depthTest:true,uniforms:{...CU,uInv:{value:new THREE.Matrix4()},uAmp:{value:0}},
  vertexShader:'uniform mat4 uInv;varying vec3 d;void main(){vec4 q=uInv*vec4(position.xy,1.,1.);d=q.xyz/q.w-cameraPosition;gl_Position=vec4(position.xy,.99999,1.);}',
  fragmentShader:`uniform float uAmp;varying vec3 d;`+SPACE+`
  float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  void main(){vec3 r=normalize(d);float t=(cameraPosition.y+46.)/max(-r.y,.12);vec2 w=cameraPosition.xz+r.xz*t;
   const float C=46.;vec2 id=floor(w/C),o=(id+.5)*C+(vec2(h1(id),h1(id+7.))-.5)*14.,q=w-o;float k=h1(id+3.),l=length(q);vec3 c;
   if(k<.42){
    float R=5.2+k*4.;vec2 b=w-q/max(l,.1)*R*R*1.5/max(l,1.)*smoothstep(23.,8.,l);c=space(b*.0105)*1.05;
    vec2 e=vec2(q.x*.94+q.y*.34,(q.y*.94-q.x*.34)*2.3);float el=length(e),a=atan(e.y,e.x);
    float tex=texture2D(uNeb,vec2(a*.4775+uCT*.05,el*.035)).a;float disc=smoothstep(R*2.7,R*1.5,el)*smoothstep(R*1.02,R*1.25,el)*(.35+1.5*smoothstep(.3,.75,tex));
    c*=smoothstep(R*.92,R*1.12,l);c+=exp(-pow((l-R*1.08)*1.9,2.))*vec3(1.,.86,.62)*1.3;
    float front=step(0.,e.y)+step(R,l);c+=min(front,1.)*disc*mix(vec3(1.,.38,.10),vec3(1.,.92,.7),smoothstep(R*2.4,R*1.1,el))*(1.+.45*cos(a));
   }else{c=space(w*.0105)*1.05;
    if(k<.8){float R=3.6+h1(id+5.)*4.2;vec3 A=k<.55?vec3(.98,.55,.28):k<.68?vec3(.25,.72,.95):vec3(.78,.35,.92);
     if(l<R){vec2 p=q/R;float z=sqrt(max(0.,1.-dot(p,p)));vec3 nn=vec3(p.x,z,p.y);float li=max(dot(nn,normalize(vec3(-.65,.5,-.45))),0.);float tx=texture2D(uNeb,vec2(p.x*.12+p.y*.05+uCT*.006,p.y*.55+p.x*.12+k)).a;
      c=A*(.55+1.1*tx)*(.07+1.15*li)+A*pow(1.-z,3.)*.8;}
     else c+=A*exp(-(l-R)*1.1)*.45;
     if(k>.62){vec2 e=vec2(q.x*.9+q.y*.43,(q.y*.9-q.x*.43)*3.1);float el=length(e)/R;if(el>1.35&&el<2.25&&(l>R||e.y>0.))c=mix(c,mix(A,vec3(1.),.5)*(.55+.45*sin(el*38.)),.62*smoothstep(1.35,1.45,el)*smoothstep(2.25,2.1,el));}}
   }
   gl_FragColor=vec4(c*(.92+.35*uAmp),1.);}`});
 const s=new THREE.Mesh(g,m);s.frustumCulled=false;s.renderOrder=3;s.onBeforeRender=(r,sc,cam)=>m.uniforms.uInv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);return s
}
// turns a finished map into a map in space
export function toSpace(W,setV,far=true){
 const s=far?W.sky=sky():null;if(s)W.g.add(s);W.fog='#1b1140';
 W.g.traverse(o=>{if(o.userData.cloud){o.visible=false;return}const m=o.material,u=m?.uniforms;if(!u||o===s)return;
  if(u.uTint&&!m.userData.sp){m.userData.sp=1;setV(u.uTint,[.4,.34,.66])}
  if(u.uD&&u.uE){Object.assign(u,CU);const i=m.fragmentShader.lastIndexOf('}');m.fragmentShader=SPACE+m.fragmentShader.slice(0,i)+';{vec3 v=cameraPosition-w;vec2 q=w.xz-v.xz/max(v.y,2.)*22.;vec3 b=gl_FragColor.rgb;float fo=smoothstep(.62,.95,dot(b,vec3(.33)));gl_FragColor.rgb=space(q*.016)*1.05+b*vec3(.05,.10,.16)+fo*vec3(.35,.75,1.);}}';m.needsUpdate=true}});return W
}
// how far space reaches out from him, and the waves he sends through it
export class Reality{
 constructor(){this.R=0;this.rip=[];CU.uAli.value.set(0,0,0,1);for(const v of CU.uRip.value)v.set(0,0,0,0)}
 wave(x,z,k=1){this.rip.unshift({x,z,r:.5,k});this.rip.length=Math.min(3,this.rip.length)}
 tick(dt,want,x,z){
  this.R+=(want-this.R)*(1-Math.exp(-(want>this.R?want>30?1.9:4:2.6)*dt));CU.uAli.value.set(x,z,this.R,1);
  for(const q of this.rip){q.r+=dt*(q.k>1?34:25);q.k*=Math.exp(-dt*(q.k>1?1.1:2.6));if(q.k<.03)q.k=0}
  CU.uRip.value.forEach((v,i)=>{const q=this.rip[i];if(q)v.set(q.x,q.z,q.r,Math.min(1,q.k));else v.w=0})
 }
 dispose(){CU.uAli.value.set(0,0,0,0);for(const v of CU.uRip.value)v.w=0}
}
