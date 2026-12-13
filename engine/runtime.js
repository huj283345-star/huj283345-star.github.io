// Shared lens and main loop limits for both rendering backends.
export const fovFor=(aspect,zoom=0)=>(aspect<.86?77:aspect>2.25?55:64)*(1-zoom*.54)
export const stepLimit=.025
export const pauseLimit=.12

// Reduce pixel cost after a sustained overload, never after one slow frame.
// Use short sampling windows for recovery from overload, long ones before adding detail.
export class Sampling{
 constructor(){
  this.ratio=1;this.headroom=0;this.warm=12;this.over=0;this.frames=0;this.elapsed=0
 }
 add(dt){
  if(!Number.isFinite(dt)||dt<=0)return false
  if(this.warm>0){this.warm--;return false}
  const frame=Math.min(dt,.105)
  this.elapsed+=frame;this.frames++
  if(frame>.0355)this.over++
  if(this.frames<48&&(this.elapsed<.96||this.frames<12))return false
  const fraction=this.over/this.frames,mean=this.elapsed/this.frames
  const prior=this.ratio
  if(fraction>.34||mean>.0365){
   this.ratio=Math.max(.61,prior*(mean>.058 ? .78 : .881));this.headroom=0
  }else if(mean<.0202&&fraction<.065){
   this.headroom+=this.elapsed
   if(this.headroom>=3.15){this.ratio=Math.min(1,this.ratio+.064);this.headroom=0}
  }else this.headroom=0
  this.over=0;this.frames=0;this.elapsed=0
  if(prior===this.ratio)return false
  this.warm=5
  return true
 }
}
