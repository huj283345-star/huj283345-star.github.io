// Start the image requests with the first import. The renderer then reuses the
// decoded images rather than waiting for a second, serial network waterfall.
const plates=['nocturne','moon','awake','materials','facade','cypress','pine','oak']
const pictures=new Map()
const english=()=>new URLSearchParams(location.search).get('lang')==='en'
let count=0,started=false
function explain(){
 const note=document.getElementById('approach-status')
 if(!note)return
 const full=count===plates.length
 note.textContent=full?(english()?'Lighting the harbour…':'正在点亮星港…'):
  (english()?'Preparing the harbour':'星港入夜')+'　'+count+' / '+plates.length
}
export function prepareHarbour(){
 if(started||new URLSearchParams(location.search).get('mode')==='paper')return
 started=true
 void import('./engine/render.js').catch(()=>{})
 explain()
 for(const name of plates){
  const img=new Image()
  pictures.set(name,img)
  img.onload=()=>{count++;explain()}
  img.onerror=()=>{pictures.delete(name)}
  img.src=new URL('./art/'+name+'.webp',import.meta.url).href
 }
}
export function paintedPlate(name){
 const image=pictures.get(name)
 if(image)return image
 const fallback=new Image()
 fallback.src=new URL('./art/'+name+'.webp',import.meta.url).href
 return fallback
}
