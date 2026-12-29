import {heroes} from './catalog.js';
import {blitzTeams} from './match.js';
import {prepare} from './meshdata.js';
import {Studio} from './studio.js';
import {music} from './audio.js';
import * as SV from './save.js';
import {canHush} from './verified.js';
// This pick lasts for one solo match. Keep the profile's regular hero for all other modes.
export function hushMatch(map='sky'){
 if(!canHush())throw Error('Verified accounts only');
 return {kind:'blitz',tag:'quick',starMatch:true,mode:'THE HUSH · 4V4',map,time:180,
  make(){
   if(!canHush())throw Error('Verified accounts only');
   const players=blitzTeams({name:SV.P.name||heroes.hush,hero:'hush',skin:0,mod:0},false);
   return {players,skill:[0,.55,SV.rivalSkill()]};
  }
 };
}

export async function playHush(app){
 const from=app.scr;
 if(!canHush()||app.preparing||app.studio||app.match||!['testArena','heroes'].includes(from))return;
 app.preparing=true;
 try{
  await prepare();
  if(!canHush()||app.scr!==from||app.match||app.studio)return;
  const map=document.getElementById('h-map-choice')?.value||SV.P.map||app.pick(SV.mapsOpen(),'m');
  app.fromRank=false;
  await app.start(hushMatch(map));
 }catch(e){
  console.error(e);
  if(app.scr==='match'){document.querySelector('#boot').classList.add('off');app.home('testArena')}
  app.toast('The Hush could not load. Refresh and try again.');
 }finally{app.preparing=false}
}

export const trial=(id,clash=false)=>{
 if(!heroes[id])throw Error('No such trial');
 const rival=id==='hush'?'zenith':'hush';
 return {kind:'blitz',tag:'trial',starMatch:true,clash,mode:clash?'PARADOX':heroes[id].toUpperCase(),map:'sky',time:90,
  make(){
   const players=blitzTeams({name:SV.P.name||heroes[id],hero:id,skin:0,mod:0},false);
   if(clash)players[4]={team:2,peer:'rival',name:heroes[rival],hero:rival,skin:0,mod:0};
   return {players,skill:[0,.59,.71]}
  }
 }
};
export async function openStudio(app,id='zenith'){
 if(!canHush()||app.match||app.studio||app.preparing)return;
 app.preparing=true;
 try{
  await prepare();if(!canHush()||app.match||!['testArena','heroes'].includes(app.scr))return;const from=app.scr;
  music('off');
  app.studio=new Studio({hero:id,onBack:()=>{app.studio=null;app.go(from)},onPlay:(hero,clash)=>{app.studio=null;app.start(trial(hero,clash))}})
 }catch(e){console.error(e);document.querySelector('#cosmos')?.remove();app.toast('Could not open the 3D viewer. Try a current WebGL 2 browser.')}
 finally{app.preparing=false}
}
