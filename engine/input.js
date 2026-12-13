import {clamp,surface,EYE} from './geography.js'
import {Vector3} from '../vendor/three.js'
import {letters} from './harbour.js'
export {sight} from './sight.js'
const {sin,cos,tan}=Math
const moves=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','KeyQ','KeyC','ArrowRight','ArrowLeft','ArrowDown','ArrowUp','KeyZ'])
const algebra=(eye,fov,w,h)=>{
 const cy=cos(eye.yaw),sy=sin(eye.yaw),cp=cos(eye.pitch),sp=sin(eye.pitch)
 return {f:h*.5/tan(fov*Math.PI/360),z:new Vector3(sy*cp,sp,-cy*cp),x:new Vector3(cy,0,sy),y:new Vector3(-sy*sp,cp,cy*sp)}
}
export function fireRay(eye,fov,w,h,x,y){
 const m=algebra(eye,fov,w,h)
 return m.z.addScaledVector(m.x,(x-w*.5)/m.f).addScaledVector(m.y,(h*.5-y)/m.f).normalize()
}
export function project(eye,fov,w,h,obj){
 const v=obj.pos.clone().sub(eye.pos),m=algebra(eye,fov,w,h),depth=m.z.dot(v)
 if(depth<.05)return null
 return {x:w*.5+v.dot(m.x)*m.f/depth,y:h*.5-v.dot(m.y)*m.f/depth,r:obj.radius*m.f/depth,depth}
}
export function locate(world,fov,w,h){
 const result=[]
 for(const a of world.actors.values()){
  if(!a.visible||a.alpha<.1)continue
  const p=project(world.eye,fov,w,h,a)
  if(!p)continue
  const extent=a.belt?p.r*a.belt*17.5/a.radius:p.r
  if(p.x<-extent||p.y<-extent||p.x>w+extent||p.y>h+extent)continue
  result.push({...p,id:a.id,obj:a})
 }
 for(const obj of letters){
  const p=project(world.eye,fov,w,h,obj)
  if(!p||p.depth>18||p.x<-p.r||p.x>w+p.r||p.y<-p.r||p.y>h+p.r)continue
  result.push({...p,id:obj.note.id,obj,note:obj.note})
 }
 for(const site of world.harbour.sites){
  if(world.eye.pos.distanceToSquared(site.pos)>site.reach**2)continue
  const p=project(world.eye,fov,w,h,site)
  if(!p||p.x<-p.r||p.y<-p.r||p.x>w+p.r||p.y>h+p.r)continue
  result.push({...p,id:site.id,obj:site,site})
 }
 return result
}
export function targetAt(items,x,y,radius=26){
 let best=null,score=1.35
 for(const it of items){
  const r=Math.max(it.site?radius*.76:radius,it.r*(it.site?1.04:1.18))
  const dx=x-it.x,dy=y-it.y
  let s=Math.hypot(dx,dy)/r
  if(it.obj?.belt){
   const a=it.obj.tilt,c=cos(a),v=sin(a),outer=it.r*it.obj.belt*17.5/it.obj.radius
   const along=dx*c-dy*v,across=dy*c+dx*v
   s=Math.min(s,Math.hypot(along/(outer+radius*.47),across/(outer*.34+radius*.51)))
  }
  if(s<score&&s<1){best=it;score=s}
 }
 return best
}
export function pickGround(world,ray){
 const pos=world.eye.pos
 if(ray.y>.16)return null
 let prev=pos.y
 for(let t=.3;t<100;t+=.25+t*.025){
  const x=pos.x+ray.x*t,z=pos.z+ray.z*t,y=pos.y+ray.y*t,h=surface(x,z)
  if(y<prev&&world.land.blocked(x,z,Math.max(y,h+EYE),.1))return null
  if(y<=h+.15)return {x,z}
  prev=y
 }
 return null
}

