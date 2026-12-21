import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/* DRIVIN.COURSES — Three.js art and texture helpers */

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function paint(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w))
  canvas.height = Math.max(1, Math.round(h))

  const g = canvas.getContext('2d')
  if (!g) throw new Error('DRIVIN: Unable to create canvas texture')

  draw(g)

  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4

  return texture
}

/**
 * Generates a crisp, aspect-matched sign with automatically fitted text.
 * Existing sign(text, background, ink, aspect) calls remain compatible.
 */
export function sign(
  text: string,
  bg: string,
  ink: string,
  aspect = 3,
) {
  const height = 256
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 3
  const width = Math.max(1, Math.round(height * ratio))

  const map = paint(width, height, (g) => {
    g.clearRect(0, 0, width, height)

    if (bg !== 'transparent') {
      g.fillStyle = bg
      g.fillRect(0, 0, width, height)
    }

    const branded = text.toUpperCase().includes('DRIVIN')

    const fontFamily = branded
      ? '"Barlow Condensed", Impact, Arial, sans-serif'
      : 'Pretendard, Arial, sans-serif'

    const maxWidth = width * 0.92
    const maxHeight = height * 0.76

    let fontSize = branded ? 180 : 160

    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'

    const setFont = () => {
      g.font = `900 ${fontSize}px ${fontFamily}`
    }

    setFont()

    while (fontSize > 12) {
      const measured = g.measureText(text)
      const ascent = measured.actualBoundingBoxAscent ?? fontSize * 0.78
      const descent = measured.actualBoundingBoxDescent ?? fontSize * 0.22
      const actualWidth = Math.max(
        measured.width,
        (measured.actualBoundingBoxLeft ?? 0) +
          (measured.actualBoundingBoxRight ?? 0),
      )

      if (actualWidth <= maxWidth && ascent + descent <= maxHeight) {
        break
      }

      fontSize = Math.max(12, fontSize - 2)
      setFont()
    }

    const metrics = g.measureText(text)
    const ascent = metrics.actualBoundingBoxAscent ?? fontSize * 0.78
    const descent = metrics.actualBoundingBoxDescent ?? fontSize * 0.22

    // Center the visible glyphs rather than just the font's line box.
    const baseline = (height + ascent - descent) / 2

    g.fillStyle = ink
    g.fillText(text, width / 2, baseline, maxWidth)
  })

  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  })
}

export type Surface = T.Material | string

const palette = new Map<string, T.Material>()

export function material(c: Surface) {
  if (typeof c !== 'string') return c

  if (!palette.has(c)) {
    palette.set(c, new T.MeshLambertMaterial({ color: c }))
  }

  return palette.get(c)!
}

export function mesh(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  mat: Surface,
  x = 0,
  y = 0,
  z = 0,
) {
  const obj = new T.Mesh(geo, material(mat))

  obj.position.set(x, y, z)
  obj.castShadow = obj.receiveShadow = true

  parent.add(obj)
  return obj
}

const cube = new T.BoxGeometry()

export function box(
  p: T.Object3D,
  c: Surface,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  const q = mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : cube,
    c,
    x,
    y,
    z,
  )

  if (!r) q.scale.set(w, h, d)

  return q
}

export function cylinder(
  p: T.Object3D,
  c: Surface,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  top = r,
  sides = 12,
) {
  return mesh(p, new T.CylinderGeometry(top, r, h, sides), c, x, y, z)
}

export function plane(
  p: T.Object3D,
  c: Surface,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ground = false,
) {
  const q = mesh(p, new T.PlaneGeometry(w, h), c, x, y, z)

  if (ground) q.rotation.x = -Math.PI / 2

  q.castShadow = false

  return q
}

export function group(
  parent: T.Object3D,
  x = 0,
  y = 0,
  z = 0,
) {
  const g = new T.Group()

  g.position.set(x, y, z)
  parent.add(g)

  return g
}

export function shadowMaterial(opacity: number) {
  return new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    opacity,
    map: paint(128, 128, (g) => {
      const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64)

      fill.addColorStop(0, '#0e1626')
      fill.addColorStop(0.56, '#122339a0')
      fill.addColorStop(1, '#11223800')

      g.fillStyle = fill
      g.fillRect(0, 0, 128, 128)
    }),
  })
}

// Bake static decorations into one vertex-coloured mesh and batch decals by material.
export function bake(parent: T.Group) {
  parent.updateWorldMatrix(true, true)

  const inv = parent.matrixWorld.clone().invert()

  const batches = new Map<
    T.Material,
    { pos: number[]; norm: number[]; color: number[]; uv: number[] }
  >()

  const solid = new T.MeshLambertMaterial({ vertexColors: true })

  parent.traverse((o) => {
    if (!(o instanceof T.Mesh)) return

    const mat = o.material.map ? o.material : solid

    if (!batches.has(mat)) {
      batches.set(mat, { pos: [], norm: [], color: [], uv: [] })
    }

    const a = batches.get(mat)!

    const geo = (
      o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    ).applyMatrix4(inv.clone().multiply(o.matrixWorld))

    const { position, normal, uv } = geo.attributes

    for (let i = 0; i < position.count; i++) {
      a.pos.push(position.getX(i), position.getY(i), position.getZ(i))
      a.norm.push(normal.getX(i), normal.getY(i), normal.getZ(i))

      if (mat === solid) {
        a.color.push(...o.material.color.toArray())
      } else {
        a.uv.push(uv.getX(i), uv.getY(i))
      }
    }

    geo.dispose()
  })

  parent.clear()

  for (const [mat, data] of batches) {
    const geo = new T.BufferGeometry()

    for (const [name, list, n] of [
      ['position', data.pos, 3],
      ['normal', data.norm, 3],
      ['color', data.color, 3],
      ['uv', data.uv, 2],
    ] as const) {
      if (list.length) {
        geo.setAttribute(name, new T.Float32BufferAttribute(list, n))
      }
    }

    const item = mesh(parent, geo, mat)
    item.castShadow = mat === solid
  }
}
