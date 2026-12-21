
import { length, marks as m, road } from './course'
import { limit, stages, type Exam } from './exam'

/* =====================================================
   DRIVIN.COURSES
   HIGHWAY EDITION V2.0
   PLAY. PRACTICE. PASS.

   American English UI
   MPH / Imperial Measurements
   Mobile + Desktop
===================================================== */

const BRAND = {
  name: 'DRIVIN.COURSES',
  amber: '#FFB800',
  asphalt: '#111820',
  graphite: '#1B2530',
  concrete: '#F5F3ED',
  green: '#22C55E',
  red: '#EF4444',
  passingScore: 80,
} as const

/* =====================================================
   ICON SYSTEM
===================================================== */

const paths = {
  wheel:
    '<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="2"/><path d="M3 10Q12 7 21 10M3 12Q10 12 10 21M21 12Q14 12 14 21"/>',

  flag:
    '<path d="M5 22V4M5 4c6-5 9 4 16-1v11c-7 5-10-4-16 1"/><path fill="currentColor" stroke="none" d="M5 4l5-1v4H5v4h5v3l5 1v-4h5V7h-5V4l-5-1v4h5v4h-5V7H5z"/>',

  mute:
    '<path d="M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5"/>',

  audio:
    '<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',

  keys:
    '<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5.5 9h.1m4 0h.1m4 0h.1m4 0h.1M5.5 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>',

  info:
    '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>',

  close:
    '<path d="M5 5l14 14M19 5 5 19"/>',

  camera:
    '<path d="M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2z"/><circle cx="12" cy="13" r="3.5"/>',

  home:
    '<path d="M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9"/>',

  time:
    '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4m4 5 2-2"/>',

  restart:
    '<path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 1 8"/>',

  forward:
    '<path d="M12 21V3m-8 8 8-8 8 8"/>',

  turn:
    '<path d="M6 21V11q0-3 3-3h11M14 2l6 6-6 6"/>',

  warning:
    '<path d="M12 3 1.5 21h21L12 3zM12 10v4m0 3v.1"/>',

  check:
    '<path d="M5 12l5 5 10-11"/>',

  map:
    '<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/>',

  trophy:
    '<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H3v2a5 5 0 0 0 5 5m8-7h5v2a5 5 0 0 1-5 5M12 14v5M7 21h10"/>',

  belt:
    '<circle cx="10" cy="4" r="2"/><path d="M6 21l3-8-2-5 5-2 5 6 3 9M5 5l15 15"/>',

  power:
    '<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',

  brake:
    '<circle cx="12" cy="12" r="7"/><path d="M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16M12 8v5m0 3v.1"/>',

  left:
    '<path d="M19 12H5m7-7-7 7 7 7"/>',

  right:
    '<path d="M5 12h14m-7-7 7 7-7 7"/>',

  shield:
    '<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z"/><path d="m8 12 3 3 5-6"/>',

  speed:
    '<path d="M3 19a10 10 0 1 1 18 0zM12 15l5-6"/><circle cx="12" cy="15" r="1"/>',
}

export type Icon = keyof typeof paths

export const icon = (id: Icon) =>
  `<svg
    class="icon"
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linejoin="round"
    stroke-linecap="round"
  >${paths[id]}</svg>`

export const $ = (s: string) => document.getElementById(s)!

/* =====================================================
   SAFE HTML UTILITIES
===================================================== */

function escapeHTML(value: unknown): string {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char] || char,
  )
}

function html(id: string, txt: string) {
  const node = $(id)

  if (node.dataset.html !== txt) {
    node.innerHTML = txt
    node.dataset.html = txt
  }
}

function text(id: string, value: unknown) {
  const node = $(id)
  const next = String(value ?? '')

  if (node.textContent !== next) {
    node.textContent = next
  }
}

function setActive(node: Element, active: boolean) {
  node.classList.toggle('on', active)
  node.setAttribute('aria-pressed', String(active))
}

/* =====================================================
   BRAND LOGO
===================================================== */

const logo = `
<div class="logo" aria-label="DRIVIN.COURSES">
  <svg
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M5 4h18c13 0 20 8 20 20S34 44 21 44H5L13 4zm16 10-4 20h5c7 0 11-4 11-10s-4-10-11-10z"
      fill-rule="evenodd"
    />
  </svg>
  DRIVIN<span>.COURSES</span>
</div>
`

/* =====================================================
   TIME AND AMERICAN MEASUREMENT SYSTEM
===================================================== */

const pad = (v: number) =>
  String(v).padStart(2, '0')

export function clock(s: number) {
  s = Math.ceil(Math.max(0, s))

  return (
    pad(Math.floor(s / 60)) +
    ':' +
    pad(s % 60)
  )
}

const METERS_TO_FEET = 3.280839895
const MPS_TO_MPH = 2.236936292
const KPH_TO_MPH = 0.621371192

// Preserve the original examination's speed threshold.
// 20 km/h is approximately 12.43 mph.

const COURSE_LIMIT_KPH = 20

const COURSE_LIMIT_MPH =
  COURSE_LIMIT_KPH * KPH_TO_MPH

