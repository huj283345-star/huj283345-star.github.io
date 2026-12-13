// Perspective-correct software rasterisation for browsers without WebGL 2.
// The renderer accepts the same Pen data as the primary renderer. A depth buffer
// keeps a roof in front of a tree even when the eye is crossing the ridge.
import {Pen,rgb} from './paint.js'
import {clamp,TAU} from './geography.js'
const {min,max,floor,sin,cos,hypot,sqrt,abs}=Math
export const pixels=(img,w,h,x=0,y=0,sw=img.width,sh=img.height)=>{
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,x,y,sw,sh,0,0,w,h)
 return {pixels:ctx.getImageData(0,0,w,h).data,w,h,img}
}
export class ProofPen extends Pen{
 constructor(){super();this.bare=false}
 spindle(x,y,z,a,b,h,color,k,n=9,caps,phase){
  if(max(a,b)<.06)return
  super.spindle(x,y,z,a,b,h,color,k,min(n,a>1?14:6),caps,phase)
 }
 rod(a,b,r,col,k,n=5,v){
  if(r<(this.bare?.11:.043))return
  super.rod(a,b,r,col,k,min(n,r>.38?8:3),v)
 }
 box(x,y,z,w,h,d,col,k,unit){
  if(this.bare&&w<.21&&h<.16&&d<.15)return
  super.box(x,y,z,w,h,d,col,k,unit)
 }
 ball(x,y,z,r,w,h,col,k,n=9,m=5){
  if(r<.08)return
  super.ball(x,y,z,r,w,h,col,k,min(7,n),min(5,m))
 }
 finish(){
  if(!this.index.length)return null
  const n=this.p.length/3,vertex=new Float32Array(n*5),length=this.index.length/3,faces=new Float32Array(length*8)
  let x0=1e8,y0=1e8,z0=1e8,x1=-1e8,y1=-1e8,z1=-1e8
  for(let i=0;i<n;i++){
   const x=this.p[i*3],y=this.p[i*3+1],z=this.p[i*3+2]
   x0=min(x0,x);y0=min(y0,y);z0=min(z0,z);x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)
   vertex[i*5]=x;vertex[i*5+1]=y;vertex[i*5+2]=z
   vertex[i*5+3]=this.uv[i*2];vertex[i*5+4]=this.uv[i*2+1]
  }
  for(let i=0;i<length;i++){
   const a=this.index[i*3],b=this.index[i*3+1],c=this.index[i*3+2]
   const t=a*4,k=this.tone[t+3]
   const j=i*8
   faces[j]=a*5;faces[j+1]=b*5;faces[j+2]=c*5;faces[j+3]=k
   const l=k===5||k===6||k===18?1:k>8?.99:k===1?1.04:.84
   faces[j+4]=this.tone[t]*l;faces[j+5]=this.tone[t+1]*l;faces[j+6]=this.tone[t+2]*l
   faces[j+7]=(this.p[a*3+1]+this.p[b*3+1]+this.p[c*3+1])/3
  }
  return {vertex,faces,xyz:new Float32Array(n*5),glow:this.glow,x:(x0+x1)*.5,y:(y0+y1)*.5,z:(z0+z1)*.5,r:hypot(x1-x0,y1-y0,z1-z0)*.5+.3}
 }
}

