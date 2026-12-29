// Full-body acting for The Hush, layered over the clips in motion.js.
// Each move is a short list of poses: [time 0-1, pose, how to get there].
// Joints: b body, hd head, hp hips, ar/fr/hr scythe arm (shoulder, elbow, wrist), al/fl/hl free arm, ve scythe, r whole figure.
// Extras: px py pz shift, cr crouch, st one foot forward, sp feet apart, w wings open, q tremble, ch chest puff.
// Ways to arrive: s smooth, b snap with overshoot, i slow then fast, l steady.
const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
const {sin,cos,max,min,abs,exp}=Math,J={b:'body',hd:'head',ar:'upper_arm.R',fr:'forearm.R',hr:'hand.R',al:'upper_arm.L',fl:'forearm.L',hl:'hand.L',ve:'vesper'};
const way={s:x=>x*x*(3-2*x),i:x=>x*x*x,l:x=>x,b:x=>{const y=x-1;return 1+1.5*y*y*y+.5*y*y}};
const O={};
const wide={'ar.z':-.55,'ar.y':-.35,'al.z':1.15,'al.x':-.15,'hd.x':-.3};
export const MOVES={
 combo:[
  // a level cut from his right, finished low
  [[0,O],[.3,{'b.y':-.95,'b.x':-.04,'ar.y':-.7,'ar.z':-.3,'al.x':-.5,'al.z':.3,'hd.y':.6,cr:.4,st:.35,w:-.5},'s'],[.48,{'b.y':1,'b.x':.22,'ar.y':1.15,'ar.z':.1,'al.x':.55,'al.z':.55,'hd.y':-.5,cr:.6,st:-.6,pz:.45,w:.9},'b'],[.76,{'b.y':1.08,'b.x':.2,'ar.y':1.2,'ar.z':.12,'al.x':.5,'al.z':.5,'hd.y':-.52,cr:.55,st:-.55,pz:.42,w:.7},'s'],[1,O]],
  // the return cut, rising
  [[0,O],[.28,{'b.y':1,'b.x':.18,'ar.y':1.2,'ar.x':-.15,'al.z':.5,'hd.y':-.5,cr:.55,st:-.4,w:-.4},'s'],[.48,{'b.y':-1.05,'b.x':-.16,'ar.y':-.65,'ar.z':-.75,'al.x':-.6,'al.z':.4,'hd.y':.65,cr:.3,st:.6,pz:.4,w:1.2},'b'],[.76,{'b.y':-1.12,'b.x':-.18,'ar.y':-.68,'ar.z':-.8,'al.x':-.55,'al.z':.4,'hd.y':.68,cr:.28,st:.55,pz:.36,w:1},'s'],[1,O]],
  // the blade goes up, waits, and comes down
  [[0,O],[.36,{'b.x':-.4,'ar.z':-1.2,'ar.x':-.4,'al.x':-1.1,'al.z':.35,'hd.x':-.1,py:.35,cr:.2,st:.35,w:1.7,ch:.8},'s'],[.5,{'b.x':.85,'ar.z':.3,'ar.y':1.1,'ar.x':-.2,'al.x':.5,'al.z':.4,'hd.x':-.45,cr:1.05,st:-.75,pz:.6,w:-.5},'i'],[.8,{'b.x':.8,'ar.z':.3,'ar.y':1.08,'al.x':.45,'al.z':.4,'hd.x':-.42,cr:1,st:-.72,pz:.58,w:-.3},'s'],[1,O]],
  // one slow turn with the scythe held out: the echo
  [[0,O],[.2,{'b.y':-.7,'b.x':.1,'ar.y':-.4,'al.x':-.3,cr:.45,sp:.15,w:-.4},'s'],[.74,{'r.y':tau,'b.x':.18,'ar.y':.3,'ar.z':-.1,'al.z':.9,cr:.5,sp:.25,w:1.5},'s'],[1,{'r.y':tau}]]
 ],
 stream:[[0,{}],[.2,{'b.y':-.35,'ar.y':.95,'ar.x':-.35,'al.x':-1,'al.z':.4,cr:.4,st:-.4,w:.9,'ve.z':-1.4},'s'],[.85,{'b.y':.35,'ar.y':.95,'ar.x':-.35,'al.x':-1,'al.z':.4,cr:.4,st:-.4,w:.9,q:.4,'ve.z':-tau*1.8},'l'],[1,{'ve.z':-tau*2}]],
 erase:[[0,O],[.2,{'b.y':.85,'b.x':-.12,'al.x':.75,'al.z':.5,'fl.x':-.9,'ar.y':.5,'hd.y':-.6,cr:.4,st:-.3,w:-.6},'s'],[.36,{'b.y':-.75,'b.x':.28,'al.x':-1.5,'al.z':.35,'ar.y':-.6,'ar.z':-.35,'hd.y':.55,cr:.6,st:.7,pz:.55,w:1.2},'b'],[.72,{'b.y':-.8,'b.x':.3,'al.x':-1.55,'al.z':.35,'ar.y':-.6,'ar.z':-.35,'hd.y':.55,cr:.62,st:.7,pz:.55,w:1,q:1},'s'],[.82,{'b.y':.45,'b.x':-.3,'al.x':-.4,'al.z':1.2,'hd.x':-.25,cr:.2,w:1.7},'b'],[1,O]],
 borrow:[[0,O],[.22,{'b.y':-.8,'b.x':.4,'al.x':-1.6,'al.z':.2,'ar.y':-.5,'hd.y':.5,cr:.55,st:.65,pz:.5,w:.7},'b'],[.52,{'b.y':-.7,'b.x':.45,'al.x':-1.5,'al.z':.2,'ar.y':-.5,'hd.y':.5,cr:.65,st:.7,pz:.45,w:.4,q:1.2},'s'],[.66,{'b.y':1,'b.x':-.38,'al.x':.55,'al.z':.9,'fl.x':-1.1,'ar.y':.6,'hd.y':-.5,'hd.x':-.2,cr:.35,st:-.5,pz:-.35,w:1.6},'b'],[.84,{'b.y':.6,'b.x':-.25,'al.z':.7,'fl.x':-.9,'hd.x':-.25,cr:.2,w:1.2,ch:.6},'s'],[1,O]],
 rewind:[[0,O],[.16,{'b.x':.4,'al.x':-.7,'ar.y':.6,cr:.8,w:-.8},'s'],[.36,{...wide,'b.x':-.4,py:.95,cr:.35,st:.25,w:1.5},'b'],[.78,{...wide,'b.x':-.35,py:1.05,cr:.4,st:-.25,w:1.3,q:.3},'l'],[.9,{'b.x':.45,'ar.y':.5,'al.x':-.5,cr:.85,sp:.2,w:-.4},'i'],[1,{}]],
 collapse:[[0,O],[.24,{...wide,'b.x':-.35,py:.55,cr:.3,w:1.7,ch:.7},'s'],[.44,{'b.x':.62,'ar.y':1.25,'ar.z':.2,'al.x':-1.35,'al.z':-.35,'hd.x':-.35,cr:.75,sp:.3,w:-.9},'b'],[.74,{'b.x':.7,'ar.y':1.3,'ar.z':.2,'al.x':-1.4,'al.z':-.4,'hd.x':-.4,cr:.88,sp:.32,w:-1,q:1.7},'s'],[.82,{...wide,'b.x':-.5,py:.35,sp:.25,w:2,ch:1},'b'],[1,O]],
 veil:[[0,O],[.18,{'b.y':-.5,'ar.y':1.2,'ar.x':-.3,'al.x':-1.1,'al.z':-.2,cr:.55,st:.4,w:-1},'b'],[.8,{'b.y':-.35,'ar.y':1.2,'ar.x':-.3,'al.x':-1.1,'al.z':-.2,cr:.5,st:.4,w:-.8,'ve.z':-tau*2},'l'],[1,{'ve.z':-tau*2}]],
 edict:[[0,O],[.24,{'b.y':.35,'b.x':-.28,'al.x':-2.5,'al.z':.35,'ar.z':-.3,'hd.x':-.4,py:.3,cr:.2,w:1.5,ch:.7},'b'],[.52,{'b.y':.35,'b.x':-.3,'al.x':-2.6,'al.z':.35,'ar.z':-.3,'hd.x':-.4,py:.4,cr:.25,w:1.3,q:.7,ch:.7},'s'],[.64,{'b.y':-.4,'b.x':.6,'al.x':-.5,'al.z':.2,'ar.z':.2,cr:.85,sp:.28,w:-.5},'i'],[.8,{'b.x':.4,'al.x':-.4,cr:.7,sp:.25,q:.5},'s'],[1,O]],
 override:[[0,O],[.18,{'b.x':.55,'al.x':-.9,'ar.y':.8,'hd.x':.3,cr:.85,w:-1},'s'],[.32,{...wide,'b.x':-.45,py:.6,cr:.25,st:.2,w:2,ch:1},'b'],[.8,{...wide,'b.x':-.4,py:.7,cr:.35,st:-.2,w:1.7,q:.9,ch:1},'s'],[.9,{'b.x':.5,'ar.y':.4,'al.x':.4,cr:.95,sp:.3,w:.4},'i'],[1,{}]],
 ultimate:[[0,O],[.08,{'b.x':.65,'ar.y':.7,'al.x':-.8,'hd.x':.35,cr:.9,w:-1.1},'s'],[.16,{...wide,'b.x':-.5,py:.85,cr:.25,st:.25,w:2,ch:1},'b'],[.5,{...wide,'b.x':-.3,'b.y':.35,py:1,cr:.4,st:-.25,w:1.5},'s'],[.76,{...wide,'b.x':-.35,'b.y':-.3,py:.9,cr:.3,st:.25,w:1.7,q:.3},'s'],[.85,{'b.y':-1.15,'b.x':-.2,'ar.y':-.7,'ar.z':-.8,'al.x':-1.1,'hd.y':.7,py:.8,cr:.7,w:1.8},'s'],[.9,{'b.y':1.25,'b.x':.7,'ar.y':1.3,'ar.z':.25,'al.x':.9,'al.z':.7,'hd.y':-.6,cr:.95,st:-.7,pz:.6,w:-.4},'i'],[1,O]],
 end:[[0,O],[.22,{'b.x':.8,'ar.y':1.1,'al.x':-1.3,'al.z':-.3,'hd.x':.4,py:.5,cr:1.1,w:-1.2,q:.8},'s'],[.42,{...wide,'b.x':-.55,py:1.5,cr:.2,sp:.2,w:2.1,ch:1.2},'b'],[1,{...wide,'b.x':-.65,py:1.75,cr:.3,sp:.25,w:2.2,q:1.6,ch:1.4},'s']],
 true:[[0,O],[.32,{'b.x':.75,'ar.y':.8,'al.x':-1,'al.z':-.25,'hd.x':.45,cr:1.05,sp:.2,w:-1.2,q:1.2},'s'],[.5,{...wide,'b.x':-.5,py:.6,sp:.3,w:2.1,ch:1.3},'b'],[.8,{...wide,'b.x':-.35,py:.45,sp:.25,w:1.6,ch:1,q:.4},'s'],[1,O]],
 paradox:[[0,O],[.1,{'b.y':-.8,'ar.y':-.4,'ar.z':-.4,cr:.5,st:.4,w:1.2},'s'],[.18,{'b.y':.5,'b.x':.5,'ar.y':1.2,'al.x':-1.35,'al.z':-.2,cr:.65,st:-.8,pz:.3,w:1},'b'],[.72,{'b.y':.6,'b.x':.62,'ar.y':1.25,'al.x':-1.4,'al.z':-.2,cr:.8,st:-.85,pz:.4,w:1.4,q:2},'s'],[.86,{...wide,'b.x':-.5,py:.8,w:2,ch:1},'b'],[1,O]],
 spawn:[[0,{'b.x':.95,'ar.y':.7,'al.x':-.9,'hd.x':.55,cr:.8,st:.5,w:-1.3}],[.42,{'b.x':.9,'ar.y':.6,'al.x':-.7,'hd.x':.55,cr:.7,st:-.6,w:-1.2},'s'],[.6,{'b.x':.55,'b.y':.25,'ar.y':.3,'al.x':.4,'hd.x':.35,cr:.45,st:.55,w:-.9},'s'],[.76,{...wide,'b.x':-.45,py:.2,sp:.25,w:2,ch:1.2},'b'],[.9,{'b.x':-.12,'al.z':.4,sp:.12,w:1,ch:.7},'s'],[1,O]],
 win:[[0,O],[.12,{'b.y':-.6,'ar.y':.4,'ar.z':-.5,cr:.4,w:-.5},'s'],[.48,{'b.y':.3,'ar.z':-.75,'al.z':.6,'hd.x':-.2,py:.35,w:1.2,'ve.z':-tau*2},'l'],[.58,{'b.x':.4,'ar.z':.25,'al.z':.5,cr:.7,sp:.3,w:-.2,'ve.z':-tau*2},'i'],[.72,{'b.x':-.35,'b.y':.25,'al.x':-2.6,'al.z':.45,'hd.x':-.35,sp:.24,w:2,ch:1.2,'ve.z':-tau*2},'b'],[.92,{'b.x':-.3,'b.y':.2,'al.x':-2.5,'al.z':.45,'hd.x':-.3,sp:.24,w:1.6,ch:1,'ve.z':-tau*2},'s'],[1,{'ve.z':-tau*2}]]
};
// Each gesture has its own anticipation, planted contact, follow through and recovery.
// Shoulder and torso lead. Elbow, wrist, blade, hips and wing tips catch up later.
const setBack={'b.x':.24,'b.y':-.63,'hd.y':.42,'ar.y':-.51,'ar.z':-.21,'al.x':-.7,'fl.x':-.4,w:-.65,cr:.57,st:.3,pz:-.25};
const coil={'b.x':.54,'b.y':.18,'al.x':-.88,'al.z':-.28,'ar.y':.8,'fr.y':.24,'hd.x':.35,w:-1,cr:.88,sp:.22};
const point={'b.x':.34,'b.y':-.83,'al.x':-1.54,'al.z':.21,'fl.x':-.12,'hl.y':.86,'ar.y':-.76,'ar.z':-.25,'hd.y':.61,st:.64,cr:.36,w:1.18,pz:.49};
const reachUp={...wide,'al.x':-2.69,'al.z':.08,'hl.z':.44,'fl.x':-.14,'b.x':-.35,'ar.z':.08,'hd.x':-.44,st:-.36,py:.62,w:1.53};
const hook={...setBack,'b.y':1.18,'hd.y':-.74,'ar.x':-.46,'ar.y':.69,'fr.y':.63,'hr.z':.52,'al.x':.6,'al.z':.6,st:-.57,w:.62};
const shieldPose={...coil,'b.x':.18,'b.y':-.64,'al.x':-1.28,'fl.x':-1.1,'ar.y':1.25,'hr.z':-1.32,cr:.54,w:.28};
const flare={...wide,'b.x':-.39,'b.y':.22,'al.x':-.81,'al.z':1.35,'ar.y':-.5,'ar.z':-.86,'hd.x':-.18,py:.63,ch:.94,w:1.98,st:.38};
const hammer={...point,'b.x':.74,'hd.x':-.5,'al.x':.86,'ar.z':.19,'ar.y':1.13,'hr.z':-1.35,'fr.y':.28,cr:.99,st:-.7,pz:.56,w:-.55};
const cradle={...coil,'b.x':.23,'al.x':-1.05,'al.y':-1.04,'fl.z':-.44,'hl.z':.65,'ar.y':.88,'fr.y':.38,'hr.z':-.7,py:.34,cr:.27};
const backhand={...point,'b.y':.66,'ar.y':.79,'al.y':-.85,'al.x':-.76,'fl.x':-.53,'hd.y':-.64,px:.27,st:-.39};
const fly={...flare,'b.x':.45,'al.x':1.04,'al.z':.37,'ar.z':.15,'ar.y':-.69,'hr.z':.51,'hd.x':-.42,py:.95,w:1.37};
const orbit={...flare,'al.z':.68,'ar.y':.35,'ar.z':-.3,'hr.z':-.56,'b.x':-.16,py:.55};
const follow=p=>Object.fromEntries(Object.entries(p).map(([j,n])=>[j,j==='r.y'?n:n*.72]));
function gesture(wind,hit,recover,at=.38,hold=.59){
 const end=hit['r.y']?{'r.y':hit['r.y']}:{};
 return [[0,O],[at*.6,wind],[at,hit,'i'],[hold,{...hit,...recover,...end},'s'],[.84,{...follow(recover),...end}],[1,end]]
}
const splitPalm={...backhand,'al.z':1.18,'al.x':-1.29,'b.x':-.18,'fl.x':-.58,w:1.37};
MOVES.return=[[0,O],[.18,{...hook,'b.x':.49,cr:.88}],[.34,{...fly,py:.67,pz:-.55},'i'],[.6,{...hammer,'b.x':.47,w:1.3},'s'],[.78,{...backhand,}],[1,{}]];
MOVES.unleash=gesture(cradle,{...point,'hl.y':1.4,py:.24,'ar.z':-.7},flare,.39);
MOVES.release=gesture(coil,{...flare,py:1.14,'hd.x':-.3,'ve.z':.66},fly,.29,.51);
MOVES.erase=[[0,O],[.17,{...setBack,cr:.85,'b.x':.57,w:-1.18}],[.33,{...fly,py:.51,pz:.5},'i'],[.47,{...hook,'b.x':.39,py:.42,'ar.y':1.32,pz:.78}],[.69,{...hammer,cr:.63,w:1.39}],[1,O]];
MOVES.borrow=[[0,O],[.16,point,'b'],[.4,{...point,'hl.y':-.84,'fl.y':-.47,cr:.68}],[.54,{...cradle,'b.y':.76,'al.x':-.96,'fl.x':-.96,'hd.x':.42},'i'],[.78,{...reachUp,'al.x':-1.7,'fl.x':-.81,w:1.13}],[1,O]];
MOVES.rewind=[[0,O],[.16,coil],[.31,{...reachUp,'b.y':.81,py:.68},'b'],[.55,{...flare,py:.91},'i'],[.68,{...shieldPose,cr:.56,w:.65}],[.82,{...backhand,}],[1,{}]];
MOVES.collapse=gesture(flare,{...cradle,'b.x':.68,py:.39,q:.37,cr:.88},shieldPose,.36,.68);
MOVES.edict=[
 gesture(shieldPose,splitPalm,point),gesture(reachUp,hammer,backhand),
 gesture(cradle,flare,fly,.47),gesture(hook,{...orbit,},coil,.55,.76),
 gesture(coil,reachUp,flare,.47),gesture(setBack,{...reachUp,py:1.12},cradle,.42,.76)
];
MOVES.override=[
 gesture(reachUp,{...hammer,'b.y':-.19,'ar.x':-1.2},coil,.44),
 gesture(backhand,{...orbit,'ve.z':-tau},reachUp,.54,.68),
 gesture(shieldPose,{...flare,sp:.45,py:.23},splitPalm),
 gesture(setBack,{...point,'ve.z':-.94,'fr.y':1.08,py:.42},hook),
 gesture(cradle,{...orbit,py:1.07},fly,.6,.77),
 gesture(coil,{...flare,ch:1.45,py:1.16,'ar.z':-1.24},reachUp,.44,.78)
];
MOVES.world=[
 gesture(reachUp,{...point,'al.x':-.58,'al.z':-.44,'hl.z':.92},hammer,.32,.65),
 gesture(coil,{...reachUp,'ar.y':.59,'hr.z':.8},orbitNoSpin(),.36),
 gesture(flare,{...cradle,py:.69,'fl.x':-.78,'b.y':.54},shieldPose,.36),
 gesture(hook,{...point,'al.y':.43,'hl.x':-1,py:.42},splitPalm,.28),
 gesture(cradle,{...flare,'al.x':-1.7,py:1.05},reachUp,.45,.72),
 gesture(fly,{...hammer,'al.z':-.53,'b.y':.52},coil,.57)
];
function orbitNoSpin(){return {...orbit,}}
MOVES.reshape=[
 gesture(coil,fly,splitPalm,.34),gesture(point,hook,cradle,.42),gesture(cradle,reachUp,backhand,.46),
 gesture(hammer,{...reachUp,py:1.01,'ar.z':-.79},flare,.49),gesture(setBack,point,splitPalm),
 gesture(splitPalm,{...orbit,py:.74},hook,.49,.69),gesture(coil,{...hook,'ar.z':-.66,'fr.x':-.59},reachUp,.41),
 gesture({...reachUp,'ar.z':-1.1,'ve.z':-.79},hammer,coil,.52)
];