const SPEED_LIMIT_LABEL =
  COURSE_LIMIT_MPH.toFixed(1)

function feet(distance: number) {
  return (
    Math.max(
      0,
      Math.ceil(distance * METERS_TO_FEET),
    ).toLocaleString('en-US') + ' ft'
  )
}

function preciseFeet(distance: number) {
  return (
    Math.max(
      0,
      distance * METERS_TO_FEET,
    ).toFixed(1) + ' ft'
  )
}

/* =====================================================
   ENGLISH COURSE STAGES

   Original stage indexes remain unchanged.
===================================================== */

const englishStages = [
  'Vehicle Preparation',
  'Starting & Moving Off',
  'Hill Start',
  'Left & Right Turns',
  'Reverse Parking',
  'Traffic Intersection',
  'Emergency Response',
  'Acceleration & Braking',
  'Course Completion',
]

function stageName(index: number): string {
  return (
    englishStages[index] ??
    `Driving Stage ${index + 1}`
  )
}

/* =====================================================
   ENGINE MESSAGE LOCALIZATION

   Known Korean terms are translated.
   Unknown Korean engine messages use a neutral fallback.

   Full engine-specific translation belongs in exam.ts.
===================================================== */

const translations: Record<string, string> = {
  '안전띠 미착용': 'Seat belt not fastened',
  '안전벨트 미착용': 'Seat belt not fastened',
  '안전띠': 'Seat belt',
  '시동': 'Ignition',
  '주차브레이크': 'Parking brake',
  '출발 지연': 'Delayed departure',
  '출발 시간 초과': 'Departure time exceeded',
  '시간 초과': 'Time limit exceeded',
  '시험 시간 초과': 'Course time limit exceeded',
  '과속': 'Speed limit exceeded',
  '속도 초과': 'Speed limit exceeded',
  '정지선 위반': 'Stop line violation',
  '신호 위반': 'Traffic signal violation',
  '신호위반': 'Traffic signal violation',
  '차선 이탈': 'Lane departure',
  '차로 이탈': 'Lane departure',
  '차선 침범': 'Lane boundary violation',
  '방향지시등 미작동': 'Turn signal not activated',
  '방향지시등 미사용': 'Turn signal not used',
  '방향지시등': 'Turn signal',
  '좌측 지시등': 'Left turn signal',
  '우측 지시등': 'Right turn signal',
  '비상등 미작동': 'Hazard lights not activated',
  '비상등': 'Hazard lights',
  '돌발상황': 'Emergency response',
  '급정지': 'Emergency stop',
  '경사로': 'Hill start',
  '경사로 밀림': 'Vehicle rollback',
  '주차 실패': 'Parking maneuver unsuccessful',
  '주차 시간 초과': 'Parking time exceeded',
  '주차': 'Parking',
  '가속 구간': 'Acceleration zone',
  '가속 미달': 'Required speed not reached',
  '감속 실패': 'Required deceleration not completed',
  '충돌': 'Vehicle collision',
  '실격': 'Disqualified',
  '불합격': 'Course not passed',
  '합격': 'Course passed',
}

function localizeMessage(
  value: unknown,
  fallback = 'Driving performance deduction',
): string {
  const raw = String(value ?? '').trim()

  if (!raw) return fallback

  if (translations[raw]) {
    return translations[raw]
  }

  if (!/[\u3131-\u318e\uac00-\ud7a3]/.test(raw)) {
    return raw
  }

  const matching = Object.keys(translations)
    .sort((a, b) => b.length - a.length)
    .find((key) => raw.includes(key))

  return matching
    ? translations[matching]
    : fallback
}

/* =====================================================
   COURSE MINIMAP
===================================================== */

const path = Array.from(
  { length: Math.ceil(length) },
  (_, i) => road(i),
)
  .map(
    (p) =>
      p.x.toFixed(1) + ',' + p.z.toFixed(1),
  )
  .join(' ')

export const minimap = `
<svg
  viewBox="-75 -208 165 248"
  id="route"
  role="img"
  aria-label="Driving course route"
>
  <g
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <polygon
      points="${path}"
      stroke="#465461"
      stroke-width="13"
    />

    <polygon
      points="${path}"
      pathLength="1000"
      id="traveled"
      stroke="${BRAND.amber}"
      stroke-width="8"
    />

    <path
      d="M59 -144h12"
      stroke="#A2B4BF"
      stroke-width="10"
    />
  </g>

  ${[
    35,
    m.park,
    m.junction,
    m.accel,
    m.finish,
  ]
    .map(
      (d) => `
        <circle
          cx="${road(d).x}"
          cy="${road(d).z}"
          r="5"
          fill="${BRAND.concrete}"
          stroke="${BRAND.asphalt}"
          stroke-width="1.5"
        />
      `,
    )
    .join('')}

  <path
    id="location"
    d="M0-16 12 12 0 8-12 12z"
    fill="${BRAND.amber}"
    stroke="${BRAND.asphalt}"
    stroke-width="3"
    stroke-linejoin="round"
  />
</svg>
`

/* =====================================================
   KEYBOARD CONTROLS
===================================================== */

