
import {
  bay,
  hill,
  marks as m,
  inBay,
  length,
  light,
  margin,
  project,
  road,
} from './course'

import {
  command,
  footprint,
  move,
  vehicle,
  type Command,
  type Input,
} from './car'

/* =====================================================
   DRIVIN.COURSES
   AMERICAN EDITION V2.0

   PLAY. PRACTICE. PASS.

   Driving Examination Engine
   Performance Analytics
   State Profile Foundation
===================================================== */

export const VERSION = '2.0.0'

export const tick = 1 / 60

/* =====================================================
   UNIT CONVERSIONS
===================================================== */

export const units = {
  metersToFeet: 3.280839895,
  kphToMph: 0.621371192,
  mpsToMph: 2.236936292,
} as const

export function toMPH(kph: number) {
  return kph * units.kphToMph
}

export function toFeet(meters: number) {
  return meters * units.metersToFeet
}

/* =====================================================
   EXAMINATION CONFIGURATION

   Original course thresholds are preserved.

   State-specific thresholds should only be changed
   together with course.ts, car.ts and ui.ts.
===================================================== */

export const examConfig = {
  id: 'us-foundation-v2',

  name: 'DRIVIN American Driving Challenge',

  country: 'US',

  market: 'Georgia',

  officialCertification: false,

  startingScore: 100,

  passingScore: 80,

  courseSpeedKph: 20,

  accelerationTargetKph: 20,

  referenceSpeedKph: 15,

  gearSelectionSeconds: 5,

  departureWarningSeconds: 20,

  departureFailureSeconds: 30,

  hillStopSeconds: 3,

  hillDepartureSeconds: 30,

  rollbackPenaltyMeters: 0.5,

  rollbackFailureMeters: 1,

  parkingSeconds: 120,

  intersectionStopSeconds: 20,

  emergencyBrakeSeconds: 2,

  emergencyHazardSeconds: 3,

  emergencyHoldSeconds: 2,

  overtimeIntervalSeconds: 5,

  stoppedVelocity: 0.01,

  boundaryContactMeters: 0.07,

  boundaryResetMeters: 0.18,

  boundaryFailureMeters: -3.2,

  speedResetKph: 19.95,

  maximumProjectionJump: 1,
} as const

export const COURSE_SPEED_MPH =
  toMPH(examConfig.courseSpeedKph)

export const PASSING_SCORE =
  examConfig.passingScore

/* =====================================================
   DRIVING EXAMINATION STAGES
===================================================== */

