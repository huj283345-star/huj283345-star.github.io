import {dais as meridian} from './armillary.js'
import {Pen,ink,brass,metal,cream,warm,tint} from './paint.js'
import {TAU,height,surface,road,rng,TRACK_Y,TRACK_Z} from './geography.js'

const white=0xffffff, slate=0x354a6c, ash=0x5f7391,night=0x101a2e,midnight=0x122345
const pi=Math.PI, sin=Math.sin, cos=Math.cos
const tower=(p,x,y,z,r,R,h,color,type=0,n=12)=>p.spindle(x,y,z,r,R,h,color,type,n,true,pi/n)
function pane(p,x,y,z,w,h,color,type){
 p.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,type)
}
function roundWindow(p,x,y,z,r){
 const points=(angle,xr,yr)=>[x+xr*cos(angle),y+yr*sin(angle),z+.005]
 for(let i=0;i<16;i++)p.tri([x,y,z],points(i*pi/8,r,r),points((i+1)*pi/8,r,r),warm,6)
 p.arc(a=>points(a,r,r),0,TAU,16,r*.105,brass,8)
 p.box(x,y,z+.017,r*.12,2*r,.07,ink);p.box(x,y,z+.017,2*r,r*.12,.07,ink)
 p.halo(x,y,z+.14,r*5,0xffac3b,.42)
}
function house(p,o,detail){
 const {w,d,h,style=0,roof=0}=o
 const x=w*.5,z=d*.5,peak=[1.64,2.1,1][roof],a=h+peak
 const facade=[.97,1.04,.98,1.1][style]
 p.box(0,-.79,0,w+.16,1.7,d+.16,0xa0a5bc,2,3.15)
 p.box(0,h*.5,0,w,h,d,style===1?0xd1d4e8:0x98a3c7,2,5)
 // Main wall and side bays occupy different depths.
 pane(p,0,.018,z+.014,w-.04,h-.03,[facade,facade,facade],10+style)
 const nw=style===1?3:4
 if(p.silhouette){
  for(const side of [-1,1]){
   const u=side*(x+.035)
   for(const j of [-1,1]){
    const v=j*d*.215
    p.quad([u,h*.53,v-.51],[u,h*.53,v+.51],[u,h*.77,v+.51],[u,h*.77,v-.51],warm,6)
   }
   pane(p,.22*side*w,h*.55,-z-.04,1,1.4,side===-1?warm:night,side===-1?6:0)
  }
 }else for(const side of [-1,1]){
  const u=x*side
  p.box(u,h*.5,z+.045,.18,h,.16,midnight)
  p.box(u,h*.5,-z,.18,h,.16,midnight)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   const v=(-.215+.43*j)*d,b=h*(.23+.51*k),ww=.92,hh=h*.235
   p.box(u+side*.028,b,v,.07,hh+.21,ww+.23,ink)
   p.box(u+side*.073,b,v,.05,hh,ww,((style+k+j+side*2)%3===0)?0x233a53:0xeeb361,((style+k+j+side*2)%3===0)?0:6)
   if(detail){
    p.box(u+side*.13,b,v,.07,hh,.05,ink);p.box(u+side*.13,b+.14,v,.07,.058,ww+.075,ink)
    p.box(u+side*.12,b-hh/2-.055,v,.23,.12,ww+.31,slate)
   }
  }
  for(let j=0;j<2;j++){
   const v=(-.22+j*.44)*w
   p.box(v,h*.7,-z-.03,1.13,1.55,.082,ink)
   p.box(v,h*.7,-z-.084,.96,1.38,.05,j===style%2?0xffc575:0x374663,j===style%2?6:0)
   if(detail)p.box(v,h*.7,-z-.115,.06,1.39,.04,ink)
  }
 }
 const eave=.34
 const W=x+eave,D=z+eave
 const A=[-W,h,D],B=[W,h,D],C=[W,h,-D],F=[-W,h,-D]
 const ridge=roof===1?0:W*(roof===2?.68:.86)
 const L=[-ridge,a,0],R=[ridge,a,0]
 const roofcol=roof===0?0xdde6fc:roof===1?0x9da9cd:0xaebfdc
 if(roof===1){
  const near=[0,a,D],far=[0,a,-D]
  p.tri([-x,h-.025,z],[x,h-.025,z],[0,a,z],0x8795b2,2)
  p.tri([x,h,-z],[-x,h,-z],[0,a,-z],0x8a92ab,2)
  p.quad(A,F,far,near,roofcol,4,[0,0,2,0,2,1,0,1]);p.quad(B,C,far,near,roofcol,4,[0,0,2,0,2,1,0,1])
  if(!p.silhouette){p.rod(near,far,.12,slate);p.rod(A,near,.105,ash);p.rod(B,near,.105,ash)}
  if(detail)roundWindow(p,0,h+.77,z+.015,.45)
 }else{
  const uv=[0,0,w*.4,0,w*.37,.94,.1,.94]
  p.quad(A,B,R,L,roofcol,4,uv);p.quad(F,C,R,L,roofcol,4,uv)
  p.tri(A,L,F,roofcol,4);p.tri(B,C,R,roofcol,4)
  if(!p.silhouette)p.rod(L,R,.126,slate)
  if(detail){
   p.rod(A,L,.084,slate);p.rod(B,R,.084,slate);p.rod(C,R,.084,slate);p.rod(F,L,.084,slate)
  }
 }
 if(p.silhouette)return
 p.box(0,h-.01,0,w+.74,.19,d+.74,0x192846)
 if(!detail)return
 p.box(0,h-.18,z+.13,w+.38,.14,.32,slate)
 p.box(0,h*.54,z+.095,w+.14,.1,.2,0x223252)
 p.box(0,.05,z+.2,w*.87,.14,.5,0x596887)
 for(let j=1;j<nw;j++){
  const u=-x+j*w/nw
  p.box(u,h*.76,z+.046,.1,h*.42,.115,style===1?0x5e708c:0x243650)
 }
 for(let j=0;j<3;j++){
  const u=w*(j-1)*.31
  p.halo(u,h*.285,z+.23,3.1,0xff9e41,style===1&&j===1?.06:.17)
 }
 if(style===2||style===3){
  const u=style===2?-w*.125:0,len=style===2?w*.75:w+.2,b=h*.515
  const count=style===2?15:1
  for(let j=0;j<count;j++){
   const U=u-len/2+j*len/count,V=U+len/count
   p.quad([U,b-.38,z+.93],[V,b-.38,z+.93],[V,b,z],[U,b,z],style===2?(j%2===0?0x293959:0xae8e5d):white,style===2?0:4)
   p.box((U+V)*.5,b-.46,z+.92,V-U,.18,.04,style===2&&j%2?0xb78d51:0x192e4b)
  }
 }else{
  p.rod([-x+.62,h*.5,z],[-x+.62,h*.5,z+1.1],.043,brass,8)
  p.box(-x+.62,h*.5-.48,z+.72,.18,.85,.67,midnight)
  p.box(-x+.62,h*.5-.12,z+.72,.19,.045,.7,brass,8)
  p.box(-x+.62,h*.5-.87,z+.72,.19,.055,.7,brass,8)
  for(const side of [-1,1])p.rod([-x+.62+side*.1,h*.5-.48,z+.52],[-x+.62+side*.1,h*.5-.48,z+.92],.035,brass,8)
 }
 const chimneyX=-x*.52,chimneyZ=-z*.4
 p.box(chimneyX,h+peak*.59,chimneyZ,.67,peak+1.18,.68,0x7e87a0,2,1.8)
 p.box(chimneyX,h+peak*1.09+.62,chimneyZ,.84,.23,.91,0x39465f)
}

