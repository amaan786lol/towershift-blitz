// Puts the visitor's own device first, and shows the matching steps once a download starts.
{const ua=navigator.userAgent,$=s=>document.querySelector(s),nav=$('.get nav'),cols=$('.cols');
const best=/Android/i.test(ua)?'android':/Windows/i.test(ua)?'windows':'browser';
const link=nav.querySelector(`[data-os=${best}]`),steps=document.getElementById(best);
link.classList.add('best');nav.prepend(link);cols.prepend(steps);
if(/iPhone|iPod|iPad/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1)link.querySelector('small').textContent='No download needed';
// apps with their own built-in browser usually refuse downloads
if(/Instagram|FBAN|FBAV|FB_IAB|Snapchat|TikTok|musical_ly|Bytedance|Line\/|MicroMessenger/i.test(ua))$('.inapp').hidden=false;
for(const a of nav.children)if(a.dataset.os!=='browser')a.addEventListener('click',()=>setTimeout(()=>{const s=document.getElementById(a.dataset.os);s.classList.add('now');s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})},600))}