const hotkeys = [
  ['W / ↑', 'Accelerate'],
  ['S / ↓ / Space', 'Brake'],
  ['A D / ← →', 'Steer Left / Right'],
  ['P R N 1', 'Select P / R / N / D'],
  ['Q / E', 'Left / Right Signal'],
  ['H', 'Hazard Lights'],
  ['I', 'Start Engine'],
  ['B', 'Fasten Seat Belt'],
  ['F', 'Parking Brake'],
  ['C', 'Change Camera'],
  ['M', 'Toggle Sound'],
  ['Esc', 'Pause / Controls'],
]

/* =====================================================
   MAIN APPLICATION INTERFACE
===================================================== */

export const layout = `

<!-- DRIVIN HOMEPAGE -->

<section id="home" aria-label="DRIVIN homepage">

  ${logo}

  <div class="hero">

    <div class="class">
      <i></i>
      3D DRIVING SIMULATOR
      <b></b>
      AUTOMATIC
    </div>

    <h1>
      PLAY. PRACTICE.<br>
      <em>PASS.</em>
    </h1>

    <div
      class="hero-description"
      style="
        font-family: var(--drivin-font-body, Arial);
        font-size: clamp(14px, 1.65vw, 22px);
        font-weight: 500;
        line-height: 1.5;
        letter-spacing: -0.02em;
        max-width: 520px;
        color: #E0E6ED;
        margin: -0.8em 0 1.5em;
      "
    >
      Your driving test starts here.
      Build real driving confidence behind the virtual wheel.
    </div>

    <div class="actions">

      <button
        class="gold"
        id="free"
        type="button"
        aria-label="Start free driving practice"
      >
        ${icon('wheel')}
        FREE DRIVE
      </button>

      <button
        id="exam"
        type="button"
        aria-label="Start scored driving challenge"
      >
        ${icon('flag')}
        START TEST
      </button>

    </div>

  </div>

  <div class="disclaimer">
    ${icon('info')}
    Independent driving practice simulator.
    Not an official DMV road test.
  </div>

</section>

<!-- GLOBAL NAVIGATION -->

<nav aria-label="Simulator navigation">

  <button
    id="camera"
    type="button"
    title="Change Camera (C)"
    aria-label="Change camera perspective"
    hidden
  >
    ${icon('camera')}
    <span id="view"></span>
  </button>

  <button
    id="sound"
    type="button"
    title="Enable Sound (M)"
    aria-label="Enable sound"
  >
    ${icon('mute')}
  </button>

  <button
    id="help"
    type="button"
    aria-label="Driving controls and instructions"
  >
    ${icon('keys')}
    <span>Controls</span>
  </button>

  <button
    id="exit"
    type="button"
    title="Return Home"
    aria-label="Return home"
    hidden
  >
    ${icon('home')}
  </button>

</nav>

<!-- GAMEPLAY INTERFACE -->

<main id="drive" hidden>

  <div id="cockpit" aria-hidden="true"></div>

  <!-- DIGITAL DRIVING INSTRUCTOR -->

  <section
    id="task"
    class="panel"
    aria-label="Driving instructor"
  >

    <div id="direction"></div>

    <div class="taskcopy">

      <div class="meta">
        <b id="count"></b>
        <span id="next"></span>
      </div>

      <h2 id="stage"></h2>

      <div id="tip"></div>

    </div>

    <div id="bar"></div>

  </section>

  <!-- SCORE AND TIMER -->

  <div
    id="summary"
    class="panel"
    aria-label="Driving performance"
  >
    <b id="score"></b>
    <span id="time"></span>
  </div>

  <!-- COURSE MAP -->

  <div
    id="map"
    class="panel"
    aria-label="Course minimap"
  >
    ${minimap}
  </div>

  <!-- DRIVING PERFORMANCE EVENTS -->

  <div
    id="events"
    aria-label="Driving deductions"
  ></div>

  <!-- CENTER INSTRUCTOR ALERTS -->

  <div id="center"></div>

  <!-- DIGITAL INSTRUMENT CLUSTER -->

  <div id="dash">

    <!-- VEHICLE SAFETY CONTROLS -->

    <div
      class="switches"
      id="controls"
      aria-label="Vehicle safety controls"
    >

      ${[
        ['I', 'Engine', 'Start or stop engine'],
        ['B', 'Seat Belt', 'Toggle seat belt'],
        ['F', 'Parking Brake', 'Toggle parking brake'],
      ]
        .map(
          ([key, name, label]) => `
            <button
              type="button"
              data-code="Key${key}"
              aria-label="${label}"
              aria-pressed="false"
              title="${label} (${key})"
            >
              <kbd>${key}</kbd>
              ${name}
            </button>
          `,
        )
        .join('')}

    </div>

    <!-- SPEEDOMETER -->

    <div
      id="meter"
      aria-label="Vehicle instrument cluster"
    >

      <svg
        viewBox="0 0 240 110"
        id="dial"
        aria-hidden="true"
      >

        <path
          d="M10 105A111 111 0 0 1 230 105"
          pathLength="100"
        />

        <path
          id="rpm"
          d="M10 105A111 111 0 0 1 230 105"
          pathLength="100"
        />

      </svg>

      <div id="readout">

        <span id="gear">P</span>

        <strong id="speed">0</strong>

        <small>MPH</small>

      </div>

      <!-- SIGNAL CONTROLS -->

      <div
        id="signals"
        aria-label="Vehicle turn signals"
      >

        <button
          type="button"
          data-code="KeyQ"
          aria-label="Left turn signal"
          aria-pressed="false"
          title="Left Turn Signal (Q)"
        >
          ◀ <small>Q</small>
        </button>

        <button
          type="button"
          data-code="KeyH"
          aria-label="Hazard lights"
          aria-pressed="false"
          title="Hazard Lights (H)"
        >
          ${icon('warning')}
          <small>H</small>
        </button>

        <button
          type="button"
          data-code="KeyE"
          aria-label="Right turn signal"
          aria-pressed="false"
          title="Right Turn Signal (E)"
        >
          <small>E</small> ▶
        </button>

      </div>

    </div>

    <!-- AUTOMATIC TRANSMISSION -->

    <div
      id="gears"
      class="switches"
      aria-label="Automatic transmission"
    >

      ${[
        ['P', 'Park'],
        ['R', 'Reverse'],
        ['N', 'Neutral'],
        ['D', 'Drive'],
      ]
        .map(
          ([gear, name], i) => `
            <button
              type="button"
              data-code="${
                i === 3
                  ? 'Digit1'
                  : 'Key' + gear
              }"
              aria-label="Select ${name}"
              aria-pressed="false"
              title="${name}"
            >
              <b>${gear}</b>
              <kbd>${i === 3 ? '1' : gear}</kbd>
            </button>
          `,
        )
        .join('')}

    </div>

  </div>

  <!-- MOBILE TOUCH CONTROLS -->

  <div
    id="touch"
    aria-label="Touch driving controls"
  >

    <button
      type="button"
      data-pedal="KeyA"
      aria-label="Steer left"
    >
      ${icon('left')}
    </button>

    <button
      type="button"
      data-pedal="KeyD"
      aria-label="Steer right"
    >
      ${icon('right')}
    </button>

    <button
      type="button"
      data-pedal="KeyS"
      aria-label="Apply brake"
    >
      BRAKE
    </button>

    <button
      type="button"
      data-pedal="KeyW"
      aria-label="Accelerate"
    >
      GAS
    </button>

  </div>

</main>

<!-- DRIVING INSTRUCTIONS -->

<dialog
  id="instructions"
  aria-labelledby="instructions-title"
>

  <header>

    <h2 id="instructions-title">
      DRIVING CONTROLS
    </h2>

    <button
      id="close"
      type="button"
      aria-label="Close instructions"
    >
      ${icon('close')}
    </button>

  </header>

  <p>
    Learn the controls, complete each maneuver,
    and build your driving confidence.
  </p>

  <div class="keygrid">

    ${hotkeys
      .map(
        ([key, name]) => `
          <div>
            ${name}
            <kbd>${key}</kbd>
          </div>
        `,
      )
      .join('')}

  </div>

  <p>
    <strong>Before driving:</strong>
    Fasten your seat belt, start the engine,
    apply the brake, select Drive, and release
    the parking brake when instructed.
  </p>

  <p>
    <strong>Automatic transmission:</strong>
    Always stop before changing between Drive
    and Reverse. The vehicle may move slowly
    when you release the brake.
  </p>

  <p>
    <strong>Parking practice:</strong>
    Press C to switch camera perspectives.
    Use the blue guide line to align the rear
    wheels before reversing into the parking space.
  </p>

  <p>
    <strong>Mobile players:</strong>
    Use the on-screen steering arrows,
    BRAKE and GAS buttons.
    Tap the dashboard controls to operate the vehicle.
  </p>

  <p>
    <strong>Scored challenge:</strong>
    Start with 100 points. Complete the course
    with at least ${BRAND.passingScore} points
    and avoid disqualifying errors.
  </p>

  <p>
    DRIVIN is an independent educational simulator,
    not a government-approved licensing examination
    or a substitute for supervised driving instruction.
  </p>

  <button
    class="gold"
    id="resume"
    type="button"
  >
    ${icon('wheel')}
    LET'S DRIVE
  </button>

</dialog>

<!-- DRIVING PERFORMANCE REPORT -->

<dialog
  id="result"
  aria-label="Driving performance report"
></dialog>

`

