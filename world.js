import {stepLimit,pauseLimit} from './engine/runtime.js'
import {bodies,bodyById,fragments,remember,discoveries,elem,byId as $,svg,mountIcons,bindFullscreen,reduced} from './atlas-data.js'
import {Night} from './engine/model.js'
import {Input,locate,fireRay,targetAt,pickGround,sight} from './engine/input.js'
import {districts,TRACK_Z,clamp,surface,smooth} from './engine/geography.js'

const template=`
 <canvas tabindex="0" id="scene" aria-label="第一人称漫游星港。WASD 移动，方向键或拖动环顾，E 互动，M 打开观测簿。"></canvas>
 <div class="w-top">
  <button class="w-link" id="leave" aria-label="返回星图" title="返回星图"><img src="./art/sigil.svg" alt="">星图</button>
  <div class="w-place" id="district" aria-live="polite"></div>
  <div class="w-tools">
   <button class="sound" id="ambience" aria-label="环境音"><span class="wave"><b></b><b></b><b></b><b></b><b></b><b></b><b></b></span></button>
   <i class="rule"></i>
   <button class="icon-button" id="reset-view" title="回到灯坂 · R" aria-label="回到灯坂" data-icon="home" data-size="22"></button>
   <button class="icon-button" id="field-guide" title="漫游指南" aria-label="漫游指南" data-icon="info" data-size="23"></button>
   <button class="icon-button" id="expand-world" title="全屏" aria-label="全屏" data-icon="full"></button>
  </div>
 </div>
 <div class="w-reticle" aria-hidden="true"></div>
 <div class="w-teach w-key" id="keys-tip"><span><kbd>W A S D</kbd> 移动</span><span>拖动环顾</span><span>点选星体</span><span><kbd>空格</kbd> 升空</span></div>
 <div class="w-teach w-touch" id="touch-tip">摇杆移动　拖动环顾　轻触星体</div>
 <button class="w-caption" id="action" hidden></button>
 <div id="message" class="w-toast" role="status" aria-live="polite"></div>
 <div class="joystick" aria-label="触屏移动摇杆"><i class="thumb"></i></div>
 <div class="w-bottom">
  <button class="w-link w-chart" id="w-chart" title="观测簿 · M"><i data-icon="chart" data-size="27"></i>观测簿</button>
  <div class="w-tools">
   <button class="w-link" id="lens" aria-label="望远镜" title="望远镜 · Z" aria-pressed="false"><i data-icon="telescope" data-size="23"></i><span class="long">望远镜</span></button>
   <button class="w-link" id="flight" title="升空或降落 · F"><i data-icon="fly" data-size="24"></i><span>升空</span></button>
  </div>
 </div>
 <dialog class="dialog" id="observations" aria-labelledby="log-title">
   <button class="icon-button dialog-close" id="close-log" data-icon="close" aria-label="收起观测簿"></button>
   <p class="overline">Night Journal</p><h2 id="log-title">观测簿</h2>
   <div class="chart-tabs" aria-label="观测簿目录" role="group"></div>
   <div class="observation-list"></div><p class="colophon" id="journal-caption"></p>
 </dialog>
 <div id="lost" hidden><div><p id="lost-reason">星港暂时离开了视野。</p><button id="refresh">重新连接</button><a href="./#home">返回星图</a></div></div>
`
function logBook(api,root){
 const dialog=$('observations'),tabs=root.querySelector('.chart-tabs'),list=root.querySelector('.observation-list'),caption=$('journal-caption')
 const tabNames=['星体','地点','手记','操作']
 function row(label,subtitle,icon,visit,go,seen=false){
  const b=elem('button','observation'),body=elem('span'),title=elem('strong',seen?'seen':'',label)
  const small=elem('small','',subtitle)
  if(/^[a-z]/i.test(subtitle))small.lang='en'
  body.append(title,small)
  b.append(icon,body,elem('span','travel',visit));b.onclick=go;list.append(b)
 }
 function act(callback){dialog.close();callback()}
 function record(note){
  $('log-title').textContent=note.place;tabs.hidden=true
  const sec=elem('article','short-note'),back=elem('button','return-notes','全部手记')
  back.onclick=()=>page(2)
  sec.append(elem('h3','',note.title),elem('p','',note.text),back)
  list.replaceChildren(sec);caption.textContent='星港手记　·　本站原创'
  dialog.scrollTop=0
 }
 function page(n){
  tabs.hidden=false;list.replaceChildren();dialog.scrollTop=0
  $('log-title').textContent=n===3?'漫游指南':'观测簿'
  const visited=discoveries()
  tabs.replaceChildren(...tabNames.map((label,i)=>{
   const b=elem('button','',label);b.setAttribute('aria-pressed',String(n===i));b.onclick=()=>page(i);return b
  }))
  if(n===0){
   for(const b of bodies){
    const img=elem('img');img.src='./art/'+b.id+'.webp';img.alt=''
    row(b.name,b.hint,img,'望向',()=>act(()=>api.look(b.id)),visited.has(b.id))
   }
   caption.textContent='望向天体，再点它或按 E。星号记下相遇，星港里的回应与手记由本站创作。'
  }else if(n===1){
   for(const [i,d] of districts.entries()){
    const ico=elem('i');ico.innerHTML=svg(['compass','home','chart','telescope','fly','compass'][i],26)
    row(d.name,d.en,ico,'前往',()=>act(()=>api.travel(d)))
   }
   caption.textContent='途中拖动即可接手飞行。靠近后，试着轻触钟面、灯塔的光、望远镜或浑天仪。'
  }else if(n===2){
   for(const note of fragments){
    const ico=elem('i');ico.innerHTML=svg('note',28)
    row(note.title,note.place,ico,'阅读',()=>record(note),visited.has(note.id))
   }
   caption.textContent='三篇本站原创手记，散落在港城的金色信封中。星号表示你在漫游时发现过它。'
  }else{
   const guide=elem('div','guide-rows')
   const touch=matchMedia('(pointer:coarse),(max-width:730px)').matches
   const entries=touch?[
    ['移动','左侧摇杆或点选地面'],['环顾','拖动夜空或街景'],['互动','轻触天体或金色信封'],['飞行','轻点起落，长按升降，松开悬停'],['调节高度','在起落键上向上或向下滑动'],['望远镜','轻点望远镜可拉近或恢复'],['寻找天体','在观测簿里选择星体']
   ]:[
    ['移动','W A S D 或点选地面'],['环顾','拖动画面或用方向键'],['互动','点选天体或对准后按 E'],['飞行','空格上升，Q 下降，F 起落'],['加速','按住 Shift'],['望远镜','按住 Z、右键或用滚轮'],['观测簿','M'],['回到灯坂','R'],['隐藏或显示界面','H']
   ]
   for(const [name,how] of entries){const p=elem('p');p.append(elem('strong','',name),elem('span','',how));guide.append(p)}
   list.append(guide)
   caption.textContent='试着敲响钟楼，让流星领路，或在码头转动灯塔的透镜。手记与星体回应均为本站原创。'
  }
 }
 function open(n=0,note=null){
  api.clear();if(note)record(note);else page(n)
  if(!dialog.open)dialog.showModal()
 }
 $('close-log').onclick=()=>dialog.close()
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
 }
 dialog.onclose=()=>api.focus()
 return {open,dialog}
}
export async function start(audio,leave){
 const container=elem('section','world');container.id='observatory';container.setAttribute('aria-label','潜入稻垣足穗的世界')
 container.hidden=true;container.innerHTML=template;document.body.append(container);mountIcons(container)
 let canvas=$('scene')
 const world=new Night(),eye=world.eye
 world.found=discoveries()
 const caption=$('action'),toast=$('message'),place=$('district')
 let renderer,controls,journal,active=false,raf=0,previous=0,locations=[],focus=null,toastUntil=0,showHints=0,lookTime=0,guideId=null
 let entered=false,wasHeld=false,previousFly=false,previousThrust=0,previousLens=false,previousPlace='',occlusionTick=0
 const failed=()=>!$('lost').hidden
 function announce(text,duration=3.1){
  toast.textContent=text;toast.classList.add('on');toastUntil=world.time+duration
  teach(false);container.classList.add('context');caption.classList.remove('on');caption.hidden=true
 }
 function hideToast(){toastUntil=0;toast.classList.remove('on');toast.textContent='';container.classList.remove('context')}
 function focusCanvas(){if(active)canvas.focus({preventScroll:true})}
 function clear(){controls?.clear()}
 const hints=Array.from(container.querySelectorAll('.w-teach'))
 let teaching=null
 function teach(flag){
  if(teaching===flag)return
  teaching=flag
  for(const hint of hints){hint.classList.toggle('dismissed',!flag);hint.setAttribute('aria-hidden',String(!flag))}
 }
 function activity(){
  if(showHints>world.time+3)showHints=world.time+3
  if(lookTime>0){lookTime=0;hideToast()}
 }
 function center(){
  controls.lens=false;clear();hideToast();eye.reset();focusCanvas();lookTime=0;guideId=null
  world.get('shooting').follow=false;world.get('shooting').approach=null;world.get('shooting').vel.set(0,0,0)
  world.get('shooting').pos.set(-1.24,9,1);world.get('shooting').trail=[]
  showHints=world.time+5.5;teach(true)
  container.classList.remove('immersed')
 }
 function fly(){
  eye.toggleFly();activity();focusCanvas()
  announce(eye.landAt===0?'正向地面降落。':'风从屋檐下吹了上来。',1.7)
 }
 function look(id,instant=false){
  controls.lens=false
  const b=bodyById(id);if(!b)return
  world.quiet=reduced.matches
  world.select(id,instant)
  const a=world.get(id)
  if(!sight(world,a)&&id!=='shooting'&&!eye.ride)eye.landAt=Math.max(18,eye.height)
  if(id==='shooting'&&!sight(world,a)&&!a.follow&&!a.approach)a.invite(world)
  lookTime=world.time+(eye.ride?15:id==='comet'?11:8);showHints=0;teach(false)
  announce(b.name+'　·　'+b.hint,2.3);focusCanvas()
 }
 function travel(d){
  clear();controls.lens=false;hideToast()
  eye.go(d,reduced.matches);showHints=0;teach(false);focusCanvas()
 }
 function emit(name,data){container.dispatchEvent(new CustomEvent('taruho:'+name,{bubbles:true,detail:{...data,time:world.time}}))}
 function trigger(info=focus){
  if(!info)return
  const id=info.id
  if(!sight(world,info.obj))return
  if(info.note){
   remember(id);world.read(id);audio.chime('shooting');journal.open(2,info.note);emit('read',{id});return
  }
  const pan=clamp((info.x/Math.max(1,canvas.clientWidth)-.5)*2,-1,1)
  if(info.site){
   const site=world.harbour.touch(id,world)
   if(!site)return
   const scope=id==='lens'||id==='tripod'
   if(scope){
    controls.lens=true;lookTime=world.time+9
    if(!sight(world,world.get('saturn')))eye.landAt=Math.max(23,eye.height)
   }else{
    eye.track=null;lookTime=0
    if(id==='armillary')remember('saturn')
   }
   controls.hover=null;showHints=0;teach(false);focusCanvas()
   audio.strike(id,pan)
   announce(site.response,3.4)
   emit('instrument',{id,position:site.pos.toArray(),count:world.harbour.visits.get(id)})
   return
  }
  const def=bodyById(id),actor=world.interact(id)
  if(!def||!actor)return
  lookTime=0
  remember(id);audio.chime(id,pan);announce(id==='shooting'&&!actor.follow?'它松开衣角，回到了灯坂。':id==='airship'&&!eye.sail?'飞艇继续向前，你停在了半空。':def.response,3.6)
  controls.hover=null;eye.track=null;showHints=0;teach(false);focusCanvas()
  emit('encounter',{id,position:actor.pos.toArray(),follow:actor.follow})
 }
 function hit(x,y){
  if(container.classList.contains('immersed')){container.classList.remove('immersed');return}
  const obj=targetAt(locations,x,y,Math.max(28,innerHeight*.038))
  if(obj&&sight(world,obj.obj)){trigger(obj);return}
  const {w,h,fov}=lens()
  const ray=fireRay(eye,fov,w,h,x,y)
  const loc=pickGround(world,ray)
  if(loc){eye.moveTo(loc.x,loc.z);activity()}
  else{
   eye.track=null;eye.auto=null;eye.lookAt(eye.pos.clone().addScaledVector(ray,60));activity()
  }
 }
 function lens(){return {w:canvas.clientWidth,h:canvas.clientHeight,fov:renderer?.camera?.fov||64}}
 const api={trigger,chart:()=>journal.open(),fly,reset:center,guide:()=>journal.open(3),hide:()=>container.classList.toggle('immersed'),
  escape:()=>{if(container.classList.contains('immersed'))container.classList.remove('immersed');else if(controls.lens)controls.lens=false;else if(eye.track||eye.auto||eye.ride||eye.sail){eye.track=null;eye.auto=null;eye.ride=null;eye.sail=null}else leave()},
  modal:()=>journal.dialog.open||failed(),activity,hit,travel,look,focus:focusCanvas,clear}
 journal=logBook(api,container)
 $('leave').onclick=leave;$('w-chart').onclick=api.chart;$('field-guide').onclick=api.guide
 $('reset-view').onclick=center;$('refresh').onclick=()=>location.reload()
 $('lens').onclick=()=>{controls.lens=!controls.lens;focusCanvas()}
 caption.onclick=()=>trigger()
 audio.bind($('ambience'));bindFullscreen($('expand-world'))
 function track(){
  const {w,h,fov}=lens()
  locations=locate(world,fov,w,h)
  const pointer=controls.hover&&performance.now()-controls.lastHover<2500?controls.hover:null
  let found=pointer&&targetAt(locations,pointer.x,pointer.y,24)
  if(!found&&focus&&!caption.hidden&&caption.matches(':hover,:focus-visible')){
   found=locations.find(item=>item.id===focus.id)
  }
  if(!found)found=targetAt(locations,w/2,h/2,Math.max(19,h*.043))
  if(!found)found=locations.find(it=>it.note&&it.obj.pos.distanceTo(eye.pos)<2.65)
  if(found&&(found.id!==focus?.id||occlusionTick++%6===0)&&!sight(world,found.obj))found=null
  if(found?.id!==focus?.id){
   world.aim(found?.id||null)
   emit('celestial-focus',{id:found?.id||null,previousId:focus?.id||null})
   if(found){
    const def=bodyById(found.id)||found.site
    const fragment=found.note
    caption.replaceChildren(elem('kbd','','E'),elem('span','name',def?.name||fragment.title),elem('i','sep'),elem('span','',fragment?'拆开信封':def.action))
   }
  }
  focus=found
  if(toastUntil&&world.time>toastUntil)hideToast()
  if(showHints&&world.time>showHints)showHints=0
  if(lookTime&&world.time>lookTime){lookTime=0;eye.track=null}
  const offer=!!found&&!toastUntil&&!eye.ride
  teach(showHints>0&&!offer&&!toastUntil)
  if(found?.id==='shooting'||found?.id==='airship'){
   const verb=found.id==='shooting'?(found.obj.follow?'让流星回去':'邀请同行'):(eye.sail?'结束伴飞':'伴飞')
   if(caption.lastChild.textContent!==verb)caption.lastChild.textContent=verb
  }
  if(caption.hidden===offer){caption.hidden=!offer;caption.classList.toggle('on',offer)}
  container.classList.toggle('found',offer)
  canvas.classList.toggle('over',!!found&&!!pointer)
  if(eye.held&&!wasHeld)announce('下方有遮挡。平移几步，再往下降。',3)
  wasHeld=eye.held
  const flyState=eye.landAt===null?!eye.ride?.arrival&&eye.height>.5:eye.landAt>0
  if(flyState!==previousFly||previousThrust!==controls.thrust){
   const power=controls.thrust,down=power?power<0:flyState
   previousThrust=power;previousFly=flyState
   const button=$('flight')
   button.classList.toggle('climbing',!!power)
   button.innerHTML=svg(down?'down':'fly',24)+'<span>'+(power?(down?'下降':'上升'):(down?'降落':'升空'))+'</span>'
  }
  if(previousLens!==controls.lens){
   previousLens=controls.lens;$('lens').setAttribute('aria-pressed',String(controls.lens))
  }
  if(world.district.id!==previousPlace){
   place.textContent=world.district.name;previousPlace=world.district.id
   emit('district',{id:previousPlace})
  }
 }
 function fail(reason){
  $('lost-reason').textContent=reason;$('lost').hidden=false;clear();audio.quiet(true)
 }
 async function build(){
  try{
   if(new URLSearchParams(location.search).get('mode')==='paper')throw 'paper'
   const {Renderer}=await import('./engine/render.js')
   renderer=new Renderer(canvas,world)
   await renderer.load()
  }catch(e){
   if(e!=='paper')console.warn('Night renderer:',e)
   renderer?.dispose()
   const original=canvas
   canvas=original.cloneNode();original.replaceWith(canvas)
   try{
    const {PaperRenderer}=await import('./engine/paper.js')
    renderer=new PaperRenderer(canvas,world);await renderer.load()
   }catch(error){console.error(error);fail('星港暂时无法绘制。请检查浏览器图形设置并重新连接。')}
  }
 }
 await build()
 controls=new Input(canvas,world,container,api)
 function loop(now){
  raf=0
  if(!active||document.hidden||failed())return
  const elapsed=previous?(now-previous)/1000:1/60;previous=now
  const dt=Math.min(pauseLimit,elapsed)
  if(!journal.dialog.open){
   const actions=controls.values()
   const n=Math.ceil(dt/stepLimit)||1
   for(let i=0;i<n;i++)world.advance(dt/n,actions,reduced.matches)
   const pos=eye.pos
   const dx=world.trainX-pos.x,dz=TRACK_Z-pos.z
   const bearing=(dx,dz)=>clamp((dx*Math.cos(eye.yaw)+dz*Math.sin(eye.yaw))/Math.max(9,Math.hypot(dx,dz)),-1,1)
   const air=world.get('airship').pos,comet=world.get('comet'),star=world.get('shooting')
   if(star.guideId!==guideId){
    guideId=star.guideId
    if(guideId){
     const p=star.guide.pos,pan=bearing(p.x-pos.x,p.z-pos.z)
     audio.tone(987.77,.037,2.2,0,pan)
     audio.tone(1318.51,.03,2.6,.29,pan)
     emit('guide',{id:guideId})
    }
   }
   audio.environment({
    water:smooth(4,.1,surface(pos.x,pos.z)),speed:eye.vel.length()/6,altitude:eye.height/55,steps:eye.steps,
    pan:bearing(dx,dz),train:Math.hypot(dx,dz,pos.y-10),slow:world.slow,clock:world.clock,
    tower:Math.hypot(-5.92-pos.x,-26.95-pos.z,11.4-pos.y),towerPan:bearing(-5.92-pos.x,-26.95-pos.z),
    prop:air.distanceTo(pos),propPan:bearing(air.x-pos.x,air.z-pos.z),
    gust:world.harbour.gust,comet:comet.pos.distanceTo(pos),ice:comet.alpha,
    cometPan:bearing(comet.pos.x-pos.x,comet.pos.z-pos.z),
    wood:Math.abs(pos.x)<3.7&&pos.z<-44.45&&pos.z>-71.8,blue:world.get('moon').energy
   })
   renderer.draw();renderer.adapt?.(elapsed);track()
  }
  if(!journal.dialog.open)raf=requestAnimationFrame(loop)
 }
 function schedule(){if(active&&!raf&&!document.hidden&&!failed()){previous=0;raf=requestAnimationFrame(loop)}}
 journal.dialog.addEventListener('close',schedule)
 addEventListener('resize',()=>{if(active){renderer.resize();schedule()}})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()})
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail('画面暂停，正在等待图形设备恢复。')})
 canvas.addEventListener('webglcontextrestored',()=>{if(renderer){$('lost').hidden=true;audio.quiet(false);renderer.resize();schedule()}})
 return {
  show(id){
   active=true;controls.active=true;container.hidden=false;container.classList.remove('immersed');document.title='星夜漫游 · TARUHO'
   container.classList.add('revealing')
   if(!failed()){
    renderer.resize();audio.quiet(false)
    const destination=districts.find(d=>d.id===id)
    if(destination){
     clear();controls.lens=false;hideToast();eye.go(destination,true);showHints=world.time+8;teach(true)
    }else if(id&&bodyById(id))look(id,true)
    else {eye.track=null;if(!entered&&!reduced.matches)eye.enter();showHints=world.time+10;teach(true)}
    entered=true
    focusCanvas();schedule()
   }
  },
  pause(){
   active=false;controls.active=false;clear();hideToast()
   if(journal.dialog.open)journal.dialog.close()
   if(raf)cancelAnimationFrame(raf);raf=0
   container.hidden=true;container.classList.remove('revealing')
  }
 }
}