function lamp(p,o){
 const h=o.h||3.6
 if(p.silhouette){
  p.rod([0,0,0],[0,h,0],.1,ink,0,3)
  p.box(0,h-.32,.72,.43,.53,.43,warm,5)
  return
 }
 const pieces=[
 [-.2,.22,.2,.45,ink],[.19,.22,.16,.09,brass],[.28,.17,.1,.37,metal],
 [.62,.122,.115,.08,brass],[.7,.092,.063,h-.98,metal],[h-.32,.114,.112,.1,brass],
 [h-.22,.12,.068,.55,ink],[h+.34,.12,.015,.25,brass]]
 for(const [y,r,s,len,c] of pieces)tower(p,0,y,0,r,s,len,c,8,8)
 p.rod([0,h+.25,0],[0,h+.25,.81],.052,ink,8,7)
 p.arc(t=>[0,h-.44+.69*sin(t),.65*(1-cos(t))],0,pi*.5,9,.026,brass,8)
 p.arc(t=>[0,h+.27+.19*sin(t),.39+.22*cos(t)],0,TAU,12,.016,metal)
 p.arc(t=>[0,h-.11+.216*sin(t),.34+.216*cos(t)],-pi*.74,pi*.87,13,.017,brass,8)
 p.ball(0,h+.252,.822,.062,.065,.082,brass,8,7,4)
 p.ball(0,h+.561,0,.081,.081,.081,brass,8,8,5)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  p.rod([.114*cos(a),.43,.114*sin(a)],[.064*cos(a),h-.38,.064*sin(a)],.012,0x375375,8,4)
 }
 p.rod([0,h+.25,.725],[0,h+.08,.725],.026,brass)
 const z=.725
 tower(p,0,h-.04,z,.302,.06,.16,ink,8,6)
 tower(p,0,h-.065,z,.313,.313,.044,brass,8,6)
 tower(p,0,h-.57,z,.163,.245,.507,0xffe8ad,5,6)
 for(let i=0;i<6;i++){
  const a=i*TAU/6+pi/6,x=cos(a),v=sin(a)
  p.rod([x*.172,h-.57,z+v*.172],[x*.254,h-.057,z+v*.254],.018,ink)
 }
 tower(p,0,h-.633,z,.094,.222,.094,ink,8,6)
 tower(p,0,h-.771,z,0,.072,.145,brass,8,6)
 p.halo(0,h-.32,z,3.72,0xffa742,.81)
 p.halo(0,h-.32,z,1.25,0xffce68,.65,2)
}
function tree(p,o){
 const h=o.h,k=o.k||0,w=h*[.29,.668,.59][k],col=[.88+.08*sin(o.x),.95,1]
 const base=o.y>0?-.18:0
 // Two interlocking leaf crowns retain volume when seen from above, with a separate solid trunk.
 const a=o.x*.107
 for(let b=0;b<2;b++){
  const rot=a+b*pi*.5,q=w*(b?.43:.51),x=q*cos(rot),z=q*sin(rot),s=b?.89:1
  p.quad([-x,base,-z],[x,base,z],[x,h*s,z],[-x,h*s,-z],col,15+k)
 }
 if(p.silhouette)return
 if(k===0)tower(p,0,-.47,0,.14,.02,h*.69,ink,0,5)
 else {
  tower(p,0,-.56,0,h*.021,.09,h*.56,night,7,6)
  for(let j=0;j<4;j++){
   const s=j%2?1:-1,rot=a+(j>1?.5*pi:0),dx=w*s*cos(rot),dz=w*s*sin(rot)
   const a1=[0,h*(.31+j*.036),0],b1=[dx*.073,h*(.416+j*.034),dz*.073],c1=[dx*.224,h*(.57+j*.046),dz*.224]
   p.rod(a1,b1,h*.008,night,7,5,.045)
   p.rod(b1,c1,.046,night,7,5,.012)
  }
 }
}
function bench(p){
 for(const x of [-.86,.86]){
  for(const z of [-.21,.21])p.box(x,.23,z,.08,.6,.07,ink)
  p.rod([x,.4,-.22],[x,1.03,-.32],.05,metal)
  p.box(x,.68,0,.07,.06,.61,brass);p.box(x,.56,.24,.059,.24,.059,metal)
 }
 for(let i=0;i<3;i++){
  p.box(0,.487,i*.172-.174,2.26,.08,.154,0x704f3d,7)
  p.box(0,.663+i*.147,-.252-i*.023,2.26,.121,.074,0x745242,7)
 }
}
function clock(p){
 const base=2.14
 p.box(0,3.04,0,4.26,8.2,4.26,0xc7cff1,2)
 for(let n=0;n<4;n++){
  const u=cos(n*pi*.5),v=sin(n*pi*.5),face=(x,y,z)=>[u*x+v*z,y,u*z-v*x]
  for(const side of [-1,1]){
   p.rod(face(side*1.86,-.2,base),face(side*1.86,7.1,base),.157,slate,0,6)
   const x=side*.704
   p.quad(face(x-.36,3.56,base),face(x+.36,3.56,base),face(x+.36,5.86,base),face(x-.36,5.86,base),warm,6)
   for(let i=0;i<5;i++)p.rod(face(x-.38,3.62+i*.55,2.18),face(x+.38,3.62+i*.55,2.18),.037,ink)
   for(let k=-1;k<2;k++)p.rod(face(x+k*.36,3.56,2.18),face(x+k*.36,5.86,2.18),k?.065:.028,k?metal:ink,8,6)
   p.arc(a=>face(x+.36*cos(a),5.87+.41*sin(a),2.18),0,pi,12,.061,brass,8)
   for(let j=0;j<8;j++)p.tri(face(x,5.86,2.15),face(x+.36*cos(j*pi/8),5.86+.4*sin(j*pi/8),2.15),face(x+.36*cos((j+1)*pi/8),5.86+.4*sin((j+1)*pi/8),2.15),0xffcc73,5)
   p.rod(face(1.02*side,.17,2.18),face(1.02*side,2.19,2.18),.146,slate,0,8)
   const k=side>.1?1:0
   p.quad(face(k-.99,.1,base),face(k-.02,.1,base),face(k-.02,2.2,base),face(k-.99,2.2,base),0x624635,7)
   p.quad(face(k-.87,.91,2.16),face(k-.13,.91,2.16),face(k-.13,2.01,2.16),face(k-.87,2.01,2.16),0xd79654,6)
   for(let j=0;j<3;j++)p.rod(face(k-.26-j*.238,.91,2.18),face(k-.26-j*.238,2.04,2.18),.018,ink)
   for(let j=0;j<3;j++)p.rod(face(k-.87,1.12+j*.33,2.18),face(k-.13,1.12+j*.33,2.18),.018,ink)
   p.ball(...face(side*.17,.795,2.203),.062,.062,.062,brass,8,6,4)
  }
  for(let i=0;i<12;i++){
   const pt=k=>face(.96*cos(k*pi/12),2.17+.87*sin(k*pi/12),2.149)
   p.tri(face(0,2.19,2.149),pt(i),pt(i+1),0xe9b663,5)
   if(!(i%2))p.rod(face(0,2.19,2.17),pt(i),.026,ink)
  }
  p.arc(a=>face(1.04*cos(a),2.17+.95*sin(a),2.18),0,pi,21,.12,slate)
  p.rod(face(-1.18,2.17,2.18),face(1.18,2.17,2.18),.073,metal,8)
  p.halo(...face(0,2.35,2.32),3.1,0xff9c36,.34)
  const z=1.97
  p.quad(face(-1.34,7.77,z),face(1.34,7.77,z),face(1.34,10.45,z),face(-1.34,10.45,z),white,19)
  p.arc(a=>face(1.365*cos(a),9.11+1.365*sin(a),z),0,TAU,36,.082,brass,8)
  p.arc(a=>face(1.57*cos(a),9.11+1.57*sin(a),z-.018),0,TAU,46,.04,metal,8)
  for(let i=0;i<4;i++){
   const a=i*TAU/4+.7854
   p.ball(...face(1.93*cos(a),9.11+1.93*sin(a),z),.123,.123,.124,brass,8,7,4)
  }
  p.halo(...face(0,9.11,2.15),4.8,0xfab557,.28)
 }
 for(const [y,w,h,c] of [[.13,4.83,.28,slate],[.33,4.54,.16,metal],[3.29,4.71,.16,metal],[3.42,4.62,.1,brass],[6.71,4.43,.29,slate],[6.94,4.62,.12,brass],[7.36,4.81,.093,brass],[7.52,4.33,.21,metal]])p.box(0,y,0,w,h,w,c,8)
 p.box(0,7.15,0,4.9,.38,4.9,slate)
 p.box(0,9.1,0,3.81,3.6,3.81,0xbdc4de,2)
 for(let i=0;i<3;i++)p.box(0,10.76+i*.13,0,4.15+i*.24,.142,4.15+i*.24,i===1?brass:midnight)
 tower(p,0,11.1,0,3.42,.18,3.85,0xc8cae5,4,4)
 tower(p,0,14.95,0,.12,.06,1.58,brass,8)
 p.ball(0,15.3,0,.27,.27,.27,brass,8)
 p.rod([-.57,16,0],[.57,16,0],.042,brass,8)
 p.tri([-.35,16,0],[-.91,16.38,0],[-.91,15.81,0],0xcf7333)
 p.halo(0,16.54,0,1.65,0xffdb72,.9,2)
}
function dome(p){
 const rad=5.38
 tower(p,0,-2.8,0,5.8,5.8,3.5,0xbac4dc,2,32)
 tower(p,0,.65,0,rad,rad,5.35,0xd8e1f8,2,32)
 for(let j=0;j<16;j++){
  const a=j*TAU/16,u=cos(a),v=sin(a)
  const q=(x,y,z=5.4)=>[u*z-v*x,y,v*z+u*x]
  p.rod(q(.89,.44,5.29),q(.89,5.85,5.29),.197,0x697997,0,8)
  p.quad(q(-.46,1.91),q(.46,1.91),q(.46,4.3),q(-.46,4.3),j%4===1?0x233451:warm,j%4===1?0:6)
  p.rod(q(0,1.91,5.48),q(0,4.41,5.48),.045,metal)
  for(const y of [1.95,3.55,4.34])p.rod(q(-.53,y,5.48),q(.53,y,5.48),.04,metal)
  p.arc(t=>q(.46*cos(t),4.34+.44*sin(t),5.41),0,pi,9,.06,brass)
  for(let k of [-1,1]){
   p.rod(q(k*.497,1.9,5.44),q(k*.497,4.32,5.44),.061,ink)
   p.rod(q(k*.228,1.9,5.444),q(k*.228,4.32,5.444),.022,metal)
  }
  for(let k=0;k<7;k++)p.tri(q(0,4.34),q(.42*cos(k*pi/7),4.34+.42*sin(k*pi/7)),q(.42*cos((k+1)*pi/7),4.34+.42*sin((k+1)*pi/7)),j%4===1?ink:0xeab371,j%4===1?0:5)
  if(j===9||j===10){
   p.quad(q(-.61,.42,5.43),q(.61,.42,5.43),q(.61,2.23,5.43),q(-.61,2.23,5.43),0x5a413a,7)
   p.rod(q(0,.48,5.48),q(0,2.23,5.48),.057,metal)
   p.ball(...q(.134,1.34,5.472),.081,.081,.081,brass,8,8,4)
  }
  if(j%2)p.halo(...q(0,3.4,5.57),3.5,0xff983b,.23)
 }
 for(const [y,r,s,c] of [[.5,5.76,.19,slate],[5.54,5.57,.23,metal],[5.77,5.83,.19,brass],[6,5.62,.55,0x19344a],[6.55,5.43,.19,brass]])tower(p,0,y,0,r,r,s,c,8,40)
 for(let i=0;i<10;i++){
  const a=i*pi/20,b=(i+1)*pi/20
  tower(p,0,6.72+sin(a)*5.25,0,5.32*cos(a),5.32*cos(b),(sin(b)-sin(a))*5.25,0x305172,8,36)
 }
 for(let i=0;i<20;i++){
  const a=i*TAU/20
  p.arc(t=>[cos(a)*cos(t)*5.35,6.72+sin(t)*5.3,sin(a)*cos(t)*5.35],0,pi/2,12,.05,i%5===0?brass:0x142539,8)
 }
 for(const a of [.23,.68,1.06]){
  p.arc(t=>[cos(t)*cos(a)*5.331,6.72+sin(a)*5.26,sin(t)*cos(a)*5.331],0,TAU,52,.038,0x776341,8)
 }
 for(let i=0;i<40;i++){
  const a=i*TAU/40,x=5.73*cos(a),z=5.73*sin(a)
  p.rod([x,5.86,z],[x,6.66,z],.027,metal,8)
  if(i%5===0)p.ball(x,6.68,z,.072,.072,.072,brass,8)
 }
 p.arc(t=>[5.73*cos(t),6.66,5.73*sin(t)],0,TAU,46,.044,brass,8)
 p.rod([-2.95,9.95,-1.1],[-6.8,12.9,-3.42],.72,0x232e43,8,15,.59)
 p.rod([-5.95,12.25,-2.93],[-6.5,12.66,-3.21],.69,brass,8,15)
 p.rod([-6.64,12.78,-3.32],[-6.95,13.01,-3.51],.76,brass,8,15)
 p.ball(-6.98,13.05,-3.51,.58,.62,.59,0x5c8cb7,8)
 tower(p,0,11.9,0,.26,.08,1.8,brass,8)
 p.ball(0,13.68,0,.25,.25,.25,warm,5)
 p.halo(0,13.69,0,3.4,0xfaca84,1,2)
}
function lighthouse(p){
 tower(p,0,-2.7,0,6.8,4.78,2.73,0x899fbd,2,20)
 tower(p,0,0,0,2.45,1.38,10.65,0xeae8e3,2,16)
 for(const y of [1,4.9,9.1]){
  const r=2.49-y*.1
  tower(p,0,y,0,r,r-.08,.88,0x824943,7,16)
  p.box(0,y+.4,r,.45,.66,.11,cream,5)
 }
 tower(p,0,10.6,0,1.45,2.01,.56,metal,8,18)
 tower(p,0,11.16,0,1.27,1.27,2.1,0xffe69b,5,14)
 for(let i=0;i<10;i++){
  const a=i*TAU/10
  tower(p,1.25*cos(a),11.1,1.25*sin(a),.11,.11,2.35,ink,8,6)
 }
 tower(p,0,13.3,0,1.91,.09,1.21,0x8c5541,8)
 tower(p,0,14.5,0,.092,.022,1.45,brass,8)
 p.halo(0,12,1.39,13,0xffb456,1.1,2)
}
function scope(p){
 for(let j=0;j<3;j++)p.rod([.76*cos(j*TAU/3),-.14,.76*sin(j*TAU/3)],[0,1.57,0],.065,brass,8,6,.08)
 const f=t=>[0,1.65-t*.5,t]
 p.ball(0,1.49,0,.19,.19,.19,brass,8)
 p.rod(f(.69),f(-1.11),.089,0xbc8a49,8,14,.19)
 for(const t of [.67,.18,-.31,-.92])p.rod(f(t),f(t-.092),.165-t*.057,0x34415c,8,14)
 p.ball(...f(-1.11),.17,.17,.17,0x48638e,8)
}
function fountain(p){
 for(const [r,y,h] of [[1.49,0,.21],[1.27,.2,.46],[1.13,.66,.04]])tower(p,0,y,0,r,r,h,y>.6?0x71a6c1:0x425276,8,18)
 tower(p,0,.68,0,.32,.14,1.5,slate,8)
 p.ball(0,2.22,0,.51,.51,.51,0xbc9052,8)
 for(let i=0;i<3;i++){
  p.arc(a=>[.81*cos(a),2.25+.81*sin(a)*cos(i*1.05),.81*sin(a)*sin(i*1.05)],0,TAU,26,.024,cream,8)
 }
 p.halo(0,2.22,.55,2.1,0xffbe4e,.65)
}
function boat(p,o){
 const f=o.size||1
 for(const side of [-1,1]){
  p.quad([side*.42*f,0,-1.55*f],[side*.42*f,0,1.53*f],[side*.75*f,.55,1.8*f],[side*.75*f,.55,-1.85*f],0x663e30,7)
  p.tri([side*.75*f,.55,1.8*f],[0,.87,2.63*f],[side*.42*f,0,1.53*f],brass,7)
  p.rod([side*.75*f,.55,1.8*f],[side*.75*f,.55,-1.85*f],.05,brass)
  p.rod([side*.75*f,.55,1.8*f],[0,.87,2.63*f],.046,brass)
 }
 p.box(0,.27,0,.95*f,.29,3.4*f,ink)
 p.box(0,.74,-.74,.87*f,.63,1.1*f,0x674f43,7)
 p.box(0,.98,-.74,.89*f,.29,1.16*f,0xffca55,5);p.box(0,1.17,-.74,1.03*f,.13,1.34*f,ink)
 tower(p,0,.29,.38,.062,.038,5.06*f,brass,8,6)
 p.rod([0,.86,2.55*f],[0,5.2*f,.38],.016,0x58677d)
 p.tri([0,5.2*f,.38],[0,4.79*f,.38],[0,5*f,-.9],0xb85639)
 if(!p.bare){
  for(const side of [-1,1]){
   const x=side*.704*f
   p.rod([x,.49,-1.8*f],[x,.49,1.78*f],.025,0xd6a568,8)
   p.rod([x,.49,1.78*f],[0,.796,2.61*f],.024,0xd6a568,8)
   p.rod([side*.48*f,.56,-1.55*f],[0,4.97*f,.38],.011,0xa39b92)
   p.rod([side*.45*f,.85,-.78],[side*.45*f,1.16,-.78],.026,ink)
   p.rod([side*.4*f,.85,-1.34],[side*.4*f,1.16,-1.34],.022,ink)
  }
  p.quad([-.42*f,0,-1.55*f],[.42*f,0,-1.55*f],[.75*f,.55,-1.85*f],[-.75*f,.55,-1.85*f],0x573831,7)
  p.rod([0,1.59,.38],[0,1.49,-1.8*f],.036,brass,8)
  p.rod([0,1.64,.38],[0,1.6,-1.7*f],.074,0xcdb79f,2,7)
  p.rod([0,1.59,-1.72*f],[0,4.92*f,.38],.01,0x877c77)
  p.ball(0,5.22*f,.38,.072,.076,.072,warm,5,6,4)
  p.halo(0,5.24*f,.38,1.78,0xfabd64,.72)
 }
 p.halo(0,1,0,3.7,0xffa327,.88)
}
const constructors={meridian,house,lamp,tree,bench,boat,clock,dome,lighthouse,scope,fountain}
export function addFeature(p,o,detail=false){
 p.frame(o.x,o.y,o.z,o.a)
 constructors[o.type]?.(p,o,detail);p.frame()
}
export function lightFor(o){
 if(o.type!=='lamp')return null
 return [o.x+.72*sin(o.a),o.y+o.h-.58,o.z+.72*cos(o.a),1.78]
}
