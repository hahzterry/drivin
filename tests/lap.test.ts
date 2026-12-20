import { expect, test } from 'vitest'
import { Exam } from '../src/exam'
import { Pilot } from '../e2e/pilot'

test.each([false, true])('연속 주행 (의도적 실수 %s)', (mistakes) => {
  const e = new Exam(),
    pilot = new Pilot(mistakes)
  for (let i = 0; !e.done && i < 60 * 360; i++) {
    const input = pilot.drive(e, (key) => e.press(key))
    e.step(input)
  }
  if (!e.done || e.failure || e.score !== (mistakes ? 67 : 100)) console.log(e, pilot)
  expect(e.done).toBe(true)
  expect(e.failure).toBe('')
  expect(e.log.map((l) => l.code)).toEqual(mistakes ? ['startSignal', 'speed', 'rollback', 'edge'] : [])
  expect(e.passed).toBe(!mistakes)
})
test.each([false, true])('신호위반 및 감점 과제 누락 (%s)', (red) => {
  const e = new Exam(),
    pilot = new Pilot(false, !red, red)
  for (let i = 0; !e.done && i < 60 * 480; i++) e.step(pilot.drive(e, (key) => e.press(key)))
  expect(e.done).toBe(true)
  if (red) {
    expect(e.signal).toBe('red')
    expect(e.failure).toContain('신호위반')
  } else {
    expect(e.failure).toBe('')
    expect(e.log.map((l) => l.code)).toEqual([
      'gear',
      'start',
      'hillStop',
      'right',
      'left',
      'parkTime',
      'confirm',
      'junction',
      'wait',
      'brake',
      'hazard',
      'restart',
      'accel',
      'end',
    ])
  }
})
