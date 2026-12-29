// Who is verified, and what that opens. The badge comes from a private code (secret.js).
import {badge} from './save.js';
import {isGuest} from './event.js';
const kinds={dev:'Developer',tester:'Tester'};
let mine='';
export const setRole=r=>{mine=kinds[r]?r:''};
export const role=()=>mine||(badge?'tester':'');
export const canHush=()=>!!role()||isGuest();
// The Hush is a what-if hero: verified developers and testers only
export const owns=(P,h)=>h==='hush'?canHush():P.own.includes(h);
export const roleName=(r=role())=>kinds[r]||'';
const petals=(n,R,d)=>{let s='';for(let i=0;i<=n*20;i++){const a=i/(n*20)*Math.PI*2-Math.PI/2,r=R+d*Math.cos(n*(a+Math.PI/2));s+=(i?'L':'M')+(32+Math.cos(a)*r).toFixed(2)+' '+(32+Math.sin(a)*r).toFixed(2)}return s+'Z'};
let uid=0;
// Developer: a gold corona around an eclipse. Tester: a cut violet crystal.
export function seal(r=role(),live=true){
 if(!kinds[r])return '';
 const k='vs'+uid++,dev=r==='dev',at=(a,q)=>(32+Math.cos(a)*q).toFixed(2)+' '+(32+Math.sin(a)*q).toFixed(2),N=24;
 // cut facets: every petal has a lit side and a shaded side
 const facet=n=>Array.from({length:N},(_,i)=>i%2===n?`M${at((i-6)*Math.PI*2/N,17)}L${at((i-6)*Math.PI*2/N,33)}L${at((i-5)*Math.PI*2/N,33)}L${at((i-5)*Math.PI*2/N,17)}Z`:'').join('');
 return `<svg class="seal ${r}${live?' live':''}" viewBox="0 0 64 64" role="img" aria-label="Verified ${kinds[r].toLowerCase()}" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="${k}a" x1="0" y1="0" x2="1" y2="1">${dev?'<stop stop-color="#fff6cf"/><stop offset=".3" stop-color="#ffcf5c"/><stop offset=".62" stop-color="#f08a2a"/><stop offset="1" stop-color="#ffe08a"/>':'<stop stop-color="#eadcff"/><stop offset=".32" stop-color="#a874ff"/><stop offset=".66" stop-color="#5b36e0"/><stop offset="1" stop-color="#5fd4ff"/>'}</linearGradient>
 <radialGradient id="${k}b" cx=".38" cy=".3" r=".85">${dev?'<stop stop-color="#3a2a63"/><stop offset=".55" stop-color="#130c2b"/><stop offset="1" stop-color="#05030d"/>':'<stop stop-color="#b48dff"/><stop offset=".55" stop-color="#6a3df0"/><stop offset="1" stop-color="#3a1ea8"/>'}</radialGradient></defs>
 <clipPath id="${k}c"><path d="${petals(12,28,1.7)}"/></clipPath>
 <path d="${petals(12,28.9,1.8)}" fill="${dev?'#4a2003':'#1d0b5c'}"/><path d="${petals(12,28,1.7)}" fill="url(#${k}a)"/>
 <g clip-path="url(#${k}c)"><path d="${facet(0)}" fill="#fff" opacity=".26"/><path d="${facet(1)}" fill="${dev?'#8a3a00':'#1c0a70'}" opacity=".26"/></g>
 <circle cx="32" cy="32" r="21.6" fill="${dev?'#5c2a05':'#26107a'}" opacity=".55"/>
 <circle cx="32" cy="32" r="20" fill="url(#${k}b)" stroke="${dev?'#ffe9a8':'#eadfff'}" stroke-width="1.5"/>
 <ellipse cx="27.5" cy="21" rx="12" ry="6.4" transform="rotate(-24 27.5 21)" fill="#fff" opacity="${dev?.07:.17}"/>
 ${dev?'<path d="M15.4 27.4A17.2 17.2 0 0 1 41 17.4" fill="none" stroke="#ffb54a" stroke-width="1.3" stroke-linecap="round"/><circle cx="43" cy="18.9" r="1.7" fill="#fffbe8"/>':'<path d="M45.6 16.2l1 2.9 2.9 1-2.9 1-1 2.9-1-2.9-2.9-1 2.9-1Z" fill="#fff"/>'}
 <path d="M23.2 33.2 29.6 39.6 41.6 26.4" fill="none" stroke="${dev?'#2a1200':'#24106b'}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
 <path d="M23.2 33.2 29.6 39.6 41.6 26.4" fill="none" stroke="${dev?'#ffe39a':'#fff'}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
export const tag=(r=role())=>kinds[r]?`<span class="verified ${r}">${seal(r)}<b>${kinds[r]}</b></span>`:'';
// the same badge for name tags drawn on the match layer
const pics={};
export function sealPic(r){
 if(!kinds[r])return null;
 if(!pics[r]){const i=pics[r]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(seal(r,false).replace('<svg ','<svg width="96" height="96" '))}
 return pics[r].complete&&pics[r].naturalWidth?pics[r]:null
}