// The seal closes on frame 79. The wrists are constrained separately in incantation.js.
MOVES.domain=[
 [0,O],
 [.11,{...setBack,'b.y':-.33,'ar.z':-.45,'hd.x':.25,cr:.32,st:.23,w:.33}],
 [.28,{...cradle,'b.y':.08,'hd.x':.43,cr:.74,w:-1.1,sp:.1}],
 [.445,{...cradle,'b.x':.42,'b.y':-.09,'hd.x':.32,'hd.y':.09,cr:.91,w:-1.43,ch:.53,q:.13}],
 [.51,{...cradle,'b.x':.06,'hd.x':-.41,cr:.39,w:-.55,ch:1.04,q:.25},'i'],
 [.65,{...flare,'b.y':-.12,'ar.z':-.32,'al.z':.76,'hd.x':-.14,py:1.01,w:1.81,sp:.05},'b'],
 [.75,{...flare,'b.y':.11,'ar.z':-.27,'al.z':.59,'hd.x':.2,py:1.27,w:2.14,st:-.23},'s'],
 [.87,{...splitPalm,'ar.y':.19,'ar.z':-.29,'b.y':.36,py:.85,st:.19,w:1.34}],
 [.954,{...coil,'b.y':-.19,cr:.61,st:.23,w:-.38},'i'],[1,O]
];
MOVES.sever=[
 [0,O],[.11,{...point,'b.y':-.69,'hd.y':.58,'ar.z':-.42,w:-.22,st:.44}],
 [.23,{...reachUp,'ar.z':-1.02,'b.y':-1.18,'hd.y':.81,'ve.z':-.65,st:.77,cr:.52,w:-.91}],
 [.36,{...reachUp,'b.y':-1.31,'hd.y':.96,'ar.z':-1.27,'al.y':-.64,'ve.z':-.78,st:.81,py:.57,cr:.18,w:-1.24,q:.22}],
 [.447,{...hammer,'r.y':1.28,'ve.z':-.18,'b.y':.87,'al.z':.93,'hr.z':-.41,st:-.91,pz:.72,cr:.96,w:2.07},'i'],
 [.59,{...backhand,'r.y':4.96,'hd.y':-.26,py:.39,'ar.y':1.13,'al.z':1.32,'ve.z':-2.4,w:1.82},'l'],
 [.72,{...hammer,'r.y':tau,'ar.z':-.18,'ve.z':-tau,w:1.12},'s'],
 [.88,{...shieldPose,'r.y':tau,'ve.z':-tau,w:-.35,cr:.34,st:.15}], [1,{'r.y':tau,'ve.z':-tau}]
];
MOVES.well=MOVES.collapse;
// when each move lands, for camera punches
const HITS={domain:[.505,.951],sever:[.448,.7],combo:[.48],erase:[.36,.81],borrow:[.66],rewind:[.9],collapse:[.44,.81],edict:[.64],override:[.31,.9],ultimate:[.15,.9],end:[.41,.68],true:[.49],paradox:[.18,.85],spawn:[.75],win:[.58,.71],chant:[],idle:[],seize:[.6],carry:[],slam:[.46]};
// Weight: a move bites and hangs for a moment where it lands, then catches up.
const HOLD=.05,heavy=/combo|slam|erase|borrow|collapse|ultimate|release|unleash|override|world|sever/;
const bite=(key,q)=>{for(const h of HITS[key]||[.4])if(q>h&&q<h+2*HOLD)return h+(q-h)**2/(2*HOLD);return q};

