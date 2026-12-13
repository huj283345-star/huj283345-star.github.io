import * as T from '../vendor/three.js'
import {release} from './paint.js'
import {height,clamp} from './geography.js'

// A second, low-frequency sampling of the same field stays underneath the nearby streets.
// Chunks meet at the same global coordinates. Streaming the far coast never moves the sky.
const SPAN=192,STEPS=24,STRIDE=STEPS+1
const grid=[]
for(let z=0;z<STEPS;z++)for(let x=0;x<STEPS;x++){
 const a=x+z*STRIDE
 grid.push(a,a+1,a+STRIDE+1,a,a+STRIDE+1,a+STRIDE)
}
function coast(i,j,paints){
 const pos=[],tone=[],uv=[]
 let above=false
 for(let y=0;y<STRIDE;y++)for(let b=0;b<STRIDE;b++){
  const x=i*SPAN-SPAN*.5+b*SPAN/STEPS,z=j*SPAN-SPAN*.5+y*SPAN/STEPS
  const h=height(x,z)
  if(h>0)above=true
  pos.push(x,h-.54,z)
  const l=.83+.21*clamp(h/12)+.06*Math.sin(z*.128+x*.293)
  tone.push(l,l,l+.055,20)
  uv.push(x*.125,z*.125)
 }
 if(!above)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('plate',new T.Float32BufferAttribute(tone,4))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(grid)
 g.computeBoundingSphere()
 const obj=new T.Mesh(g,paints.surface)
 obj.renderOrder=1;obj.matrixAutoUpdate=false;obj.updateMatrix()
 return obj
}
export class Horizon{
 constructor(scene,paints){
  this.scene=scene;this.paints=paints;this.cache=new Map()
  this.where=null;this.queue=[]
 }
 update(x,y,z){
  const cx=Math.round(x/SPAN),cz=Math.round(z/SPAN),key=cx+':'+cz
  if(this.where!==key){
   this.where=key
   for(const [k,m] of this.cache){
    if(Math.hypot(m.i-cx,m.j-cz)>5.4){
     if(m.obj)release(m.obj)
     this.cache.delete(k)
    }
   }
   const next=[]
   for(let i=cx-4;i<=cx+4;i++)for(let j=cz-4;j<=cz+4;j++){
    const k=i+':'+j
    const d=Math.hypot(i-cx,j-cz)
    if(this.cache.has(k)||d>4.7)continue
    next.push({k,i,j,d})
   }
   this.queue=next.sort((a,b)=>a.d-b.d)
  }
  const tick=performance.now()
  while(this.queue.length){
   const m=this.queue.shift(),obj=coast(m.i,m.j,this.paints)
   if(obj)this.scene.add(obj)
   m.obj=obj;this.cache.set(m.k,m)
   if(m.d>1.42&&performance.now()-tick>1.4)break
  }
  const radius=y>22?835:y>9?705:525
  for(const m of this.cache.values())if(m.obj)m.obj.visible=Math.abs(x-m.i*SPAN)<radius&&Math.abs(z-m.j*SPAN)<radius
 }
}
