import { length, marks as m, road } from './course'
import { limit, stages, type Exam } from './exam'

const paths = {
  wheel:
    '<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="2"/><path d="M3 10Q12 7 21 10M3 12Q10 12 10 21M21 12Q14 12 14 21"/>',
  flag: '<path d="M5 22V4M5 4c6-5 9 4 16-1v11c-7 5-10-4-16 1"/><path fill="currentColor" stroke="none" d="M5 4l5-1v4H5v4h5v3l5 1v-4h5V7h-5V4l-5-1v4h5v4h-5V7H5z"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5"/>',
  audio: '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  keys: '<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5.5 9h.1m4 0h.1m4 0h.1m4 0h.1M5.5 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  camera:
    '<path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2z"/><circle cx="12" cy="13" r="3.5"/>',
  home: '<path d="M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9"/>',
  time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4m4 5 2-2"/>',
  restart: '<path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 1 8"/>',
  forward: '<path d="M12 21V3m-8 8 8-8 8 8"/>',
  turn: '<path d="M6 21V11q0-3 3-3h11M14 2l6 6-6 6"/>',
  warning: '<path d="M12 3 1.5 21h21L12 3zM12 10v4m0 3v.1"/>',
  check: '<path d="M5 12l5 5 10-11"/>',
  map: '<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/>',
}
export type Icon = keyof typeof paths
export const icon = (id: Icon) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths[id]}</svg>`
export const $ = (s: string) => document.getElementById(s)!
const logo = `<div class="logo"><svg viewBox="0 0 49 32"><path fill="currentColor" d="M0 32 17 0h8l-3 11h3l2-11h6l10 32H24l1-9h-5l-3 9zm21-18-1 5h5v-5z" fill-rule="evenodd"/></svg>DRIVE<span>LAB</span></div>`
const pad = (v: number) => String(v).padStart(2, '0')
export function clock(s: number) {
  s = Math.ceil(Math.max(0, s))
  return pad(Math.floor(s / 60)) + ':' + pad(s % 60)
}
const path = Array.from({ length: Math.ceil(length) }, (_, i) => road(i))
  .map((p) => p.x.toFixed(1) + ',' + p.z.toFixed(1))
  .join(' ')
export const minimap = `<svg viewBox="-75 -208 165 248" id="route">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="${path}" stroke="#4b5a6e" stroke-width="13"/>
    <polygon points="${path}" pathLength="1000" id="traveled" stroke="#ffd340" stroke-width="8"/>
    <path d="M59 -144h12" stroke="#a2b4bf" stroke-width="10"/>
  </g>
  ${[35, m.park, m.junction, m.accel, m.finish].map((d) => `<circle cx="${road(d).x}" cy="${road(d).z}" r="5" fill="white"/>`).join('')}
  <path id="location" d="M0-16 12 12 0 8-12 12z" fill="#ffce1f" stroke="#101a27" stroke-width="3" stroke-linejoin="round"/></svg>`
const hotkeys = [
  ['W / ↑', '가속'],
  ['S / ↓ / Space', '브레이크'],
  ['A D / ← →', '좌우 조향'],
  ['P R N 1', '기어 P · R · N · D'],
  ['Q / E', '좌우 지시등'],
  ['H', '비상등'],
  ['I', '시동'],
  ['B', '안전띠'],
  ['F', '주차브레이크'],
  ['C', '시점 전환'],
  ['M', '소리 전환'],
  ['Esc', '조작법 · 일시정지'],
]
export const layout = `
<section id="home">
  ${logo}
  <div class="hero">
    <div class="class"><i></i> 2종 보통 <b></b> 자동변속기</div>
    <h1>장내 기능시험<br><em>시뮬레이터</em></h1>
    <div class="actions">
      <button class="gold" id="free">${icon('wheel')}바로 운전</button>
      <button id="exam">${icon('flag')}기능시험 시작</button>
    </div>
  </div>
  <div class="disclaimer">${icon('info')} 실제 시험과 차이가 있는 비공식 연습용 시뮬레이터입니다.</div>
