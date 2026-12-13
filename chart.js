import {bodies,bodyById,clamp,reduced,byId as $,svg,elem} from './atlas-data.js'

const TAU=Math.PI*2
function random(seed=1923){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
const pt=(a,r,cx=450,cy=380)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r].map(x=>x.toFixed(2)).join(',')
function spark(x,y,r,ink='#f5d48b',rays=true){
 return '<g transform="translate('+x+' '+y+') scale('+r+')"><path fill="'+ink+'" stroke="none" d="M0-1.35Q.08-.12 1 0 .08.1 0 1.35-.1.12-1 0-.1-.12 0-1.35Z"/>'+(rays?'<path d="M-.48-.48.48.48M-.48.48.48-.48" stroke="'+ink+'" stroke-width=".055"/>':'')+'</g>'
}
export function orrery(){
 const rand=random(9101)
 let d='<svg viewBox="0 0 900 760" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#eccb87" stroke-width="1" aria-hidden="true"><defs><radialGradient id="shimmer"><stop stop-color="#ffdc92" stop-opacity=".5"/><stop offset=".34" stop-color="#ffb345" stop-opacity=".12"/><stop offset="1" stop-color="#f79b34" stop-opacity="0"/></radialGradient><linearGradient id="arc"><stop stop-color="#c89951" stop-opacity=".35"/><stop offset=".43" stop-color="#ffe4a6" stop-opacity=".8"/><stop offset="1" stop-color="#f4c875" stop-opacity=".35"/></linearGradient></defs>'
 const circle=(r,op,attr='')=>'<circle cx="450" cy="380" r="'+r+'" opacity="'+op+'" '+attr+'/>'
 const planet=(x,y,r,solid=true)=>'<g transform="translate('+x+','+y+')"><circle r="'+(r+3)+'" stroke-opacity=".57" stroke-width=".8" fill="#0b1c34"/><circle fill="'+(solid?'#f9da94':'#475976')+'" r="'+r+'" stroke-width=".7"/><circle r="'+(r*.37)+'" cx="'+(-.24*r)+'" cy="'+(-.24*r)+'" fill="#fff7ce" stroke="none"/></g>'
 // Eccentric ellipses and points on their actual orbits, in plate coordinates.
 for(const [rx,ry,tilt,opacity,dash] of [[405,172,-22,.68,''],[414,179,-22,.36,'2 6'],[345,239,28,.48,''],[364,222,28,.44,'1 4'],[297,306,9,.31,''],[274,292,9,.53,'2 7'],[260,190,-57,.57,'']]){
   d+='<g transform="translate(450 380) rotate('+tilt+')"><ellipse rx="'+rx+'" ry="'+ry+'" stroke="url(#arc)" stroke-opacity="'+opacity+'" stroke-dasharray="'+(dash||'none')+'"/>'
   for(let i=0;i<(dash?3:5);i++){
     const a=rand()*TAU,x=(Math.cos(a)*rx).toFixed(1),y=(Math.sin(a)*ry).toFixed(1)
     d+='<circle cx="'+x+'" cy="'+y+'" r="'+(rand()*2+1).toFixed(1)+'" stroke="none" fill="#ffe1a1" opacity=".85"/>'
   }
   d+='</g>'
 }
 d+='<g stroke="url(#arc)" stroke-width=".86"><path d="M14 380H886 M450 46V714" opacity=".33" stroke-dasharray="9 5 1 5"/><path d="M128 78 766 678M84 602 850 130" opacity=".35" stroke-dasharray="1 6"/></g>'
 d+=circle(224,.46,'stroke-width=".8" stroke-dasharray="1 4"')+circle(211,.34,'stroke-width=".85"')+circle(183,.65)+circle(177,.56,'stroke-width=".8"')+circle(158,.57,'stroke-width=".7" stroke-dasharray="2 3"')
 d+='<g class="turn">'
 let marks='',minor='',rays=''
 for(let i=0;i<240;i++){
  const a=i*TAU/240
  if(i%5===0) marks+='M'+pt(a,184)+'L'+pt(a,i%15?192:201)
  else minor+='M'+pt(a,184)+'L'+pt(a,187+(i%2)*2)
  if(i%2===0)rays+='M'+pt(a,150)+'L'+pt(a,157+rand()*17)
 }
 d+='<path d="'+minor+'" stroke-width=".75" stroke-opacity=".52"/><path d="'+marks+'" stroke-width="1.05" stroke-opacity=".82"/><path d="'+rays+'" stroke-width=".78" opacity=".4"/>'
 for(let i=0;i<16;i++){
  const a=i*TAU/16
  d+='<g transform="translate('+pt(a,211)+') rotate('+i*22.5+')">'+(i%4===0?'<path d="M-12 0 0-4 12 0 0 4Z" fill="#dfba72"/><circle r="2.1" fill="#0e1e37"/>':i%2?'<path d="M-3 0 0-2.5 3 0 0 2.5Z" fill="#c79d5b"/>':'<circle r="3.5" fill="#122841"/><circle r="1.25" fill="#f8d385"/>')+'</g>'
 }
 d+='</g>'
 d+='<g stroke-opacity=".68" stroke-width=".95"><path d="M450 66V150M450 610V695M130 380H220M680 380H763"/><path d="M440 115h20m-15-7h10m-15 537h20m-15 7h10"/><circle cx="450" cy="84" r="13"/><circle cx="450" cy="680" r="9"/><circle cx="153" cy="380" r="8"/><circle cx="742" cy="380" r="8"/></g>'
 for(const star of [[450,84,16],[450,680,11],[153,380,11],[742,380,11],[319,153,9],[542,136,8],[844,323,11],[64,294,7],[623,562,9],[256,461,7],[550,651,7],[392,114,4],[676,350,5],[102,440,6],[573,233,4],[293,637,5],[781,245,6],[362,576,5]]){
   const [x,y,r]=star
   d+='<circle stroke="none" cx="'+x+'" cy="'+y+'" r="'+r*2.5+'" fill="url(#shimmer)"/>'+spark(...star)
 }
 d+=planet(333,256,4.2)+planet(250,163,3.5,false)+planet(727,481,4.8)+planet(330,554,4)+planet(120,403,3)+planet(544,191,4.4,false)+planet(560,607,5.5)+planet(827,269,3.7,false)
 // Miniature hand-plotted groups of guide stars.
 for(const group of [
  [[15,323],[57,356],[110,337],[153,281],[195,324],[110,337]],
  [[558,68],[608,109],[646,100],[696,131],[745,99],[794,118]],
  [[666,582],[678,631],[743,652],[793,616],[861,643]],
  [[278,545],[236,587],[269,640],[344,669]],
  [[760,388],[814,342],[869,370],[885,338]],
  [[240,61],[283,101],[349,114],[319,153],[283,101]]
 ]){
  d+='<polyline points="'+group.join(' ')+'" stroke-opacity=".35" stroke-width=".85"/>'
  for(const [x,y] of group)d+=spark(x,y,+(rand()*4+2).toFixed(1),'#ffe8b4',false)
 }
 $('orrery').innerHTML=d+'</svg>'
}

