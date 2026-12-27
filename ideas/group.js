// Joins ideas that mean the same thing. Days are counted in Harare time (UTC+2).
export const today=(t=Date.now())=>Math.floor((t+72e5)/864e5);
const STOP=new Set('a an the and or of to in on for with that is are be it its i we you me my our can could should would want wants wanted please pls add adds make more some new have has get like which so u there where when really very just also need needs put give let lets into from at by this game cool'.split(' '));
const SAME={characters:'hero',character:'hero',robot:'hero',robots:'hero',heroes:'hero',player:'hero',level:'map',levels:'map',arena:'map',world:'map',stage:'map',outfit:'skin',costume:'skin',colour:'color',friend:'multiplayer',friends:'multiplayer',online:'multiplayer',coop:'multiplayer',gun:'weapon',ice:'snow',icy:'snow',snowy:'snow',winter:'snow',frost:'snow',vehicle:'car',cars:'car'};
// common words on their own are not enough to join two ideas
const WEAK=new Set(['hero','map','skin','mode','weapon','color','power','boss','code','play','better','big']);
const words=t=>new Set(t.toLowerCase().normalize('NFKD').replace(/co-?op/g,'coop').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(w=>{const s=w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w;return SAME[w]||SAME[s]||(s.length>5?s.replace(/ing$/,''):s)}));
const weigh=s=>[...s].reduce((n,w)=>n+(WEAK.has(w)?.4:1),0);
export function alike(a,b){
  const A=words(a),B=words(b);if(!A.size||!B.size)return a.trim().toLowerCase()===b.trim().toLowerCase();
  const both=new Set([...A].filter(w=>B.has(w))),n=weigh(both);
  return both.size===A.size&&A.size===B.size||n>=1&&n/Math.max(weigh(A),weigh(B))>=.5;
}
// docs: {id,text,who,to}. join: {groupId: otherGroupId}, set by hand. Each person counts once per group.
export function group(docs,join={}){
  const ideas=docs.filter(d=>!d.to&&d.text).map(d=>({...d,by:new Set([d.who,...docs.filter(x=>x.to===d.id).map(x=>x.who)])})).sort((a,b)=>b.by.size-a.by.size||(a.id<b.id?-1:1));
  const G=[];
  for(const i of ideas){const g=G.find(g=>alike(g.text,i.text));if(g){g.all.push(i.text);g.ids.push(i.id);i.by.forEach(w=>g.by.add(w))}else G.push({id:i.id,text:i.text,all:[i.text],ids:[i.id],by:i.by})}
  const find=id=>G.find(g=>g.ids.includes(id));
  for(const a in join){const x=find(a),y=find(join[a]);if(x&&y&&x!==y){y.all.push(...x.all);y.ids.push(...x.ids);x.by.forEach(w=>y.by.add(w));G.splice(G.indexOf(x),1)}}
  return G.map(g=>({...g,n:g.by.size})).sort((a,b)=>b.n-a.n||(a.id<b.id?-1:1));
}
