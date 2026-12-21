# DRIVIN.COURSES

**PLAY. PRACTICE. PASS.**

A free-to-play, browser-based 3D driving practice simulator for learners who want to become more familiar with vehicle controls and common driving maneuvers before getting behind the wheel.

[Start driving at drivin.courses](https://drivin.courses/)

![DRIVIN.COURSES 3D driving simulator](screenshots/home.png)

## About DRIVIN.COURSES

DRIVIN.COURSES brings interactive driving practice to desktop and mobile browsers. Practice with an automatic-transmission vehicle, explore a virtual training facility, and review your simulated performance using immediate feedback, scores and recorded mistakes.

The full driving challenge uses an adapted closed-course simulation originally developed for a Korean driving skills test. The expanded practice arenas focus on maneuvers familiar to U.S. learners. Neither is an official DMV, DDS or other licensing-agency examination. Rules and test requirements vary by state, and a passing simulator score does not guarantee a real-world passing result. This application does not replace supervised driving, professional instruction or a state driver handbook.

## Practice courses

The DRIVIN training-course expansion provides the following options when installed:

| Course | Practice objective |
| --- | --- |
| Basic Vehicle Control | Start, accelerate, steer, brake and come to a complete stop. |
| Reverse Parking | Reverse into a marked perpendicular parking space. |
| Parallel Parking | Position the vehicle between two parked vehicles. |
| Four-Way Stop | Stop, wait for scripted traffic to clear and cross an intersection. |
| Three-Point Turn | Reverse direction within a marked training area. |
| Highway Merging | Practice speed control, signaling and joining traffic on a low-speed simulated ramp. |
| Full Driving Challenge | Complete the original nine-stage closed-course skills challenge. |
| Free Drive | Explore the original course without scoring or disqualification. |

New practice scenarios use illustrative scores and simulated failure conditions. Best scores in the added arenas are stored locally in the browser when supported. The low-speed merge arena is not a real highway-speed assessment.

## Features

- Interactive Three.js driving environment and automatic-transmission controls.
- Driver, third-person and overhead camera views.
- Keyboard and on-screen touch controls.
- Seat belt, ignition, gear selection, parking brake and direction indicators.
- Parking trajectory guides, simulated traffic lights, elevation changes and hazard prompts.
- Timed assessments with point deductions, results and feedback.
- Responsive interface with DRIVIN.COURSES branding.

## Getting started

Use a browser with WebGL 2 support. Node.js 22.12 or later is recommended for local development.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Stop the development server with Ctrl+C.

### Production build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`. The original project supports a single-file build that can be opened directly from disk; offline functionality depends on the current build configuration and whether external fonts or other network resources have been introduced.

### Deploy to Vercel

Import the Git repository as a Vite project and use:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22.x or another supported version satisfying project requirements |

No application server or API credentials are required for the original simulator and standalone training arenas. Verify the production build and test each mode before deployment.

## Controls

| Keyboard | Action |
| --- | --- |
| W / Up arrow | Accelerator (reverse motion when R is selected). |
| S / Down arrow / Space | Brake. |
| A / D or Left / Right arrows | Steer left or right; release to return toward center. |
| P / R / N / 1 | Park / Reverse / Neutral / Drive. Use 1 for Drive because D steers right. |
| Q / E | Toggle left / right turn signal. |
| H | Toggle hazard lights. |
| B | Toggle seat belt. |
| I | Toggle ignition. |
| F | Toggle parking brake. |
| C | Cycle camera views. |
| M | Toggle sound in the original course (muted by default). |
| Esc | Pause/open controls, resume as available, or use the result-screen return behavior. |

The original dashboard also provides clickable switches and gear controls. The mobile interface offers touch steering, accelerator and brake buttons. Available controls may differ in the independent practice arenas.

### Starting the original challenge

1. Enter the **Start Test** mode.
2. Fasten the seat belt with B and switch on the ignition with I.
3. Hold the brake and select Drive with 1.
4. Signal left with Q, release the parking brake with F, and follow the on-screen instructions.
5. Drive smoothly and review the feedback at the end of the simulated course.

This sequence describes the simulator controls, not a complete real-world vehicle startup checklist.

The original Free Drive mode starts with the ignition and seat belt enabled, Drive selected and the parking brake released. Automatic creep can move the virtual car when the brake is released.

## Original full driving challenge

The original closed-course route covers approximately 583 meters (0.36 miles) before the finish. Its nine stages are basic controls, departure, hill, left/right turns, perpendicular parking, signalized intersection, simulated emergency, acceleration and finish.

The following are **simulator-specific objectives**, not U.S. road-test instructions:

1. **Basic controls and departure:** Complete the startup sequence and use the required departure signal.
2. **Hill:** Stop the front bumper between the marked lines for three seconds. After the stop is recognized, reach the crest within 30 seconds. The virtual incline is 12.5%, the crest is 4 meters long, and the descent is 8%. The model permits rollback when the brake is released.
3. **Turns:** Complete the designated right and left turns, using the appropriate indicators.
4. **Perpendicular (T-course) parking:** Use the overhead camera to line up the rear wheels with the turquoise reference line. Select Reverse while stopped, follow the suggested dashed path, align within the bay and stop with the rear wheels reaching the yellow confirmation line. Engage the parking brake for confirmation; then select Drive and release the brake to exit.
5. **Signalized intersection:** Stop before the simulated line when required; proceed on green with the prescribed left signal. The virtual light cycles through red (10 seconds), green (9 seconds) and yellow (3 seconds).
6. **Simulated emergency:** Respond to the alert by stopping within two seconds, toggling hazards within three seconds of the stop, waiting for the release instruction and switching hazards off before continuing.
7. **Acceleration:** Within the marked 40-meter section, reach at least 20 km/h (approximately 12.4 mph), then slow to the simulated limit before leaving the section.
8. **Finish:** Activate the required right signal, cross the finish line, stop and review your results.

## Scoring and simulated disqualification

The original challenge starts at 100 points. A simulated pass requires completing the course with at least 80 points and without a disqualification. A disqualification overrides the numerical score.

| Evaluation | Original simulator treatment |
| --- | --- |
| Gear selection | 5-point deduction if Drive is not selected within 5 seconds of the ready state. |
| Seat belt | Disqualification for movement without a belt or removing it after readiness. |
| Departure | Missing required signal: 5 points; delay beyond 20 seconds: 5 points; delay beyond 30 seconds: disqualification. |
| Lane/curb contact | 15 points per separate contact; substantial course departure disqualifies. |
| Speed | 3 points for each new excess-speed event above 20 km/h outside the acceleration section. |
| Hill stop | Missing the stop or failing to hold it long enough: 10 points. |
| Hill rollback | At least 0.5 meters: 10 points; at least 1 meter: disqualification. |
| Hill departure | Disqualification if the crest is not reached within the required 30-second period after the confirmed hill stop. |
| Designated turns | 5 points each for missing the required left or right signal. |
| Parking boundary/time | 10 points per separate detection-line contact or each exceeded 120-second interval. |
| Parking verification | 10 points for missing the reverse confirmation, or 10 points for failing to engage the parking brake after confirmation. |
| Intersection | Crossing the simulated stop line on red or yellow disqualifies; missing the left signal or continuous stopping in the intersection for 20 seconds each costs 5 points. |
| Simulated emergency | 10 points each for delayed stopping, delayed hazards or premature/incorrect restart. |
| Acceleration | 10 points for failing to reach the target speed. |
| Finish | 5 points for missing the right signal. |
| Ignition and time | 5 points each time the ignition is switched off after departure; 3 points per additional five seconds beyond the designated time limit. |

The original nominal time limit is approximately 600 seconds. It derives from the closed-course length, a reference speed of 15 km/h, and allocated hill/emergency, parking and control-task time. Waiting while stopped near the signal under the original red/yellow waiting conditions is excluded from the elapsed scoring time.

The original physical model and thresholds use SI units internally. Approximate imperial equivalents are provided for U.S. readers without changing those thresholds.

The original project documentation cited the following Korean test materials for inspiration. They are retained as historical development references, not as verified current regulations or requirements for any U.S. state:

- [Original test-method reference, Appendix 23](https://law.go.kr/flDownload.do?bylClsCd=110201&flSeq=164337223&gubun=#page=6)
- [Original scoring reference, Appendix 24](https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=161811839#page=3)
- [Original disqualification reference](https://www.safedriving.or.kr/dtGuide/selectDtGuide09.do?menuCd=MN-PO-1115)
- [Original time-limit calculation reference](https://law.go.kr/flDownload.do?bylClsCd=110201&flSeq=164337223&gubun=#page=11)

The upstream documentation also credits the earlier `parking-master-webasm` project's README and `src/exam_rules.h` for scoring and timing reference values.

## Development and testing

```bash
npm test
npm run build
npm run test:e2e
```

The original project uses Vitest for physics and scoring checks and Playwright for end-to-end browser tests. Its original E2E configuration used a local Vite server on port 4317, headless Chromium and software-rendered WebGL. Consult the repository's current `package.json`, `playwright.config.ts` and installed browser versions for actual requirements.

If the optional training-engine tests are present in `tests/`, run:

```bash
node --test tests/training-engine.test.mjs
```

Keep a single test directory convention; update the command to match the file location if your copy of the extension uses `test/` instead.

### Test coverage in the original project

- Vehicle behavior, parking and scoring boundaries.
- Simulated full-course completion and deductions.
- Red-signal violations and seat-belt disqualification.
- Real keyboard events for Free Drive and input-driven automated course runs.
- WebGL output, browser errors, screenshots, mobile controls and original offline-build behavior.

The original automated pilot issues steering, pedal and switch inputs at a fixed 60 Hz simulation rate rather than directly editing its score or vehicle position. Original tests included expected 100-point and 67-point outcomes. These historical expectations should be revalidated after localizing the interface or changing the training engine.

### Regenerate screenshots

Update any E2E selectors that still expect Korean text, then run:

```bash
npx playwright install chromium
npm run test:e2e
```

The original `e2e/views.spec.ts` writes screenshots into `screenshots/`. Replace the old captures with updated DRIVIN-branded images and review them before publishing the repository.

### Simulator debugging

The original course exposes a developer interface through `window.__exam`. Example from a running original Free Drive session:

```js
const sim = window.__exam
sim.manual(true)
sim.press('left')
sim.step({ gas: 0.6, steer: 0 }, 90)
sim.step({ brake: 1 }, 60)
sim.render(1)
console.log(sim.read().car, sim.read().log)
sim.manual(false)
```

Camera indices are 0 (driver), 1 (third person) and 2 (overhead). Steering input ranges from -1 to 1, and pedal inputs range from 0 to 1. During manual stepping, call `render()` to draw the new frame.

When the training expansion is installed, its added arenas also emit a client-side `drivin:training-completed` event with the course, score, result, time and feedback. This event is not independently verified and is not a driver credential.

## Project structure

```text
src/
  main.ts             Application controller
  ui.ts               Game interface, instructions and results
  style.css           Responsive visual styling
  course.ts           Original course geometry
  exam.ts             Original assessment and scoring
  car.ts              Vehicle model and driving dynamics
  scene.ts            3D rendering and camera control
  model.ts            3D vehicle appearance
  art.ts              Shared geometry, textures and signs
  landscape.ts        Training facility, terrain and scenery
  track.ts            Road markings and signals
  drivin-*.mjs         Optional training-course expansion
e2e/                  Playwright browser tests
tests/                Unit and assessment tests
screenshots/          Documentation and test captures
licenses/             Third-party license notices
```

## Limitations

- The simulator simplifies roads, parking dimensions, visual cues, real vehicle handling, tire behavior and collisions.
- The original vehicle uses a bicycle steering model with a 2.65-meter wheelbase, creep, slope forces, drag and steering return. It does not reproduce real tire slip or impact dynamics.
- The original track checks a simplified 4.44-by-1.82-meter vehicle footprint. Prolonged continuous line contact counts as one deduction; major departures may result in simulated disqualification. Decorative objects are not generally physical collision obstacles in the original course.
- The independent practice arenas use their own simplified traffic and collision rules.
- Actual road traffic, weather, examiner judgment, random vehicle-control tasks and real-world hazards are not comprehensively reproduced.
- Browser and mobile GPU performance and touch input vary by device.
- Simulator scores are not verified certificates, official driving records or substitutes for professional assessment.

## Licensing and commercial permissions

The DRIVIN-specific original additions that the project publisher owns or is authorized to license are intended for **non-commercial use** under the proposed [DRIVIN Non-Commercial Use License](LICENSE-NONCOMMERCIAL.md), once the publisher confirms the applicable rights.

Personal practice, private study and qualifying non-commercial modifications are permitted under that license. Commercial use of those covered additions, including paid training deployments, commercial white-label products, resale, paid access, advertising-supported services and business operations, requires separate written authorization. Any rights granted under an applicable upstream or third-party license remain unaffected.

This is a source-available, non-commercial licensing model for the covered DRIVIN additions, not a claim that the entire repository is open source or that its upstream code has been relicensed.

**Upstream project:** [minwoo19930301/driving-exam-astra](https://github.com/minwoo19930301/driving-exam-astra). Preserve the original author's copyright notices, applicable license terms and attribution. Confirm the upstream license and permissions before publishing or distributing this adaptation. The absence of an upstream license file is not permission to reuse the source.

Third-party software, fonts and assets remain governed by their respective terms, including:

- [Three.js license](licenses/three.txt)
- [Pretendard license](licenses/pretendard.txt)

Keep the applicable third-party notices in distributed builds.

For commercial licensing inquiries, partnership requests and driving-school integrations, contact the DRIVIN.COURSES project publisher through [drivin.courses](https://drivin.courses/).

---

**DRIVIN.COURSES — Play. Practice. Pass.**

Independent virtual driving practice. Not affiliated with or endorsed by a DMV, DDS or government licensing agency.
