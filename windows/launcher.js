'use strict';
const $=id=>document.getElementById(id);
const root='https://raw.githubusercontent.com/amaan786lol/towershift-blitz/';
const bundled=window.TSBundle;
let active=bundled,previous=null,db=null,candidate=null,launching=false,checking=false;
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
function text(s){return new TextDecoder().decode(bytes(s))}
function url(s,type){return URL.createObjectURL(new Blob([bytes(s)],{type}))}
function showRelease(meta){
  $('title').textContent=meta.name;
  $('brief').replaceChildren(...meta.highlights.map(h=>{const li=document.createElement('li');li.textContent=h;return li}));
}
function render(){
  $('current').textContent='Installed • '+active.meta.version+'   /   '+active.meta.name;
  $('play').disabled=false;$('play').textContent='Play '+active.meta.version;
  $('back').hidden=!previous;$('install').hidden=true;
  showRelease(active.meta);
}
function openDB(){return new Promise((ok,no)=>{
 const r=indexedDB.open('TowershiftBlitz.Windows',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('releases');
 r.onerror=()=>no(r.error);r.onsuccess=()=>ok(r.result);
})}
function state(next){return new Promise((ok,no)=>{
 const t=db.transaction('releases',next?'readwrite':'readonly'),s=t.objectStore('releases');
 const r=next?s.put(next,'state'):s.get('state');
 t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error);t.onerror=()=>no(t.error);
})}
async function get(path){
 const r=await fetch(root+path,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(25000)});
 if(!r.ok)throw Error('HTTP '+r.status);return r
}
function validate(m){
 if(m.format!==1||!Number.isSafeInteger(m.build)||!m.version||!Array.isArray(m.highlights)||!(/^[a-f0-9]{40}$/).test(m.commit))throw Error('Unknown release');
 if(!m.files||!['index.html','js/main.js','models.json','lib/three.module.min.js'].every(k=>m.files[k]))throw Error('Incomplete release');
 for(const [k,v] of Object.entries(m.files)){
 if(!/^[a-zA-Z0-9_.-]+(\/[a-zA-Z0-9_.-]+)*$/.test(k)||k.includes('..')||!(/^[a-f0-9]{64}$/).test(v))throw Error('Invalid file');
 }
}
async function check(){
 if(checking||launching)return;checking=true;$('check').disabled=true;$('install').hidden=true;candidate=null;
 $('status').textContent='Checking GitHub for updates…';
 try{
  const m=await (await get('main/windows/latest.json')).json();validate(m);
  if(launching)return;
  if(m.build<=active.meta.build){$('status').textContent='Up to date. Ready for offline play.';return}
  candidate=m;showRelease(m);$('release').open=true;$('install').textContent='Update to '+m.version;$('install').hidden=!db;
  $('status').textContent=db?'Version '+m.version+' is available. Review the changes before updating.':'Storage unavailable. Open this folder in a regular Edge window to update.';
 }catch{if(!launching)$('status').textContent='Could not reach the update feed. Your local game is ready.'}
 finally{checking=false;if(!launching)$('check').disabled=false}
}
async function hash(data){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')}
function encode(data){let out='';for(let i=0;i<data.length;i+=16384)out+=String.fromCharCode(...data.subarray(i,i+16384));return btoa(out)}
async function build(m,old,report){
 validate(m);const files={},items=Object.entries(m.files);let n=0;
 for(const [key,digest] of items){
  let data=old.files[key];
  if(!data||old.meta.files[key]!==digest)data=encode(new Uint8Array(await (await get(m.commit+'/play/'+key)).arrayBuffer()));
  if(await hash(bytes(data))!==digest)throw Error('Verification failed for '+key);
  files[key]=data;report(++n,items.length)
 }
 return {meta:m,files}
}
async function switchTo(restore){
 if(launching||!db||(!restore&&!candidate)||checking)return;
 const buttons=document.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{
  const next=restore?previous:await build(candidate,active,(n,total)=>{
   $('meter').hidden=false;$('meter').max=total;$('meter').value=n;
   $('status').textContent='Verified '+n+' of '+total+' game files…'
  });
  await state({active:next,previous:active});previous=active;active=next;candidate=null;
  render();$('status').textContent=restore?'Previous version restored.':'Update complete. Ready to play offline.';
 }catch{$('status').textContent='Update stopped. Your existing game is still available. Check your connection and free space.'}
 finally{$('meter').hidden=true;buttons.forEach(b=>b.disabled=false)}
}
function resolveModule(path,spec){return 'ts/'+new URL(spec,'https://game.local/'+path).pathname.slice(1)}
function rewrite(path,source){
 return source.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])(\.\.?\/[^'"]+\.js)\2/g,
 (_,prefix,q,spec)=>prefix+q+resolveModule(path,spec)+q);
}
function launch(){
 if(launching)return;launching=true;
 const f=active.files,imports={};
 const models=url(f['models.json'],'application/json'),peer=url(f['lib/peerjs.min.js'],'text/javascript');
 for(const path of Object.keys(f).filter(k=>k.endsWith('.js')&&!k.endsWith('peerjs.min.js')&&!k.endsWith('offline.js'))){
  let js=rewrite(path,text(f[path]));
  if(path==='js/main.js')js=js.replace("loadModels('models.json',","loadModels("+JSON.stringify(models)+",");
  if(path==='js/p2p.js')js=js.replace("new URL('../lib/peerjs.min.js',import.meta.url).href",JSON.stringify(peer));
  imports['ts/'+path]=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
 }
 const page=new DOMParser().parseFromString(text(f['index.html']),'text/html');
 page.querySelectorAll('script,link').forEach(e=>e.remove());
 const style=document.createElement('style');
 style.textContent=['css/style.css','css/app.css'].map(k=>text(f[k])).join('\n').replace(/url\(\.\.\/([^)]+)\)/g,(_,key)=>'url('+url(f[key],key.endsWith('woff2')?'font/woff2':'image/jpeg')+')');
 document.head.replaceChildren(...page.head.childNodes,style);
 document.body.replaceChildren(...page.body.childNodes);
 const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map);
 const main=document.createElement('script');main.type='module';main.textContent="import 'ts/js/main.js'";document.body.append(main);
}
async function init(){
 if(!bundled){$('status').textContent='Game files missing. Extract the entire ZIP before opening.';return}
 document.documentElement.style.setProperty('--cover','url('+url(bundled.files['art/cover.jpg'],'image/jpeg')+')');
 try{db=await openDB();const saved=await state();if(saved?.active){active=saved.active;previous=saved.previous}}catch{db=null}
 render();$('check').onclick=check;$('install').onclick=()=>switchTo(false);$('back').onclick=()=>switchTo(true);$('play').onclick=launch;
 if(db)check();else $('status').textContent='Offline play is available. This window cannot store updates.';
}
init();
