import * as T from 'three'
import {
  box,
  cylinder,
  group,
  mesh,
  plane,
  shadowMaterial,
  sign,
  type Surface,
} from './art'
import { wheelbase } from './car'

/* DRIVIN.COURSES — Highway Amber vehicle model */

const BRAND = {
  name: 'DRIVIN.COURSES',
  plate: 'DRIVIN',
  amber: '#FFB800',
  asphalt: '#111820',
  plateBackground: '#F5F3ED',
} as const

const rubber = '#152034'
const black = '#0a1120'
const silver = '#c2d2df'

type Section = [number, number, number, number, number]

// Rings around the body: [height, half-width, nose, tail, corner radius].
function shell(p: T.Group, mat: Surface, rings: Section[]) {
  const pos: number[] = []
  const index: number[] = []

  for (const [y, w, f, b, r] of rings) {
    for (const [x, z] of [
      [-w + r, f],
      [w - r, f],
      [w - r * 0.25, f + r * 0.23],
      [w, f + r],
      [w, b - r],
      [w - r * 0.25, b - r * 0.23],
      [w - r, b],
      [-w + r, b],
      [-w + r * 0.25, b - r * 0.23],
      [-w, b - r],
      [-w, f + r],
      [-w + r * 0.25, f + r * 0.23],
    ]) {
      pos.push(x, y, z)
    }
  }

  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < 12; i++) {
      const a = 12 * j + i
      const b = 12 * j + ((i + 1) % 12)

      index.push(a, a + 12, b, b, a + 12, b + 12)
    }
  }

  const top = (rings.length - 1) * 12

  for (let i = 1; i < 11; i++) {
    index.push(top, top + i + 1, top + i)
  }

  const geo = new T.BufferGeometry()

  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()

  mesh(p, geo, mat)
}

