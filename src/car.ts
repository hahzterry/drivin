import { clamp, height, offset, type Pose } from './course'

export type Gear = 'P' | 'R' | 'N' | 'D'
export type Command = Gear | 'ignition' | 'belt' | 'handbrake' | 'left' | 'right' | 'hazard'
export type Input = { steer: number; gas: number; brake: number }
export const idle = (): Input => ({ steer: 0, gas: 0, brake: 0 })
export const wheelbase = 2.65,
  maxAngle = Math.atan(wheelbase / 4.5),
  front = 3.52,
  rear = 0.92,
  side = 0.91

export type DynamicsProfile = {
  terrain?: (p: Pose) => number
  forwardTorque?: number
  drag?: number
  maxForward?: number
  maxReverse?: number
}

/** Optional settings used ONLY by the independent practice arenas. */
export const flatTraining: DynamicsProfile = {
  terrain: () => 0,
  maxForward: 10,
  maxReverse: 4.4,
}
export const mergeTraining: DynamicsProfile = {
  terrain: () => 0,
  forwardTorque: 4.1,
  drag: 0.020,
  maxForward: 15.5,
  maxReverse: 4.4,
}

export function vehicle(p: Pose) {
  return {
    ...p,
    v: 0,
    steer: 0,
    gear: 'P' as Gear,
    ignition: false,
    belt: false,
    handbrake: true,
    signal: 0,
    hazard: false,
    odometer: 0,
    roll: 0,
    brake: 0,
  }
}
export type Car = ReturnType<typeof vehicle>

export function command(c: Car, key: Command) {
  switch (key) {
    case 'left':
      c.signal = c.signal === -1 ? 0 : -1
      break
    case 'right':
      c.signal = c.signal === 1 ? 0 : 1
      break
    case 'ignition':
    case 'handbrake':
    case 'belt':
    case 'hazard':
      c[key] = !c[key]
      break
    default:
      if (Math.abs(c.v) < 0.1) c.gear = key
  }
}

export function footprint(p: Pose) {
  const corners = [
    offset(p, front, -side),
    offset(p, front, side),
    offset(p, -rear, side),
    offset(p, -rear, -side),
  ]
  const wheels = [
    offset(p, 0, -0.78),
    offset(p, 0, 0.78),
    offset(p, wheelbase, -0.78),
    offset(p, wheelbase, 0.78),
  ]
  const edges = [0.2, 1.3, 2.4].flatMap((d) => [offset(p, d, -side), offset(p, d, side)])
  return { corners, wheels, perimeter: [...corners, ...edges, ...wheels] }
}

/**
 * Optional profile supports separate flat training arenas.
 * Calls with three arguments keep every original physics constant.
 */
export function move(c: Car, u: Input, dt: number, profile: DynamicsProfile = {}) {
  const speed = Math.abs(c.v)
  const target = clamp(u.steer, -1, 1) * maxAngle
  const rate = u.steer === 0 ? 1.72 : 1.22 / (1 + 0.105 * speed)
  c.steer += clamp(target - c.steer, -rate * dt, rate * dt)
  c.brake = clamp(u.brake, 0, 1)
  if (c.gear === 'P' || c.handbrake) {
    c.v = 0
    return
  }
  const terrain = profile.terrain ?? height
  const nose = { ...offset(c, wheelbase), yaw: c.yaw }
  const pitch = (terrain(nose) - terrain(c)) / wheelbase
  const dir = c.ignition ? (c.gear === 'D' ? 1 : c.gear === 'R' ? -1 : 0) : 0
  const gas = clamp(u.gas, 0, 1)
  const torque = gas * (dir < 0 ? 1.75 : (profile.forwardTorque ?? 2.85)) + clamp(1.45 - c.v * dir, 0, 1) * 0.86
  const free = c.v + dt * (dir * torque - 9.81 * pitch - (profile.drag ?? 0.038) * c.v * speed)
  const friction = dt * (0.18 + 6.5 * c.brake)
  const next = clamp(Math.sign(free) * Math.max(0, Math.abs(free) - friction), -(profile.maxReverse ?? 4.4), profile.maxForward ?? 10)
  const ds = ((next + c.v) * dt) / 2
  const da = (ds * Math.tan(c.steer)) / wheelbase
  c.x += ds * Math.sin(c.yaw + da / 2)
  c.z -= ds * Math.cos(c.yaw + da / 2)
  c.yaw += da
  c.v = next
  c.odometer += Math.abs(ds)
  c.roll -= ds / 0.33
}
