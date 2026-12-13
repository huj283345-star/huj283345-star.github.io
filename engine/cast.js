import {Vector3 as V} from '../vendor/three.js'
import {TAU,clamp,smooth,mix,surface} from './geography.js'
import {letters} from './harbour.js'
import {sight} from './sight.js'
const {sin,cos}=Math
const vec=()=>new V()
const dir=(yaw,pitch)=>new V(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
const ease=(x,y,k,dt)=>mix(x,y,1-Math.exp(-dt*k))

// Each visitor owns a motion law and a response. Clock time can dilate. Control time
// remains steady so that turning or stepping is never slowed by a celestial event.
export class Entity{
 constructor(id,radius){
  this.id=id;this.radius=radius;this.pos=vec();this.velocity=vec();this.visible=true;this.energy=0;this.clicked=-1000
 }
 act(world){this.clicked=world.time}
}
export class MrMoon extends Entity{
 constructor(){super('moon',58);this.direction=vec();this.phase=0;this.open=0;this.attention=0}
 update(world,dt){
  this.energy=ease(this.energy,1-smooth(5.8,10,world.time-this.clicked),1.45,dt)
  const age=world.time-this.clicked
  // A brief pause before he notices the knock. A single, small blink on the way back to sleep.
  this.open=smooth(.21,.77,age)*(1-smooth(6.95,8.73,age))
  if(!world.quiet)this.open*=1-.8*smooth(4.52,4.69,age)*(1-smooth(4.69,4.91,age))
  this.attention=ease(this.attention,world.focus===this.id?smooth(.7,2.8,world.focusAge):0,2.7,dt)
  const orbit=world.clock*.0095
  this.phase=orbit
  this.direction.copy(dir(.083+sin(orbit)*.066,.367+sin(orbit*.83)*.065-this.energy*.031))
  this.pos.copy(world.eye.pos).addScaledVector(this.direction,465-this.energy*80-this.attention*14)
  this.radius=59+this.energy*4
 }
}
export class Saturn extends Entity{
 constructor(){super('saturn',29);this.direction=vec();this.rotation=0;this.wave=0;this.tilt=.41;this.belt=2.22}
 update(world,dt){
  this.energy=ease(this.energy,1-smooth(6.2,10.1,world.time-this.clicked),2,dt)
  this.rotation+=dt*(world.quiet?.37:1)*(.15+this.energy*.53)
  this.wave=(world.time-this.clicked)*.89
  const orbit=world.clock*.016
  this.tilt=.41+.07*sin(world.clock*.14)+world.slow*.18
  this.belt=2.22+world.slow*.72
  // The orbital phase puts the opening conjunction above both roofs in portrait.
  const drift=this.energy*world.get('moon').energy*.077
  this.direction.copy(dir(-.467+cos(orbit-.46)*.177-drift,.437+.064*cos(orbit*.7)))
  this.pos.copy(world.eye.pos).addScaledVector(this.direction,510-this.energy*228)
 }
}
export class Shooting extends Entity{
 constructor(){
  super('shooting',.35);this.follow=false;this.approach=null;this.guideId=null;this.guide=null;this.scoutAt=0;this.vel=vec();this.pos.set(-1.25,9.5,-1);this.target=vec();this.trail=[]
 }
 act(world){super.act(world);this.follow=!this.follow;this.approach=null;this.guideId=null;this.guide=null}
 // Find a visible pocket of air. Narrow alleys and the back of the clock have
 // different clearances, so a single fixed offset would put the star inside a wall.
 perch(world,yaw,pitch,r){
  const eye=world.eye
  for(const [angle,h,k] of [[0,0,1],[.32,.11,.77],[-.47,.08,.72],[.84,.19,.67],[-1.1,.11,.64],[1.87,.28,.54],[-2.4,.19,.62],[0,.39,.2]]){
   const pos=eye.pos.clone().addScaledVector(dir(yaw+angle,pitch+h),r*k)
   pos.y=Math.max(surface(pos.x,pos.z)+.95,pos.y)
   if(!world.land.blocked(pos.x,pos.z,pos.y,.18)&&sight(world,{pos,radius:.15}))return pos
  }
  return eye.pos.clone().add(new V(0,1.65,0))
 }
 invite(world){
  const eye=world.eye
  this.approach=this.perch(world,eye.yaw+.045,.245,6.4)
  this.visible=true
  if(this.pos.distanceTo(this.approach)>30){
   this.pos.copy(this.approach).addScaledVector(dir(eye.yaw+.17,.62),4.45)
   this.vel.set(0,0,0);this.trail=[]
  }
  this.waitUntil=world.time+18
 }
 scout(world){
  const eye=world.eye
  if(!this.follow||eye.track||eye.ride||eye.sail||world.rest<1.12||eye.height>2||eye.zoom>.3||world.found.has(this.guideId)){
   this.guide=null;this.guideId=null
   return
  }
  if(world.time<this.scoutAt)return
  this.scoutAt=world.time+.21
  const forward=eye.forward()
  this.guide=null
  let distance=11
  for(const letter of letters){
   if(world.found.has(letter.note.id))continue
   const delta=letter.pos.clone().sub(eye.pos),d=delta.length()
   if(d<1.53||d>distance||forward.dot(delta)/d<.87||!sight(world,letter))continue
   this.guide=letter;distance=d
  }
  this.guideId=this.guide?.note.id||null
 }
 update(world,dt){
  const eye=world.eye, t=world.clock
  this.energy=ease(this.energy,this.follow?1:0,3,dt)
  this.scout(world)
  let x=-1.5+sin(t*.33)*2.5, z=3.1+sin(t*.26)*3.3
  let y=surface(x,z)+2.55+.74*sin(t*.63)
  if(this.approach&&(world.time>this.waitUntil||this.follow))this.approach=null
  if(this.approach&&!this.follow){
   x=this.approach.x+.55*sin(t*.9);y=this.approach.y+.28*cos(t*1.2);z=this.approach.z
  }else if(this.guide){
   const p=this.guide.pos
   x=p.x+.32*cos(t*1.57);z=p.z+.3*sin(t*1.57);y=p.y+.83+.16*sin(t*2.33)
  }else if(this.follow){
   const offset=(.275+.14*sin(t*.77))*clamp(eye.aspect*1.37,.46,1)
   const a=eye.yaw+(eye.track===this.id?0:offset),r=3.9+sin(t*.81)*.8
   x=eye.pos.x+sin(a)*r;z=eye.pos.z-cos(a)*r
   y=Math.max(surface(x,z)+1.2,eye.pos.y+.16+sin(t*1.5)*.45+sin(eye.pitch)*r*.43)
   const pos=this.target.set(x,y,z)
   if(world.land.blocked(x,z,y,.13)||!sight(world,{pos,radius:.19})){
    if(!this.safe||world.time>this.safe.until){
     this.safe=this.perch(world,eye.yaw,.16,3.4);this.safe.until=world.time+.18
    }
    x=this.safe.x;y=this.safe.y;z=this.safe.z
   }
  }else if((t%29)>19){
   const hop=Math.sin((t%29-19)*Math.PI*.1)
   x+=hop*5;z-=hop*16;y+=hop*(8+sin(t))
  }
  this.target.set(x,y,z)
  if(this.pos.distanceTo(this.target)>60||(this.follow&&this.pos.distanceTo(eye.pos)>27)){this.pos.copy(this.target).add(new V(2,8,0));this.trail=[];this.vel.set(0,0,0)}
  const temp=this.target.clone().sub(this.pos)
  this.vel.addScaledVector(temp,dt*(this.follow?17:7));this.vel.multiplyScalar(Math.exp(-(this.follow?6:3.4)*dt))
  this.pos.addScaledVector(this.vel,dt)
  if(!this.trail.length||this.trail[0].distanceTo(this.pos)>.043){
   this.trail.unshift(this.pos.clone());if(this.trail.length>43)this.trail.pop()
  }
  this.radius=.29+this.energy*.03
 }
}
export class Comet extends Entity{
 constructor(){super('comet',1.48);this.elapsed=0;this.tail=[];this.cycles=0;this.origin=new V(0,10,12);this.angle=-.15;this.duration=12.5;this.period=25}
 start(world,phase=0){
  this.origin.copy(world.eye.pos);this.angle=world.eye.yaw;this.elapsed=phase;this.nextPoint=phase;this.cued=false
  this.cycles++;this.duration=12.5+sin(this.cycles*6.94)*1.7
  this.period=24.5+sin(this.cycles*8.3)*3;this.tail=[]
 }
 act(world){super.act(world);this.startPos=this.pos.clone();this.target=world.eye.pos.clone();this.steer=world.eye.yaw;this.elapsed=0;this.duration=9.6;this.period=22;this.special=true;this.nextPoint=0;this.cued=false}
 point(u){
  const t=u/this.duration
  if(this.special){
   const f=clamp(t),r=mix(18,85,smooth(.64,1,f))
   const a=this.steer-.4+Math.sin(f*4.95)*.68-.3*f
   const to=this.target.clone().addScaledVector(dir(a,.22+.28*sin(f*Math.PI)+f*.25),r)
   return this.startPos.clone().lerp(to,smooth(0,.45,f))
  }
  const yaw=this.angle+1.6-3.235*t, elev=.31+.26*Math.sin(t*Math.PI)+.054*Math.cos(this.cycles*1.5)
  return this.origin.clone().addScaledVector(dir(yaw,elev),113+25*Math.cos(TAU*t))
 }
 update(world,dt){
  if(this.cued&&(world.time>this.waitUntil||world.eye.track!==this.id))this.cued=false
  this.elapsed+=dt*(this.cued?.18:1)
  if(this.elapsed>this.period){this.special=false;this.start(world)}
  this.visible=this.elapsed<this.duration
  this.alpha=this.visible?(this.special?1:smooth(0,1.2,this.elapsed))*(1-smooth(this.duration-1.7,this.duration,this.elapsed)):0
  this.energy=this.visible&&this.special?1:0
  if(!this.visible)return
  this.radius=this.special?mix(1.48,.55,smooth(.08,.42,this.elapsed/this.duration)):1.48
  this.pos.copy(this.point(this.elapsed))
  // Equal intervals in simulation time give the tail the same length at every frame rate.
  const spacing=this.special?.022:.0285
  if(this.tail.length===0&&!this.special)for(let i=1;i<=111;i++)this.tail.push(this.point(this.elapsed-i*spacing))
  while(this.nextPoint<=this.elapsed){
   this.tail.unshift(this.point(this.nextPoint));this.nextPoint+=spacing
  }
  if(this.tail.length>112)this.tail.length=112
 }
}
export class Airship extends Entity{
 constructor(){super('airship',7);this.angle=0}
 update(world,dt){
  const a=world.clock*.026-.91
  this.pos.set(sin(a)*62,26+sin(a*3)*2.6,-23-cos(a)*55)
  this.angle=Math.atan2(cos(a)*62,sin(a)*55)
 }
 act(world){super.act(world);world.eye.sailWith(this,world.quiet)}
}


export function visitors(){
 return [new MrMoon(),new Saturn(),new Shooting(),new Comet(),new Airship()]
}
