import { test, expect } from 'vitest'
import { Exam, limit } from '../src/exam'
import { idle, move, vehicle } from '../src/car'
import { marks, road } from '../src/course'

function at(d: number) {
  const e = new Exam()
  Object.assign(e.car, road(d), { ignition: true, belt: true, gear: 'D' })
  e.started = true
  e.clear = d > marks.surprise
  e.readyAt = 0
  e.distance = e.progress = d
  e.locked = e.confirmed = d >= marks.exit
  return e
}
function wait(e: Exam, seconds: number) {
  for (let i = 0; i < seconds * 60; i++) e.step({ ...idle(), brake: 1 })
}
test('평지 D 크리핑, R 후진, 오르막 D 역행', () => {
  for (const [d, gear, sign] of [
    [0, 'D', 1],
    [0, 'R', -1],
    [33, 'D', -1],
  ] as const) {
    const c = vehicle(road(d))
    Object.assign(c, { gear, ignition: true, handbrake: false })
    for (let i = 0; i < 60; i++) move(c, idle(), 1 / 60)
    expect(Math.sign(c.v)).toBe(sign)
  }
})
test('출발 준비와 지연, 실격', () => {
  const e = new Exam()
  e.press('belt')
  e.press('ignition')
  wait(e, 21)
  expect(e.log.map((l) => l.code)).toEqual(['gear', 'start'])
  wait(e, 10)
  expect(e.failure).toContain('30초')
})
test('안전띠 해제', () => {
  const e = at(4)
  e.press('belt')
  expect(e.failure).toContain('안전띠')
})
test('정지구역 미정차', () => {
  const e = at(37)
  e.step(idle())
  expect(e.log[0].code).toBe('hillStop')
})
test('경사로 정지 시간은 끊기지 않고 3초', () => {
  const e = at(33)
  for (let i = 0; i < 179; i++) e.step(idle())
  expect(e.hillAt).toBe(-1)
  e.step(idle())
  expect(e.hillAt).toBeCloseTo(3)
})
test('신호 대기 중에는 지정시간만 정지', () => {
  const e = at(marks.stop - 4)
  wait(e, 5)
  expect(e.time).toBeCloseTo(5)
  expect(e.elapsed).toBeCloseTo(0)
})
test('경사로 정차 후 30초 초과', () => {
  const e = at(33)
  wait(e, 34)
  expect(e.failure).toContain('경사로')
})
test('경사로 50cm 한 번 감점 후 1m 실격', () => {
  const e = at(33)
  wait(e, 1)
  e.press('handbrake')
  for (let i = 0; i < 300; i++) e.step(idle())
  expect(e.score).toBe(90)
  expect(e.failure).toContain('1m')
})
test('주차 검지선은 연속 접촉 중 한 번, 제한시간은 120초마다', () => {
  const e = at(marks.pivot)
  e.car.x += 5
  wait(e, 241)
  expect(e.log.map((l) => l.code)).toEqual(['parkEdge', 'parkTime', 'parkTime'])
})
test('확인선 미진입과 주차브레이크 누락은 별개', () => {
  for (const inside of [false, true]) {
    const e = at(marks.exit)
    e.confirmed = inside
    e.locked = false
    e.step(idle())
    expect(e.log[0].code).toBe(inside ? 'lock' : 'confirm')
  }
})
test.each([0, 20])('적색·황색 앞범퍼 정지선 침범 (%i초)', (t) => {
  const e = at(marks.stop - 3.5)
  e.time = t
  e.step(idle())
  expect(e.failure).toContain('신호위반')
})
test('녹색 진입 후 20초 정차', () => {
  const e = at(marks.stop - 3.5)
  e.time = 11
  wait(e, 21)
  expect(e.log.map((l) => l.code)).toEqual(['junction', 'wait'])
})
test('돌발 정지와 비상등 타이머는 별도', () => {
  const e = at(marks.surprise)
  e.car.handbrake = false
  for (let i = 0; i < 130; i++) e.step(idle())
  wait(e, 4)
  expect(e.log.map((l) => l.code)).toEqual(['brake', 'hazard'])
})
test('가속 미달과 전체 시간 5초 단위', () => {
  const e = at(marks.decel)
  e.time = limit
  wait(e, 11)
  expect(e.score).toBe(84)
  expect(e.log.map((l) => l.code)).toEqual(['accel', 'overtime', 'overtime'])
})
test('80점 합격, 실격 우선', () => {
  const e = at(marks.finish)
  e.peak = 22
  e.clear = true
  e.confirmed = false
  e.car.x += 1
  e.press('ignition')
  e.step(idle())
  expect(e.score).toBe(80)
  expect(e.passed).toBe(true)
  e.failure = '실격'
  expect(e.passed).toBe(false)
})
