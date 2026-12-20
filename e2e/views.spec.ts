import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import type { Pilot } from './pilot'
import type {} from '../src/main'

declare global {
  interface Window {
    pilot: Pilot
    seen: number[]
  }
}

const errors: string[] = []
test.beforeEach(async ({ page }, testInfo) => {
  errors.length = 0
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  if (testInfo.title.includes('오프라인')) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.context().setOffline(true)
    await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  } else await page.goto('/')
  await page.waitForSelector('.ready')
})
test.afterEach(() => expect(errors).toEqual([]))

async function capture(page: Page, name: string) {
  const png = PNG.sync.read(await page.screenshot({ path: 'screenshots/' + name + '.png' }))
  // Sample the central road area excluding the HUD. A clear-colour frame must fail.
  let sum = 0,
    squared = 0,
    n = 0
  for (let y = 230; y < 520; y += 3)
    for (let x = 290; x < 990; x += 3) {
      const k = 4 * (y * png.width + x)
      const l = 0.3 * png.data[k] + 0.6 * png.data[k + 1] + 0.1 * png.data[k + 2]
      sum += l
      squared += l * l
      n++
    }
  expect(squared / n - (sum / n) ** 2, name + ' 픽셀 분산').toBeGreaterThan(120)
}

test('첫 화면과 자유주행 키보드 및 시점', async ({ page }) => {
  const spread = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 80
    const g = c.getContext('2d')!
    window.__exam.render()
    g.drawImage(document.querySelector<HTMLCanvasElement>('#world')!, 0, 0, 128, 80)
    const pixels = g.getImageData(0, 0, 128, 80).data.filter((_, i) => i % 4 === 1)
    return Math.max(...pixels) - Math.min(...pixels)
  })
  expect(spread).toBeGreaterThan(100)
  await capture(page, 'home')
  await page.locator('#free').click()
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.__exam.read().car.v > 1.5)
  await page.keyboard.up('w')
  await page.keyboard.down('a')
  await page.waitForFunction(() => window.__exam.read().car.yaw < -0.02)
  await page.keyboard.up('a')
  await page.keyboard.press('c')
  await expect(page.locator('#view')).toHaveText('3인칭')
  expect(await page.evaluate(() => window.__exam.read().log)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(page.locator('#instructions')).toBeVisible()
  await page.locator('#resume').click()
  await page.locator('#exit').click()
  await expect(page.locator('#exam')).toBeVisible()
})

for (const mistakes of [false, true]) {
  test(
    mistakes ? '입력만으로 실수 네 번 후 67점 불합격' : '입력만으로 전 과제 통과 후 100점 합격',
    async ({ page }) => {
      await page.evaluate(async (bad) => {
        const src = '/e2e/pilot.ts'
        const { Pilot } = await import(src)
        window.__exam.manual(true)
        window.pilot = new Pilot(bad)
        window.seen = []
      }, mistakes)
      await page.locator('#exam').click()
      const photos: [string, number][] = [
        ['driver', 0],
        ['hill', 1],
        ['turn', 1],
        ['parking', 2],
        ['intersection', 0],
        ['emergency', 1],
        ['acceleration', 1],
      ]
      if (mistakes) photos.length = 0
      photos.push([mistakes ? 'fail' : 'result', 0])
      for (const [name, view] of photos) {
        const state = await page.evaluate(
          ({ name, view }) => {
            const hook = window.__exam,
              pilot = window.pilot
            const e = hook.read()
            for (let i = 0; i < 60 * 320 && !e.done; i++) {
              hook.step(pilot.drive(e, hook.press))
              if (!window.seen.includes(e.stage)) window.seen.push(e.stage)
              if (
                (name === 'driver' && e.distance >= 16) ||
                (name === 'hill' && e.distance >= 29) ||
                (name === 'turn' && e.distance >= 83) ||
                (name === 'parking' && e.car.x > 68) ||
                (name === 'intersection' && e.stage === 5 && e.distance > 205) ||
                (name === 'emergency' && e.activeAlert) ||
                (name === 'acceleration' && e.stage === 7 && e.peak > 22)
              )
                break
            }
            hook.render(view)
            return {
              at: e.distance,
              stage: e.stage,
              done: e.done,
              failure: e.failure,
              score: e.score,
              seen: window.seen,
              log: e.log.map((l) => [l.code, l.points]),
              parking: e.locked,
              light: e.crossed,
              alert: e.clear,
              finish: e.finish,
            }
          },
          { name, view },
        )
        expect(state.failure).toBe('')
        await capture(page, name)
        if (name === 'result' || name === 'fail') {
          expect(state).toMatchObject({
            done: true,
            parking: true,
            light: true,
            alert: true,
            finish: true,
            seen: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            score: mistakes ? 67 : 100,
            log: mistakes
              ? [
                  ['startSignal', 5],
                  ['speed', 3],
                  ['rollback', 10],
                  ['edge', 15],
                ]
              : [],
          })
          await expect(page.locator('#result h2')).toHaveText(mistakes ? '불합격' : '합격')
          await page.locator('#retry').click()
          expect(await page.evaluate(() => window.__exam.read().progress)).toBe(0)
        } else expect(state.done, name).toBe(false)
      }
    },
  )
}

test('시험 지시 누락의 항목별 감점과 적색 신호위반 실격', async ({ page }) => {
  await page.evaluate(() => window.__exam.manual(true))
  await page.locator('#exam').click()
  for (const red of [false, true]) {
    const outcome = await page.evaluate(async (redLight) => {
      const src = '/e2e/pilot.ts'
      const { Pilot } = await import(src)
      const pilot = new Pilot(false, !redLight, redLight)
      const hook = window.__exam
      const e = hook.read()
      for (let i = 0; i < 60 * 480 && !e.done; i++) hook.step(pilot.drive(e, hook.press))
      hook.render()
      return {
        done: e.done,
        failure: e.failure,
        signal: e.signal,
        points: e.log.map((l) => l.points),
        codes: e.log.map((l) => l.code),
      }
    }, red)
    expect(outcome.done).toBe(true)
    if (red) {
      expect(outcome.signal).toBe('red')
      expect(outcome.failure).toContain('신호위반')
      await expect(page.locator('#result h2')).toHaveText('실격')
    } else {
      expect(outcome.failure).toBe('')
      expect(outcome.codes).toEqual([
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
      expect(outcome.points).toEqual([5, 5, 10, 5, 5, 10, 10, 5, 5, 10, 10, 10, 10, 5])
      await page.locator('#retry').click()
    }
  }
})

test('오프라인 단일 HTML과 작은 화면의 운전 버튼', async ({ page }) => {
  await page.screenshot({ path: 'screenshots/mobile.png' })
  await page.locator('#exam').click()
  await expect(page.locator('#stage')).toHaveText('기본조작')
  await page.locator('[data-code="KeyB"]').click()
  await page.locator('[data-code="KeyI"]').click()
  await expect(page.locator('#stage')).toHaveText('출발')
  await expect(page.locator('#touch')).toBeVisible()
  await page.screenshot({ path: 'screenshots/mobile-drive.png' })
  await page.locator('[data-code="KeyB"]').click()
  await expect(page.locator('#result')).toContainText('안전띠 해제')
})