/* =====================================================
   DRIVING PERFORMANCE REPORT
===================================================== */

export function result(e: Exam) {
  const score = Number.isFinite(e.score)
    ? Math.max(0, Math.min(100, e.score))
    : 0

  const passed = e.passed
  const disqualified = Boolean(e.failure)

  const heading = e.free
    ? 'PRACTICE COMPLETE'
    : passed
      ? 'YOU PASSED!'
      : disqualified
        ? 'TEST ENDED'
        : 'KEEP PRACTICING'

  const description = e.free
    ? 'Every practice session builds experience.'
    : passed
      ? 'Great work. You completed the simulator challenge.'
      : disqualified
        ? localizeMessage(
            e.failure,
            'A disqualifying driving error ended the challenge.',
          )
        : 'Review your deductions and try the course again.'

  const reportIcon: Icon = passed
    ? 'trophy'
    : e.free
      ? 'wheel'
      : 'flag'

  const deductions = e.log.reduce(
    (total, entry) =>
      total + Math.max(0, Number(entry.points) || 0),
    0,
  )

  const history = e.log.length
    ? e.log
        .map(
          (entry) => `
            <div>

              <time>
                ${clock(entry.at)}
              </time>

              <span>
                ${escapeHTML(
                  localizeMessage(entry.label),
                )}
              </span>

              <b>
                −${escapeHTML(entry.points)} pts
              </b>

            </div>
          `,
        )
        .join('')
    : `
      <div>
        ${icon('check')}
        No driving deductions recorded.
      </div>
    `

  return `

    <div class="resultTitle">

      ${icon(reportIcon)}

      DRIVIN.COURSES PERFORMANCE REPORT

    </div>

    <h2
      class="${passed || e.free ? 'pass' : 'fail'}"
      style="
        font-family:
          var(--drivin-font-display, Impact, sans-serif);
        font-size: clamp(38px, 8vw, 58px);
        line-height: 1;
      "
    >
      ${heading}
    </h2>

    ${
      e.free
        ? `
          <div class="total">
            FREE DRIVE
          </div>
        `
        : `
          <div class="total">
            <strong>${score}</strong>
            / 100
          </div>

          <div
            style="
              height: 7px;
              background: #344250;
              border-radius: 6px;
              overflow: hidden;
              margin: 18px 0;
            "
          >
            <div
              style="
                height: 100%;
                width: ${score}%;
                background: ${
                  passed
                    ? BRAND.green
                    : BRAND.amber
                };
              "
            ></div>
          </div>
        `
    }

    <p>
      ${escapeHTML(description)}
    </p>

    <div
      style="
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin: 20px 0;
      "
    >

      <div
        style="
          background: #1B2530;
          border: 1px solid #344250;
          border-radius: 12px;
          padding: 15px 8px;
        "
      >

        <div
          style="
            color: #94A3B8;
            font-size: 11px;
            letter-spacing: 0.08em;
          "
        >
          DRIVING TIME
        </div>

        <strong
          style="
            display: block;
            font-size: 25px;
            margin-top: 6px;
          "
        >
          ${clock(e.time)}
        </strong>

      </div>

      <div
        style="
          background: #1B2530;
          border: 1px solid #344250;
          border-radius: 12px;
          padding: 15px 8px;
        "
      >

        <div
          style="
            color: #94A3B8;
            font-size: 11px;
            letter-spacing: 0.08em;
          "
        >
          ${e.free ? 'MODE' : 'POINTS DEDUCTED'}
        </div>

        <strong
          style="
            display: block;
            font-size: 25px;
            margin-top: 6px;
            color: ${BRAND.amber};
          "
        >
          ${e.free ? 'PRACTICE' : deductions}
        </strong>

      </div>

    </div>

    ${
      e.free
        ? ''
        : `
          <p>
            Simulator passing score:
            ${BRAND.passingScore}/100
          </p>

          <div class="history">
            ${history}
          </div>
        `
    }

    <div class="actions">

      <button
        id="return"
        type="button"
      >
        ${icon('home')}
        HOME
      </button>

      <button
        class="gold"
        id="retry"
        type="button"
      >
        ${icon('restart')}
        TRY AGAIN
      </button>

    </div>

    <p
      style="
        font-size: 11px;
        color: #94A3B8;
        margin-bottom: 0;
      "
    >
      Practice results only.
      Not an official driver certification.
    </p>

  `
}

