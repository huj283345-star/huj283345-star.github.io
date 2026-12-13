import {Soundscape} from './sound.js'
import {start} from './world.js'
const sound=new Soundscape()
const controller=await start(sound,()=>location.assign('./#home'))
document.getElementById('world-load').remove()
sound.scene('world')
controller.show(new URLSearchParams(location.search).get('focus'))