// ---- the grip: an open hand, an arm that carries the weight of an island ----
MOVES.seize=[[0,O],[.3,{'b.y':.55,'b.x':.1,'al.x':.35,'al.z':.5,'fl.x':-.7,'hd.y':-.35,cr:.4,st:-.3,w:-.4},'s'],[.62,{'b.y':-.5,'b.x':-.12,'al.x':-1.75,'al.z':.12,'fl.x':-.1,'hl.x':-.5,'ar.y':-.3,'hd.y':.4,cr:.3,st:.5,w:1.2,ch:.8},'b'],[1,{'b.y':-.45,'b.x':-.08,'al.x':-1.65,'al.z':.12,'fl.x':-.12,'hl.x':-.45,'ar.y':-.28,'hd.y':.36,cr:.28,st:.45,w:1.4,ch:.8},'s']];
MOVES.carry=[[0,MOVES.seize[3][1]],[.5,{...MOVES.seize[3][1],'al.x':-1.72,'b.x':-.11,w:1.6},'s'],[1,MOVES.seize[3][1]]];
MOVES.slam=[[0,MOVES.seize[3][1]],[.26,{'b.x':-.4,'b.y':-.25,'al.x':-2.75,'al.z':.1,'hd.x':-.35,cr:.15,py:.3,w:1.9,ch:1},'s'],[.46,{'b.x':.7,'b.y':.35,'al.x':-.5,'al.z':.15,'fl.x':-.1,'hd.x':-.3,cr:1,st:-.6,pz:.4,w:-.5},'i'],[.72,{'b.x':.6,'b.y':.3,'al.x':-.45,'al.z':.15,'hd.x':-.25,cr:.9,st:-.55,pz:.35,w:-.2},'s'],[1,O]];
// ---- chants: each ends in the charged pose that the move is released from ----
const stare={'hd.x':.12};
MOVES.chant=[
 // drawn like a blade: lower and tighter on each line
 [[0,O],[.16,{'b.y':-.55,'b.x':.22,'ar.y':-.3,'al.x':-.9,cr:.4,st:.4,w:-.3},'s'],[.45,{'b.y':-.95,'b.x':.4,'ar.y':-.75,'ar.z':-.3,'al.x':-1.35,'al.z':-.1,'hd.y':.85,cr:.72,st:.72,w:-1.1,'ve.z':-.35},'b'],[.62,{'b.y':-1.05,'b.x':.44,'ar.y':-.8,'ar.z':-.35,'al.x':-1.4,'hd.y':.95,cr:.8,st:.78,w:-1.2,'ve.z':-.45,q:.4},'s'],[1,{'b.y':-1.25,'b.x':.55,'ar.y':-.9,'ar.z':-.45,'al.x':-1.55,'hd.y':1.1,cr:1,st:.9,w:-1.5,'ve.z':-.7,q:1.3},'b']],
 // rises, sweeps the free arm round like a clock hand, stops it dead
 [[0,O],[.2,{'b.x':-.18,'al.x':-2.4,'al.z':.15,'ar.z':-.3,'hd.x':-.3,py:.5,cr:.25,w:1},'b'],[.5,{'b.y':.35,'b.x':-.1,'al.x':-1.2,'al.z':1.5,'ar.z':-.45,'hd.y':.3,py:.85,cr:.35,st:.3,w:1.4,'ve.z':-3},'l'],[.6,{'b.y':-.2,'b.x':.12,'al.x':-1.5,'al.z':.15,'ar.z':-.5,'hd.x':.1,py:1,cr:.4,st:.35,w:1.8,'ve.z':-tau},'b'],[1,{'b.y':-.25,'b.x':.08,'al.x':-1.62,'al.z':.1,'ar.z':-.55,'hd.x':.05,py:1.12,cr:.42,st:.3,w:2,'ve.z':-tau,ch:.7},'s']],
 // gathers the dark between both hands
 [[0,O],[.2,{'b.x':-.25,py:.4,cr:.3,w:1.7,ch:.8,'hd.x':-.2,sp:.15},'b'],[.55,{'b.x':.2,'hd.x':.4,py:.55,cr:.5,w:.2,sp:.2},'s'],[.75,{'b.x':.42,'hd.x':.5,py:.5,cr:.7,w:-.7,sp:.24,q:.7},'s'],[1,{'b.x':.6,'hd.x':.35,py:.35,cr:.95,w:-1.5,sp:.3,q:1.9},'i']],
 // one finger to the lips
 [[0,O],[.25,{'b.x':-.05,'b.y':.22,'ar.z':-.2,'hd.y':-.1,cr:.12,w:.5,st:.12},'b'],[.62,{'b.x':-.1,'b.y':.28,'ar.z':-.32,'hd.x':-.08,'hd.y':-.15,py:.25,cr:.2,w:1.1,st:.16},'s'],[.72,{'b.x':.12,'b.y':.1,'ar.z':-.4,'hd.x':.18,py:.3,cr:.3,w:1.9,st:.2,ch:.7},'b'],[1,{'b.x':.16,'b.y':.05,'ar.z':-.5,'hd.x':.22,py:.42,cr:.32,w:2.1,st:.2,ch:.9,q:.25},'s']],
 // bows, opens, and is lifted off the ground
 [[0,O],[.14,{'b.x':.5,'hd.x':.45,'ar.y':.4,'al.x':-.5,cr:.85,st:.5,w:-1.2},'s'],[.27,{'b.x':.55,'hd.x':.5,'ar.y':.45,'al.x':-.6,cr:.95,st:.55,w:-1.4,q:.4},'s'],[.4,{...wide,'b.x':-.2,py:.6,cr:.3,w:1.2,ch:.7},'b'],[.64,{...wide,'b.x':-.35,'b.y':.12,'hd.x':-.5,'al.z':1.3,py:.85,cr:.35,sp:.08,w:2,ch:1.1},'s'],[.86,{...wide,'b.x':-.42,'b.y':-.1,'hd.x':-.6,'al.z':1.35,py:1.1,cr:.3,sp:.1,w:2.3,ch:1.4,q:.3},'s'],[1,{...wide,'b.x':.05,'hd.x':.25,'al.z':1.1,py:.95,cr:.45,w:2.4,ch:1.4,q:.6},'b']],
 // claims the ground, opens his arms to it, then points
 [[0,O],[.12,{'ar.z':-.7,'b.x':-.1,py:.3,cr:.2,w:.8},'s'],[.24,{'ar.z':.12,'b.x':.18,'hd.x':-.05,cr:.35,sp:.26,w:-.2,ch:.6},'i'],[.48,{...wide,'al.z':1.35,'ar.z':-.3,'b.x':-.28,'hd.x':-.32,sp:.24,w:2,ch:1.2},'b'],[.66,{...wide,'al.z':1.4,'ar.z':-.32,'b.x':-.3,'hd.x':-.35,sp:.24,w:1.8,ch:1.2},'s'],[.78,{'b.y':-.5,'b.x':.28,'al.x':-1.65,'al.z':.12,'hd.y':.4,cr:.45,st:.7,pz:.4,w:1.4,ch:.8},'b'],[1,{'b.y':-.52,'b.x':.3,'al.x':-1.7,'al.z':.12,'hd.y':.42,cr:.5,st:.72,pz:.42,w:1.5,ch:.8,q:.4},'s']],
 // from one knee to the sky
 [[0,O],[.2,{'b.x':.7,'hd.x':.6,'ar.y':.5,'al.x':-.7,cr:1.05,st:.8,w:-1.5},'s'],[.42,{'b.x':.75,'hd.x':.65,'ar.y':.5,'al.x':-.75,cr:1.1,st:.8,w:-1.6,q:.9},'s'],[.62,{...wide,'b.x':-.45,'hd.x':-.6,py:1,cr:.25,w:2.3,ch:1.5},'b'],[1,{...wide,'b.x':-.4,'hd.x':-.55,'al.z':1.4,py:1.6,cr:.32,w:2.4,ch:1.6,q:.5},'s']]
];
// ---- habits: what he does when nobody is worth his attention ----
MOVES.idle=[
 [[0,O],[.14,{'b.y':-.3,'ar.z':-.35,'hd.y':.3,w:.3},'s'],[.62,{'b.y':.2,'ar.z':-.6,'ar.y':.2,'hd.y':-.25,'ve.z':-tau*2,w:.7},'l'],[.72,{'b.y':.35,'b.x':.08,'ar.z':-.1,'hd.y':-.35,cr:.14,'ve.z':-tau*2,w:.2},'b'],[1,{'ve.z':-tau*2}]],
 [[0,O],[.18,{'hd.z':.42,'hd.x':.15,'b.z':.06,w:-.4},'s'],[.36,{'hd.x':.42,'hd.z':0,'b.x':.12},'s'],[.52,{'hd.z':-.42,'hd.x':.12,'b.z':-.06,'al.z':.2},'s'],[.72,{'b.x':-.22,'hd.x':-.35,'al.z':.95,'al.x':.2,'ar.z':-.4,w:2.1,ch:1.1},'b'],[.84,{'b.x':-.18,'hd.x':-.25,'al.z':.8,w:1.8,ch:.8,q:.25},'s'],[1,O]],
 [[0,O],[.2,{'b.x':-.12,'hd.x':.12,py:.55,cr:.4,st:.35,w:.9},'s'],[.45,{'b.x':-.25,'b.y':.2,'al.x':-1.1,'al.z':-.35,'fl.x':-.9,'hd.x':.18,'hd.y':-.2,py:.75,cr:.62,st:.45,w:1.1},'s'],[.8,{'b.x':-.22,'b.y':-.15,'al.x':-1.1,'al.z':-.35,'fl.x':-.9,'hd.y':.25,py:.7,cr:.6,st:.42,w:.9},'s'],[.92,{'b.x':.2,cr:.5,w:-.3},'i'],[1,O]]
];
// A god does not scramble. Whatever a pose asks for, he does it with more weight: no trembling, shallow knees,
// low lift-off, slow wings. The arms and the blade keep their full reach, so the hits still read.
const HEFT={q:0,cr:.5,py:.42,st:.78,w:.6,sp:.8,ch:.6,'b.x':.78,'b.y':.86,'hd.x':.7,'hd.y':.8};
function at(track,u,out={}){pose0(track,u,out);for(const c in HEFT)if(out[c])out[c]*=HEFT[c];return out}
function pose0(track,u,out={}){
 let i=0;while(i<track.length-2&&u>track[i+1][0])i++;
 const [t0,A]=track[i],[t1,B,k='s']=track[i+1],x=way[k](clamp((u-t0)/(t1-t0)));
 for(const c in A)out[c]=A[c]*(1-x)+(B[c]||0)*x;
 for(const c in B)if(!(c in A))out[c]=B[c]*x;
 return out
}
const LEG=1.9;
function apply(r,p,t,k=1,run=0,reach=1){
 const b=r.b,R=r.root,still=1-.75*run;
 for(const c in p){
  const d=c.indexOf('.');if(d<0)continue;
  const j=c.slice(0,d),a=c.slice(d+1),v=p[c]*k;
  if(j==='r')R.rotation[a]+=v;else b[J[j]].rotation[a]+=v
 }
 const n=(p.q||0)*.035;if(n){b.body.rotation.z+=n*sin(t*71);b.body.rotation.x+=n*sin(t*83+1);b.head.rotation.z+=n*1.6*sin(t*64)}
 if(p.w)for(const [s,o] of [[1,'L'],[-1,'R']]){const q=b['wing.'+o];q.rotation.z+=s*p.w*.24*k;q.rotation.y-=s*p.w*.2*k}
 if(p.ch)b.body.scale.multiplyScalar(1+p.ch*.045*k);
 // knees and feet: the body sinks as the legs fold, so the boots stay down
 const cr=(p.cr||0)*k*still,st=(p.st||0)*k*still,sp=(p.sp||0)*k;
 for(const [s,o] of [[1,'L'],[-1,'R']]){
  const T=b['thigh.'+o],S=b['shin.'+o],f=s*st;
  T.rotation.x-=cr*.8+f*.75;S.rotation.x+=cr*1.6+max(0,-f)*.5;T.rotation.z+=s*(sp+abs(st)*.05)
 }
 R.position.y+=(p.py||0)*k-LEG*(1-cos(min(1.2,cr*.8)))-LEG*.5*(1-cos(st*.7));
 R.position.z+=(p.pz||0)*k*reach;R.position.x+=(p.px||0)*k*reach;
}
// twist at the waist: legs hold their ground while the chest turns
function plant(r){const b=r.b,B=b.body.rotation;b.hips.rotation.y-=B.y*.72;b.hips.rotation.x-=B.x*.85;b.hips.rotation.z-=B.z*.8}