</section>
<nav>
  <button id="camera" title="시점 전환 (C)" hidden>${icon('camera')}<span id="view"></span></button>
  <button id="sound" title="소리 켜기 (M)" aria-label="소리 켜기">${icon('mute')}</button>
  <button id="help">${icon('keys')} 조작법</button>
  <button id="exit" title="처음으로" aria-label="처음으로" hidden>${icon('home')}</button>
</nav>
<main id="drive" hidden>
  <div id="cockpit"></div>
  <section id="task" class="panel">
    <div id="direction"></div>
    <div class="taskcopy"><div class="meta"><b id="count"></b><span id="next"></span></div>
    <h2 id="stage"></h2><div id="tip"></div></div>
    <div id="bar"></div>
  </section>
  <div id="summary" class="panel"><b id="score"></b><span id="time"></span></div>
  <div id="map" class="panel">${minimap}</div>
  <div id="events"></div>
  <div id="center"></div>
  <div id="dash">
    <div class="switches" id="controls">
      ${[
        ['I', '시동'],
        ['B', '안전띠'],
        ['F', '주차브레이크'],
      ]
        .map(([key, name]) => `<button data-code="Key${key}"><kbd>${key}</kbd>${name}</button>`)
        .join('')}
    </div>
    <div id="meter">
      <svg viewBox="0 0 240 110" id="dial"><path d="M10 105A111 111 0 0 1 230 105" pathLength="100"/><path id="rpm" d="M10 105A111 111 0 0 1 230 105" pathLength="100"/></svg>
      <div id="readout"><span id="gear"></span><strong id="speed">0</strong><small>km/h</small></div>
      <div id="signals"><button data-code="KeyQ">◀ <small>Q</small></button>
      <button data-code="KeyH">${icon('warning')}<small>H</small></button>
      <button data-code="KeyE"><small>E</small> ▶</button></div>
    </div>
    <div id="gears" class="switches">${['P', 'R', 'N', 'D'].map((g, i) => `<button data-code="${i === 3 ? 'Digit1' : 'Key' + g}"><b>${g}</b><kbd>${i === 3 ? '1' : g}</kbd></button>`).join('')}</div>
  </div>
  <div id="touch">
    <button data-pedal="KeyA">◀</button><button data-pedal="KeyD">▶</button>
    <button data-pedal="KeyS">제동</button><button data-pedal="KeyW">가속</button>
  </div>
</main>
<dialog id="instructions">
  <header><h2>조작법</h2><button id="close" aria-label="닫기">${icon('close')}</button></header>
  <div class="keygrid">${hotkeys.map(([key, name]) => `<div>${name}<kbd>${key}</kbd></div>`).join('')}</div>
  <p>정차한 상태에서 기어를 바꾸세요. 브레이크를 놓으면 D는 전진하고 R은 후진합니다. 경사로에서는 뒤로 밀릴 수 있습니다.</p>
  <p>주차할 때는 C를 눌러 위에서 보세요. 차의 뒷바퀴를 하늘색 선에 맞춘 뒤 R로 바꾸고 오른쪽으로 꺾어 후진하세요.</p>
  <button class="gold" id="resume">확인</button>
