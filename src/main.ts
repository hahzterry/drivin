import './style.css'
import { createView } from './scene'
import { Exam, tick } from './exam'
import { idle, type Command, type Input } from './car'
import { $, hud, icon, initDash, layout, result } from './ui'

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
const keys = new Set<string>()
function pedals(): Input {
  const down = (...list: string[]) => Number(list.some((k) => keys.has(k)))
  return {
    steer: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
    gas: down('KeyW', 'ArrowUp'),
    brake: down('KeyS', 'ArrowDown', 'Space'),
  }
}
let audio: AudioContext | undefined,
  muted = true
function tone(hz: number, duration = 0.11) {
  if (muted || !audio) return
  const wave = audio.createOscillator(),
    volume = audio.createGain()
  wave.frequency.value = hz
  volume.gain.value = 0.055
  volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration)
  wave.connect(volume).connect(audio.destination)
  wave.start()
  wave.stop(audio.currentTime + duration)
}
function toggleSound() {
  muted = !muted
  if (!muted) {
    audio ??= new AudioContext()
    audio.resume()
    tone(740)
  }
  $('sound').innerHTML = icon(muted ? 'mute' : 'audio')
  $('sound').title = muted ? '소리 켜기 (M)' : '소리 끄기 (M)'
  $('sound').setAttribute('aria-label', $('sound').title)
}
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

async function start() {
  $('app').innerHTML = layout
  initDash()
  await document.fonts.load('900 32px Pretendard')
  const draw = createView($('world') as HTMLCanvasElement)
  const help = $('instructions') as HTMLDialogElement,
    report = $('result') as HTMLDialogElement
  let e = new Exam(),
    view = -1,
    manual = false,
    prev = 0,
    lag = 0
  function render() {
    draw(e, view)
    if (view < 0) return
    hud(e, view)
    if (e.done && !report.open) {
      keys.clear()
      tone(e.passed ? 988 : 220, 0.55)
      report.innerHTML = result(e)
      $('return').onclick = () => begin(-1)
      $('retry').onclick = () => begin(0)
      report.showModal()
    }
  }
  function begin(mode: number, free = false) {
    report.close()
    keys.clear()
    e = new Exam(free)
    view = mode
    lag = 0
    prev = 0
    const home = view < 0
    $('home').hidden = !home
    for (const id of ['camera', 'exit', 'drive']) $(id).hidden = home
    document.body.classList.toggle('playing', !home)
    render()
    tone(570)
  }
  function next() {
    if (view >= 0) {
      view = (view + 1) % 3
      render()
    }
  }
  function toggleHelp() {
    keys.clear()
    if (help.open) help.close()
    else help.showModal()
    prev = 0
  }
  function press(key: Command) {
    if (view < 0 || help.open || e.done) return
    e.press(key)
    tone(380, 0.065)
    if (e.done) render()
    else hud(e, view)
  }
  $('free').onclick = () => begin(0, true)
  $('exam').onclick = () => begin(0)
  $('exit').onclick = () => begin(-1)
  $('camera').onclick = next
  $('help').onclick = $('resume').onclick = $('close').onclick = toggleHelp
  $('sound').onclick = toggleSound
  report.oncancel = (ev) => {
    ev.preventDefault()
    begin(-1)
  }
  help.oncancel = (ev) => {
    ev.preventDefault()
    toggleHelp()
  }
  document.querySelectorAll<HTMLButtonElement>('[data-code]').forEach((btn) => {
    btn.onclick = () => press(switches[btn.dataset.code!])
  })
  document.querySelectorAll<HTMLButtonElement>('[data-pedal]').forEach((btn) => {
    const code = btn.dataset.pedal!
    btn.onpointerdown = (ev) => {
      btn.setPointerCapture(ev.pointerId)
      keys.add(code)
    }
    btn.onlostpointercapture = () => keys.delete(code)
  })
  window.addEventListener('keydown', (ev) => {
    if (report.open || help.open || ev.ctrlKey || ev.metaKey || ev.altKey) return
    const key = ev.code
    if (key === 'Escape' && view >= 0) {
      ev.preventDefault()
      toggleHelp()
      return
    }
    if (view >= 0 && ['Space', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(key))
      ev.preventDefault()
    if (ev.repeat) return
    if (key === 'KeyM') toggleSound()
    if (view < 0) return
    if (key === 'KeyC') next()
    if (switches[key]) press(switches[key])
    keys.add(key)
  })
  window.addEventListener('keyup', (ev) => keys.delete(ev.code))
  window.addEventListener('blur', () => {
    keys.clear()
    prev = 0
  })
  window.addEventListener('resize', render)
  document.addEventListener('visibilitychange', () => {
    keys.clear()
    prev = 0
  })
  function update(input: Input) {
    const { stage, activeAlert } = e,
      count = e.log.length
    e.step(input)
    if (e.activeAlert && !activeAlert) tone(1120, 0.8)
    else if (count !== e.log.length) tone(230, 0.4)
    else if (stage !== e.stage) tone(810, 0.24)
  }
  function frame(now: number) {
    requestAnimationFrame(frame)
    if (manual || view < 0 || e.done || help.open || document.hidden) {
      prev = 0
      return
    }
    if (prev) lag += Math.min(0.25, (now - prev) / 1000)
    prev = now
    const input = pedals()
    // Tame full-lock keyboard inputs at road speed, keep the full range for parking.
    input.steer *= Math.max(0.55, 1 - 0.125 * Math.max(0, Math.abs(e.car.v) - 1.45))
    while (lag >= tick) {
      update(input)
      lag -= tick
    }
    render()
  }
  window.__exam = {
    read: () => e,
    press,
    manual: (on) => {
      manual = on
      lag = 0
      prev = 0
    },
    step: (input, n = 1) => {
      if (!manual || view < 0 || help.open) return
      for (let i = 0; i < n && !e.done; i++) update({ ...idle(), ...input })
    },
    render: (v = view) => {
      if (view >= 0 && [0, 1, 2].includes(v)) view = v
      render()
    },
  }
  begin(-1)
  document.body.classList.add('ready')
  requestAnimationFrame(frame)
}
start()
