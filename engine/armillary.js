import {TAU,ORRERY,surface} from './geography.js'
import {Pen,brass,metal,ink,warm} from './paint.js'

const {sin,cos,PI}=Math
const gold=0xd2a061,steel=0x324969,edge=0xf1bf72
const circle=(r,y=0)=>a=>[r*cos(a),y,r*sin(a)]
const plane=(r,z=0)=>a=>[r*cos(a),r*sin(a),z]

// The atlas has a counterpart on the small meridian island. The dial is sunk into stone,
// the gimbals are separate pieces, and the pendulum keeps local (Saturn-sensitive) time.
export function dais(p){
 for(const [r,h,y,col,k] of [[5.6,2.5,-2,0x97abc5,2],[5.31,.22,.5,metal,8],[4.94,.33,.72,0xbbc5d7,2],[4.61,.18,1.05,brass,8],[4.3,.21,1.23,ink,8],[2.22,.33,1.44,steel,8],[1.44,.22,1.77,gold,8],[1.1,2.28,1.99,metal,8]]){
  p.spindle(0,y,0,r,r*.99,h,col,k,28)
 }
 for(let i=0;i<24;i++){
  const a=i*TAU/24,v=sin(a),u=cos(a)
  p.rod([u*(i%3?3.27:2.46),1.45,v*(i%3?3.27:2.46)],[u*4.2,1.45,v*4.2],.041,brass,8)
  if(i%3===0){
   p.spindle(4.1*u,1.41,v*4.1,.135,.109,.46,metal,8)
   p.ball(4.1*u,1.93,v*4.1,.14,.15,.14,warm,5)
   p.halo(4.1*u,1.93,v*4.1,2.9,0xffbc63,.76)
  }
 }
 p.arc(circle(2.87,1.45),0,TAU,36,.044,brass,8)
 p.spindle(0,4.21,0,1.22,.94,.36,gold,8,24)
 p.spindle(0,4.57,0,.64,.26,1.25,metal,8,16)
 p.ball(0,5.85,0,.42,.43,.42,edge,8)
}
export class Armillary{
 constructor(scene,paints){
  this.parts=[]
  const make=p=>{
   const group=p.finish(paints)
   group.position.set(ORRERY.x,ORRERY.y,ORRERY.z)
   scene.add(group);this.parts.push(group);return group
  }
  const frame=new Pen()
  for(const [r,w,c] of [[10.33,.175,brass],[10.66,.065,edge],[9.7,.078,gold],[9.55,.028,edge]])frame.arc(plane(r),0,TAU,96,w,c,8,6)
  for(let i=0;i<144;i++){
   const a=i*TAU/144
   frame.rod(plane(i%6===0?9.52:i%2?9.98:9.86)(a),plane(10.31)(a),i%6?.033:.05,i%6?brass:edge,i%6?8:18,4)
   if(i%12===0){
    frame.ball(...plane(10.7)(a),.155,.155,.155,edge,18,8,5)
    frame.halo(...plane(10.7)(a),3.25,0xffba65,.75,2)
   }
  }
  const bottom=surface(ORRERY.x,ORRERY.z)+5.85-ORRERY.y
  frame.rod([0,bottom,0],[0,-10.37,0],.16,brass,8,12)
  frame.rod([0,10.38,0],[0,12,0],.12,brass,8)
  frame.ball(0,12,0,.31,.31,.31,edge,18)
  frame.halo(0,12,0,3.8,0xffc476,1.1,2)
  this.frame=make(frame);this.frame.rotation.y=.35
  this.hoops=[]
  for(let i=0;i<3;i++){
   const p=new Pen(),r=9.06-i*1.69
   for(const [d,w] of [[0,.124],[-.26,.045]])p.arc(plane(r+d),0,TAU,68,w,i===1?0xb0a68a:gold,8,6)
   const n=24-i*4
   for(let j=0;j<n;j++){
    const a=j*TAU/n
    p.rod(plane(r)(a),plane(r-.32)(a),.052,brass,8)
   }
   const a=i*2.91+.6
   p.ball(...plane(r)(a),.57,.57,.57,i===1?0xadc8cb:edge,8,14,8)
   p.halo(...plane(r)(a),4.9,0xffba60,.93)
   p.rod([-r,0,0],[r,0,0],.041,brass,8)
   this.hoops.push(make(p))
  }
  const p=new Pen()
  p.ball(0,0,0,1.3,1.32,1.3,0xffdf95,5,18,12)
  p.halo(0,0,1.32,18,0xffb53a,.99,2)
  p.halo(0,0,-1.31,18,0xffbf45,.93,2)
  for(let j=0;j<16;j++){
   const a=j*TAU/16
   p.rod(plane(1.33)(a),plane(j%2?1.83:j%4?2.36:3.73)(a),.138,edge,18,5,.009)
  }
  p.arc(plane(2.1),0,TAU,38,.046,brass,8)
  this.sun=make(p)
 }
 update(night){
  const t=night.clock,e=night.eye.pos,d=Math.hypot(e.x-ORRERY.x,e.z-ORRERY.z)
  for(const obj of this.parts)obj.visible=d<237
  if(d>237)return
  const chord=night.harbour.chord,resonance=night.get('saturn').rotation
  for(let i=0;i<3;i++){
   const axis=.34+i*.68+sin(t*.075+i)*.32
   this.hoops[i].rotation.set(axis*(1-.75*chord),.28+(i-1)*.76+t*.12*(i%2?1:-1)+chord*.83*sin(resonance+i*1.74),t*.11+i*.73+chord*(i+1)*.64,'YXZ')
  }
  this.sun.rotation.z=t*.143+chord*.79;this.sun.rotation.y=.41+sin(t*.23)*.45
  this.sun.scale.setScalar(1+chord*(.42+.13*sin(resonance*5.)))
 }
}
