import {elem,byId as $,svg,bodyById} from './atlas-data.js'
import {harbourArt,landmarks,residents} from './port-data.js'
import {stories} from './stories.js'
import {pick,english,titleCase} from './readers.js'

const words=pair=>pair[english?1:0],pad=n=>String(n).padStart(2,'0')
const image=(art,alt='')=>{const i=elem('img');i.src='./art/'+art+'.webp';i.alt=alt;i.draggable=false;return i}
function anchor(hash,cls,caption=''){const a=elem('a',cls,caption);a.href=hash;return a}
// A reading session should never pay for a port visit the reader did not choose.
let preview
function prepareMap(){
 if(!preview)preview=image(harbourArt)
}
for(const ev of ['pointerover','focusin','touchstart']){
 document.addEventListener(ev,e=>{
  if(!preview && e.target?.closest?.('a[href^="#port"]'))prepareMap()
 },{passive:true})
}
const select=id=>'#port/'+id
const profile=id=>residents.find(c=>c.id===id)||residents[0]
const label=(el,txt)=>{el.setAttribute('aria-label',txt);el.title=txt;return el}
const here=(el,current)=>current?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current')
let pins,faces,place,figure,legend,detail,turn,steps,mapClose
const go=(id,who)=>'./world.html?focus='+id+'&from='+who+(english?'&lang=en':'')
function construct(){
 const page=$('port-content')
 const left=elem('div','map-side'),plate=elem('div','city-plate')
 const full=pick('星港鸟瞰图，灯坂通往钟楼和码头，海面横跨一座铁桥，天文台在右岸。','The bridge to the left, the clock tower below, and the observatory on the right bank of the harbour.')
 const ink=image(harbourArt,full)
 ink.fetchPriority='high'
 const reveal=()=>ink.classList.add('resolved')
 ink.onload=reveal;ink.onerror=()=>ink.classList.add('missing')
 if(ink.complete&&ink.naturalWidth)reveal()
 plate.append(ink)
 pins=landmarks.map((p,i)=>{
  const who=residents.find(a=>a.place===p.id)
  const a=anchor(select(who.id),'city-pin')
  a.style.setProperty('--x',p.x+'%');a.style.setProperty('--y',p.y+'%')
  a.dataset.place=p.id
  a.append(elem('i'),elem('span','',words(p.label)))
  plate.append(a)
  return a
 })
 const magnifier=label(elem('button','map-magnifier'),pick('放大地图','Enlarge map'))
 magnifier.innerHTML=svg('full',21)
 const viewer=elem('dialog','map-study');viewer.id='map-study'
 viewer.setAttribute('aria-label',pick('星港地图大图','Night harbour map'))
 const close=label(elem('button','icon-button dialog-close'),pick('收起大图','Close map'))
 close.innerHTML=svg('close',24)
 const detailMap=image(harbourArt,full),canvas=elem('div','map-scroll')
 canvas.append(detailMap)
 const scale=label(elem('button','map-scale'),pick('切换地图大小','Toggle map size'))
 const toggle=big=>{canvas.classList.toggle('large',big);scale.innerHTML=svg(big?'minus':'plus',22);scale.setAttribute('aria-pressed',String(big))}
 toggle(false)
 const resize=()=>toggle(!canvas.classList.contains('large'))
 scale.onclick=resize;detailMap.onclick=resize;close.onclick=()=>viewer.close()
 viewer.append(canvas,scale,close);document.body.append(viewer)
 magnifier.onclick=()=>{toggle(false);viewer.showModal()}
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
 mapClose=()=>{if(viewer.open)viewer.close()}
 plate.append(magnifier)
 place=elem('div','place-entry')
 left.append(plate,place)
 const cast=elem('nav','portrait-list')
 cast.setAttribute('aria-label',pick('星港人物图册','Harbour portraits'))
 faces=residents.map(r=>{
  const a=label(anchor(select(r.id),'face'),words(r.name))
  a.append(image(r.id),elem('span','',words(r.name)))
  cast.append(a)
  return a
 })
 const right=elem('article','portrait-article')
 const display=elem('div','portrait-lens')
 const ring=elem('div','portrait-rings')
 ring.setAttribute('aria-hidden','true')
 ring.innerHTML='<svg viewBox="0 0 270 270" fill="none" stroke="currentColor"><circle cx="135" cy="135" r="113" opacity=".42"/><circle cx="135" cy="135" r="118" stroke-width="4" stroke-dasharray=".6 5.58"/><circle cx="135" cy="135" r="101" opacity=".24"/><path d="M135 8v19 M135 243v19 M8 135h19 M243 135h19"/><path fill="currentColor" d="m135 6 3 10-3 8-3-8z M135 264l3-10-3-8-3 8z"/></svg>'
 figure=elem('div','portrait-art')
 steps=[-1,1].map(d=>{
  const btn=label(elem('a','turn-portrait'),d<0?pick('上一位','Previous portrait'):pick('下一位','Next portrait'))
  btn.innerHTML='<svg viewBox="0 0 30 44" width="24" height="36" fill="none" stroke="currentColor" aria-hidden="true"><path d="m21 7-13 15 13 15"/><path d="m24 12-8 10 8 10" opacity=".52"/></svg>'
  return btn
 })
 display.append(ring,steps[0],figure,steps[1])
 legend=elem('div','resident-label');turn=elem('span','serial')
 legend.append(turn)
 detail=elem('div','resident-text');detail.setAttribute('aria-live','polite')
 right.append(display,legend,detail)
 page.replaceChildren(left,right,cast)
}
export function openPort(hash){
 if(!pins)construct()
 mapClose()
 const r=profile(hash.split('/')[1]),i=residents.indexOf(r),p=landmarks.find(d=>d.id===r.place)
 const group=residents.filter(c=>c.place===p.id)
 const who=words(r.name),street=words(p.label)
 document.title=who+pick(' · 星港夜行图 · 足穗星图',' · The Night Harbour · Taruho')
 pins.forEach((a,j)=>{
  const active=landmarks[j]===p
  here(a,active)
  const first=residents.find(c=>c.place===landmarks[j].id)
  const focus=active?group[(group.indexOf(r)+1)%group.length]:first
  a.href=select(focus.id)
  label(a,words(landmarks[j].label)+' · '+words(focus.name))
 })
 faces.forEach((a,j)=>{here(a,j===i);a.classList.toggle('neighbour',residents[j].place===r.place)})
 const row=faces[i].parentElement
 if(row.scrollWidth>row.clientWidth){
  const rect=faces[i].getBoundingClientRect(),box=row.getBoundingClientRect()
  if(rect.left<box.left||rect.right>box.right)row.scrollLeft+=rect.left-box.left+(rect.width-box.width)/2
 }
 steps.forEach((a,k)=>a.href=select(residents[(i+residents.length+(k?1:-1))%residents.length].id))
 const address=elem('div','street-text')
 const where=elem('h3','',street)
 address.append(where,elem('p','',words(p.detail)))
 const walk=anchor(go(p.id,r.id),'to-walk walk-here',pick('到此漫游','Walk here'))
 const icon=elem('i');icon.innerHTML=svg('compass',20);walk.prepend(icon)
 place.replaceChildren(address,walk)
 const portrait=image(r.id,who)
 portrait.className='profile-'+r.id
 figure.replaceChildren(portrait)
 turn.textContent='Nº '+pad(i+1)+'  /  '+pad(residents.length)+'　·　'+(r.original?pick('星港原创','Original'):street)
 const heading=elem('h3','',who)
 if(!english)heading.append(elem('small','',r.name[1]))
 const readings=elem('div','resident-stories')
 if(r.chapters.length){
  for(const n of r.chapters){
   const story=stories[n-1],title=pick(story.zh,titleCase(story.title))
   const a=anchor('#library/'+pad(n),'resident-leaf')
   a.append(elem('i','',pad(n)),elem('span','',title));readings.append(a)
  }
 }
 if(bodyById(r.id))readings.append(anchor(go(r.id,r.id),'to-walk see-visitor',pick(r.id==='moon'?'去星空里找他':'去星空里找它','Locate in the sky')))
 detail.replaceChildren(heading,elem('p','',words(r.text)),readings)
}