export class Input{
 constructor(canvas,world,ui,api){
  this.canvas=canvas;this.world=world;this.api=api
  this.keys=new Set();this.look=null;this.stick=null;this.hover=null;this.touch={x:0,y:0}
  this.active=false;this.lens=false;this.zoom=false;this.lastHover=0
  const can=()=>this.active&&!api.modal()
  const eye=this.world.eye
  const inner=ui.querySelector('.thumb'),stick=ui.querySelector('.joystick')
  const fly=ui.querySelector('#flight')
  // A tap takes the visitor over the roofs. Holding the same control gives full
  // vertical travel, including while steering with the left thumb. A short drag
  // overrides the initial direction, so a touch user can climb again in mid-air.
  this.thrust=0
  let press=null,holdTimer=0,suppressUntil=0
  const drop=()=>{
   clearTimeout(holdTimer)
   if(this.thrust)suppressUntil=performance.now()+640
   this.thrust=0;press=null
  }
  const engage=direction=>{
   if(!press||!can())return
   clearTimeout(holdTimer)
   if(!this.thrust)api.activity()
   this.thrust=direction
  }
  fly.addEventListener('pointerdown',e=>{
   if(!can()||e.button!==0||press)return
   suppressUntil=0
   const direction=(eye.landAt!==null?eye.landAt>0:eye.height>.5)?-1:1
   press={id:e.pointerId,y:e.clientY};fly.setPointerCapture(e.pointerId)
   holdTimer=setTimeout(()=>engage(direction),340)
  })
  fly.addEventListener('pointermove',e=>{
   if(!press||e.pointerId!==press.id)return
   const dy=press.y-e.clientY
   if(Math.abs(dy)>12){engage(Math.sign(dy));press.y=e.clientY}
  })
  for(const name of ['pointercancel','lostpointercapture','pointerup'])fly.addEventListener(name,e=>{
   if(press&&press.id===e.pointerId)drop()
  })
  fly.addEventListener('contextmenu',e=>e.preventDefault())
  fly.addEventListener('click',e=>{
   if(!can()||e.detail&&performance.now()<suppressUntil)return
   api.fly()
  })
  const clear=()=>{
   drop();this.keys.clear();this.touch={x:0,y:0};this.stick=null;this.look=null;this.hover=null;this.zoom=false
   inner.style.transform='';this.canvas.classList.remove('panning')
  }
  this.clear=clear
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',clear)
  window.addEventListener('keydown',e=>{
   if(!can()||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return
   if(e.code==='Space'&&e.target.closest('button,a'))return
   if(moves.has(e.code)){
    e.preventDefault();this.keys.add(e.code)
    if(!e.repeat)api.activity()
   } else if(!e.repeat){
    const keys={KeyE:api.trigger,KeyM:api.chart,KeyF:api.fly,KeyR:api.reset,KeyH:api.hide,Slash:api.guide,Escape:api.escape}
    const fn=keys[e.code];if(fn){e.preventDefault();fn()}
   }
  })
  window.addEventListener('keyup',e=>this.keys.delete(e.code))
  const handleStick=e=>{
   if(e.pointerId!==this.stick)return
   const rect=stick.getBoundingClientRect(),r=rect.width*.34,dx=e.clientX-rect.x-rect.width/2,dy=e.clientY-rect.y-rect.height/2
   const len=Math.max(Math.hypot(dx,dy),r)
   this.touch={x:dx/len,y:dy/len}
   inner.style.transform='translate('+dx*r/len+'px,'+dy*r/len+'px)'
  }
  stick.addEventListener('pointerdown',e=>{
   if(!can())return
   this.stick=e.pointerId;stick.setPointerCapture(e.pointerId)
   handleStick(e);api.activity()
  })
  stick.addEventListener('pointermove',handleStick)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(event,e=>{
   if(this.stick===e.pointerId){this.touch={x:0,y:0};this.stick=null;inner.style.transform=''}
  })
  canvas.addEventListener('pointerdown',e=>{
   if(!can()||this.look!==null)return
   canvas.focus({preventScroll:true})
   if(e.button===2){this.zoom=true;canvas.setPointerCapture(e.pointerId);return}
   if(e.button!==0)return
   this.look={id:e.pointerId,x:e.clientX,y:e.clientY,path:0}
   canvas.setPointerCapture(e.pointerId);this.hover=null
  })
  canvas.addEventListener('pointermove',e=>{
   if(!can())return
   if(!this.look){
    if(e.pointerType==='mouse'){this.hover={x:e.clientX,y:e.clientY};this.lastHover=performance.now()}
    return
   }
   if(e.pointerId!==this.look.id)return
   let dx=e.clientX-this.look.x,dy=e.clientY-this.look.y
   this.look.path+=Math.hypot(dx,dy);this.look.x=e.clientX;this.look.y=e.clientY
   if(this.look.path>4){
    const k=(e.pointerType==='touch'?3.2:2.4)/Math.max(510,Math.min(innerWidth,innerHeight))*(1-eye.zoom*.53)
    eye.turn(-dx*k,dy*k);api.activity();canvas.classList.add('panning')
   }
  })
  canvas.addEventListener('pointerup',e=>{
   if(e.button===2)this.zoom=false
   if(!this.look||this.look.id!==e.pointerId)return
   if(this.look.path<6&&can())api.hit(e.clientX,e.clientY)
   this.look=null;canvas.classList.remove('panning')
  })
  canvas.addEventListener('pointerleave',()=>this.hover=null)
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
   if(this.look?.id===e.pointerId){this.look=null;canvas.classList.remove('panning')}
   this.zoom=false
  })
  canvas.addEventListener('wheel',e=>{
   if(!can()||e.ctrlKey)return
   e.preventDefault();if(Math.abs(e.deltaY)>3)this.lens=e.deltaY<0
  },{passive:false})
 }
 values(){
  const pressed=key=>Number(this.keys.has(key))
  return {forward:pressed('KeyW')-pressed('KeyS')-this.touch.y,strafe:pressed('KeyD')-pressed('KeyA')+this.touch.x,
   turn:pressed('ArrowRight')-pressed('ArrowLeft'),look:pressed('ArrowUp')-pressed('ArrowDown'),
   up:this.thrust||pressed('Space')-Math.max(pressed('KeyQ'),pressed('KeyC')),fast:pressed('ShiftLeft')||pressed('ShiftRight'),zoom:pressed('KeyZ')||this.lens||this.zoom}
 }
}
