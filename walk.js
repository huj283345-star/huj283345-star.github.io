import {prepareHarbour} from './approach.js'
import {Soundscape} from './sound.js'
import {start} from './world.js'
const sound=new Soundscape()
const query=new URLSearchParams(location.search)
const back=query.get('from')
const returnUrl='./'+(query.get('lang')==='en'?'?lang=en':'')+(back&&/^[a-z-]+$/.test(back)?'#port/'+back:'#home')
const leave=document.getElementById('leave-loading')
if(leave){
 leave.href=returnUrl
 leave.textContent=query.get('lang')==='en'?'Go back':back?'返回图鉴':'返回星图'
}
prepareHarbour()
const controller=await start(sound,()=>location.assign(returnUrl))
document.getElementById('world-load').remove()
sound.scene('world')
controller.show(new URLSearchParams(location.search).get('focus'))
