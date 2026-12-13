import * as T from '../vendor/three.js'
import {TAU} from './geography.js'

const colors=new Map()
export function rgb(color){
 if(Array.isArray(color))return color
 if(!colors.has(color))colors.set(color,[(color>>16&255)/255,(color>>8&255)/255,(color&255)/255])
 return colors.get(color)
}
export function tint(color,a){return rgb(color).map(v=>v*a)}
const uc=[0,0,1,0,1,1,0,1]
const tex=(u,v)=>[0,0,u,0,u,v,0,v]
const abs=Math.abs
// A compact mesh writer. Furniture and architecture are baked in metre-space, grouped by district.
// kind: 0 pigment, 1 lawn, 2 stone, 3 pavement, 4 tile, 5 lamp, 6 window, 7 wood, 8 metal,
// 10..13 plate windows, 15..17 garden, 18 starlight, 19 clock tile, 20 coast, 21 comet nucleus, 22 engraved star.
export class Pen{
 constructor(){
  this.p=[];this.uv=[];this.tone=[];this.index=[];this.items=[];this.glow=[];this.silhouette=false;this.frame(0,0,0)
 }
 frame(x=0,y=0,z=0,a=0){this.x=x;this.y=y;this.z=z;this.c=Math.cos(a);this.s=Math.sin(a);return this}
 at(x,y,z){return [this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s]}
 vertex(a,color,type,u,v){
  const [x,y,z]=a
  this.p.push(this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s)
  this.tone.push(color[0],color[1],color[2],type);this.uv.push(u,v)
 }
 quad(a,b,c,d,col,type=0,uv=uc){
  const i=this.p.length/3,base=rgb(col)
  this.vertex(a,base,type,uv[0],uv[1]);this.vertex(b,base,type,uv[2],uv[3])
  this.vertex(c,base,type,uv[4],uv[5]);this.vertex(d,base,type,uv[6],uv[7])
  this.index.push(i,i+1,i+2,i,i+2,i+3)
 }
 tri(a,b,c,col,type=0){
  const i=this.p.length/3,base=rgb(col)
  this.vertex(a,base,type,0,0);this.vertex(b,base,type,1,0);this.vertex(c,base,type,.5,1)
  this.index.push(i,i+1,i+2)
 }
 box(x,y,z,w,h,d,color,type=0,scale=4){
  const x0=x-w*.5,x1=x+w*.5,y0=y-h*.5,y1=y+h*.5,z0=z-d*.5,z1=z+d*.5
  const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],m=[x0,y0,z1],e=[x0,y1,z0],f=[x1,y1,z0],g=[x1,y1,z1],j=[x0,y1,z1]
  const flat=type<1||type>=5,front=flat?uc:tex(w/scale,h/scale),side=flat?uc:tex(d/scale,h/scale),top=flat?uc:tex(w/scale,d/scale)
  this.quad(m,c,g,j,color,type,front);this.quad(b,a,e,f,color,type,front)
  this.quad(a,m,j,e,color,type,side);this.quad(c,b,f,g,color,type,side)
  this.quad(j,g,f,e,color,type,top);this.quad(a,b,c,m,color,type,top)
 }
 spindle(x,y,z,r0,r1,h,color,type=0,n=10,caps=true,phase=0){
  const a=[x,y,z],b=[x,y+h,z]
  let prev=[x+r0*Math.cos(phase),y,z+r0*Math.sin(phase)]
  let up=[x+r1*Math.cos(phase),y+h,z+r1*Math.sin(phase)]
  for(let j=1;j<=n;j++){
   const t=j*TAU/n+phase,u=Math.cos(t),v=Math.sin(t)
   const p=[x+r0*u,y,z+r0*v],q=[x+r1*u,y+h,z+r1*v]
   const start=(j-1)/n,end=j/n,R=Math.max(1,Math.round(r0*1.2)),lenV=type===5?1:h*.25
   this.quad(prev,p,q,up,color,type,[start*R,0,end*R,0,end*R,lenV,start*R,lenV])
   if(caps&&r0>0)this.tri(a,p,prev,color,type)
   if(caps&&r1>0)this.tri(b,up,q,color,type)
   prev=p;up=q
  }
 }
 rod(a,b,r,color,type=0,n=5,r2=r){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z)
  if(len<1e-5)return
  const l=Math.hypot(x,z),sx=l>1e-6?-z/l:1,sz=l>1e-6?x/l:0
  const tx=y*sz/len,ty=(z*sx-x*sz)/len,tz=-y*sx/len
  let p,q
  for(let i=0;i<=n;i++){
   const f=TAU*i/n,s=Math.sin(f),c=Math.cos(f),dx=sx*c+s*tx,dy=s*ty,dz=sz*c+s*tz
   const u=[a[0]+dx*r,a[1]+dy*r,a[2]+dz*r],v=[b[0]+dx*r2,b[1]+dy*r2,b[2]+dz*r2]
   if(i)this.quad(p,u,v,q,color,type)
   p=u;q=v
  }
 }
 arc(fn,start,end,n,r,color,type=0,sides=4){
  let before=fn(start)
  for(let i=1;i<=n;i++){
   const p=fn(start+(end-start)*i/n)
   this.rod(before,p,r,color,type,sides);before=p
  }
 }
 ball(x,y,z,rx,ry,rz,col,type=0,n=12,m=7){
  let prev
  for(let i=0;i<=m;i++){
   const h=-Math.PI*.5+Math.PI*i/m,row=[]
   for(let j=0;j<=n;j++){
    const a=j/n*TAU
    row.push([x+rx*Math.cos(h)*Math.cos(a),y+ry*Math.sin(h),z+rz*Math.cos(h)*Math.sin(a)])
    if(i&&j)this.quad(prev[j-1],prev[j],row[j],row[j-1],col,type,[(j-1)/n,(i-1)/m,j/n,(i-1)/m,j/n,i/m,(j-1)/n,i/m])
   }
   prev=row
  }
 }
 halo(x,y,z,width,hex=0xffad4e,alpha=1,kind=0){
  this.glow.push([...this.at(x,y,z),width,...rgb(hex),alpha,kind])
 }
 mesh(material){
  if(!this.p.length)return null
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('plate',new T.Float32BufferAttribute(this.tone,4))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setIndex(this.index)
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material);mesh.layers.enable(1);mesh.matrixAutoUpdate=false;mesh.updateMatrix();return mesh
 }
 finish(paints){
  const group=new T.Group(),mesh=this.mesh(paints.surface)
  if(mesh)group.add(mesh)
  if(this.glow.length)group.add(halos(this.glow,paints.shine))
  return group
 }
}
export function halos(rows,material){
 const g=new T.BufferGeometry(),p=[],c=[],s=[]
 for(const row of rows){
  p.push(row[0],row[1],row[2]);c.push(row[4],row[5],row[6],row[7]);s.push(row[3],row[8])
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('tint',new T.Float32BufferAttribute(c,4))
 g.setAttribute('meta',new T.Float32BufferAttribute(s,2))
 g.computeBoundingSphere();const obj=new T.Points(g,material);obj.renderOrder=6
 return obj
}
export function release(obj){
 obj.removeFromParent()
 obj.traverse(item=>{if(item.geometry)item.geometry.dispose()})
}
export const ink=0x142036,metal=0x203453,brass=0xb78950,warm=0xffcc75,cream=0xffe0a1

const uniforms=`
 uniform float uTime,uBlue,uSlow,uFar,uReach,uGust,uEcho;
 uniform vec3 uHaze,uStar,uComet;
 uniform float uStarPower,uCometPower;
`
export const fogGLSL=`
 float skyline() {return 326.+min(358.,max(0.,cameraPosition.y-4.)*8.2);}
 vec3 nightFog(vec3 c, float d, float elev) {
  float f=d/uFar;
  float air=1.-exp(-f*f*2.52);
  vec3 fogColor=uHaze+vec3(.022,.035,.058)*clamp(elev*.063,-.3,1.);
  return mix(mix(c,fogColor,air),uHaze,smoothstep(.76,1.0,f));
 }
 vec3 coastFog(vec3 c, float d, float elev){
  float f=d/skyline();
  float fog=1.-exp(-f*3.45*min(1.,f*3.5));
  vec3 blue=uHaze*vec3(.75,.81,.94);
  float across=smoothstep(.14,.78,f);
  vec3 color=mix(c,mix(blue,uHaze,across),fog);
  color+=vec3(.03,.031,.034)*clamp(elev*.038,-.3,1.)*smoothstep(.12,.42,f);
  return mix(color,uHaze,smoothstep(.73,1.0,f));
 }
`
function shader(uniforms,vertexShader,fragmentShader,params={}){
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,...params})
}
export function createPaints(u){
 const surface=shader(u,`
  ${uniforms}
  attribute vec4 plate;
  varying vec4 vPlate;
  varying vec2 vUV;
  varying vec3 vPos;
  varying float vLight;
  uniform vec4 uLamps[8];
  void main(){
   vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
   float kind=plate.w;
   if(kind>14.5&&kind<17.5) {
    pos.x+=uv.y*uv.y*(.04+.108*uGust)*sin(pos.z*.64+pos.y*.51+uTime*.59);
    pos.z+=uv.y*uv.y*(.025+.081*uGust)*cos(pos.x*.44+pos.y*.19+uTime*.37);
   }
   vLight=0.;
   if(distance(pos,cameraPosition)<63.){
    for(int i=0;i<8;i++){
      vec3 v=pos-uLamps[i].xyz;
      float d=dot(v,v);
      vLight+=uLamps[i].w/(1.+d*.205);
    }
   }
   vUV=uv;vPos=pos;vPlate=plate;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }
 `,`
  ${uniforms}
  ${fogGLSL}
  uniform sampler2D uFabric,uHouses,uTreeA,uTreeB,uTreeC,uClock,uShadow;
  uniform mat4 uSunView;
  uniform float uSoftness;
  uniform vec3 uMoonDir;
  uniform vec4 uLamps[8];
  varying vec4 vPlate;
  varying vec2 vUV;
  varying vec3 vPos;
  varying float vLight;
  vec3 material(vec2 tile,vec2 coord){
    vec2 uv=(tile+.004+.992*fract(coord))*.5;
    return textureGrad(uFabric,uv,dFdx(coord)*.496,dFdy(coord)*.496).rgb;
  }
  float grain(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);
  }
  float penumbra(vec3 n){
   vec3 proj=(uSunView*vec4(vPos+n*.044,1.)).xyz*.5+.5;
   float clip=max(abs(proj.x-.5),abs(proj.y-.5));
   if(clip>.499||proj.z<=0.||proj.z>=1.)return 0.;
   float shadow=0.;
   float bias=.00023+.00039*(1.-abs(dot(n,vec3(.09,.72,-.68))));
   float z=proj.z-bias;
   vec2 e=vec2(uSoftness,uSoftness*.48);
   shadow+=step(texture2D(uShadow,proj.xy).r,z);
   shadow+=step(texture2D(uShadow,proj.xy+e).r,z);
   shadow+=step(texture2D(uShadow,proj.xy-e).r,z);
   shadow+=step(texture2D(uShadow,proj.xy+vec2(-e.y,e.x)).r,z);
   shadow+=step(texture2D(uShadow,proj.xy+vec2(e.y,-e.x)).r,z);
   return shadow*.2*(1.-smoothstep(.29,.49,clip));
  }
  float clockHand(vec2 q,float angle,float len,float w){
   vec2 d=vec2(sin(angle),cos(angle));
   float f=dot(q,d);
   float k=abs(dot(q,vec2(d.y,-d.x)));
   float width=w*(.72+.29*cos(f*8.));
   return (1.-smoothstep(width-.003,width+.005,k))*step(-len*.21,f)*step(f,len);
  }
  void main(){
   float d=distance(vPos,cameraPosition);
   float type=floor(vPlate.w+.5);
   bool soil=type==1.||type==20.;
   if(type==20.&&d<uFar*.73)discard;
   if(!soil&&d>=uFar)discard;
   vec3 n=normalize(cross(dFdx(vPos),dFdy(vPos)));
   vec3 ray=normalize(vec3(uMoonDir.x,.96,-.89));
   float light=dot(n,ray);
   float moonshade=d<64.?penumbra(n):0.;
   vec3 base=vPlate.rgb;
   float windowLight=0.;
   bool leaf=false;
   if(soil)base*=material(vec2(0.),vUV);
   if(type==2.)base*=material(vec2(1.,0.),vUV);
   if(type==3.)base*=material(vec2(0.,1.),vUV);
   if(type==4.)base*=material(vec2(1.),vUV);
   if(type==7.||type==8.||type==0.){
    vec2 u=vPos.xy+vPos.z*vec2(.775,.327);
    vec3 flecks=material(vec2(1.,0.),u*vec2(.52,.81));
    float glint=pow(max(.0,dot(n,normalize(ray+normalize(cameraPosition-vPos)))),8.);
    if(type==7.){
     float growth=sin(u.y*74.+sin(u.x*5.2)+flecks.b*7.);
     base*=.70+.76*flecks.b+growth*.049;
    }else if(type==8.){
     float patina=clamp((flecks.b-.38)*2.,-.35,.51);
     base*=.89+patina+.31*pow(max(0.,light),4.);
     base+=vec3(.27,.31,.41)*glint*(.29+flecks.r*1.74);
    }else base*=.83+.49*flecks.b;
   }
   if(type>9.5&&type<13.5){
    float k=type-10.;
    vec3 painted=texture2D(uHouses,(vec2(mod(k,2.),1.-floor(k/2.))+.004+.992*clamp(vUV,0.,1.))*.5).rgb;
    windowLight=smoothstep(.34,.89,painted.r)*smoothstep(.08,.46,painted.r-painted.b);
    base*=painted;
   }
   if(type>14.5&&type<17.5){
    vec4 bark=type==15.?texture2D(uTreeA,vUV):type==16.?texture2D(uTreeB,vUV):texture2D(uTreeC,vUV);
    if(bark.a<.40)discard;
    base*=bark.rgb;leaf=true;
   }
   if(type==19.){
    vec4 face=texture2D(uClock,vUV);
    if(face.a<.4)discard;
    vec2 q=(vUV-.5)*2.;
    float t=floor(uTime*4.)*.25;
    float arms=max(clockHand(q,-.62+t*.001745,.45,.041),clockHand(q,1.21+t*.020944,.69,.026));
    float sec=clockHand(q,t*.628318,.76,.01);
    base=mix(face.rgb,vec3(.19,.095,.13),arms);
    base=mix(base,vec3(.54,.19,.1),sec);
    windowLight=.91;
   }
   if(type==6.){
    vec2 q=abs(vUV-.5)*2.;
    float edge=1.-smoothstep(.56,1.05,max(q.x,q.y));
    float curtain=.93+.078*sin(vUV.x*24.+sin(vUV.y*2.7)+vPos.z*2.5);
    float glass=.65+.24*edge+.095*cos(vUV.y*4.2-1.4);
    vec3 amber=vec3(1.,.74,.44)+vec3(0.,.09,.14)*edge;
    base=mix(base,amber,.53)*glass*curtain;
    windowLight=.93;
   }
   if(type==5.){
    float e=.5+.5*sin(3.14159*vUV.y);
    base*=vec3(1.,.95,.79)*(.7+.38*e)+max(.0,light)*.14;
    windowLight=1.;
   }
   float shade=.72+max(0.,light)*.4+min(0.,light)*.18;
   if(leaf)shade=.96;
   if(type==3.)shade=1.08;
   vec3 cool=mix(vec3(1.,1.,1.),vec3(.84,1.11,1.33),uBlue);
   vec3 col=base*shade*cool*mix(vec3(1.),vec3(.53,.61,.76),moonshade);
   vec3 delta=vPos-uStar;
   vec3 blast=vPos-uComet;
   float hand=uStarPower/(1.+dot(delta,delta)*.49);
   float ice=uCometPower/(1.+dot(blast,blast)*.065);
   float glow=vLight;
   if(d<36.&&(type<=4.||type==7.||type==8.)){
    float reach=0.;
    for(int i=0;i<8;i++){
     vec3 l=uLamps[i].xyz-vPos;
     float r2=dot(l,l);
     float incidence=.43+.57*max(.0,dot(n,normalize(l)));
     float beam=1.-smoothstep(.28,1.,abs(l.y)*inversesqrt(.13+r2));
     reach+=uLamps[i].w*(1.03+.68*(1.-beam))/(1.+r2*.265+r2*r2*.0025)*incidence;
    }
    glow=mix(reach,vLight,smoothstep(24.,36.,d));
   }
   float echo=0.;
   if(uEcho>=0.){
    float age=uEcho-distance(vPos.xz,vec2(-5.92,-26.95))*.066;
    echo=smoothstep(-.12,.26,age)*(1.-smoothstep(.81,2.7,age));
    echo+=.31*smoothstep(1.21,1.45,age)*(1.-smoothstep(1.63,2.77,age));
   }
   float pool=glow*(1.-.86*uBlue+echo*.78)+hand;
   float rough=clamp(.35+base.r*2.5,.28,1.4);
   col+=vec3(1.,.58,.235)*pool*rough*.332+vec3(.24,.42,.69)*ice;
   col+=vec3(.05,.07,.13)*uBlue*max(.2,light);
   if(windowLight>.001){
    float awake=type==5.?.31:.16;
    vec3 lit=base*vec3(1.23,1.16,.97);
    lit=mix(lit,lit.bgr*vec3(.33,.56,.64)+vec3(.017,.063,.12),uBlue*(1.-awake));
    lit+=vec3(.81,.47,.21)*echo;
    col=mix(col,lit,windowLight);
   }
   if(type==18.)col=base;
   if(type==22.){
    vec2 v=vUV;
    float ornament=sin(74.*v.x-7.*cos(5.*v.y)+v.y*9.);
    float hatch=.94+.105*ornament+.055*sin(86.*v.y);
    float burnish=pow(max(.0,dot(n,normalize(ray+normalize(cameraPosition-vPos)))),6.);
    col=base*hatch*(.91+.13*light)+vec3(.31,.35,.48)*burnish;
   }
   if(type==21.){
    gl_FragColor=vec4(mix(vec3(.51,.847,1.),vec3(1.,.994,.86),.79+.21*light),1.);return;
   }
   col+=(grain(gl_FragCoord.xy)-.5)*.026;
   gl_FragColor=vec4(soil?coastFog(col,d,vPos.y):nightFog(col,d,vPos.y),1.);
  }
 `)
 const shine=shader(u,`
  ${uniforms}
  uniform float uPixels;
  attribute vec4 tint;attribute vec2 meta;
  varying vec4 vTint;varying float vKind;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    float depth=max(-p.z,.2);
    float w=meta.x*uPixels*projectionMatrix[1][1]*.5/depth;
    gl_PointSize=clamp(w,1.,340.);
    float fl=.94+.06*sin(uTime*2.1+position.x+position.y*.31);
    vTint=vec4(tint.rgb,tint.a*fl*(1.-smoothstep(uFar*.3,uFar*.92,depth)));
    vKind=meta.y;
    if(meta.y<.5&&uEcho>=0.){
     float age=uEcho-length((modelMatrix*vec4(position,1.)).xz-vec2(-5.92,-26.95))*.066;
     vTint.a*=1.+1.42*smoothstep(-.12,.26,age)*(1.-smoothstep(.81,2.7,age));
    }
    if(meta.y<.5){vTint.rgb=mix(vTint.rgb,vec3(.31,.61,1.),uBlue);vTint.a*=1.-uBlue*.73;}
    p.xyz*=1.-min(.22/depth,.19);
    gl_Position=projectionMatrix*p;
  }
 `,`
  varying vec4 vTint;varying float vKind;
  void main(){
   vec2 p=gl_PointCoord*2.-1.;float q=dot(p,p);
   float f=.23*exp(-4.*q)+.33*exp(-25.*q)+.62*exp(-180.*q);
   if(vKind>1.5)f+=.6*exp(-abs(p.x*p.y)*190.)*max(0.,1.-length(p));
   gl_FragColor=vec4(vTint.rgb,vTint.a*f*(1.-smoothstep(.55,1.,q)));
  }
 `,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 return {surface,shine}
}
export {shader}
