// Player accounts: log in, online saves and the profile screen. Used by the website and by the game.
// These values are public by design. The database rules are what protect each player's save.
import * as SV from './save.js';
import {role,roleName,seal} from './verified.js';
import {askManager,offerSave} from './keys.js';
const FB={key:'AIzaSyBwJvWS4qX4NJEw7HC5Rkm8qUPaN7rILoU',project:'tower-shifts'};
const ID='https://identitytoolkit.googleapis.com/v1/accounts:',TOK='https://securetoken.googleapis.com/v1/token',
  DOC=`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/players/`;
const SES='towershift.acct',GUEST='towershift.guest',LAST='towershift.last';
export const HEROES=['rook','zip','patch','nova','duck'],COLORS=['#2450e6','#12a594','#e5484d','#8e4ec6','#f76b15','#0b1426'];
const NAMES={rook:'Rook',zip:'Zip',patch:'Patch',nova:'Nova',duck:'Quack'};
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const session=()=>get(SES);
const SAY={EMAIL_EXISTS:'That email already has an account. Log in instead.',INVALID_LOGIN_CREDENTIALS:'The email or password is wrong.',INVALID_PASSWORD:'The email or password is wrong.',EMAIL_NOT_FOUND:'The email or password is wrong.',INVALID_EMAIL:'Check the email address.',MISSING_EMAIL:'Type your email first.',WEAK_PASSWORD:'Use at least 8 characters.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many tries. Wait a few minutes, then try again.',USER_DISABLED:'This account has been switched off.',OFFLINE:'No connection. Check your internet and try again.'};
const fail=c=>Object.assign(Error(SAY[c]||'Something went wrong. Try again in a moment.'),{code:c});

async function call(url,o={}){
  let r;try{r=await fetch(url,o)}catch{throw fail('OFFLINE')}
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const c=String(j.error?.message||j.error?.status||r.status).split(/[ :]/)[0];throw Object.assign(fail(c),{status:r.status})}
  return j;
}
const json=b=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const auth=(what,b)=>call(ID+what+'?key='+FB.key,json(b));

