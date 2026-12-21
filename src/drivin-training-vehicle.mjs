// Reuse the original car.ts rear-axle physics in the new arenas.
// The assessment engine uses vehicle-center coordinates.
import { vehicle, move, flatTraining, mergeTraining, front, rear, side } from './car'
const CENTER_OFFSET=(front-rear)/2
export function initializeVehicle(run){
  const c=run.car, a=c.yaw
  c.w=side*2; c.l=front+rear
  run.vehicle=vehicle({
    x:c.x-Math.sin(a)*CENTER_OFFSET,
    z:c.y+Math.cos(a)*CENTER_OFFSET,
    yaw:a
  })
  Object.assign(run.vehicle,{ignition:true,belt:true,handbrake:false,gear:'D'})
}
export function advanceVehicle(run,input,dt){
  if(!run.vehicle)initializeVehicle(run)
  const v=run.vehicle,c=run.car
  v.gear=c.gear
  v.signal=c.signal
  // Strong brake input takes priority over the accelerator.
  move(v,{steer:input.steer,gas:input.brake?0:input.gas,brake:input.brake},dt,
       run.course.id==='merge'?mergeTraining:flatTraining)
  c.x=v.x+Math.sin(v.yaw)*CENTER_OFFSET
  c.y=v.z-Math.cos(v.yaw)*CENTER_OFFSET
  c.yaw=Math.atan2(Math.sin(v.yaw),Math.cos(v.yaw))
  c.v=v.v;c.steer=v.steer
}
