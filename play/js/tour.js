// World Tour: three qualifiers, a regional final and the grand final. Then a harder cup.
import {P,save} from './save.js';
export const CUPS=[
  {n:'Rookie Cup',sk:[.2,.3,.34,.42,.5],q:[['blitz','sky'],['rally','park'],['blitz','river','noab']],r:['blitz','temple'],f:['blitz','final'],coins:200},
  {n:'Pro Cup',sk:[.48,.54,.6,.66,.72],q:[['blitz','temple'],['rally','frost'],['blitz','sky','noab']],r:['blitz','peaks'],f:['blitz','final'],coins:350},
  {n:'World Cup',sk:[.68,.74,.78,.83,.88],q:[['blitz','duo'],['rally','park'],['blitz','temple','noab']],r:['blitz','peaks'],f:['blitz','final'],coins:600},
  {n:'Legend Cup',sk:[.84,.87,.9,.94,.97],q:[['blitz','peaks'],['rally','frost'],['blitz','duo','noab']],r:['blitz','river'],f:['blitz','final'],coins:800}];
export const cupOf=t=>CUPS[Math.min(CUPS.length-1,t.cup)];
export const cupName=t=>t.cup<CUPS.length?CUPS[t.cup].n:'Legend Cup '+(t.cup-CUPS.length+2);
export function round(t=P.tour){const c=cupOf(t);if(t.st===0){const i=t.q.length;return{k:'q',i,m:c.q[i],sk:c.sk[i],title:'QUALIFIER '+(i+1)}}if(t.st===1)return{k:'r',i:3,m:c.r,sk:c.sk[3],title:'REGIONAL FINAL'};return{k:'f',i:4,m:c.f,sk:c.sk[4],title:'GRAND FINAL'}}
// record a result; says what happened
export function played(won){const t=P.tour;let out;if(t.st===0){t.q.push(won?1:0);const w=t.q.filter(x=>x).length,l=t.q.length-w;if(w===2){t.st=1;t.sc=1;out={k:'through',t:'You are through to the regional final.'}}else if(l===2){t.q=[];out={k:'out',t:'Knocked out this time. The qualifiers start again.'}}else out={k:'on',t:won?'One more win and you are through.':'You can still make it. Win the next two.'}}
  else if(won){if(t.st===1){t.st=2;t.sc=1;out={k:'through',t:'You are in the grand final.'}}else{const c=cupOf(t);t.done++;out={k:'cup',t:cupName(t),coins:c.coins};P.coins+=c.coins;t.cup++;t.st=0;t.q=[];t.sc=1}}
  else if(t.sc){t.sc=0;out={k:'again',t:'You get one second chance at this round.'}}else{t.st=0;t.q=[];t.sc=1;out={k:'out',t:'Out of the cup. Back to the qualifiers.'}}save();return out}
export const CHALS=[['noab','sky','lock','#ffc94a'],['ultra','river','bolt','#7ff3ff'],['bouncy','temple','rocket','#ff8fd0'],['speedy','duo','dash','#a6efb8'],['giant','peaks','castle','#ff9d5c'],['mirror','final','team','#b77bff']];
