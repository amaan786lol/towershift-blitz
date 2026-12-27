// Realm campaign data and deterministic, one-time progression. No graphics or networking.
export const REALMS=[
  {id:'frostfall',name:'Frostfall',sub:'The frozen crown',colour:'#8deaff',available:true,
   story:'An endless winter has sealed the royal palace. Reignite the village beacons, cross the glacier and break the Frost King’s curse.',
   hero:'frost',quests:[
    {id:'village',map:'frost_village',title:'Rescue the village',story:'The villagers have lost their signal towers. Lead the rescue team and reclaim the village.',objective:'Win and personally capture at least one tower.',kind:'capture',target:1,time:150,skill:.28,xp:60,coins:45},
    {id:'heat',map:'frost_village',title:'Restore the heat sources',story:'The old workshops still carry a spark. Keep both furnaces lit at the same time.',objective:'Hold two Workshop towers together for 12 seconds.',kind:'heat',target:12,time:150,skill:.38,xp:80,coins:60},
    {id:'glacier',map:'frost_crossing',title:'Cross the glacier',story:'The bridge is shattered. The crossing stones carry the power needed to reach the palace.',objective:'Collect three charge crystals and win the match.',kind:'gems',target:3,time:180,skill:.48,xp:95,coins:70},
    {id:'crest',map:'frost_throne',title:'Recover the royal crest',story:'The crest is hidden near the far side of the throne’s courtyard. Bring it back by winning the battle.',objective:'Find the royal crest chest and win.',kind:'crest',target:1,time:180,skill:.59,xp:115,coins:90},
    {id:'guardian',map:'frost_throne',title:'Defeat the Frost King',story:'The crown awakens. Stay near your heat sources and defeat both forms of the guardian.',objective:'Defeat the Frost King’s two combat phases before time expires.',kind:'guardian',target:2,time:210,skill:.65,xp:180,coins:180}
   ]},
  {id:'overgrowth',name:'Overgrowth',sub:'The living ruins',colour:'#7de2a5',available:false},
  {id:'emberlands',name:'Emberlands',sub:'The burning forge',colour:'#ff9a72',available:false},
  {id:'solar',name:'Solar Citadel',sub:'The golden horizon',colour:'#ffda68',available:false},
  {id:'shattered',name:'Shattered Rift',sub:'Beyond the fracture',colour:'#bd9cff',available:false}
];
export const FROST=REALMS[0];
export const mission=id=>FROST.quests.find(q=>q.id===id);
export const campaignState=raw=>({done:{...raw?.done},attempts:{...raw?.attempts},best:{...raw?.best}});
export function available(state,id){const i=FROST.quests.findIndex(q=>q.id===id);return i>=0&&(!!globalThis.activeTester||i===0||!!state.done[FROST.quests[i-1].id])}
export const completed=state=>FROST.quests.filter(q=>state.done[q.id]).length;
export function evaluate(q,m){
 const p=m.player,s=m.state;
 switch(q.kind){
  case 'capture':return {value:p.cap||0,pass:!!m.won&&p.cap>=q.target};
  case 'heat':return {value:Math.floor(s.heatBest||0),pass:(s.heatBest||0)>=q.target};
  case 'gems':return {value:p.gems||0,pass:!!m.won&&p.gems>=q.target};
  case 'crest':return {value:m.chest?1:0,pass:!!m.won&&!!m.chest};
  case 'guardian':return {value:s.guardianDefeated?2:(s.guardianPhase===2?1:0),pass:!!s.guardianDefeated&&!!m.won};
  default:return {value:0,pass:false};
 }
}
export function record(profile,id,metrics){
 const q=mission(id);if(!q||!available(profile.campaign,id))return null;
 const c=profile.campaign,{value,pass}=evaluate(q,metrics);
 c.attempts[id]=(c.attempts[id]||0)+1;
 c.best[id]=Math.max(c.best[id]||0,Math.min(q.target,value));
 const first=pass&&!c.done[id];if(first)c.done[id]=true;
 let hero=null;if(first&&q.kind==='guardian'&&!profile.own.includes(FROST.hero)){profile.own.push(FROST.hero);hero=FROST.hero}
 return {id,title:q.title,objective:q.objective,value,target:q.target,pass,first,hero,xp:first?q.xp:0,coins:first?q.coins:0};
}
