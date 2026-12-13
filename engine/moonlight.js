import * as T from '../vendor/three.js'
import {shader} from './paint.js'

// Only objects written by Pen cast shadows. The shell, water, spray, paper dust and lens
// are on layer 0. Leaves use the same transparency mask in light space and in the eye.
const sunVertex=`
 attribute vec4 plate;
 varying vec2 atlas;
 varying float paint;
 void main(){
  atlas=uv;paint=plate.w;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const sunFragment=`
 uniform sampler2D uTreeA,uTreeB,uTreeC;
 varying vec2 atlas;
 varying float paint;
 void main(){
  if(paint==18.)discard;
  if(paint>=14.5&&paint<17.5){
   float cover=paint<15.5?texture2D(uTreeA,atlas).a:paint<16.5?texture2D(uTreeB,atlas).a:texture2D(uTreeC,atlas).a;
   if(cover<.41)discard;
  }
  gl_FragColor=vec4(1.);
 }
`
export class Moonlight{
 constructor(uniforms,small){
  const size=this.size=small?896:1536
  const r=this.span=small?25:38
  const target=this.target=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false})
  target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType)
  target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter
  this.light=new T.OrthographicCamera(-r,r,r,-r,.5,172)
  this.light.layers.set(1)
  this.matrix=new T.Matrix4()
  uniforms.uShadow={value:target.depthTexture}
  uniforms.uSunView={value:this.matrix}
  uniforms.uSoftness={value:1.25/size}
  this.negative=shader({uTreeA:uniforms.uTreeA,uTreeB:uniforms.uTreeB,uTreeC:uniforms.uTreeC},sunVertex,sunFragment,{colorWrite:false})
  this.key='';this.last=-10;this.small=small
 }
 update(gl,scene,night){
  const {x,y,z}=night.eye.pos
  const center=new T.Vector3(Math.round(x/5)*5,Math.min(Math.round(y/5)*5,36),Math.round(z/5)*5)
  const k=center.x+':'+center.y+':'+center.z
  const live=Math.abs(night.trainX-x-17)<60&&Math.abs(z+103)<42||night.get('airship').pos.distanceTo(night.eye.pos)<48
  const age=night.time-this.last
  if(k===this.key&&age<(live?(this.small?.17:.082):(this.small?.87:.55)))return
  const moon=night.get('moon')
  // Quantise only the shadow direction. The moon's optical motion remains continuous.
  const d=moon.direction.clone()
  d.x=Math.round(d.x*280)/280;d.y=.96;d.z=-.89;d.normalize()
  const cam=this.light
  cam.position.copy(center).addScaledVector(d,88);cam.lookAt(center)
  cam.updateMatrixWorld()
  this.matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const old=scene.overrideMaterial,prior=gl.getRenderTarget()
  try{
   scene.overrideMaterial=this.negative
   gl.setRenderTarget(this.target);gl.render(scene,cam)
  }finally{
   gl.setRenderTarget(prior);scene.overrideMaterial=old
  }
  this.key=k;this.last=night.time
 }
 dispose(){this.target.dispose();this.negative.dispose()}
}
