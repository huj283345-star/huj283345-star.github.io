import {byId as $,elem} from './atlas-data.js'
import {stories} from './stories.js'
import {seal} from './plates.js'
import {english,pick,titleCase,languageLink} from './readers.js'

const set=(selector,txt)=>{const node=document.querySelector(selector);if(node)node.textContent=txt}
function translateReader(){
 document.documentElement.lang='en'
 for(const node of document.querySelectorAll('[data-en]'))node.textContent=node.dataset.en
 for(const [hash,name] of Object.entries({home:'Atlas',library:'Library',films:'Films',port:'World',taruho:'Taruho'}))set('.nav [href="#'+hash+'"] span',name)
 set('#atlas-title','Taruho')
 set('.subtitle','1001-Second Stories')
 set('.desktop-guide','Drag the sky · Choose a star')
 set('.mobile-guide','Guide')
 set('.sound-name','Sound')
 set('#films-title','Screening Room')
 set('#library-title','Reading Room')
 set('#library .overline','1001-Second Stories')
 $('enter').lastChild.textContent='Enter the night port'
 $('shelf-stories').childNodes[1].textContent='Stories '
 $('shelf-books').firstChild.textContent='Books '
 $('story-search').placeholder='Search stories and text'
 $('story-search').setAttribute('aria-label','Search stories and text')
 $('book-search').placeholder='Find a Chinese or Japanese title'
 for(const close of document.querySelectorAll('.folio-close'))close.setAttribute('aria-label','Return to the atlas')
 $('language').lang='zh-CN';$('language').hreflang='zh-CN';$('language').textContent='中';$('language').setAttribute('aria-label','切换中文')
 $('exit-detail').lastChild.textContent='Atlas'
 $('help').setAttribute('aria-label','How to explore')
}
function visitLanguage(){
 $('language').href=languageLink(!english)
}
export function initAuthor(){
 if(english)translateReader()
 visitLanguage()
 $('language').addEventListener('click',visitLanguage)
 window.addEventListener('hashchange',visitLanguage)
}
function storyLink(n,caption){
 const s=stories[n-1],a=elem('a',caption?'starting-point':'index-plate')
 a.href='#library/'+String(n).padStart(2,'0')
 a.innerHTML=seal(n,true)
 const title=pick(s.zh,titleCase(s.title))
 a.append(elem('span','',title));a.title=title
 if(caption)a.append(elem('small','',caption))
 return a
}
export function openAuthor(){
 document.title=pick('认识稻垣足穗 · 足穗星图','Meet Inagaki Taruho · 1001-Second Stories')
 if($('first-stories').children.length)return
 for(const [id,zh,en] of [[8,'看月亮先生误了上班的钟点。','Find the moon two hours behind schedule.'],[22,'看他追着自己滚下坡去。','Follow the moon as he runs after himself.'],[37,'去公园，听听升月亮的机器。','Listen for the machinery behind moonrise.']])$('first-stories').append(storyLink(id,pick(zh,en)))
 const all=$('little-atlas')
 all.closest('details').addEventListener('toggle',()=>{
  if(all.childElementCount||!all.closest('details').open)return
  all.replaceChildren(...stories.map(s=>storyLink(s.id)))
 })
}
