
/* =====================================================
   DRIVIN.COURSES
   Driving Course Geometry

   Units: Meters
   X: East
   Z: South
   Heading: Clockwise from north
===================================================== */

export type Point = {
  x: number
  z: number
}

export type Pose = Point & {
  yaw: number
}

export const clamp = (
  n: number,
  min: number,
  max: number,
) => Math.max(min, Math.min(n, max))

export function offset(
  p: Pose,
  forward = 0,
  right = 0,
): Point {
  const s = Math.sin(p.yaw)
  const c = Math.cos(p.yaw)

  return {
    x: p.x + forward * s + right * c,
    z: p.z - forward * c + right * s,
  }
}

/* ROAD GEOMETRY */

const segments: {
  start: number
  length: number
  radius: number
  pose: Pose
}[] = []

let cursor = 0

let end: Pose = {
  x: 0,
  z: 0,
  yaw: 0,
}

function sample(
  p: Pose,
  r: number,
  d: number,
): Pose {
  if (!r) {
    return {
      ...offset(p, d),
      yaw: p.yaw,
    }
  }

  const a = d / r

  return {
    ...offset(
      p,
      r * Math.sin(a),
      r * (1 - Math.cos(a)),
    ),
    yaw: p.yaw + a,
  }
}

function add(length: number, radius = 0) {
  const start = cursor

  segments.push({
    start,
    length,
    radius,
    pose: end,
  })

  cursor += length

  end = sample(end, radius, length)

  return start
}

const turn = (side: number) =>
  add(6 * Math.PI, 12 * side)

/* ORIGINAL FULL DRIVING COURSE */

add(88)

const right = turn(1)

add(35)

const left = turn(-1)

const north = add(65)

const junction = turn(-1)

const west = add(89)

const southTurn = turn(-1)

const south = add(186)

const eastTurn = turn(-1)

const east = add(30)

turn(-1)

add(9)

export const length = cursor

/* COURSE CHECKPOINTS */

export const marks = {
  right,
  left,
  park: north + 14,
  pivot: north + 36.5,
  exit: north + 46,
  stop: junction - 4,
  junction,
  west,
  surprise: west + 25,
  southTurn,
  accel: south + 42,
  decel: south + 82,
  eastTurn,
  finish: east + 26,
}

/* REVERSE PARKING BAY */

export const bay = {
  x: 59,
  z: -144,
  width: 2.25,
  edge: 5.8,
  depth: 13,
  line: 11.4,
}

/* HILL START AREA */

export const hill = {
  base: 24,
  crest: 40,
  down: 44,
  end: 69,
  stop: 33,
  limit: 39,
}

/* TERRAIN ELEVATION */

export function height({ x, z }: Point) {
  return (
    clamp(
      Math.min(
        (-z - 24) * 0.125,
        (69 + z) * 0.08,
        2,
      ),
      0,
      2,
    ) *
    clamp(
      (8 - Math.abs(x)) / 4,
      0,
      1,
    )
  )
}

/* ROAD POSITION */

export function road(d: number): Pose {
  d = ((d % length) + length) % length

  const seg =
    segments.find(
      (s) => d < s.start + s.length,
    ) ?? segments[0]

  return sample(
    seg.pose,
    seg.radius,
    d - seg.start,
  )
}

/* ROAD WIDTH */

export function halfWidth(d: number) {
  return (
    2.85 +
    2.95 *
      clamp(
        Math.min(
          d - marks.park + 7,
          marks.exit - d + 7,
        ) / 7,
        0,
        1,
      )
  )
}

/* VEHICLE POSITION PROJECTION */

export function project(p: Point) {
  let best = Infinity
  let distance = 0
  let lateral = 0

  for (const s of segments) {
    const { x, z, yaw } = s.pose

    const dx = p.x - x
    const dz = p.z - z

    const f =
      dx * Math.sin(yaw) -
      dz * Math.cos(yaw)

    const l =
      dx * Math.cos(yaw) +
      dz * Math.sin(yaw)

    const r = s.radius

    // Each arc spans exactly a quarter circle.

    const along = clamp(
      r
        ? Math.abs(r) *
            Math.atan2(
              f,
              Math.abs(r) -
                Math.sign(r) * l,
            )
        : f,
      0,
      s.length,
    )

    const q = sample(
      s.pose,
      r,
      along,
    )

    const sq =
      (p.x - q.x) ** 2 +
      (p.z - q.z) ** 2

    if (sq < best) {
      best = sq

      distance = s.start + along

      lateral =
        (p.x - q.x) * Math.cos(q.yaw) +
        (p.z - q.z) * Math.sin(q.yaw)
    }
  }

  return {
    distance,
    lateral,
    error: Math.sqrt(best),
  }
}

/* PARKING BOUNDARY DETECTION */

export function inBay(p: Point) {
  return (
    p.x >= bay.x + bay.edge &&
    p.x < bay.x + bay.depth &&
    Math.abs(p.z - bay.z) < bay.width
  )
}

/* ROAD BOUNDARY DETECTION */

export function margin(p: Point) {
  const a = project(p)

  const main =
    halfWidth(a.distance) - a.error

  if (
    Math.abs(p.z - bay.z) > 10 ||
    p.x < bay.x
  ) {
    return main
  }

  return Math.max(
    main,
    Math.min(
      bay.x + bay.depth - p.x,
      bay.width - Math.abs(p.z - bay.z),
    ),
  )
}

/* TRAFFIC SIGNAL CONTROLLER */

export function light(t: number) {
  const phase = t % 22

  return phase < 10
    ? 'red'
    : phase < 19
      ? 'green'
      : 'yellow'
}
