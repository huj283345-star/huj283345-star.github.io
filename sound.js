import {readStore,saveStore} from './atlas-data.js'

// Original sound, synthesized locally. The same acoustic space continues across the map and the town.
const notes={moon:[293.66,440,659.25],shooting:[659.25,880,1174.66,1318.51],comet:[880,659.25,440,329.63],saturn:[146.83,220,329.63,440],airship:[196,293.66,392]}
const ramp=(p,v,t,c=.4)=>p?.setTargetAtTime(v,t,c)
export class Soundscape {
 constructor(){
  this.choice=readStore('sound',null);this.on=false;this.buttons=new Set();this.volume=1;this.mode='atlas'
  this.nextBell=0;this.count=0;this.gait=0;this.lastWhistle=-100;this.railBeat=-1;this.hour=null;this.nextWing=0
  this.wake=this.wake.bind(this)
  for(const event of ['pointerdown','keydown'])document.addEventListener(event,this.wake,{capture:true})
  document.addEventListener('visibilitychange',()=>this.quiet(document.hidden||Array.from(document.querySelectorAll('video')).some(v=>!v.paused)))
  addEventListener('pagehide',()=>{if(this.ctx)this.ctx.suspend().catch(()=>{})})
  addEventListener('pageshow',()=>{if(this.ctx&&this.on)this.wake()})
 }
 bind(button){
  if(!window.AudioContext&&!window.webkitAudioContext){button.hidden=true;return}
  this.buttons.add(button)
  button.onclick=()=>this.enable(!this.on,true)
  if(this.choice===true)this.on=true
  this.update()
 }
 update(){
  for(const b of this.buttons){
   const word=this.on?'关闭环境音':'开启环境音'
   b.title=word;b.setAttribute('aria-label',word);b.setAttribute('aria-pressed',String(this.on))
  }
 }
 wake(){if(this.on){if(!this.ctx)this.init();if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{})}}
 enable(value,save=false){
  this.on=value
  if(save){this.choice=value;saveStore('sound',value)}
  this.wake();this.update()
  if(this.ctx){
   const t=this.ctx.currentTime
   ramp(this.master.gain,this.on?this.volume*.51:0,t,.12)
   if(value&&save)this.chime('moon')
  }
 }
 quiet(silent){
  this.volume=silent?0:1
  if(this.ctx)ramp(this.master.gain,this.on?this.volume*.51:0,this.ctx.currentTime,.11)
 }
 scene(name){
  this.mode=name;this.nextBell=0
  if(name==='world'&&this.choice===null)this.enable(true)
  if(name==='atlas'&&this.choice===null)this.enable(false)
  if(name==='world')this.wake()
  if(!this.ctx)return
  const t=this.ctx.currentTime
  ramp(this.pass.gain,0,t,.18)
  ramp(this.wind.gain,name==='world'?.135:.07,t,1.5);ramp(this.surf.gain,.03,t,1.4)
  if(name==='world')this.chime('airship')
  else{ramp(this.noiseBed.gain,.063,t,1.2);this.hour=null}
 }
 init(offline=null){
  if(this.ctx)return
  try{
   const Ctor=window.AudioContext||window.webkitAudioContext
   if(!Ctor&&!offline)return
   const c=this.ctx=offline||new Ctor()
   this.master=c.createGain();this.master.gain.value=0
   const limiter=c.createDynamicsCompressor()
   limiter.threshold.value=-20;limiter.ratio.value=5;limiter.attack.value=.01
   this.master.connect(limiter).connect(c.destination)
   this.hall=c.createConvolver()
   const decay=c.createBuffer(2,Math.round(3.1*c.sampleRate),c.sampleRate)
   for(let channel=0;channel<2;channel++){
    const samples=decay.getChannelData(channel)
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,3.7)*.3
   }
   this.hall.buffer=decay
   const rev=c.createGain();rev.gain.value=.34;this.hall.connect(rev).connect(this.master)
   this.wind=this.noise(130,650,.075);this.surf=this.noise(640,1850,.03)
   this.noiseBed=this.noise(60,240,.08)
   // The comet passes through the local acoustic field. Its high, airy partials
   // slide down as distance increases and the stereo image follows the nucleus.
   const pass=this.pass=c.createGain();pass.gain.value=0
   this.cross=c.createStereoPanner?.()||c.createGain()
   pass.connect(this.cross).connect(this.master);this.cross.connect(this.hall)
   this.tail=this.noise(950,3420,.33,pass)
   this.glass=[587.33,884,1176].map((hz,i)=>{
    const tone=c.createOscillator(),g=c.createGain();g.gain.value=[.19,.12,.058][i]
    tone.frequency.value=hz;tone.connect(g).connect(pass);tone.start()
    return {param:tone.frequency,hz}
   })
   // Each sustained partial breathes independently.
   for(const [i,f] of [73.42,110.1,146.84,220.6,293.5,440.1].entries()){
    const o=c.createOscillator(),g=c.createGain(),lfo=c.createOscillator(),delay=c.createGain()
    o.frequency.value=f;g.gain.value=[.051,.022,.036,.013,.009,.004][i]
    lfo.frequency.value=.028+i*.006;delay.gain.value=g.gain.value*.83;lfo.connect(delay).connect(g.gain)
    o.connect(g).connect(this.master);lfo.start();o.start()
   }
   this.master.gain.setTargetAtTime(this.on?.51:0,c.currentTime,.4)
   if(offline)return
   this.timer=setInterval(()=>{
    if(!this.on||!this.ctx||this.ctx.state!=='running'||document.hidden||!this.volume)return
    const t=c.currentTime
    if(t>this.nextBell){
     this.nextBell=t+6+Math.random()*9
     const tune=[587.33,440,493.88,329.63,293.66,392,440,220,293.66,659.25,587.33,440]
     const a=tune[this.count++%tune.length]
     this.tone(a,.049,3.2,0,(Math.random()-.5)*1.3)
     if(this.count%3===0)this.tone(a*1.5,.024,3.6,.62,.43)
    }
   },450)
  }catch{this.ctx?.close?.().catch(()=>{});this.ctx=null;this.on=false;this.update()}
 }
 noise(lo,hi,level,to=this.master){
  const c=this.ctx,b=c.createBuffer(2,c.sampleRate*6,c.sampleRate)
  for(let j=0;j<2;j++){const a=b.getChannelData(j);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const src=c.createBufferSource(),h=c.createBiquadFilter(),l=c.createBiquadFilter(),g=c.createGain()
  src.buffer=b;src.loop=true;h.type='highpass';h.frequency.value=lo;l.type='lowpass';l.frequency.value=hi
  g.gain.value=level;src.connect(h).connect(l).connect(g).connect(to);src.start()
  const osc=c.createOscillator(),mod=c.createGain();osc.frequency.value=.058+Math.random()*.13;mod.gain.value=hi*.31
  osc.connect(mod).connect(l.frequency);osc.start()
  return g
 }
 tone(f,vol,decay,offset=0,pan=0,end=f,attack=.012){
  const c=this.ctx;if(!c||!this.on||!this.volume)return
  const t=c.currentTime+offset,panner=c.createStereoPanner?.()||c.createGain()
  if(panner.pan)panner.pan.value=Math.max(-1,Math.min(pan,1))
  panner.connect(this.master);panner.connect(this.hall)
  for(const [partial,level,length] of [[1,1,1],[2.003,.35,.58],[3.98,.08,.27],[5.43,.035,.12]]){
   const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*partial
   if(end!==f)o.frequency.exponentialRampToValueAtTime(end*partial,t+attack+decay*length*.5)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*level,t+attack)
   g.gain.exponentialRampToValueAtTime(.00002,t+attack+decay*length)
   o.connect(g).connect(panner);o.start(t);o.stop(t+attack+decay*length+.04)
  }
 }
 chime(id,pan=0){
  const frequencies=notes[id]||notes.moon
  frequencies.forEach((f,i)=>this.tone(f,.105/(i*.45+1),id==='saturn'?5.6:3,i*(id==='saturn'?.45:.163),pan*.68+(i-1)*.12))
 }
 strike(id,pan){
  if(id==='bell'){
   this.tone(146.83,.142,7,0,pan);this.tone(220.19,.086,6.4,.016,pan)
   this.tone(293.66,.072,5.2,.22,pan);this.tone(440,.041,4.1,.38,-pan)
   this.tone(220,.049,5.3,1.25,-pan)
  }else if(id==='signal'){
   this.tone(196,.08,4.3,0,pan,220,.34);this.tone(293.66,.054,4.2,.44,pan,329.63,.6)
  }else if(id==='armillary')this.chime('saturn',pan)
  else{this.tone(1234,.041,.32,0,pan,830);this.tone(739.99,.046,2.8,.21,pan)}
 }
 environment({water=0,speed=0,altitude=0,steps=0,pan=0,train=100,slow=0,clock=0,tower=200,towerPan=0,prop=200,propPan=0,wood=false,blue=0,gust=.57,comet=200,cometPan=0,ice=0}){

  if(!this.ctx||!this.on||this.volume===0||this.ctx.state!=='running')return
  const t=this.ctx.currentTime
  if(t-(this.envTime??-1)>.12){
   const approach=Math.max(-1,Math.min(1,((this.pastComet??comet)-comet)/Math.max(.12,t-(this.envTime??0))/25))
   const near=Math.max(0,1-comet/145)
   this.envTime=t;this.pastComet=comet
   ramp(this.pass.gain,ice*near*(.063+near*.17),t,.2)
   ramp(this.cross.pan,cometPan,t,.085)
   for(const {param,hz} of this.glass)ramp(param,hz*(1+.046*approach-.157*slow),t,.29)
   ramp(this.wind.gain,(.089+Math.min(2,speed)*.032+Math.min(1,altitude)*.186)*(1-.57*slow)*(.7+.55*gust),t,1.1)
   ramp(this.surf.gain,.01+water*(.16+Math.sin(clock*.95)*.052)+blue*.039,t,.74)
   ramp(this.noiseBed.gain,.055+Math.max(0,1-train/65)*.32+slow*.04,t,.45)
   if(train<52&&t-this.lastWhistle>24){
    this.tone(465,.045,3.5,0,pan,406,.62);this.tone(583,.018,3.6,.1,pan,515,.62);this.lastWhistle=t
   }
  }
  // The repeat interval is measured on world time. A slowed train has a slower
  // double clack. The bell, the hull and the steps occupy different stereo positions.
  const beat=Math.floor(clock*2.41)
  if(beat!==this.railBeat&&train<47){
   const gain=.054*(1-train/47)**1.3
   this.tone(117,gain,.13,0,pan,73)
   this.tone(156,gain*.8,.109,.137,pan,106)
  }
  this.railBeat=beat
  const minute=Math.floor(clock/30)
  if(this.hour!==null&&minute!==this.hour&&tower<69){
   const gain=.082*(1-tower/69)
   this.tone(293.66,gain,5.35,0,towerPan)
   this.tone(440,gain*.48,4.3,.073,towerPan)
   if(minute%2===0)this.tone(220,gain*.52,5.2,1.85,towerPan)
  }
  this.hour=minute
  if(clock>this.nextWing&&prop<55){
   this.nextWing=clock+.364
   this.tone(60,.033*(1-prop/55),.38,0,propPan,54,.164)
  }
  if(steps!==this.gait){
   this.gait=steps
   this.tone((wood?131:85)+Math.random()*20,.055,wood?.22:.14,0,steps%2?.17:-.17,wood?76:42)
   this.tone((wood?375:260)+Math.random()*42,.012,.084,.018,0,wood?224:117)
  }
 }
}