/* =====================================================
   AUTOMOTIVE COCKPIT
===================================================== */

const cockpit = `

<svg
  viewBox="0 0 1280 800"
  preserveAspectRatio="none"
  width="100%"
  height="100%"
  aria-hidden="true"
>

  <defs>

    <linearGradient id="hood" x2="0" y2="1">
      <stop stop-color="#FFD15C"/>
      <stop offset=".13" stop-color="#FFB800"/>
      <stop offset="1" stop-color="#684600"/>
    </linearGradient>

    <linearGradient id="leather" x2="0" y2="1">
      <stop stop-color="#46515D"/>
      <stop offset=".35" stop-color="#232E3A"/>
      <stop offset="1" stop-color="#111820"/>
    </linearGradient>

    <linearGradient id="plastic">
      <stop stop-color="#080D12"/>
      <stop offset=".26" stop-color="#46515D"/>
      <stop offset=".48" stop-color="#1B2530"/>
      <stop offset="1" stop-color="#080D12"/>
    </linearGradient>

  </defs>

  <path
    fill="url(#hood)"
    d="M0 581Q600 531 1280 584V800H0Z"
  />

  <path
    fill="url(#plastic)"
    d="M0 0h92L15 480l64 155H0zm1280 0h-54l54 390z"
  />

  <path
    fill="#111820"
    d="M0 545Q570 603 1280 559V800H0Z"
  />

  <g
    fill="#1B2530"
    stroke="#344250"
    stroke-width="3"
  >

    <path d="M116 569 127 560 504 572 513 579Z"/>

    <path d="M632 578 640 574 1015 563 1019 568Z"/>

  </g>

  <path
    fill="url(#leather)"
    d="M0 560Q520 614 1280 575V800H0Z"
  />

  <path
    fill="#080D12"
    d="M0 676 Q610 709 1280 665V800H0Z"
  />

  <path
    fill="none"
    stroke="#808994"
    stroke-width="5"
    d="M0 673Q610 706 1280 662"
  />

  <path
    fill="none"
    stroke="#FFB800"
    stroke-width="2"
    stroke-dasharray="5 5"
    d="M0 653Q610 686 1280 642"
  />

  <g
    fill="#1B2530"
    stroke="#525E6C"
    stroke-width="3"
  >

    <path d="M40 586L216 601 200 631 22 618Z"/>

    <path d="M1240 589L1064 604 1080 634 1258 622Z"/>

    <path
      d="M37 597 208 611M32 608 203 621M1243 600 1072 614M1248 611 1077 624"
      stroke="#384351"
    />

  </g>

  <path
    fill="#111820"
    stroke="#344250"
    stroke-width="7"
    d="M340 800Q355 572 454 567Q620 538 826 567Q925 572 940 800Z"
  />

</svg>

<div class="rim">

  <div id="wheel">
    <i></i>
  </div>

</div>

`