function pose(key,u,opts){
 let track=MOVES[key];if(!track)return null;
 if(['edict','override','world','reshape','chant','idle'].includes(key))track=track[opts.variant||0]||track[0];
 if(key==='combo'){const n=4,i=opts.hit??min(n-1,Math.floor(u*n));track=MOVES.combo[i%4];if(opts.hit==null)u=min(.999,u*n-i)}
 return [track,u]
}
export function act(r,f,key,u,t,opts={}){
 const m=pose(key,u,opts),solo=opts.show;
 if(m){
  const [track,q0]=m,q=heavy.test(key)?bite(key,q0):q0,P=at(track,q);
  // Inertia in the carrying arm, scythe and the lower edge of each wing.
  const lag=at(track,max(0,q-.044)),late=at(track,max(0,q-.082));
  const twist=(lag['b.y']||0)-(P['b.y']||0),pitch=(late['b.x']||0)-(P['b.x']||0);
  apply(r,P,t,1,r.run||0,solo?1:.82);
  const b=r.b,tail=sin(q*Math.PI);
  b['forearm.R'].rotation.y+=twist*.31*tail;
  b['hand.R'].rotation.z+=(pitch*.39-twist*.26)*tail;
  b['hand.L'].rotation.x+=((lag['al.x']||0)-(P['al.x']||0))*.41*tail;
  b.head.rotation.y-=twist*.23*tail;
  b.vesper.rotation.x+=pitch*.52*tail;
  b.vesper.rotation.y+=twist*.36*tail;
  for(const [side,n] of [['R',-1],['L',1]]){
   b['wing.'+side].rotation.x+=tail*(pitch*.32+n*twist*.26);
   b['wing.'+side].rotation.z+=n*tail*((late.w||0)-(P.w||0))*.19
  }
  f.shake=0;for(const h of HITS[key]||[.4])if(q>=h)f.shake=max(f.shake,exp(-(q-h)*(key==='combo'?14:22)));
  // afterimages that hold the pose he was in a moment ago (sandbox only: they are heavy)
  if(solo&&!opts.plain&&/combo|erase|borrow|win|rewind/.test(key)&&q>.2&&q<.8){
   for(let i=1;i<3;i++){const A=at(track,q),B=at(track,max(0,q-i*.05));let v=0;for(const c in {...A,...B})v+=abs((A[c]||0)-(B[c]||0));v=clamp((v-.7)/3.2);if(v<.05)continue;
    const g=f.ghost('hush','d'+i,0,0,-.12*i,1,0,i===1?0xb67cff:0x62dfff,.1*v/i,t);apply(g,B,t);plant(g)}
  }
 }
 plant(r)
}
// Life between moves: breathing, weight shifts, running lean, banking and wings that lag behind.
export function live(r,t,run=0,turn=0,surge=0){
 const b=r.b,i=1-run,s=sin(t*.9),beat=sin(t*1.35),W=.07+.05*run;
 r.run=run;
 b.body.scale.setScalar(1+.012*sin(t*1.3)*i);
 // he leans into where he is going and lets everything else trail
 b.body.rotation.y+=i*.06*s-run*.12;b.body.rotation.z+=i*.022*s-turn*.26;b.body.rotation.x+=run*.3+surge*.16;
 b.head.rotation.x-=run*.24;b.head.rotation.y+=i*.13*sin(t*.47)+turn*.42+run*.1;b.head.rotation.z+=turn*.08;
 b['upper_arm.R'].rotation.y-=run*.62;b['upper_arm.R'].rotation.z+=i*.035*sin(t*.9+.7)-run*.05;b['forearm.R'].rotation.x+=i*.04*sin(t);
 b['upper_arm.L'].rotation.x+=run*(.42+.05*sin(t*1.7))+i*.04*sin(t*1.05);b['upper_arm.L'].rotation.z+=.04*i*(1+s)+run*.16;b['forearm.L'].rotation.x-=run*.3+i*.06*(1+sin(t*1.05+.6))*.5;
 b.vesper.rotation.z+=.03*i*sin(t*.9-.5);b.vesper.rotation.x+=run*(.24+.03*sin(t*2));
 for(const [k,o] of [[1,'L'],[-1,'R']]){const q=b['wing.'+o];q.rotation.z+=k*(W*beat-run*.16)+turn*.22;q.rotation.y+=k*(run*.5+W*.5*cos(t*1.35))}
 r.root.position.y+=run*(.2+.05*sin(t*2.2));r.root.position.x+=i*.018*s;
}

