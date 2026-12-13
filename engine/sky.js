import * as T from '../vendor/three.js'
import {shader} from './paint.js'
import {TAU,rng,clamp} from './geography.js'

const skyVertex=`
 varying vec3 ray;
 void main(){
   ray=position;
   vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
   gl_Position=p.xyww;
 }
`
const atmosphere=`
 uniform float uTime,uBlue,uSlow,uReach,uMoonSize,uRingSize,uOpen,uRingPhase,uTilt,uBelt,uWave,uGust;
 uniform vec3 uMoonDir,uRingDir,uHaze;
 uniform sampler2D uSky,uFace,uAwake;
 varying vec3 ray;
 float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
 }
 // Crossfade the unused left margin into the end of the plate in direction space.
 // All warp terms depend on unit vectors, so yaw never creates a moving cut.
 vec3 air(vec3 d){
   float elev=asin(clamp(d.y,-1.,1.));
   float theta=atan(d.x,-d.z);
   float t=uTime*.007+(uGust-.5)*.026;
   float u=fract(.506+theta*.159154943+t*.14+.0035*sin(15.*d.y+4.*d.x+t)+.003*cos(d.y*5.+d.z*4.+t));
   float v=clamp(.057+elev*.875+.007*sin(d.x*11.+d.y*9.+t*2.)+.003*cos(d.z*21.+t),.001,.998);
   vec2 uv=vec2(.143+u*.857,v);
   vec3 ink=textureLod(uSky,uv,0.).rgb;
   if(u>.84)ink=mix(ink,textureLod(uSky,uv-vec2(.857,0.),0.).rgb,smoothstep(.84,1.,u));
   vec3 pole=textureLod(uSky,vec2(.485,.827)+d.xz*vec2(.28,.29),0.).rgb;
   ink=mix(ink,pole,smoothstep(.82,1.11,elev));
   ink=ink*vec3(.92,.98,1.06)+vec3(.005,.01,.026);
   return ink*(1.+uReach*.17+uBlue*.19);
 }
 vec2 tangent(vec3 d,vec3 center,float size){
   vec3 u=normalize(cross(center,vec3(0.,1.,0.)));
   vec3 v=cross(u,center);
   return vec2(dot(d,u),dot(d,v))/(size*max(.01,dot(d,center)));
 }
 vec3 moon(vec3 sky,vec3 d){
   vec2 q=tangent(d,uMoonDir,uMoonSize);
   float dist=length(q);
   float glow=exp(-abs(dist-.92)*1.7);
   sky+=vec3(.18,.32,.54)*glow*(.86+.63*uBlue)+vec3(.026,.055,.097)*exp(-dist*.5);
   sky+=vec3(.092,.105,.14)*exp(-abs(dist-1.)*8.);
   if(dist>1.45)return sky;
   float angle=atan(q.y,q.x);
   vec3 halo=vec3(.17,.34,.54)*(1.+.24*sin(angle*34.))*exp(-abs(dist-1.)*17.);
   sky+=halo;
   vec2 uv=q*vec2(.515,.492)+vec2(.51,.501);
   vec4 tex=texture2D(uFace,clamp(uv,.0,1.));
   // Two registered etchings. Only the contours around the eyelid change.
   if(uOpen>.001){
    float mask=1.-smoothstep(.61,1.,length((uv-vec2(.318,.584))/vec2(.138,.086)));
    vec3 gaze=texture2D(uAwake,clamp(uv,.0,1.)).rgb;
    vec2 k=(uv-vec2(.337,.594))*119.;
    gaze+=vec3(.45,.67,.96)*exp(-dot(k,k))*(.65+.28*cos(uTime*2.3));
    tex.rgb=mix(tex.rgb,gaze,mask*uOpen);
   }
   float inside=1.-smoothstep(.992,1.004,dist);
   vec3 darkSide=mix(sky,vec3(.059,.14,.28)+.025*tex.rgb,.64*inside);
   vec3 lit=mix(tex.rgb*vec3(1.03,1.09,1.2),tex.rgb.bgr*vec3(.64,.93,1.26)+vec3(.18,.13,.09),.15+.85*uBlue);
   lit+=vec3(.04,.054,.055);
   if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)tex.a=0.;
   return mix(darkSide+halo*.23,lit,smoothstep(.05,.94,tex.a));
 }
 vec3 satellite(vec3 sky,vec2 q,float a,float r,float size,float lean,float back){
   vec2 center=vec2(cos(a),sin(a)*lean)*r;
   if((sin(a)>0.?1.:0.)!=back)return sky;
   vec2 off=(q-center)/size;
   float k=length(off);
   float sun=clamp(.5+dot(vec2(.46,.33),off),0.,1.);
   vec3 body=mix(vec3(.18,.23,.35),vec3(1.,.899,.65),sun);
   return mix(sky,body,1.-smoothstep(.87,1.2,k))+vec3(.52,.45,.28)*exp(-k*1.3);
 }
 vec3 retinue(vec3 sky,vec2 q,float layer){
   float a=uRingPhase;
   sky=satellite(sky,q,a,3.36,.12,.297,layer);
   sky=satellite(sky,q,3.63-a*.727,3.96,.089,.41,layer);
   return satellite(sky,q,1.81+a*1.56,2.69,.072,.182,layer);
 }
 vec3 saturn(vec3 sky,vec3 d){
   vec2 v=tangent(d,uRingDir,uRingSize);
   float angle=-uTilt;
   vec2 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v;
   float r=length(q);
   sky+=vec3(.13,.121,.093)*exp(-r*1.09);
   if(r>4.54)return sky;
   sky=retinue(sky,q,1.);
   float z=sqrt(max(0.,1.-r*r));
   vec3 n=normalize(vec3(q,z));
   vec3 sun=normalize(vec3(.9,1.3,.61));
   float lon=atan(n.x,n.z)+uRingPhase;
   float lat=n.y*.94+z*.32+.009*sin(lon*5.+uTime*.2);
   float stripe=.052*sin(lat*73.)+.056*sin(lat*31.+.043*cos(lon*5.-uTime*.7))+.055*sin(lat*15.);
   float l=clamp(dot(sun,n),0.,1.);
   vec3 c=mix(vec3(.23,.25,.32),vec3(1.,.818,.52),pow(l,.67))*(.97+stripe);
   c+=vec3(.256,.21,.165)*pow(1.-z,2.);
   float line=length(vec2(q.x,q.y/(.26+.075*uSlow)));
   float inner=1.29,outer=uBelt;
   vec3 rings=mix(vec3(.53,.425,.37),vec3(1.,.863,.6),.5+.17*sin(line*53.)+.28*sin(line*18.+uTime*.14));
   float belt=smoothstep(inner-.027,inner+.03,line)*(1.-smoothstep(outer-.025,outer+.031,line));
   belt*=.21+.78*smoothstep(.02,.067,abs(line-1.91));
   float body=1.-smoothstep(.982,1.012,r);
   if(q.y>0.)sky=mix(sky,rings,belt);
   sky=mix(sky,c,body);
   if(q.y<=0.)sky=mix(sky,rings,belt);
   if(uSlow>.001){
    float wave=fract(uWave*.47);
    float spread=1.24+wave*2.47;
    float visible=q.y<=0.?1.:1.-body;
    sky+=uSlow*visible*vec3(.38,.235,.076)*exp(-5.6*abs(line-3.27-.19*sin(uRingPhase*3.)));
    sky+=vec3(.63,.48,.25)*exp(-17.*abs(line-spread))*uSlow*visible*sin(wave*3.14159);
   }
   return retinue(sky,q,0.);
 }
 float ridge(vec2 p){
  return sin(p.x*8.+p.y*4.)*.25+cos(p.y*17.+p.x*13.)*.23+sin(p.x*43.-p.y*36.)*.08+sin(p.y*89.+p.x*61.)*.06+sin(p.x*173.+p.y*137.)*.02;
 }
 void main(){
  vec3 d=normalize(ray);
  vec3 col=air(d);
  // Distant paint sits over true, traversable shore geometry. The line of sight to
  // the foothills drops gently as the visitor ascends.
  float horizon=d.y+min(cameraPosition.y*.00097,.106);
  col=mix(uHaze*1.37,col,smoothstep(-.031,.17,horizon));
  if(horizon<.21){
    vec2 p=normalize(d.xz);
    float m=.076+ridge(p)*.111;
    float low=.042+ridge(p.yx)*.068;
    float mist=.26+.25*cos(p.y*12.+p.x*7.+uTime*.032)+.17*sin(p.x*39.-uTime*.06+p.y*17.);
    col=mix(col,uHaze*1.08+vec3(.022,.033,.052)*(horizon/max(.03,m)),1.-smoothstep(m-.002,m+.001,horizon));
    col=mix(col,uHaze*vec3(.71,.78,.85),1.-smoothstep(low-.0015,low+.001,horizon));
    col=mix(uHaze,col,smoothstep(-.015,.033,horizon));
    col+=vec3(.056,.048,.049)*mist*exp(-abs(horizon-.039)*43.);
    if(horizon<low&&horizon>.006){
     vec2 p2=p/(.38+abs(horizon))*56.;
     vec2 jitter=hash(floor(p2)+3.)*vec2(.25,.17);
     vec2 q=fract(p2)-.36-jitter;
     float h=hash(floor(p2));
     float lights=step(.69+.106*ridge(p*2.),h)*(1.-smoothstep(.037,.204,length(q)));
     col+=vec3(.62,.34,.114)*lights*(.75+.14*sin(12.*h+uTime*.7))*(1.-uBlue*.82);
    }
  }
  if(dot(d,uRingDir)>.93)col=saturn(col,d);
  if(dot(d,uMoonDir)>.08)col=moon(col,d);
  col+=.038*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
 }
`
const waterVertex=`
 varying vec3 vWorld;
 void main(){
  vec4 q=modelMatrix*vec4(position,1.);vWorld=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
 }
`
const waterFragment=`
 uniform vec3 uHaze,uMoonDir,uComet;
 uniform float uTime,uBlue,uSlow,uFar,uCometPower,uTrain,uSignal,uGust;
 uniform vec2 uLampDir;
 varying vec3 vWorld;
 float hash(vec2 p){
  vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 p){
   vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),f.x),f.y);
 }
 float column(vec2 light, vec2 direction, vec2 pt, float wave){
   vec2 toLight=light-cameraPosition.xz;
   float ld=length(toLight);
   float along=dot(pt-cameraPosition.xz,toLight)/max(ld,.1);
   float diff=length(direction-toLight/max(ld,.1));
   return (1.-smoothstep(.00,.123,abs(diff+wave*.046)))*smoothstep(ld-43.,ld,along)*(1.-smoothstep(ld,ld+3.,along));
 }
 void main(){
  vec3 gaze=vWorld-cameraPosition;
  float dist=length(gaze);
  vec2 pt=vWorld.xz;
  vec2 dir=normalize(gaze.xz+vec2(.000002,.000001));
  float time=uTime*.44+.51*(uGust-.55);
  vec2 lane=vec2(dot(dir,vec2(-pt.y,pt.x)),length(gaze.xz));
  float chop=noise(vec2(pt.x*.73,pt.y*3.7)+vec2(time*.72,time));
  float irregular=noise(pt*vec2(.63,2.7)+vec2(3.2,-time*.7));
  float w=noise(pt*vec2(.25,1.8)+vec2(time,0.));
  float peak=sin(pt.y*18.+chop*5.+w*7.+time*3.+irregular);
  vec3 col=mix(vec3(.013,.063,.148),vec3(.096,.208,.37),.27+w*.4+chop*.22+peak*.105);
  col+=vec3(.08,.15,.2)*smoothstep(.82,1.,peak)*irregular;
  vec2 moon=normalize(uMoonDir.xz);
  float yaw=abs(distance(dir,moon)+(chop-.58)*.18);
  float reflection=pow(1.-smoothstep(0.,.23,yaw),2.);
  float fleck=smoothstep(.31,.82,irregular+.23*peak);
  col+=mix(vec3(.95,.793,.47),vec3(.41,.71,1.),uBlue)*reflection*(.18+fleck*.92)*(.77+.25*w);
  float lights=column(vec2(25,-81),dir,pt,chop-.5);
  lights+=column(vec2(3.3,-69.8),dir,pt,irregular-.5);
  lights+=column(vec2(-3.3,-61.3),dir,pt,chop-.5);
  lights+=column(vec2(-9,-58),dir,pt,w-.5);
  lights+=column(vec2(-14,-44),dir,pt,irregular-.5);
  lights+=column(vec2(10,-44),dir,pt,irregular-.5);
  lights+=column(vec2(uTrain-10.,-103),dir,pt,chop-.5);
  col+=vec3(.9,.463,.091)*min(lights,1.3)*(.08+fleck*.93)*(1.-.63*uBlue);
  col+=vec3(.12,.29,.42)*uCometPower*column(uComet.xz,dir,pt,w-.5)*fleck;
  vec2 wake=pt-vec2(25.,-81.);
  float reach=dot(wake,uLampDir);
  float width=abs(dot(wake,vec2(-uLampDir.y,uLampDir.x)))+.48*(w-.5);
  float corridor=(1.-smoothstep(.2,1.,width/(1.5+.165*max(0.,reach))))*smoothstep(1.,11.,reach)*(1.-smoothstep(54.,95.,reach));
  col+=vec3(1.,.755,.36)*corridor*(.11+fleck*.87)*(.34+.87*uSignal);
  float coast=326.+min(358.,max(0.,cameraPosition.y-4.)*8.2);
  col=mix(col,uHaze*vec3(.77,.88,.98),smoothstep(uFar*.29,coast*.71,dist)*.8);
  col=mix(col,uHaze,smoothstep(coast*.52,coast,dist));
  col+=(hash(gl_FragCoord.xy)-.5)*.028;
  gl_FragColor=vec4(col,1.);
 }
`
// Cross-section of a rotating Fresnel beam in the mist. The camera-facing section
// widens with distance from the lantern. Actual water illumination is computed above.
function lantern(u){
 const obj=new T.Mesh(new T.PlaneGeometry(1,1,18,1),shader(u,`
  uniform vec2 uLampDir;
  uniform float uSignal,uPitch;
  varying vec2 across;
  void main(){
   vec3 mouth=vec3(25.,13.28,-81.);
   vec3 dir=normalize(vec3(uLampDir.x,uPitch,uLampDir.y));
   vec3 side=normalize(cross(dir,cameraPosition-mouth)+vec3(0.,.0001,0.));
   float t=uv.x;
   vec3 pos=mouth+dir*(1.05+t*84.)+side*(uv.y-.5)*(1.46+t*18.4);
   across=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }
 `,`
  uniform float uTime,uSignal,uBlue;
  varying vec2 across;
  void main(){
   float x=across.x,r=abs(across.y-.5)*2.;
   float veil=.49*exp(-r*r*3.8)+.32*exp(-r*r*18.);
   float bands=.93+.062*cos(19.*r+12.*x)+.054*sin(x*46.-uTime*.3);
   float k=veil*(1.-smoothstep(.02,1.,x))*(1.-smoothstep(.76,1.,r))*bands;
   vec3 tint=mix(vec3(.99,.78,.43),vec3(.48,.74,.97),uBlue);
   gl_FragColor=vec4(tint,k*(.326+.38*uSignal));
  }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 obj.frustumCulled=false;obj.renderOrder=3
 return obj
}
function stars(u){
 const r=rng(1923,1001),a=[],b=[],g=new T.BufferGeometry()
 for(let i=0;i<2150;i++){
  const y=r()*.99+.009,phi=TAU*r(),k=Math.sqrt(1-y*y)
  a.push(k*Math.sin(phi)*520,y*520,k*Math.cos(phi)*520)
  b.push(r()*TAU,.79+Math.pow(r(),4)*3.72+(i%27===0?6.7:0),r())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('params',new T.Float32BufferAttribute(b,3))
 const m=shader(u,`
  uniform float uTime,uPixels,uReach,uMoonSize,uRingSize;
  uniform vec3 uMoonDir,uRingDir;
  attribute vec3 params;
  varying vec3 vInk;varying float vBright;
  void main(){
   vec3 d=normalize(position);
   vBright=(.55+.32*sin(uTime*(params.z+.35)+params.x)+uReach*.26)*smoothstep(.10,.24,d.y);
   vBright*=smoothstep(uMoonSize,1.10*uMoonSize,distance(d,uMoonDir))*smoothstep(uRingSize,uRingSize*2.,distance(d,uRingDir));
   vInk=mix(vec3(.75,.88,1.),vec3(1.,.75,.39),params.z);
   gl_PointSize=clamp(params.y*1.3*uPixels/800.,1.65,14.);
   vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
   gl_Position=p.xyww;
  }
 `,`
  varying vec3 vInk;varying float vBright;
  void main(){
   vec2 q=gl_PointCoord*2.-1.;
   float f=exp(-dot(q,q)*6.)+.61*exp(-abs(q.x*q.y)*53.)*max(0.,1.-length(q));
   gl_FragColor=vec4(vInk,f*vBright);
  }
 `,{depthWrite:false,transparent:true,blending:T.AdditiveBlending})
 const obj=new T.Points(g,m);obj.renderOrder=-12;obj.frustumCulled=false;return obj
}
export class Sky{
 constructor(scene,u){
  this.shell=new T.Mesh(new T.SphereGeometry(480,48,28),shader(u,skyVertex,atmosphere,{side:T.BackSide,depthWrite:false,depthTest:false}))
  this.shell.renderOrder=-22;this.shell.frustumCulled=false
  this.water=new T.Mesh(new T.PlaneGeometry(1760,1760),shader(u,waterVertex,waterFragment))
  this.water.rotation.x=-Math.PI/2;this.water.renderOrder=2
  u.uPitch={value:-.135}
  this.lantern=lantern(u);scene.add(this.lantern)
  this.stars=stars(u)
  scene.add(this.shell,this.stars,this.water)
 }
 update(world,u){
  const eye=world.eye,moon=world.get('moon'),saturn=world.get('saturn')
  this.shell.position.copy(eye.pos);this.stars.position.copy(eye.pos)
  this.water.position.set(eye.pos.x,0,eye.pos.z)
  u.uMoonDir.value.copy(moon.direction);u.uRingDir.value.copy(saturn.direction)
  const port=world.harbour
  u.uPitch.value=-.135+port.beam*(port.slope+.135)
  this.lantern.visible=eye.pos.distanceTo(port.get('signal').pos)<u.uFar.value*.79
  u.uTilt.value=saturn.tilt;u.uBelt.value=saturn.belt
  u.uOpen.value=moon.open;u.uWave.value=saturn.wave;u.uRingPhase.value=saturn.rotation
  u.uMoonSize.value=moon.radius/moon.pos.distanceTo(eye.pos)
  u.uRingSize.value=17.5/saturn.pos.distanceTo(eye.pos)
  u.uReach.value=clamp((eye.pitch-.24)*1.4)
  u.uHaze.value.set(.108+moon.energy*.028,.188+moon.energy*.073,.336+moon.energy*.126).multiplyScalar(1+(port.haze-.14)*.43)
 }
}
