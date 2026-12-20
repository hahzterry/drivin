import * as T from 'three'
import { height, offset, margin } from './course'
import { wheelbase, type Car } from './car'
import { makeCar } from './model'
import { landscape, sky } from './landscape'
import { track } from './track'
import type { Exam } from './exam'

// Follow both rear tyres along the circle imposed by the current steering angle.
function parkingGuides(scene: T.Scene) {
  const guides = new T.Group()
  scene.add(guides)
  const green = new T.MeshBasicMaterial({ color: '#3effc2' })
  const red = new T.MeshBasicMaterial({ color: '#ff684a' })
  const pieces = Array.from({ length: 24 }, () => {
    const bar = new T.Mesh(new T.BoxGeometry(0.068, 0.02, 0.252), green)
    guides.add(bar)
    return bar
  })
  return (c: Car, enabled: boolean) => {
    guides.visible = enabled
    if (!enabled) return
    const curvature = Math.tan(c.steer) / wheelbase
    pieces.forEach((part, i) => {
      const ds = -0.9 - 0.29 * Math.floor(i / 2),
        a = ds * curvature
      const center =
        curvature === 0 ? offset(c, ds) : offset(c, Math.sin(a) / curvature, (1 - Math.cos(a)) / curvature)
      const tyre = offset({ ...center, yaw: c.yaw + a }, 0, i % 2 ? 0.78 : -0.78)
      const space = margin(tyre)
      part.visible = space > -0.12
      part.position.set(tyre.x, 0.085, tyre.z)
      part.rotation.y = -c.yaw - a
      part.material = space < 0.45 ? red : green
    })
  }
}

export function createView(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(55, 1, 0.08, 600)
  const ambient = new T.HemisphereLight('#fffaff', '#b5cae5', 1.78)
  const sun = new T.DirectionalLight('#fff0ce', 2.29)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00021
  Object.assign(sun.shadow.camera, { near: 1, far: 148, left: -32, right: 32, top: 32, bottom: -32 })
  scene.add(ambient, sun, sun.target)
  const env = sky(scene)
  landscape(scene)
  const lights = track(scene)
  const guides = parkingGuides(scene)
  const { car, wheels, brake, indicators } = makeCar(scene, env)
  let w = 0,
    h = 0
  function draw(e: Exam, view: number) {
    if (w !== innerWidth || h !== innerHeight) {
      w = innerWidth
      h = innerHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      renderer.setSize(w, h, false)
    }
    const aspect = w / h
    const home = view === -1
    const c = e.car
    const p = home ? { x: 0, z: -15, yaw: 0 } : c
    const pitch = Math.atan((height(offset(p, wheelbase)) - height(p)) / wheelbase)
    const y = height(p)
    car.visible = view !== 0
    car.position.set(p.x, y, p.z)
    car.rotation.set(pitch, -p.yaw, 0, 'YXZ')
    wheels.forEach((wheel, i) => wheel.rotation.set(c.roll, i % 2 ? 0 : c.steer * (i > 1 ? -1 : 1), 0, 'YXZ'))
    indicators.forEach((mat, i) =>
      mat.color.set((c.hazard || c.signal === i * 2 - 1) && e.time % 1 < 0.54 ? '#fff022' : '#ee8b21'),
    )
    brake.color.set(c.brake || (c.handbrake && !home) ? '#ff2339' : '#bb1625')
    lights(e.signal)
    guides(c, view === 2 && c.gear === 'R' && e.stage === 4)
    sun.position.set(p.x - 38, 53, p.z - 31)
    sun.target.position.set(p.x, 0, p.z)
    camera.clearViewOffset()
    camera.aspect = aspect
    if (home) {
      const portrait = aspect < 1.06
      camera.position.set(-5.65, 1.49, -22.4)
      camera.lookAt(0, 1.3, -16.3)
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan((portrait ? 0.332 : 0.47) / aspect))
      camera.setViewOffset(w, h, portrait ? 0 : -w * 0.197, portrait ? -h * 0.124 : 0, w, h)
    } else if (view === 2) {
      const target = offset(c, 1.25)
      camera.position.set(target.x, 19, target.z)
      camera.rotation.set(-Math.PI / 2, 0, 0, 'YXZ')
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(0.54 / Math.min(1, aspect)))
    } else {
      const driver = view === 0
      const pos = offset(p, driver ? 1.48 : -7.25, driver ? -0.348 : 0)
      camera.position.set(pos.x, driver ? y + 1.235 + pitch * 1.48 : Math.max(y, height(pos)) + 3.92, pos.z)
      camera.rotation.set(driver ? pitch - 0.075 : -0.352 + pitch * 0.52, -p.yaw, 0, 'YXZ')
      camera.fov = driver ? 64 : 54
    }
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return draw
}