/* =====================================================
   DIGITAL DRIVING INSTRUCTOR

   Preserves original course triggers and exam rules.
===================================================== */

function guide(
  e: Exam,
): [Icon, string, string?] {
  const c = e.car
  const d = e.distance

  const rollback = Math.max(
    0,
    e.hillMax + c.z - 3.52,
  )

  /* EMERGENCY RESPONSE */

  if (e.activeAlert) {
    if (e.stoppedAt < 0) {
      return [
        'warning',
        'STOP IMMEDIATELY!',
        'Apply Brake',
      ]
    }

    if (e.releaseAt < 0) {
      return [
        'warning',
        'Turn on your hazard lights.',
        'Hazards · H',
      ]
    }

    if (e.time < e.releaseAt) {
      return [
        'warning',
        'Remain completely stopped.',
        'Wait for clearance',
      ]
    }

    return [
      'forward',
      'Turn off your hazards and continue.',
      'Hazards · H',
    ]
  }

  /* VEHICLE PREPARATION */

  if (!c.belt) {
    return [
      'belt',
      'Fasten your seat belt.',
      'Seat Belt · B',
    ]
  }

  if (!c.ignition) {
    return [
      'power',
      'Start your engine.',
      'Engine · I',
    ]
  }

  if (
    c.handbrake &&
    e.stage !== 4 &&
    (
      e.started ||
      (c.gear === 'D' && c.signal === -1)
    )
  ) {
    return [
      'brake',
      'Release the parking brake.',
      'Parking Brake · F',
    ]
  }

  /* FREE DRIVING */

  if (
    e.free &&
    (d < 12 || e.stage >= 6)
  ) {
    return [
      'forward',
      'Practice steering, braking and acceleration.',
      'Free Drive',
    ]
  }

  switch (e.stage) {

    /* STAGES 1–2: PREPARATION AND DEPARTURE */

    case 0:
    case 1:

      if (c.gear !== 'D') {
        return [
          'wheel',
          'Hold the brake and select Drive.',
          'Drive · 1',
        ]
      }

      if (!e.started && c.signal !== -1) {
        return [
          'turn',
          'Activate your left turn signal.',
          'Left Signal · Q',
        ]
      }

      if (!e.started) {
        return [
          'forward',
          'Release the brake and move forward slowly.',
        ]
      }

      return [
        'forward',
        `Maintain a speed below ${SPEED_LIMIT_LABEL} MPH.`,
        'Controlled speed zone',
      ]

    /* STAGE 3: HILL START */

    case 2:

      if (d >= 40) {
        return [
          'forward',
          'Reduce your speed on the downhill section.',
        ]
      }

      if (e.hillAt >= 0) {
        return [
          'forward',
          'Accelerate smoothly uphill.',
          rollback > 0.02
            ? 'Rollback: ' + preciseFeet(rollback)
            : 'Time remaining: ' +
              clock(30 - e.time + e.hillAt),
        ]
      }

      if (e.hillHold > 0) {
        return [
          'brake',
          'Keep the brake firmly applied.',
        ]
      }

      if (d >= 29.48 && d <= 35.48) {
        return [
          'warning',
          'Stop completely inside the marked zone.',
        ]
      }

      return [
        'forward',
        d < 29.48
          ? 'Stop the front bumper between the white lines.'
          : 'Continue through the hill section.',
        feet(29.48 - d) + ' to stop zone',
      ]

    /* STAGE 4: TURNING */

    case 3:

      if (d < m.right + 13) {
        return [
          'turn',
          'Signal right and complete the right turn.',
          feet(m.right - d) + ' to right turn',
        ]
      }

      return [
        'turn',
        'Signal left and complete the left turn.',
        feet(m.left - d) + ' to left turn',
      ]

    /* STAGE 5: REVERSE PARKING */

    case 4:

      if (e.locked) {
        if (c.gear !== 'D') {
          return [
            'forward',
            'Hold the brake and select Drive.',
            'Drive · 1',
          ]
        }

        if (c.handbrake) {
          return [
            'brake',
            'Release the parking brake.',
            'Parking Brake · F',
          ]
        }

        return [
          'forward',
          c.x > 64
            ? 'Follow the dashed line, then steer right.'
            : 'Turn right and return to the driving lane.',
        ]
      }

      if (e.confirmed && c.x > 69.9) {
        return [
          'check',
          'Apply the parking brake.',
          'Parking Brake · F',
        ]
      }

      if (c.gear === 'R') {
        return [
          'wheel',
          Math.cos(c.yaw) > 0.33
            ? 'Steer fully right and reverse slowly.'
            : 'Straighten the wheels and align with the yellow line.',
          'Reverse parking',
        ]
      }

      return [
        'wheel',
        d < m.pivot - 1
          ? 'Align your rear wheels with the blue guide line.'
          : 'Stop completely, then select Reverse.',
        d < m.pivot - 1
          ? 'Change Camera · C'
          : 'Reverse · R',
      ]

    /* STAGE 6: TRAFFIC INTERSECTION */

    case 5:

      if (e.crossed || d > m.stop) {
        return [
          'turn',
          'Complete the left turn and follow your lane.',
        ]
      }

      return [
        'turn',
        e.signal === 'green'
          ? 'Signal left and turn when clear.'
          : 'Wait behind the white stop line.',
        feet(m.stop - d - 3.52) +
          ' to stop line',
      ]

    /* STAGE 7: EMERGENCY RESPONSE */

    case 6:

      return [
        'forward',
        e.clear
          ? 'Follow the road around the left curve.'
          : 'Stay alert and be prepared to stop.',
      ]

    /* STAGE 8: SPEED CONTROL */

    case 7:

      if (d < m.accel) {
        return [
          'forward',
          `Stay below ${SPEED_LIMIT_LABEL} MPH until the acceleration zone.`,
          feet(m.accel - d) +
            ' to acceleration zone',
        ]
      }

      return [
        'speed',
        e.peak < COURSE_LIMIT_KPH
          ? `Accelerate to at least ${SPEED_LIMIT_LABEL} MPH.`
          : `Slow below ${SPEED_LIMIT_LABEL} MPH before the end line.`,
        feet(m.decel - d) + ' remaining',
      ]

    /* STAGE 9: COURSE COMPLETION */

    default:

      return [
        'flag',
        e.finish
          ? 'Bring the vehicle to a complete stop.'
          : d > m.finish - 28
            ? 'Signal right and cross the finish line.'
            : 'Follow the road around the left curve.',
        feet(m.finish - d) + ' to finish',
      ]
  }
}