</dialog>
<dialog id="result"></dialog>
`
export function result(e: Exam) {
  return `<div class="resultTitle">${icon('flag')} 기능시험 결과</div>
    <h2 class="${e.passed ? 'pass' : 'fail'}">${e.passed ? '합격' : e.failure ? '실격' : '불합격'}</h2>
    <div class="total"><strong>${e.score}</strong> / 100점</div>
    <p>${e.failure || '주행 시간 ' + clock(e.time) + '　·　합격 기준 80점 이상'}</p>
    <div class="history">${e.log.map((l) => `<div><time>${clock(l.at)}</time>${l.label}<b>−${l.points}점</b></div>`).join('') || '<div>감점 내역이 없습니다.</div>'}</div>
    <div class="actions"><button id="return">${icon('home')}처음으로</button><button class="gold" id="retry">${icon('restart')}다시하기</button></div>`
}

const cockpit = `<svg viewBox="0 0 1280 800" preserveAspectRatio="none" width="100%" height="100%">
  <defs>
    <linearGradient id="hood" x2="0" y2="1"><stop stop-color="#ffc938"/><stop offset=".13" stop-color="#ffae00"/><stop offset="1" stop-color="#603a02"/></linearGradient>
    <linearGradient id="leather" x2="0" y2="1"><stop stop-color="#3c4855"/><stop offset=".35" stop-color="#192331"/><stop offset="1" stop-color="#081420"/></linearGradient>
    <linearGradient id="plastic"><stop stop-color="#08111c"/><stop offset=".26" stop-color="#3e4a5a"/><stop offset=".48" stop-color="#101723"/><stop offset="1" stop-color="#050a14"/></linearGradient>
  </defs>
  <path fill="url(#hood)" d="M0 581Q600 531 1280 584V800H0Z"/>
  <path fill="url(#plastic)" d="M0 0h92L15 480l64 155H0zm1280 0h-54l54 390z"/>
  <path fill="#0d1520" d="M0 545Q570 603 1280 559V800H0Z"/>
  <g fill="#111922" stroke="#253247" stroke-width="3">
    <path d="M116 569 127 560 504 572 513 579Z"/>
    <path d="M632 578 640 574 1015 563 1019 568Z"/>
  </g>
  <path fill="url(#leather)" d="M0 560Q520 614 1280 575V800H0Z"/>
  <path fill="#0c131f" d="M0 676 Q610 709 1280 665V800H0Z"/>
  <path fill="none" stroke="#808994" stroke-width="5" d="M0 673Q610 706 1280 662"/>
  <path fill="none" stroke="#5b6370" stroke-width="2" stroke-dasharray="5 5" d="M0 653Q610 686 1280 642"/>
  <g fill="#111c29" stroke="#525e6c" stroke-width="3">
    <path d="M40 586L216 601 200 631 22 618Z"/>
    <path d="M1240 589L1064 604 1080 634 1258 622Z"/>
    <path d="M37 597 208 611M32 608 203 621M1243 600 1072 614M1248 611 1077 624" stroke="#384351"/>
  </g>
  <path fill="#111924"  stroke="#3a414a" stroke-width="7" d="M340 800Q355 572 454 567Q620 538 826 567Q925 572 940 800Z"/>
