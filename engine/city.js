import {Shallows,sway} from './tide.js'
import {Armillary} from './armillary.js'
import {Horizon} from './horizon.js'
import {Pen,metal,ink,brass,warm,cream,tint,release} from './paint.js'
import {addFeature,lightFor} from './architecture.js'
import {CELL,stair,TAU,TRACK_Y,TRACK_Z,road,rng,height,surface,street,cellOf,smooth,clamp} from './geography.js'

const pi=Math.PI,sin=Math.sin,cos=Math.cos
const white=0xffffff,stone=0x405574,edge=0x475b77,paving=0x939db3
export function roadwork(p){
 const ground=(x,z,dy=.067)=>[x,height(x,z)+dy,z]
 // Descending path, paving, inlaid stone kerbs and side gutters.
 for(let i=-45;i<75;i++){
  const center=road(i),next=road(i+1)
  const a=(x,h)=>ground(center+x,i,h),b=(x,h)=>ground(next+x,i+1,h)
  const strip=(x,w,c,k,h=.071,n=1,unit=4)=>{
   for(let j=0;j<n;j++){
    const l=x+j*w/n,r=x+(j+1)*w/n
    p.quad(a(l,h),b(l,h),b(r,h),a(r,h),c,k,[i/unit,l/unit,(i+1)/unit,l/unit,(i+1)/unit,r/unit,i/unit,r/unit])
   }
  }
  strip(-2.68,5.36,0xe1e8f5,3,.077,5,4.9)
  const plaza=i>=-25&&i< -16||i>=-43&&i< -36
  for(const side of [-1,1]){
   strip(side*2.68,side*.23,0x505e77,3,.074)
   strip(side*2.91,side*1.53,paving,2,.12,2,3.29)
   if(plaza)continue
   // Follow both edges of the descent, keeping the chamfer watertight through a turn.
   const band=(l,r,lo,hi,col,k=0)=>p.quad(a(side*l,lo),b(side*l,lo),b(side*r,hi),a(side*r,hi),col,k,[i*.27,0,(i+1)*.27,0,(i+1)*.27,.22,i*.27,.22])
   band(2.776,2.79,.058,.148,0x1a2841)
   band(2.79,2.818,.148,.17,edge)
   band(2.818,2.997,.17,.17,0xa3b1c6,2)
   band(2.997,3.014,.17,.106,0x374259)
   if(i%4===0){
    const q=t=>{const z=i+t,x=road(z)+side*2.916;return [x,height(x,z)+.177,z]}
    p.rod(q(.406),q(.595),.0175,0xae894e,8,5)
   }
  }
 }
 for(const [z0,half] of [[-39.5,4.5],[-21,3.42]]){
  for(let x=-71;x<71;x++)for(let i=0;i<8;i++){
   const z=z0-half+i*half*.25,v=z+half*.25
   p.quad(ground(x,z,.157),ground(x,v,.157),ground(x+1,v,.157),ground(x+1,z,.157),0xd1d9e4,3,[x*.17,z*.17,x*.17,v*.17,(x+1)*.17,v*.17,(x+1)*.17,z*.17])
  }
 }
 for(let i=0;i<44;i++){
  const a=i*TAU/44,b=(i+1)*TAU/44
  const q=(a,r)=>ground(2.5+r*cos(a),-23+r*sin(a),.193)
  for(let j=0;j<5;j++)p.quad(q(a,j*1.57),q(b,j*1.57),q(b,(j+1)*1.57),q(a,(j+1)*1.57),0xd4d6db,3,[i/15,j/3,(i+1)/15,j/3,(i+1)/15,(j+1)/3,i/15,(j+1)/3])
  p.rod(q(a,7.1),q(b,7.1),.045,brass,8)
 }
 const pole=(-1)
 for(const zs of [[24,10,-2,-15.95],[-29,-39]]){
  let prev=null
  for(const z of zs){
   const x=z===-15.95?-7.21:z===-29?-8.93:road(z)+pole*4.55,y=height(x,z)
   p.spindle(x,y-.3,z,.115,.083,7.7,0x231c25,7,8)
   for(const h of [6.15,6.82]){
    p.box(x,y+h,z,1.61,.134,.14,ink)
    for(const dx of [-.64,0,.64])p.spindle(x+dx,y+h,z,.064,.064,.24,0x8b91a3,8,6)
   }
   const end=[x,y+7.07,z]
   if(prev)for(const [dx,dy] of [[-.64,0],[.64,0],[.64,-.67]]){
    p.arc(t=>[prev[0]*(1-t)+x*t+dx,prev[1]*(1-t)+end[1]*t+dy-(dx<0?.92:.68)*sin(t*pi),prev[2]*(1-t)+z*t],0,1,14,.0125,0x0d1728,0,3)
   }
   prev=end
  }
 }
 // A low, cast-iron garden rail to the right of the opening view.
 for(const [side,z0,z1] of [[1,-2,14],[-1,7,12],[-1,31,43],[1,37,46]]){
  const q=(a,h)=>{const x=road(a)+side*4.54;return[x,height(x,a)+h,a]}
  for(let z=z0;z<z1;z++){
   for(const y of [.22,.94])p.rod(q(z,y),q(z+1,y),.043,metal,8)
   const base=q(z,0),post=z%2===0
   p.spindle(...base,post?.079:.046,.04,post?1.1:.99,ink,8,6)
   if(post)p.ball(...q(z,1.09),.093,.1,.093,brass,8,7,4)
   for(let k=1;k<5;k++)p.rod(q(z+k*.2,.21),q(z+k*.2,.93),.017,metal)
   p.rod(q(z,.55),q(z+.5,.93),.019,brass);p.rod(q(z+.5,.93),q(z+1,.55),.019,brass)
  }
 }
 // The staircase shares tread, rise and orientation with the walkable surface field.
 p.frame(33,stair.top,-11,stair.angle)
 const {count,first,tread,width,rise}=stair
 p.box(0,-.65,first-.62,width,1.3,1.26,0xa6b4c8,2)
 for(let k=1;k<=count;k++){
  const z=first+(k-.5)*tread,y=-k*rise
  p.box(0,y-.7,z,width,1.4,tread+.013,0xa5b1c9,2,2.75)
  p.box(0,y-.021,z+tread*.47,width+.038,.049,.05,0x52637b)
  for(const s of [-1,1]){
   const x=s*(width*.5-.143),post=k%5===1
   p.box(x,y+.071,z,.28,.24,tread+.018,0x344261)
   if(k<count)p.rod([x,y+1.041,z],[x,y+1.041-rise,z+tread],.044,brass,8)
   p.spindle(x,y,z,post?.085:.028,post?.068:.028,1.05,metal,8,6)
   if(post)p.ball(x,y+1.07,z,.109,.109,.109,brass,8,9,6)
   if(post&&k%10===1){
    p.spindle(x,y+.98,z,.134,.134,.19,ink,8,8)
    p.ball(x,y+1.29,z,.133,.156,.133,0xffdf98,5,8,6)
    p.halo(x,y+1.29,z,2.8,0xffad4a,.87)
   }
  }
 }
 p.frame()
}
export function harbour(p){
 for(const side of [-1,1]){
  p.box(38.1*side,.11,-44.73,68.8,2.4,.75,0xcad1e1,2)
  p.box(38.1*side,1.36,-44.69,68.8,.16,.85,stone)
  for(let i=5;i<71;i+=3){
   const x=i*side
   p.box(x,1.84,-44.7,.33,1.05,.33,metal,8);p.box(x,2.34,-44.7,.4,.09,.4,brass,8)
   p.arc(t=>[x+t*3*side,2.16-.34*sin(pi*t),-44.7],0,1,9,.032,ink)
  }
 }
 for(let i=0;i<90;i++){
  const z=-44.35-.301*i
  p.box(0,1.089,z,7.4,.28,.296,i%3?0x5a5253:0x4f4c53,7)
 }
 for(const s of [-1,1]){
  p.box(s*3.57,.79,-57.75,.2,.62,27.4,0x3e3542,7)
  for(let i=0;i<9;i++){
   const z=-45.1-i*3.2
   p.spindle(s*3.64,-1,z,.16,.148,3.18,0x352f36,7,9)
   p.spindle(s*3.64,2.06,z,.155,.155,.109,brass,8,9)
   if(i!==8)p.arc(t=>[s*3.64,1.96-sin(t*pi)*.42,z-t*3.2],0,1,10,.031,0xb18756,7)
  }
 }
}
export function viaduct(p,x0){
 // Twelve metre brick spans. The opening is the same parabola used by collision detection.
 const half=1.51,y=TRACK_Y
 p.frame(x0,y,TRACK_Z)
 p.box(0,-5.41,0,2.04,10.82,3.02,0x9fa9bb,2)
 p.box(0,-8.82,0,2.65,1.7,3.46,0x778096,2)
 p.box(6,-.57,0,12,1.12,3.18,0x95a3be,2)
 for(let i=0;i<14;i++){
  const x=1+10*i/14,u=1+10*(i+1)/14,q=x=>-1.32-3.21*((6-x)/5)**2
  for(const s of [-half,half]){
   p.quad([x,q(x),s],[u,q(u),s],[u,-1,s],[x,-1,s],0xaeb5cb,2,[x*.25,q(x)*.25,u*.25,q(u)*.25,u*.25,-.25,x*.25,-.25])
   p.rod([x,q(x),s],[u,q(u),s],.19,0x505d78,0,5)
  }
  p.quad([x,q(x),-half],[u,q(u),-half],[u,q(u),half],[x,q(x),half],0x1e2e45)
 }
 for(const s of [-1,1]){
  p.box(6,.04,s*.85,12,.12,.143,slate())
  p.box(6,.06,s*1.54,12,.35,.26,0x6d7490)
  p.box(6,.77,s*1.55,12,.064,.05,metal)
  for(let t=0;t<6;t++)p.box(t*2,.48,s*1.55,.07,.68,.07,metal)
 }
 p.box(0,-.47,1.64,.27,.43,.11,cream,5);p.halo(0,-.47,1.81,4.25,0xff9840,.81)
 p.frame()
}
function slate(){return 0x364159}
export function train(p){
 // Leading engine points along X. Cars remain independent of the track terrain.
 p.box(-2.7,1.1,0,5.5,.57,2.11,0x151f32)
 p.rod([-4.1,1.95,0],[.06,1.95,0],.92,metal,8,14)
 p.ball(0,1.95,0,.145,.9,.9,ink,8)
 p.ball(.15,2.18,0,.18,.21,.21,cream,5);p.halo(.43,2.18,0,4.8,0xffcb66,1.1,2)
 p.spindle(-.9,2.6,0,.24,.43,1.28,ink,8)
 p.spindle(-.9,3.74,0,.47,.47,.19,brass,8)
 for(let i=0;i<3;i++)p.rod([-1.35-i,1.95,0],[-1.27-i,1.95,0],.945,brass,8,14)
 p.box(-4.69,2.47,0,1.95,2.28,2.3,0x422a2f,7);p.box(-4.69,2.76,0,1.68,.89,2.32,0xffbc57,5)
 p.box(-4.69,3.72,0,2.27,.2,2.61,metal)
 for(let i=0;i<4;i++){
  const x=-10.33-8.76*i
  p.box(x,1.98,0,8.38,2.82,2.5,0x542d30,7)
  p.box(x,3.51,0,8.56,.18,2.78,metal)
  p.box(x,3.7,0,7.81,.29,2.35,0x36405c,8)
  for(let s of [-1,1]){
   p.box(x,1.43,s*1.26,8.39,.09,.07,brass,8)
   for(let j=-3;j<4;j++){
    p.box(x+j*1.13,2.36,s*1.27,.86,1.19,.065,j%3?0xffc75d:0xe49e46,6)
    p.box(x+j*1.13,2.59,s*1.32,.91,.072,.05,ink)
    if(j%2===0)p.halo(x+j*1.13,2.37,s*1.48,3.82,0xffac43,.41)
   }
  }
 }
 for(let i=0;i<5;i++){
  for(let j=0;j<4;j++){
   const x=i===0?-1-j*1.24:-10.33-8.76*(i-1)+(j<2?-3.08:1.95)+(j%2)*1.08
   p.rod([x,.62,-1.16],[x,.62,1.16],.53,0x0e1726,8,9)
   p.box(x,.63,0,.34,.34,2.35,0x937557)
  }
 }
}
export function zeppelin(p){
 // Blimp along local Z, suspended passenger cabin, four fins and fine longitudinal ribs.
 const r=t=>3.07*Math.sqrt(Math.max(0,1-t*t))*(1-.116*t)
 const n=20,sections=20
 for(let j=0;j<n;j++){
  const a=j*TAU/n,b=(j+1)*TAU/n
  const pt=(t,v,offset=0)=>[(r(t)+offset)*Math.cos(v),(r(t)+offset)*Math.sin(v),10*t]
  for(let i=0;i<sections;i++){
   const t=Math.sin(-pi*.5+i*pi/sections),u=Math.sin(-pi*.5+(i+1)*pi/sections)
   const paint=j%10===9||j%10===0?0x294563:(j%2?0xc39762:0xd1a568)
   p.quad(pt(t,a),pt(t,b),pt(u,b),pt(u,a),paint,8)
   if(j%2===0)p.rod(pt(t,a,.025),pt(u,a,.025),.034,0x775637,8,4)
  }
 }
 for(let i=0;i<4;i++){
  const a=i*pi*.5
  const tip=(w,z)=>[cos(a)*w,sin(a)*w,z]
  p.quad(tip(0,-5.8),tip(4,-8.35),tip(4,-10.1),tip(0,-9.6),i<2?0x8d523f:metal,8)
  p.rod(tip(4,-8.35),tip(4,-10.1),.07,brass)
 }
 for(const z of [-8,-5.4,0,5.4,8.6])p.arc(a=>[(r(z/10)+.035)*cos(a),(r(z/10)+.035)*sin(a),z],0,TAU,32,.047,0x654a37)
 p.box(0,-3.86,0,1.67,1.14,6.81,0x543d30,7)
 p.box(0,-4.5,0,1.32,.31,5.8,0x322638,8)
 p.box(0,-3.27,0,1.97,.17,7.13,metal)
 for(const s of [-1,1]){
  for(const z of [-4,0,4])p.rod([s*2.45,-1.1,z*1.43],[s*.78,-4,z*.75],.029,ink)
  for(let j=-2;j<3;j++)p.box(s*.84,-3.8,j*1.21,.084,.64,.84,0xffcd62,5)
  p.halo(s*.96,-3.84,0,7.05,0xffbb4c,.51)
 }
 p.ball(0,0,10,.3,.31,.42,brass,8)
 p.halo(0,0,10.3,2.87,0xffbf70,.82,2)
}
function soil(p,i,j,beach){
 // Adjacent chunks sample the same global lattice, including both end points.
 const x0=i*CELL-24,z0=j*CELL-24
 const n=(Math.abs(i)<=1&&Math.abs(j)<=1)?48:24,inc=CELL/n
 let prev
 for(let a=0;a<=n;a++){
  const z=z0+a*inc,row=[]
  for(let b=0;b<=n;b++){
   const x=x0+b*inc
   let y=height(x,z)
   if(n===48){
    if(Math.abs(x)===72&&a%2)y=(height(x,z-1)+height(x,z+1))*.5
    if(Math.abs(z)===72&&b%2)y=(height(x-1,z)+height(x+1,z))*.5
   }
   row.push([x,y,z])
   if(!a||!b)continue
   const A=prev[b-1],B=prev[b],C=row[b],D=row[b-1]
   beach.add(p,A,B,C,D)
   if(A[1]<-.3&&B[1]<-.3&&C[1]<-.3&&D[1]<-.3)continue
   const lum=.89+.085*cos(z*.27+x*.23)+.048*sin(z*.93-x*.32)
   // Cell-local UV offsets are phase locked for all neighbouring routes.
   const U=(x-x0)*.125,V=(z-z0)*.125,v=inc*.125
   p.quad(A,B,C,D,[lum,lum,lum+.055],1,[U-v,V-v,U,V-v,U,V,U-v,V])
  }
  prev=row
 }
}
function meadow(p,i,j,detail){
 const r=rng(i,j,337),count=detail?275:72
 for(let t=0;t<count;t++){
  const x=i*CELL+(r()-.5)*48,z=j*CELL+(r()-.5)*48
  const y=height(x,z)
  if(y<.37||Math.abs(x)<73&&Math.abs(z)<76&&street(x,z)<1.72)continue
  const h=.09+r()**2*.41
  const col=r()<.45?0x235167:0x345b79
  p.tri([x-.082,y-.038,z],[x+.09,y-.038,z],[x+.13,y+h,z-.1],col)
  p.tri([x,y-.027,z-.103],[x,y-.02,z+.12],[x-.14,y+h*.75,z+.13],0x2b445d)
  if(t%5===0){
   const s=.018+r()*.06
   p.tri([x+.13-s,y+h,z-.1],[x+.13+s,y+h,z-.11],[x+.13,y+h+s*1.7,z-.1],t%2?0xffdb88:0x9aabdc,18)
   if(detail&&t%15===0)p.halo(x+.13,y+h,z-.1,.67,0xffbf59,.52)
  }
 }
}
export class City{
 constructor(scene,paints,land,far){
  this.scene=scene;this.paints=paints;this.land=land;this.far=far
  this.horizon=new Horizon(scene,paints);this.instrument=new Armillary(scene,paints)
  this.skiffs=new Set();this.chunks=new Map();this.fixedLights=[];this.near=[];this.pending=[]
  const p=new Pen()
  roadwork(p);harbour(p)
  this.static=p.finish(paints);scene.add(this.static)
  // Interleaved city blocks are culled individually rather than drawing the whole port.
  const sections=new Map()
  for(const o of land.core){
   if(o.type==='boat'){this.boat(o,scene);continue}
   const key=Math.floor(o.x/24)+':'+Math.floor(o.z/24)
   if(!sections.has(key))sections.set(key,new Pen())
   addFeature(sections.get(key),o,Math.abs(o.x)<38&&o.z<45)
   const light=lightFor(o);if(light)this.fixedLights.push(light)
  }
  for(const pen of sections.values())scene.add(pen.finish(paints))
  this.train=new Pen();train(this.train);this.train=this.train.finish(paints);scene.add(this.train)
  const ship=new Pen();zeppelin(ship);this.ship=ship.finish(paints);scene.add(this.ship)
  this.nextLoc='';this.updateCells(0,12,true)
 }
 boat(o,group){
  const p=new Pen()
  addFeature(p,{...o,x:0,y:0,z:0,a:0})
  const obj=p.finish(this.paints);group.add(obj)
  const skiff={o,obj};this.skiffs.add(skiff)
  obj.position.set(o.x,o.y,o.z)
  return skiff
 }
 create(i,j){
  const p=new Pen(),items=this.land.objects(i,j),lights=[]
  const beach=new Shallows(i,j),boats=[],layers=[]
  // One index buffer, three contiguous ranges: distant silhouettes / common
  // terrain and infrastructure / nearby details. A range change costs no upload.
  p.silhouette=true
  for(const o of items){
   if(o.type==='boat'){boats.push(o);continue}
   if(o.type==='meridian')continue
   layers.push(o);addFeature(p,o)
   const l=lightFor(o);if(l)lights.push(l)
  }
  const nearbyStart=p.index.length
  p.silhouette=false
  soil(p,i,j,beach)
  for(const o of items)if(o.type==='meridian')addFeature(p,o)
  if(cellOf(TRACK_Z)===j)for(let k=0;k<4;k++)viaduct(p,i*CELL-24+k*12)
  const distantCount=p.index.length
  for(const item of layers)addFeature(p,item)
  meadow(p,i,j,Math.abs(i)<2&&Math.abs(j)<2)
  const obj=p.finish(this.paints)
  const geom=obj.children.find(node=>node.isMesh)?.geometry
  beach.finish(obj,this.paints.foam)
  const skiffs=boats.map(o=>this.boat(o,obj))
  this.scene.add(obj);this.chunks.set(i+':'+j,{i,j,obj,lights,skiffs,geom,nearbyStart,distantCount,detail:null})
 }
 updateCells(x,z,init=false){
  const cx=cellOf(x),cz=cellOf(z),key=cx+':'+cz
  if(key!==this.nextLoc){
   this.nextLoc=key;this.land.trim(x,z)
   const rr=Math.ceil(this.far/CELL)+1
   for(const [k,c] of this.chunks)if(Math.hypot(c.i-cx,c.j-cz)>rr+1.36){for(const boat of c.skiffs)this.skiffs.delete(boat);release(c.obj);this.chunks.delete(k)}
   const queue=[]
   for(let i=cx-rr;i<=cx+rr;i++)for(let j=cz-rr;j<=cz+rr;j++){
    const r=Math.hypot(i-cx,j-cz)
    if(r>(this.far+74)/CELL||this.chunks.has(i+':'+j))continue
    queue.push([i,j,r])
   }
   this.pending=queue.sort((a,b)=>a[2]-b[2])
  }
  const start=performance.now()
  while(this.pending.length){
   const [i,j,d]=this.pending[0]
   if(d>(init?3.6:1.9)&&performance.now()-start>(init?54:3.2))break
   this.pending.shift();this.create(i,j)
  }
 }
 update(night,u){
  const {x,y,z}=night.eye.pos
  this.updateCells(x,z)
  for(const {obj,o} of this.skiffs){
   obj.visible=(x-o.x)**2+(z-o.z)**2<this.far**2
   if(!obj.visible)continue
   const {heave,yaw,roll,pitch}=sway(night,o)
   obj.position.y=heave;obj.rotation.set(pitch,yaw,roll,'YXZ')
  }
  const detailDist=this.far*.59+night.eye.zoom*38
  for(const c of this.chunks.values()){
   const dist2=(x-c.i*CELL)**2+(z-c.j*CELL)**2
   c.obj.visible=dist2<(this.far+37)**2
   if(!c.obj.visible||!c.geom)continue
   const detail=dist2<(detailDist+(c.detail?12:0))**2
   if(detail!==c.detail){
    c.detail=detail
    c.geom.setDrawRange(detail?c.nearbyStart:0,detail?c.geom.index.count-c.nearbyStart:c.distantCount)
   }
  }
  this.instrument.update(night);this.horizon.update(x,y,z)
  this.train.position.set(night.trainX,TRACK_Y,TRACK_Z)
  const air=night.get('airship');this.ship.position.copy(air.pos);this.ship.rotation.y=air.angle;this.ship.rotation.z=.037*sin(night.clock*.28)
  const lights=this.near;lights.length=0
  const consider=l=>{
   const d=(x-l[0])**2+(y-l[1])**2+(z-l[2])**2
   if(d<42**2){l.d=d;lights.push(l)}
  }
  this.fixedLights.forEach(consider)
  for(const c of this.chunks.values())if(Math.abs(c.i*48-x)<70&&Math.abs(c.j*48-z)<70)c.lights.forEach(consider)
  lights.sort((a,b)=>a.d-b.d)
  for(let i=0;i<8;i++){
   const v=u.uLamps.value[i],l=lights[i]
   if(l)v.set(l[0],l[1],l[2],l[3]*(1-smooth(30,42,Math.sqrt(l.d))))
   else v.set(0,0,0,0)
  }
 }
}
