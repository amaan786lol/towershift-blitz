import {glyph} from './symbols.js';
import {ico,pic} from './icons.js';
import {MAPS,MAP_IDS} from './maps.js';
import {P,badge} from './save.js';
import {tag} from './verified.js';
export const wordmark=`<span class="ts-logo">${glyph('bolt')}<span>TOWER<i>SHIFT</i></span></span>`;
export const artwork=`<div aria-hidden="true" class="ha-sky">
 <div class="ha-orbits"><i></i><i></i><i></i><i></i><b></b></div>
 <div class="ha-stars"></div><div class="hush-art"></div>
 <div class="ha-stars ha-fg"></div></div>`;
function fightOptions(){
 return `<div class="ha-options">
 <div class="ha-map">${glyph('map')}<select id="h-map-choice" aria-label="Choose a battlefield">${MAP_IDS.map(k=>`<option value="${k}" ${k===(P.map||'sky')?'selected':''}>${MAPS[k].name}</option>`).join('')}</select>${glyph('down')}</div>
 <button class="h-primary" data-a="hushplay">${glyph('play')} Play as The Hush</button></div>`
}
export function showcase(lite=false,result=null){
 const account=lite?'':`<button data-a="hub" aria-label="Back to game">${glyph('back')}</button>`;
 return `<section class="ha-lobby" aria-label="Tester Arena"><header class="ha-nav">
 <div class="ha-group">${account}${wordmark}${tag()}</div>
 <div class="ha-group">${lite?'':`<button class="ha-balance" data-a="browse">${ico('coin')}${P.coins.toLocaleString('en')}</button><button data-a="refill" aria-label="Add 10,000 coins" title="Add 10,000 coins">+</button><button data-a="settings" aria-label="Settings">${ico('gear')}</button>`}
 <button data-a="lockpanel" aria-label="Lock tester panel" title="Lock tester panel">${glyph('lock')}</button></div></header>
 <div class="ha-main">
 <section class="ha-feature">${artwork}<div class="ha-hero"><strong class="ha-kicker"><i></i> DOMAIN &nbsp; / &nbsp; V</strong><h1>The Hush</h1>
 <p>Cast Cathedral of Silence and trap every rival in your domain.</p>
 <div class="ha-modes"><span>${glyph('player')} 4v4 vs bots</span><span>${glyph('rewind')} 3 minutes</span></div>
 ${fightOptions()}
 <button class="ha-studio" data-a="studio">${glyph('clips')} Animation studio ${glyph('next')}</button>
 </div><div class="ha-legend">CATHEDRAL &nbsp; OF &nbsp; SILENCE</div></section>
 ${lite?(result?`<h3>${result.title} · +${result.xp} XP · +${result.coins} coins</h3>`:''):`<div class="ha-row"><h2>Royal trials</h2><span>90 sec · Practice</span><button data-a="heroes">All heroes ${glyph('next')}</button></div>
 <div class="ha-trials">${[['lava',0,'Lava King','Molten Guard','#ff844f'],['ali',5,'Solar Emperor','Sonic Encore','#ffc066'],['frost',0,'Frost King','Glacier Armor','#74dfff']].map(([id,i,n,s,c])=>`<button data-a="tryking" data-v="${id}" style="--hc:${c}"><div>${pic(id,i)}</div><span><b>${n}</b><small>${s}</small></span>${glyph('play')}</button>`).join('')}</div>`}
 <footer><span>Tester ${badge} <em>·</em> v2.11.1</span>${lite?'<span>Compatibility mode</span>':'<button data-a="browse">Shop</button><button data-a="refill">+10,000 coins</button>'}</footer>
 </div></section>`
}
