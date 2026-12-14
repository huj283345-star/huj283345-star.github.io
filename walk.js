import {Soundscape} from './sound.js'
import {start} from './world.js'
const sound=new Soundscape()
const query=new URLSearchParams(location.search)
const back=query.get('from')
const controller=await start(sound,()=>location.assign('./'+(query.get('lang')==='en'?'?lang=en':'')+(back&&/^[a-z-]+$/.test(back)?'#port/'+back:'#home')))
document.getElementById('world-load').remove()
sound.scene('world')
controller.show(new URLSearchParams(location.search).get('focus'))
