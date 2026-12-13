import {visitors} from './cast.js'
import {Harbour} from './harbour.js'
import {Vector3 as V} from '../vendor/three.js'
import {TAU,EYE,TRACK_Z,TRACK_Y,districts,surface,isWater,clamp,mix,smooth,Landscape,districtAt} from './geography.js'
const vec=()=>new V()
const sin=Math.sin,cos=Math.cos
const dir=(yaw,pitch)=>new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const ease=(x,y,k,dt)=>mix(x,y,1-Math.exp(-dt*k))
export class Visitor {
 constructor(land){
  this.land=land;this.pos=vec();this.vel=vec();this.aspect=1;this.distance=0;this.steps=0
  this.reset()
 }
 reset(){
  const origin=districts[0]
  this.yaw=this.wantYaw=origin.yaw
  this.pitch=this.wantPitch=origin.pitch
  this.height=0;this.bob=0;this.stride=0;this.steps=0;this.landAt=null
  this.pos.set(origin.x,surface(origin.x,origin.z)+EYE,origin.z)
  this.vel.set(0,0,0);this.ride=null;this.auto=null;this.track=null
  this.fov=64;this.zoom=0;this.lift=0;this.held=false;this.sail=null
 }
 forward(){return dir(this.yaw,this.pitch)}
 turn(dx,dy){
  this.track=null;this.auto=null;this.ride=null;this.sail=null
  this.wantYaw+=dx
  this.wantPitch=clamp(this.wantPitch+dy,-1.44,1.54)
 }
 lookAt(position,instant=false){
  const offset=position.clone().sub(this.pos)
  this.wantYaw=this.yaw+wrap(Math.atan2(offset.x,-offset.z)-this.yaw)
  this.wantPitch=clamp(Math.atan2(offset.y,Math.hypot(offset.x,offset.z)),-1.44,1.54)
  if(instant){this.yaw=this.wantYaw;this.pitch=this.wantPitch}
 }
 go(place,instant=false){
  this.track=null;this.auto=null;this.vel.set(0,0,0);this.landAt=null;this.sail=null;this.held=false
  const x=place.x,z=place.z,h=place.alt||0,y=surface(x,z)+EYE+h
  const goal=new V(x,y,z)
  if(instant){
   this.ride=null;this.pos.copy(goal);this.height=h;this.wantYaw=this.yaw=place.yaw;this.wantPitch=this.pitch=place.pitch;return
  }
  const delta=goal.distanceTo(this.pos)
  if(delta<.4){this.go(place,true);return}
  this.ride={t:0,duration:clamp(1.53+Math.sqrt(delta)*.226,2,7.5),source:this.pos.clone(),goal,from:this.yaw,angle:wrap(place.yaw-this.yaw),pitch0:this.pitch,pitch1:place.pitch,alt:Math.min(31,5.5+delta*.25),clearance:0}
 }
 moveTo(x,z){this.ride=null;this.auto={x,z};this.track=null;this.sail=null}
 alongside(actor){
  const a=actor.angle+.92,p=actor.pos
  const x=p.x-27*sin(a),z=p.z-27*cos(a)
  const base=surface(x,z)+EYE
  const alt=Math.max(14.5,p.y+1.15-base)
  const yaw=Math.atan2(p.x-x,z-p.z)
  const pitch=Math.atan2(p.y-base-alt,27)-.042
  return {x,z,yaw,pitch,alt}
 }
 sailWith(actor,instant=false){
  if(this.sail){this.sail=null;this.ride=null;this.track=null;return}
  this.go(this.alongside(actor),instant);this.sail=actor
 }
 enter(){
  // A small, interruptible glide into Lamplight Hill.
  const start=districts[0]
  this.pos.z+=1.6;this.pos.y+=.48;this.pitch=this.wantPitch=.155
  this.go(start)
  this.ride.duration=1.85;this.ride.alt=.018;this.ride.arrival=true
 }
 toggleFly(){
  this.ride=null;this.auto=null;this.track=null;this.held=false;this.sail=null
  this.landAt=(this.landAt!==null?this.landAt>0:this.height>.5)?0:16
 }
 update(dt,input,quiet=false){
  const {forward=0,strafe=0,up=0,turn=0,look=0,fast=false}=input
  const move=!!(forward||strafe||up)
  if(move||turn||look){this.track=null;this.auto=null;this.ride=null;this.sail=null}
  if(turn||look)this.turn(turn*dt*1.65,look*dt*1.13)
  this.zoom=ease(this.zoom,input.zoom?1:0,8,dt)
  if(this.sail){
   const goal=this.alongside(this.sail),y=surface(goal.x,goal.z)+EYE+goal.alt
   if(this.ride){
    const r=this.ride
    r.goal.set(goal.x,y,goal.z);r.pitch1=goal.pitch;r.angle+=wrap(goal.yaw-r.from-r.angle)
   }else{
    const f=1-Math.exp(-dt*2.4)
    this.pos.lerp(new V(goal.x,y,goal.z),f)
    this.height=Math.max(0,this.pos.y-surface(this.pos.x,this.pos.z)-EYE)
    this.lookAt(this.sail.pos);this.wantPitch-=.042
    this.pitch=ease(this.pitch,this.wantPitch,5,dt);this.yaw=ease(this.yaw,this.wantYaw,6,dt)
    return
   }
  }
  if(this.ride){
   const r=this.ride
   r.t=clamp(r.t+dt/r.duration)
   const f=smooth(0,1,r.t),wave=Math.sin(Math.PI*f)
   this.pos.lerpVectors(r.source,r.goal,f);this.pos.y+=wave*r.alt
   const floor=surface(this.pos.x,this.pos.z)+EYE
   let clearance=Math.max(0,floor-this.pos.y)
   // Look ahead for the canopy, roofs or the viaduct. Only the traveller's route
   // gets this adjustment. The manual controls can retake the eye at any instant.
   for(let i=0;i<=5;i++){
    const g=Math.min(1,f+i*.012),tx=mix(r.source.x,r.goal.x,g),tz=mix(r.source.z,r.goal.z,g)
    const h=mix(r.source.y,r.goal.y,g)+Math.sin(Math.PI*g)*r.alt
    const ground=surface(tx,tz)+EYE
    let y=Math.max(h,ground)
    while(y<ground+22&&this.land.blocked(tx,tz,y,.47))y+=.65
    clearance=Math.max(clearance,(y-h)*(1-i*.135))
   }
   r.clearance=Math.max(clearance,r.clearance-12*dt)
   this.pos.y+=r.clearance
   this.yaw=this.wantYaw=r.from+r.angle*f
   this.pitch=this.wantPitch=mix(r.pitch0,r.pitch1,f)-(r.arrival?0:.31)*wave
   this.height=Math.max(0,this.pos.y-surface(this.pos.x,this.pos.z)-EYE)
   if(r.t>=1){this.ride=null;this.pos.copy(r.goal);this.height=Math.max(0,this.pos.y-floor)}
   return
  }
  const pos=this.pos,y0=surface(pos.x,pos.z)+EYE
  if(up){this.landAt=null;this.held=false}
  if(this.landAt!==null){
   const dy=this.landAt-this.height
   const delta=clamp(dy,-dt*10,dt*10)
   this.height+=delta
   if(Math.abs(dy)<.025){this.height=this.landAt;this.landAt=null}
  }else this.height=clamp(this.height+up*dt*(fast?13:6.2),0,85)
  if(this.land.blocked(pos.x,pos.z,y0+this.height)){
   // Never place the eye inside a roof. Slide to safe air and leave the rest of a
   // landing pending. Walk away from the edge and the descent finishes by itself.
   if(this.landAt===0||up<0)this.held=true
   this.height=Math.max(this.height,pos.y-y0)
   while(this.height<28&&this.land.blocked(pos.x,pos.z,y0+this.height))this.height+=.08
  }else if(this.height<.1||this.held&&!this.land.blocked(pos.x,pos.z,y0+.04)){
   this.held=false
  }
  const gliding=isWater(pos.x,pos.z)||this.height>.65
  let speed=(gliding?7.6+smooth(3,65,this.height)*9:3.85)*(fast?1.95:1)*(1-this.zoom*.55)
  let vx=forward*sin(this.yaw)+strafe*cos(this.yaw), vz=-forward*cos(this.yaw)+strafe*sin(this.yaw)
  if(this.auto){
   const dx=this.auto.x-pos.x,dz=this.auto.z-pos.z,dist=Math.hypot(dx,dz)
   if(dist<.26)this.auto=null
   else {vx=dx/dist;vz=dz/dist;speed=Math.min(speed,dist*3)}
  }
  const norm=Math.max(1,Math.hypot(vx,vz))
  this.vel.x=ease(this.vel.x,vx*speed/norm,gliding?5:10,dt)
  this.vel.z=ease(this.vel.z,vz*speed/norm,gliding?5:10,dt)
  if(Math.abs(this.vel.x)<.001)this.vel.x=0
  if(Math.abs(this.vel.z)<.001)this.vel.z=0
  const x0=pos.x,z0=pos.z
  const parts=Math.max(1,Math.ceil(Math.hypot(this.vel.x,this.vel.z)*dt/.23))
  for(let i=0;i<parts;i++){
   let nx=pos.x+this.vel.x*dt/parts,nz=pos.z+this.vel.z*dt/parts
   if(!this.land.blocked(nx,pos.z,surface(nx,pos.z)+EYE+this.height))pos.x=nx
   if(!this.land.blocked(pos.x,nz,surface(pos.x,nz)+EYE+this.height))pos.z=nz
  }
  const delta=Math.hypot(pos.x-x0,pos.z-z0)
  if(this.auto&&delta<.0002)this.auto=null
  this.distance+=delta
  if(!gliding&&this.height<.17){this.stride+=delta;this.steps=Math.floor(this.stride/1.23)}
  this.bob=ease(this.bob,quiet||gliding||delta<.0003?0:Math.sin(this.stride*5.1)*.037,11,dt)
  const dest=surface(pos.x,pos.z)+EYE+this.height+this.bob
  pos.y=ease(pos.y,dest,this.height>.05?9:15,dt)
  if(!quiet&&gliding)pos.y+=sin(this.distance*.28)*.0008
  this.yaw=ease(this.yaw,this.wantYaw,14,dt);this.pitch=ease(this.pitch,this.wantPitch,14,dt)
 }
}

