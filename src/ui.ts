import { length, marks as m, road } from './course'
import { limit, stages, type Exam } from './exam'

const paths={
  wheel:'<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="2"/><path d="M3 10Q12 7 21 10M3 12Q10 12 10 21M21 12Q14 12 14 21"/>',
  flag:'<path d="M5 22V4M5 4c6-5 9 4 16-1v11c-7 5-10-4-16 1"/><path fill="currentColor" stroke="none" d="M5 4l5-1v4H5v4h5v3l5 1v-4h5V7h-5V4l-5-1v4h5v4h-5V7H5z"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5"/>',
  audio:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  keys:'<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5.5 9h.1m4 0h.1m4 0h.1m4 0h.1M5.5 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2z"/><circle cx="12" cy="13" r="3.5"/>',
  home:'<path d="M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4m4 5 2-2"/>',
  restart:'<path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 1 8"/>',
  forward:'<path d="M12 21V3m-8 8 8-8 8 8"/>',
  turn:'<path d="M6 21V11q0-3 3-3h11M14 2l6 6-6 6"/>',
  warning:'<path d="M12 3 1.5 21h21L12 3zM12 10v4m0 3v.1"/>',
  check:'<path d="M5 12l5 5 10-11"/>',
  map:'<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/>'
}
export type Icon=keyof typeof paths
export const icon=(id:Icon)=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths[id]}</svg>`
export const $=(s:string)=>document.getElementById(s)!
const logo=`<div class="logo"><svg viewBox="0 0 49 32"><path fill="currentColor" d="M0 32 17 0h8l-3 11h3l2-11h6l10 32H24l1-9h-5l-3 9zm21-18-1 5h5v-5z" fill-rule="evenodd"/></svg>DRIVE<span>LAB</span></div>`
const pad=(v:number)=>String(v).padStart(2,'0')
export function clock(s:number){
  s=Math.ceil(Math.max(0,s))
  return pad(Math.floor(s/60))+':'+pad(s%60)
}
const path=Array.from({length:Math.ceil(length)},(_,i)=>road(i)).map(p=>p.x.toFixed(1)+','+p.z.toFixed(1)).join(' ')
export const minimap=`<svg viewBox="-75 -208 165 248" id="route">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="${path}" stroke="#4b5a6e" stroke-width="13"/>
    <polygon points="${path}" pathLength="1000" id="traveled" stroke="#ffd340" stroke-width="8"/>
    <path d="M59 -144h12" stroke="#a2b4bf" stroke-width="10"/>
  </g>
  ${[35,m.park,m.junction,m.accel,m.finish].map(d=>`<circle cx="${road(d).x}" cy="${road(d).z}" r="5" fill="white"/>`).join('')}
  <path id="location" d="M0-16 12 12 0 8-12 12z" fill="#ffce1f" stroke="#101a27" stroke-width="3" stroke-linejoin="round"/></svg>`
const hotkeys=[
  ['W / ↑','가속'],['S / ↓ / Space','브레이크'],['A D / ← →','좌우 조향'],
  ['P R N 1','기어 P · R · N · D'],['Q / E','좌우 지시등'],['H','비상등'],
  ['I','시동'],['B','안전띠'],['F','주차브레이크'],['C','시점 전환'],['M','소리 전환'],['Esc','조작법 · 일시정지']
]
export const layout=`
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
      ${[['I','시동'],['B','안전띠'],['F','주차브레이크']].map(([key,name])=>`<button data-code="Key${key}"><kbd>${key}</kbd>${name}</button>`).join('')}
    </div>
    <div id="meter">
      <svg viewBox="0 0 240 110" id="dial"><path d="M10 105A111 111 0 0 1 230 105" pathLength="100"/><path id="rpm" d="M10 105A111 111 0 0 1 230 105" pathLength="100"/></svg>
      <div id="readout"><span id="gear"></span><strong id="speed">0</strong><small>km/h</small></div>
      <div id="signals"><button data-code="KeyQ">◀ <small>Q</small></button>
      <button data-code="KeyH">${icon('warning')}<small>H</small></button>
      <button data-code="KeyE"><small>E</small> ▶</button></div>
    </div>
    <div id="gears" class="switches">${['P','R','N','D'].map((g,i)=>`<button data-code="${i===3?'Digit1':'Key'+g}"><b>${g}</b><kbd>${i===3?'1':g}</kbd></button>`).join('')}</div>
  </div>
  <div id="touch">
    <button data-pedal="KeyA">◀</button><button data-pedal="KeyD">▶</button>
    <button data-pedal="KeyS">제동</button><button data-pedal="KeyW">가속</button>
  </div>
</main>
<dialog id="instructions">
  <header><h2>조작법</h2><button id="close" aria-label="닫기">${icon('close')}</button></header>
  <div class="keygrid">${hotkeys.map(([key,name])=>`<div>${name}<kbd>${key}</kbd></div>`).join('')}</div>
  <p>정차한 상태에서 기어를 바꾸세요. 브레이크를 놓으면 D는 전진하고 R은 후진합니다. 경사로에서는 뒤로 밀릴 수 있습니다.</p>
  <p>주차할 때는 C를 눌러 위에서 보세요. 차의 뒷바퀴를 하늘색 선에 맞춘 뒤 R로 바꾸고 오른쪽으로 꺾어 후진하세요.</p>
  <button class="gold" id="resume">확인</button>
</dialog>
<dialog id="result"></dialog>
`
export function result(e:Exam){
  return `<div class="resultTitle">${icon('flag')} 기능시험 결과</div>
    <h2 class="${e.passed?'pass':'fail'}">${e.passed?'합격':e.failure?'실격':'불합격'}</h2>
    <div class="total"><strong>${e.score}</strong> / 100점</div>
    <p>${e.failure||'주행 시간 '+clock(e.time)+'　·　합격 기준 80점 이상'}</p>
    <div class="history">${e.log.map(l=>`<div><time>${clock(l.at)}</time>${l.label}<b>−${l.points}점</b></div>`).join('')||'<div>감점 내역이 없습니다.</div>'}</div>
    <div class="actions"><button id="return">${icon('home')}처음으로</button><button class="gold" id="retry">${icon('restart')}다시하기</button></div>`
}