export function makeCar(scene: T.Scene, envMap: T.Texture) {
  const car = group(scene)

  // Highway Amber body paint.
  const paintwork = new T.MeshStandardMaterial({
    color: BRAND.amber,
    metalness: 0.23,
    roughness: 0.29,
    envMap,
    envMapIntensity: 0.6,
  })

  const glass = new T.MeshStandardMaterial({
    color: '#071728',
    roughness: 0.075,
    metalness: 0.21,
    envMap,
    envMapIntensity: 1.65,
  })

  const trim = new T.MeshStandardMaterial({
    color: '#252e38',
    metalness: 0.48,
    roughness: 0.38,
    envMap,
  })

  const white = new T.MeshBasicMaterial({ color: '#fffee6' })
  const flash = new T.MeshBasicMaterial()
  const brake = new T.MeshBasicMaterial()
  const indicators = [flash, flash.clone()]

  const shade = shadowMaterial(0.92)

  plane(car, shade, 0, 0.035, -1.3, 3.35, 6.8, true)
  plane(car, shade, 0, 0.038, -1.3, 2.65, 5.8, true)

  // Lower trim.
  shell(car, trim, [
    [0.14, 0.81, -3.39, 0.78, 0.28],
    [0.26, 0.9, -3.51, 0.91, 0.26],
  ])

  // Main body.
  shell(car, paintwork, [
    [0.23, 0.882, -3.495, 0.886, 0.27],
    [0.29, 0.906, -3.52, 0.92, 0.25],
    [0.42, 0.91, -3.52, 0.91, 0.24],
    [0.64, 0.91, -3.47, 0.9, 0.23],
    [0.77, 0.895, -3.42, 0.88, 0.24],
    [0.825, 0.88, -3.31, 0.84, 0.26],
    [0.922, 0.826, -2.32, 0.69, 0.26],
    [0.95, 0.811, -2.24, 0.58, 0.28],
  ])

  // Windows.
  shell(car, glass, [
    [0.908, 0.836, -2.35, 0.56, 0.21],
    [0.974, 0.825, -2.24, 0.47, 0.23],
    [1.381, 0.696, -1.611, -0.13, 0.16],
    [1.425, 0.667, -1.515, -0.24, 0.15],
  ])

  // Roof.
  shell(car, paintwork, [
    [1.393, 0.696, -1.59, -0.152, 0.15],
    [1.447, 0.653, -1.525, -0.23, 0.16],
    [1.48, 0.555, -1.38, -0.38, 0.18],
  ])

  const wheels: T.Group[] = []

  // Shared decal textures. Aspect matches each physical plane, avoiding distortion.
  const doorWidth = 1.40
  const doorHeight = 0.27
  const roofWidth = 0.788
  const roofHeight = 0.213
  const plateWidth = 0.534
  const plateHeight = 0.137

  const doorBrand = sign(
    BRAND.name,
    'transparent',
    BRAND.asphalt,
    doorWidth / doorHeight,
  )

  const training = sign(
    BRAND.name,
    BRAND.amber,
    BRAND.asphalt,
    roofWidth / roofHeight,
  )

  const licensePlate = sign(
    BRAND.plate,
    BRAND.plateBackground,
    BRAND.asphalt,
    plateWidth / plateHeight,
  )

  for (const i of [-1, 1]) {
    const side = group(car)
    side.scale.x = i

    // Wheels and wheel arches. Original ordering retained for steering animations.
    for (const z of [-wheelbase, 0]) {
      cylinder(side, black, 0.891, 0.335, z, 0.389, 0.052, 0.389, 36).rotation.z =
        Math.PI / 2

      const arch = mesh(
        side,
        new T.TorusGeometry(0.38, 0.022, 6, 32, Math.PI),
        paintwork,
        0.92,
        0.335,
        z,
      )

      arch.rotation.y = Math.PI / 2

      const hub = group(side, 0.824, 0.333, z)
      wheels.push(hub)

      cylinder(hub, '#101620', 0, 0, 0, 0.33, 0.213, 0.33, 40).rotation.z = Math.PI / 2

      mesh(hub, new T.TorusGeometry(0.29, 0.044, 10, 40), '#171c25', 0.074, 0, 0).rotation.y =
        Math.PI / 2

      cylinder(hub, '#2d3441', 0.11, 0, 0, 0.221, 0.02, 0.221, 40).rotation.z = Math.PI / 2

      mesh(hub, new T.TorusGeometry(0.214, 0.014, 6, 36), silver, 0.123, 0, 0).rotation.y =
        Math.PI / 2

      for (let k = 0; k < 10; k++) {
        const spoke = group(hub)

        spoke.rotation.x = (k * Math.PI) / 5

        box(
          spoke,
          k % 2 ? silver : '#798b9e',
          0.126,
          0.126,
          0.013,
          0.024,
          0.164,
          0.036,
          0.009,
        ).rotation.x = 0.2
      }

      cylinder(hub, rubber, 0.14, 0, 0, 0.065, 0.03, 0.065, 16).rotation.z = Math.PI / 2

      plane(side, shade, 0.765, 0.031, z, 0.8, 0.85, true)
    }

    box(side, trim, 0.911, 0.225, -1.325, 0.057, 0.082, 1.94, 0.018)

    // Pillars, rubber seals, door gaps and mirrors.
    for (const [z, ang, w, c] of [[-1.134, 0.04, 0.12, trim]] as const) {
      const post = group(side, 0.763, 1.18, z)

      post.rotation.z = 0.286

      box(post, c, 0, 0, 0, 0.057, 0.505 / Math.cos(ang), w, 0.025).rotation.x = ang
    }

    for (const [a, b, r] of [
      [new T.Vector3(0.784, 0.914, -2.286), new T.Vector3(0.621, 1.409, -1.521), 0.052],
      [new T.Vector3(0.771, 0.917, 0.423), new T.Vector3(0.635, 1.39, -0.246), 0.091],
    ] as const) {
      const mid = a.clone().lerp(b, 0.5)

      const bar = cylinder(side, paintwork, mid.x, mid.y, mid.z, r, b.distanceTo(a), r * 0.8)

      bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    }

    box(side, trim, 0.838, 0.938, -0.902, 0.034, 0.033, 2.37, 0.012)

    for (const z of [-2.18, -1.13, -0.25]) {
      box(side, '#925718', 0.906, 0.56, z, 0.009, 0.545, 0.009)
      box(side, '#9c6416', 0.882, 0.859, z, 0.009, 0.154, 0.009).rotation.z = 0.49
    }

    for (const z of [-1.31, -0.415]) {
      box(side, '#af7219', 0.891, 0.814, z, 0.031, 0.053, 0.205, 0.025)
      box(side, paintwork, 0.905, 0.826, z, 0.04, 0.039, 0.185, 0.018)
    }

    box(side, trim, 0.886, 1.002, -1.996, 0.22, 0.075, 0.09, 0.03)
    box(side, trim, 1.002, 1.04, -2, 0.234, 0.14, 0.147, 0.06)
    box(side, paintwork, 1.008, 1.067, -2.024, 0.226, 0.093, 0.14, 0.042)
    box(side, indicators[(i + 1) / 2], 1.016, 1.038, -2.093, 0.166, 0.014, 0.015)

    // Large DRIVIN.COURSES lettering on both sides.
    // Attach to the car rather than the mirrored side group, so lettering stays readable.
    const text = plane(
      car,
      doorBrand,
      0.924 * i,
      0.587,
      -1.337,
      doorWidth,
      doorHeight,
    )

    text.rotation.y = (i * Math.PI) / 2

    // Original geometric lower-door livery.
    for (let j = 0; j < 3; j++) {
      box(side, black, 0.914, 0.354, -1.92 + j * 0.153, 0.009, 0.122, 0.088).rotation.x =
        0.5
    }

    box(side, black, 0.916, 0.354, -0.986, 0.016, 0.122, 1.014)

    // LED headlamps and side intakes.
    const lamp = group(side, 0.585, 0.676, -3.434)

    lamp.rotation.y = -0.224
    lamp.rotation.z = 0.09

    box(lamp, trim, 0, 0, 0, 0.465, 0.151, 0.12, 0.053)
    box(lamp, '#859aac', 0, 0.006, -0.056, 0.386, 0.095, 0.037, 0.018)

    for (const x of [-0.089, 0.034, 0.134]) {
      box(lamp, white, x, 0.005, -0.078, 0.078, 0.057, 0.025, 0.012)
    }

    box(lamp, white, 0.003, 0.06, -0.072, 0.398, 0.016, 0.014)
    box(lamp, indicators[(i + 1) / 2], 0.208, 0, -0.044, 0.025, 0.085, 0.025)

    const vent = group(side, 0.652, 0.36, -3.504)

    vent.rotation.y = -0.21

    box(vent, trim, 0, 0, 0, 0.211, 0.155, 0.1, 0.037)
    box(vent, white, 0, -0.013, -0.055, 0.127, 0.024, 0.012)

    // Original brake lights and rear reflectors.
    box(side, brake, 0.598, 0.726, 0.871, 0.465, 0.135, 0.078, 0.036).rotation.y = 0.19
    box(side, '#950f1a', 0.651, 0.312, 0.906, 0.18, 0.046, 0.038, 0.012)
  }

  // Front grille and bumper.
  box(car, trim, 0, 0.647, -3.482, 0.851, 0.151, 0.061, 0.022)
  box(car, silver, 0, 0.716, -3.518, 0.805, 0.013, 0.012)
  box(car, black, 0, 0.376, -3.508, 1, 0.237, 0.075, 0.037)

  for (let i = 0; i < 4; i++) {
    box(car, '#323e48', 0, 0.3 + i * 0.05, -3.551, 0.897, 0.011, 0.014)
  }

  // Branded plates (front and rear) and roof sign (front and rear).
  for (const i of [-1, 1]) {
    const z = i < 0 ? -3.578 : 0.954

    box(car, trim, 0, 0.474, z, 0.561, 0.162, 0.036, 0.012)

    plane(
      car,
      licensePlate,
      0,
      0.474,
      z + i * 0.021,
      plateWidth,
      plateHeight,
    ).rotation.y = i < 0 ? Math.PI : 0

    plane(
      car,
      training,
      0,
      1.626,
      -0.92 + i * 0.106,
      roofWidth,
      roofHeight,
    ).rotation.y = i < 0 ? Math.PI : 0
  }

  box(car, black, 0, 1.5, -0.92, 0.839, 0.05, 0.258, 0.023)

  box(car, BRAND.amber, 0, 1.625, -0.92, 0.824, 0.248, 0.21, 0.033)

  box(car, trim, 0, 0.69, 0.909, 0.871, 0.063, 0.042)

  // API consumed by scene.ts and the new training scene. Unchanged.
  return { car, wheels, brake, indicators }
}
