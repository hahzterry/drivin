import * as T from 'three'
import { bake, box, cylinder, group, mesh, paint, plane, random, shadowMaterial, sign } from './art'
import { project } from './course'

const rand = random(503)
export function sky(scene: T.Scene) {
  const map = paint(4096, 2048, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 1100)
    for (const [y, c] of [
      [0, '#116cca'],
      [0.56, '#409cec'],
      [0.78, '#82ccff'],
      [0.94, '#c6ecff'],
      [1, '#fff6dd'],
    ] as const)
      sky.addColorStop(y, c)
    g.fillStyle = sky
    g.fillRect(0, 0, 4096, 2048)
    for (let j = 0; j < 78; j++) {
      const x = rand() * 4096,
        y = 730 + rand() * 235,
        k = 0.13 + rand() * 0.9
      const w = 68 + rand() * 196
      const p = new Path2D()
      for (let i = 0; i < 22; i++) {
        const t = rand() * 2 - 1,
          r = (0.12 + rand() * 0.26) * (1 - Math.abs(t) * 0.78) * w
        const cy = y - r * k * 0.74
        p.moveTo(x + t * w + r, cy)
        p.ellipse(x + t * w, cy, r * 1.24, r * k, 0, 0, Math.PI * 2)
      }
      const cloud = g.createLinearGradient(0, y - k * w * 0.36, 0, y + k * w * 0.072)
      cloud.addColorStop(0, '#fffffef7')
      cloud.addColorStop(0.61, '#ffffffdf')
      cloud.addColorStop(1, '#e4f2fe00')
      g.fillStyle = cloud
      g.fill(p)
    }
    const glow = g.createRadialGradient(1200, 760, 0, 1200, 760, 720)
    glow.addColorStop(0, '#fffde5bf')
    glow.addColorStop(1, '#fff8dd00')
    g.fillStyle = glow
    g.fillRect(0, 0, 4096, 1024)
  })
  map.mapping = T.EquirectangularReflectionMapping
  scene.background = map
  scene.fog = new T.FogExp2('#c4e4fc', 0.0064)
  return paintEnvironment()
}
function paintEnvironment() {
  const env = paint(1024, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512)
    for (const [y, c] of [
      [0, '#4996e0'],
      [0.43, '#f6feff'],
      [0.5, '#7793a9'],
      [0.51, '#333d48'],
      [1, '#606676'],
    ] as const)
      grad.addColorStop(y, c)
    g.fillStyle = grad
    g.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 110; i++) {
      g.fillStyle = rand() < 0.72 ? '#263542' : '#ffffff'
      g.fillRect(rand() * 1024, 255, rand() * 75, -rand() * 56)
    }
    g.fillStyle = '#fff'
    g.fillRect(0, 128, 1024, 12)
  })
  env.mapping = T.EquirectangularReflectionMapping
  return env
}
export function texture(base: number[], roughness: number) {
  const map = paint(512, 512, (g) => {
    const a = g.createImageData(512, 512)
    const splatter = Array.from({ length: 64 * 64 }, () => rand() - 0.5)
    for (let i = 0; i < 512 * 512; i++) {
      const k =
        roughness * (rand() - 0.5 + 0.35 * splatter[Math.floor(i / 4096) * 64 + Math.floor((i % 512) / 8)])
      for (let c = 0; c < 3; c++) a.data[i * 4 + c] = base[c] + k
      a.data[i * 4 + 3] = 255
    }
    g.putImageData(a, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
export function landscape(scene: T.Scene) {
  const lawn = texture([150, 190, 93], 24)
  lawn.repeat.set(68, 68)
  plane(scene, new T.MeshLambertMaterial({ map: lawn }), 0, -0.032, -80, 730, 730, true)
  const distant = group(scene)
  for (let j = 0; j < 3; j++) {
    const geo = new T.BufferGeometry()
    const pos: number[] = [],
      col: number[] = []
    const ridge = (i: number, h: number) => {
      const a = (Math.PI * i) / 80
      const r = 238 - j * 43 + Math.cos(18 * a) * 9 + Math.sin(29 * a) * 4 + h * 34
      return [
        Math.sin(a) * r,
        h *
          0.51 *
          (60 -
            j * 16 +
            11 * Math.sin(13 * a + j) +
            9 * Math.sin(6 * a + j) +
            4 * Math.cos(23 * a) +
            3 * Math.sin(49 * a)) -
          1,
        -85 + r * Math.cos(a),
      ]
    }
    for (let i = 0; i < 160; i++)
      for (let h = 0; h < 3; h++) {
        const v = [ridge(i, h / 3), ridge(i, (h + 1) / 3), ridge(i + 1, h / 3), ridge(i + 1, (h + 1) / 3)]
        for (const tri of [
          [0, 1, 2],
          [2, 1, 3],
        ]) {
          const color = new T.Color(['#527ba3', '#528497', '#507e72'][j]).multiplyScalar(0.75 + rand() * 0.48)
          for (const id of tri) {
            pos.push(...v[id])
            col.push(...color.toArray())
          }
        }
      }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    mesh(scene, geo, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })).castShadow = false
  }
  for (let i = 0; i < 55; i++) {
    const a = rand() * Math.PI * 2,
      x = 125 * Math.sin(a),
      z = 148 * Math.cos(a) - 86
    if (x > 0 && z > 10 && rand() < 0.8) continue
    const h = 10 + rand() * 22
    const b = group(distant, x, 0, z)
    b.rotation.y = (i % 3) * 0.45
    box(b, '#e0e3db', 0, h / 2, 0, 9, h, 7)
    box(b, '#e9eddc', 1, h + 0.6, 0, 5, 1.6, 4)
    for (let j = 2; j < h - 1; j += 2.2) {
      box(b, '#7c98ae', 0, j, 0, 9.02, 0.87, 5.4)
      box(b, '#86a1b6', 0, j, 0, 7.5, 0.87, 7.02)
    }
    for (const k of [-3, 0, 3]) box(b, '#e2e9ec', k, h / 2, 0, 0.41, h, 7.05)
  }
  bake(distant)
  const plants = group(scene),
    blob = shadowMaterial(0.32)
  const foliage = new T.DodecahedronGeometry(1)
  const tree = (x: number, z: number, k: number, pine = false) => {
    cylinder(plants, '#725140', x, 1.45 * k, z, 0.17 * k, 2.9 * k, 0.094 * k, 6)
    plane(plants, blob, x, 0.004, z, 4.6 * k, 4 * k, true)
    if (pine) {
      for (let n = 0; n < 3; n++)
        cylinder(
          plants,
          ['#276155', '#337458', '#43865b'][n],
          x,
          (2 + n) * k,
          z,
          k * (1.45 - n * 0.26),
          k * 2.7,
          0,
          8,
        )
    } else {
      const color = ['#688f30', '#6caa3d', '#358054', '#448d42', '#99b934'][Math.floor(rand() * 5)]
      for (let n = 0; n < 4; n++) {
        const t = mesh(
          plants,
          foliage,
          n === 3 ? '#8ab63e' : color,
          x + k * Math.cos(n * 2),
          k * (2.7 + n * 0.38),
          z + k * Math.sin(n * 2),
        )
        t.rotation.y = rand() * 6
        t.scale.setScalar(k * (1.12 + rand() * 0.56))
      }
    }
  }
  for (let i = 0; i < 560; i++) {
    const x = rand() * 212 - 106,
      z = rand() * 300 - 233
    const outside = x < -66 || x > 81 || z < -208 || z > 34
    if (
      !outside &&
      (rand() < 0.61 ||
        project({ x, z }).error < 12 ||
        Math.hypot(x - 21, z - 9) < 18 ||
        Math.hypot(x - 71, z + 144) < 10)
    )
      continue
    tree(x, z, (outside ? 1.2 : 0.58) + rand() * 0.91, rand() < 0.53)
  }
  for (let i = 0; i < 20; i++) tree(27 + i * 3, -4 + Math.sin(i) * 3, 1 + rand() * 0.45, i % 3 === 1)
  for (const x of [-9, 9])
    for (let z = -18; z >= -88; z -= 11) if (z < -20 || x < 0) tree(x, z, 0.7 + rand() * 0.48, z % 2 === 0)
  for (const [x, z, run] of [
    [-45, -179, 50],
    [-62, -166, 69],
    [50, -162, 39],
    [68, -93, 70],
    [8, -87, 50],
    [-46, -62, 55],
  ]) {
    for (let j = 0; j < run; j += 1.17) {
      const shrub = mesh(plants, foliage, rand() > 0.4 ? '#619335' : '#78a735', x, 0.4, z + j)
      shrub.scale.set(1 + rand() * 0.29, 0.6 + rand() * 0.42, 1)
      shrub.rotation.y = rand() * 3
    }
  }
  bake(plants)
  tower(scene)
  const fence = group(scene)
  for (const [x, z, n, angle] of [
    [-68, -207, 121, Math.PI / 2],
    [-68, 34, 74, 0],
    [-68, -207, 74, 0],
    [80, -207, 121, Math.PI / 2],
    [6, -15, 15, 0],
  ]) {
    const post = group(fence, x, 0, z)
    post.rotation.y = -angle
    for (let i = 0; i <= n; i++) box(post, '#b7c7c7', i * 2, 0.655, 0, 0.075, 1.31, 0.075)
    for (const y of [0.41, 0.83, 1.22]) box(post, '#cfd7d6', n, y, 0, 2 * n, 0.06, 0.054)
  }
  bake(fence)
}
function tower(scene: T.Scene) {
  const tower = group(scene, 21, 0, 9)
  tower.scale.setScalar(0.82)
  tower.rotation.y = -2.55
  const white = '#f5f4e8',
    blue = '#285478',
    glass = '#316788',
    accent = '#ff9924'
  box(tower, white, 0, 4, 0, 4.9, 8, 4.6)
  box(tower, blue, -1.6, 4.1, 0.1, 1.15, 8.2, 4.9)
  box(tower, accent, 0.34, 5.6, 0, 4.4, 0.32, 4.64)
  for (const y of [1.4, 4.2, 6.6]) {
    box(tower, glass, 0.4, y, 0, 3.27, 1.1, 4.64)
    box(tower, glass, 0, y, 0, 4.94, 1.1, 3.34)
  }
  for (const y of [7.75, 10.72]) {
    box(tower, white, 0, y, 0, 8.6, 0.34, 7.9)
    box(tower, blue, 0, y - 0.23, 0, 8.32, 0.2, 7.64)
  }
  box(tower, blue, 0, 8.45, 0, 7.4, 1.2, 6.8)
  box(tower, glass, 0, 9.7, 0, 7.31, 1.6, 6.74)
  for (let i = -3; i <= 3; i++) {
    box(tower, white, i * 1.17, 9.72, 0, 0.092, 1.64, 6.85)
    box(tower, white, 0, 9.72, i * 1.09, 7.39, 1.64, 0.092)
  }
  box(tower, accent, 0, 10.48, 0, 8.53, 0.19, 7.89)
  plane(tower, sign('관 제 실', 'transparent', '#fff'), 0, 8.47, 3.41, 3, 0.91)
  box(tower, white, -0.9, 11.26, 0, 3.36, 0.86, 2.59)
  cylinder(tower, white, 0, 12.55, 0, 0.078, 3.6)
  cylinder(tower, '#ff4932', 0, 14.38, 0, 0.105, 0.28)
  for (let i = 0; i < 4; i++) box(tower, white, 0, 13.74 - i * 0.35, 0, 1.42 - 0.21 * i, 0.04, 0.04)
  const wing = group(tower, 9, 0, -6)
  box(wing, white, 0, 1.75, 0, 19, 3.5, 6)
  box(wing, glass, 0, 1.82, 0, 18.5, 1.6, 6.03)
  box(wing, blue, 0, 3.56, 0, 20, 0.33, 7.2)
  for (let j = -9; j <= 9; j += 2) box(wing, white, j, 1.65, 3.16, 0.16, 3.3, 0.16)
  bake(tower)
}