let tok='',till=0;
const begin=r=>{tok=r.idToken;till=Date.now()+(+r.expiresIn-120)*1000;return{uid:r.localId,email:r.email,rt:r.refreshToken}};
async function token(){
  if(tok&&Date.now()<till)return tok;
  const s=session();if(!s)throw fail('NONE');
  try{
    const r=await call(TOK+'?key='+FB.key,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.rt})});
    tok=r.id_token;till=Date.now()+(+r.expires_in-120)*1000;put(SES,{...session(),rt:r.refresh_token});return tok;
  }catch(e){if(e.status===400||e.status===403){put(LAST,s.uid);put(SES,null);SV.attach(null)}throw e}
}
// one small document per player: save (text), hero, color, pic, t
async function read(uid){
  try{const d=await call(DOC+uid,{headers:{Authorization:'Bearer '+await token()}}),f=d.fields||{};
    return{save:f.save?.stringValue||'',hero:f.hero?.stringValue||'',color:f.color?.stringValue||'',pic:f.pic?.stringValue||''}}
  catch(e){if(e.status===404)return null;throw e}
}
async function write(uid,o){
  const fields={};for(const k in o)fields[k]=k==='t'?{integerValue:String(o[k])}:{stringValue:o[k]};
  await call(DOC+uid+'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({fields})});
}
const pushSave=uid=>write(uid,{save:JSON.stringify(SV.P),t:SV.P.t||Date.now()});
// the game writes through this after every change; it stops if someone else has logged in meanwhile
const cloudFor=uid=>({set:async p=>{if(session()?.uid!==uid)return;await write(uid,{save:JSON.stringify(p),t:p.t||Date.now()})}});
const parse=t=>{try{return JSON.parse(t)}catch{return null}};
const look=d=>({hero:HEROES.includes(d?.hero)?d.hero:'rook',color:COLORS.includes(d?.color)?d.color:COLORS[0],pic:/^data:image\/(jpeg|webp|png);base64,/.test(d?.pic||'')?d.pic:''});

export async function signup(email,pw){
  const s=begin(await auth('signUp',{email,password:pw,returnSecureToken:true}));
  put(SES,{...s,...look()});put(LAST,null);SV.load();
  await write(s.uid,{save:JSON.stringify(SV.P),t:SV.P.t||Date.now(),hero:'rook',color:COLORS[0]});SV.attach(cloudFor(s.uid));
}
export async function login(email,pw){
  const s=begin(await auth('signInWithPassword',{email,password:pw,returnSecureToken:true}));
  let d;const before=session();put(SES,{...s,...look()});
  try{d=await read(s.uid)}catch(e){put(SES,before);tok='';throw e}
  put(SES,{...s,...look(d)});SV.load();
  const c=d&&parse(d.save),same=get(LAST)===s.uid;put(LAST,null);
  if(c&&!(same&&SV.further(SV.P,c))){
    // keep what a guest did on this device, and give it back when they log out
    if(!same&&(SV.P.stats.play||SV.P.coins))put(GUEST,SV.P);
    SV.adopt(c);
  }else await pushSave(s.uid);
  SV.attach(cloudFor(s.uid));
}
export async function logout(){
  const s=session();if(!s)return;SV.load();
  await pushSave(s.uid);                       // never leave before the newest progress is safe
  SV.attach(null);put(SES,null);tok='';
  SV.adopt(get(GUEST)||{});put(GUEST,null);
}
export async function remove(pw){
  const s=session(),r=begin(await auth('signInWithPassword',{email:s.email,password:pw,returnSecureToken:true}));
  SV.attach(null);
  await call(DOC+r.uid,{method:'DELETE',headers:{Authorization:'Bearer '+tok}});
  await auth('delete',{idToken:tok});put(SES,null);tok='';
}
export const forgot=email=>auth('sendOobCode',{requestType:'PASSWORD_RESET',email}).catch(e=>{if(e.code!=='EMAIL_NOT_FOUND')throw e});
export async function profile(o){const s=session();await write(s.uid,o);put(SES,{...session(),...o})}
// called when the game or website opens: true when a further save was loaded from the account
export async function link(){
  const s=session();if(!s)return false;
  addEventListener('storage',e=>{if(e.key===SES&&session()?.uid!==s.uid)location.reload()});
  try{const d=await read(s.uid),c=d&&parse(d.save),better=!!c&&SV.further(c,SV.P);
    if(better)SV.adopt(c);put(SES,{...session(),...look(d)});SV.attach(cloudFor(s.uid));
    if(!c||SV.further(SV.P,c))pushSave(s.uid).catch(()=>{});return better}catch{return false}
}

/* ---------- the screen ---------- */
const CSS=`.tsa{--b:#2450e6;--b2:#3a64f2;--card:#fff;--chip:#e9eefa;--ink:#0b1426;--soft:#4a5672;--line:#c9d3ea;--bad:#c4242b;--good:#0b7a53;max-width:480px;margin:0 auto;padding:26px;border-radius:28px;background:var(--card);color:var(--ink);font:500 16px/1.45 Archivo,Arial,sans-serif;letter-spacing:0;text-transform:none;text-align:left;text-shadow:none;box-shadow:0 1px 2px #0b142612,0 18px 40px -18px #0b142640}
[data-theme=dark] .tsa{--b:#3d68ff;--b2:#5a80ff;--card:#182544;--chip:#24355c;--ink:#fff;--soft:#c3cfe8;--line:#3a4e80;--bad:#ff9a9e;--good:#8fe3bd}
.tsa *{box-sizing:border-box}.tsa [hidden]{display:none!important}
.tsa h3{all:unset;display:block;font-weight:850;font-stretch:116%;font-size:27px;line-height:1.1;letter-spacing:-.015em}
.tsa p{margin:8px 0 0;color:var(--soft);font-size:15px}
.tsa button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font-weight:700}
.tsa button:focus-visible,.tsa input:focus-visible,.tsa .up:focus-within{outline:3px solid var(--b);outline-offset:2px}
.tsa .two{display:flex;gap:5px;margin:0 0 20px;padding:5px;border-radius:20px;background:var(--chip)}
.tsa .two button{flex:1;padding:12px 6px;border-radius:15px}.tsa .two [aria-pressed=true]{background:var(--b);color:#fff}
.tsa .f{display:block;margin-top:16px;font-weight:700;font-size:15px}
.tsa input[type=email],.tsa input[type=password],.tsa input[type=text]{all:unset;box-sizing:border-box;display:block;width:100%;height:52px;margin-top:6px;padding:0 16px;border:1.5px solid var(--line);border-radius:16px;font-weight:500;font-size:17px;color:var(--ink);cursor:text;user-select:text;-webkit-user-select:text}
.tsa .main{display:block;width:100%;margin-top:20px;padding:16px;border-radius:18px;background:var(--b);color:#fff;font-size:18px}
.tsa .main:hover{background:var(--b2)}.tsa button:disabled{opacity:.6;cursor:progress}
.tsa .quiet{padding:12px 16px;border-radius:14px;background:var(--chip);font-size:15px}
.tsa .link{margin-top:14px;padding:6px 0;color:var(--soft);font-size:15px;text-decoration:underline;text-underline-offset:3px}
.tsa .msg{min-height:1.45em;margin-top:12px;font-weight:700;font-size:15px;color:var(--good)}.tsa .msg.bad{color:var(--bad)}
.tsa h3 .seal{width:29px;height:29px;margin-left:8px;vertical-align:-6px}.tsa p.vline{font-weight:760;margin-top:4px;color:#7a3ff0}.tsa p.vline.dev{color:#a85f00}[data-theme=dark] .tsa p.vline{color:#c9acff}[data-theme=dark] .tsa p.vline.dev{color:#ffcf6b}
.tsa .me{display:flex;align-items:center;gap:18px}.tsa .me>div:last-child{min-width:0;overflow-wrap:anywhere}
.tsa .av{flex:none;display:grid;place-items:center;overflow:hidden;width:92px;height:92px;border-radius:50%;background:var(--c)}
.tsa .av img{width:84%;height:84%;object-fit:contain}.tsa .av img.own{width:100%;height:100%;object-fit:cover}
.tsa .st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:18px}.tsa .st div{padding:11px 6px;border-radius:16px;background:var(--chip);text-align:center;font-size:14px;color:var(--soft)}.tsa .st b{display:block;font-size:20px;color:var(--ink)}
.tsa .choose{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.tsa .choose button{width:52px;height:52px;border-radius:17px;background:var(--chip);display:grid;place-items:center;overflow:hidden}
.tsa .choose img{width:44px;height:44px;object-fit:contain}.tsa .choose img.own{width:100%;height:100%;object-fit:cover}
.tsa .choose [aria-pressed=true]{box-shadow:0 0 0 3px var(--card),0 0 0 6px var(--b)}
.tsa .choose .sw{width:40px;height:40px;border-radius:50%;background:var(--c)}
.tsa .up{display:inline-block;margin-top:12px;cursor:pointer}.tsa .up input{position:absolute;width:1px;height:1px;opacity:0}
.tsa .end{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;padding-top:20px;border-top:1.5px solid var(--chip)}
.tsa .red{color:var(--bad)}
.tsa-over{position:fixed;inset:0;z-index:99;overflow:auto;padding:max(20px,env(safe-area-inset-top)) 16px 28px;background:#0b1426b8}
.tsa-over .shut{display:block;width:100%;margin-top:12px;padding:15px;border-radius:18px;background:var(--chip)}`;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const face=(s,pics,cls='')=>s.pic?`<img class="own ${cls}" src="${s.pic}" alt="">`:`<img class="${cls}" src="${esc(pics[s.hero]||'')}" alt="">`;
export const faceHTML=face;
// crop to a square, shrink and re-save. This also strips the location and camera details from the photo.
async function shrink(file){
  if(!file.type.startsWith('image/'))throw Error('Choose a picture file.');
  let b;try{b=await createImageBitmap(file)}catch{throw Error('That picture could not be opened. Try a JPG or PNG.')}
  const n=Math.min(b.width,b.height),c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);
  x.drawImage(b,(b.width-n)/2,(b.height-n)/2,n,n,0,0,256,256);const u=c.toDataURL('image/jpeg',.82);if(u.length>140000)throw Error('That picture is too big. Try another one.');return u;
}
// el: where to draw. pics: hero pictures by id. changed(): runs after logging in or out, or saving the profile.
export function mount(el,{pics={},changed=()=>{},extra=''}={}){
  if(!document.getElementById('tsa-css')){const s=document.createElement('style');s.id='tsa-css';s.textContent=CSS;document.head.append(s)}
  let tab='in',note='';
  const $=q=>el.querySelector(q);
  const say=(t,bad)=>{const m=$('.msg');if(m){m.textContent=t;m.classList.toggle('bad',!!bad)}};
  const busy=async(btn,f)=>{if(btn.disabled)return;btn.disabled=true;say('Working…');try{await f()}catch(e){say(e.message,true)}finally{btn.disabled=false}};
  const draw=()=>{session()?mine():out()};
  function out(){
    const up=tab==='up';
    el.innerHTML=`<div class="tsa"><div class="two"><button type="button" data-t="in" aria-pressed="${!up}">Log in</button><button type="button" data-t="up" aria-pressed="${up}">Sign up</button></div>
      <h3>${up?'Create your account':'Welcome back'}</h3><p>${up?'Keep your coins, skins and level on every device.':'Pick up where you left off.'}</p>
      <form novalidate><label class="f">Email<input type="email" name="email" autocomplete="${up?'email':'username'}" autocapitalize="none" spellcheck="false" required></label>
      <label class="f">Password<input type="password" name="password" autocomplete="${up?'new-password':'current-password'}" required></label>
      ${up?'<p>Use at least 8 characters, and not a password you use anywhere else. Under 13? Ask a parent first and use their email.</p>':''}
      <button class="main" type="submit">${up?'Sign up':'Log in'}</button></form><div class="msg" role="status">${esc(note)}</div>
      ${up?'<p>We store your email, game progress and profile. Only you can open them. Other players see your player name in online rooms.</p>':'<button type="button" class="link">Forgot your password?</button>'}${extra}</div>`;note='';
    for(const b of el.querySelectorAll('[data-t]'))b.onclick=()=>{tab=b.dataset.t;out();$('[name=email]').focus()};
    $('form').onsubmit=e=>{e.preventDefault();const m=$('[name=email]').value.trim(),p=$('[name=password]').value;
      if(!/^\S+@\S+\.\S+$/.test(m))return say('Check the email address.',true);if(up&&p.length<8)return say('Use at least 8 characters.',true);if(!p)return say('Type your password.',true);
      busy($('.main'),async()=>{await(up?signup(m,p):login(m,p));offerSave(m,p);note=up?'Account made. Your progress is saved online.':'';draw();changed()})};
    const f=$('.link');if(f)f.onclick=()=>{const m=$('[name=email]').value.trim();if(!m)return say('Type your email above first.',true);busy(f,async()=>{await forgot(m);say('If that email has an account, a reset link is on its way. Check spam too.')})};
  }
  function mine(){
    const s=session(),P=SV.P,d={hero:s.hero||'rook',color:s.color||COLORS[0],pic:s.pic||''};
    el.innerHTML=`<div class="tsa"><div class="me"><div class="av"></div><div><h3>${esc(P.name||'Player')}${seal()}</h3><p>${esc(s.email)}</p>${role()?`<p class="vline ${role()}">Verified ${roleName().toLowerCase()} · The Hush unlocked</p>`:''}</div></div>
      <div class="st"><div><b>${P.lv}</b>Level</div><div><b>${P.coins.toLocaleString('en')}</b>Coins</div><div><b>${P.tr.toLocaleString('en')}</b>Trophies</div></div>
      <label class="f">Player name<input type="text" name="nm" maxlength="12" autocomplete="off" spellcheck="false" value="${esc(P.name)}"></label>
      <div class="f">Picture</div><div class="choose" id="tsa-h"></div>
      <label class="up quiet"><input type="file" accept="image/*">Upload your own</label><p>Only you can see an uploaded picture.</p>
      <div class="f">Colour</div><div class="choose" id="tsa-c"></div>
      <button type="button" class="main">Save profile</button><div class="msg" role="status">${esc(note)}</div>
      <div class="end"><button type="button" class="quiet" data-x="out">Log out</button><button type="button" class="quiet red" data-x="del">Delete account</button></div>
      <form class="gone" hidden><p>This deletes your login, online save and picture for good. Progress on this device stays.</p><label class="f">Password<input type="password" name="password" autocomplete="current-password"></label><button class="main" type="submit">Delete my account</button></form>${extra}</div>`;note='';
    const paint=()=>{const a=$('.av');a.style.setProperty('--c',d.color);a.innerHTML=face(d,pics);
      $('#tsa-h').innerHTML=(d.pic?`<button type="button" aria-pressed="true" aria-label="Your picture"><img class="own" src="${d.pic}" alt=""></button>`:'')+HEROES.map(h=>`<button type="button" data-h="${h}" aria-pressed="${!d.pic&&d.hero===h}" aria-label="${NAMES[h]}"><img src="${esc(pics[h]||'')}" alt=""></button>`).join('');
      $('#tsa-c').innerHTML=COLORS.map((c,i)=>`<button type="button" class="sw" style="--c:${c}" data-c="${c}" aria-pressed="${d.color===c}" aria-label="Colour ${i+1}"></button>`).join('');
      for(const b of el.querySelectorAll('[data-h]'))b.onclick=()=>{d.hero=b.dataset.h;d.pic='';paint()};
      for(const b of el.querySelectorAll('[data-c]'))b.onclick=()=>{d.color=b.dataset.c;paint()}};
    paint();
    $('[type=file]').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{d.pic=await shrink(f);paint();say('Looks good? Press Save profile.')}catch(x){say(x.message,true)}};
    const go=$('.main');go.onclick=()=>busy(go,async()=>{const n=$('[name=nm]').value.trim().slice(0,12);if(!n)throw Error('Type a player name.');await profile(d);SV.load();if(n!==SV.P.name){SV.P.name=n;SV.save()}note='Profile saved.';draw();changed()});
    const o=$('[data-x=out]');o.onclick=()=>busy(o,async()=>{await logout();note='You are logged out.';draw();changed()});
    $('[data-x=del]').onclick=()=>{const g=$('.gone');g.hidden=!g.hidden;if(!g.hidden)g.querySelector('input').focus()};
    $('.gone').onsubmit=e=>{e.preventDefault();const p=$('.gone input').value;if(!p)return say('Type your password.',true);busy($('.gone button'),async()=>{await remove(p);note='Your account is deleted.';draw();changed()})};
  }
  draw();return draw;
}
// the same screen as a pop-up over the game
export function open(pics,done){
  let touched=false;const o=document.createElement('div');o.className='tsa-over';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Account');
  for(const t of['keydown','keyup','pointerdown','touchstart','wheel'])o.addEventListener(t,e=>{e.stopPropagation();if(e.key==='Escape')shut()},{passive:true});
  const shut=()=>{o.remove();done(touched)};document.body.append(o);
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('.shut'))shut()});
  mount(o,{pics,extra:'<button type="button" class="shut">Close</button>',changed:()=>{touched=true}});
  o.querySelector('input,button')?.focus();
  if(!session())askManager().then(c=>{const m=o.querySelector('[name=email]'),p=o.querySelector('form [name=password]');if(c&&c.id.includes('@')&&o.isConnected&&!session()&&m&&p&&!m.value&&!p.value){m.value=c.id;p.value=c.password;o.querySelector('.main')?.focus()}});
}
