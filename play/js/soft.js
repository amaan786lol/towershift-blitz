// A CPU path for the same animated models on devices without a WebGL 2 context.
// Project the posed vertices once per rigid part, then shade visible triangles.
import {THREE as T} from './engine.js';
const m=new T.Matrix4(),mv=new T.Matrix4(),mat=new T.Matrix4(),proj=new T.Matrix4(),v=new T.Vector3(),nrm=new T.Matrix3();
const textures=new WeakMap(),cache=new WeakMap();
const css=c=>'rgb('+((255*c.r)|0)+','+((255*c.g)|0)+','+((255*c.b)|0)+')';
function tex(m){
 const img=m.map?.image;if(!img?.width)return null;
 if(!textures.has(img)){
  let can=document.createElement('canvas'),w=can.width=img.width,h=can.height=img.height,ctx=can.getContext('2d');
  ctx.drawImage(img,0,0);textures.set(img,{w,h,p:ctx.getImageData(0,0,w,h).data})
 }return textures.get(img)
}
export class Software {
 constructor({canvas}){
  this.domElement=canvas;this.c=canvas.getContext('2d',{alpha:true});this.shadowMap={};this.ratio=1;
  this.pix=new Float32Array(8*1000);this.software=true
 }
 setPixelRatio(s){this.ratio=s}
 setSize(width,height){
  let r=Math.min(this.ratio,Math.sqrt(620000/(width*height)));
  const w=this.w=this.domElement.width=Math.max(1,Math.round(width*r)),h=this.h=this.domElement.height=Math.max(1,Math.round(height*r));
  this.src=this.c.createImageData(w,h);this.z=new Float32Array(w*h);
  this.buff=document.createElement('canvas');this.buff.width=w;this.buff.height=h;this.out=this.buff.getContext('2d')
 }
 dispose(){}
 forceContextLoss(){}
 screen(x,y,z){v.set(x,y,z).applyMatrix4(proj);return [(1+v.x)*.5*this.w,(1-v.y)*.5*this.h]}
 render(scene,cam){
  this.camera=cam;let c=this.c,w=this.w,h=this.h;
  scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  this.mag=cam.projectionMatrix.elements[5]*h*.5;
  this.z.fill(Infinity);this.src.data.fill(0);c.clearRect(0,0,w,h);
  let fx=[],stars=[],actors=[],plate=[],dust=[];
  if(this.match){
   const view=this.match.V;this.floor(view);view.magic?.f.g.traverseVisible(o=>this.collect(o,actors,fx,dust,plate,stars));
   for(let a of [...view.T,...view.H])if(a.g.visible){
    v.setFromMatrixPosition(a.g.matrixWorld).applyMatrix4(proj);
    if(Math.abs(v.x)>1.4||Math.abs(v.y)>1.5||v.z>1)continue;
    a.g.traverseVisible(o=>this.collect(o,actors,fx,dust,plate,stars))
   }
  }else scene.traverseVisible(o=>this.collect(o,actors,fx,dust,plate,stars));
  for(let o of stars)this.points(o);
  for(let o of plate)this.triangles(o,1);
  actors.sort((a,b)=>a.renderOrder-b.renderOrder);
  for(let o of actors)this.triangles(o,0);
  fx.sort((a,b)=>a.renderOrder-b.renderOrder);
  for(let o of fx)if(!o.isSprite)this.triangles(o,2);
  this.out.putImageData(this.src,0,0);c.drawImage(this.buff,0,0);
  c.save();c.globalCompositeOperation='lighter';
  for(let o of fx)if(o.isSprite){
   v.setFromMatrixPosition(o.matrixWorld);const z=-v.clone().applyMatrix4(cam.matrixWorldInverse).z;
   if(z<.1)continue;
   let [x,y]=this.screen(v.x,v.y,v.z),r= Math.abs(o.scale.x*this.mag/z)*.5;
   if(!(r>.1))continue;
   const a=o.material,grad=c.createRadialGradient(x,y,0,x,y,r);
   for(let [f,l] of [[0,1],[.09,.75],[.26,.28],[.56,.08],[1,0]])grad.addColorStop(f,'rgba('+[a.color.r*255,a.color.g*255,a.color.b*255,l*a.opacity].join(',')+')');
   c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let o of dust)this.sparks(o,cam);c.restore()
 }
 collect(o,actors,fx,dust,plate,stars){
  if(o.userData.gl)return;
  if(o.isPoints)stars.push(o);
  else if(o.isInstancedMesh)dust.push(o);
  else if(o.isSprite)fx.push(o);
  else if(o.isMesh&&o.material.visible!==false){
   if(o.geometry.attributes.pigment||o.geometry.attributes.acol||o.material.map)actors.push(o);
   else if(o.renderOrder>=2)fx.push(o);else if(!this.match)plate.push(o)
  }
 }
 points(o){
  const c=this.c,a=o.geometry.attributes.position.array;
  m.multiplyMatrices(proj,o.matrixWorld);c.fillStyle='#cce6ff';
  for(let i=0;i<a.length;i+=3){
   v.fromArray(a,i).applyMatrix4(m);if(v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
   const s=.54+i%5*.27;c.globalAlpha=.36+(i%9)*.06;c.fillRect((v.x+1)*this.w*.5,(1-v.y)*this.h*.5,s,s)
  }c.globalAlpha=1
 }
 sparks(o,cam){
  if(!o.count||!o.instanceColor)return;
  let c=this.c,C=new T.Color(),b=new T.Vector3();mat.multiplyMatrices(proj,o.matrixWorld);
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);v.setFromMatrixPosition(m);const e=m.elements;
   b.set(v.x+e[4],v.y+e[5],v.z+e[6]).applyMatrix4(mat);v.applyMatrix4(mat);
   if(v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1)continue;
   let x=(v.x+1)*this.w*.5,y=(1-v.y)*this.h*.5,dx=(b.x-v.x)*this.w*.5,dy=(v.y-b.y)*this.h*.5;
   const size=Math.max(1,Math.hypot(e[0],e[1],e[2])*this.mag*(1-v.z)/(cam.near*2));
   o.getColorAt(i,C);c.fillStyle=css(C);c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+size,y);c.lineTo(x+dx,y+dy);c.lineTo(x-size,y);c.fill();c.fillRect(x-size*.47,y-size*.47,size,size)
  }
 }
 triangles(o,layer){
  const g=o.geometry,a=g.attributes,P=a.position,attr=a.pigment,legacy=a.acol,material=o.material,U=material.uniforms,n=P.count,ix=g.index?.array;
  if(n*8>this.pix.length)this.pix=new Float32Array(n*8);
  const data=this.pix,w=this.w,h=this.h,tx=material.map?tex(material):null;if(material.map&&!tx)return;
  const C=material.color,ghost=U?.ghost?.value||0,opacity=U?.alpha?.value??U?.uAlpha?.value??material.opacity;
  if(opacity<.005)return;
  const tint=U?.tint?.value,charge=U?.charge?.value||0,flash=U?.flash?.value||U?.uFlash?.value||0,erase=U?.erase?.value||0;
  const bone=U?.uB?.value;
  m.multiplyMatrices(proj,o.matrixWorld);mv.multiplyMatrices(this.camera.matrixWorldInverse,o.matrixWorld);nrm.getNormalMatrix(mv);
  let e=m.elements,N=nrm.elements,norm=a.normal;
  let old=cache.get(g);
  if(legacy&&!old){
   old=new Float32Array(n*8);
   for(let j=0;j<n;j++){let i=j*8;
    old[i]=norm.getX(j);old[i+1]=norm.getY(j);old[i+2]=norm.getZ(j);old[i+3]=legacy.getX(j);old[i+4]=legacy.getY(j);old[i+5]=legacy.getZ(j);old[i+6]=legacy.getW(j);old[i+7]=Math.round(a.aext.getW(j)*255)
   }cache.set(g,old)
  }
  for(let j=0,i=0;j<n;j++,i+=8){
   let x=P.getX(j),y=P.getY(j),z=P.getZ(j);
   if(old&&bone&&bone[old[i+7]]){const b=bone[old[i+7]].elements,ox=x,oy=y;
    x=b[0]*ox+b[4]*oy+b[8]*z+b[12];y=b[1]*ox+b[5]*oy+b[9]*z+b[13];z=b[2]*ox+b[6]*oy+b[10]*z+b[14]}
   let d=e[3]*x+e[7]*y+e[11]*z+e[15];
   data[i]=(1+(e[0]*x+e[4]*y+e[8]*z+e[12])/d)*w*.5;
   data[i+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])/d)*h*.5;
   data[i+2]=d;
   if(erase>0&&((y*.25+1.1)%1)*.76+.24*((j%19)/19)<erase)data[i+2]=-1;
   if(tx){data[i+6]=a.uv.getX(j);data[i+7]=1-a.uv.getY(j)}
   if(!old&&!attr){data[i+3]=C.r*255;data[i+4]=C.g*255;data[i+5]=C.b*255;continue}
   let r=old?old[i+3]:attr.array[4*j],b=old?old[i+5]:attr.array[4*j+2],green=old?old[i+4]:attr.array[4*j+1];
   if(old&&old[i+6]>.75&&U.uPaintOn?.value){
    const c=U.uPaint.value,f=Math.min(1.27,(r*.3+green*.55+b*.15)/Math.max(.14,U.uLum.value.x));r=c.x*f;green=c.y*f;b=c.z*f
   }
   let X=old?old[i]:norm.array[3*j],Y=old?old[i+1]:norm.array[3*j+1],Z=old?old[i+2]:norm.array[3*j+2];
   let nx=N[0]*X+N[3]*Y+N[6]*Z,ny=N[1]*X+N[4]*Y+N[7]*Z,nz=N[2]*X+N[5]*Y+N[8]*Z;
   const f=(nz<0?-1:1)/Math.sqrt(nx*nx+ny*ny+nz*nz+.00000001);nx*=f;ny*=f;nz*=f;
   const rim=(1-nz)*(1-nz)*(1-nz),lit=-.45*nx+.8*ny+.46*nz;
   let spec=Math.max(0,-.25*nx+.45*ny+.83*nz);spec*=spec;spec*=spec;spec*=spec;spec*=spec;
   let val=attr?attr.array[4*j+3]:0,k=val===1?1.34:val===3?.75+.34*lit:.64+.4*Math.max(0,lit)+.06*ny;
   let extra=spec*(val===3?.59:.13)+flash*.48;
   if(val===2){
    let q=.5+.27*Math.sin(5*x+4*y+z+U.t.value*.23)+.21*Math.sin(8*y-9*x+4*z);
    r+=.21*q;green+=q*q*.34;b+=q*.62;if(j%61===1)extra+=.36
   }
   let q=(rim+.084)*charge;
   data[i+3]=255*(ghost?tint.r*(.68+rim):k*r+extra+.24*rim+(tint?tint.r*q:0));
   data[i+4]=255*(ghost?tint.g*(.68+rim):k*green+extra+.24*rim+(tint?tint.g*q:0));
   data[i+5]=255*(ghost?tint.b*(.68+rim):k*b+(val===3?.38:1)*extra+.41*rim+(tint?tint.b*q:0))
  }
  let z=this.z,p=this.src.data,add=material.blending===T.AdditiveBlending,len=ix?ix.length:n;
  for(let j=0;j<len;j+=3){
   const i=(ix?ix[j]:j)*8,l=(ix?ix[j+1]:j+1)*8,k=(ix?ix[j+2]:j+2)*8;
   const ax=data[i],ay=data[i+1],bx=data[l],by=data[l+1],cx=data[k],cy=data[k+1];
   if(data[i+2]<.02||data[l+2]<.02||data[k+2]<.02)continue;
   const x1=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x2=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
   if(x1>x2)continue;
   const y1=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y2=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
   if(y1>y2)continue;
   let area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(area)<.0001)continue;
   if(ghost&&area>0)continue;
   const du=(by-cy)/area,dv=(cy-ay)/area;
   for(let y=y1;y<=y2;y++){
    let u=du*(x1-cx)+(cx-bx)*(y-cy)/area,t=dv*(x1-cx)+(ax-cx)*(y-cy)/area;
    for(let x=x1,at=y*w+x1;x<=x2;x++,at++,u+=du,t+=dv){
     const f=1-u-t;if(u<-.00001||f<-.00001||t<-.00001)continue;
     let depth=data[i+2]*u+data[l+2]*t+data[k+2]*f;if(depth>z[at])continue;
     let r=data[i+3]*u+data[l+3]*t+data[k+3]*f,g=data[i+4]*u+data[l+4]*t+data[k+4]*f,b=data[i+5]*u+data[l+5]*t+data[k+5]*f,a=opacity;
     if(tx){
      let txX=Math.round((tx.w-1)*(data[i+6]*u+data[l+6]*t+data[k+6]*f)),txY=Math.round((tx.h-1)*(data[i+7]*u+data[l+7]*t+data[k+7]*f)),q=(txY*tx.w+txX)*4;
      a*=tx.p[q+3]/255;if(a<.035)continue;r*=tx.p[q]/255;g*=tx.p[q+1]/255;b*=tx.p[q+2]/255
     }
     if(!add&&layer!==1)z[at]=depth;
     let idx=at*4;
     if(a>=.995&&!add){p[idx]=r;p[idx+1]=g;p[idx+2]=b;p[idx+3]=255;continue}
     let alpha=p[idx+3]/255,old=alpha*(add?1:1-a),next=Math.min(1,a+old);
     p[idx]=(p[idx]*old+r*a)/next;p[idx+1]=(p[idx+1]*old+g*a)/next;p[idx+2]=(p[idx+2]*old+b*a)/next;p[idx+3]=next*255
    }
   }
  }
 }
 floor(view){
  const s=view.S,c=this.c,w=this.w,h=this.h;
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#302a65');bg.addColorStop(1,'#687dcc');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const poly=(pts,fill,stroke='#c0f0ff',size=2)=>{
   c.beginPath();for(let pt of pts)c.lineTo(...this.screen(...pt));c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke()}
  };
  const circle=(x,z,r,y,co,edge,k=2)=>poly(Array.from({length:42},(_,i)=>[x+r*Math.cos(i*.1496),y,z+r*Math.sin(i*.1496)]),co,edge,k);
  const colours=['#ffd582','#74faff','#ff8c98'];
  if(s.domain?.inside&&view.court?.sky){
   const court=view.court,D=s.domain;
   c.drawImage(court.sky,0,0,w,h);
   const r=12*(.14+.86*court.appear);
   const p=(x,y,z)=>this.screen(x,y,z),center=p(0,0,0);
   const sx=Math.abs(p(r,0,0)[0]-center[0])/768,sy=Math.abs(p(0,0,r)[1]-p(0,0,-r)[1])/1536;
   for(let i=0;i<16;i++){
    const a=(i-7.5)*.19,x=Math.sin(a)*19,z=-Math.cos(a)*19;
    if(Math.abs(x)<5.8)continue;
    const [X,Y]=p(x,0,z),[A,B]=p(x,6+Math.sin(a)**2*6,z);
    c.lineWidth=Math.max(2,w*.019);c.strokeStyle='#281244';c.beginPath();c.moveTo(X,Y);c.lineTo(A,B);c.stroke();
    c.lineWidth=1.2;c.strokeStyle='#dfa978';c.stroke()
   }
   c.save();c.translate(...center);c.scale(sx,sy);c.beginPath();c.arc(0,0,767,0,Math.PI*2);c.clip();c.drawImage(court.floorImage,-768,-768);c.restore();
   circle(0,0,r,.02,null,'#ffc881',2.6);
   for(let i=0;i<80;i++){
    const angle=i*Math.PI/40,x=r*Math.sin(angle),z=r*Math.cos(angle);
    poly([[x,0,z],[x,2.75+Math.sin(angle*4+D.age),z]],null,z<0?'#c99bffa3':'#bc8ffb36',1.5)
   }
   for(const a of s.P)if(a.st==='alive'&&!a.erased)circle(a.x,a.z,.9,.05,'#0f072577',a===D.caster?'#fff1a2':'#ff8899');
   for(const q of s.S)circle(q.x,q.z,q.r||.25,1,colours[q.team],'white');
   return
  }
  for(let o of s.m.isles){
   const corners=Array.from({length:48},(_,i)=>{
    let a=2*Math.PI*i/48,r=o.r||o.c;
    return [o.x+Math.cos(a)*r+(o.r?0:Math.sign(Math.cos(a))*(o.w-r)),o.z+Math.sin(a)*r+(o.r?0:Math.sign(Math.sin(a))*(o.d-r))]
   });
   for(let y of [-.86,-.48,0])poly(corners.map(([x,z])=>[x,y,z]),y<0?'#313a64':'#368987',y<0?'#464780':'#9be9d2',4)
  }
  for(let [j,b] of s.m.bridges.entries()){
   if(b.sw&&s.st.br[j]<=0)continue;
   const strip=(u,d)=>[b.cx+b.ux*u-b.uz*d,.05,b.cz+b.uz*u+b.ux*d];
   poly([strip(-b.hl,-b.hw),strip(b.hl,-b.hw),strip(b.hl,b.hw),strip(-b.hl,b.hw)],b.kind==='wood'?'#bb8460':'#6473a7','#b6e5ff',3);
   for(let j=-b.hl;j<b.hl;j+=1.4)poly([strip(j,-b.hw),strip(j,b.hw)],null,'#a7c6ed77',1)
  }
  for(let t of s.T)circle(t.x,t.z,t.home?5.9:5.2,0,colours[t.own]+'22',colours[t.own],3);
  for(let o of s.m.pads)circle(o.x,o.z,1,.1,'#b571d8','#ffe3ac',3);
  s.m.gems.forEach((o,i)=>{if(!s.gem[i])circle(o.x,o.z,.42,.6,'#f787ff','#fff')});
  for(const o of s.m.deco)circle(o.x,o.z,o.r,.13,o.k==='rock'?'#495779':'#196b6d','#7ca7ab',1);
  for(let o of s.m.solids){
   if(o.k==='pillar'){
    const [x,y]=this.screen(o.x,0,o.z),[a,b]=this.screen(o.x,3.1,o.z);
    c.lineCap='round';c.lineWidth=Math.max(3,Math.abs(this.screen(o.x+o.r,0,o.z+o.r)[0]-x)*1.55);c.strokeStyle='#3f4465';
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();circle(o.x,o.z,o.r,3.1,'#7666b9','#bdfffb');
   }else circle(o.x,o.z,o.r,.25,'#45677a','#9aaace')
  }
  s.st.pl.forEach((p,i)=>circle(p.x,p.z,s.m.plats[i].r,.12,'#90684c','#ffe090'));
  for(let p of s.P)if(p.st==='alive'&&!p.erased)circle(p.x,p.z,1,.05,'#18234299',p.id===this.match.me?'white':colours[p.team]);
  for(let q of s.S)if(q.life>0)circle(q.x,q.z,q.r||.2,1,colours[q.team],'white');
  for(let q of s.W)if(Number.isFinite(q.x)&&Number.isFinite(q.z))circle(q.x,q.z,q.r||.7,.4,'#ffffcc55',colours[q.team])
 }
}
export function renderer(opts){
 const gl=opts.canvas.getContext('webgl2',{alpha:!!opts.alpha,antialias:!!opts.antialias,powerPreference:'high-performance'});
 return gl?new T.WebGLRenderer({...opts,context:gl}):new Software(opts)
}
