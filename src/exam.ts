import { bay, hill, marks as m, inBay, length, light, margin, project, road } from './course'
import { command, footprint, move, vehicle, type Command, type Input } from './car'

export const stages = [
  '기본조작',
  '출발',
  '경사로',
  '좌우회전',
  '직각 주차(T자 코스)',
  '신호 교차로',
  '돌발상황',
  '가속',
  '종료',
]
const stageEnds = [12, hill.end, m.park, m.exit, m.west, m.southTurn, m.decel, Infinity]
const stopLineZ = road(m.stop).z
// Appendix 23: length at 15 km/h plus hill, emergency, parking and controls.
export const limit = Math.round((m.finish * 3.6) / 15 + 40 + 120 + 300)
export const rules = {
  gear: ['기어 조작 지연', 5],
  start: ['출발 지연', 5],
  startSignal: ['출발 좌측 지시등 미점등', 5],
  speed: ['제한속도 20km/h 초과', 3],
  edge: ['차선·연석 접촉', 15],
  hillStop: ['경사로 정지 불이행', 10],
  rollback: ['경사로 50cm 이상 밀림', 10],
  right: ['우회전 지시등 미점등', 5],
  left: ['좌회전 지시등 미점등', 5],
  parkEdge: ['주차 검지선 접촉', 10],
  parkTime: ['주차 120초 초과', 10],
  confirm: ['후진 주차 확인선 미진입', 10],
  lock: ['주차브레이크 미작동', 10],
  junction: ['교차로 좌측 지시등 미점등', 5],
  wait: ['교차로 안 20초 정차', 5],
  brake: ['돌발 정지 지연', 10],
  hazard: ['비상등 점등 지연', 10],
  restart: ['돌발 해제 전 출발 또는 비상등 미해제', 10],
  accel: ['가속구간 20km/h 미달', 10],
  end: ['종료 우측 지시등 미점등', 5],
  stall: ['주행 중 시동 꺼짐', 5],
  overtime: ['전체 지정시간 5초 초과', 3],
} as const
export type Code = keyof typeof rules
export type Entry = { at: number; code: Code; label: string; points: number }
export const tick = 1 / 60

