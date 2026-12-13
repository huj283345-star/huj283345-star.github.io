import {byId as $, elem, svg, reduced, mountIcons, bindFullscreen} from './atlas-data.js'
import {atlas} from './chart.js'
import {films,duration} from './films.js'
import {Soundscape} from './sound.js'

mountIcons()
const audio=new Soundscape()
audio.bind($('sound'));bindFullscreen($('fullscreen'))
if($('fullscreen').hidden)document.querySelector('.utilities .rule').hidden=true
const starMap=atlas()
document.addEventListener('atlas:select',e=>audio.chime(e.detail.id))
$('help').onclick=()=>$('guide').showModal()
for(const dlg of document.querySelectorAll('dialog')){
 dlg.querySelector('.dialog-close').onclick=()=>dlg.close()
 dlg.addEventListener('click',e=>{if(e.target!==dlg)return
  const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()
 })
}
const catalog=window.TARUHO_BOOKS||[]
let current=catalog[0],group='',filmGroup='',activePage='home',world,loading,creating
function filters(node,names,fn){
 const tabs=['全部',...names].map((name,index)=>{
  const tab=elem('button','',name);tab.setAttribute('aria-pressed',String(index===0))
  tab.onclick=()=>{tabs.forEach(i=>i.setAttribute('aria-pressed',String(tab===i)));fn(index?name:'')}
  return tab
 })
 node.replaceChildren(...tabs)
}
function bookLink(title,url,primary){
 const a=elem('a',primary?'folio-link':'text-link',title)
 a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a
}
function read(book){
 const page=$('reading')
 if(!book){
  page.replaceChildren(elem('p','no-match','没有找到作品。试试其他书名，或切换分类。'));return
 }
 const title=elem('h3','',book.title),jp=elem('p','jp',book.jp);jp.lang='ja'
 const head=elem('div','reader-head');head.append(elem('p','meta',book.group+'　·　'+book.year),title,jp)
 const links=elem('div','book-links')
 if(book.sampleUrl)links.append(bookLink('阅读授权试读',book.sampleUrl,true))
 links.append(bookLink('查看书目',book.url,!book.sampleUrl))
 const lead=elem('p','lead',book.description)
 const paragraphs=book.notes.map(s=>elem('p','paragraph',s))
 const label=elem('div','reading-label','中文导读');label.insertAdjacentHTML('afterbegin',svg('library',20))
 const again=elem('button','back-to-list','返回目录')
 again.onclick=()=>{$('library').scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});$('book-list').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
 page.replaceChildren(head,lead,label,...paragraphs,links,again);page.scrollTop=0
}
function drawBooks(){
 const norm=s=>s.normalize('NFKC').toLowerCase().replaceAll(' ','')
 const q=norm($('book-search').value.trim())
 const result=catalog.filter(b=>(!group||b.group===group)&&[b.title,b.jp,b.description].some(x=>norm(x).includes(q)))
 if(!result.includes(current))current=result[0]
 const rows=result.map(b=>{
  const btn=elem('button','book-item');btn.setAttribute('aria-pressed',String(b===current))
  btn.append(elem('span','',b.title),elem('small','',b.group))
  btn.onclick=()=>{
   current=b;rows.forEach(row=>row.setAttribute('aria-pressed',String(row===btn)));read(b)
   if(innerWidth<801){$('reading').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});$('reading').focus({preventScroll:true})}
  }
  return btn
 })
 $('book-list').replaceChildren(...rows)
 if(!rows.length)$('book-list').append(elem('p','empty','没有匹配的书目'))
 read(current)
}
filters($('groups'),new Set(catalog.map(b=>b.group)),name=>{group=name;drawBooks()})
$('book-search').oninput=drawBooks;drawBooks()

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
 if($('guide').open)$('guide').close()
 for(const name of ['home','films','library'])$(name).hidden=page!==name
 document.querySelectorAll('.nav a').forEach(a=>{
  if(a.hash==='#'+page)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 activePage=page;document.body.dataset.view=page
 document.title=page==='home'?'TARUHO · 足穗星图':(page==='library'?'小说书库':'AI 放映室')+' · TARUHO'
 starMap.show(page==='home')
 if(page!=='home'){$(page).scrollTop=0;$(page+'-title').focus({preventScroll:true})}
}
function loadWorld(){
 if(!loading)loading=import('./world.js').catch(error=>{loading=null;throw error})
 return loading
}
let entranceToken=0
async function enterWorld(focus){
 const token=++entranceToken
 if(player.open)player.close()
 if($('guide').open)$('guide').close()
 activePage='world';audio.scene('world')
 document.body.classList.add('entering')
 try{
  const [{start}]=await Promise.all([loadWorld(),new Promise(r=>setTimeout(r,reduced.matches?0:695))])
  if(token!==entranceToken)return
  starMap.show(false);document.body.dataset.view='world'
  document.querySelector('main').inert=true;document.querySelector('.masthead').inert=true
  if(!creating)creating=start(audio,()=>{if(history.state?.fromAtlas)history.back();else{history.replaceState(null,'','./#home');route()}})
  world=await creating
  if(token!==entranceToken)return
  world.show(focus);document.body.classList.remove('entering')
 }catch(error){
  console.error(error)
  if(token===entranceToken){document.body.classList.remove('entering');audio.scene('atlas');document.body.dataset.view='home';starMap.show(true);location.replace('./world.html'+location.search)}
 }
}
function route(){
 if(/\/world(?:\.html)?\/?$/.test(location.pathname)){
  enterWorld(new URLSearchParams(location.search).get('focus'));return
 }
 ++entranceToken
 if(activePage==='world'){
  world?.pause();audio.scene('atlas');document.body.classList.remove('entering')
  document.querySelector('main').inert=false;document.querySelector('.masthead').inert=false
 }
 visit(['#library','#films'].includes(location.hash)?location.hash.slice(1):'home')
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return
 if(link.matches('.entrance')){
  e.preventDefault();if(activePage==='world')return
  history.pushState({fromAtlas:true},'',link.href);route()
 }else if(link.matches('.nav a,.brand')&&link.hash==='#home')starMap.reset()
})
for(const btn of document.querySelectorAll('.folio-close'))btn.onclick=()=>{location.hash='#home'}
window.addEventListener('popstate',route)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&activePage!=='home'&&activePage!=='world'&&!document.querySelector('dialog[open]')&&e.target.type!=='search')location.hash='#home'
})
route()
