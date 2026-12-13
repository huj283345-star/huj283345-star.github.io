import {sway} from './tide.js'
import {Plate,ProofPen,pixels} from './proof.js'
import {districts,ORRERY,CELL,TAU,TRACK_Y,TRACK_Z,height,surface,cellOf,clamp} from './geography.js'
import {roadwork,harbour,train,zeppelin,viaduct} from './city.js'
import {addFeature} from './architecture.js'
import {project} from './input.js'
import {fragments} from '../atlas-data.js'
import {Vector3} from '../vendor/three.js'
import {fovFor} from './runtime.js'
const {PI,sin,cos,sqrt,hypot,min,max,floor,abs}=Math

async function image(name){
 const img=new Image()
 img.src=new URL('../art/'+name+'.webp',import.meta.url).href
 try{await img.decode();return img}catch{
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d')
  if(['awake','moon','saturn','cypress','oak','pine'].includes(name)){
   ctx.fillStyle=name==='moon'||name==='saturn'||name==='awake'?'#efcb80':'#13283d'
   ctx.beginPath();ctx.ellipse(64,64,49,53,0,0,TAU);ctx.fill()
  }else{ctx.fillStyle='#213854';ctx.fillRect(0,0,128,128)}
  return c
 }
}
async function textures(){
 const names=['nocturne','materials','facade','cypress','pine','oak','moon','saturn','awake']
 const [sky,mat,facade,a,b,c,moon,saturn,awake]=await Promise.all(names.map(image))
 const tex={sky:pixels(sky,1440,720),moon:pixels(moon,400,400),saturn:pixels(saturn,300,190),awake:pixels(awake,400,400)}
 function tile(img,k){
  const w=img.width/2,h=img.height/2
  return pixels(img,336,336,w*(k%2)+2,h*(k>>1)+2,w-4,h-4)
 }
 for(let i=0;i<4;i++){
  tex[1+i]=tile(mat,(i+2)%4);tex[10+i]=tile(facade,i)
 }
 tex[7]=tex[8]=tex[2];tex[15]=pixels(a,112,374);tex[16]=pixels(b,239,356);tex[17]=pixels(c,218,364)
 const dial=document.createElement('canvas');dial.width=dial.height=200
 const g=dial.getContext('2d')
 g.translate(100,100);g.fillStyle='#f3c274';g.beginPath();g.arc(0,0,100,0,TAU);g.fill()
 for(let j=0;j<60;j++){g.fillStyle='#342737';g.fillRect(-1.8,-95,3.6,j%5?6:15);g.rotate(TAU/60)}
 g.lineWidth=6;g.strokeStyle='#302337';g.beginPath();g.moveTo(-35,-31);g.lineTo(0,0);g.lineTo(66,-36);g.stroke()
 tex[19]=pixels(dial,200,200)
 return tex
}
function makePen(create,bare=false){
 const pen=new ProofPen();pen.bare=bare;create(pen);return pen.finish()
}
function terrain(i,j,land){
 const p=new ProofPen();p.bare=true
 const x0=i*CELL-24,z0=j*CELL-24,inc=3
 let row
 for(let b=0;b<=CELL/inc;b++){
  const z=z0+b*inc,line=[]
  for(let a=0;a<=CELL/inc;a++){
   const x=x0+a*inc
   line.push([x,height(x,z)-.144,z])
   if(!a||!b)continue
   const A=row[a-1],B=row[a],C=line[a],D=line[a-1]
   if(max(A[1],B[1],C[1],D[1])<-.15)continue
   const u=x*.125,v=z*.125,t=inc*.125
   p.quad(A,B,C,D,0xb7c5df,1,[u-t,v-t,u,v-t,u,v,u-t,v])
  }
  row=line
 }
 const soil=p.finish()
 const features=makePen(q=>{
  for(const item of land.objects(i,j))addFeature(q,item,false)
  if(j===cellOf(TRACK_Z))for(let t=0;t<4;t++)viaduct(q,x0+t*12)
 },true)
 return {soil,features,i,j}
}
function sprite(plate,photo,pos,r,scale,ratio=1,open=0){
 if(!pos)return
 const h=r*scale*ratio,w=r*scale
 const x0=pos.x-w,y0=pos.y-h,p=plate.p
 for(let y=max(0,y0|0);y<min(plate.h,pos.y+h);y++)for(let x=max(0,x0|0);x<min(plate.w,pos.x+w);x++){
  const u=clamp((x-x0)/(2*w)),v=clamp((y-y0)/(2*h))
  const k=4*(min(photo.h-1,v*photo.h|0)*photo.w+min(photo.w-1,u*photo.w|0))
  const out=(y*plate.w+x)*4
  const a=photo.pixels[k+3]/255
  if(a<.03)continue
  const blue=plate.blue,base=photo.pixels,lid=plate.plates.awake.pixels
  const mix=open?open*clamp((1-((u-.318)/.138)**2-((v-.416)/.086)**2)*2):0
  p[out]=p[out]*(1-a)+(base[k]+(lid[k]-base[k])*mix)*a*(1-blue*.52)
  p[out+1]=p[out+1]*(1-a)+(base[k+1]+(lid[k+1]-base[k+1])*mix)*a
  p[out+2]=p[out+2]*(1-a)+(base[k+2]+(lid[k+2]-base[k+2])*mix+blue*141)*a
 }
}
function nightSky(l,n,fov){
 const {p,z,f,w,h,sy,cy,cp,sp,blue,pos}=l,sky=l.plates.sky,t=n.clock
 const moon=n.get('moon'),ring=n.get('saturn'),e=n.eye
 const lampX=sin(n.harbour.rotation),lampZ=cos(n.harbour.rotation)
 const mp=project(e,fov,w,h,moon),spoint=project(e,fov,w,h,ring),dir=moon.direction
 for(let y=0;y<h;y++){
  const up=(.5*h-y)/f,dy=up*cp+sp,along=cp-sp*up
  const d=dy<0?-pos.y/dy:1e6
  for(let x=0;x<w;x++){
   const k=y*w+x,out=k*4,right=(x-.5*w)/f
   const dx=right*cy+along*sy,dz=right*sy-along*cy
   const a=Math.atan2(dx,-dz),pitch=dy/sqrt(1+right*right+up*up)
   const glow=mp?124/(1+((x-mp.x)**2+(y-mp.y)**2)/(mp.r*mp.r)) : 0
   let r,g,b
   if(pitch>0){
    const v=min(.992,.063+Math.asin(min(.999,pitch))*.852)
    const u=.506+a/TAU+t*.001
    const tx=floor((.143+(u-floor(u))*.857)*sky.w),ty=(1-v)*sky.h|0
    const at=(ty*sky.w+tx)*4
    r=sky.pixels[at];g=sky.pixels[at+1];b=sky.pixels[at+2]
    if(u-floor(u)>.84){
     const k=(u-floor(u)-.84)*6.25,m=at-4*floor(sky.w*.857)
     r+=(sky.pixels[m]-r)*k;g+=(sky.pixels[m+1]-g)*k;b+=(sky.pixels[m+2]-b)*k
    }
    const m=.069+.027*cos(a*16)+.018*cos(a*29)+.01*sin(a*57)
    if(pitch<m){r=26;g=47;b=83}
    else if(pitch<.144){r=r*.64+18;g=g*.64+23;b=b*.64+49}
    r+=glow*.3;g+=glow*.55;b+=glow
   }else{
    const px=pos.x+d*dx,pz=pos.z+d*dz
    const chop=sin(px*3.74+pz*17+sin(px*4.66+pz*.92)+t*1.43)
    const sheen=clamp((cos(a-Math.atan2(dir.x,-dir.z))-.978)*48+chop*.19)
    const ripple=max(0,sin(pz*19+cos(px*3.6)+t*.73)*.58+chop*.85+.19)
    r=10+sheen*ripple*(227-102*blue);g=26+sheen*ripple*180;b=52+sheen*ripple*128+13*chop
    if(d<98){
     const ex=px-25,ez=pz+81,len=ex*lampX+ez*lampZ
     if(len>1&&len<88){
      const beam=clamp(1-abs(ex*lampZ-ez*lampX)/(1.5+.165*len))*(.38+n.harbour.beam)*ripple
      r+=213*beam;g+=153*beam;b+=87*beam
     }
    }
    z[k]=1/d
    const haze=clamp((d-49)/131)
    r+=(27-r)*haze;g+=(47-g)*haze;b+=(85-b)*haze
   }
   p[out]=r;p[out+1]=g*(1+blue*.12);p[out+2]=b*(1+blue*.25);p[out+3]=255
  }
 }
 if(mp)sprite(l,l.plates.moon,mp,mp.r,1.02,1,moon.open)
 if(spoint)sprite(l,l.plates.saturn,spoint,spoint.r,1.56,.61)
}
function pin(ctx,p,t,rest){
 const {x,y,r}=p
 ctx.save();ctx.translate(x,y);ctx.rotate(-.17*t-(rest ? .19 : .52)*sin(.66*t))
 const tip=j=>[(j%2 ? .45 : 1)*r*sin(j*PI*.2),-(j%2 ? .45 : 1)*r*cos(j*PI*.2)]
 ctx.lineWidth=Math.max(.52,r*.038);ctx.strokeStyle='#fff6b7'
 for(let i=0;i<10;i++){
  ctx.beginPath();ctx.moveTo(...tip(i));ctx.lineTo(...tip(i+1))
  ctx.stroke();ctx.lineTo(0,0);ctx.closePath()
  ctx.fillStyle=i%2?'#fcb531':'#fff297';ctx.fill()
 }
 ctx.fillStyle='#223d64';ctx.beginPath();ctx.arc(0,0,.171*r,0,TAU);ctx.fill();ctx.stroke()
 ctx.restore()
}
function illuminate(l,n,fov){
 const ctx=l.ctx,t=n.clock
 const proj=obj=>project(n.eye,fov,l.w,l.h,obj)
 for(const id of ['comet','shooting']){
  const a=n.get(id)
  if(!a.visible)continue
  const p=proj(a),star=id==='shooting'
  const trail=star?a.trail:a.tail
  const alpha=star?1:a.alpha
  let prev=p
  for(let i=0;i<trail.length;i+=2){
   const q=proj({pos:trail[i],radius:a.radius})
   if(q&&prev&&l.visible(q.x,q.y,q.depth)){
    ctx.lineWidth=max(.58,q.r*.58*(1-i/trail.length))
    ctx.strokeStyle=star?'#ffd978':'#98dfff';ctx.globalAlpha=(1-i/trail.length)*.92*alpha
    ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(q.x,q.y);ctx.stroke()
   }
   prev=q
  }
  ctx.globalAlpha=1
  if(!p||!l.visible(p.x,p.y,p.depth,a.radius))continue
  l.glow(p.x,p.y,max(8,p.r*3.6),star?0xffb343:0x9ce9ff,alpha)
  if(star)pin(ctx,p,t,a.guideId)
  else{ctx.fillStyle='#fffacc';ctx.beginPath();ctx.arc(p.x,p.y,max(0,p.r*alpha),0,TAU);ctx.fill()}
 }
 for(const note of fragments){
  const pos=new Vector3(note.x,surface(note.x,note.z)+1.14+.117*sin(t*1.45+note.z),note.z)
  const at=proj({pos,radius:.22})
  if(!at||at.depth>31||!l.visible(at.x,at.y,at.depth))continue
  const {x,y,r}=at
  l.glow(x,y,r*2.3,0xffae34,.79)
  ctx.fillStyle='#ffe1a5';ctx.fillRect(x-r,y-.62*r,2*r,1.24*r)
  ctx.strokeStyle='#b17736';ctx.lineWidth=.81;ctx.beginPath();ctx.moveTo(x-r,y-.62*r);ctx.lineTo(x,y);ctx.lineTo(x+r,y-.62*r);ctx.stroke()
 }
}
export class PaperRenderer{
 constructor(canvas,night){this.canvas=canvas;this.night=night;this.camera={fov:64};this.cache=new Map();this.factor=1;this.steps=0;this.average=.04}
 async load(){
  this.sheet=new Plate(this.canvas,await textures())
  const sections=new Map();this.boats=[]
  for(const o of this.night.land.core){
   if(o.type==='boat'){
    const plank=makePen(p=>addFeature(p,{...o,x:0,y:0,z:0,a:0}),true)
    this.boats.push({plank,o});continue
   }
   const key=cellOf(o.x)+','+cellOf(o.z)
   if(!sections.has(key))sections.set(key,new ProofPen())
   addFeature(sections.get(key),o,Math.abs(o.x)<15&&Math.abs(o.z)<33)
  }
  this.sections=[...sections.values()].map(p=>p.finish())
  this.fixed=makePen(p=>{roadwork(p);harbour(p)})
  this.train=makePen(train);this.ship=makePen(zeppelin)
  this.orb=makePen(p=>{
   for(let i=0;i<4;i++){
    const r=10.5-1.37*i,theta=i*1.19
    p.arc(t=>[r*cos(t),r*sin(t)*cos(theta),r*sin(t)*sin(theta)],0,TAU,54,.109,0xe3b472,8)
   }
   p.ball(0,0,0,1.56,1.56,1.56,0xffd889,18);p.halo(0,0,1.53,18,0xffc057,.98)
  })
  this.resize();this.draw()
 }
 resize(){
  const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight
  this.night.eye.aspect=this.aspect=w/h
  const ratio=min(1,sqrt(269000/(w*h)))*this.factor
  this.sheet.resize(max(1,Math.round(w*ratio)),max(1,Math.round(h*ratio)))
 }
 adapt(dt){
  if(dt>.42)return
  this.average=this.average*.93+dt*.07
  if(++this.steps%40!==0)return
  const f=this.factor
  this.factor=clamp(f*(this.average>.065?.86:this.average<.031?1.06:1),.56,1)
  if(f!==this.factor)this.resize()
 }
 chunks(x,z){
  const cx=cellOf(x),cz=cellOf(z),key=cx+','+cz
  if(this.anchor===key)return
  this.anchor=key
  this.night.land.trim(x,z)
  for(const [k,m] of this.cache)if(hypot(cx-m.i,cz-m.j)>4.64)this.cache.delete(k)
  for(let i=cx-4;i<=cx+4;i++)for(let j=cz-4;j<=cz+4;j++){
   const k=i+','+j
   if(hypot(i-cx,j-cz)>4.3||this.cache.has(k))continue
   this.cache.set(k,terrain(i,j,this.night.land))
  }
 }
 draw(){
  const l=this.sheet,n=this.night,e=n.eye
  const fov=this.camera.fov=fovFor(this.aspect,e.zoom)
  this.chunks(e.pos.x,e.pos.z)
  l.begin(n,fov);nightSky(l,n,fov)
  l.block(this.fixed);for(const s of this.sections)l.block(s)
  for(const cell of this.cache.values()){l.block(cell.features);l.block(cell.soil)}
  for(const {plank,o} of this.boats){
   const {heave,yaw}=sway(n,o);l.block(plank,o.x,heave,o.z,yaw)
  }
  l.block(this.train,n.trainX,TRACK_Y,TRACK_Z)
  const ship=n.get('airship')
  l.block(this.ship,ship.pos.x,ship.pos.y,ship.pos.z,ship.angle)
  l.block(this.orb,ORRERY.x,ORRERY.y,ORRERY.z,.45+.6*sin(n.clock*.26)+n.harbour.chord*1.36)
  l.finish();illuminate(l,n,fov)
 }
 dispose(){this.cache.clear();this.sections=[]}
}