const pendant='<svg class="pendant" viewBox="0 0 70 160" fill="none" stroke="#fbd98b"><path d="M35 1V115M30 32H40M35 35l-4 8 4 7 4-7Z"/><circle cx="35" cy="66" r="2.2" fill="#f7d997"/><circle cx="35" cy="115" r="18" stroke-opacity=".65"/><path d="m35 77 4.6 28 15.3-10.1L44 110l23 5-23 4 10.7 15.7-15-10.9L35 153l-4.6-29L15 135l11-16-23-4 23-5L15 95l15.6 10.3Z" fill="#efc36b" stroke-width=".7"/><path d="M35 93v42M21 115h28" stroke="#805e34"/><circle cx="35" cy="115" r="3" fill="#fff2b5"/></svg>'
function drawBodies(){
 for(const b of bodies){
  const el=elem('button','celestial '+b.id)
  el.id='orb-'+b.id;el.dataset.body=b.id;el.setAttribute('aria-label',b.name+' · '+b.en)
  el.setAttribute('aria-pressed','false')
  el.innerHTML='<span class="drift"><span class="object"><img alt="" draggable="false" src="./art/'+b.id+'.webp">'+(b.id==='moon'?'<img class="awake" alt="" draggable="false" src="./art/awake.webp">'+pendant:'')+'</span></span><span class="tag" lang="en">'+b.en+'</span>'
  $('bodies').append(el)
  const help=elem('button','',b.name)
  help.addEventListener('click',()=>{$('guide').close();el.click();el.focus({preventScroll:true})})
  $('guide-index').append(help)
 }
}

