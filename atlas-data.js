// Atlas + night walk share canonical identifiers. The short captions are original, not quotations.
export const bodies = [
  {id:'moon', name:'月亮先生', en:'Mr. Moon', title:'去见月亮先生', action:'轻叩月亮', 
   line:'我在街灯底下轻轻敲了两下。\n整座港口，忽然换了一种月光。', response:'他睁开了眼。月光从屋脊一直淌到海面。', hint:'轻叩月亮，等他睁开眼。'},
  {id:'shooting', name:'流星', en:'Shooting Star', title:'去追流星', action:'邀请同行',
   line:'一颗星星落在鞋尖前。\n我只走一步，它却走了三步。',response:'它跟了上来。停一停，看它在找什么。',hint:'邀它同行，停下来让它找信。'},
  {id:'comet', name:'彗星', en:'Comet', title:'去等彗星', action:'唤回彗星',
   line:'彗星把一条银色的围巾忘在了天上。\n我一招手，它便绕了回来。',response:'银尾绕了一个弯，向这边来了。',hint:'向彗星招手，让它改变航线。'},
  {id:'saturn', name:'土星', en:'Saturn', title:'去听土星', action:'拨动星环',
   line:'我听见极远的地方有一张唱片在转。\n把耳朵贴近夜空，才知道是土星。',response:'星环在振动。连风和列车也慢了下来。',hint:'拨动星环，时间会慢下来。'},
  {id:'airship', name:'夜航飞艇', en:'Night Flight', title:'从空中出发', action:'伴飞',
   line:'飞艇从屋顶收走最后一丝炊烟。\n再往上，街道就变成了星座。',response:'和飞艇一起越过屋脊。拖动视野，即可独自飞行。',hint:'跟着飞艇，越过屋顶。'}
]
export const bodyById = id => bodies.find(body=>body.id===id)
export const fragments = [
 {id:'coin', title:'一枚月光', place:'灯坂', x:-1.6, z:4, text:'我把落在大衣上的月光收进口袋。午夜回家，才发现那里躺着一枚没有年份的银币。'},
 {id:'ticket',title:'失物招领',place:'钟楼街',x:3.5,z:-24,text:'月球站的失物架上，放着一张尚未抵达的车票。目的地一栏，只印了明天的星座。'},
 {id:'letter',title:'彗星来信',place:'星港码头',x:-2.5,z:-55,text:'彗星从窗外扔下一封信。纸还温热，只写着一句：请替我把这一夜记长一点。'}
]
export const readStore = (key, fallback) => {try{return JSON.parse(localStorage.getItem('taruho.'+key))??fallback}catch{return fallback}}
export function saveStore(key,value){try{localStorage.setItem('taruho.'+key,JSON.stringify(value))}catch{}}
export function discoveries() { const a=readStore('observations',[]);return new Set(Array.isArray(a)?a:[]) }
export function remember(id){const all=discoveries();all.add(id);saveStore('observations',[...all])}
export const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false}
export const byId = id=>document.getElementById(id)
export const elem = (tag,cls='',txt='')=>{ const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el }
export const clamp = (x,a,b)=>Math.max(a,Math.min(b,x))
export const svg = (name,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 28 28" class="icon" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(icons[name]||'')+'</svg>'
const icons={
  chart:'<circle cx="14" cy="14" r="10.2"/><circle cx="14" cy="14" r="6.5" stroke-dasharray="1 3"/><path d="m14 1 2.2 10.8L27 14l-10.8 2.2L14 27l-2.2-10.8L1 14l10.8-2.2Z" fill="currentColor" stroke="none"/><circle cx="14" cy="14" r="1.6" fill="#101e36" stroke="none"/>',
  library:'<path d="M2 6.5Q9 5 14 9q5-4 12-2.5V22Q19 20 14 24q-6-4-12-2ZM14 9v15M5 9.4q4-.2 6 1.6M5 12.7q3-.3 5.6 1.5M5 16q3-.3 5.6 1.5"/><path d="m20 9 .9 3.3 2.6.7-2.6.8L20 17l-.9-3.2-2.5-.8 2.5-.7Z" fill="currentColor" stroke="none"/>',
  films:'<circle cx="7" cy="7.5" r="4.4"/><circle cx="16.9" cy="7" r="4.8"/><rect x="3.5" y="12.5" width="16.5" height="10.2" rx="1.3"/><path d="m20 16 6-3v9l-6-3ZM9 25h6m-3.1-2.3V25M6 15h4"/><circle cx="7" cy="7.5" r="1"/><circle cx="17" cy="7" r="1.2"/>',
  telescope:'<g transform="rotate(-29 13 12)"><path d="M10 8h12v8H10zM4.5 9.3H10v5.4H4.5zM2 10.4h2.5v3.2H2zM22 7h2v10h-2zM12.5 8v8"/></g><circle cx="14" cy="16" r="1.6" fill="currentColor"/><path d="m13.5 17-5.3 9M14 17v9m.8-9 5.2 9M5 2v6M2 5h6"/>',
  full:'<path d="M10 4H4v6m14-6h6v6M4 18v6h6m8 0h6v-6" stroke-width="1.65"/>',
  minimize:'<path d="M4 10h6V4m8 0v6h6M4 18h6v6m8 0v-6h6" stroke-width="1.65"/>',
  reset:'<circle cx="14" cy="14" r="8.5"/><path d="M14 1v6m0 14v6M1 14h6m14 0h6"/><circle cx="14" cy="14" r="2" fill="currentColor"/>',
  plus:'<path d="M14 6v16M6 14h16" stroke-width="1.8"/>',
  minus:'<path d="M6 14h16" stroke-width="1.8"/>',
  close:'<path d="m6 6 16 16M6 22 22 6" stroke-width="1.6"/>',
  info:'<circle cx="14" cy="14" r="10.4"/><path d="M14 19v-6h-2m0 6h4"/><circle cx="14" cy="9" r=".6" fill="currentColor"/>',
  compass:'<circle cx="14" cy="14" r="10"/><path d="M14 1v4m0 18v4M1 14h4m18 0h4M7 21l4-10 10-4-4 10zM11 11l6 6" />',
  search:'<circle cx="11.8" cy="11.8" r="7.8"/><path d="m17.4 17.4 6.6 6.6" stroke-width="1.8"/>',
  play:'<path d="M8 4v20l16-10z" stroke-width=".9" fill="currentColor"/>',
  note:'<path d="M5 4h17v20H5zM9 4v20m4-14h5m-5 4h4m-4 4h3"/><path d="M3 8h3m-3 6h3m-3 6h3"/>',
  home:'<path d="M4 13a10 10 0 1 1 3 8M4 6v7h7"/><path d="M15 9v6l4 2"/>',
  fly:'<path d="M13.3 23C13 13 16 6 26 4c-1.6 4-4 6-6.5 7.5l4-.6c-1.5 4-5 5-7.5 6l4-.2Q19 20 13.3 23Z"/><path d="M13 23C8 21 5 17 3 10q6 1.5 8 6"/>',
  down:'<path d="M6 23h16M14 3v15m-6-6 6 6 6-6"/>'
}
export function mountIcons(root=document) {
  for(const n of root.querySelectorAll('[data-icon]'))n.innerHTML=svg(n.dataset.icon,n.dataset.size||24)
}
export function bindFullscreen(button){
  if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen){button.hidden=true;return}
  const update=()=>{
    button.innerHTML=svg(document.fullscreenElement?'minimize':'full',23)
    button.title=document.fullscreenElement?'退出全屏':'全屏'
    button.setAttribute('aria-label',button.title)
  }
  update();document.addEventListener('fullscreenchange',update)
  button.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{button.title='请使用浏览器的全屏功能'}})
}
