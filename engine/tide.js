import * as T from '../vendor/three.js'
import {shader} from './paint.js'
import {rng} from './geography.js'

// Reuse the exact two triangles of the height field. A low transparent layer
// carries their actual seabed depths. Strokes of foam follow the zero contour
// even when the adjoining chunks are built on different frames.
export class Shallows{
 constructor(i,j){
  this.v=[];this.indices=[]
  this.r=rng(i,j,2107)
 }
 add(p,a,b,c,d){
  if(Math.max(a[1],b[1],c[1],d[1])< -1.37||Math.min(a[1],b[1],c[1],d[1])>.05)return
  const first=this.v.length/3
  for(const pt of [a,b,c,d])this.v.push(...pt)
  this.indices.push(first,first+1,first+2,first,first+2,first+3)
  if(Math.abs(a[0])<76&&a[2]>-110||this.r()>.196||a[1]<-.52||a[1]>.59)return
  const q=this.r
  for(let i=0;i<3;i++){
   const x=a[0]+q()*.98,z=a[2]+q()*.94,r=(.31+q()*.77)/(1+i*.6)
   p.ball(x,-.13,z,r*1.4,r*(.46+q()*.32),r*.95,[0x2f4863,0x45637a,0x40536c][i],2,6,4)
  }
 }
 finish(root,material){
  if(!this.v.length||!material)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setIndex(this.indices)
  g.computeBoundingSphere();g.boundingSphere.radius+=2
  const patch=new T.Mesh(g,material);patch.renderOrder=2;patch.matrixAutoUpdate=false
  root.add(patch)
 }
}
export function foamMaterial(uniforms){
 return shader(uniforms,`
  varying vec3 ground;
  void main(){
   ground=position;
   gl_Position=projectionMatrix*viewMatrix*vec4(position.x,.016,position.z,1.);
  }
 `,`
  varying vec3 ground;
  uniform float uTime,uBlue,uGust,uFar;
  void main(){
   float dist=distance(ground,cameraPosition);
   if(dist>uFar*.76||ground.y>0.02)discard;
   float h=-ground.y;
   vec2 p=ground.xz;
   float t=uTime*.91;
   float ripple=cos(dot(p,vec2(3.51,1.74))+t*2.2)*.036+.08*sin(p.x*1.81-p.y*.91+t);
   float wash=sin(h*22.+ripple*15.-t*2.+.71*sin(p.x*5.7+t));
   float foam=smoothstep(.2,.97,wash)*(.51+.39*sin(p.y*17.+p.x*5.+2.8*t));
   float trim=exp(-abs(h-.097+ripple)*6.8);
   float fade=(1.-smoothstep(.24,1.34,h))*(1.-smoothstep(uFar*.23,uFar*.76,dist));
   vec3 c=mix(vec3(.19,.36,.43),vec3(.71,.87,1.),foam*.91+uBlue*.08);
   float alpha=(.21+.26*foam+.33*trim)*fade*(.6+.57*uGust);
   gl_FragColor=vec4(c,alpha);
  }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}
export function sway(night,o){
 const wind=night.harbour.gust,time=night.clock*(.84+.11*Math.cos(o.z)),a=o.x*.35+o.z*.71
 const k=(.55+.85*wind)*(night.quiet?.38:1)
 return {
  heave:o.y+(.071*Math.sin(time*1.78+a)+.034*Math.cos(time*.93-a))*k,
  pitch:.032*k*Math.cos(time*1.78+a),
  roll:.068*k*Math.sin(time*1.43-a),
  yaw:o.a+.04*k*Math.sin(time*.32+a)
 }
}
