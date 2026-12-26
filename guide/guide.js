'use strict';
const $=q=>document.querySelector(q);
const tabs=[...document.querySelectorAll('[role=tab]')];
function select(panel,focus=false){
  for(const tab of tabs){
    const id=tab.getAttribute('aria-controls'),active=panel===id;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    document.getElementById(id).hidden=!active;
    if(active&&focus)tab.focus();
  }
}
const ua=navigator.userAgent;
const os=/iPhone|iPod|iPad/i.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1)?'ios':
  /Windows|CrOS|Macintosh|X11/.test(ua)&&!/Android/i.test(ua)?'pc':'android';
select(os);
for(const [i,tab] of tabs.entries()){
  tab.onclick=()=>select(tab.getAttribute('aria-controls'));
  tab.onkeydown=e=>{
    const idx={Home:0,End:2,ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3}[e.key];
    if(idx!==undefined){e.preventDefault();select(tabs[idx].getAttribute('aria-controls'),true)}
  };
}
const amb=$('#rain'),toggle=$('#ambience');
amb.volume=.17;
const sync=()=>{
  toggle.setAttribute('aria-pressed',String(!amb.paused));
  $('#soundtext').textContent=amb.paused?'Sound off':'Sound on';
};
toggle.onclick=async()=>{
  try{if(amb.paused)await amb.play();else amb.pause();sync()}
  catch{$('#soundtext').textContent='Try sound again'}
};
amb.onpause=sync;amb.onplaying=sync;
document.addEventListener('visibilitychange',()=>{if(document.hidden)amb.pause()});
window.addEventListener('pagehide',()=>amb.pause());

const gift=new URL('./',location.href);
gift.search='?gift=friend';
const isGift=new URLSearchParams(location.search).get('gift')==='friend';
if(isGift){
  $('#welcome').hidden=false;
  $('.intro p').textContent='A friend sent you a gift.';
  $('#gifts h2').textContent='Pass it on';
  document.title='100 friend coins · Tower Shift Blitz';
}
const msg='I saved you 100 coins in Tower Shift Blitz! Open this in your usual browser and tap Claim 100 coins. '+gift.href;
$('#whatsapp').href='https://wa.me/?text='+encodeURIComponent(msg);
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(gift.href);$('#copied').textContent='Gift link copied.'}
  catch{$('#copied').textContent=gift.href}
};

// Join the four original Windows files in order. Keep good parts for a retry.
const win=$('#windows'),out=$('#progress'),parts=[],sizes=[36369658,36369658,36369658,36369656];
let zipURL;
async function getPart(i){
  const res=await fetch('./pc/4bde6e55-'+(i+1)+'.bin');
  if(!res.ok)throw Error('Part unavailable');
  const data=await res.blob();
  if(data.size!==sizes[i])throw Error('Incomplete part');
  return data;
}
win.onclick=async()=>{
  if(os==='android'||os==='ios'){out.textContent='For this version, open the guide on your Windows PC.';return}
  win.disabled=true;
  try{
    for(let n=parts.length;n<4;n++){
      out.textContent='Downloading part '+(n+1)+' of 4…';
      parts.push(await getPart(n));
    }
    zipURL??=URL.createObjectURL(new Blob(parts,{type:'application/zip'}));
    const a=document.createElement('a');
    a.href=zipURL;a.download='Towershift-Blitz-PC.zip';document.body.append(a);a.click();a.remove();
    out.textContent='Look for the ZIP in your downloads.';
    win.textContent='Save ZIP again';
  }catch{
    win.textContent='Resume download';
    out.textContent='Download interrupted. Try again or use the browser version.';
  }finally{win.disabled=false}
};
addEventListener('beforeunload',e=>{if(win.disabled)e.preventDefault()});

// Read and save through the web game's own profile code, before its 3D renderer loads.
const claim=$('#claim');
claim.onclick=async()=>{
  if(claim.disabled)return;
  claim.disabled=true;
  try{
    const store=await import('../play/js/save.js');
    const redeem=()=>{
      const p=store.load();
      if(p.seen.friendGiftV1)return false;
      if(!Number.isSafeInteger(p.coins)||p.coins<0)throw Error('Invalid profile');
      p.coins+=100;
      p.seen.friendGiftV1=1;
      store.save();
      const check=store.load();
      if(check.coins!==p.coins||!check.seen.friendGiftV1)throw Error('Saving is blocked');
      return true;
    };
    const first=navigator.locks?await navigator.locks.request('ts-friend-gift',redeem):redeem();
    $('#welcome h2').textContent=first?'100 coins added':'Gift already claimed';
    $('#welcome p').textContent='Your balance is '+store.P.coins.toLocaleString('en')+' coins. Open Heroes in the web game to browse skins.';
    const play=document.createElement('a');
    play.textContent='Play now';play.href='../play/';play.className='primary';claim.replaceWith(play);
  }catch{
    $('#welcome p').textContent='Could not save your coins. Open this link in your usual browser and allow site storage.';
    claim.disabled=false;
  }
};
