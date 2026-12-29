// Map data and flat geometry. No rendering in here, so matches can also run without a screen.
export const TAU=Math.PI*2;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const hyp=(x,z)=>Math.sqrt(x*x+z*z);
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export function rng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- shapes: an island is a disc {x,z,r} or a rounded box {x,z,w,d,c}; a bridge is an oriented strip ---------- */
export function sdIsle(s,x,z){
  if(s.r)return hyp(x-s.x,z-s.z)-s.r;
  const qx=Math.abs(x-s.x)-s.w+s.c,qz=Math.abs(z-s.z)-s.d+s.c;
  return Math.min(Math.max(qx,qz),0)+hyp(Math.max(qx,0),Math.max(qz,0))-s.c;
}
export function sdStrip(b,x,z){const dx=x-b.cx,dz=z-b.cz,u=Math.abs(dx*b.ux+dz*b.uz)-b.hl,v=Math.abs(-dx*b.uz+dz*b.ux)-b.hw;return Math.min(Math.max(u,v),0)+hyp(Math.max(u,0),Math.max(v,0))}
export function strip(ax,az,bx,bz,w,o={}){const l=hyp(bx-ax,bz-az)||1;return{ax,az,bx,bz,cx:(ax+bx)/2,cz:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l,hl:l/2,hw:w/2,w,...o}}

