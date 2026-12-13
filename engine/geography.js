// Metres. +Y is up. North (the port) is -Z. All meshes and navigation sample this field.
export const CELL=48, EYE=1.63, SEA=0, TRACK_Z=-103, TRACK_Y=9.4
export const TAU=Math.PI*2
export const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
export const mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function seed(x,z,k=0){
 let n=Math.imul(x,1597334677)^Math.imul(z,3812015801)^Math.imul(k,2798796415)
 n=Math.imul(n^(n>>>16),2246822507);n=Math.imul(n^(n>>>13),3266489909)
 return (n^(n>>>16))>>>0
}
export function rng(x,z,k=1923){
 let n=seed(x,z,k)
 return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
const hash=(x,z)=>seed(x,z,68)/4294967295
function noise(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j)
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
export function road(z){
 const d=12-z
 return (-2.72*Math.sin(d*.109)*smooth(0,12,d)+.6*Math.sin(d*.052))*smooth(-45,-31,z)+smooth(18,71,z)*9*Math.sin((z-18)*.078)
}
export function street(x,z){
 const dx=x-road(z)
 return Math.min(Math.abs(dx)-2.8,Math.abs(z+39.5)-2.9,Math.abs(z+21)-2.1,Math.hypot(dx,z+23)-6.8)
}
function oldPort(x,z){
 // Deliberately flatten the quay and the band around the cross streets.
 const a=Math.abs(x), hill=(a-6)*.072, cross=Math.min(Math.abs(z+21),Math.abs(z+39.5))
 const base=1.2+8.2*smooth(-43,33,z)
 const raised=smooth(5,31,a)*smooth(-39,-12,z)*(.65+Math.sin(z*.074+x*.034)*1.34+1.1*Math.sin(hill)+1.7*smooth(-31,17,z))
 const garden=5.7*(1-smooth(6,26,Math.hypot(x-34,z+12)))
 const west=3.8*(1-smooth(5,27,Math.hypot(x+43,z-1)))
 const slope=.7*Math.sin(x*.19+z*.13)*Math.cos(z*.11)*smooth(10,48,a)
 const cliff=smooth(45,73,a)*smooth(-75,-18,z)*6.1
 return mix(-3,base+(raised+garden+west+slope+cliff)*smooth(-44,-37,z),smooth(-50,-45,z))
}
function hinterland(x,z){
 const broad=noise(x*.0052,z*.0052)
 const rough=noise(x*.018,z*.018)
 const outcrop=noise(x*.041,z*.041)
 let height=-11+30*broad+10*(rough-.48)+3.6*(outcrop-.5)
 height+=Math.pow(Math.max(0,broad-.4),1.5)*43
 // A long tidal channel across which the old railway continues both ways.
 if(Math.abs(z-TRACK_Z)<48)height=mix(-4,height,smooth(7,43,Math.abs(z-TRACK_Z)))
 return height
}
// The north-east channel is cut into the same height field as the unbounded coast.
// Small shoals around the armillary are visible from below the railway and from the air.
export const ORRERY={x:123,z:-256,y:21.2}
const keys=[[123,-256,21,10.1],[177,-234,17,10.4],[99,-215,11,8.4],[93,-291,23,14],[194,-291,33,17.3],[150,-327,18,9.7],[133,-174,28,11.2],[62,-247,12,8.8],[85,-248,9,8.2],[210,-219,12,9.1],[144,-287,8,7.2],[165,-203,8,7.25]]
function archipelago(x,z,h){
 const oval=Math.hypot((x-137)/138,(z+242)/115)
 if(oval>=1)return h
 let floor=-5.1
 const bend=(noise(.066*x,.071*z)-.5)*.48+(noise(.197*x,.16*z)-.5)*.18
 const drift=(noise(.079*z,.112*x)-.5)*.55
 for(const [u,v,r,k] of keys){
  const dx=(x-u)/r,dz=(z-v)/r
  const edge=smooth(.064,.51,dx*dx+dz*dz)
  const d=(dx+edge*(bend+dz*.163))**2+(dz*1.095+drift*edge)**2
  if(d<1.2)floor=Math.max(floor,-5.1+k*(1-smooth(.04,1.2,d)))
 }
 const tide=(noise(x*.109,z*.109)-.5)*1.5+(noise(x*.036+8.1,z*.064)-.5)*2.2
 return mix(floor+tide,h,smooth(.72,1,oval))
}
export function height(x,z){
 const r=Math.max(Math.abs(x),Math.abs(z))
 if(r<=73)return oldPort(x,z)
 const h=archipelago(x,z,hinterland(x,z))
 if(r>=153)return h
 const inner=oldPort(x,z)
 return mix(inner,h,smooth(73,153,r))
}
export function cellOf(n){return Math.floor((n+CELL*.5)/CELL)}
export const stair={angle:-11*Math.PI/16,rise:.207,tread:.313,width:4.68,first:5.9,count:34}
stair.top=height(33,-11)+.72
export function stairAt(x,z){
 const dx=x-33,dz=z+11,si=Math.sin(stair.angle),co=Math.cos(stair.angle)
 const t=dx*co-dz*si,radial=dx*si+dz*co
 if(Math.abs(t)>stair.width*.5||radial<4.56||radial>stair.first+stair.tread*stair.count)return -Infinity
 return stair.top-stair.rise*clamp(Math.ceil((radial-stair.first)/stair.tread),0,stair.count)
}
export function surface(x,z){
 const ground=height(x,z)
 if(x>16&&x<34&&z>-25&&z<-10)return Math.max(ground,stairAt(x,z))
 if(Math.abs(x)<3.7&&z<-44.5&&z>=-71.5)return 1.23
 if(Math.abs(x-25)<4.6&&Math.abs(z+81)<4.6)return 1.1
 return Math.max(ground,SEA+.07)
}
export const isWater=(x,z)=>surface(x,z)<.15
export const districts=[
 {id:'slope',name:'灯坂',en:'Lamplight Hill',x:0,z:12,yaw:-.059,pitch:.085},
 {id:'square',name:'钟楼街',en:'The Clock Arcade',x:.25,z:-12.7,yaw:-.51,pitch:.307},
 {id:'quay',name:'星港码头',en:'Star Wharf',x:.5,z:-49,yaw:.12,pitch:.12},
 {id:'meridian',name:'子午线天文台',en:'The Meridian',x:24.9,z:-33.46,yaw:2.835,pitch:.169,alt:10.8},
 {id:'rail',name:'银河铁桥',en:'The Night Viaduct',x:-16,z:-77,yaw:-.20,pitch:.08,alt:7},
 {id:'outer',name:'远岸群岛',en:'Outer Islands',x:137,z:-188,yaw:-.041,pitch:.092,alt:15.1}
]
export function districtAt(x,z){
 if(Math.abs(z-TRACK_Z)<32&&Math.abs(x)<225)return districts[4]
 if(Math.abs(x)>78||z>74||z<-120)return districts[5]
 if(x>18&&z>-34&&z<14)return districts[3]
 if(z<-34)return districts[2]
 return z<-11?districts[1]:districts[0]
}
export const stores=['stationer','stone','cafe','machiya']
// All hand-placed and emergent items use the same representation. Rotations are in radians,
// local fronts at +Z. Buildings stay upright on stone plinths over the terrain.
function feature(type,x,z,options={}){return {type,x,z,y:surface(x,z),a:0,...options}}
export function town(){
 const out=[],pi=Math.PI,half=pi*.5
 const add=(...args)=>out.push(feature(...args))
 const house=(x,z,w,d,h,a,style,roof=0)=>add('house',x,z,{w,d,h,a,style,roof})
 // Asymmetric opening sight line down the curved stone avenue.
 house(-8.55,4.5,7.3,6.2,6.5,half+.032,0,1)
 house(-10.5,-4.4,7.8,6.1,5.65,half+.11,3,2)
 house(-10.15,-12.1,6.7,6.9,6.4,half-.075,1,0)
 house(9.75,16.5,8.4,6.4,5.7,-half,3,2)
 house(10.6,-5.8,8.4,6.5,5.5,-half-.09,2,1)
 house(8.45,-14.25,6.9,5.4,5.15,-half,3,0)
 house(-9.2,14.02,8.35,7,5.3,half,2,2)
 house(-6.74,24,7.8,5.4,5.92,half,1)
 house(8.6,26,7,6.2,5.7,-half,0,1)
 house(-12,34,7.3,6.4,6.15,half,3,2)
 house(13.8,34.3,6.5,6.5,6.9,-half,1)
 house(18.4,44,8.2,7.1,5.8,-half-.3,2,0)
 house(-7.7,45,7.2,6.8,6.3,half+.25,0,1)
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=side*(13.6+j*9.4)
   house(x,-30.9,7.8,7.55,4.7+(j%2)*1.34,0,(j+(side>0?1:0))%4,j%3)
  }
 }
 house(-23.9,-13.6,7.3,6.6,6.2,pi,2,1)
 house(-32.4,-12.8,7.6,6.3,5.3,pi,0,2)
 house(-23.8,6,6.57,5.5,5.1,.2,1)
 house(20.7,9.9,7,7,5.42,-1.4,3,1)
 house(30.4,14,8.4,6.4,4.65,.36,1,2)
 add('clock',-5.92,-26.95,{w:4.25,d:4.25,h:15.2})
 add('dome',33,-11,{w:11,d:11,h:13})
 add('lighthouse',25,-81,{w:5,d:5,h:14.5,y:1.1})
 add('scope',28.84,-17.68,{w:1.7,d:1.7,h:2.65,a:.4})
 add('fountain',5.7,-25.45,{w:3,d:3,h:2.2})
 const lamps=[[1,7.9],[-1,1.9],[1,-6.8],[-1,-12.8],[1,-17.3],[-1,-26],[1,-32],[-1,-36.2],[1,20.1],[-1,30],[1,38],[-1,46],[1,57],[-1,65]]
 for(const [side,z] of lamps)add('lamp',road(z)+side*(z===-26?5:3.49),z,{a:side>0?-half:half,side,h:z===7.9?3.92:3.36})
 for(let x=-67;x<=67;x+=12){
  add('lamp',x,-43.6,{a:0,h:3.08})
  if(Math.abs(x)>13&&Math.abs(x-29)>8)add('lamp',x,-17.86,{a:pi,h:3.3})
 }
 for(const [x,z] of [[22.35,-14.3],[28,-21],[38.2,-17.25],[-13,-23.8],[.5,-28.7],[-3.3,-46.3],[3.3,-53.8],[-3.3,-61.3],[3.3,-69.8]])add('lamp',x,z,{h:z<-45?2.9:3.4,a:x>0?-half:half})
 for(const [x,z,h,k] of [[6.3,5.86,9.7,1],[9.3,3.2,7.7,2],[14,0,8.6,0],[4.5,12.4,8,0],[-5.9,10.5,11.5,0],[-6.15,9.6,7.35,0],[-6.7,-.32,7,0],[3,-10.7,6,0],[-4.5,-16.85,6.5,1],[-12.5,-25.5,6.92,2],[16.4,-24.1,8.4,0],[24.8,-9.4,8.12,0],[38.31,-21.8,8.3,1],[-4,-31.3,8.2,0],[6.7,-33.2,6.5,1],[11.5,-37,6,0],[-3.38,18,6,1],[5.7,22.7,8,0],[-5.1,27.2,6.3,2],[6.7,35.6,7,1],[14.2,6.24,9,2]])add('tree',x,z,{h,k})
 for(const [x,z,a] of [[4.27,2.2,-half],[2.95,-1.5,-half],[10.5,-23.9,0],[-.9,-24,0],[-9,-42.8,0],[16,-43,0],[19.7,-14.8,.2]])add('bench',x,z,{a,w:2.3,d:.61,h:1.04})
 for(const [x,z] of [[-9,-58],[11,-67],[-27,-71],[36,-56],[-41,-90],[-2,-90],[54,-88],[-19,-124]])add('boat',x,z,{a:x*.42,y:.08,size:1+Math.abs(x%4)*.12})
 // Gradual change from town to wilder gardens.
 const rand=rng(1,5)
 for(let i=0;i<180;i++){
  const x=(rand()-.5)*142,z=rand()*106-36
  if(Math.abs(x)<(z<30?14:19)||Math.abs(z+21)<4.1||Math.abs(z+39)<5)continue
  const build=rand()<.28,pad=build?6.1:1.36
  if(out.some(o=>Math.abs(o.x-x)<(o.w||1)*.5+pad&&Math.abs(o.z-z)<(o.d||1)*.5+pad))continue
  if(build)house(x,z,5.6+rand()*2,5.7+rand(),4+rand()*2.1,(Math.floor(rand()*4)*half)+rand()*.23,Math.floor(rand()*4),i%3)
  else add('tree',x,z,{h:4+rand()*7,k:Math.floor(rand()*3)})
 }
 return out
}
const outerDetails=[
 feature('house',178,-235,{w:5.7,d:5.1,h:4.65,a:-.86,roof:1,style:1}),
 feature('lamp',174.9,-231.6,{a:-.55,h:3.25}),
 feature('tree',181.7,-239,{h:10.2,k:0}),feature('tree',183.2,-237.1,{h:8.1,k:0}),
 feature('tree',179.1,-241.7,{h:7.8,k:1}),feature('boat',162,-221,{a:-.83,size:1.12,y:.07}),
 feature('tree',116,-251,{h:6.23,k:0}),feature('tree',115,-254,{h:4.37,k:1}),
 feature('tree',116,-258,{h:4.9,k:0}),feature('tree',129,-262,{h:7.25,k:0}),
 feature('tree',130,-261,{h:5.1,k:1}),feature('tree',132,-260,{h:6.1,k:0}),
 feature('tree',100,-217,{h:5,k:1}),feature('tree',98,-218,{h:6.2,k:0}),
 feature('tree',99,-215,{h:9.6,k:0}),feature('tree',97,-216,{h:7.2,k:0}),
 feature('tree',93,-292,{h:8.9,k:2}),feature('lamp',97,-288,{a:1,h:4}),
 feature('boat',114,-235,{a:.51,size:.82,y:.07}),
 feature('meridian',ORRERY.x,ORRERY.z,{w:9.4,d:9.4,h:5.3}),
 ...Array.from({length:6},(_,i)=>{
  const a=i*TAU/6
  return feature('lamp',ORRERY.x+Math.sin(a)*7,ORRERY.z+Math.cos(a)*7,{a,h:3.55})
 })
]
export function cellFeatures(i,j){
 const items=[],r=rng(i,j),cx=CELL*i,cz=CELL*j
 for(const o of outerDetails)if(cellOf(o.x)===i&&cellOf(o.z)===j)items.push(o)
 // Adjacent cells own disjoint building footprints. Plants are reproducible across revisits.
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const x=cx+a*14+(r()-.5)*4,z=cz+b*14+(r()-.5)*4
  if(Math.abs(x)<78&&z>-135&&z<77||Math.abs(z-TRACK_Z)<12)continue
  const y=height(x,z)
  if(Math.abs(x-140)<64&&Math.abs(z+250)<68&&outerDetails.some(o=>Math.hypot(o.x-x,o.z-z)<(o.type==='meridian'?24:12)))continue
  if(y<.7){
    if(y<-.9&&r()<.115)items.push(feature('boat',x,z,{a:r()*TAU,size:.83+r()*.8}))
    continue
  }
  const slope=Math.abs(height(x-3,z)-height(x+3,z))+Math.abs(height(x,z-3)-height(x,z+3))
  if(slope<3.65&&r()<.2+.13*Math.cos(x*.015+z*.023)){
   const a=Math.round(r()*4)*Math.PI*.5,style=Math.floor(r()*4)
   items.push(feature('house',x,z,{w:5.2+r()*3,d:5+r(),h:4.1+r()*2.1,a,style,roof:Math.floor(r()*3)}))
   if(r()>.56)items.push(feature('lamp',x+Math.sin(a)*5,z+Math.cos(a)*5,{a,h:3}))
  } else {
   const k=Math.floor(r()*3)
   for(let t=0,n=1+Math.floor(r()*4);t<n;t++){
    const u=x+(r()-.5)*11,v=z+(r()-.5)*11
    if(height(u,v)>.31)items.push(feature('tree',u,v,{h:4+r()*7,k:r()>.75?(k+1)%3:k}))
   }
  }
 }
 return items
}
export class Landscape {
 constructor(){
  this.core=town();this.cache=new Map()
  this.obstacles=this.core.filter(o=>o.w||o.type==='tree'||o.type==='lamp')
 }
 objects(i,j){
  const k=i+','+j
  if(!this.cache.has(k))this.cache.set(k,cellFeatures(i,j))
  return this.cache.get(k)
 }
 trim(x,z){
  const i=cellOf(x),j=cellOf(z)
  for(const k of this.cache.keys()){
   const [a,b]=k.split(',').map(Number)
   if(Math.abs(a-i)>8||Math.abs(b-j)>8)this.cache.delete(k)
  }
 }
 blocked(x,z,eye,r=.29){
  const hit=o=>{
   if(!o.w&&o.type!=='tree'&&o.type!=='lamp')return false
   if(eye>o.y+(o.h||0)+(o.type==='house'?2.25:0)+.33)return false
   const dx=x-o.x,dz=z-o.z
   if(Math.abs(dx)>8||Math.abs(dz)>8)return false
   if(o.type==='lamp'||o.type==='tree'||o.type==='meridian'||o.type==='dome'||o.type==='lighthouse'||o.type==='fountain')return dx*dx+dz*dz<Math.pow((o.w?o.w*.5:o.type==='tree'?.22:.13)+r,2)
   const s=Math.sin(o.a),c=Math.cos(o.a)
   return Math.abs(dx*c-dz*s)<o.w*.5+r&&Math.abs(dx*s+dz*c)<o.d*.5+r
  }
  if(Math.abs(x)<85&&z>-93&&z<84&&this.obstacles.some(hit))return true
  const a=cellOf(x),b=cellOf(z)
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
    if(Math.abs(i*CELL-x)<32&&Math.abs(j*CELL-z)<32&&this.objects(i,j).some(hit))return true
  }
  if(Math.abs(z-TRACK_Z)<1.55+r&&eye<TRACK_Y+1.12){
   const t=Math.abs(x-Math.round(x/12)*12)
   if(t<1+r||eye>TRACK_Y-1.35-Math.pow((6-t)/5,2)*3.2)return true
  }
  return false
 }
}
