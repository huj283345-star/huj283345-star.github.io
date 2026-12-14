import {byId as $,elem,svg} from './atlas-data.js'
import {stories} from './stories.js'

const catalogue=window.TARUHO_BOOKS, volume=catalogue[0], mobile=matchMedia('(max-width:800px)')
const directory=document.querySelector('.library-index'), page=$('reading'), shelf=$('library')
const pad=n=>String(n).padStart(2,'0')
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[\s\u0300-\u036f’'“”‘"·]/gu,'')
const saved=(key,fallback)=>{try{return localStorage.getItem('taruho.read.'+key)||fallback}catch{return fallback}}
const store=(key,value)=>{try{localStorage.setItem('taruho.read.'+key,String(value))}catch{}}
let book=volume, chapter=stories[0],filter='',edition=saved('edition','cn'),zoom=Number(saved('type','1'))
if(!Number.isInteger(zoom)||zoom<0||zoom>3)zoom=1
if(!['cn','en','both'].includes(edition))edition='cn'
const url=s=>'#library/'+pad(s.id)
const storyIndex=stories.map(s=>({s,words:norm([pad(s.id),s.zh,s.title,s.guide,...s.body,...(s.cn||[])].join(' '))}))

function button(cls,title,action){
 const b=elem('button',cls,title);b.type='button';b.onclick=action;return b
}
function link(cls,title,href){
 const a=elem('a',cls,title);a.href=href
 if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
function pressed(node,state){node.setAttribute('aria-pressed',String(state))}
function empty(node){if(!node.childElementCount)node.append(elem('p','empty','没有匹配的条目，换一个词试试。'))}
function showCurrent(){
 const list=$('story-index').hidden?$('book-list'):$('story-list')
 const item=list.querySelector('[aria-current], [aria-pressed=true]')
 if(!item||!list.clientHeight)return
 const y=item.getBoundingClientRect().top-list.getBoundingClientRect().top
 if(y<0||y+item.offsetHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight*.36
}
function setShelf(storyMode,open=true){
 $('work-index').hidden=storyMode;$('story-index').hidden=!storyMode
 directory.classList.toggle('expanded',open)
 for(const [b,active] of [[$('shelf-stories'),storyMode],[$('shelf-books'),!storyMode]]){
  pressed(b,active)
  if(mobile.matches)b.setAttribute('aria-expanded',String(active&&open))
  else b.removeAttribute('aria-expanded')
 }
 if(open){shelf.scrollTop=0;showCurrent()}
}
function toggleShelf(mode){
 const close=mobile.matches&&directory.classList.contains('expanded')&&mode===$('work-index').hidden
 setShelf(mode,!close)
}
$('shelf-stories').onclick=()=>toggleShelf(true)
$('shelf-books').onclick=()=>toggleShelf(false)
$('shelf-stories').querySelector('small').textContent=String(stories.length)
$('shelf-books').querySelector('small').textContent=String(catalogue.length)
mobile.addEventListener('change',()=>{setShelf($('work-index').hidden,false);showCurrent()})

function drawStories(){
 const query=norm($('story-search').value)
 const list=$('story-list')
 const result=storyIndex.filter(row=>!query||row.words.includes(query))
 list.replaceChildren(...result.map(({s})=>{
  const row=link('chapter-link','',url(s))
  const k=elem('span','chapter-num',pad(s.id)),n=elem('span','chapter-name',s.zh)
  row.append(k,n)
  row.title=s.title
  if(book===volume&&s===chapter){
   const star=elem('span','chapter-star','✦');star.setAttribute('aria-hidden','true')
   row.setAttribute('aria-current','page');row.append(star)
  }
  return row
 }))
 empty(list)
}
function drawBooks(){
 const query=norm($('book-search').value)
 const list=$('book-list')
 const result=catalogue.filter(b=>(!filter||filter===b.group)&&[b.title,b.jp,b.description].some(v=>norm(v).includes(query)))
 list.replaceChildren(...result.map(b=>{
  const row=link('book-item','',b===volume?url(stories[0]):'#library/work/'+b.id)
  if(b===book)row.setAttribute('aria-current','page')
  row.append(elem('span','',b.title),elem('small','',b===volume?'70 篇':b.group))
  return row
 }))
 empty(list)
}
for(const group of ['全部',...new Set(catalogue.map(b=>b.group))]){
 const btn=button('',group,()=>{
  for(const tab of $('groups').children)pressed(tab,tab===btn)
  filter=group==='全部'?'':group;drawBooks();$('book-list').scrollTop=0
 })
 pressed(btn,group==='全部');$('groups').append(btn)
}
$('book-search').oninput=()=>{drawBooks();$('book-list').scrollTop=0}
$('story-search').oninput=()=>{drawStories();$('story-list').scrollTop=0}
directory.addEventListener('click',event=>{
 const a=event.target.closest('a')
 if(a&&a.hash===location.hash&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey){
  event.preventDefault();openLibrary(a.hash)
 }
})

function guideTitle(){
 const h=elem('h4','reading-label')
 h.innerHTML=`<svg class="little-visitor" aria-hidden="true" viewBox="0 0 52 44" fill="none" stroke="currentColor" stroke-linecap="round">
  <path d="M2 12Q9 13 16 17M1 19L12 21M6 26L16 25M11 33L18 30" opacity=".76"/>
  <g transform="rotate(9 30 21)">
  <path d="M28 5Q30 1 32 5L36 14L47 16Q50 17 47 20L39 27L40 37Q40 40 37 38L29 33L19 38Q16 39 17 35L19 26L12 18Q10 15 14 15L24 14Z" fill="#f4ce82" stroke="#ffecb1" stroke-width="1.4"/>
  <g stroke="#5e3927" stroke-width="1.65"><path d="M25.5 20.7v2.1m8.3-2.1v2.1M27.5 26q2.2 2.7 4.4 0"/></g>
  <path d="M21.5 24.7h2.7m10.8 0h2.7" stroke="#db845b" stroke-width="2"/>
  </g><path d="M13 1v8m-4-4h8M47 30v7m-3-3.5h6" class="glint"/>
  </svg><span>中文导读</span><span class="guideline" aria-hidden="true"></span>
  <svg class="little-sky" aria-hidden="true" viewBox="0 0 204 45" fill="none" stroke="currentColor" stroke-width="1">
   <path opacity=".56" d="M1 22Q37 22 61 11T104 19T162 25M51 29L91 11L119 30L145 10L162 25" stroke-dasharray="2.4 3"/>
   <g fill="currentColor" stroke="none"><circle cx="50" cy="29" r="1.9"/><circle cx="91" cy="11" r="1.9"/><circle cx="145" cy="10" r="1.65"/><circle cx="162" cy="25" r="1.2"/><circle cx="28" cy="26" r="1.25"/><circle cx="62" cy="10" r="1.15"/><circle cx="126" cy="7" r=".9"/><circle cx="99" cy="37" r="1"/><circle cx="191" cy="13" r="1.5"/>
   <path class="glint" d="M119 21Q120 29 126 30Q120 31 119 39Q118 31 112 30Q118 29 119 21M75 17Q76 22 81 23Q76 24 75 29Q74 24 69 23Q74 22 75 17M26 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
   <path fill="#f9d993" d="M181 3a18.3 18.3 0 1 0 17 29C181 36 171 18 181 3Z"/></g>
   <path stroke="#825036" d="M166 21q2 2 4 0m4-1q1.7 1.9 3.4-.4M171 25q2 2.3 4.6-.9" stroke-linecap="round" stroke-width="1.35"/>
   <path d="M193 15v11m-5.5-5.5h11M12 20l2 2-2 2-2-2z" class="glint"/>
  </svg>`
 return h
}
function bookNotes(b){
 const links=elem('div','book-links')
 if(b.sampleUrl)links.append(link('folio-link','阅读授权试读',b.sampleUrl))
 links.append(link(b.sampleUrl?'text-link':'folio-link','查看书目',b.url))
 return [elem('p','lead',b.description),...b.notes.map(s=>elem('p','paragraph',s)),links]
}
function renderBook(){
 const head=elem('div','reader-head')
 const jp=elem('p','jp',book.jp);jp.lang='ja'
 head.append(elem('p','meta',book.group+'　·　'+book.year),elem('h3','',book.title),jp)
 const back=button('back-to-list','返回作品目录',()=>{setShelf(false);$('shelf-books').focus({preventScroll:true})})
 page.replaceChildren(head,guideTitle(),...bookNotes(book),back)
}
function displayText(){
 const text=$('prose')
 const bilingual=edition==='both'&&chapter.cn
 const chinese=edition==='cn'&&chapter.cn
 const lines=chapter.body.map((v,i)=>{
  const p=elem('p','en-line',v)
  p.lang='en'
  if(!bilingual&&!chinese)return p
  const cn=elem('p','cn-line',chapter.cn[i])
  if(!bilingual)return cn
  const couple=elem('div','couplet');couple.append(cn,p);return couple
 })
 text.replaceChildren(...lines)
 $('reading').querySelectorAll('[data-edition]').forEach(b=>pressed(b,b.dataset.edition===edition))
}
function typeset(){
 const bar=elem('div','typeset')
 const left=elem('div','text-options')
 if(chapter.cn){
  for(const [value,title] of [['cn','中文'],['en','英文'],['both','对照']]){
   const b=button('edition',title,()=>{edition=value;store('edition',value);displayText()})
   b.dataset.edition=value;left.append(b)
  }
 }else left.append(elem('span','source-label','英译正文'))
 const tools=elem('div','type-tools')
 const smaller=button('','A−',()=>resize(-1)),larger=button('','A＋',()=>resize(1))
 smaller.setAttribute('aria-label','减小字号');larger.setAttribute('aria-label','增大字号')
 function resize(delta){
  zoom=Math.max(0,Math.min(3,zoom+delta))
  if(delta)store('type',zoom)
  page.style.setProperty('--type-scale',String([.91,1,1.13,1.27][zoom]))
  smaller.disabled=zoom===0;larger.disabled=zoom===3
 }
 resize(0)
 tools.append(smaller,larger)
 const source=elem('small','source-page','PDF　'+chapter.page+(chapter.end!==chapter.page?'–'+chapter.end:'')+' 页')
 bar.append(left,source,tools)
 return bar
}
function pager(){
 const nav=elem('nav','story-pager');nav.setAttribute('aria-label','篇目翻页')
 const add=(s,pre)=>{
  if(!s){nav.append(elem('span'));return}
  const a=link('paper-link','',url(s))
  a.append(elem('small','',pre?'上一篇':s.id===1?'回到首篇':'下一篇'),elem('span','',s.zh))
  nav.append(a)
 }
 add(stories[chapter.id-2],true)
 const toList=button('return-contents','',()=>{setShelf(true);$('story-search').focus({preventScroll:true})})
 toList.setAttribute('aria-label','返回本书篇目');toList.innerHTML=svg('library',24)
 nav.append(toList);add(stories[chapter.id]||stories[0],false)
 return nav
}
function renderStory(){
 const head=elem('header','chapter-head')
 const info=elem('div','chapter-info')
 const counter=elem('span','counter')
 counter.append(elem('b','',pad(chapter.id)),elem('i'),elem('span','',String(stories.length)))
 info.append(elem('span','','稻垣足穗　·　'+volume.title),counter)
 const en=elem('p','original-title',chapter.title);en.lang='en'
 head.append(info,elem('h3','',chapter.zh),en)
 const guide=elem('section','story-guide');guide.append(guideTitle(),elem('p','guide-line',chapter.guide))
 const body=elem('section','book-prose');body.id='prose';body.setAttribute('aria-label','正文')
 const article=elem('div','leaf')
 const imprint=elem('footer','imprint')
 imprint.append(elem('span','','1001-SECOND STORIES'),elem('span','','英译　Tricia Vita & Jeffrey Angles'),elem('span','','中文由本站据英译本转译'))
 const notes=elem('details','volume-info')
 notes.append(elem('summary','','全书导读与版本说明'),elem('p','paragraph','稻垣足穗《一千一秒物语》　1923。这里按 52 页英译册的顺序收录 70 篇。英译沿用底本的拼写、文内留白及少量残句，合并排版折行。中文正文由本站用 AI 据英译本转译，未经日文原本校勘。部分不清楚的文字以方括号标出。中文篇名和导读由本站编写。'),...bookNotes(volume))
 article.append(head,guide,typeset(),body)
 if(chapter.id===70)article.append(elem('aside','word-note','译注　英语 moonshine 既有月光之意，也可指私酿的酒或一派胡言。可与第 25 篇《私酿月光的人》对读。'))
 article.append(imprint,pager(),notes)
 page.replaceChildren(article);displayText()
}
export function openLibrary(hash){
 const parts=hash.split('/')
 book=(parts[1]==='work'?catalogue.find(b=>b.id===parts[2]):null)||volume
 const inVolume=book===volume
 if(inVolume){
  chapter=stories[Number(parts[1]||saved('position','1'))-1]||stories[0]
  // Make a shared URL or a Back navigation point to this exact leaf, even after reading ahead.
  if(!parts[1])history.replaceState(history.state,'',url(chapter))
  if(!storyIndex[chapter.id-1].words.includes(norm($('story-search').value)))$('story-search').value=''
  store('position',chapter.id);renderStory()
 }else renderBook()
 document.title=(inVolume?chapter.zh+' · ':'')+book.title+' · 足穗星图'
 page.dataset.mode=inVolume?'story':'guide'
 drawBooks();drawStories();setShelf(inVolume,false)
 shelf.scrollTop=0
 const h=page.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})
 showCurrent()
}
document.addEventListener('keydown',event=>{
 if(shelf.hidden||document.querySelector('dialog[open]')||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return
 if(event.key==='Escape'&&mobile.matches&&directory.classList.contains('expanded')&&!event.target.value){
  event.preventDefault();setShelf($('work-index').hidden,false);directory.querySelector('[aria-pressed=true]')?.focus();return
 }
 if(book!==volume||event.target.tagName==='INPUT'||directory.contains(event.target)||event.defaultPrevented)return
 if(!['ArrowRight','ArrowLeft'].includes(event.key))return
 const next=stories[chapter.id+(event.key==='ArrowRight'?0:-2)]
 if(next){event.preventDefault();location.hash=url(next)}
})
