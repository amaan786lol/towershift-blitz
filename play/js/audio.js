// All sound is made on the spot with the Web Audio API: effects plus a small band that follows the match.
let C=null,mg,sg,mus,noise,vol={sfx:.8,mus:.5};const last={};
export function start(){if(C){if(C.state!=='running')C.resume().catch(()=>{});return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();mg=C.createDynamicsCompressor();mg.threshold.value=-16;mg.ratio.value=5;mg.connect(C.destination);sg=C.createGain();sg.gain.value=vol.sfx;sg.connect(mg);mus=C.createGain();mus.gain.value=vol.mus*.5;mus.connect(mg);const b=C.createBuffer(1,C.sampleRate,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b;tick();rehearse()}
export function volume(s,m){vol={sfx:s,mus:m};if(C){sg.gain.value=s;mus.gain.setTargetAtTime(m*.5,C.currentTime,.1)}}
export const pause=on=>{if(C)(on?C.suspend():C.resume()).catch(()=>{})};
function tone(f,d,o={}){if(!C)return;const t=C.currentTime+(o.at||0),n=C.createOscillator(),g=C.createGain();n.type=o.type||'triangle';n.frequency.setValueAtTime(f,t);if(o.to)n.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);const v=(o.v??.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a??.004));g.gain.exponentialRampToValueAtTime(.0008,t+d);let e=g;if(o.lp){const l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);e=l}if(o.pan){const p=C.createStereoPanner?.();if(p){p.pan.value=Math.max(-1,Math.min(1,o.pan));e.connect(p);e=p}}n.connect(g);e.connect(o.out||sg);n.start(t);n.stop(t+d+.02)}
function hiss(d,o={}){if(!C)return;const t=C.currentTime+(o.at||0),n=C.createBufferSource(),g=C.createGain(),f=C.createBiquadFilter();n.buffer=noise;n.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q??.8;g.gain.setValueAtTime(o.v??.25,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(f);f.connect(g);g.connect(o.out||sg);n.start(t,Math.random()*.8);n.stop(t+d+.02)}
const seq=(ns,step,o)=>ns.forEach((n,i)=>n&&tone(n,o.d||.18,{...o,at:(o.at||0)+i*step}));
const N=n=>440*Math.pow(2,(n-69)/12);
const S={
  // Impacts and air pressure only. Music drops out as the barrier closes.
  invoke:()=>{hiss(1.3,{f:210,to:4500,q:1.1,v:.21});tone(46,1.33,{to:128,v:.24,type:'sine'});hiss(.61,{at:.46,f:3600,to:320,v:.13})},
  seal:()=>{tone(128,.95,{to:32,v:.52,type:'sine'});hiss(.75,{f:1200,to:76,v:.43,q:.45});tone(330,.16,{to:39,v:.16})},
  verdict:()=>{hiss(.147,{f:7100,to:1350,q:1.7,v:.19});tone(750,.093,{to:82,v:.122,type:'triangle'});tone(117,.26,{to:36,v:.22,type:'sine',at:.03})},
  gather:()=>{hiss(.86,{f:125,to:3310,v:.24,q:1.13});tone(37,.79,{to:162,v:.26,type:'sine'})},
  // A held breath under each line, a fifth higher every time.
  chant:({i=0,last})=>{const r=38+[0,3,7,12][i%4];for(const [n,v] of [[0,.1],[7,.055],[12.08,.035],[15,.02]])tone(N(r+n),2.1,{type:n?'triangle':'sine',v,a:.22,lp:900});hiss(1.5,{f:260,to:last?2600:900,q:1.6,v:.075});tone(52,.7,{type:'sine',to:36,v:.26})},
  chantdone:()=>{tone(74,1.1,{type:'sine',to:27,v:.55});hiss(.7,{f:3200,to:160,v:.26,q:.5});for(const n of [50,57,62,69])tone(N(n),1.3,{type:'triangle',v:.07,a:.01,lp:2600})},
  chantbreak:()=>{hiss(.3,{f:2400,to:300,v:.2});tone(210,.3,{to:70,v:.16})},
  // boot on glass, then the glass answering
  step:({side=0,big})=>{tone(big?86:98,big?.5:.19,{type:'sine',to:34,v:big?.5:.17});const n=[74,81,79,86][side%4];tone(N(n),big?.9:.42,{type:'sine',v:big?.06:.026,a:.012,at:.02});tone(N(n+7),.5,{type:'sine',v:.012,a:.02,at:.07})},
  shatter:()=>{hiss(.98,{f:3630,to:188,v:.4,q:.45});tone(160,1.25,{to:28,type:'sine',v:.49});for(let i=0;i<9;i++)hiss(.12,{at:.025+i*.044,f:6500-i*459,to:1800,q:5,v:.082})},
  unseal:()=>hiss(.53,{f:4000,to:155,v:.23,q:.52}),
  atk:({h,me,x})=>{const v=me?.2:.07,pan=(x||0)/22;if(h==='rook'){hiss(.12,{f:500,to:180,v:v*1.6});tone(150,.12,{to:60,v:v*1.5,pan})}else if(h==='zip')tone(900,.09,{type:'square',to:320,v:v*.45,lp:4200,pan});else if(h==='patch'){hiss(.14,{f:1600,to:700,v:v*.7});tone(420,.1,{to:260,v:v*.5,pan})}else if(h==='nova')tone(620,.2,{type:'sine',to:930,v:v*.9,pan});else if(h==='duck')seq([520,680,840],.035,{d:.07,type:'sine',v:v*.8,pan});else{tone(110,.2,{type:'sine',to:70,v:v*1.8,pan});tone(330,.12,{type:'square',v:v*.25,lp:1400,pan})}},
  hit:({big})=>{tone(big?210:320,.08,{type:'square',to:big?90:170,v:big?.2:.12,lp:2600});hiss(.05,{f:big?1400:2600,v:big?.2:.1})},hurt:()=>{tone(180,.16,{type:'sawtooth',to:80,v:.2,lp:1100});hiss(.08,{f:700,v:.16})},
  ko:({me})=>{const v=me?1:.45;tone(520,.32,{type:'square',to:70,v:.16*v,lp:2400});hiss(.35,{f:1800,to:200,v:.28*v});if(me)seq([N(76),N(83)],.07,{d:.16,v:.16,at:.06})},
  splash:()=>{hiss(.4,{f:900,to:300,v:.3,q:.4});tone(260,.22,{type:'sine',to:520,v:.12,at:.05})},fall:()=>tone(760,.6,{type:'triangle',to:120,v:.16}),
  capture:()=>{seq([N(67),N(71),N(74),N(79)],.075,{d:.32,type:'square',v:.12,lp:3400});seq([N(55),0,N(55),N(62)],.075,{d:.3,v:.24})},lost:()=>seq([N(67),N(63),N(58)],.12,{d:.3,type:'square',v:.12,lp:1800}),neutral:()=>seq([N(69),N(69)],.09,{d:.12,v:.16}),
  spawn:()=>seq([N(60),N(67),N(72)],.06,{d:.18,type:'sine',v:.18}),dash:()=>hiss(.22,{f:900,to:3600,v:.2,q:1.2}),shield:()=>{tone(420,.3,{type:'sine',to:840,v:.16});tone(630,.3,{type:'sine',to:1260,v:.08})},pop:()=>{hiss(.12,{f:3800,v:.18});tone(1200,.1,{type:'sine',to:500,v:.12})},
  slam:()=>{tone(120,.45,{type:'sine',to:34,v:.6});hiss(.35,{f:420,to:90,v:.4})},bass:()=>{tone(92,.55,{type:'sine',to:36,v:.6});tone(184,.3,{type:'square',to:60,v:.14,lp:600})},build:()=>{[0,.06,.12].forEach((a,i)=>{tone(190+i*70,.09,{type:'square',v:.14,at:a,lp:1600});hiss(.05,{f:900,v:.14,at:a})})},break:()=>{hiss(.26,{f:800,to:240,v:.3});tone(160,.2,{type:'square',to:70,v:.12,lp:900})},
  quack:()=>{for(const a of[0,.13]){tone(560,.11,{type:'sawtooth',to:330,v:.16,lp:1500,at:a});tone(840,.09,{type:'square',to:500,v:.05,lp:2200,at:a})}},squeak:()=>tone(900+Math.random()*300,.1,{type:'sine',to:1700,v:.13}),
  ult:({me})=>{const v=me?1:.5;seq([N(62),N(69),N(74),N(81)],.05,{d:.4,type:'sawtooth',v:.09*v,lp:3000});hiss(.5,{f:500,to:4200,v:.16*v,q:1.4})},pad:()=>{tone(260,.4,{type:'sine',to:1040,v:.26});hiss(.35,{f:700,to:2600,v:.1})},gem:({me})=>seq([N(79),N(84),N(88)],.05,{d:.2,type:'sine',v:me?.2:.08}),chest:()=>seq([N(67),N(72),N(76),N(79),N(84),N(88)],.08,{d:.35,type:'square',v:.12,lp:4000}),
  tower:()=>tone(240,.16,{type:'square',to:110,v:.07,lp:1500}),tur:()=>tone(700,.07,{type:'square',to:300,v:.06,lp:3000}),bridge:()=>seq([N(60),N(64),N(67),N(72)],.05,{d:.14,type:'square',v:.07,lp:3000}),off:()=>seq([N(67),N(60)],.08,{d:.12,type:'square',v:.06,lp:2000}),call:({k,me})=>{const b=[0,[64,64],[72,76],[67,74],[69,62]][k]||[64];seq(b.map(N),.09,{d:.15,type:'square',v:me?.14:.09,lp:3000})},
  crystal:({n})=>tone(N(76+Math.min(14,[0,2,4,7,9,12,14][Math.min(6,n|0)])),.14,{type:'sine',v:.16}),drop:()=>{seq([N(76),N(71),N(66)],.05,{d:.12,type:'square',v:.1,lp:2600});hiss(.16,{f:3000,v:.1})},ram:({big})=>{tone(big?100:150,.3,{to:42,type:'square',v:big?.34:.22,lp:700});hiss(.22,{f:1000,to:260,v:big?.4:.26})},gate:()=>{seq([330,220],.09,{d:.16,type:'square',v:.16,lp:1600});hiss(.14,{f:2200,v:.2})},thud:()=>{tone(130,.16,{type:'sine',to:50,v:.34});hiss(.08,{f:400,v:.16})},cannon:({me})=>{tone(170,.18,{to:50,v:me?.26:.12});hiss(.12,{f:700,to:220,v:me?.2:.09})},rush:()=>seq([N(72),N(79),N(76),N(84)],.07,{d:.25,type:'square',v:.12,lp:3800}),
  ui:()=>tone(620,.05,{type:'square',to:760,v:.07,lp:3000}),ok:()=>seq([N(72),N(79)],.055,{d:.12,type:'square',v:.1,lp:3600}),back:()=>tone(520,.07,{type:'square',to:360,v:.07,lp:2600}),no:()=>seq([196,165],.08,{d:.12,type:'square',v:.1,lp:1500}),coin:()=>seq([N(83),N(88)],.06,{d:.22,type:'square',v:.08,lp:5000}),level:()=>seq([N(67),N(71),N(74),N(79),N(83)],.09,{d:.4,type:'square',v:.12,lp:3800}),
  count:()=>tone(N(64),.14,{type:'square',v:.16,lp:2600}),go:()=>{seq([N(76),N(76)],.0,{d:.5,type:'square',v:.12,lp:3600});tone(N(52),.5,{v:.3})},alarm:()=>seq([N(74),N(69),N(74),N(69)],.11,{d:.12,type:'square',v:.12,lp:2200}),tick:()=>tone(N(81),.05,{type:'square',v:.1,lp:4000}),
  win:()=>{seq([N(67),N(67),N(67),N(72),0,N(71),N(72),N(76),0,N(79)],.115,{d:.42,type:'square',v:.13,lp:4000});seq([N(48),0,N(52),N(55),0,N(53),N(55),N(60)],.115,{d:.4,v:.26})},lose:()=>seq([N(67),N(65),N(63),N(58)],.2,{d:.5,type:'triangle',v:.24})};
const GAP={atk:35,hit:40,tower:60,tur:60,crystal:35,squeak:60,cannon:60,pop:50};
export function sfx(k,o={}){if(!C||vol.sfx<=0||!S[k])return;const t=performance.now();if(t-(last[k]||0)<(GAP[k]??25))return;last[k]=t;try{S[k](o)}catch{}}
/* music: a 16-step loop with parts that join in as the match heats up */
let mode='menu',step=0,next=0,lv=1;
const SONG={menu:{b:96,root:[45,41,48,43],arp:[0,7,12,16,12,7,12,7],drum:0},match:{b:124,root:[45,45,41,43],arp:[0,12,7,12,3,12,7,10],drum:1},final:{b:142,root:[45,41,43,47],arp:[0,12,15,12,7,12,15,19],drum:2},rally:{b:132,root:[43,43,48,50],arp:[0,7,12,7,4,7,12,16],drum:2}};
export function music(m){if(m===mode)return;mode=m;step=0}
function tick(){setInterval(()=>{if(!C||C.state!=='running'||mode==='off'||vol.mus<=0){next=C?C.currentTime+.05:0;return}const s=SONG[mode],sp=60/s.b/4;if(next<C.currentTime-.3)next=C.currentTime+.05;while(next<C.currentTime+.16){const at=next-C.currentTime,i=step%16,bar=(step>>4)%4,r=s.root[bar],o={out:mus,at};
      if(i%8===0||s.drum&&(i===6||i===11||i===14))tone(N(r-12),sp*(i%8===0?3.2:1.4),{...o,type:'triangle',v:.5});if(i%2===0)tone(N(r+12+s.arp[(i/2+bar*(s.drum?1:0))%8]),sp*1.7,{...o,type:'square',v:mode==='menu'?.05:.07,lp:mode==='final'?3200:2000});
      if(s.drum){if(i%8===0||s.drum>1&&i%4===0)tone(130,.12,{...o,type:'sine',to:44,v:.55});if(i%8===4)hiss(.12,{...o,f:1900,v:.22});if(i%2===0||s.drum>1)hiss(.03,{...o,f:7500,type:'highpass',v:i%4===2?.1:.05})}else if(i%16===0)[0,3,7].forEach(q=>tone(N(r+12+(q===3&&(r===41||r===48||r===43)?4:q)),sp*13,{...o,type:'sine',v:.07,a:.3}));
      if(bar===3&&i>=12&&s.drum)hiss(.05,{...o,f:1600+i*90,v:.14});next+=sp;step++}},40)}

// His voice: recordings that live inside the game, so they need no network and sound the same on every phone.
const takes={},talking=new Set();
async function rehearse(){
 if(takes.ready||!C)return;takes.ready=1;
 const {VOICE}=await import('./voice.js');
 for(const k in VOICE)try{const raw=atob(VOICE[k]),b=new Uint8Array(raw.length);for(let i=0;i<b.length;i++)b[i]=raw.charCodeAt(i);takes[k]=await C.decodeAudioData(b.buffer)}catch{}
}
export function speak(chant,line){
 rehearse();const buf=takes[chant+'.'+line];if(!C||!buf||vol.sfx<.02)return;
 const n=C.createBufferSource(),g=C.createGain(),t=C.currentTime;n.buffer=buf;g.gain.value=1.15;n.connect(g);g.connect(sg);n.start();
 // the band drops back while he speaks
 mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(vol.mus*.14,t,.08);mus.gain.setTargetAtTime(vol.mus*.5,t+buf.duration*.8,.5);
 const it=[n,g];talking.add(it);n.onended=()=>talking.delete(it)
}
export function hushed(){for(const [n,g] of talking){const t=C.currentTime;g.gain.setTargetAtTime(0,t,.05);try{n.stop(t+.3)}catch{}}talking.clear()}