export function atlas(){
 orrery();drawBodies()
 const chart=$('star-chart'), map=$('map'),plate=$('map-position'), selection=$('selection')
 const ctx=$('firmament').getContext('2d',{alpha:true})
 const target={x:0,y:0,s:1},view={...target},pointers=new Map()
 let detail=false,manual=false,shiftX=0,shiftY=0
 let width=1,height=1,ratio=1,active=true,selected='',motion=0,last=0,lastPaint=0,drag=null,disableClick=false
 let stars=[],path=[],shoot=[],nextShooting=0,pinch=null,tiltX=0,tiltY=0
 const wheelLock=matchMedia('(max-width:740px) and (orientation:portrait)')
 function measure(){
  width=chart.clientWidth||innerWidth;height=chart.clientHeight||innerHeight
  ratio=Math.min(devicePixelRatio||1,1.8);ctx.canvas.width=width*ratio;ctx.canvas.height=height*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  const rand=random()
  stars=Array.from({length:Math.round(width*height/3200)},()=>({x:rand()*width,y:rand()*.76*height,r:rand()**4*1+.36,depth:rand(),p:rand()*TAU,color:rand()<.7?'#ffe1a2':'#bedbf7'}))
  path=[[.006,.36,4],[.032,.31,2],[.069,.318,3],[.095,.236,5],[.137,.206,2],[.162,.242,3],[.095,.236,5],null,[.226,.158,2],[.281,.185,4],[.308,.142,2],[.352,.18,3],[.38,.267,6],null,[.012,.6,5],[.061,.586,2],[.081,.635,4],[.055,.667,2],[.061,.586,2],null,[.234,.728,4],[.293,.696,3],[.321,.633,5],[.355,.658,3],[.385,.601,2]]
  nextShooting=0;shoot=[];lastPaint=-100;limit();paint(0)
 }
 function paint(t){
  ctx.clearRect(0,0,width,height)
  for(const s of stars){
   const x=s.x+tiltX*9*s.depth+view.x*.13*s.depth,y=s.y+tiltY*7*s.depth+view.y*.13*s.depth
   const r=s.r*(.96+.22*Math.cos(t*.8+s.p));ctx.fillStyle=s.color
   ctx.globalAlpha=(.68+.29*Math.sin(t*.7+s.p*3))*(s.x<width*.37&&s.y>height*.26&&s.y<height*.63?.44:1)
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
   if(r>1.06){ctx.globalAlpha*=.85;ctx.fillRect(x-.36,y-r*3,.72,r*6);ctx.fillRect(x-r*2.4,y-.36,r*4.8,.72)}
  }
  if(!wheelLock.matches){
   let pen=false;ctx.beginPath()
   for(const q of path){if(!q){pen=false;continue}const [x,y]=q;ctx[pen?'lineTo':'moveTo'](x*width,y*height);pen=true}
   ctx.lineWidth=.75;ctx.globalAlpha=.29;ctx.strokeStyle='#e4c585';ctx.stroke()
   for(const q of path){if(!q)continue;const [u,v,r]=q,x=u*width,y=v*height
    ctx.globalAlpha=.93;ctx.fillStyle='#ffd88c';ctx.beginPath();ctx.moveTo(x,y-r*1.45);ctx.lineTo(x+1,y-1);ctx.lineTo(x+r,y);ctx.lineTo(x+1,y+1);ctx.lineTo(x,y+r*1.45);ctx.lineTo(x-1,y+1);ctx.lineTo(x-r,y);ctx.lineTo(x-1,y-1);ctx.fill()
   }
  }
  if(!reduced.matches&&t>nextShooting){
   nextShooting=t+6+Math.random()*12
   shoot.push({t,x:width*(.3+.7*Math.random()),y:height*(.03+Math.random()*.24)})
  }
  for(const s of shoot){
   const f=(t-s.t)/1.55;if(f<0||f>1)continue
   const x=s.x-f*width*.21,y=s.y+f*width*.078;ctx.globalAlpha=Math.sin(f*Math.PI)*.85
   const grad=ctx.createLinearGradient(x,y,x+123,y-46);grad.addColorStop(0,'#ffe9b6');grad.addColorStop(1,'#ffdc9600')
   ctx.strokeStyle=grad;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+123,y-46);ctx.stroke()
   ctx.fillRect(x-1,y-1,2,2)
  }
  shoot=shoot.filter(s=>t-s.t<1.55);ctx.globalAlpha=1
 }
 function enlarge(on){
  detail=on
  if(!detail)manual=false
  $('front').inert=detail;$('help').hidden=detail;$('exit-detail').hidden=!detail
  $('skip').hidden=detail
  document.body.classList.toggle('detail',detail)
 }
 function limit(){
  shiftX=width*.5-plate.offsetLeft;shiftY=height*.5-plate.offsetTop
  const limitX=plate.offsetWidth*(.25+.41*Math.max(target.s-1,0)),limitY=plate.offsetHeight*(.21+.4*Math.max(target.s-1,0))
  target.x=clamp(target.x,-limitX,limitX);target.y=clamp(target.y,-limitY,limitY)
  $('magnification').textContent=Math.round(target.s*100)+'%'
  $('zoom-more').disabled=target.s>=2.15;$('zoom-less').disabled=target.s<=.68
 }
 function update(time){
  motion=0
  if(!active||document.hidden)return
  const dt=Math.min(.08,(time-last)/1000)||.016;last=time
  const rate=reduced.matches?1:1-Math.exp(-dt*(pointers.size?31:8))
  const x=target.x+tiltX*5+(detail?shiftX:0),y=target.y+tiltY*4+(detail?shiftY:0)
  view.x+=(x-view.x)*rate;view.y+=(y-view.y)*rate;view.s+=(target.s-view.s)*rate
  const moving=Math.abs(view.x-x)+Math.abs(view.y-y)+Math.abs(view.s-target.s)*100>.04
  if(moving||view.paint!==false){
   map.style.transform='translate3d('+view.x.toFixed(2)+'px,'+view.y.toFixed(2)+'px,0) scale('+view.s.toFixed(4)+')'
   view.paint=moving
  }
  if(time-lastPaint>(moving?33:62)||reduced.matches){paint(time*.001);lastPaint=time}
  if(!reduced.matches||moving)request()
 }
 function request(){if(!motion&&active&&!document.hidden)motion=requestAnimationFrame(update)}
 function change(s,x=target.x,y=target.y,gesture='scale'){
  if(gesture==='pan'&&!detail&&Math.hypot(x,y)>Math.min(width,height)*.063){
   manual=true
   // Preserve the point under the finger when switching from cover to map.
   x-=shiftX;y-=shiftY
   if(drag){drag.ox-=shiftX;drag.oy-=shiftY}
  }
  if(gesture!=='select'){
   if(selected){
    selected='';selection.hidden=true;$('bookplate').hidden=false
    map.classList.remove('selected');document.body.classList.remove('observing')
    $('home').setAttribute('aria-labelledby','atlas-title')
    for(const b of document.querySelectorAll('.celestial'))b.setAttribute('aria-pressed','false')
    if(gesture==='scale'){x=0;y=0}
   }
   const free=gesture!=='reset'&&(manual||s>=1.235||detail&&s>1.2)
   if(free!==detail){enlarge(free);if(!free){x=0;y=0}}
  }
  Object.assign(target,{s:clamp(s,.68,2.15),x,y});limit();view.paint=true;request()
 }
 function reset(){tiltX=0;tiltY=0;change(1,0,0,'reset')}
 function choose(id=''){
  const b=bodyById(id)
  enlarge(false);selected=b?.id||''
  $('home').setAttribute('aria-labelledby',b?'selected-title':'atlas-title')
  $('bookplate').hidden=!!b;selection.hidden=!b;map.classList.toggle('selected',!!b)
  document.body.classList.toggle('observing',!!b)
  for(const btn of document.querySelectorAll('.celestial'))btn.setAttribute('aria-pressed',String(btn.dataset.body===selected))
  if(!b){selection.replaceChildren();reset();return}
  const en=elem('p','kicker');en.lang='en';en.append(elem('span','',b.en))
  const heading=elem('h2','',b.name);heading.id='selected-title'
  const entrance=elem('a','entrance',b.title);entrance.href='./world.html?focus='+b.id;entrance.insertAdjacentHTML('afterbegin',svg(b.id==='airship'?'fly':'telescope',25))
  const back=elem('button','reset-selection','返回星图');back.insertAdjacentHTML('afterbegin',svg('chart',18));back.onclick=()=>{choose();$('orb-'+b.id).focus({preventScroll:true})}
  selection.replaceChildren(en,heading,elem('p','',b.line),entrance,back)
  const el=$('orb-'+b.id),px=el.offsetLeft-plate.offsetWidth/2,py=el.offsetTop-plate.offsetHeight/2
  change(b.id==='moon'?1.13:1.29,-px*.74,-py*.68,'select')
  document.dispatchEvent(new CustomEvent('atlas:select',{detail:{id:b.id}}))
 }
 chart.addEventListener('click',e=>{
  if(disableClick&&e.detail!==0)return
  const orb=e.target.closest('[data-body]')
  if(orb)choose(orb.dataset.body===selected?'':orb.dataset.body);else if(selected||detail)choose()
 })
 $('zoom-less').onclick=()=>change(Math.round((target.s-.15)*100)/100)
 $('zoom-more').onclick=()=>change(Math.round((target.s+.15)*100)/100)
 $('center').onclick=()=>choose()
 $('exit-detail').onclick=()=>{choose();$('help').focus({preventScroll:true})}
 chart.addEventListener('wheel',e=>{
  if(e.ctrlKey||!active)return
  e.preventDefault()
  const scale=clamp(target.s*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-140,140)*.00155),.68,2.15)
  const rect=plate.getBoundingClientRect(),k=1-scale/target.s
  change(scale,target.x+(e.clientX-rect.left-rect.width/2-target.x)*k,target.y+(e.clientY-rect.top-rect.height/2-target.y)*k)
 },{passive:false})
 function span(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 chart.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  e.target.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1){disableClick=false;drag={x:e.clientX,y:e.clientY,ox:target.x,oy:target.y}}
  if(pointers.size===2){pinch={span:Math.max(10,span()),s:target.s};disableClick=true}
 })
 chart.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)){
   if(e.pointerType==='mouse'&&!reduced.matches){
    tiltX=e.clientX/width-.5;tiltY=e.clientY/height-.5;request()
   }
   return
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size>=2&&pinch){change(pinch.s*span()/pinch.span);return}
  if(!drag)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(Math.hypot(x,y)<4&&!disableClick)return
  disableClick=true;chart.classList.add('grabbing')
  change(target.s,drag.ox+x,drag.oy+y,'pan')
 })
 function end(e){
  pointers.delete(e.pointerId)
  if(pointers.size===0){drag=null;pinch=null;chart.classList.remove('grabbing');setTimeout(()=>disableClick=false,50)}
  if(pointers.size===1)drag={...[...pointers.values()][0],ox:target.x,oy:target.y}
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])chart.addEventListener(type,end)
 document.addEventListener('keydown',e=>{
  if(!active||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return
  const actions={'ArrowRight':()=>change(target.s,target.x+52,target.y,'pan'),'ArrowLeft':()=>change(target.s,target.x-52,target.y,'pan'),'ArrowUp':()=>change(target.s,target.x,target.y-52,'pan'),'ArrowDown':()=>change(target.s,target.x,target.y+52,'pan'),'+':()=>$('zoom-more').click(),'=':()=>$('zoom-more').click(),'-':()=>$('zoom-less').click(),'0':()=>choose(),'Escape':()=>choose()}
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
 })
 window.addEventListener('resize',()=>{if(active){measure();request()}})
 reduced.addEventListener('change',()=>{reset();request()})
 document.addEventListener('visibilitychange',request)
 measure();request()
 return {show(flag){active=flag;if(flag){measure();request()}},reset(){choose()},select:choose}
}
