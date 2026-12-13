import {Moonlight} from './moonlight.js'
import {fovFor,Sampling} from './runtime.js'
import * as T from '../vendor/three.js'
import {createPaints} from './paint.js'
import {Sky} from './sky.js'
import {Visitors} from './visitors.js'
import {foamMaterial} from './tide.js'
import {City} from './city.js'
import {TAU} from './geography.js'

const uniform=value=>({value})
async function texture(name){
 const image=new Image()
 image.src=new URL('../art/'+name+'.webp',import.meta.url).href
 await image.decode()
 const t=new T.Texture(image);t.needsUpdate=true;t.colorSpace=T.NoColorSpace
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 if(name==='materials'||name==='facade')t.anisotropy=4
 return t
}
function clockFace(){
 const plate=document.createElement('canvas');plate.width=plate.height=512
 const ctx=plate.getContext('2d');ctx.translate(256,256)
 const g=ctx.createRadialGradient(0,0,10,0,0,247);g.addColorStop(0,'#fff4b4');g.addColorStop(1,'#dca358')
 ctx.fillStyle=g;ctx.strokeStyle='#302133';ctx.lineWidth=10
 ctx.beginPath();ctx.arc(0,0,246,0,TAU);ctx.fill();ctx.stroke()
 for(let i=0;i<60;i++){
  ctx.fillStyle='#342938'
  ctx.fillRect(-2,-231,4,i%5?8:19)
  ctx.rotate(TAU/60)
 }
 ctx.font='42px Georgia';ctx.textBaseline='middle';ctx.textAlign='center'
 const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 for(let i=0;i<12;i++){ctx.fillText(hours[i],Math.sin(i*TAU/12)*174,-Math.cos(i*TAU/12)*174)}
 for(const r of [142,204,236]){
  ctx.beginPath();ctx.lineWidth=r===204?2.8:1.5;ctx.arc(0,0,r,0,TAU);ctx.stroke()
 }
 ctx.font="18px Georgia";ctx.fillText("T A R U H O",0,86)
 ctx.font="13px Georgia";ctx.fillText("MCMXXIII",0,110)
 ctx.beginPath();ctx.arc(0,0,15,0,TAU);ctx.fill()
 return new T.CanvasTexture(plate)
}
export class Renderer{
 constructor(canvas,night){
  this.canvas=canvas;this.night=night;this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(64,1,.045,900)
  this.mobile=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4
  this.gl=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',stencil:false})
  this.gl.outputColorSpace=T.SRGBColorSpace;this.gl.setClearColor(0x0c1f38)
  this.fail=null
  this.gl.debug.onShaderError=(gl,p,vs,fs)=>{this.fail=new Error([gl.getProgramInfoLog(p),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '));console.error(this.fail)}
  this.range=this.mobile?170:223
  this.sampling=new Sampling()
  this.uniforms={
   uTime:uniform(0),uBlue:uniform(0),uSlow:uniform(0),uFar:uniform(this.range),uReach:uniform(0),uPixels:uniform(850),
   uHaze:uniform(new T.Vector3()),uStar:uniform(new T.Vector3()),uComet:uniform(new T.Vector3()),
   uStarPower:uniform(1),uCometPower:uniform(1),uTrain:uniform(0),
   uLamps:uniform(Array.from({length:8},()=>new T.Vector4())),
   uMoonDir:uniform(new T.Vector3()),uRingDir:uniform(new T.Vector3()),uMoonSize:uniform(.13),uRingSize:uniform(.04),
   uOpen:uniform(0),uTilt:uniform(.41),uBelt:uniform(2.22),uRingPhase:uniform(0),uWave:uniform(0),
   uGust:uniform(.6),uEcho:uniform(-1),uSignal:uniform(0),uLampDir:uniform(new T.Vector2()),
   uClock:uniform(clockFace())
  }
 }
 async load(){
  const names={uSky:'nocturne',uFace:'moon',uAwake:'awake',uFabric:'materials',uHouses:'facade',uTreeA:'cypress',uTreeB:'pine',uTreeC:'oak'}
  await Promise.all(Object.entries(names).map(async([key,val])=>{this.uniforms[key]=uniform(await texture(val))}))
  this.light=new Moonlight(this.uniforms,this.mobile)
  const p=createPaints(this.uniforms);p.foam=foamMaterial(this.uniforms)
  this.sky=new Sky(this.scene,this.uniforms)
  this.visitors=new Visitors(this.scene,this.uniforms,p)
  this.city=new City(this.scene,p,this.night.land,this.range)
  this.resize();this.draw()
  if(this.fail)throw this.fail
 }
 resize(){
  const w=this.width=this.canvas.clientWidth||innerWidth,h=this.height=this.canvas.clientHeight||innerHeight
  this.night.eye.aspect=this.camera.aspect=w/h
  const cap=Math.sqrt((this.mobile?1150000:2750000)/(w*h))
  this.topDpr=Math.min(devicePixelRatio||1,this.mobile?1.6:1.7,cap)
  const dpr=this.sampling.ratio*this.topDpr
  this.gl.setSize(Math.max(1,Math.floor(w*dpr)),Math.max(1,Math.floor(h*dpr)),false)
  this.uniforms.uPixels.value=this.canvas.height
  this.camera.updateProjectionMatrix()
 }
 adapt(dt){if(this.sampling.add(dt))this.resize()}
 draw(){
  const eye=this.night.eye,cam=this.camera,n=this.night,u=this.uniforms
  cam.position.copy(eye.pos);cam.rotation.set(eye.pitch,-eye.yaw,0,'YXZ')
  cam.fov=fovFor(cam.aspect,eye.zoom);cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  u.uTime.value=n.clock;u.uBlue.value=n.get('moon').energy;u.uSlow.value=n.slow;u.uTrain.value=n.trainX
  const port=n.harbour
  u.uLampDir.value.set(Math.sin(port.rotation),Math.cos(port.rotation))
  u.uGust.value=port.gust;u.uEcho.value=port.echo;u.uSignal.value=port.beam
  this.sky.update(n,u);this.city.update(n,u);this.visitors.update(n,u,cam)
  this.light.update(this.gl,this.scene,n)
  this.gl.render(this.scene,cam)
 }
 dispose(){
  const pool=new Set()
  this.scene.traverse(o=>{if(o.geometry)pool.add(o.geometry);if(o.material)pool.add(o.material)})
  for(const u of Object.values(this.uniforms))if(u.value?.isTexture)pool.add(u.value)
  for(const item of pool)item.dispose()
  this.light?.dispose();this.gl.dispose()
 }
}
