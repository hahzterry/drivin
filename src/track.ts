import * as T from 'three'
import { bake, box, cylinder, group, mesh, paint, plane, sign, shadowMaterial } from './art'
import { bay, halfWidth, height, hill, length, marks as m, offset, road } from './course'
import { texture } from './landscape'

/* DRIVIN.COURSES — Closed-course driver training environment.
   Original road geometry, checkpoint distances and signal behavior are retained.
   All course signs and road marking labels are in American English. */

const BRAND = {
  name: 'DRIVIN.COURSES',
  amber: '#FFB800',
  ink: '#111820',
  white: '#F5F3ED',
} as const

// Match the original examination's 20 km/h speed threshold.
// This is a simulation-specific training limit, not a public-road speed limit.
const TRAINING_LIMIT_KPH = 20
const TRAINING_LIMIT_MPH = (TRAINING_LIMIT_KPH / 1.609344).toFixed(1)

export function track(scene: T.Scene) {
  const detail = group(scene)
  const asphalt = new T.MeshLambertMaterial({ map: texture([85, 92, 99], 48) })
  const white = '#fffcdf',
    yellow = BRAND.amber,
    blue = '#146ba9',
    silver = '#bec9cc'

  const face = (x: number, z: number, w: number, l: number) => {
    const mat = asphalt.clone()
    mat.map = asphalt.map!.clone()
    mat.map.repeat.set(w / 5, l / 5)
    mat.map.needsUpdate = true
    plane(scene, mat, x, 0.005, z, w, l, true)
  }

  face(68, -144, 8, 4.74)
  face(59, -190, 8, 35)
  face(63, -189, 32, 8)

  // Build continuous ribbons over the original elevation profile.
  const ribbon = (mat: string | T.Material, side: number, a: number, b: number, y: number) => {
    const v: number[] = [],
      uv: number[] = [],
      idx: number[] = []
    const n = Math.ceil(length * 2)

    for (let i = 0; i <= n; i++) {
      const d = (i * length) / n,
        p = road(d)
      const gap =
        side !== 0 &&
        ((side === 1 && Math.abs(d - m.pivot + 4.5) < bay.width + 0.18) || (d > m.stop && d < m.west + 3))

      for (const lateral of side
        ? [side * (halfWidth(d) + a), side * (halfWidth(d) + b)]
        : [-halfWidth(d) - 0.3, halfWidth(d) + 0.3]) {
        const q = offset(p, 0, lateral)
        v.push(q.x, height(q) + y, q.z)
        uv.push(lateral / 5, d / 5)
      }

      const j = 2 * i

      if (i < n && !gap) {
        idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
      }
    }

    const geo = new T.BufferGeometry()

    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()

    const q = mesh(scene, geo, mat)
    q.material.side = T.DoubleSide
    q.castShadow = false
  }

  ribbon(asphalt, 0, 0, 0, 0.017)

  const local = (d: number, x = 0) => {
    const p = road(d),
      q = offset(p, 0, x)

    const o = group(detail, q.x, height(q) + 0.027, q.z)

    o.rotation.order = 'YXZ'
    o.rotation.y = -p.yaw
    o.rotation.x = Math.atan(height(offset(p, 0.5)) - height(offset(p, -0.5)))

    return o
  }

  // Original single-direction training course edges, shoulders and curbs.
  for (const side of [-1, 1]) {
    ribbon(side < 0 ? yellow : white, side, -0.07, 0.07, 0.04)

    for (let i = 0; i < Math.floor(length); i++) {
      const d = i + 0.5

      if ((side === 1 && Math.abs(d - m.pivot + 4.5) < bay.width + 0.65) || (d > m.stop && d < m.west + 3)) {
        continue
      }

      const p = road(d)
      const delta = halfWidth(d + 0.5) - halfWidth(d - 0.5)
      const base = local(d, side * (halfWidth(d) + 0.23))

      base.rotation.y -= Math.atan(delta * side)

      box(
        base,
        Math.floor(i / 2) % 2 === 1 ? '#f4f0d8' : '#455267',
        0,
        0.061,
        0,
        0.275,
        0.174,
        Math.hypot(1, delta) * (1 + side * (road(d + 0.5).yaw - p.yaw) * 6) + 0.017,
      )

      if (d >= hill.base && d <= hill.end) {
        box(base, '#909e9d', side * 0.18, -1, 0, 0.32, 2.18, 1.08)
        box(base, silver, side * 0.1, 0.717, 0, 0.098, 0.228, 1.031)

        if (i % 2 === 0) {
          box(base, '#7f9399', 0, 0.405, 0, 0.093, 0.81, 0.12)
        }
      }
    }
  }

  // Directional pavement arrows.
  const arrow = new T.MeshBasicMaterial({
    map: paint(128, 256, (g) => {
      g.fillStyle = '#fffcea'
      g.beginPath()

      for (const [x, y] of [
        [64, 0],
        [128, 115],
        [83, 94],
        [83, 253],
        [45, 253],
        [45, 94],
        [0, 115],
      ]) {
        g.lineTo(x, y)
      }

      g.closePath()
      g.fill()
    }),
    transparent: true,
    depthWrite: false,
  })

  for (let d = 12; d < length - 30; d += 17) {
    if (
      (d > m.park && d < m.exit) ||
      (d > m.stop - 8 && d < m.west) ||
      (d > 26 && d < 40) ||
      Math.abs(d - m.accel) < 5 ||
      Math.abs(d - m.decel) < 5
    ) {
      continue
    }

    plane(local(d), arrow, 0, 0.03, 0, 1.06, 3.14, true)
  }

  // English pavement lettering. A taller road stencil improves readability
  // from the driver's perspective; the original plane dimensions are retained.
  const marking = (d: number, label: string, color = '#fffceb') => {
    const g = local(d)

    plane(
      g,
      sign(label, 'transparent', color, 2),
      0,
      0.036,
      0,
      2.5,
      3.4,
      true,
    )
  }

  const bar = (d: number, c: string, w = 5.53) =>
    box(local(d), c, 0, 0.027, 0, w, 0.02, 0.35)

  marking(8, 'START')
  bar(5, white)

  for (const d of [hill.stop, hill.limit]) {
    bar(d, white)
  }

  marking(36, 'STOP')

  for (const d of [m.accel, m.decel]) {
    bar(d, yellow)
    marking(d - 2, d === m.accel ? 'ACCEL' : 'SLOW', '#ffdc42')
  }

  bar(m.finish, white)
  marking(m.finish - 3, 'FINISH')

  // Original reverse parking bay and guide geometry.
  const lot = group(detail, bay.x, 0, bay.z)

  for (const s of [-1, 1]) {
    box(lot, white, 9.4, 0.035, s * bay.width, 7.23, 0.02, 0.145)
    box(lot, '#50576a', 9.4, 0.103, s * (bay.width + 0.21), 7.61, 0.202, 0.22)
  }

  box(lot, white, bay.depth, 0.037, 0, 0.13, 0.03, 4.6)
  box(lot, yellow, bay.line, 0.043, 0, 0.235, 0.017, 4.4)

  for (let i = 0; i < 5; i++) {
    box(lot, i % 2 ? yellow : '#343a42', 13.22, 0.19, i - 2, 0.29, 0.38, 1)
  }

  plane(lot, sign('P', 'transparent', '#fff', 1), 9, 0.03, 0, 2, 2, true).rotation.z =
    Math.PI / 2

  const guide = local(m.pivot)

  box(guide, '#40dbde', 0, 0.025, 0, 3.3, 0.01, 0.12)

  plane(
    guide,
    sign('START REVERSING', 'transparent', '#64ffff', 3.25 / 1.3),
    0,
    0.037,
    -1.1,
    3.25,
    1.3,
    true,
  )

  for (let d = 0; d < 11; d += 0.48) {
    const a = Math.min(Math.PI / 2, d / 4.5)
    const x = 4.5 * (1 - Math.cos(a)) + Math.max(0, d - Math.PI * 2.25)
    const dash = box(lot, '#43c3cf', x, 0.042, 4.5 * Math.sin(a) - 4.5, 0.073, 0.018, 0.26)

    dash.rotation.y = a
  }

  // Broken guide through the left turn and high-contrast chevron boards.
  for (let d = m.junction; d < m.west; d += 1.9) {
    box(local(d, -1.87), white, 0, 0.018, 0, 0.113, 0.02, 0.88)
  }

  const chevron = sign('❯', BRAND.amber, BRAND.ink, 0.625 / 0.736)

  for (const d of [m.right, m.left, m.southTurn, m.eastTurn]) {
    const dir = d === m.right ? 1 : -1

    for (const step of [3, 7, 11, 15]) {
      const post = local(d + step, -dir * 4)

      post.rotation.y += dir * 0.74

      cylinder(post, silver, 0, 0.48, 0, 0.039, 0.96)
      box(post, '#202b35', 0, 0.96, 0, 0.68, 0.79, 0.071)
      plane(post, chevron, 0, 0.96, 0.039, 0.625, 0.736).rotation.z =
        dir < 0 ? Math.PI : 0
    }
  }

  // Original signalized intersection, stop line and crossing markings.
  bar(m.stop, white)

  for (let i = -3; i <= 3; i++) {
    box(detail, white, 59 + i * 0.796, 0.044, -175, 0.455, 0.02, 2.15)
  }

  for (let i = 0; i < 7; i++) {
    box(detail, white, 66 + i * 1.84, 0.028, -189, 1, 0.03, 0.125)
  }

  for (let i = 0; i < 6; i++) {
    box(detail, white, 59, 0.03, -196 - i * 1.84, 0.125, 0.03, 1)
  }

  const mast = group(detail, 59, 0, -184)

  cylinder(mast, '#6a7276', 5, 3, 0, 0.111, 6)
  box(mast, '#6a7276', 1.6, 5.84, 0, 7, 0.149, 0.153)
  box(mast, '#192632', 0, 5.17, 0, 3.89, 1.21, 0.33, 0.122)

  // Keep animated signal lights outside the baked static geometry.
  const lamps = ['#ff2726', '#ffbc06', '#2fff99'].map((color, i) => {
    const x = (i - 1) * 1.2

    cylinder(mast, '#0b1120', x, 5.14, 0.211, 0.466, 0.276, 0.466, 24).rotation.x =
      Math.PI / 2

    const mat = new T.MeshBasicMaterial({ color })

    cylinder(scene, mat, 59 + x, 5.14, -183.63, 0.39, 0.041, 0.39, 24).rotation.x =
      Math.PI / 2

    return mat
  })

  // Closed-course instructional signs, not official public-road signage.
  const board = (
    d: number,
    name: string,
    bg = blue,
    side = 1,
    ink = '#fff',
  ) => {
    const g = local(d, side * (halfWidth(d) + 1.67))

    cylinder(g, silver, 0, 1, 0, 0.05, 2)
    box(g, white, 0, 2.1, 0, 2.51, 0.947, 0.102, 0.044)

    plane(
      g,
      sign(name, bg, ink, 2.395 / 0.835),
      0,
      2.1,
      0.058,
      2.395,
      0.835,
    )
  }

  board(1, BRAND.name, BRAND.amber, 1, BRAND.ink)
  board(23, 'HILL AHEAD ↑', BRAND.amber, 1, BRAND.ink)
  board(m.right - 3, 'RIGHT TURN →', BRAND.amber, 1, BRAND.ink)
  board(m.left - 3, '← LEFT TURN', BRAND.amber, -1, BRAND.ink)
  board(m.park, 'REVERSE PARKING')
  board(m.stop - 1, '← LEFT TURN', blue, -1)
  board(m.accel, 'ACCELERATE', '#168062')
  board(m.decel, 'SLOW DOWN', BRAND.amber, 1, BRAND.ink)
  board(m.finish, 'FINISH', BRAND.amber, 1, BRAND.ink)

  // Rectangular U.S.-inspired training speed board with the actual simulator limit.
  const limit = new T.MeshBasicMaterial({
    map: paint(256, 320, (g) => {
      g.fillStyle = BRAND.white
      g.fillRect(0, 0, 256, 320)

      g.strokeStyle = BRAND.ink
      g.lineWidth = 9
      g.strokeRect(9, 9, 238, 302)

      g.fillStyle = BRAND.ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'

      g.font = '900 35px Arial, sans-serif'
      g.fillText('TRAINING', 128, 49, 214)
      g.fillText('LIMIT', 128, 93, 214)

      g.font = '900 100px Arial, sans-serif'
      g.fillText(TRAINING_LIMIT_MPH, 128, 184, 216)

      g.font = '900 42px Arial, sans-serif'
      g.fillText('MPH', 128, 266, 214)
    }),
    transparent: true,
    depthWrite: false,
  })

  for (const d of [14, 77, m.west + 5, m.decel + 10]) {
    const g = local(d, 3.6)

    cylinder(g, silver, 0, 1, 0, 0.052, 2)
    plane(g, limit, 0, 2.18, 0, 1.08, 1.35)
  }

  // Course lighting poles.
  for (let d = 7; d < length; d += 29) {
    if (d > m.park - 4 && d < m.west) continue

    const g = local(d, -4.4)

    cylinder(g, '#708594', 0, 3.37, 0, 0.102, 6.74, 0.064)
    box(g, '#708594', 0.674, 6.68, 0, 1.473, 0.093, 0.096).rotation.z = 0.17
    box(g, white, 1.51, 6.78, 0, 0.772, 0.118, 0.346)
  }

  // Training cones, unchanged positions and dimensions.
  const shade = shadowMaterial(0.66)

  for (const d of [2, 5, 8, 11, 14, 17, 20, 72, 75, m.park, m.exit, m.accel, m.decel, m.finish]) {
    for (const s of [-1, 1]) {
      const g = local(d, s * (halfWidth(d) + 0.67))

      plane(g, shade, 0, 0.006, 0, 1.3, 1.34, true)
      box(g, '#272f39', 0, 0.052, 0, 0.49, 0.114, 0.49, 0.031)
      cylinder(g, '#ff5315', 0, 0.436, 0, 0.208, 0.692, 0.043)
      cylinder(g, '#fff9ed', 0, 0.481, 0, 0.147, 0.159, 0.109)
    }
  }

  // Keep the existing material batching optimization.
  bake(detail)

  // Keep the original scene.ts callback contract and signal colors.
  return (status: string) =>
    lamps.forEach((q, i) =>
      q.color.set(
        ['red', 'yellow', 'green'][i] === status
          ? ['#ff2626', '#ffd039', '#25ff8a'][i]
          : '#38434c',
      ),
    )
}