/* =====================================================
   DASHBOARD INITIALIZATION
===================================================== */

export function initDash() {
  $('cockpit').innerHTML = cockpit
}

/* =====================================================
   REAL-TIME HEADS-UP DISPLAY
===================================================== */

export function hud(e: Exam, view: number) {
  const d = e.distance
  const c = e.car

  const [kind, tip, more] = guide(e)

  const urgent = Boolean(e.activeAlert)

  const status = e.free
    ? 'Free Drive'
    : stageName(e.stage)

  /* CAMERA AND GAME STATE */

  $('drive').className =
    (view === 0 ? 'inside ' : '') +
    (urgent ? 'urgent' : '')

  text(
    'view',
    [
      'Cockpit',
      'Third Person',
      'Overhead',
    ][view] || 'Camera',
  )

  /* DIGITAL INSTRUCTOR */

  html('direction', icon(kind))

  $('direction').classList.toggle(
    'flip',
    kind === 'turn' &&
      (e.stage !== 3 || d > m.right + 13),
  )

  text(
    'stage',
    urgent ? 'EMERGENCY STOP' : status,
  )

  text(
    'count',
    e.free
      ? 'PRACTICE'
      : pad(e.stage + 1) +
        ' / ' +
        pad(stages.length),
  )

  let nextMessage = ''

  if (e.free) {
    nextMessage = stageName(e.stage)
  } else if (
    !e.started &&
    e.readyAt >= 0
  ) {
    nextMessage =
      'Depart in ' +
      clock(30 - e.time + e.readyAt)
  } else if (more) {
    nextMessage = more
  } else if (e.stage === 4) {
    nextMessage =
      'Time left ' +
      clock(120 - e.time + e.parkAt)
  } else if (e.stage === 8) {
    nextMessage = 'Stop to view results'
  } else {
    nextMessage =
      'Next: ' + stageName(e.stage + 1)
  }

  text('next', nextMessage)
  text('tip', tip)

  /* COURSE PROGRESS */

  $('bar').style.width =
    Math.max(
      0,
      Math.min(
        100,
        (100 * e.progress) / m.finish,
      ),
    ) + '%'

  /* AMERICAN SPEEDOMETER */

  const speedKph =
    Math.abs(c.v) * 3.6

  const speedMph =
    Math.abs(c.v) * MPS_TO_MPH

  const accelerationZone =
    d >= m.accel && d < m.decel

  const blink =
    e.time % 1 < 0.55

  /* SCORE AND TIME */

  html(
    'score',
    e.free
      ? 'FREE DRIVE'
      : escapeHTML(e.score) +
        '<small> / 100</small>',
  )

  html(
    'time',
    e.free
      ? icon('wheel') + ' Practice'
      : icon('time') +
        clock(limit - e.elapsed),
  )

  /* MINIMAP */

  const routeProgress = Math.max(
    0,
    Math.min(
      1000,
      (d / length) * 1000,
    ),
  )

  $('traveled').setAttribute(
    'stroke-dasharray',
    routeProgress + ' 1000',
  )

  $('location').setAttribute(
    'transform',
    `translate(${c.x},${c.z}) rotate(${
      (c.yaw * 180) / Math.PI
    })`,
  )

  /* INSTRUMENT CLUSTER */

  text('gear', c.gear)

  text(
    'speed',
    Math.round(speedMph),
  )

  $('meter').classList.toggle(
    'danger',
    speedKph > COURSE_LIMIT_KPH &&
      !accelerationZone,
  )

  // This is a visual speed arc, not measured engine RPM.

  $('rpm').style.strokeDasharray =
    Math.min(
      100,
      speedKph * 3.2,
    ) + ' 100'

  $('wheel').style.transform =
    'rotate(' +
    c.steer * 570 +
    'deg)'

  /* VEHICLE SAFETY SYSTEMS */

  const flags = [
    c.ignition,
    c.belt,
    c.handbrake,
  ]

  Array.from(
    $('controls').children,
  ).forEach((node, i) => {
    setActive(node, Boolean(flags[i]))
  })

  /* TURN SIGNALS AND HAZARDS */

  Array.from(
    $('signals').children,
  ).forEach((node, i) => {
    const on =
      c.hazard ||
      (i !== 1 && c.signal === i - 1)

    setActive(node, Boolean(on))

    node.classList.toggle(
      'blink',
      Boolean(on && blink),
    )
  })

  /* TRANSMISSION */

  Array.from(
    $('gears').children,
  ).forEach((node, i) => {
    setActive(
      node,
      c.gear === 'PRND'[i],
    )
  })

  /* RECENT DRIVING DEDUCTIONS */

  html(
    'events',
    e.log
      .slice(-3)
      .map(
        (entry) => `
          <div
            class="${
              e.time - entry.at < 4
                ? 'fresh'
                : ''
            }"
          >
            ${escapeHTML(
              localizeMessage(entry.label),
            )}

            <b>
              −${escapeHTML(entry.points)}
            </b>
          </div>
        `,
      )
      .join(''),
  )

  /* CENTER DRIVING ALERTS */

  let message = ''

  if (urgent) {
    message =
      icon('warning') +
      ' ' +
      escapeHTML(tip)
  }

  else if (
    e.stage === 5 &&
    !e.crossed &&
    d < m.stop
  ) {
    const signalLabels = {
      red: 'RED LIGHT · STOP',
      green: 'GREEN LIGHT · TURN WHEN CLEAR',
      yellow: 'YELLOW LIGHT · STOP IF SAFE',
    }

    message =
      `<i class="${escapeHTML(e.signal)}"></i>` +
      signalLabels[e.signal]
  }

  else if (
    e.stage === 2 &&
    e.hillHold > 0 &&
    e.hillAt < 0
  ) {
    message =
      'HOLD BRAKE · ' +
      Math.max(
        0,
        (180 - e.hillHold) / 60,
      ).toFixed(1) +
      ' SEC'
  }

  else if (
    e.stage === 2 &&
    d < 40 &&
    d > 22
  ) {
    message =
      e.hillAt >= 0
        ? 'STOP CONFIRMED · CONTINUE'
        : d < 29.48
          ? 'STOP ZONE IN ' +
            feet(29.48 - d)
          : d <= 35.48
            ? 'STOP · APPLY BRAKE'
            : 'STOP ZONE CLEARED'
  }

  else if (
    e.stage === 4 &&
    e.locked
  ) {
    message =
      icon('check') +
      ' PARKING CONFIRMED'
  }

  else if (
    e.stage === 4 &&
    c.gear === 'R' &&
    c.x >= 70.35 &&
    c.x < 72
  ) {
    message =
      'STOP · APPLY BRAKE'
  }

  else if (
    c.gear === 'R' &&
    view === 0
  ) {
    message =
      'REVERSING · CHANGE CAMERA FOR BETTER VISIBILITY'
  }

  else if (
    view === 2 &&
    e.stage === 4
  ) {
    message =
      c.gear === 'R'
        ? 'PREDICTED REVERSE PATH'
        : 'BLUE GUIDE LINE · REAR WHEEL ALIGNMENT'
  }

  html('center', message)
}
