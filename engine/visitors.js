import * as T from '../vendor/three.js'
import {Pen,halos,shader} from './paint.js'
import {TAU,rng,TRACK_Y,TRACK_Z,clamp,surface,smooth} from './geography.js'
import {fragments} from '../atlas-data.js'
const {sin,cos}=Math
const V=T.Vector3
function trailMaterial(ink,width=1){
 return shader({ink:{value:new V(...ink)},power:{value:width}},`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
 `,`
 uniform vec3 ink;uniform float power;varying vec2 vUv;
 void main(){
  float d=abs(vUv.y*2.-1.);
  float core=exp(-d*d*48.);
  float strands=.65+.33*sin(d*133.+vUv.x*16.);
  float v=(core*.87+exp(-d*d*3.4)*.61*strands)*pow(1.-vUv.x,1.52);
  gl_FragColor=vec4(ink+vec3(.36)*core,power*v);
 }
 `,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
}
class TrainOfLight{
 constructor(scene,ink,n){
  this.n=n;this.positions=new Float32Array(6*n)
  const g=new T.BufferGeometry(),uv=[],idx=[]
  for(let i=0;i<n;i++){
   const t=i/(n-1)
   uv.push(t,0,t,1)
   if(i){const j=i*2;idx.push(j-2,j-1,j,j-1,j+1,j)}
  }
  this.attr=new T.BufferAttribute(this.positions,3);g.setAttribute('position',this.attr);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  this.mesh=new T.Mesh(g,trailMaterial(ink))
  this.mesh.frustumCulled=false;this.mesh.renderOrder=4;scene.add(this.mesh)
  this.a=new V();this.b=new V();this.side=new V()
 }
 update(pts,eye,width,opacity,spread,drift=0){
  const len=pts.length
  this.mesh.visible=opacity>.01&&len>2
  if(!this.mesh.visible)return
  this.mesh.material.uniforms.power.value=opacity
  for(let i=0;i<this.n;i++){
   const t=i/(this.n-1),j=Math.min(len-1,i),p=pts[j]
   this.a.subVectors(pts[Math.max(0,j-1)],pts[Math.min(len-1,j+1)])
   this.b.subVectors(eye,p);this.side.crossVectors(this.a,this.b).normalize()
   const w=width*(.56+spread*t)*(1-t*.83)
   const d=drift*t*t*(2-t)
   this.attr.setXYZ(i*2,p.x-w*this.side.x,p.y+d-w*this.side.y,p.z-w*this.side.z)
   this.attr.setXYZ(i*2+1,p.x+w*this.side.x,p.y+d+w*this.side.y,p.z+w*this.side.z)
  }
  this.attr.needsUpdate=true
 }
}
function starPiece(p,r){
 const points=[]
 for(let i=0;i<10;i++){
  const a=TAU*i/10+Math.PI*.5,s=i%2?r*.444:r
  points.push([s*cos(a),s*sin(a),0])
 }
 for(let j=0;j<10;j++){
  const a=points[j],b=points[(j+1)%10]
  for(const side of [-1,1])p.tri(a,b,[0,0,side*r*.36],j%2===0?0xe88e21:0xffe891,22)
  p.rod(a,b,.0083,0xffd777,18,6)
  if(!(j%2))p.rod(a,[0,0,r*.36],.0047,0xfff2ae,18,5)
 }
 // Fine wire rim, round brass bezel and a polished blue pin at the centre.
 for(const [radius,z,col] of [[.248,.315,0xc0823c],[.194,.343,0xfff18e]]){
  p.arc(a=>[r*radius*cos(a),r*radius*sin(a),r*z],0,TAU,24,.0093,col,18)
 }
 p.ball(0,0,r*.345,r*.15,r*.15,r*.07,0x21446d,8,14,8)
 p.ball(.013,.012,r*.407,.008,.008,.006,0xfff9d9,18,8,5)
}
function moteCloud(scene,u,count){
 const g=new T.BufferGeometry(),r=rng(91,7)
 const points=new Float32Array(count*3),data=new Float32Array(count*3)
 for(let i=0;i<count;i++){
  points.set([r()-.5,r(),r()-.5],i*3)
  data.set([r(),r(),r()],i*3)
 }
 g.setAttribute('position',new T.BufferAttribute(points,3));g.setAttribute('params',new T.BufferAttribute(data,3))
 const mat=shader(u,`
  uniform float uTime,uPixels,uSlow,uBlue;
  attribute vec3 params;varying float alive;varying vec3 col;
  void main(){
   vec3 p=position*vec3(52.,10.,52.);
   p.x+=sin(uTime*.27+params.x*15.)*1.33;
   p.z+=sin(uTime*.33+params.y*23.);
   p.y+=sin(params.z*8.+uTime*(.31+params.y*.7))*.64;
   p.xz=mod(p.xz-cameraPosition.xz+26.,52.)-26.;
   p.y=mod(p.y-cameraPosition.y+6.,14.)-6.;
   float d=length(p);
   alive=(1.-smoothstep(14.,24.,d))*smoothstep(.53,2.5,d)*(.48+.43*sin(uTime*1.79+params.x*18.));
   col=mix(vec3(1.,.76,.32),vec3(.35,.68,1.),uBlue+params.y*.23);
   if(params.z>.94)col+=vec3(.2);
   gl_PointSize=clamp(uPixels*(.037+params.z*.072)/max(d,1.),1.,13.);
   gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
  }
 `,`
  varying float alive;varying vec3 col;
  void main(){
   vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);
   gl_FragColor=vec4(col,alive*(.46*exp(-3.*d)+1.12*exp(-21.*d)));
  }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const obj=new T.Points(g,mat);obj.frustumCulled=false;obj.renderOrder=5;scene.add(obj)
}
function smoke(scene,u){
 const values=[]
 for(let i=0;i<72;i++)values.push(i/72,Math.random(),Math.random())
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(values,3))
 const mat=shader(u,`
 uniform float uTime,uPixels,uTrain;varying float life;varying vec2 seed;
 void main(){
  float t=fract(position.x+uTime*.21);
  vec3 a=vec3(uTrain-.9-t*21.7,13.2+pow(t,.72)*5.6,-103.);
  a+=vec3(.9*sin(8.*t+uTime),1.46*(position.y-.5)*t*2.6,(position.z-.5)*t*3.);
  seed=position.yz;
  vec4 p=viewMatrix*vec4(a,1.);
  gl_Position=projectionMatrix*p;
  life=(1.-smoothstep(.05,1.,t))*.19;
  gl_PointSize=clamp(uPixels*(.6+3.1*t)/max(-p.z,1.),1.,224.);
 }
 `,`
 varying float life;varying vec2 seed;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float d=dot(q,q);
  float soft=1.-smoothstep(.23,.97,d+.053*sin(q.x*19.+seed.x*39.)*cos(q.y*14.));
  gl_FragColor=vec4(.43,.53,.68,life*soft);
 }`,{transparent:true,depthWrite:false})
 const cloud=new T.Points(g,mat);cloud.frustumCulled=false;cloud.renderOrder=3;scene.add(cloud)
}
function stream(scene,paints){
 const r=rng(24,51)
 const list=Array.from({length:132},()=>[0,0,0,.35+r()*.72,.55+r()*.4,.82,.99,.13+r()*.55,2])
 const obj=halos(list,paints.shine);obj.frustumCulled=false;scene.add(obj)
 const offset=list.map(()=>[r(),r()*TAU,r()])
 return (pts,alpha,t)=>{
  obj.visible=pts.length>6&&alpha>.1
  if(!obj.visible)return
  const pos=obj.geometry.attributes.position
  for(let i=0;i<offset.length;i++){
   const [v,a,rate]=offset[i],k=(v+rate*.044*t)%1,f=pts[Math.floor(k*pts.length)],rad=k*(1+rate*7)*alpha
   pos.setXYZ(i,f.x+cos(a)*rad,f.y+sin(a)*rad,f.z+cos(a+2.14)*rad)
  }
  pos.needsUpdate=true
 }
}
export class Visitors{
 constructor(scene,u,paints){
  this.scene=scene
  const star=new Pen();starPiece(star,.32)
  star.halo(0,0,-.27,2.18,0xffac2a,.48,2)
  this.star=star.finish(paints);scene.add(this.star)
  this.starPath=new TrainOfLight(scene,[1,.64,.16],43)
  const comet=new Pen();comet.ball(0,0,0,1,1,1,0xfff7c8,21,22,12)
  comet.halo(0,0,0,18,0x8ccfff,1.42,2);comet.halo(0,0,0,5,0xffefaf,1.34)
  this.comet=comet.finish(paints);scene.add(this.comet)
  this.path=new TrainOfLight(scene,[.32,.67,1],112)
  this.dust=new TrainOfLight(scene,[1,.71,.31],112)
  this.ion=new TrainOfLight(scene,[.49,.63,1],112)
  this.frost=stream(scene,paints)
  this.records=[]
  for(const note of fragments){
   const p=new Pen()
   p.box(0,0,0,.38,.257,.026,0xffde9e,18)
   for(const z of [-.018,.018]){
    p.rod([-.19,.117,z],[0,-.011,z],.006,0xb67f39,8)
    p.rod([.19,.117,z],[0,-.011,z],.006,0xb67f39,8)
    p.ball(0,-.011,z,.031,.031,.013,0x923222,8,7,6)
   }
   p.halo(0,0,0,1.24,0xffcf54,.62,2)
   const obj=p.finish(paints);scene.add(obj);this.records.push({obj,note})
  }
  moteCloud(scene,u,420);smoke(scene,u)
 }
 update(night,u,camera){
  const eye=night.eye.pos,t=night.clock,star=night.get('shooting'),comet=night.get('comet')
  this.star.position.copy(star.pos);this.star.quaternion.copy(camera.quaternion)
  const pause=star.guideId ? .36 : 1
  this.star.rotateZ(.52*sin(t*.66)*pause+.17*t);this.star.rotateY(.47*sin(t*1.52)*pause)
  this.star.scale.setScalar(1+star.energy*.07+Math.min(.06,star.vel.length()*.005))
  this.starPath.update(star.trail,eye,.11,.87,1)
  u.uStar.value.copy(star.pos);u.uStarPower.value=1.03+star.energy*1.7
  this.comet.visible=comet.visible
  if(comet.visible){
   this.comet.position.copy(comet.pos);this.comet.scale.setScalar(Math.max(.001,comet.alpha*comet.radius))
   // An ice-blue train, a warmer dust strand and a very fine ion streamer
   // separate progressively as older particles are displaced by the harbour wind.
   const curl=comet.radius*(5.6+4*night.harbour.gust)
   this.path.update(comet.tail,eye,comet.radius*2.3,comet.alpha,4.16,curl*.12)
   this.dust.update(comet.tail,eye,comet.radius*1.27,comet.alpha*.53,2.7,-curl*.73)
   this.ion.update(comet.tail,eye,comet.radius*.67,comet.alpha*.68,3.86,curl)
  }else this.path.mesh.visible=this.dust.mesh.visible=this.ion.mesh.visible=false
  this.frost(comet.tail,comet.alpha,t)
  u.uComet.value.copy(comet.pos);u.uCometPower.value=comet.alpha*1.62
  for(const {obj,note} of this.records){
   obj.position.set(note.x,surface(note.x,note.z)+1.13+.123*sin(t*1.45+note.z),note.z)
   obj.rotation.y=.45*sin(t*.77+note.x);obj.rotation.z=.13*cos(t+note.z)
  }
 }
}