export class Exam {
  car = vehicle(road(0))
  time = 0
  distance = 0
  progress = 0
  stage = 0
  log: Entry[] = []
  failure = ''
  done = false
  readyAt = -1
  started = false
  hillAt = -1
  hillHold = 0
  signalWait = 0
  hillMax = 0
  parkAt = -1
  confirmed = false
  locked = false
  crossed = false
  waiting = 0
  alertAt = -1
  stoppedAt = -1
  releaseAt = -1
  clear = false
  peak = 0
  finish = false
  private touching = false
  private fast = false
  private reversing = false
  private over = 0
  private parkPeriods = 0
  private seen = new Set<Code>()
  constructor(public free = false) {
    if (free) Object.assign(this.car, { ignition: true, belt: true, gear: 'D', handbrake: false })
  }
  get elapsed() {
    return this.time - this.signalWait
  }
  get score() {
    return Math.max(0, 100 - this.log.reduce((sum, v) => sum + v.points, 0))
  }
  get passed() {
    return this.done && !this.failure && this.score >= 80
  }
  get signal() {
    return light(this.time)
  }
  get activeAlert() {
    return this.alertAt >= 0 && !this.clear
  }
  press(k: Command) {
    if (this.done) return
    command(this.car, k)
    if (k === 'ignition' && !this.car.ignition && this.started) this.penalty('stall', true)
    if (k === 'belt' && !this.car.belt && this.readyAt >= 0) this.fail('안전띠 해제')
  }
  private penalty(code: Code, repeat = false) {
    if (this.free || (!repeat && this.seen.has(code))) return
    const [label, points] = rules[code]
    this.seen.add(code)
    this.log.push({ code, label, points, at: this.time })
  }
  private fail(reason: string) {
    if (this.free) return
    this.failure = reason
    this.done = true
  }
  step(u: Input) {
    if (this.done) return
    this.time += tick
    const c = this.car
    move(c, u, tick)
    const { distance: d } = project(c)
    // Unwrap the seam at the starting line. Reject jumps across the infield.
    let change = d - this.distance
    change -= Math.round(change / length) * length
    if (this.free) this.distance = d
    else if (Math.abs(change) < 1) this.distance += change
    else return this.fail('코스 이탈')
    const a = this.distance
    const body = footprint(c)
    const bumper = Math.max(...body.corners.slice(0, 2).map((p) => -p.z))
    const stopped = Math.abs(c.v) < 0.01
    const speed = Math.abs(c.v) * 3.6
    if (this.readyAt < 0 && c.belt && c.ignition) this.readyAt = this.time
    if (!this.started) {
      const t = this.time - this.readyAt
      if (this.readyAt >= 0) {
        if (t > 5 && c.gear !== 'D') this.penalty('gear')
        if (t > 20) this.penalty('start')
        if (t > 30) return this.fail('출발 지시 후 30초 초과')
      }
      if (!stopped && !c.belt) return this.fail('안전띠 미착용')
      if (a >= 0.4) {
        this.started = true
        if (c.signal !== -1 || c.hazard) this.penalty('startSignal')
      }
    }
    const before = this.progress
    this.progress = this.free ? a : Math.max(this.progress, a)
    const s = this.progress
    this.stage = this.readyAt < 0 ? 0 : 1 + stageEnds.findIndex((end) => s < end)
    if (this.free && this.stage !== 4 && this.stage !== 2) return

    const room = Math.min(...body.perimeter.map(margin))
    if (room <= 0.07 && !this.touching) {
      this.penalty(this.stage === 4 ? 'parkEdge' : 'edge', true)
      this.touching = true
    }
    if (room > 0.18) this.touching = false
    if (room < -3.2 || a < -3) return this.fail('코스 이탈')
    const accelerating = a >= m.accel && a < m.decel
    if (speed > 20 && !accelerating && !this.fast) {
      this.penalty('speed', true)
      this.fast = true
    }
    if (speed < 19.95 || accelerating) this.fast = false
    if (
      this.stage === 5 &&
      !this.crossed &&
      this.signal !== 'green' &&
      stopped &&
      Math.abs(bumper + stopLineZ) <= 5
    ) {
      this.signalWait += tick
    }
    if (this.elapsed >= limit + (this.over + 1) * 5) {
      this.over++
      this.penalty('overtime', true)
    }
    if (this.stage === 2) {
      if (this.hillAt < 0) {
        const inZone = bumper >= hill.stop && bumper <= hill.limit && this.hillMax <= hill.limit
        this.hillHold = stopped && inZone ? this.hillHold + 1 : 0
        if (this.hillHold >= 180) this.hillAt = this.time
      }
      if (bumper > hill.limit && this.hillAt < 0) this.penalty('hillStop')
      if (bumper >= hill.stop || this.hillMax > 0) {
        this.hillMax = Math.max(this.hillMax, bumper)
        const back = this.hillMax - bumper
        if (back >= 0.5) this.penalty('rollback')
        if (back >= 1) return this.fail('경사로 1m 이상 밀림')
      }
      if (this.hillAt >= 0 && this.time - this.hillAt > 30 && this.hillMax < hill.crest)
        return this.fail('경사로 출발 30초 초과')
    }
    if (before < m.right && s >= m.right && (c.signal !== 1 || c.hazard)) this.penalty('right')
    if (before < m.left && s >= m.left && (c.signal !== -1 || c.hazard)) this.penalty('left')
    if (this.stage === 4) {
      if (this.parkAt < 0) this.parkAt = this.time
      if (this.time - this.parkAt > 120 * (this.parkPeriods + 1)) {
        this.parkPeriods++
        this.penalty('parkTime', true)
      }
      const onLine =
        body.corners.every(inBay) && body.wheels.slice(0, 2).every((p) => p.x >= bay.x + bay.line - 0.1)
      if (onLine && c.v < -0.01) this.reversing = true
      if (!onLine) this.reversing = false
      if (this.reversing && stopped) {
        this.confirmed = true
        if (c.handbrake) this.locked = true
      }
    }
    if (s >= m.exit) {
      if (!this.confirmed) this.penalty('confirm')
      else if (!this.locked) this.penalty('lock')
    }
    if (this.stage === 5) {
      if (!this.crossed && bumper > -stopLineZ) {
        if (this.signal !== 'green') return this.fail('신호위반 · 정지선 통과')
        this.crossed = true
        if (c.signal !== -1 || c.hazard) this.penalty('junction')
      }
      if (this.crossed) {
        this.waiting = stopped ? this.waiting + tick : 0
        if (this.waiting >= 20) this.penalty('wait')
      }
    }
    if (s >= m.surprise && !this.clear) this.emergency(stopped)
    if (accelerating) this.peak = Math.max(this.peak, speed)
    if (s >= m.decel && this.peak < 20) this.penalty('accel')
    if (s >= m.finish && !this.finish) {
      if (c.signal !== 1 || c.hazard) this.penalty('end')
      this.finish = true
    }
    if (this.finish && stopped && this.clear) this.done = true
  }
  private emergency(stopped: boolean) {
    if (this.alertAt < 0) this.alertAt = this.time
    if (this.stoppedAt < 0) {
      if (this.time - this.alertAt > 2) this.penalty('brake')
      if (stopped) this.stoppedAt = this.time
    }
    if (this.stoppedAt >= 0) {
      if (this.releaseAt < 0) {
        if (this.time - this.stoppedAt > 3) this.penalty('hazard')
        if (this.car.hazard) this.releaseAt = this.time + 2
      }
      if (!stopped) {
        if (this.releaseAt < 0 || this.time < this.releaseAt || this.car.hazard) this.penalty('restart')
        this.clear = true
      } else if (this.releaseAt >= 0 && this.time >= this.releaseAt && !this.car.hazard) this.clear = true
    }
  }
}