// Real follow-through. A soft spring trails the torso; wings, blade and head hang off it, overshoot and settle.
export function trail(r,dt,k=1){
 const b=r.b,s=r.sway??={x:[0,0,0,0],v:[0,0,0,0],p:null},R=r.root;
 const now=[b.body.rotation.y+R.rotation.y,b.body.rotation.x+R.rotation.x,b.body.rotation.z,R.position.y*1.6];
 if(s.p&&dt>0){
  const h=min(dt,.1),n=Math.ceil(h/.01),e=h/n;
  for(let c=0;c<4;c++){
   let d=now[c]-s.p[c];if(c<3)d=Math.atan2(sin(d),cos(d));const rate=max(-11,min(11,d/h));
   for(let i=0;i<n;i++){s.v[c]+=(-165*s.x[c]-10.5*s.v[c]-rate*17)*e;s.x[c]+=s.v[c]*e}
   s.x[c]=max(-.8,min(.8,s.x[c]))
  }
 }
 s.p=now;const [y,x,z,h]=s.x.map(v=>v*k);
 for(const [o,n] of [['L',1],['R',-1]]){const w=b['wing.'+o].rotation;w.y+=y*.55-n*abs(y)*.12;w.x+=x*.6;w.z+=z*.4+n*h*.75}
 b.head.rotation.y+=y*.22;b.head.rotation.x+=x*.25-h*.12;b.vesper.rotation.y+=y*.42;b.vesper.rotation.x+=x*.36+h*.16;
 b['forearm.R'].rotation.y+=y*.2;b['forearm.L'].rotation.x+=x*.3+h*.22;b['upper_arm.L'].rotation.z-=h*.28
}