</svg>
<div class="rim"><div id="wheel"><i></i></div></div>`
const meters = (d: number) => Math.max(0, Math.ceil(d)) + 'm'
function guide(e: Exam): [Icon, string, string?] {
  const c = e.car,
    d = e.distance
  const back = Math.max(0, e.hillMax + c.z - 3.52)
  if (e.activeAlert) {
    if (e.stoppedAt < 0) return ['warning', '즉시 멈추세요!', '급정지 · Space']
    if (e.releaseAt < 0) return ['warning', '비상등을 켜세요', '비상등 · H']
    if (e.time < e.releaseAt) return ['warning', '정지 상태를 유지하세요', '해제 대기']
    return ['forward', '비상등을 끄고 출발하세요', '돌발 해제 · H']
  }
  if (!c.belt) return ['wheel', 'B 키로 안전띠를 착용하세요']
  if (!c.ignition) return ['wheel', 'I 키를 눌러 시동을 거세요']
  if (c.handbrake && e.stage !== 4 && (e.started || (c.gear === 'D' && c.signal === -1)))
    return ['wheel', 'F 키로 주차브레이크를 해제하세요']
  if (e.free && (d < 12 || e.stage >= 6)) return ['forward', 'W 가속　S 제동　A D 조향']
  switch (e.stage) {
    case 0:
    case 1:
      if (c.gear !== 'D') return ['wheel', '브레이크를 밟고 1 키로 D에 놓으세요']
      if (!e.started && c.signal !== -1) return ['turn', 'Q 키로 좌측 지시등을 켜세요']
      if (!e.started) return ['forward', '브레이크를 놓고 천천히 출발하세요']
      return ['forward', '시속 20km 이하로 주행하세요']
    case 2:
      if (d >= 40) return ['forward', '내리막에서 속도를 줄이세요']
      if (e.hillAt >= 0)
        return [
          'forward',
          'W 키로 경사를 올라가세요',
          back > 0.02
            ? '밀림 ' + back.toFixed(2) + 'm'
            : '정지 확인 · ' + Math.ceil(30 - e.time + e.hillAt) + '초',
        ]
      if (e.hillHold > 0) return ['warning', '브레이크를 계속 밟으세요']
      if (d >= 29.48 && d <= 35.48) return ['warning', '정지 구역입니다. 완전히 멈추세요']
      return [
        'forward',
        d < 29.48 ? '흰 선 사이에 앞범퍼를 멈추세요' : '경사로를 통과하세요',
        meters(29.48 - d) + ' 앞 정지 구역',
      ]
    case 3:
      if (d < m.right + 13)
        return ['turn', 'E 우측 지시등을 켜고 우회전하세요', meters(m.right - d) + ' 앞 우회전']
      return ['turn', 'Q 좌측 지시등을 켜고 좌회전하세요', meters(m.left - d) + ' 앞 좌회전']
    case 4:
      if (e.locked) {
        if (c.gear !== 'D') return ['forward', '1 키로 D에 놓고 F 키로 브레이크를 푸세요']
        if (c.handbrake) return ['forward', 'F 키로 주차브레이크를 해제하세요']
        return [
          'forward',
          c.x > 64 ? '점선을 따라 직진 후 우측으로 꺾으세요' : '오른쪽으로 돌려 주행 차로에 합류하세요',
        ]
      }
      if (e.confirmed && c.x > 69.9) return ['check', 'F 주차브레이크를 채우세요']
      if (c.gear === 'R')
        return [
          'wheel',
          Math.cos(c.yaw) > 0.33
            ? '오른쪽 끝까지 돌려 후진하세요'
            : '바퀴를 펴고 노란 선에 뒷바퀴를 맞추세요',
        ]
      return [
        'wheel',
        d < m.pivot - 1 ? '하늘색 선에 뒷바퀴를 맞추세요 · C 시점' : '정지 후 R 키로 후진 기어를 넣으세요',
      ]
    case 5:
      if (e.crossed || d > m.stop) return ['turn', '좌회전 후 차로를 따라가세요']
      return [
        'turn',
        e.signal === 'green' ? 'Q 좌측 지시등을 켜고 좌회전하세요' : '흰 정지선 앞에서 기다리세요',
        meters(m.stop - d - 3.52) + ' 앞 정지선',
      ]
    case 6:
      return ['forward', e.clear ? '왼쪽 굽은 길로 주행하세요' : '돌발 안내에 대비하세요']
    case 7:
      if (d < m.accel)
        return ['forward', '가속 시작선까지 20km/h 이하로 주행하세요', meters(m.accel - d) + ' 앞 가속 시작']
      return [
        'forward',
        e.peak < 20 ? '20km/h 이상으로 가속하세요' : '종료선 전에 20km/h 이하로 감속하세요',
        meters(m.decel - d) + ' 남음',
      ]
    default:
      return [
        'flag',
        e.finish
          ? '이제 완전히 정지하세요'
          : d > m.finish - 28
            ? 'E 우측 지시등을 켜고 종료선을 통과하세요'
            : '왼쪽 굽은 길을 따라가세요',
        meters(m.finish - d) + ' 앞 종료선',
      ]
  }
}

function html(id: string, txt: string) {
  const node = $(id)
  if (node.dataset.html !== txt) {
    node.innerHTML = txt
    node.dataset.html = txt
  }
}
export function initDash() {
  $('cockpit').innerHTML = cockpit
}
export function hud(e: Exam, view: number) {
  const d = e.distance,
    c = e.car
  const [kind, tip, more] = guide(e)
  const urgent = e.activeAlert
  const status = e.free ? '자유주행' : stages[e.stage]
  $('drive').className = (view === 0 ? 'inside ' : '') + (urgent ? 'urgent' : '')
  $('view').textContent = ['운전석', '3인칭', '위에서 보기'][view]
  html('direction', icon(kind))
  $('direction').classList.toggle('flip', kind === 'turn' && (e.stage !== 3 || d > m.right + 13))
  html('stage', urgent ? '돌발상황' : status)
  html('count', e.free ? '연습용' : pad(e.stage + 1) + ' / 09')
  html(
    'next',
    e.free
      ? stages[e.stage]
      : (!e.started && e.readyAt >= 0 ? '출발까지 ' + clock(30 - e.time + e.readyAt) : more) ||
          (e.stage === 4
            ? '남은 시간 ' + clock(120 - e.time + e.parkAt)
            : e.stage === 8
              ? '정지 후 결과 확인'
              : '다음　' + stages[e.stage + 1]),
  )
  html('tip', tip)
  $('bar').style.width = Math.min(100, (100 * e.progress) / m.finish) + '%'
  const speed = Math.abs(c.v) * 3.6
  const allowed = d >= m.accel && d < m.decel
  const blink = e.time % 1 < 0.55
  html('score', e.free ? '채점 없음' : e.score + '<small>점</small>')
  html('time', e.free ? icon('wheel') + ' 연습용' : icon('time') + clock(limit - e.elapsed))
  $('traveled').setAttribute('stroke-dasharray', (Math.max(0, d) / length) * 1000 + ' 1000')
  $('location').setAttribute('transform', `translate(${c.x},${c.z}) rotate(${(c.yaw * 180) / Math.PI})`)
  html('gear', c.gear)
  html('speed', String(Math.round(speed)))
  $('meter').classList.toggle('danger', speed > 20 && !allowed)
  $('rpm').style.strokeDasharray = Math.min(100, speed * 3.2) + ' 100'
  $('wheel').style.transform = 'rotate(' + c.steer * 570 + 'deg)'
  const flags = [c.ignition, c.belt, c.handbrake]
  Array.from($('controls').children).forEach((node, i) => node.classList.toggle('on', flags[i]))
  Array.from($('signals').children).forEach((node, i) => {
    const on = c.hazard || (i !== 1 && c.signal === i - 1)
    node.classList.toggle('on', on)
    node.classList.toggle('blink', on && blink)
  })
  Array.from($('gears').children).forEach((node, i) => node.classList.toggle('on', c.gear === 'PRND'[i]))
  html(
    'events',
    e.log
      .slice(-3)
      .map((l) => `<div class="${e.time - l.at < 4 ? 'fresh' : ''}">${l.label}<b>−${l.points}</b></div>`)
      .join(''),
  )
  let message = ''
  if (urgent) message = icon('warning') + ' ' + tip
  else if (e.stage === 5 && !e.crossed && d < m.stop)
    message =
      `<i class="${e.signal}"></i>` + { red: '정지', green: '좌회전', yellow: '주의 · 정지' }[e.signal]
  else if (e.stage === 2 && e.hillHold > 0 && e.hillAt < 0)
    message = '정지 유지 · ' + ((180 - e.hillHold) / 60).toFixed(1) + '초'
  else if (e.stage === 2 && d < 40 && d > 22)
    message =
      e.hillAt >= 0
        ? '정지 확인 · 출발'
        : d < 29.48
          ? '정지 구역까지 ' + meters(29.48 - d)
          : d <= 35.48
            ? '정지　Space'
            : '정지 구역 통과'
  else if (e.stage === 4 && e.locked) message = '주차 확인'
  else if (e.stage === 4 && c.gear === 'R' && c.x >= 70.35 && c.x < 72) message = '정지　Space'
  else if (c.gear === 'R' && view === 0) message = '후진 중 · C 키로 시점 전환'
  else if (view === 2 && e.stage === 4)
    message = c.gear === 'R' ? '후진 예상 궤적' : '하늘색 점선 · 뒷바퀴 경로'
  html('center', message)
}
