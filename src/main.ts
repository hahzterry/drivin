
import './style.css'
import { createView } from './scene'
import { Exam, tick } from './exam'
import { idle, type Command, type Input } from './car'
import { $, hud, icon, initDash, layout, result } from './ui'
import './drivin-courses.mjs'

/* =========================================================
   DRIVIN.COURSES
   American Driving Simulator
   PLAY. PRACTICE. PASS.
========================================================= */

const BRAND = {
  name: 'DRIVIN',
  domain: 'drivin.courses',
  version: '1.0.0',
  colors: {
    amber: '#FFB800',
    asphalt: '#111820',
    surface: '#1B2530',
    panel: '#232E3A',
    cream: '#F5F3ED',
    white: '#FFFFFF',
    muted: '#94A3B8',
    border: '#344250',
    success: '#16803D',
    danger: '#DC2626',
    warning: '#F97316',
  },
} as const

/* =========================================================
   BRAND INITIALIZATION
========================================================= */

function applyBrand() {
  const root = document.documentElement

  root.lang = 'en-US'

  root.style.setProperty('--drivin-bg', BRAND.colors.asphalt)
  root.style.setProperty('--drivin-surface', BRAND.colors.surface)
  root.style.setProperty('--drivin-panel', BRAND.colors.panel)
  root.style.setProperty('--drivin-accent', BRAND.colors.amber)
  root.style.setProperty('--drivin-accent-hover', '#FFD15C')
  root.style.setProperty('--drivin-light', BRAND.colors.cream)
  root.style.setProperty('--drivin-text', BRAND.colors.white)
  root.style.setProperty('--drivin-muted', BRAND.colors.muted)
  root.style.setProperty('--drivin-border', BRAND.colors.border)
  root.style.setProperty('--drivin-success', BRAND.colors.success)
  root.style.setProperty('--drivin-danger', BRAND.colors.danger)
  root.style.setProperty('--drivin-warning', BRAND.colors.warning)

  root.style.setProperty(
    '--drivin-font-display',
    '"Barlow Condensed", Impact, sans-serif',
  )

  root.style.setProperty(
    '--drivin-font-heading',
    '"Barlow", Arial, sans-serif',
  )

  root.style.setProperty(
    '--drivin-font-body',
    '"Inter", Arial, sans-serif',
  )

  root.style.setProperty(
    '--drivin-font-dashboard',
    '"Rajdhani", Arial, sans-serif',
  )

  document.title =
    'Free Driving Test Simulator Online | DRIVIN.COURSES'

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', BRAND.colors.asphalt)

  document.body.dataset.brand = 'drivin'
}

/* =========================================================
   SAFE LOCAL STORAGE
========================================================= */

const STORAGE = {
  sound: 'drivin.sound.enabled',
  sessions: 'drivin.sessions.total',
  completed: 'drivin.sessions.completed',
  passed: 'drivin.sessions.passed',
}

function readStorage(key: string, fallback = '') {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Gameplay remains available without local storage.
  }
}

function incrementStorage(key: string) {
  const previous = Number(readStorage(key, '0'))
  const next = Number.isFinite(previous) ? previous + 1 : 1

  writeStorage(key, String(next))

  return next
}

/* =========================================================
   ANALYTICS EVENTS
========================================================= */

type AnalyticsValue = string | number | boolean

type AnalyticsData = Record<string, AnalyticsValue>

function track(event: string, data: AnalyticsData = {}) {
  const payload = {
    event,
    platform: BRAND.domain,
    version: BRAND.version,
    timestamp: Date.now(),
    ...data,
  }

  window.dispatchEvent(
    new CustomEvent('drivin:analytics', {
      detail: payload,
    }),
  )

  const analyticsWindow = window as Window & {
    dataLayer?: Array<Record<string, unknown>>
  }

  analyticsWindow.dataLayer?.push(payload)
}

/* =========================================================
   KEYBOARD CONTROLS
========================================================= */

const switches: Record<string, Command> = {
  KeyP: 'P',
  KeyR: 'R',
  KeyN: 'N',

  Digit1: 'D',
  Numpad1: 'D',

  KeyQ: 'left',
  KeyE: 'right',
  KeyH: 'hazard',

  KeyI: 'ignition',
  KeyB: 'belt',
  KeyF: 'handbrake',
}

const pedalCodes = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
])

const keys = new Set<string>()

const pointers = new Map<number, string>()

