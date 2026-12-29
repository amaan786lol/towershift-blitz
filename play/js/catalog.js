export const modes=['Singularity','Creation','Equilibrium'],hues=[0xbe76ff,0x54eaff,0xffcc64];
export const rules=['Gravity ×10','No cooldowns','Duplicate self','100 singularities','Invert arena','Final boss'];
export const edicts=['Reflect','Cancel','Duplicate','Rewind','Zero G','Rewrite'];
export const prices=[10,25,40,60,80,100];
export const weapons=['Solar Greatsword','Neutron Hammer','Quasar Cannon'];
export const heroes={zenith:'Ali Zenith',hush:'The Hush'};
export const variants=[
 ['Gravity jab pulls enemies in.','Each hit restores health.','Pull foes closer and recover health.'],
 ['A vortex stores nearby projectiles. Cast again to reflect them.','A stellar nursery restores allies and grows a protective shell.','Trap shots and heal your squad. Recast to release.'],
 ['Mark foes for delayed detonation.','Leave a trail of healing stars.','Mark foes and restore HP on each dash.'],
 ['Solar Greatsword sweeps a wide arc.','Neutron Hammer slams a shockwave.','Quasar Cannon pierces a full line.'],
 ['Suspend enemies, then slam them down.','Lift allies and grant shields.','Lift both sides. Shield allies and slam enemies.']
];
export const lists={
 zenith:[
 ['spawn','Birth of a Universe',3.4,'A galaxy collapses into Ali. His armour locks in, then his crown lands.'],
 ['move','Lightspeed',2.5,'A streak of light trails two echoes of his former armour.'],
 ['combo','Binary Barrage',2.65,'Star punch · gravity punch · double uppercut · warp slam · supernova.',0],
 ['stream','Stellar Stream',2.4,'Hold fire to channel a stream of star bolts. Tap for the five-hit chain.',0],
 ['well','Event Horizon',3.4,'Catch incoming fire, then release it with a second cast.',1],
 ['dash','Triple Lightspeed',2.5,'Three dashes. A knockout restores a charge.',2],
 ['forge','Starforge',3.2,'Forge a weapon for ten seconds. Cast again to switch weapons.',3],
 ['lift','Gravity Reversal',4.2,'Three seconds in the air before the field reverses.',4],
 ['ascend','Zenith Unbound',3.1,'At fifty hits the crown rises and every punch throws a shockwave.'],
 ['promise','The Promise',3.1,'At critical health his armour flickers and both cores reignite.'],
 ['second','One More',5,'Once per match, survive a lethal hit and recover health by fighting back.'],
 ['ultimate','The Last Star',5.2,'Break the crown seal. All three weapons orbit Ali for fifteen seconds in battle.'],
 ['beyond','Beyond Infinity',4.9,'The entire arena folds into a galaxy in his palm.'],
 ['bang','Big Bang',3.2,'Infinite Creation · the last star bursts and the battlefield reforms.'],
 ['win','King of Stars',3.8,'Ali catches a falling star, sets it in his crown and rises.'],
 ['paradox','Paradox',10,'Infinite Force meets Infinite Resistance. Time your strikes on the closing rings.']
 ],
 hush:[
 ['domain','Cathedral of Silence',2.6,'V · Seal all living rivals inside your domain. Their skills fall silent. Eight guaranteed strikes restore your health.'],
 ['sever','Sever',1.94,'V again · Shatter the barrier. Every mark adds 500 damage to the final cut. Wait for all eight to unleash its full power.'],
 ['spawn','Something Is Wrong',3.4,'Sound falls away. A fracture opens and The Hush steps through.'],
 ['move','Fold Space',3,'Every step he takes opens a small window into space.'],
 ['combo','Vesper',2.85,'Tap three times. Sweep, drag enemies in, then strike down. The scythe echoes in a full circle.'],
 ['stream','Long Night',2.6,'Hold attack to channel a piercing barrage. Drag the attack button to steer.'],
 ['veil','Silence',3,'Catch hostile projectiles in orbit. Fire to send them back and build Authority.'],
 ['erase','Rift Step',1.7,'Space · Cut through your target, leaving an anchor for four seconds.'],
 ['return','Return',1.55,'Use Rift Step again. Snap back to your anchor and erase the marked rival for two seconds.'],
 ['rewind','Rewind',2.45,'F · Reverse the last five seconds of positions and projectiles. Retain damage and gain a shield.'],
 ['borrow','Borrow',2.25,'G · Take the nearest enemy’s ultimate from across the arena. Drain 35 charge.'],
 ['unleash','Stolen power',1.9,'Tap Borrow again within 12 seconds to unleash the stolen ultimate. Zenith grants Eclipse.'],
 ['collapse','Collapse',2.2,'R · Pull in every rival and collect shots for up to 3.8 seconds.'],
 ['release','Release',1.8,'Tap Collapse again to repel all enemies. Each stored shot adds damage.'],
 ['edict','Authority',2.1,'C · Spend Authority earned from absorbing shots and nearby enemy actions.'],
 ['ultimate','Absolute Zero',3.2,'Q · Stop time for eight seconds. Stack cuts, then press again to release them.'],
 ['end','The End of Everything',4.6,'Absolute Erasure · the world comes apart around a single raised hand.'],
 ['true','True Nothingness',3.4,'The halo separates and the wings open at maximum Authority.'],
 ['override','Override',2.35,'X · Change the rules of combat. Choose a power to preview its motion.'],
 ['seize','Grip',2.2,'E · Take hold of an island, a bridge or a rock and move it while the fight goes on.'],
 ['slam','Grip slam',1.8,'E again · Drop it on them. Anyone underneath is thrown.'],
 ['world','World powers',2.36,'Powers › World · Command the entire field, from the sky to the side towers.'],
 ['reshape','Reshape arena',2.05,'M · Pause the battle to change ground, cover, towers and fighters anywhere.'],
 ['chant','Empowerment chants',4,'Hold a skill to speak its chant. Finish the last line and the move lands far harder. Pick one to hear it.'],
 ['throne','The Throne',9,'Nothing left to conquer. He waits, mildly bored, for someone worth standing up for.'],
 ['win','Last Witness',3.8,'His eyes narrow as the victory screen spirals into his heart.'],
 ['paradox','Paradox',10,'Infinite Resistance against Infinite Force. Time your counters on the closing rings.']
 ]};
export const meta=(id,key)=>lists[id].find(m=>m[0]===key);

export const worldNames=['Nightfall','Dominion','Summon','Stillness','Sanctuary','Lockdown'];
export const reshapeNames=['Blink','Fighter','Tower','Raise','Bridge','Shift','Pillar','Shatter'];