/* ---------- map builder ---------- */
function make(d){
  const m={towers:[],pads:[],plates:[],plats:[],gems:[],solids:[],deco:[],bridges:[],...d};
  const both=(a,f)=>a.flatMap(o=>o.m===0?[o]:[o,f(o)]);
  m.isles=both(d.isles,o=>({...o,x:-o.x,m:1}));
  const idx=(k,side)=>m.isles.findIndex(i=>i.id===k&&(i.m===0||(side>0?i.m===1:i.m!==1)));
  const edge=(i,tx,tz)=>{const s=m.isles[i],l=hyp(tx-s.x,tz-s.z)||1,ux=(tx-s.x)/l,uz=(tz-s.z)/l;let t=0;while(sdIsle(s,s.x+ux*t,s.z+uz*t)<0&&t<60)t+=.1;return[s.x+ux*(t-1.3),s.z+uz*(t-1.3)]};
  m.bridges=[];
  for(const b of d.links||[]){for(const side of b.one?[-1]:[-1,1]){const [ka,sa]=[].concat(b.a),[kb,sb]=[].concat(b.b),i=idx(ka,side*(sa||1)),j=idx(kb,side*(sb||1)),A=m.isles[i],B=m.isles[j];
    const ofx=(b.ox||0)*(side>0?-1:1),oz=b.oz||0,p=edge(i,B.x+ofx,B.z+oz),q=edge(j,A.x+ofx,A.z+oz);
    m.bridges.push(strip(p[0],p[1],q[0],q[1],b.w||4.6,{kind:b.kind||'stone',sw:!!b.sw,arch:b.arch??.55,link:b.id?b.id+(side>0?'R':'L'):null}))}}
  const flip=(o,k)=>{const n={...o};for(const f of k)n[f]=-n[f];return n};
  m.towers=both(d.towers,o=>({...o,x:-o.x,home:o.home?3-o.home:0,m:1})).map((t,i)=>({...t,home:t.home||0,type:t.type||'beacon'}));
  m.pads=both(d.pads||[],o=>flip(o,['x','tx']));m.gems=both(d.gems||[],o=>flip(o,['x']));
  m.plates=both(d.plates||[],o=>({...flip(o,['x']),m:1})).map(o=>({...o,link:o.link+(o.m===1?'R':'L')}));
  for(const p of m.plates)p.br=m.bridges.findIndex(b=>b.link===p.link);
  m.plats=both(d.plats||[],o=>({...o,a:[-o.a[0],o.a[1]],b:[-o.b[0],o.b[1]],m:1})).map(o=>({...o}));
  for(const p of m.plats){const [A,B]=[[...p.a],[...p.b]],l=hyp(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/l,uz=(B[1]-A[1])/l,dock=(e,s)=>{let best=e,bd=1e9;for(let t=-9;t<=16;t+=.1){const x=e[0]+ux*s*t,z=e[1]+uz*s*t;let d=1e9;for(const i of m.isles)d=Math.min(d,sdIsle(i,x,z));const q=Math.abs(d-(p.r-.75))+Math.abs(t)*.012;if(q<bd){bd=q;best=[x,z]}}return best};p.a=dock(A,-1);p.b=dock(B,1)}
  m.solids=both(d.solids||[],o=>flip(o,['x']));
  // scatter trees and rocks where nobody needs to walk
  const R=rng(d.seed||7),free=(x,z,r)=>{if(m.isles.some(s=>s.water))return false;let best=9;for(const s of m.isles)best=Math.min(best,sdIsle(s,x,z));if(best>-r-.5)return false;
    for(const b of m.bridges){if(hyp(x-b.ax,z-b.az)<b.hw+2.4+r||hyp(x-b.bx,z-b.bz)<b.hw+2.4+r||sdStrip(b,x,z)<r+1.2)return false}
    for(const t of m.towers)if(hyp(x-t.x,z-t.z)<(t.home?7.4:6.9)+r)return false;
    for(const p of[...m.pads,...m.plates,...m.gems,...m.solids])if(hyp(x-p.x,z-p.z)<2.6+r)return false;
    for(const p of m.pads)if(hyp(x-p.tx,z-p.tz)<3+r)return false;for(const p of m.plats)for(const e of[p.a,p.b])if(hyp(x-e[0],z-e[1])<p.r+2.6)return false;
    for(const p of m.deco)if(hyp(x-p.x,z-p.z)<p.r+r+1.1)return false;return true};
  m.isles.forEach(s=>{if(s.m===1||s.bare)return;const span=s.r||Math.max(s.w,s.d),n=Math.round(span*span*(d.trees??.16));for(let i=0;i<n*7;i++){const a=R()*TAU,q=Math.sqrt(R())*span,x=s.x+Math.sin(a)*q*(s.r?1:s.w/span),z=s.z+Math.cos(a)*q*(s.r?1:s.d/span),rock=R()<.3,r=rock?.75+R()*.35:.5;if(!free(x,z,r)||(s.m===0&&Math.abs(x)<1.5))continue;
    if(m.deco.length>90)break;const o={x,z,r,k:rock?'rock':'tree',s:.85+R()*.5,a:R()*TAU,v:R()};m.deco.push(o);if(s.m!==0||Math.abs(x)>1.4)m.deco.push({...o,x:-x,a:-o.a})}});
  m.bounds=m.isles.reduce((b,s)=>[Math.min(b[0],s.x-(s.r||s.w)),Math.min(b[1],s.z-(s.r||s.d)),Math.max(b[2],s.x+(s.r||s.w)),Math.max(b[3],s.z+(s.r||s.d))],[99,99,-99,-99]);
  m.home=[null,m.towers.find(t=>t.home===1),m.towers.find(t=>t.home===2)];
  // everything that stops a walker, and what also stops a shot
  m.block=[...m.towers.map(t=>({x:t.x,z:t.z,r:t.home?2.25:1.85,shot:1,tower:1})),...m.deco.map(o=>({x:o.x,z:o.z,r:o.r,shot:o.k==='rock'?1:0})),...m.gems.map(o=>({x:o.x,z:o.z,r:.75,shot:0})),...m.solids.map(o=>({x:o.x,z:o.z,r:o.r,shot:1}))];
  return m;
}

const HOME={id:'H',x:-47,z:0,w:11.5,d:11,c:6.5};
export const MAPS={
  sky:make({id:'sky',name:'Sky Gardens',theme:'garden',seed:11,blurb:'Launch pads give you a sneaky side route.',
    isles:[HOME,{id:'A',x:-22,z:-16,r:10.4},{id:'C',x:0,z:9,r:11.4,m:0},{id:'S',x:-27,z:21,r:6.2}],
    links:[{a:'H',b:'A',w:5},{a:'H',b:'C',w:5},{a:'A',b:'C',w:5},{a:'H',b:'S',w:3.4,kind:'wood'}],
    towers:[{x:-48,z:0,home:1},{x:-22,z:-16,type:'work'},{x:0,z:9,type:'bastion',m:0}],
    pads:[{x:-23.5,z:23,tx:27,tz:20}],gems:[{x:-22,z:-23.4},{x:0,z:17.4,m:0},{x:-29.6,z:19}],chest:{x:-15.2,z:-21}}),
  river:make({id:'river',name:'River Run',theme:'river',seed:23,trees:.11,blurb:'Mind the water. Ride the raft around the back.',
    isles:[{id:'H',x:-39,z:-1,w:19,d:20,c:8},{id:'C',x:0,z:5,r:11,m:0},{id:'N',x:0,z:-20,r:6.6,m:0}],
    links:[{a:'H',b:'C',w:5.2,kind:'wood',oz:2},{a:'H',b:'N',w:3.8,kind:'wood',oz:-1}],
    towers:[{x:-49,z:4,home:1},{x:-29,z:-11,type:'slip'},{x:0,z:5,type:'orbit',m:0}],
    plats:[{a:[-22,20.3],b:[22,20.3],r:2.9,T:11,m:0,kind:'raft'}],
    solids:[{x:-37.5,z:-3,r:1.5,k:'ruin'},{x:-27,z:7,r:1.3,k:'ruin'}],
    pads:[{x:-31,z:14.8,tx:-24,tz:-2.6}],gems:[{x:0,z:-20,m:0},{x:-36,z:13},{x:-39,z:-15.5}],chest:{x:-53.5,z:-16}}),
  temple:make({id:'temple',name:'Temple Gap',theme:'autumn',seed:37,blurb:'Step on a switch to open the short cut.',
    isles:[HOME,{id:'A',x:-23,z:15,r:10.6},{id:'C',x:0,z:-11,r:11.6,m:0},{id:'S',x:-25,z:-24,r:6}],
    links:[{a:'H',b:'A',w:5},{a:'A',b:'C',w:5},{a:'H',b:'C',w:4.6,kind:'chevron',sw:1,id:'g',arch:0},{a:'S',b:'C',w:3.4,kind:'wood'},{a:'A',b:['A',-1],w:4.2,one:1,oz:3}],
    plates:[{x:-39.6,z:-4.6,link:'g'},{x:-9.2,z:-13.2,link:'g'}],
    towers:[{x:-48,z:0,home:1},{x:-23,z:15,type:'orbit'},{x:0,z:-11,type:'work',m:0}],
    pads:[{x:-52,z:-8.4,tx:-26,tz:-23},{x:-28.4,z:-26,tx:-45,tz:-7.4}],gems:[{x:-23,z:22.6},{x:0,z:-19.8,m:0},{x:-22.4,z:-26.6}],
    solids:[{x:-18.9,z:5.6,r:1.0,k:'pillar'},{x:-9.6,z:-5.6,r:1.0,k:'pillar'}],chest:{x:-25,z:-28}}),
  duo:make({id:'duo',name:'Duo Run',theme:'pink',seed:51,blurb:'Hop on the moving platforms.',
    isles:[HOME,{id:'A',x:-22,z:-14,r:10.4},{id:'C',x:0,z:14,r:11,m:0},{id:'T',x:0,z:-27,r:6,m:0}],
    links:[{a:'H',b:'A',w:5},{a:'A',b:'C',w:5},{a:'A',b:'T',w:3.6}],
    plats:[{a:[-32.5,9.5],b:[-14.2,14.6],r:2.9,T:8},{a:[-8.6,-12],b:[8.6,-12],r:3,T:6.5,m:0}],
    towers:[{x:-48,z:0,home:1},{x:-22,z:-14,type:'bastion'},{x:0,z:14,type:'slip',m:0}],
    pads:[{x:-47,z:8.6,tx:-7.6,tz:17.5}],gems:[{x:0,z:-27,m:0},{x:-19.6,z:-21.4},{x:0,z:22.6,m:0}],chest:{x:-3,z:-31}}),
  peaks:make({id:'peaks',name:'Crystal Peaks',theme:'snow',seed:77,trees:.13,big:1,blurb:'Seven towers. Spread out or stick together?',
    isles:[{...HOME,x:-55},{id:'A',x:-31,z:-17,r:9.8},{id:'D',x:-29,z:17,r:9.8},{id:'C',x:0,z:0,r:12,m:0},{id:'T',x:0,z:-27,r:6.2,m:0}],
    links:[{a:'H',b:'A',w:5},{a:'H',b:'D',w:5},{a:'A',b:'C',w:4.6},{a:'D',b:'C',w:4.6},{a:'A',b:'T',w:3.6,kind:'wood'}],
    towers:[{x:-56,z:0,home:1},{x:-31,z:-17,type:'slip'},{x:-29,z:17,type:'work'},{x:0,z:0,type:'bastion',m:0}],
    pads:[{x:-22.6,z:20,tx:23,tz:20}],gems:[{x:0,z:-27,m:0},{x:-33,z:-24},{x:-30,z:24.4},{x:0,z:9.4,m:0}],chest:{x:3,z:-31}}),
  final:make({id:'final',name:'Grand Final',theme:'stadium',seed:90,trees:.1,big:1,blurb:'Seven towers, floodlights and a full crowd.',
    isles:[{id:'H',x:-52,z:0,w:12,d:12,c:4},{id:'A',x:-26,z:-19,w:10,d:9,c:4},{id:'D',x:-26,z:19,w:10,d:9,c:4},{id:'C',x:0,z:0,r:12.6,m:0}],
    links:[{a:'H',b:'A',w:5.4,kind:'stage'},{a:'H',b:'D',w:5.4,kind:'stage'},{a:'A',b:'C',w:5.2,kind:'stage'},{a:'D',b:'C',w:5.2,kind:'stage'},{a:'H',b:'C',w:4.6,kind:'chevron',sw:1,id:'g',arch:0}],
    plates:[{x:-43.4,z:-3.4,link:'g'},{x:-9.8,z:3.8,link:'g'}],
    plats:[{a:[-12.4,-23.5],b:[12.4,-23.5],r:2.8,T:7,m:0}],
    towers:[{x:-53,z:0,home:1},{x:-26,z:-19,type:'orbit'},{x:-26,z:19,type:'bastion'},{x:0,z:0,type:'slip',m:0}],
    pads:[{x:-18.6,z:24,tx:19.5,tz:25}],gems:[{x:-26,z:-26},{x:-26,z:26},{x:0,z:-10,m:0},{x:0,z:10,m:0}],chest:{x:-34,z:26}})};
// Campaign maps are deliberately outside quick-play and the legacy room map rotation.
Object.assign(MAPS,{
 frost_village:make({id:'frost_village',name:'Frozen Village',theme:'frostvillage',seed:123,realm:'frostfall',blurb:'Capture the two furnace towers and shelter from the cold.',
  isles:[{...HOME,x:-43},{id:'A',x:-22,z:5,r:12},{id:'C',x:0,z:-8,r:12,m:0},{id:'S',x:-18,z:24,r:6}],
  links:[{a:'H',b:'A',w:6},{a:'A',b:'C',w:6},{a:'A',b:'S',w:4},{a:'S',b:['S',-1],w:4,one:1}],
  towers:[{x:-43,z:0,home:1},{x:-22,z:5,type:'work'},{x:0,z:-8,type:'bastion',m:0}],
  gems:[{x:-22,z:-3},{x:-18,z:24},{x:0,z:-16,m:0}],solids:[{x:-15,z:8,r:.9,k:'pillar'}]}),
 frost_crossing:make({id:'frost_crossing',name:'Glacier Crossing',theme:'snow',seed:137,realm:'frostfall',blurb:'Cross the floating ice, activate shortcuts and collect charge crystals.',
  isles:[{...HOME,x:-48},{id:'A',x:-26,z:-13,r:10.6},{id:'D',x:-25,z:16,r:8.6},{id:'C',x:0,z:3,r:11.8,m:0},{id:'N',x:0,z:-25,r:7,m:0}],
  links:[{a:'H',b:'A',w:5},{a:'H',b:'D',w:4.8},{a:'A',b:'C',w:4.6},{a:'D',b:'C',w:4.6,sw:1,id:'ice',kind:'chevron'},{a:'A',b:'N',w:4.5,kind:'wood'}],
  plates:[{x:-25,z:16,link:'ice'},{x:-7,z:9,link:'ice'}],towers:[{x:-48,z:0,home:1},{x:-26,z:-13,type:'work'},{x:-25,z:16,type:'slip'},{x:0,z:3,type:'orbit',m:0}],
  pads:[{x:-22,z:21,tx:22,tz:21}],gems:[{x:-26,z:-20},{x:-25,z:22},{x:0,z:11,m:0},{x:0,z:-25,m:0}]}),
 frost_throne:make({id:'frost_throne',name:'Frozen Throne',theme:'frostthrone',seed:155,realm:'frostfall',blurb:'Reclaim the palace courtyard and challenge its guardian.',
  isles:[{...HOME,x:-49},{id:'A',x:-26,z:-16,r:11},{id:'D',x:-26,z:16,r:11},{id:'C',x:0,z:0,w:14,d:15,c:5,m:0,bare:1}],
  links:[{a:'H',b:'A',w:5.5},{a:'H',b:'D',w:5.5},{a:'A',b:'C',w:6},{a:'D',b:'C',w:6},{a:'H',b:'C',w:4.6,sw:1,id:'court',kind:'chevron'}],
  plates:[{x:-42,z:0,link:'court'},{x:-11,z:2,link:'court'}],towers:[{x:-49,z:0,home:1},{x:-26,z:-16,type:'work'},{x:-26,z:16,type:'bastion'},{x:0,z:0,type:'orbit',m:0}],
  gems:[{x:-26,z:-23},{x:-26,z:23},{x:0,z:11,m:0}],chest:{x:31,z:20},solids:[{x:-8,z:-9,r:1.1,k:'pillar'},{x:-8,z:9,r:1.1,k:'pillar'}]})
});
export const MAP_IDS=Object.keys(MAPS).filter(id=>!MAPS[id].realm);

/* ---------- live ground queries (bridges open and close, platforms move) ---------- */
export function platPos(p,t,out){const k=(t/p.T)%1,tri=k<.5?k*2:2-k*2,e=clamp((tri-.12)/.76,0,1),s=e*e*(3-2*e);out.x=lerp(p.a[0],p.b[0],s);out.z=lerp(p.a[1],p.b[1],s);return out}
const G={d:0,x:0,z:0,k:0,i:0};
// nearest walkable surface: negative d means standing on it; (x,z) is the closest point just inside
export function ground(m,st,px,pz,inset=.25){
  let bd=1e9,bk=0,bi=0;const {isles,bridges}=m;
  for(let i=0;i<isles.length;i++){const d=sdIsle(isles[i],px,pz);if(d<bd){bd=d;bk=0;bi=i}}
  if(bd>-inset)for(let i=0;i<bridges.length;i++){if(bridges[i].sw&&!(st.br[i]>0))continue;const d=sdStrip(bridges[i],px,pz);if(d<bd){bd=d;bk=1;bi=i}}
  if(bd>-inset)for(let i=0;i<st.pl.length;i++){const d=hyp(px-st.pl[i].x,pz-st.pl[i].z)-m.plats[i].r;if(d<bd){bd=d;bk=2;bi=i}}
  G.d=bd;G.k=bk;G.i=bi;G.x=px;G.z=pz;
  if(bd>-inset){const e=.05,f=(x,z)=>bk===0?sdIsle(isles[bi],x,z):bk===1?sdStrip(bridges[bi],x,z):hyp(x-st.pl[bi].x,z-st.pl[bi].z)-m.plats[bi].r;let gx=f(px+e,pz)-f(px-e,pz),gz=f(px,pz+e)-f(px,pz-e);const l=hyp(gx,gz)||1,q=bd+inset;G.x=px-gx/l*q;G.z=pz-gz/l*q}
  return G;
}
export function groundY(m,x,z){let y=0;for(const s of m.isles)if(s.up&&sdIsle(s,x,z)<.1)y=s.up;for(const b of m.bridges)if(b.arch){const dx=x-b.cx,dz=z-b.cz,u=(dx*b.ux+dz*b.uz)/b.hl,v=Math.abs(-dx*b.uz+dz*b.ux);if(Math.abs(u)<1&&v<b.hw+.3)y=Math.max(y,(1-u*u)*b.arch)}return y}

/* ---------- walking grid for bots ---------- */
export class Nav{
  constructor(m,c=1){this.m=m;this.c=c;this.x0=m.bounds[0]-1;this.z0=m.bounds[1]-1;this.w=Math.ceil((m.bounds[2]-this.x0+1)/c);this.h=Math.ceil((m.bounds[3]-this.z0+1)/c);const n=this.w*this.h;
    this.base=new Uint8Array(n);this.sw=new Int8Array(n).fill(-1);this.dist=new Int32Array(n);this.stamp=new Int32Array(n);this.mark=0;this.q=new Int32Array(n*2);
    for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const x=this.x0+(i+.5)*c,z=this.z0+(j+.5)*c;let ok=true,sb=-1;
      for(let q=0;q<8&&(ok||sb>=0||q===0);q++){const px=x+Math.sin(q*.7854)*.7,pz=z+Math.cos(q*.7854)*.7;let on=false,via=-1;for(const s of m.isles)if(sdIsle(s,px,pz)<0){on=true;break}
        if(!on)for(let b=0;b<m.bridges.length;b++)if(sdStrip(m.bridges[b],px,pz)<0){if(m.bridges[b].sw)via=b;else{on=true;via=-1;break}}
        if(!on){if(via<0){ok=false;sb=-1;break}ok=false;sb=via}}
      const k=j*this.w+i;if(m.block.some(o=>hyp(o.x-x,o.z-z)<o.r+.62)){sb=-1;ok=false}this.sw[k]=sb;this.base[k]=ok?1:0}}
  link(){if(this.pad)return;this.pad=new Map();this.land=new Map();for(const p of this.m.pads){const st={br:[]},a=this.near(p.x,p.z,st),b=this.near(p.tx,p.tz,st);if(a>=0&&b>=0){this.pad.set(a,{to:b,p});(this.land.get(b)||this.land.set(b,[]).get(b)).push(a)}}}
  cell(x,z){return clamp(Math.floor((z-this.z0)/this.c),0,this.h-1)*this.w+clamp(Math.floor((x-this.x0)/this.c),0,this.w-1)}
  px(k){return this.x0+(k%this.w+.5)*this.c} pz(k){return this.z0+(Math.floor(k/this.w)+.5)*this.c}
  open(k,st){return this.base[k]===1||(this.sw[k]>=0&&st.br[this.sw[k]]>2.6)}
  near(x,z,st){const k=this.cell(x,z);if(this.open(k,st))return k;const i=k%this.w,j=Math.floor(k/this.w);for(let r=1;r<7;r++){let b=-1,bd=1e9;for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const a=i+di,c=j+dj;if(a<0||c<0||a>=this.w||c>=this.h)continue;const n=c*this.w+a;if(this.open(n,st)){const d=hyp(this.px(n)-x,this.pz(n)-z);if(d<bd){bd=d;b=n}}}if(b>=0)return b}return-1}
  clear(ax,az,bx,bz,st){const d=hyp(bx-ax,bz-az),n=Math.ceil(d/(this.c*.5));for(let i=1;i<n;i++){const t=i/n;if(!this.open(this.cell(lerp(ax,bx,t),lerp(az,bz,t)),st))return false}return true}
  // breadth-first from the goal; returns a short list of corner points to walk through
  path(ax,az,bx,bz,st,extra,pads){this.link();const s=this.near(ax,az,st),g=this.near(bx,bz,st);if(s<0||g<0)return null;if(s===g)return[[bx,bz]];const {w,dist,stamp}=this,mk=++this.mark;let H=0,T=0;const q=this.q;q[T++]=g;stamp[g]=mk;dist[g]=0;let ok=false;
    while(H<T){const k=q[H++];if(k===s){ok=true;break}const i=k%w,d=dist[k]+1;for(const n of[i>0?k-1:-1,i<w-1?k+1:-1,k-w,k+w]){if(n<0||n>=this.base.length||stamp[n]===mk||!this.open(n,st)||(extra&&extra(this.px(n),this.pz(n))))continue;stamp[n]=mk;dist[n]=d;q[T++]=n}
      if(pads&&this.land.has(k))for(const n of this.land.get(k))if(stamp[n]!==mk){stamp[n]=mk;dist[n]=d;q[T++]=n}}
    if(!ok)return null;const P=[];let k=s,guard=0,hop=null;while(k!==g&&guard++<900){const pd=pads&&this.pad.get(k);if(pd&&stamp[pd.to]===mk&&dist[pd.to]<dist[k]-0&&dist[pd.to]===dist[k]-1){hop=pd.p;break}const i=k%w;let b=-1,bd=dist[k];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj||i+di<0||i+di>=w)continue;const n=k+di+dj*w;if(n<0||n>=this.base.length||stamp[n]!==mk||n!==g&&dist[n]>=dist[k])continue;if(di&&dj&&(!this.open(k+di,st)||!this.open(k+dj*w,st)))continue;if(dist[n]<bd){bd=dist[n];b=n}}if(b<0)break;k=b;P.push(k)}
    const out=[];let cx=ax,cz=az,i=0;while(i<P.length){let j=Math.min(P.length-1,i+26);while(j>i&&!this.clear(cx,cz,this.px(P[j]),this.pz(P[j]),st))j-=j-i>8?4:1;cx=this.px(P[j]);cz=this.pz(P[j]);out.push([cx,cz]);i=j+1}
    out.len=dist[s];out.hop=hop;if(hop){out.push([hop.x,hop.z]);return out}if(out.length&&hyp(bx-cx,bz-cz)<1.5)out[out.length-1]=[bx,bz];return out}
}

