import {Vector3} from '../vendor/three.js'
import {fragments} from '../atlas-data.js'
import {surface,ORRERY,smooth,TAU} from './geography.js'
const {sin,cos}=Math
const make=(id,name,action,response,x,y,z,radius,reach,clearance=radius)=>({
 id,name,action,response,pos:new Vector3(x,y,z),radius,reach,clearance
})

// Physical sites have no menu of tasks. A nearby dial, lens or lamp is itself the control.
// The position, trigger radius and occlusion clearance are in metres, just like the actors.
export function instruments(){
 return [
  make('bell','钟楼','敲响铜钟','钟声翻过屋顶，沿街的窗子一扇一扇亮了起来。',-5.92,surface(-5.92,-26.95)+9.11,-26.95,2.22,52,3.1),
  make('lens','子午线天文台','借看土星','镜筒里有一张缓缓转动的唱片。',26.3,25.27,-14.26,1.72,44,2.4),
  make('tripod','黄铜望远镜','借看土星','远处的星环在镜片上震颤。',28.84,surface(28.84,-17.68)+1.69,-17.68,.7,24,1.49),
  make('signal','港口灯塔','转动灯镜','灯塔把光铺到你的脚下。',25,13.28,-81,2.16,73,3.4),
  make('armillary','浑天仪','转动星环','响声从环里传到天上。土星也慢了下来。',ORRERY.x,ORRERY.y,ORRERY.z,9.88,94)
 ]
}
export const letters=fragments.map(note=>({note,pos:new Vector3(note.x,surface(note.x,note.z)+1.14,note.z),radius:.25}))
export class Harbour{
 constructor(){
  this.sites=instruments()
  this.bell=-100;this.signal=-100;this.align=-100;this.rotation=.57;this.aim=0;this.slope=-.135
  this.gust=.66;this.haze=.09;this.beam=0;this.chord=0;this.echo=-1
  this.visits=new Map()
 }
 get(id){return this.sites.find(s=>s.id===id)}
 touch(id,n){
  const s=this.get(id)
  if(!s)return
  const eye=n.eye
  this.visits.set(id,(this.visits.get(id)||0)+1)
  switch(id){
   case 'bell':this.bell=n.time;break
   case 'armillary':this.align=n.time;n.interact('saturn');break
   case 'signal':
    this.slope=(eye.pos.y-1.55-s.pos.y)/Math.max(7,Math.hypot(eye.pos.x-s.pos.x,eye.pos.z-s.pos.z))
    this.signal=n.time;this.aim=Math.atan2(eye.pos.x-s.pos.x,eye.pos.z-s.pos.z)
    break
   case 'tripod':
   case 'lens':n.select('saturn',n.quiet);break
  }
  return s
 }
 update(n,dt){
  const c=n.clock,t=n.time,age=t-this.signal
  this.gust=.53+.177*sin(c*.101)+.137*sin(c*.267+.91)+.091*cos(c*.39)
  this.haze=.14+.091*sin(c*.046+.1)+.04*cos(c*.14)
  this.chord=smooth(0,.55,t-this.align)*(1-smooth(5.25,9.5,t-this.align))
  this.echo=t-this.bell<7.7?t-this.bell:-1
  this.beam=smooth(0,.43,age)*(1-smooth(5,8.5,age))
  const delta=Math.atan2(sin(this.aim-this.rotation),cos(this.aim-this.rotation))
  this.rotation+=dt*(.152+.023*sin(c*.35))*(1-this.beam)+delta*(1-Math.exp(-3.3*dt))*this.beam
  if(Math.abs(this.rotation)>TAU)this.rotation%=TAU
 }
}
