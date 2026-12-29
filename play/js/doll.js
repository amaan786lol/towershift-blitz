// The Hush outside a match: in the lobby, in the hero list and on his portrait.
import {THREE as T} from './engine.js';
import {Rig} from './rig.js';
import {FX} from './effects.js';
import {animate} from './motion.js';
import {trail} from './dynamics.js';
import {Eclipse,threads} from './cosmos.js';
export class HushDoll{
 constructor(plain){
  this.g=new T.Group();this.rig=new Rig('hush');this.rig.u.lux.value=2;this.size=.62;this.rig.g.scale.setScalar(this.size);this.g.add(this.rig.g);this.t=Math.random()*3;this.move=null;this.wv=9;
  if(!plain){this.fx=new FX(this.g);this.fx.g.scale.setScalar(this.size);this.threads=threads(this.rig);this.halo=new Eclipse({radius:1.75,depth:.8,order:.5});this.halo.mesh.position.y=1.75;this.g.add(this.halo.mesh)}
 }
 play(key,len,o={}){if(!this.plain)this.move={key,len,t:0,o}}
 punch(){this.play('combo',1.15,{hit:(this.n=(this.n||0)+1)%3})}
 spell(){this.play('ultimate',2.2)}
 pose(dt){
  const r=this.rig,m=this.move;this.t+=dt;r.reset(this.t,0);this.fx?.clear();
  if(m&&this.fx){m.t+=dt;if(m.t>=m.len)this.move=null;else animate(r,this.fx,m.key,m.t/m.len,m.t,2,{...m.o,plain:true})}
  if(this.fx){trail(r,dt,1);this.fx.flush();this.threads.set(this.t,.8);this.halo.set(this.t,.8,1)}
 }
 dispose(){this.threads?.dispose();this.halo?.dispose();this.fx?.dispose();this.rig.dispose();this.g.removeFromParent()}
}
