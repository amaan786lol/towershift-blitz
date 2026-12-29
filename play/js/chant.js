// The Hush's empowerment chants. Tap a skill to cast it, hold it to speak the chant and cast it stronger.
export const CHANTS=[
 {key:'erase',name:'Reality Fracture',lines:['Space divided.','Boundaries forgotten.']},
 {key:'rewind',name:'Temporal Authority',lines:['The clock turns.','The moment remains.']},
 {key:'collapse',name:'Event Horizon',lines:['Infinite descent.','Light abandoned.','Collapse.']},
 {key:'ultimate',name:'Absolute Silence',lines:['Voice.','Echo.','Oblivion.']},
 {key:'domain',name:'The Last Sovereign',lines:['Beyond the reach of time.','Beyond the boundaries of existence.','Where even silence falls silent.'],seal:'Let reality kneel.'},
 {key:'world',name:"Sovereign's Decree",lines:['One throne.','One kingdom.','One command.'],auto:true},
 {key:'ascend',name:'Eclipse Ascension',lines:['Light extinguished.','The sovereign awakens.'],auto:true}
];
// how long he takes to say each line, in seconds
const SAID=[[1.38, 1.48], [1.33, 1.42], [1.44, 1.26, 0.85], [0.75, 0.73, 1.17], [1.71, 2.22, 2.29, 1.45], [1.13, 1.19, 1.15], [1.51, 1.6]];
CHANTS.forEach((c,n)=>{let t=0;c.at=c.lines.map((s,i)=>{const a=t;t+=SAID[n][i]-.03;return a});c.len=t});
export const chantOf=key=>CHANTS.findIndex(c=>c.key===key);
export const lineAt=(c,t)=>{let i=0;while(i<c.at.length-1&&t>=c.at[i+1])i++;return i};
// strength of the beat when each line starts
export const beatOf=(c,t)=>{let k=0;for(const a of c.at)if(t>=a)k=Math.max(k,Math.exp(-(t-a)*5));return k};
