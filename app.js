import {prepareHarbour} from './approach.js'
import {openPort} from './port.js'
import {initAuthor,openAuthor} from './author.js'
import {byId as $, elem, svg, reduced, mountIcons, bindFullscreen} from './atlas-data.js'
import {atlas} from './chart.js'
import {films,duration} from './films.js'
import {openLibrary} from './library.js'
import {Soundscape} from './sound.js'

mountIcons()
const audio=new Soundscape()
audio.bind($('sound'));bindFullscreen($('fullscreen'))
if($('fullscreen').hidden)document.querySelector('.utilities .rule').hidden=true
const starMap=atlas()
initAuthor()
document.addEventListener('atlas:select',e=>audio.chime(e.detail.id))
$('help').onclick=()=>$('guide').showModal()
for(const dlg of document.querySelectorAll('dialog')){
 dlg.querySelector('.dialog-close').onclick=()=>dlg.close()
 dlg.addEventListener('click',e=>{if(e.target!==dlg)return
  const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
 })
}
let filmGroup='',activePage='home',world,loading,creating
function filters(node,names,fn){
 const tabs=['全部',...names].map((name,index)=>{
  const tab=elem('button','',name);tab.setAttribute('aria-pressed',String(index===0))
  tab.onclick=()=>{tabs.forEach(i=>i.setAttribute('aria-pressed',String(tab===i)));fn(index?name:'')}
  return tab
 })
 node.replaceChildren(...tabs)
}
const movie=$('movie'),player=$('player')
function play([id,title,,caption]){
 $('player-title').textContent=title;$('caption').textContent=caption;$('player-error').hidden=true
 movie.poster='./media/'+id+'.webp'
 movie.src='./media/'+id+'.mp4'
 player.showModal()
 movie.play().catch(()=>{})
}
movie.onplay=()=>audio.quiet(true);movie.onpause=()=>audio.quiet(false)
movie.onerror=()=>{if(player.open)$('player-error').hidden=false;audio.quiet(false)}
$('replay').onclick=()=>{$('player-error').hidden=true;movie.load();movie.play().catch(()=>{})}
player.onclose=()=>{movie.pause();movie.removeAttribute('src');movie.load();audio.quiet(false)}
function drawFilms(){
 const selection=films.filter(f=>!filmGroup||f[2]===filmGroup)
 $('film-count').textContent=selection.length+' 部影像'
 const rows=selection.map((film,i)=>{
  const [id,title,category]=film
  const btn=elem('button','screening')
  btn.setAttribute('aria-label','播放 '+title+'，时长 '+duration(id))
  const still=elem('span','still'),img=elem('img');img.alt='';img.width=640;img.height=360;img.loading=i<3?'eager':'lazy';img.src='./media/'+id+'.webp'
  const playIcon=elem('i','play');playIcon.innerHTML=svg('play',20)
  still.append(img,playIcon,elem('span','time',duration(id)))
  btn.append(still,elem('span','film-title',title),elem('span','film-meta',category))
  btn.onclick=()=>play(film);return btn
 })
 $('film-grid').replaceChildren(...rows)
}
filters($('film-filters'),new Set(films.map(f=>f[2])),name=>{filmGroup=name;drawFilms()})
function visit(page){
 if(page==='films'&&!$('film-grid').children.length)drawFilms()
 if(player.open)player.close()
 document.getElementById('map-study')?.close()
 if($('guide').open)$('guide').close()
 for(const name of ['home','films','library','taruho','port'])$(name).hidden=page!==name
 document.querySelectorAll('.nav a').forEach(a=>{
  if(a.hash==='#'+page)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 activePage=page;document.body.dataset.view=page
 document.title=page==='home'?'TARUHO · 足穗星图':(page==='library'?'小说书库':'AI 放映室')+' · TARUHO'
 if(page==='taruho')openAuthor()
 if(document.documentElement.lang==='en'&&page!=='taruho')document.title=({home:'Taruho Atlas',library:'Library',films:'Screening room'})[page]+' · Inagaki Taruho'
 starMap.show(page==='home')
 if(page!=='home'){$(page).scrollTop=0;$(page+'-title').focus({preventScroll:true})}
}
function loadWorld(){
 if(!loading)loading=import('./world.js').catch(error=>{loading=null;throw error})
 return loading
}
let entranceToken=0
function backFromNight(){
 if(history.state?.fromAtlas)history.back()
 else{history.replaceState(null,'','./#home');route()}
}
const waitLayer=$('iris')
$('leave-loading').onclick=backFromNight
function waitForNight(wait){
 waitLayer.inert=!wait;waitLayer.setAttribute('aria-hidden',String(!wait))
 document.body.classList.toggle('entering',wait)
}
async function enterWorld(focus){
 const token=++entranceToken
 if(player.open)player.close()
 if($('guide').open)$('guide').close()
 activePage='world';audio.scene('world')
 waitForNight(true)
 if(!creating)prepareHarbour()
 try{
  const [{start}]=await Promise.all([loadWorld(),new Promise(r=>setTimeout(r,reduced.matches?0:695))])
  if(token!==entranceToken)return
  starMap.show(false);document.body.dataset.view='world'
  document.querySelector('main').inert=true;document.querySelector('.masthead').inert=true
  if(!creating)creating=start(audio,backFromNight)
  world=await creating
  if(token!==entranceToken)return
  world.show(focus);waitForNight(false)
 }catch(error){
  console.error(error)
  if(token===entranceToken){waitForNight(false);audio.scene('atlas');document.body.dataset.view='home';starMap.show(true);location.replace('./world.html'+location.search)}
 }
}
function route(){
 if(/\/world(?:\.html)?\/?$/.test(location.pathname)){
  enterWorld(new URLSearchParams(location.search).get('focus'));return
 }
 ++entranceToken
 if(activePage==='world'){
  world?.pause();audio.scene('atlas');waitForNight(false)
  document.querySelector('main').inert=false;document.querySelector('.masthead').inert=false
 }
 if(/^#port(?:\/|$)/.test(location.hash)){
  if(activePage!=='port')visit('port')
  openPort(location.hash)
 }else if(/^#library(?:\/|$)/.test(location.hash)){
  if(activePage!=='library')visit('library')
  openLibrary(location.hash)
 }else visit(location.hash==='#taruho'?'taruho':location.hash==='#films'?'films':'home')
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return
 if(link.matches('.entrance,.to-walk')){
  e.preventDefault();if(activePage==='world')return
  history.pushState({fromAtlas:true},'',link.href);route()
 }else if(link.matches('.nav a,.brand')&&link.hash==='#home')starMap.reset()
})
for(const btn of document.querySelectorAll('.folio-close'))btn.onclick=()=>{location.hash='#home'}
window.addEventListener('popstate',route)
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented)return
 if(e.key==='Escape'&&document.body.classList.contains('entering')){e.preventDefault();backFromNight();return}
 if(e.key==='Escape'&&activePage!=='home'&&activePage!=='world'&&!document.querySelector('dialog[open]')&&e.target.type!=='search')location.hash='#home'
})
route()
