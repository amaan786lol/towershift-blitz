// The launcher sits outside play/ so an older game service worker cannot intercept this updater.
(() => {
  const button=document.getElementById('apply-update'),status=document.getElementById('update-status'),
        bar=document.getElementById('update-progress'),fill=bar?.querySelector('i');
  if(!button||!status||!bar)return;
  const base=new URL('./',location.href),game=new URL('play/',base),manifest=new URL('release.json',base);
  let busy=false,ready=false,version='2.11.0';
  const set=(s,p)=>{status.textContent=s;bar.hidden=false;fill.style.width=p+'%';bar.setAttribute('aria-valuenow',String(p))};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  function workerVersion(w,ms=900){return new Promise(resolve=>{
    if(!w)return resolve(null);
    const c=new MessageChannel();let done=false;
    const finish=v=>{if(done)return;done=true;clearTimeout(t);c.port1.close();resolve(v)};
    const t=setTimeout(()=>finish(null),ms);
    c.port1.onmessage=e=>finish(e.data?.cache||null);
    try{w.postMessage({type:'GET_VERSION'},[c.port2])}catch{finish(null)}
  })}
  async function getRelease(){const r=await fetch(manifest,{cache:'no-store'});if(!r.ok)throw Error('Release information is unavailable.');const x=await r.json();if(!x.version||!x.cache||x.platform!=='web')throw Error('Invalid release information.');return x}
  async function apply(){
    if(ready){location.assign(game.href);return}
    if(busy)return;busy=true;button.disabled=true;button.textContent='Checking…';set('Checking for the latest version…',8);
    try{
      const latest=await getRelease();version=latest.version;
      if(!('serviceWorker' in navigator)){set('This browser does not support offline updates. You can still open the latest online version.',100);ready=true;button.textContent='Open latest version';return}
      set('Preparing the update. Your save will be kept.',20);
      const reg=await navigator.serviceWorker.register(new URL('sw.js',game),{scope:game.href,updateViaCache:'none'});
      if(await workerVersion(reg.active)===latest.cache){
        ready=true;set('You are up to date — Version '+version+' is ready.',100);button.textContent='Play '+version;return;
      }
      // Request a fresh worker even when the installed game uses an older cached version.
      if(!reg.installing&&!reg.waiting)await reg.update();
      let sent=null;const until=Date.now()+90000;
      while(Date.now()<until){
        if(await workerVersion(reg.active,350)===latest.cache){ready=true;set('Update complete! Your game progress has been kept.',100);button.textContent='Play '+version;return}
        if(reg.waiting&&reg.waiting!==sent){sent=reg.waiting;sent.postMessage({type:'APPLY_UPDATE'});set('Installing the new version…',82)}
        else if(reg.installing){set('Downloading the new game files…',48)}
        else if(sent){set('Finishing the update…',92)}
        await wait(300);
      }
      throw Error('The new version has not finished installing. Try again while connected.');
    }catch(e){set('Update not completed. '+(e.message||'Check your connection and try again.'),0);button.textContent='Try update again'}
    finally{button.disabled=false;busy=false}
  }
  button.addEventListener('click',apply);
  // A future release updates this brief's version without requiring a new button implementation.
  getRelease().then(async x=>{
    version=x.version;document.querySelectorAll('[data-release-version]').forEach(e=>e.textContent=x.version);
    if(!('serviceWorker' in navigator))return;
    const reg=await navigator.serviceWorker.getRegistration(game.href);
    if(!busy&&await workerVersion(reg?.active)===x.cache){ready=true;button.textContent='Play '+version;set('You already have the latest web version.',100)}
  }).catch(()=>{});
})();