function clearInputs() {
  keys.clear()
  pointers.clear()

  document
    .querySelectorAll('[data-pedal].is-pressed')
    .forEach((element) => {
      element.classList.remove('is-pressed')
    })
}

function pedals(): Input {
  const activePointers = new Set(pointers.values())

  const down = (...list: string[]) =>
    Number(
      list.some(
        (key) => keys.has(key) || activePointers.has(key),
      ),
    )

  const brake = down('KeyS', 'ArrowDown', 'Space')

  return {
    steer:
      down('KeyD', 'ArrowRight') -
      down('KeyA', 'ArrowLeft'),

    // Brake takes priority when both pedals are pressed.
    gas: brake ? 0 : down('KeyW', 'ArrowUp'),

    brake,
  }
}

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
    )
  )
}

/* =========================================================
   AUTOMOTIVE AUDIO FEEDBACK
========================================================= */

let audio: AudioContext | undefined

let muted = readStorage(STORAGE.sound, 'false') !== 'true'

async function unlockAudio() {
  if (muted) return

  try {
    audio ??= new AudioContext()

    if (audio.state === 'suspended') {
      await audio.resume()
    }
  } catch {
    // Audio failure must not interrupt gameplay.
  }
}

function tone(
  hz: number,
  duration = 0.11,
  type: OscillatorType = 'sine',
  gain = 0.045,
) {
  if (muted || !audio || audio.state !== 'running') {
    return
  }

  try {
    const wave = audio.createOscillator()
    const volume = audio.createGain()

    const now = audio.currentTime

    wave.type = type
    wave.frequency.setValueAtTime(hz, now)

    volume.gain.setValueAtTime(0.0001, now)

    volume.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, gain),
      now + 0.015,
    )

    volume.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration,
    )

    wave.connect(volume)
    volume.connect(audio.destination)

    wave.start(now)
    wave.stop(now + duration + 0.02)

    wave.onended = () => {
      wave.disconnect()
      volume.disconnect()
    }
  } catch {
    // Ignore noncritical audio errors.
  }
}

function updateSoundButton() {
  const button = $('sound')

  button.innerHTML = icon(muted ? 'mute' : 'audio')

  button.title = muted
    ? 'Enable sound (M)'
    : 'Mute sound (M)'

  button.setAttribute('aria-label', button.title)
  button.setAttribute('aria-pressed', String(!muted))
}

async function toggleSound() {
  muted = !muted

  writeStorage(STORAGE.sound, String(!muted))

  updateSoundButton()

  if (!muted) {
    await unlockAudio()
    tone(740, 0.13)
  }

  track('drivin_sound_changed', {
    enabled: !muted,
  })
}

function successSound() {
  tone(523, 0.18)

  window.setTimeout(() => {
    tone(659, 0.18)
  }, 120)

  window.setTimeout(() => {
    tone(784, 0.35)
  }, 240)
}

function warningSound() {
  tone(230, 0.3, 'triangle', 0.035)
}

/* =========================================================
   DRIVING SESSION TRACKING
========================================================= */

interface DrivingSession {
  id: string
  mode: 'practice' | 'road-test'
  startedAt: number
  activeSeconds: number
  completed: boolean
}

function createSession(free: boolean): DrivingSession {
  return {
    id:
      globalThis.crypto?.randomUUID?.() ??
      `drivin-${Date.now()}-${Math.random().toString(36).slice(2)}`,

    mode: free ? 'practice' : 'road-test',

    startedAt: Date.now(),
    activeSeconds: 0,
    completed: false,
  }
}

/* =========================================================
   ENGLISH INTERFACE ACCESSIBILITY
========================================================= */

function localizeControls() {
  const labels: Record<string, string> = {
    free: 'Free Drive',
    exam: 'Start Road Test',
    exit: 'Exit Driving Course',
    camera: 'Change Camera View (C)',
    help: 'Driving Instructions',
    resume: 'Resume Driving',
    close: 'Close Instructions',
  }

  Object.entries(labels).forEach(([id, label]) => {
    const element = document.getElementById(id)

    if (!element) return

    element.setAttribute('aria-label', label)
    element.setAttribute('title', label)
  })

  const pedalLabels: Record<string, string> = {
    KeyW: 'Accelerator',
    ArrowUp: 'Accelerator',
    KeyS: 'Brake',
    ArrowDown: 'Brake',
    Space: 'Brake',
    KeyA: 'Steer Left',
    ArrowLeft: 'Steer Left',
    KeyD: 'Steer Right',
    ArrowRight: 'Steer Right',
  }

  document
    .querySelectorAll<HTMLButtonElement>('[data-pedal]')
    .forEach((button) => {
      const code = button.dataset.pedal ?? ''

      button.setAttribute(
        'aria-label',
        pedalLabels[code] ?? 'Driving Control',
      )

      button.style.touchAction = 'none'
      button.style.userSelect = 'none'
    })
}