export class Plate{
 constructor(canvas,plates){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,desynchronized:true})
  this.plates=plates
  this.scratch=new Float32Array(25);this.halos=[]
 }
 resize(w,h){
  this.w=this.canvas.width=w;this.h=this.canvas.height=h
  this.pic=this.ctx.createImageData(w,h);this.p=this.pic.data;this.z=new Float32Array(w*h)
 }
 begin(night,fov){
  const {yaw,pitch,pos}=night.eye
  this.pos=pos;this.yaw=yaw;this.cp=cos(pitch);this.sp=sin(pitch);this.cy=cos(yaw);this.sy=sin(yaw)
  this.f=this.h*.5/Math.tan(fov*Math.PI/360)
  this.halos.length=0;this.echo=night.harbour?.echo??-1;this.blue=night.get('moon').energy
  this.z.fill(0)
 }
 glow(x,y,r,hex,a){
  if(x+r<0||y+r<0||x-r>this.w||y-r>this.h)return
  const [rr,gg,bb]=rgb(hex),ctx=this.ctx
  const c='rgba('+[rr,gg,bb].map(v=>clamp(Math.floor(v*255),0,255)).join(',')+','
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c+clamp(a)+')');g.addColorStop(.12,c+clamp(a*.5)+')')
  g.addColorStop(.46,c+clamp(a*.12)+')');g.addColorStop(1,c+'0)')
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalCompositeOperation='source-over'
 }
 // The camera can be transformed into the moving object's local coordinate system.
 block(block,tx=0,ty=0,tz=0,angle=0){
  if(!block)return
  const {vertex,faces,xyz,glow}=block
  const sx=sin(angle),cx=cos(angle),sy=sin(this.yaw+angle),cy=cos(this.yaw+angle),cp=this.cp,sp=this.sp
  const a=this.pos.x-tx,b=this.pos.z-tz,ox=a*cx-b*sx,oz=a*sx+b*cx,oy=this.pos.y-ty
  const dx=block.x-ox,dy=block.y-oy,dz=block.z-oz
  const r=block.r,l=dx*sy-dz*cy,depth=l*cp+dy*sp
  const w=this.w,h=this.h,hw=w*.5,hh=h*.5,f=this.f
  if(depth+r<.05||hypot(dx,dy,dz)>173+r||abs(dx*cy+dz*sy)>depth*hw/f+r*hypot(1,hw/f)||abs(dy*cp-l*sp)>depth*hh/f+r*hypot(1,hh/f))return
  for(let i=0;i<vertex.length;i+=5){
   const x=vertex[i]-ox,y=vertex[i+1]-oy,z=vertex[i+2]-oz,t=x*sy-z*cy
   xyz[i]=(x*cy+z*sy)*f;xyz[i+1]=(t*sp-y*cp)*f;xyz[i+2]=t*cp+y*sp
   xyz[i+3]=vertex[i+3];xyz[i+4]=vertex[i+4]
  }
  for(let i=0;i<faces.length;i+=8){
   const u=faces[i],v=faces[i+1],k=faces[i+2]
   const ma=max(xyz[u+2],xyz[v+2],xyz[k+2])
   if(ma<.082||min(xyz[u+2],xyz[v+2],xyz[k+2])>175)continue
   if(xyz[u+2]<.082||xyz[v+2]<.082||xyz[k+2]<.082)this.clip(xyz,faces,i)
   else this.raster(xyz,u,v,k,faces,i)
  }
  for(const row of glow){
   const x=row[0]-ox,y=row[1]-oy,z=row[2]-oz,t=x*sy-z*cy,dist=t*cp+y*sp
   if(dist<.37||dist>112)continue
   const u=hw+(x*cy+z*sy)*f/dist,v=hh+(t*sp-y*cp)*f/dist
   if(u<0||v<0||u>w-1||v>h-1)continue
   this.halos.push({u,v,dist,row})
  }
 }
 clip(vertices,faces,i){
  const out=this.scratch
  let j=0
  for(let q=0;q<3;q++){
   const a=faces[i+q],b=faces[i+(q+1)%3],z1=vertices[a+2],z2=vertices[b+2]
   if(z1>=.082)for(let k=0;k<5;k++)out[j++]=vertices[a+k]
   if((z1>=.082)!==(z2>=.082)){
    const f=(.082-z1)/(z2-z1)
    for(let k=0;k<5;k++)out[j++]=vertices[a+k]+(vertices[b+k]-vertices[a+k])*f
   }
  }
  if(j>=15)this.raster(out,0,5,10,faces,i)
  if(j===20)this.raster(out,0,10,15,faces,i)
 }
 raster(v,i,j,k,face,m){
  const w=this.w,h=this.h,hw=w*.5,hh=h*.5
  const za=1/v[i+2],zb=1/v[j+2],zc=1/v[k+2]
  const ax=v[i]*za+hw,bx=v[j]*zb+hw,cx=v[k]*zc+hw
  const ay=v[i+1]*za+hh,by=v[j+1]*zb+hh,cy=v[k+1]*zc+hh
  const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
  if(x1<x0)return
  const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)))
  if(y1<y0)return
  const denom=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(abs(denom)<.029)return
  const dua=(by-cy)/denom,dva=(cx-bx)/denom,dub=(cy-ay)/denom,dvb=(ax-cx)/denom
  const ua=v[i+3]*za,va=v[i+4]*za,ub=v[j+3]*zb,vb=v[j+4]*zb,uc=v[k+3]*zc,vc=v[k+4]*zc
  const type=face[m+3],tile=this.plates[type]
  const emit=type===5||type===6||type===18,wood=type===7||type===8
  const b=this.blue,r=face[m+4]*(emit?1.08-b*.68:1-b*.094),g=face[m+5]*(emit?1.02-b*.17:1+b*.12),blue=face[m+6]*(1+(emit?.42:.19)*b)
  let flash=0
  if(this.echo>=0&&(type===5||type===6||type===19||(type>=10&&type<=13))){
   const d=(v[i+2]+v[j+2]+v[k+2])/3,off=(v[i]+v[j]+v[k])/(3*this.f)
   const x=this.pos.x+off*this.cy+d*this.sy+5.92,z=this.pos.z+off*this.sy-d*this.cy+26.95
   const age=this.echo-.066*hypot(x,z)
   flash=clamp((age+.12)*3)*clamp((2.7-age)*.62)
  }
  const data=this.p,z=this.z
  for(let y=y0;y<=y1;y++){
   let A=(x0-cx)*dua+(y-cy)*dva,B=(x0-cx)*dub+(y-cy)*dvb
   for(let x=x0;x<=x1;x++,A+=dua,B+=dub){
    if(A<-.00001||B<-.00001||A+B>1.00001)continue
    const index=y*w+x,C=1-A-B,q=za*A+zb*B+zc*C
    if(q<=z[index])continue
    const dist=1/q,off=index*4
    let tr=255,tg=255,tb=255
    const u=(ua*A+ub*B+uc*C)*dist,vv=(va*A+vb*B+vc*C)*dist
    if(tile){
     const x1=(u-floor(u))*tile.w|0,y1=(vv-floor(vv))*tile.h|0
     const pos=((tile.h-1-y1)*tile.w+x1)*4
     if(tile.pixels[pos+3]<97)continue
     tr=tile.pixels[pos];tg=tile.pixels[pos+1];tb=tile.pixels[pos+2]
     if(b>.01&&type>=10&&type<=13&&tr-tb>55){const base=tr;tr*=1-.7*b;tg*=1-.17*b;tb+=b*base*.41}
     if(wood)tr=tg=tb=168+tb*.78
    }else if(type===6)tr=tg=tb=228-53*abs(vv-.5)-23*cos(u*23)
    if(flash>0){
     const k=flash*(emit||type===19?1:clamp((tr-tb)*.015))
     tr+=179*k;tg+=119*k;tb+=63*k
    }
    const fog=min(1,dist*dist*.00013/(1+dist*dist*.000118)),clear=1-fog
    z[index]=q;data[off]=tr*r*clear+fog*29;data[off+1]=tg*g*clear+fog*51;data[off+2]=tb*blue*clear+fog*(89+37*b);data[off+3]=255
   }
  }
 }
 visible(x,y,d,allow=.38){
  return x>0&&y>0&&x<this.w&&y<this.h&&1/(max(.01,d-allow))>=this.z[(y|0)*this.w+(x|0)]
 }
 finish(){
  this.ctx.putImageData(this.pic,0,0)
  for(const {u,v,dist,row} of this.halos)if(this.visible(u,v,dist,.32)){
   const c=this.blue>.44?0x69aeff:[row[4],row[5],row[6]]
   this.glow(u,v,min(190,this.f*row[3]*.52/dist),c,row[7]*(1-this.blue*.51)*(1-dist/119))
  }
 }
}