export const stages = [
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

export const stageDescriptions = [
  'Prepare the vehicle and complete safety checks.',
  'Select Drive, signal and depart safely.',
  'Stop and restart the vehicle on an incline.',
  'Complete controlled left and right turns.',
  'Reverse into the designated parking space.',
  'Obey traffic signals and intersection rules.',
  'Respond safely to a simulated emergency.',
  'Demonstrate controlled acceleration and braking.',
  'Signal, finish the course and stop safely.',
]

const stageEnds = [
  12,
  hill.end,
  m.park,
  m.exit,
  m.west,
  m.southTurn,
  m.decel,
  Infinity,
]

const stopLineZ = road(m.stop).z

/* =====================================================
   EXAMINATION TIME LIMIT
===================================================== */

export const limit = Math.round(
  (m.finish * 3.6) /
    examConfig.referenceSpeedKph +
    40 +
    examConfig.parkingSeconds +
    300,
)

/* =====================================================
   DRIVING VIOLATIONS

   All deductions use American English.

   These are simulator-specific rules, not official
   state licensing examination deductions.
===================================================== */

export const rules = {
  gear: [
    'Delayed gear selection',
    5,
  ],

  start: [
    'Delayed departure',
    5,
  ],

  startSignal: [
    'Left turn signal not used before departure',
    5,
  ],

  speed: [
    `Course speed limit exceeded (${COURSE_SPEED_MPH.toFixed(1)} MPH)`,
    3,
  ],

  edge: [
    'Lane boundary or curb contact',
    15,
  ],

  hillStop: [
    'Failed to complete required hill stop',
    10,
  ],

  rollback: [
    `Excessive vehicle rollback (${toFeet(0.5).toFixed(1)} ft)`,
    10,
  ],

  right: [
    'Right turn signal not activated',
    5,
  ],

  left: [
    'Left turn signal not activated',
    5,
  ],

  parkEdge: [
    'Parking boundary contact',
    10,
  ],

  parkTime: [
    'Parking maneuver time exceeded',
    10,
  ],

  confirm: [
    'Reverse parking position not confirmed',
    10,
  ],

  lock: [
    'Parking brake not applied',
    10,
  ],

  junction: [
    'Intersection turn signal not activated',
    5,
  ],

  wait: [
    'Excessive stopping inside intersection',
    5,
  ],

  brake: [
    'Delayed emergency braking',
    10,
  ],

  hazard: [
    'Delayed hazard light activation',
    10,
  ],

  restart: [
    'Unsafe restart during emergency exercise',
    10,
  ],

  accel: [
    `Required acceleration speed not reached (${toMPH(
      examConfig.accelerationTargetKph,
    ).toFixed(1)} MPH)`,
    10,
  ],

  end: [
    'Right turn signal not used at course completion',
    5,
  ],

  stall: [
    'Engine switched off while driving',
    5,
  ],

  overtime: [
    'Examination time limit exceeded',
    3,
  ],
} as const

export type Code = keyof typeof rules

/* =====================================================
   DRIVING SKILL CATEGORIES
===================================================== */

export type Skill =
  | 'vehicleSafety'
  | 'vehicleControl'
  | 'speedManagement'
  | 'signaling'
  | 'parking'
  | 'intersectionSafety'
  | 'emergencyResponse'
  | 'timeManagement'

export const skillNames: Record<Skill, string> = {
  vehicleSafety: 'Vehicle Safety',

  vehicleControl: 'Vehicle Control',

  speedManagement: 'Speed Management',

  signaling: 'Turn Signals',

  parking: 'Parking Skills',

  intersectionSafety: 'Intersection Safety',

  emergencyResponse: 'Emergency Response',

  timeManagement: 'Time Management',
}

export const skillCategories: Record<Code, Skill> = {
  gear: 'vehicleControl',

  start: 'timeManagement',

  startSignal: 'signaling',

  speed: 'speedManagement',

  edge: 'vehicleControl',

  hillStop: 'vehicleControl',

  rollback: 'vehicleControl',

  right: 'signaling',

  left: 'signaling',

  parkEdge: 'parking',

  parkTime: 'parking',

  confirm: 'parking',

  lock: 'parking',

  junction: 'signaling',

  wait: 'intersectionSafety',

  brake: 'emergencyResponse',

  hazard: 'emergencyResponse',

  restart: 'emergencyResponse',

  accel: 'speedManagement',

  end: 'signaling',

  stall: 'vehicleSafety',

  overtime: 'timeManagement',
}

export type Entry = {
  at: number
  code: Code
  label: string
  points: number
}

export type FailureCode =
  | 'seatbelt'
  | 'departureTimeout'
  | 'courseDeparture'
  | 'hillRollback'
  | 'hillTimeout'
  | 'trafficSignal'
  | 'invalidVehicleState'

export type Readiness =
  | 'EXCELLENT'
  | 'PROFICIENT'
  | 'PASS'
  | 'NEEDS_PRACTICE'
  | 'NOT_PASSED'
  | 'DISQUALIFIED'
  | 'IN_PROGRESS'
  | 'PRACTICE_MODE'

/* =====================================================
   PERFORMANCE REPORT TYPES
===================================================== */

export interface SkillReport {
  id: Skill
  name: string
  score: number | null
  deductions: number
  violations: number
  assessed: boolean
}

export interface DrivingReport {
  version: string

  profile: string

  mode: 'practice' | 'exam'

  score: number | null

  passingScore: number

  passed: boolean

  completed: boolean

  disqualified: boolean

  failure: string | null

  failureCode: FailureCode | null

  readiness: Readiness

  durationSeconds: number

  elapsedSeconds: number

  distanceFeet: number

  courseProgress: number

  peakSpeedMPH: number

  averageSpeedMPH: number

  accelerationPeakMPH: number

  completedStages: number

  totalStages: number

  violations: number

  pointsDeducted: number

  skills: SkillReport[]

  events: Entry[]

  recommendations: string[]

  officialCertification: false
}

/* =====================================================
   PRACTICE RECOMMENDATIONS
===================================================== */

const skillRecommendations: Record<Skill, string> = {
  vehicleSafety:
    'Complete all vehicle safety checks before driving.',

  vehicleControl:
    'Practice smooth steering, controlled braking and lane positioning.',

  speedManagement:
    'Monitor your speedometer and maintain the required course speed.',

  signaling:
    'Activate the correct turn signal before turning or moving off.',

  parking:
    'Practice reversing slowly, checking your surroundings and aligning the vehicle.',

  intersectionSafety:
    'Practice stopping behind marked lines and obeying traffic signals.',

  emergencyResponse:
    'Practice controlled emergency braking and hazard light operation.',

  timeManagement:
    'Build familiarity with the controls before attempting a timed challenge.',
}

const failureRecommendations: Record<
  FailureCode,
  string
> = {
  seatbelt:
    'Keep your seat belt fastened throughout the driving session.',

  departureTimeout:
    'Practice the vehicle preparation and departure sequence.',

  courseDeparture:
    'Practice steering and maintaining safe lane positioning.',

  hillRollback:
    'Practice hill starts and preventing vehicle rollback.',

  hillTimeout:
    'Practice completing the hill stop and departure sequence.',

  trafficSignal:
    'Always obey traffic signals and stop before the marked stop line.',

  invalidVehicleState:
    'Restart the simulator and check the vehicle controls.',
}

/* =====================================================
   MAIN EXAMINATION CLASS
===================================================== */

export class Exam {
  car = vehicle(road(0))

  time = 0

  distance = 0

  progress = 0

  stage = 0

  log: Entry[] = []

  failure = ''

  failureCode: FailureCode | null = null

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

  /* PERFORMANCE ANALYTICS */

  maxSpeedKph = 0

  totalDistanceMeters = 0

  movingSeconds = 0

  speedIntegral = 0

  private touching = false

  private fast = false

  private reversing = false

  private over = 0

  private parkPeriods = 0

  private seen = new Set<Code>()

  private visitedStages = new Set<number>()

  private assessedSkills = new Set<Skill>()

  constructor(public free = false) {
    if (free) {
      Object.assign(this.car, {
        ignition: true,
        belt: true,
        gear: 'D',
        handbrake: false,
      })
    }
  }

  /* ===================================================
     EXAMINATION STATUS
  =================================================== */

  get elapsed() {
    return Math.max(
      0,
      this.time - this.signalWait,
    )
  }

  get score() {
    return Math.max(
      0,
      examConfig.startingScore -
        this.log.reduce(
          (sum, entry) => sum + entry.points,
          0,
        ),
    )
  }

  get passed() {
    return (
      !this.free &&
      this.done &&
      !this.failure &&
      this.score >= examConfig.passingScore
    )
  }

  get signal() {
    return light(this.time)
  }

  get activeAlert() {
    return (
      this.alertAt >= 0 &&
      !this.clear
    )
  }

  get speedMPH() {
    return (
      Math.abs(this.car.v) *
      units.mpsToMph
    )
  }

  get peakSpeedMPH() {
    return toMPH(this.maxSpeedKph)
  }

  get averageSpeedMPH() {
    if (this.movingSeconds <= 0) {
      return 0
    }

    return toMPH(
      this.speedIntegral /
        this.movingSeconds,
    )
  }

  get courseProgress() {
    return Math.max(
      0,
      Math.min(
        100,
        (this.progress / m.finish) * 100,
      ),
    )
  }

  get readiness(): Readiness {
    if (this.free) {
      return 'PRACTICE_MODE'
    }

    if (this.failure) {
      return 'DISQUALIFIED'
    }

    if (!this.done) {
      return 'IN_PROGRESS'
    }

    if (this.score >= 95) {
      return 'EXCELLENT'
    }

    if (this.score >= 90) {
      return 'PROFICIENT'
    }

    if (this.score >= examConfig.passingScore) {
      return 'PASS'
    }

    if (this.score >= 60) {
      return 'NEEDS_PRACTICE'
    }

    return 'NOT_PASSED'
  }

  /* ===================================================
     VEHICLE COMMANDS
  =================================================== */

  press(k: Command) {
    if (this.done) return

    command(this.car, k)

    if (
      k === 'ignition' &&
      !this.car.ignition &&
      this.started
    ) {
      this.penalty('stall', true)
    }

    if (
      k === 'belt' &&
      !this.car.belt &&
      this.readyAt >= 0
    ) {
      this.fail(
        'Seat belt removed during examination.',
        'seatbelt',
      )
    }
  }

  /* ===================================================
     PENALTY MANAGEMENT
  =================================================== */

  private penalty(
    code: Code,
    repeat = false,
  ) {
    if (
      this.free ||
      (!repeat && this.seen.has(code))
    ) {
      return
    }

    const [label, points] = rules[code]

    this.seen.add(code)

    this.assessedSkills.add(
      skillCategories[code],
    )

    this.log.push({
      code,
      label,
      points,
      at: this.time,
    })
  }

  /* ===================================================
     CRITICAL SAFETY VIOLATIONS
  =================================================== */

  private fail(
    reason: string,
    code: FailureCode,
  ) {
    if (this.free) return

    this.failure = reason

    this.failureCode = code

    this.done = true
  }

  /* ===================================================
     PERFORMANCE TRACKING
  =================================================== */

  private trackPerformance(
    speedKph: number,
    stopped: boolean,
  ) {
    this.maxSpeedKph = Math.max(
      this.maxSpeedKph,
      speedKph,
    )

    this.totalDistanceMeters +=
      Math.abs(this.car.v) * tick

    if (!stopped) {
      this.movingSeconds += tick

      this.speedIntegral +=
        speedKph * tick
    }
  }

  private trackStage() {
    if (this.free) return

    this.visitedStages.add(this.stage)

    const stageSkills: Record<number, Skill[]> = {
      0: ['vehicleSafety'],

      1: [
        'vehicleSafety',
        'vehicleControl',
        'signaling',
        'timeManagement',
      ],

      2: ['vehicleControl'],

      3: [
        'vehicleControl',
        'signaling',
      ],

      4: ['parking'],

      5: [
        'intersectionSafety',
        'signaling',
      ],

      6: ['emergencyResponse'],

      7: ['speedManagement'],

      8: [
        'vehicleControl',
        'signaling',
        'timeManagement',
      ],
    }

    for (
      const skill of stageSkills[this.stage] ?? []
    ) {
      this.assessedSkills.add(skill)
    }
  }

  /* ===================================================
     MAIN SIMULATION LOOP
  =================================================== */

  step(u: Input) {
    if (this.done) return

    this.time += tick

    const c = this.car

    move(c, u, tick)

    /* INVALID VEHICLE STATE PROTECTION */

    if (
      !Number.isFinite(c.x) ||
      !Number.isFinite(c.z) ||
      !Number.isFinite(c.v) ||
      !Number.isFinite(c.yaw)
    ) {
      if (this.free) {
        this.car = vehicle(road(0))

        Object.assign(this.car, {
          ignition: true,
          belt: true,
          gear: 'D',
          handbrake: false,
        })

        this.distance = 0
        this.progress = 0
        this.stage = 1
        this.touching = false
        this.fast = false
        this.reversing = false

        return
      }

      return this.fail(
        'Invalid vehicle state detected.',
        'invalidVehicleState',
      )
    }

    /* COURSE POSITION */

    const { distance: d } = project(c)

    if (!Number.isFinite(d)) {
      return this.fail(
        'Unable to determine vehicle position.',
        'invalidVehicleState',
      )
    }

    let change = d - this.distance

    change -=
      Math.round(change / length) * length

    if (this.free) {
      this.distance = d
    } else if (
      Math.abs(change) <
      examConfig.maximumProjectionJump
    ) {
      this.distance += change
    } else {
      return this.fail(
        'Vehicle departed the designated driving course.',
        'courseDeparture',
      )
    }

    const a = this.distance

    const body = footprint(c)

    const bumper = Math.max(
      ...body.corners
        .slice(0, 2)
        .map((p) => -p.z),
    )

    const stopped =
      Math.abs(c.v) <
      examConfig.stoppedVelocity

    // Preserve km/h internally for engine compatibility.

    const speed = Math.abs(c.v) * 3.6

    this.trackPerformance(speed, stopped)

    /* VEHICLE SAFETY CHECKS */

    if (
      this.readyAt < 0 &&
      c.belt &&
      c.ignition
    ) {
      this.readyAt = this.time
    }

    if (
      !this.free &&
      !stopped &&
      !c.belt
    ) {
      return this.fail(
        'Driving without a fastened seat belt.',
        'seatbelt',
      )
    }

    /* DEPARTURE REQUIREMENTS */

    if (!this.started) {
      const t =
        this.time - this.readyAt

      if (this.readyAt >= 0) {
        if (
          t >
            examConfig.gearSelectionSeconds &&
          c.gear !== 'D'
        ) {
          this.penalty('gear')
        }

        if (
          t >
          examConfig.departureWarningSeconds
        ) {
          this.penalty('start')
        }

        if (
          t >
          examConfig.departureFailureSeconds
        ) {
          if (!this.free) {
            return this.fail(
              'Failed to depart within the required time.',
              'departureTimeout',
            )
          }
        }
      }

      if (a >= 0.4) {
        this.started = true

        if (
          c.signal !== -1 ||
          c.hazard
        ) {
          this.penalty('startSignal')
        }
      }
    }

    /* COURSE PROGRESSION */

    const before = this.progress

    this.progress = this.free
      ? a
      : Math.max(this.progress, a)

    const s = this.progress

    const nextStage = stageEnds.findIndex(
      (end) => s < end,
    )

    this.stage =
      this.readyAt < 0
        ? 0
        : Math.min(
            stages.length - 1,
            nextStage < 0
              ? stages.length - 1
              : nextStage + 1,
          )

    this.trackStage()

    /* FREE DRIVE MODE */

    if (
      this.free &&
      this.stage !== 4 &&
      this.stage !== 2
    ) {
      return
    }

    /* LANE POSITION AND BOUNDARY DETECTION */

    const room = Math.min(
      ...body.perimeter.map(margin),
    )

    if (
      room <=
        examConfig.boundaryContactMeters &&
      !this.touching
    ) {
      this.penalty(
        this.stage === 4
          ? 'parkEdge'
          : 'edge',
        true,
      )

      this.touching = true
    }

    if (
      room >
      examConfig.boundaryResetMeters
    ) {
      this.touching = false
    }

    if (
      room <
        examConfig.boundaryFailureMeters ||
      a < -3
    ) {
      if (!this.free) {
        return this.fail(
          'Vehicle left the permitted driving area.',
          'courseDeparture',
        )
      }
    }

    /* SPEED MANAGEMENT */

    const accelerating =
      a >= m.accel &&
      a < m.decel

    if (
      speed >
        examConfig.courseSpeedKph &&
      !accelerating &&
      !this.fast
    ) {
      this.penalty('speed', true)

      this.fast = true
    }

    if (
      speed <
        examConfig.speedResetKph ||
      accelerating
    ) {
      this.fast = false
    }

    /* TRAFFIC SIGNAL WAITING TIME */

    if (
      this.stage === 5 &&
      !this.crossed &&
      this.signal !== 'green' &&
      stopped &&
      Math.abs(
        bumper + stopLineZ,
      ) <= 5
    ) {
      this.signalWait += tick
    }

    /* TIME MANAGEMENT */

    if (
      this.elapsed >=
      limit +
        (this.over + 1) *
          examConfig.overtimeIntervalSeconds
    ) {
      this.over++

      this.penalty(
        'overtime',
        true,
      )
    }

    /* =================================================
       HILL START ASSESSMENT
    ================================================= */

    if (this.stage === 2) {
      if (this.hillAt < 0) {
        const inZone =
          bumper >= hill.stop &&
          bumper <= hill.limit &&
          this.hillMax <= hill.limit

        this.hillHold =
          stopped && inZone
            ? this.hillHold + 1
            : 0

        if (
          this.hillHold >=
          Math.round(
            examConfig.hillStopSeconds /
              tick,
          )
        ) {
          this.hillAt = this.time
        }
      }

      if (
        bumper > hill.limit &&
        this.hillAt < 0
      ) {
        this.penalty('hillStop')
      }

      if (
        bumper >= hill.stop ||
        this.hillMax > 0
      ) {
        this.hillMax = Math.max(
          this.hillMax,
          bumper,
        )

        const back =
          this.hillMax - bumper

        if (
          back >=
          examConfig.rollbackPenaltyMeters
        ) {
          this.penalty('rollback')
        }

        if (
          back >=
          examConfig.rollbackFailureMeters
        ) {
          if (!this.free) {
            return this.fail(
              `Unsafe hill rollback of ${toFeet(
                examConfig.rollbackFailureMeters,
              ).toFixed(1)} feet or more.`,
              'hillRollback',
            )
          }
        }
      }

      if (
        this.hillAt >= 0 &&
        this.time - this.hillAt >
          examConfig.hillDepartureSeconds &&
        this.hillMax < hill.crest
      ) {
        if (!this.free) {
          return this.fail(
            'Hill departure time exceeded.',
            'hillTimeout',
          )
        }
      }
    }

    /* =================================================
       TURN SIGNAL ASSESSMENT
    ================================================= */

    if (
      before < m.right &&
      s >= m.right &&
      (
        c.signal !== 1 ||
        c.hazard
      )
    ) {
      this.penalty('right')
    }

    if (
      before < m.left &&
      s >= m.left &&
      (
        c.signal !== -1 ||
        c.hazard
      )
    ) {
      this.penalty('left')
    }

    /* =================================================
       REVERSE PARKING ASSESSMENT
    ================================================= */

    if (this.stage === 4) {
      if (this.parkAt < 0) {
        this.parkAt = this.time
      }

      if (
        this.time - this.parkAt >
        examConfig.parkingSeconds *
          (this.parkPeriods + 1)
      ) {
        this.parkPeriods++

        this.penalty(
          'parkTime',
          true,
        )
      }

      const onLine =
        body.corners.every(inBay) &&
        body.wheels
          .slice(0, 2)
          .every(
            (p) =>
              p.x >=
              bay.x +
                bay.line -
                0.1,
          )

      if (
        onLine &&
        c.v < -0.01
      ) {
        this.reversing = true
      }

      if (!onLine) {
        this.reversing = false
      }

      if (
        this.reversing &&
        stopped
      ) {
        this.confirmed = true

        if (c.handbrake) {
          this.locked = true
        }
      }
    }

    /* PARKING COMPLETION */

    if (s >= m.exit) {
      if (!this.confirmed) {
        this.penalty('confirm')
      } else if (!this.locked) {
        this.penalty('lock')
      }
    }

    /* =================================================
       TRAFFIC INTERSECTION ASSESSMENT
    ================================================= */

    if (this.stage === 5) {
      if (
        !this.crossed &&
        bumper > -stopLineZ
      ) {
        if (
          this.signal !== 'green'
        ) {
          return this.fail(
            'Traffic signal violation: crossed the stop line without a green signal.',
            'trafficSignal',
          )
        }

        this.crossed = true

        if (
          c.signal !== -1 ||
          c.hazard
        ) {
          this.penalty('junction')
        }
      }

      if (this.crossed) {
        this.waiting = stopped
          ? this.waiting + tick
          : 0

        if (
          this.waiting >=
          examConfig.intersectionStopSeconds
        ) {
          this.penalty('wait')
        }
      }
    }

    /* =================================================
       EMERGENCY RESPONSE
    ================================================= */

    if (
      s >= m.surprise &&
      !this.clear
    ) {
      this.emergency(stopped)
    }

    /* =================================================
       ACCELERATION AND BRAKING
    ================================================= */

    if (accelerating) {
      this.peak = Math.max(
        this.peak,
        speed,
      )
    }

    if (
      s >= m.decel &&
      this.peak <
        examConfig.accelerationTargetKph
    ) {
      this.penalty('accel')
    }

    /* =================================================
       COURSE COMPLETION
    ================================================= */

    if (
      s >= m.finish &&
      !this.finish
    ) {
      if (
        c.signal !== 1 ||
        c.hazard
      ) {
        this.penalty('end')
      }

      this.finish = true
    }

    if (
      this.finish &&
      stopped &&
      this.clear
    ) {
      this.done = true
    }
  }

  /* ===================================================
     EMERGENCY RESPONSE ENGINE
  =================================================== */

  private emergency(
    stopped: boolean,
  ) {
    if (this.alertAt < 0) {
      this.alertAt = this.time
    }

    if (this.stoppedAt < 0) {
      if (
        this.time - this.alertAt >
        examConfig.emergencyBrakeSeconds
      ) {
        this.penalty('brake')
      }

      if (stopped) {
        this.stoppedAt = this.time
      }
    }

    if (this.stoppedAt >= 0) {
      if (this.releaseAt < 0) {
        if (
          this.time - this.stoppedAt >
          examConfig.emergencyHazardSeconds
        ) {
          this.penalty('hazard')
        }

        if (this.car.hazard) {
          this.releaseAt =
            this.time +
            examConfig.emergencyHoldSeconds
        }
      }

      if (!stopped) {
        if (
          this.releaseAt < 0 ||
          this.time < this.releaseAt ||
          this.car.hazard
        ) {
          this.penalty('restart')
        }

        this.clear = true
      } else if (
        this.releaseAt >= 0 &&
        this.time >= this.releaseAt &&
        !this.car.hazard
      ) {
        this.clear = true
      }
    }
  }

  /* ===================================================
     DRIVING SKILL ANALYTICS

     Scores are deduction-based indicators, not
     independently validated measures of competence.
  =================================================== */

  getSkillReport(): SkillReport[] {
    const skills = Object.keys(
      skillNames,
    ) as Skill[]

    return skills.map((skill) => {
      const entries = this.log.filter(
        (entry) =>
          skillCategories[entry.code] ===
          skill,
      )

      const deductions = entries.reduce(
        (total, entry) =>
          total + entry.points,
        0,
      )

      const assessed =
        !this.free &&
        this.assessedSkills.has(skill)

      return {
        id: skill,

        name: skillNames[skill],

        score: assessed
          ? Math.max(
              0,
              100 - deductions,
            )
          : null,

        deductions,

        violations: entries.length,

        assessed,
      }
    })
  }

  /* ===================================================
     PERSONALIZED PRACTICE RECOMMENDATIONS
  =================================================== */

  getRecommendations(): string[] {
    if (this.free) {
      return [
        'Practice vehicle preparation, steering and controlled braking.',
        'Use the scored challenge to receive detailed performance feedback.',
      ]
    }

    const recommendations: string[] = []

    if (this.failureCode) {
      recommendations.push(
        failureRecommendations[
          this.failureCode
        ],
      )
    }

    const weakSkills =
      this.getSkillReport()
        .filter(
          (skill) =>
            skill.assessed &&
            skill.deductions > 0,
        )
        .sort(
          (a, b) =>
            b.deductions -
            a.deductions,
        )

    for (
      const skill of weakSkills.slice(0, 3)
    ) {
      recommendations.push(
        skillRecommendations[skill.id],
      )
    }

    if (
      recommendations.length === 0
    ) {
      if (this.passed) {
        recommendations.push(
          'Continue practicing to maintain consistent simulator performance.',
        )
      } else {
        recommendations.push(
          'Complete the driving challenge to receive a full performance assessment.',
        )
      }
    }

    recommendations.push(
      'Continue supervised real-world driving instruction before attempting a licensing examination.',
    )

    return [
      ...new Set(recommendations),
    ]
  }

  /* ===================================================
     COMMERCIAL PERFORMANCE REPORT

     Ready for future Supabase storage,
     student dashboards and instructor review.
  =================================================== */

  getReport(): DrivingReport {
    const round = (
      value: number,
      digits = 1,
    ) => Number(
      value.toFixed(digits),
    )

    const deductions =
      this.log.reduce(
        (total, entry) =>
          total + entry.points,
        0,
      )

    const completedStages =
      this.finish && this.done
        ? stages.length
        : [...this.visitedStages].filter(
            (stage) =>
              stage < this.stage,
          ).length

    return {
      version: VERSION,

      profile: examConfig.id,

      mode: this.free
        ? 'practice'
        : 'exam',

      score: this.free
        ? null
        : this.score,

      passingScore:
        examConfig.passingScore,

      passed: this.passed,

      completed:
        this.done &&
        this.finish &&
        !this.failure,

      disqualified:
        Boolean(this.failure),

      failure:
        this.failure || null,

      failureCode:
        this.failureCode,

      readiness:
        this.readiness,

      durationSeconds:
        round(this.time),

      elapsedSeconds:
        round(this.elapsed),

      distanceFeet:
        Math.round(
          toFeet(
            this.totalDistanceMeters,
          ),
        ),

      courseProgress:
        round(this.courseProgress),

      peakSpeedMPH:
        round(this.peakSpeedMPH),

      averageSpeedMPH:
        round(this.averageSpeedMPH),

      accelerationPeakMPH:
        round(toMPH(this.peak)),

      completedStages,

      totalStages:
        stages.length,

      violations:
        this.log.length,

      pointsDeducted:
        deductions,

      skills:
        this.getSkillReport(),

      events:
        this.log.map(
          (entry) => ({
            ...entry,
          }),
        ),

      recommendations:
        this.getRecommendations(),

      officialCertification: false,
    }
  }

  /* ===================================================
     JSON REPORT EXPORT
  =================================================== */

  exportReport(): string {
    return JSON.stringify(
      this.getReport(),
      null,
      2,
    )
  }
}
