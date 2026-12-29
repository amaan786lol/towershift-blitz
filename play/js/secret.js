// The hidden door: seven quick taps on the logo open a box for a private code.
import {stretch,sha,tidy} from './lock.js';
import {askManager,offerSave} from './keys.js';
import {setRole,role,roleName,seal} from './verified.js';
// One-way locks, made on the owner's own device. The codes are not in this file.
const LOCKS={dev:'110d89dd25631c19d2535455f99aaaa8a3a51ed4be30ed4b0927db4c339f7bff',tester:'1d6baa64ed3004561eb145ff80b3246cf8bab8b86d673febfa68eb01538a9081'};
const KEY='towershift.verified',TAPS=7,LABEL='TowerShift private code';
const match=proof=>{const h=sha(proof);return Object.keys(LOCKS).find(k=>LOCKS[k]&&LOCKS[k]===h)||''};
// the saved proof only works if it really came from the code
export function remember(){try{const p=localStorage.getItem(KEY);if(p)setRole(match(p))}catch{}}
export async function tryCode(code){
 if(tidy(code).length<12)return '';const proof=await stretch(code),r=match(proof);
 if(r){try{localStorage.setItem(KEY,proof)}catch{}setRole(r)}return r
}
function open(done){
 if(document.querySelector('.door'))return;
 const o=document.createElement('div');o.className='door';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Private code');
 const shut=()=>o.remove(),born=performance.now();
 const draw=()=>{const r=role(),mine=!!localStorage.getItem(KEY)&&r;
  o.innerHTML=mine?`<section>${seal(r)}<h2>Verified ${roleName(r).toLowerCase()}</h2><p>The Hush is unlocked on this device. He is first in your Heroes tab.</p><button class="h-primary" data-d="shut">Done</button><button data-d="off">Remove from this device</button></section>`
  :`<form><h2>Private access</h2><input class="door-id" type="text" name="username" autocomplete="username" value="${LABEL}" tabindex="-1" aria-hidden="true" readonly><label>Your code<input type="password" name="password" autocomplete="current-password" autocapitalize="characters" spellcheck="false" maxlength="64" enterkeyhint="go"></label><p role="status"></p><button class="h-primary">Unlock</button><button type="button" data-d="shut">Close</button></form>`;
  const f=o.querySelector('form');o.querySelector('input[type=password],button').focus();
  if(f)f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('.h-primary'),s=f.querySelector('[role=status]'),i=f.querySelector('input[type=password]');if(b.disabled)return;b.disabled=true;s.textContent='Checking…';
   const typed=i.value;await new Promise(r=>setTimeout(r,60));const r=await tryCode(typed);if(r)offerSave(LABEL,typed);if(!o.isConnected)return;
   if(r){draw();done(r)}else{b.disabled=false;i.value='';i.focus();s.textContent='That code doesn’t open anything.'}};
  // fill and unlock straight from the password manager; typing first wins
  if(f)askManager().then(c=>{const i=f.querySelector('input[type=password]');if(c&&c.id===LABEL&&o.isConnected&&!i.value){i.value=c.password;f.requestSubmit()}})};
 for(const t of ['keydown','keyup','pointerdown','wheel'])o.addEventListener(t,e=>{e.stopPropagation();if(e.key==='Escape')shut()});
 o.onclick=e=>{const d=e.target.closest('[data-d]')?.dataset.d;if(performance.now()-born<450)return;if(d==='shut')shut();if(d==='off'){localStorage.removeItem(KEY);setRole('');shut();done('')}};
 document.body.append(o);draw()
}
export function watchLogo(done){
 let n=0,last=0,armed=false;
 // Open only once the finger has lifted. Otherwise the end of the seventh tap lands on the new box and closes it.
 const lift=()=>{if(armed){armed=false;setTimeout(()=>open(done),120)}};
 document.addEventListener('pointerup',lift,true);document.addEventListener('pointercancel',lift,true);
 // on a computer: type the word on the title screen
 let typed='';const WORD='hush';
 document.addEventListener('keydown',e=>{
  if(document.querySelector('.door')||e.ctrlKey||e.metaKey||e.altKey||e.repeat||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||!document.querySelector('.ttl h1,.ha-nav .ts-logo')){typed='';return}
  if(e.key.length!==1)return;typed=(typed+e.key.toLowerCase()).slice(-WORD.length);
  if(typed===WORD){typed='';e.preventDefault();open(done)}
 },true);
 document.addEventListener('pointerdown',e=>{
  // read the spot, not the target, so it works where the title lets touches through
  if(document.querySelector('.door'))return;
  const hit=[...document.querySelectorAll('.ttl h1,.ha-nav .ts-logo')].some(q=>{const r=q.getBoundingClientRect();return r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
  if(!hit){n=0;return}n=e.timeStamp-last<900?n+1:1;last=e.timeStamp;if(n>=TAPS){n=0;armed=true}
 },true)
}