/* =========================================================
   ORIGINAL TESTING INTERFACE
========================================================= */

export interface Controls {
  read: () => Readonly<Exam>
  press: (key: Command) => void
  step: (input: Partial<Input>, frames?: number) => void
  manual: (on: boolean) => void
  render: (view?: number) => void
}

declare global {
  interface Window {
    __exam: Controls
  }
}

/* =========================================================
   APPLICATION INITIALIZATION
========================================================= */

async function start() {
  applyBrand()

  $('app').innerHTML = layout

  initDash()
  localizeControls()
  updateSoundButton()

  // Do not block gameplay indefinitely on external fonts.
  try {
    await Promise.race([
      Promise.allSettled([
        document.fonts.load('900 32px "Barlow Condensed"'),
        document.fonts.load('700 24px Rajdhani'),
      ]),

      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 1500)
      }),
    ])
  } catch {
    // Continue using fallback system fonts.
  }

  const draw = createView(
    $('world') as HTMLCanvasElement,
  )

  const help = $('instructions') as HTMLDialogElement

  const report = $('result') as HTMLDialogElement

  let e = new Exam()

  let view = -1
  let manual = false
  let prev = 0
  let lag = 0

  let currentFree = false

  let session: DrivingSession | null = null

  let resultPresented = false

  /* =======================================================
     SESSION COMPLETION
  ======================================================= */

  function completeSession() {
    if (!session || session.completed) return

    session.completed = true

    incrementStorage(STORAGE.completed)

    if (e.passed && !currentFree) {
      incrementStorage(STORAGE.passed)
    }

    const summary = {
      sessionId: session.id,
      mode: session.mode,
      passed: e.passed,
      durationSeconds: Math.round(session.activeSeconds),
      loggedEvents: e.log.length,
    }

    track('drivin_session_completed', summary)

    window.dispatchEvent(
      new CustomEvent('drivin:session-completed', {
        detail: summary,
      }),
    )
  }

  /* =======================================================
     RENDERING
  ======================================================= */

  function render() {
    draw(e, view)

    if (view < 0) return

    hud(e, view)

    if (e.done && !report.open && !resultPresented) {
      resultPresented = true

      clearInputs()
      completeSession()

      if (e.passed) {
        successSound()
      } else {
        warningSound()
      }

      report.innerHTML = result(e)

      $('return').onclick = () => begin(-1)

      $('retry').onclick = () => begin(0, currentFree)

      report.showModal()
    }
  }

  /* =======================================================
     START / EXIT DRIVING SESSION
  ======================================================= */

  function begin(mode: number, free = false) {
    if (report.open) report.close()

    if (help.open) help.close()

    if (session && !session.completed && view >= 0) {
      track('drivin_session_exited', {
        sessionId: session.id,
        mode: session.mode,
        durationSeconds: Math.round(session.activeSeconds),
      })
    }

    clearInputs()

    currentFree = free
    resultPresented = false

    e = new Exam(free)

    view = mode
    lag = 0
    prev = 0

    const home = view < 0

    $('home').hidden = !home

    for (const id of ['camera', 'exit', 'drive']) {
      $(id).hidden = home
    }

    document.body.classList.toggle('playing', !home)

    document.body.dataset.drivingMode = home
      ? 'home'
      : free
        ? 'practice'
        : 'road-test'

    if (home) {
      session = null

      document.title =
        'Free Driving Test Simulator Online | DRIVIN.COURSES'
    } else {
      session = createSession(free)

      incrementStorage(STORAGE.sessions)

      document.title = free
        ? 'Free Drive | DRIVIN.COURSES'
        : 'Road Test Simulator | DRIVIN.COURSES'

      track('drivin_session_started', {
        sessionId: session.id,
        mode: session.mode,
        camera: view,
      })
    }

    render()

    void unlockAudio().then(() => {
      tone(570, 0.12)
    })
  }

  /* =======================================================
     CAMERA SYSTEM
  ======================================================= */

  function next() {
    if (view < 0) return

    view = (view + 1) % 3

    render()

    track('drivin_camera_changed', {
      camera: view,
    })
  }

  /* =======================================================
     PAUSE / INSTRUCTIONS
  ======================================================= */

  function toggleHelp() {
    clearInputs()

    lag = 0
    prev = 0

    if (help.open) {
      help.close()
    } else {
      help.showModal()
    }

    document.body.classList.toggle(
      'drivin-paused',
      help.open,
    )
  }

  /* =======================================================
     VEHICLE COMMANDS
  ======================================================= */

  function press(key: Command) {
    if (!key || view < 0 || help.open || e.done) {
      return
    }

    e.press(key)

    tone(380, 0.065)

    if (e.done) {
      render()
    } else {
      hud(e, view)
    }
  }

  /* =======================================================
     MENU CONTROLS
  ======================================================= */

  $('free').onclick = () => begin(0, true)

  $('exam').onclick = () => begin(0)

  $('exit').onclick = () => begin(-1)

  $('camera').onclick = next

  $('help').onclick =
    $('resume').onclick =
    $('close').onclick =
      toggleHelp

  $('sound').onclick = () => {
    void toggleSound()
  }

  report.oncancel = (event) => {
    event.preventDefault()
    begin(-1)
  }

  help.oncancel = (event) => {
    event.preventDefault()
    toggleHelp()
  }

  help.addEventListener('close', () => {
    clearInputs()
    prev = 0
    lag = 0

    document.body.classList.remove('drivin-paused')
  })

  /* =======================================================
     MOBILE VEHICLE SWITCHES
  ======================================================= */

  document
    .querySelectorAll<HTMLButtonElement>('[data-code]')
    .forEach((button) => {
      button.onclick = () => {
        const code = button.dataset.code

        if (!code) return

        const command = switches[code]

        if (command) {
          press(command)
        }
      }
    })

  /* =======================================================
     MULTI-TOUCH PEDAL CONTROLS
  ======================================================= */

  document
    .querySelectorAll<HTMLButtonElement>('[data-pedal]')
    .forEach((button) => {
      const code = button.dataset.pedal

      if (!code) return

      function release(event: PointerEvent) {
        pointers.delete(event.pointerId)

        const stillPressed = [...pointers.values()]
          .includes(code!)

        if (!stillPressed) {
          button.classList.remove('is-pressed')
        }

        if (button.hasPointerCapture(event.pointerId)) {
          button.releasePointerCapture(event.pointerId)
        }
      }

      button.onpointerdown = (event) => {
        if (
          view < 0 ||
          help.open ||
          report.open ||
          e.done
        ) {
          return
        }

        if (event.pointerType === 'mouse' && event.button !== 0) {
          return
        }

        event.preventDefault()

        pointers.set(event.pointerId, code)

        button.classList.add('is-pressed')

        try {
          button.setPointerCapture(event.pointerId)
        } catch {
          // Pointer capture may be unavailable.
        }

        void unlockAudio()
      }

      button.onpointerup = release

      button.onpointercancel = release

      button.onlostpointercapture = (event) => {
        pointers.delete(event.pointerId)

        if (![...pointers.values()].includes(code)) {
          button.classList.remove('is-pressed')
        }
      }

      button.oncontextmenu = (event) => {
        event.preventDefault()
      }
    })

  window.addEventListener('pointerup', (event) => {
    pointers.delete(event.pointerId)
  })

  window.addEventListener('pointercancel', (event) => {
    pointers.delete(event.pointerId)
  })

  /* =======================================================
     DESKTOP KEYBOARD CONTROLS
  ======================================================= */

  window.addEventListener('keydown', (event) => {
    if (
      report.open ||
      help.open ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      isEditableTarget(event.target)
    ) {
      return
    }

    const key = event.code

    if (key === 'Escape' && view >= 0) {
      event.preventDefault()

      toggleHelp()

      return
    }

    if (
      view >= 0 &&
      pedalCodes.has(key)
    ) {
      event.preventDefault()
    }

    if (event.repeat) return

    if (key === 'KeyM') {
      void toggleSound()
      return
    }

    if (view < 0 || e.done) return

    if (key === 'KeyC') {
      next()
      return
    }

    if (switches[key]) {
      press(switches[key])
    }

    if (pedalCodes.has(key)) {
      keys.add(key)
    }
  })

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code)
  })

  /* =======================================================
     FOCUS AND MOBILE APP SWITCHING
  ======================================================= */

  function resetTiming() {
    clearInputs()

    prev = 0
    lag = 0
  }

  window.addEventListener('blur', resetTiming)

  window.addEventListener('pagehide', resetTiming)

  window.addEventListener('resize', () => {
    render()
  })

  document.addEventListener(
    'visibilitychange',
    resetTiming,
  )

  window.addEventListener(
    'pointerdown',
    () => {
      void unlockAudio()
    },
    { once: true },
  )

  /* =======================================================
     ORIGINAL PHYSICS ENGINE
  ======================================================= */

  function update(input: Input) {
    const { stage, activeAlert } = e

    const count = e.log.length

    e.step(input)

    if (session && !session.completed) {
      session.activeSeconds += tick
    }

    if (e.activeAlert && !activeAlert) {
      tone(1120, 0.65, 'triangle', 0.035)

      track('drivin_alert_triggered', {
        mode: currentFree ? 'practice' : 'road-test',
      })
    } else if (count !== e.log.length) {
      warningSound()
    } else if (stage !== e.stage) {
      tone(810, 0.24)

      track('drivin_stage_changed', {
        stage: String(e.stage),
      })
    }
  }

  /* =======================================================
     PERFORMANCE-OPTIMIZED GAME LOOP
  ======================================================= */

  function frame(now: number) {
    requestAnimationFrame(frame)

    if (
      manual ||
      view < 0 ||
      e.done ||
      help.open ||
      report.open ||
      document.hidden
    ) {
      prev = 0
      lag = 0

      return
    }

    if (prev) {
      lag += Math.min(
        0.25,
        Math.max(0, (now - prev) / 1000),
      )
    }

    prev = now

    const input = pedals()

    // Preserve original speed-sensitive steering behavior.
    input.steer *= Math.max(
      0.55,
      1 - 0.125 * Math.max(
        0,
        Math.abs(e.car.v) - 1.45,
      ),
    )

    while (lag >= tick && !e.done) {
      update(input)

      lag -= tick
    }

    render()
  }

  /* =======================================================
     ORIGINAL AUTOMATED TEST SUPPORT
  ======================================================= */

  window.__exam = {
    read: () => e,

    press,

    manual: (on) => {
      manual = on

      resetTiming()
    },

    step: (input, n = 1) => {
      if (
        !manual ||
        view < 0 ||
        help.open ||
        report.open
      ) {
        return
      }

      for (let i = 0; i < n && !e.done; i++) {
        update({
          ...idle(),
          ...input,
        })
      }
    },

    render: (v = view) => {
      if (
        view >= 0 &&
        [0, 1, 2].includes(v)
      ) {
        view = v
      }

      render()
    },
  }

  /* =======================================================
     LAUNCH DRIVIN
  ======================================================= */

  begin(-1)

  document.body.classList.add('ready')

  window.dispatchEvent(
    new CustomEvent('drivin:ready'),
  )

  track('drivin_app_ready', {
    mobile: window.matchMedia('(pointer: coarse)').matches,
  })

  requestAnimationFrame(frame)
}