/* ---------- Fort Rally arenas ---------- */
export const ARENAS={
  park:{id:'park',name:'Rally Park',theme:'rallypark',w:54,d:38,blurb:'Big ramps, moving gates and a crystal fountain.',
    walls:[{x:-26,z:-14,w:6,d:1.1,a:.5},{x:26,z:14,w:6,d:1.1,a:.5},{x:-26,z:14,w:6,d:1.1,a:-.5},{x:26,z:-14,w:6,d:1.1,a:-.5},{x:0,z:-20,w:7,d:1.1,a:0},{x:0,z:20,w:7,d:1.1,a:0}],
    posts:[{x:0,z:0,r:4.2,k:'fountain'},{x:-40,z:0,r:1.8,k:'tower'},{x:40,z:0,r:1.8,k:'tower'},{x:-14,z:0,r:1.2,k:'bolt'},{x:14,z:0,r:1.2,k:'bolt'}],
    gates:[{x:-20,z:0,a:Math.PI/2,len:9,amp:9,T:7,ph:0},{x:20,z:0,a:Math.PI/2,len:9,amp:9,T:7,ph:.5},{x:0,z:-11,a:0,len:8,amp:12,T:8,ph:.25},{x:0,z:11,a:0,len:8,amp:12,T:8,ph:.75}],
    ramps:[{x:-34,z:-27,a:1.2},{x:34,z:27,a:1.2+Math.PI},{x:34,z:-27,a:-1.2},{x:-34,z:27,a:Math.PI-1.2}]},
  frost:{id:'frost',name:'Frost Ring',theme:'rallysnow',w:50,d:42,ice:1,blurb:'Slippery ice. Drift wide and aim early.',
    walls:[{x:-16,z:-16,w:5,d:1.1,a:.785},{x:16,z:16,w:5,d:1.1,a:.785},{x:-16,z:16,w:5,d:1.1,a:-.785},{x:16,z:-16,w:5,d:1.1,a:-.785},{x:-34,z:0,w:7,d:1.1,a:1.5708},{x:34,z:0,w:7,d:1.1,a:1.5708}],
    posts:[{x:0,z:0,r:3.4,k:'fountain'},{x:0,z:-29,r:1.8,k:'tower'},{x:0,z:29,r:1.8,k:'tower'}],
    gates:[{x:0,z:-16,a:0,len:9,amp:10,T:7.5,ph:0},{x:0,z:16,a:0,len:9,amp:10,T:7.5,ph:.5},{x:-24,z:-22,a:.785,len:7,amp:7,T:6,ph:.2},{x:24,z:22,a:.785,len:7,amp:7,T:6,ph:.7}],
    ramps:[{x:-38,z:-30,a:.9},{x:38,z:30,a:.9+Math.PI},{x:38,z:-30,a:-.9},{x:-38,z:30,a:Math.PI-.9}]}};
export const ARENA_IDS=Object.keys(ARENAS);
export function gatePos(g,t,out){const s=Math.sin((t/g.T+g.ph)*TAU)*g.amp;out.x=g.x+Math.cos(g.a)*s;out.z=g.z-Math.sin(g.a)*s;out.v=Math.cos((t/g.T+g.ph)*TAU)*g.amp*TAU/g.T;return out}