export class Night {
 constructor(){
  this.land=new Landscape();this.eye=new Visitor(this.land)
  this.time=0;this.clock=0;this.trainX=-78;this.slow=0
  this.actors=new Map();this.harbour=new Harbour();this.found=new Set();this.focus=null;this.focusAge=0;this.rest=0;this.quiet=false
  for(const a of visitors())this.add(a)
  this.advance(1/60,{})
 }
 add(actor){this.actors.set(actor.id,actor)}
 aim(id){if(id!==this.focus){this.focus=id;this.focusAge=0}}
 read(id){this.found.add(id)}
 get(id){return this.actors.get(id)}
 select(id,instant=false){
  const a=this.get(id)
  if(!a)return
  this.eye.sail=null;this.eye.landAt=null
  if(id==='comet'){
   a.special=false;a.start(this);a.cued=true;a.waitUntil=this.time+11
   a.elapsed=a.nextPoint=a.duration*.49;a.update(this,0)
  }
  if(id==='shooting'&&!a.follow&&a.pos.distanceTo(this.eye.pos)>23)a.invite(this)
  if(id==='airship'){
   if(a.pos.distanceTo(this.eye.pos)>125){
    const x=a.pos.x-42*sin(a.angle+.73),z=a.pos.z-42*cos(a.angle+.73)
    const yaw=Math.atan2(a.pos.x-x,z-a.pos.z)
    this.eye.go({x,z,yaw,pitch:.13,alt:18},instant)
    this.eye.track=id;return
   }
   if(instant){this.eye.height=16;this.eye.pos.y=surface(this.eye.pos.x,this.eye.pos.z)+EYE+16}
   else this.eye.landAt=19
  }
  this.eye.track=id;this.eye.auto=null;this.eye.ride=null;this.eye.lookAt(a.pos,instant)
 }
 interact(id){
  const a=this.get(id)
  if(!a||!a.visible)return
  this.found.add(id);a.act(this)
  if(id==='shooting'||id==='comet')this.eye.track=null
  return a
 }
 advance(dt,input={},quiet=false){
  this.time+=dt;this.focusAge+=dt;this.quiet=quiet;this.slow=this.get('saturn').energy
  const delta=dt*(1-this.slow*.86)*(quiet?.43:1)
  this.clock+=delta;this.trainX=((this.clock*5.42+136)%428)-214
  this.eye.update(dt,input,quiet)
  this.rest=this.eye.ride||this.eye.sail||this.eye.vel.length()>.52||Math.abs(this.eye.wantYaw-this.eye.yaw)>.048||Math.abs(this.eye.wantPitch-this.eye.pitch)>.048?0:this.rest+dt
  this.harbour.update(this,delta)
  for(const a of this.actors.values())a.update(this,a.id==='comet'?delta:dt)
  const track=this.get(this.eye.track)
  if(track?.visible&&!this.eye.ride)this.eye.lookAt(track.pos);else if(!track?.visible)this.eye.track=null
  this.district=districtAt(this.eye.pos.x,this.eye.pos.z)
 }
}
