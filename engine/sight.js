import {surface} from './geography.js'

// A target's clearance trims the end of the ray inside its own solid casing.
// Used both for pointing and when the shooting star scouts a path through the streets.
export function sight(world,obj){
 const v=obj.pos.clone().sub(world.eye.pos),end=Math.min(94,v.length()-(obj.clearance??obj.radius)-.25)
 if(end<.58)return true
 v.normalize()
 const start=world.eye.pos
 for(let i=.34;i<end;i+=i<12?.43:.87){
  const x=start.x+i*v.x,z=start.z+i*v.z,y=start.y+i*v.y
  if(y>56&&v.y>0)return true
  if(surface(x,z)>y||world.land.blocked(x,z,y,.015))return false
 }
 return true
}
