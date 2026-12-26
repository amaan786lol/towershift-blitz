// Puts the visitor's own device first, fetches the Windows zip, and shows the matching steps once a download is there.
{const ua=navigator.userAgent,$=s=>document.querySelector(s),nav=$('.get nav'),cols=$('.cols'),line=$('.free'),say=t=>{line.textContent=t;line.classList.add('on')};
const android=/Android/i.test(ua),apple=/iPhone|iPod|iPad/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1;
const best=android?'android':/Windows/i.test(ua)?'windows':'browser';
const link=nav.querySelector(`[data-os=${best}]`);
link.classList.add('best');nav.prepend(link);cols.prepend(document.getElementById(best));
if(apple)link.querySelector('small').textContent='No download needed';
// apps with their own built-in browser usually refuse downloads
if(/Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|Bytedance|Line\/|MicroMessenger/i.test(ua))$('.inapp').hidden=false;
const show=os=>{const s=document.getElementById(os);s.classList.add('now');s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
nav.querySelector('[data-os=android]').addEventListener('click',()=>setTimeout(show,600,'android'));

// GitHub takes no file over 100 MB, so the Windows zip lies in pc/ in pieces: fetch them, join them, save the zip.
const pc=nav.querySelector('[data-os=windows]'),big=pc.querySelector('b'),small=pc.querySelector('small'),d=pc.dataset,total=+d.bytes,piece=+d.piece,parts=d.parts.split(' '),have=[];let busy=false,zip='';
const save=()=>{const a=document.createElement('a');a.href=zip;a.download=d.name;document.body.append(a);a.click();a.remove()};
const mb=n=>Math.floor(n/1e6),size=mb(total+5e5),wait=ms=>new Promise(r=>setTimeout(r,ms));
const tick=n=>{pc.style.setProperty('--p',(n/total*100).toFixed(1));small.textContent=`${mb(n)} of ${size} MB`};
const get=async i=>{const before=i*piece,want=Math.min(piece,total-before),r=await fetch(parts[i]);if(!r.ok)throw Error('status '+r.status);
  const rd=r.body.getReader(),bits=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;bits.push(value);n+=value.length;tick(before+n)}
  if(n!==want)throw Error('piece cut short');return new Blob(bits)};
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
pc.addEventListener('click',async e=>{e.preventDefault();if(busy)return;
  if(android||apple){small.textContent='Needs a Windows PC';say('Open this page on your PC to get it.');return}
  if(zip)return save();
  busy=true;pc.classList.add('busy');pc.setAttribute('aria-busy','true');big.textContent='Downloading';say('Keep this page open until it is done.');tick(have.length*piece);
  try{while(have.length<parts.length)for(let go=1;;go++)try{have.push(await get(have.length));break}catch(x){if(go===3)throw x;tick(have.length*piece);await wait(1200*go)}
    zip=URL.createObjectURL(new Blob(have,{type:'application/zip'}));save();
    big.textContent='Download done';small.textContent='Press to save it again';say(`Look for ${d.name} in your downloads.`);
    const r=pc.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)setTimeout(show,1200,'windows');else document.getElementById('windows').classList.add('now')}
  catch{big.textContent='Press to carry on';small.textContent=`Stopped at ${mb(have.length*piece)} of ${size} MB`;say('The download stopped. Check your internet, then press the button again.')}
  busy=false;pc.classList.remove('busy');pc.removeAttribute('aria-busy')})}
