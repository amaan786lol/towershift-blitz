import {glyph} from './symbols.js';
import * as F from './foundry.js';
// The on-screen display during a match, in the style of the game in the video.
import {ico,HICO,PICO} from './icons.js';
import {MAPS,clamp,hyp} from './maps.js';
import {KIT,CALLS} from './blitz.js';
import {PARTS} from './models.js';
import {FCOL} from './rally.js';
const $=s=>document.querySelector(s);
const SHORT={zenith:['Horizon','Star'],hush:['Erase','Zero'],lava:['Guard','Caldera'],flint:['Breach', 'Iron Curtain'],echo:['Silence', 'Shock Dome'],moss:['Regrow', 'Spring Rain'],ember:['Ignite', 'Firewheel'],rook:['Guard','Slam'],zip:['Dash','Overdrive'],patch:['Wall','Turret'],nova:['Shield','Gravity'],duck:['Tub','Storm'],ali:['Bass','Encore'],rift:['Beacon','Surge'],frost:['Armor','Blizzard']};
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const ord=n=>['','1ST','2ND','3RD'][n]||n+'TH';
export const mmss=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};
export const CC=['#ffd35a','#ff8fd0','#6dffa8','#7fe6ff'];
const put=(el,t)=>{if(el._t!==t){el._t=t;el.textContent=t;return true}return false};
const css=(el,k,v)=>{const m=el._c??={};if(m[k]!==v){m[k]=v;el.style.setProperty(k,v)}};
export class Hud{
  constructor(input){this.input=input;this.el=$('#hud');this.e={};for(const k of['h-mode','h-map','s1','s2','clock','score','rscore','r-place','r-cr','r-clock','board','banner','feed','hint','dead','offer','grow','calls','mini','b-atk','b-ab','b-ul','b-bo','b-talk','b-pause','net'])this.e[k]=$('#'+k);this.q=[];
    this.e['b-pause'].innerHTML=ico('pause');this.e['b-bo'].querySelector('span').before(...this.frag(ico('rocket')));this.e['b-talk'].innerHTML=ico('talk');
    this.e.calls.innerHTML=CALLS.map((c,i)=>`<button data-c="${i+1}" style="--c:${CC[i]}"><kbd>${i+1}</kbd>${c}</button>`).join('');
    this.e.calls.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();input.press.call=+b.dataset.c;this.e.calls.classList.remove('open')});
    this.e['b-talk'].addEventListener('pointerdown',e=>{e.preventDefault();this.e.calls.classList.toggle('open')});
    this.e.offer.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||performance.now()-(this.ofT||0)<320)return;e.preventDefault();input.press.pick=+b.dataset.p})}
  frag(h){const t=document.createElement('template');t.innerHTML=h;return t.content.childNodes}
  // m: {kind, mode, map label, hero, noab}
  begin(m){this.m=m;const c=this.el.classList;c.toggle('rally',m.kind==='rally');c.toggle('noab',!!m.noab);c.remove('of');this.touch();this.el.hidden=false;put(this.e['h-mode'],m.mode);put(this.e['h-map'],m.label);for(const k of['banner','feed','hint','dead','offer','net'])this.e[k].innerHTML='';this.q=[];this.cur=null;this.ofk='';this.bT=0;this.mT=0;this.st=null;this.e.calls.classList.remove('open');this.e.score.classList.remove('low');this.e.rscore.classList.remove('low');this.hintK='';if(m.kind==='blitz')this.kit(m.hero)}
  touch(){const t=this.input.touch;if(this.t0!==t){this.t0=t;this.el.classList.toggle('touch',t);if(this.m?.kind==='blitz')this.kit(this.m.hero);put(this.e['b-bo'].querySelector('span'),t?'BOOST':'SPACE')}}
  kit(h){if(F.units[h])SHORT[h]=[KIT[h].ab,KIT[h].ult];this.m.hero=h;const k=KIT[h],t=this.input.touch,L=[k.atk,t?SHORT[h][0]:'SPACE',t?SHORT[h][1]:'Q'];['b-atk','b-ab','b-ul'].forEach((id,i)=>{const b=this.e[id];b.querySelector('.ico')?.remove();b.querySelector('span').before(...this.frag(h==='hush'?glyph(['combo','erase','ultimate'][i]).replace('class="rune"','class="rune ico"'):ico(HICO[h][i])));put(b.querySelector('span'),i?L[i]:'');b.setAttribute('aria-label',[k.atk,k.ab,k.ult][i])})}
  hide(){this.el.hidden=true}
  // p: 0 small news, 1 normal, 2 must be seen
  banner(t,sub='',cls='',dur=1.7,p=1){if(this.cur&&this.cur.p>p&&this.cur.left>.3){if(p>0)this.q.push([t,sub,cls,dur,p]);return}if(this.cur&&this.cur.p===p&&this.cur.age<.75&&p>0){if(this.q.length<2)this.q.push([t,sub,cls,dur,p]);return}this.show(t,sub,cls,dur,p)}
  show(t,sub,cls,dur,p){for(const o of this.e.banner.children)o.remove();const d=document.createElement('div');d.className='bn '+cls+(p===0?' sm':'');d.innerHTML=`<div><b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>`;this.e.banner.append(d);this.cur={d,left:dur,age:0,p}}
  news(t,mine){const d=document.createElement('div');d.className=mine?'b':'r';d.textContent=t;this.e.feed.prepend(d);while(this.e.feed.children.length>4)this.e.feed.lastChild.remove();setTimeout(()=>d.remove(),5200)}
  hint(k,t,x,ok){if(this.hintK===k)return;this.hintK=k;this.e.hint.innerHTML=k?`<div class="hc${ok?' ok':''}"><b>${esc(t)}</b><p>${esc(x)}</p></div>`:''}
  pulse(el){el.classList.remove('up');void el.offsetWidth;el.classList.add('up')}
  net(t){const n=this.e.net;if(n._n===t)return;n._n=t;n.innerHTML=t?`<div class="bn w"><div><b>RECONNECTING</b><span>${esc(t)}</span></div></div>`:''}
  update(dt,S,meI,stage,team){this.touch();const c=this.cur;if(c){c.left-=dt;c.age+=dt;if(c.left<=0){if(!c.out){c.out=1;c.d.classList.add('out');c.left=.22}else{c.d.remove();this.cur=null}}}if(!this.cur&&this.q.length)this.show(...this.q.shift());
    if((this.bT-=dt)>0)return;this.bT=.05;const e=this.e;
    if(S.kind==='blitz'){const me=S.P[meI],T=team;const a=S.held(T),b=S.held(3-T);if(put(e.s1,String(a))&&S.t>.5)this.pulse(e.s1);if(put(e.s2,String(b))&&S.t>.5)this.pulse(e.s2);put(e.clock,mmss(S.phase==='ready'?S.len:S.left));e.score.classList.toggle('low',S.phase==='sudden'||S.left<=10&&S.phase==='play');
      if(me){if(me.hero!==this.m.hero)this.kit(me.hero);const K=KIT[me.hero];css(e['b-ab'],'--cd',(clamp(me.ab/K.abCd,0,1)*100).toFixed(0)+'%');css(e['b-ul'],'--ch',me.ult.toFixed(0)+'%');e['b-ul'].classList.toggle('on',me.ult>=100);
        const d=me.st!=='alive'&&S.phase!=='over';if(d){if(!e.dead.firstChild)e.dead.innerHTML='<b></b><span></span>';put(e.dead.firstChild,String(Math.max(1,Math.ceil(me.rt))));put(e.dead.lastChild,this.koBy||'BACK IN A MOMENT')}else if(e.dead.firstChild)e.dead.innerHTML=''}
      if((this.mT-=.05)<=0){this.mT=.1;this.mini(S,meI,stage,T)}}
    else{const f=S.F[meI];if(f){put(e['r-place'],ord(f.place));e['r-place'].classList.toggle('lo',f.place>3);put(e['r-cr'],String(f.cr|0));put(e['r-clock'],mmss(S.phase==='ready'?S.len:S.left));e.rscore.classList.toggle('low',S.left<=10&&S.phase==='play');css(e['b-bo'].querySelector('i'),'background',`conic-gradient(transparent ${f.boost.toFixed(0)}%,rgba(7,12,26,.8) 0)`);
        css(e.grow.firstElementChild,'width',(clamp(f.xp/f.need,0,1)*100).toFixed(0)+'%');put(e.grow.lastElementChild,f.offer?'PICK A PART':'NEXT PART');
        const d=f.st!=='alive'&&S.phase!=='over';if(d){if(!e.dead.firstChild)e.dead.innerHTML='<b></b><span></span>';put(e.dead.firstChild,String(Math.max(1,Math.ceil(f.rt))));put(e.dead.lastChild,this.koBy||'REBUILDING')}else if(e.dead.firstChild)e.dead.innerHTML='';
        const k=f.offer&&S.phase==='play'?f.offer.join()+f.lv+'/'+(f.oN||0):'';if(k!==this.ofk){this.ofk=k;this.ofT=performance.now();e.offer.innerHTML=k?f.offer.map((p,i)=>`<button data-p="${i}"><kbd>${i+1}</kbd>${ico(PICO[p])}<b>${PARTS[p].name}</b><small>${PARTS[p].info}</small><em></em></button>`).join(''):''}if(k)for(const b of e.offer.querySelectorAll('em'))css(b,'transform',`scaleX(${clamp(f.oT/9,0,1).toFixed(2)})`);this.el.classList.toggle('of',!!k)}
      if((this.mT-=.05)<=0||this.lp!==f?.place){this.mT=.4;this.lp=f?.place;const L=S.order.slice(0,8),h=L.map((q,i)=>`<li class="${q.id===meI?'me':''}" style="--c:${FCOL[q.c%8]}"><b>${i+1}</b><span>${esc(q.name)}</span><em>${q.cr|0}</em></li>`).join('');if(e.board._h!==h){e.board._h=h;e.board.innerHTML=h}}}}
  mini(S,meI,stage,team){if(S.domain)return;const cv=this.e.mini,w=cv.clientWidth*2,h=cv.clientHeight*2;if(!w)return;const m=S.m,s=Math.sin(this.yaw??stage.yaw),c=Math.cos(this.yaw??stage.yaw),key=S.map+w+'/'+h+'/'+s.toFixed(1);if(S.phase!=='over')this.yaw=stage.yaw;const B=m.bounds,sx=Math.abs((B[2]-B[0])*c)+Math.abs((B[3]-B[1])*s),sy=Math.abs((B[2]-B[0])*s)+Math.abs((B[3]-B[1])*c),k=Math.min(w/sx,h/sy)*.92,ox=(B[0]+B[2])/2,oz=(B[1]+B[3])/2;const X=(x,z)=>((x-ox)*c-(z-oz)*s)*k+w/2,Y=(x,z)=>((x-ox)*s+(z-oz)*c)*k+h/2;
    if(!this.st||this.st.key!==key){const o=document.createElement('canvas');o.width=cv.width=w;o.height=cv.height=h;const g=o.getContext('2d');g.lineCap='butt';for(const b of m.bridges){g.strokeStyle=b.sw?'rgba(127,243,255,.4)':'rgba(230,238,255,.6)';g.lineWidth=Math.max(3,b.w*k*.8);g.beginPath();g.moveTo(X(b.ax,b.az),Y(b.ax,b.az));g.lineTo(X(b.bx,b.bz),Y(b.bx,b.bz));g.stroke()}g.fillStyle='rgba(166,210,190,.85)';if(m.theme==='stadium')g.fillStyle='rgba(190,200,235,.85)';for(const i of m.isles){g.beginPath();if(i.r)g.arc(X(i.x,i.z),Y(i.x,i.z),i.r*k,0,7);else{const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[X(i.x+a*i.w,i.z+b*i.d),Y(i.x+a*i.w,i.z+b*i.d)]);const x0=Math.min(...q.map(p=>p[0])),x1=Math.max(...q.map(p=>p[0])),y0=Math.min(...q.map(p=>p[1])),y1=Math.max(...q.map(p=>p[1]));g.roundRect(x0,y0,x1-x0,y1-y0,i.c*k)}g.fill()}this.st={key,o}}
    const g=cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(this.st.o,0,0);const me=S.P[meI],COL=['#ffc53a','#2f7df6','#f0434f'],rel=t=>t===0?0:t===team?1:2;
    for(const t of S.T){const x=X(t.x,t.z),y=Y(t.x,t.z),r=t.home?11:9,hot=t.n&&t.n[1]&&t.n[2]||t.own&&t.n?.[3-t.own];g.beginPath();if(t.home){g.moveTo(x,y-r*1.3);g.lineTo(x+r,y-r*.2);g.lineTo(x+r,y+r);g.lineTo(x-r,y+r);g.lineTo(x-r,y-r*.2)}else g.arc(x,y,r,0,7);g.closePath();g.fillStyle=COL[rel(t.own)];g.strokeStyle='#0b1426';g.lineWidth=4;g.stroke();g.fill();if(hot&&S.t*4%2<1){g.beginPath();g.arc(x,y,r+7,0,7);g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}}
    for(const p of S.P){if(p.st!=='alive'||p===me)continue;const mine=p.team===team;if(!mine&&!S.P.some(a=>a.team===team&&a.st==='alive'&&hyp(a.x-p.x,a.z-p.z)<17))continue;g.beginPath();g.arc(X(p.x,p.z),Y(p.x,p.z),5,0,7);g.fillStyle=mine?'#8cc5ff':'#ff6b72';g.strokeStyle='#0b1426';g.lineWidth=3;g.stroke();g.fill()}
    if(me){const x=X(me.x,me.z),y=Y(me.x,me.z),dx=Math.sin(me.h),dz=Math.cos(me.h),a=Math.atan2(dx*s+dz*c,dx*c-dz*s);g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(11,0);g.lineTo(-7,-8);g.lineTo(-3,0);g.lineTo(-7,8);g.closePath();g.fillStyle='#fff';g.strokeStyle='#0b1426';g.lineWidth=4;g.stroke();g.fill();g.restore()}}
}
