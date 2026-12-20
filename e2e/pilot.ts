import { angle, bay, clamp, marks as m, offset, road } from '../src/course'
import { idle, maxAngle, wheelbase, type Command, type Input } from '../src/car'
import type { Exam } from '../src/exam'

// This driver can read telemetry and operate the same switches and pedals as a human.
// Speeds are in m/s. Pure pursuit aims the rear axle at a point further down the lane.
export class Pilot {
  parking=0
  rolled=false
  constructor(private mistakes=false){}
  drive(e:Readonly<Exam>, press:(key:Command)=>void):Input {
    const c=e.car, d=e.distance, v=Math.abs(c.v), stop=v<.01
    const hold={...idle(),brake:1}
    if(!c.belt) {press('belt');return hold}
    if(!c.ignition) {press('ignition');return hold}
    if(c.gear==='P'){press('D');return hold}
    if(c.handbrake) {press('handbrake');return hold}
    const signal=(dir:number)=>{
      if(c.signal!==dir) press((dir||c.signal)===1?'right':'left')
    }
    if(!e.started) signal(this.mistakes?0:-1)
    else if(d>m.right-12&&d<m.right+16) signal(1)
    else if(d>m.left-12&&d<m.left+16||d>m.exit&&d<m.west) signal(-1)
    else if(d>m.finish-12) signal(1)
    else signal(0)

    let target=4, steer=0, destination=Infinity
    if(this.mistakes&&d<11) target=7
    if(e.hillAt<0) destination=33
    else if(d<40){
      if(e.time-e.hillAt<.5) return hold
      if(this.mistakes&&!this.rolled){
        if(d>32.45) return idle()
        this.rolled=true
      }
    }
    const point=offset(road(d+4.2),0,this.mistakes&&d>m.west+40&&d<m.west+64?2.2:0)
    const dx=point.x-c.x, dz=point.z-c.z
    steer=Math.atan(2*wheelbase*(dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw))/(dx*dx+dz*dz))/maxAngle

    if(d>m.left&&this.parking===0) {
      destination=m.pivot
      if(d>=destination-.06&&stop) {press('R');this.parking=1}
    }
    const arc=Math.atan(wheelbase/4.5)/maxAngle
    if(this.parking===1){
      if(c.yaw> -1.42){
        if(stop&&c.steer<arc*maxAngle-.005) return {...hold,steer:arc}
        steer=arc
      } else steer=clamp(2*(c.yaw+Math.PI/2)+.4*(bay.z-c.z),-1,1)
      target=1.05
      destination=d+bay.x+11.55-c.x
      if(c.x>bay.x+11.46&&stop) {
        press('handbrake')
        this.parking=2
        return hold
      }
    } else if(this.parking===2){
      if(c.gear==='R') {press('D');return hold}
      target=1.05
      steer=c.x>bay.x+4.8?0:arc
      if(c.yaw>-.25) this.parking=3
    }
    if(d>=m.exit&&!e.crossed&&(e.signal!=='green'||e.time%22>17.8&&d<m.stop-5)) destination=m.stop-4.3
    if(e.activeAlert){
      if(e.stoppedAt<0) return hold
      if(e.releaseAt<0&&!c.hazard) press('hazard')
      if(e.releaseAt>=0&&e.time>=e.releaseAt&&c.hazard) press('hazard')
      return hold
    }
    if(d>=m.accel&&d<m.decel-15) target=6.7
    if(d>m.decel) destination=m.finish+1
    const remaining=destination-d
    target=Math.min(target, Math.sqrt(4*Math.max(0,remaining)),2*Math.max(0,remaining))
    if(remaining<.045) return {...hold,steer}
    const error=target-v
    return { steer, gas:clamp(error*1.8,0,1), brake:clamp(-error*1.2,0,1) }
  }
}