/* =========================================================
   APPLICATION ERROR HANDLING
========================================================= */

start().catch((error: unknown) => {
  console.error('[DRIVIN] Initialization failed:', error)

  const label = document.getElementById(
    'drivin-loading-label',
  )

  const retry = document.getElementById(
    'drivin-retry',
  )

  const loader = document.getElementById(
    'drivin-loader',
  )

  if (loader) {
    loader.classList.remove('is-hidden')
  }

  if (label) {
    label.textContent =
      'UNABLE TO START SIMULATOR. PLEASE RELOAD.'
  }

  if (retry) {
    retry.hidden = false
  }

  if (!loader) {
    const app = document.getElementById('app')

    if (app) {
      app.innerHTML = `
        <main style="
          min-height:100vh;
          display:grid;
          place-content:center;
          padding:24px;
          background:#111820;
          color:white;
          text-align:center;
          font-family:Arial,sans-serif;
        ">
          <h1 style="color:#FFB800">
            DRIVIN.COURSES
          </h1>

          <p>Unable to start the driving simulator.</p>

          <button id="drivin-error-reload" style="
            padding:14px 24px;
            background:#FFB800;
            color:#111820;
            border:0;
            border-radius:8px;
            font-weight:800;
            cursor:pointer;
          ">
            RELOAD SIMULATOR
          </button>
        </main>
      `

      document
        .getElementById('drivin-error-reload')
        ?.addEventListener('click', () => {
          window.location.reload()
        })
    }
  }
})
