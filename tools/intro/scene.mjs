import * as T from "three"
import { Reflector } from "three/addons/objects/Reflector.js"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"
import { basic, metal, add, box, svg } from "./geometry.mjs"
import { coupe } from "./coupe.mjs"

const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(49, 16 / 9, 0.06, 330)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.935
scene.background = new T.Color(0x0d1b32)
scene.fog = new T.FogExp2(0x1e3657, 0.012)
const key = new T.DirectionalLight(0xd5e9ff, 1.8)
key.position.set(-5, 8, 2)
scene.add(key, new T.HemisphereLight(0xbddeff, 0x243456, 1.4))
const env = new T.WebGLCubeRenderTarget(128, {
  type: T.HalfFloatType,
  generateMipmaps: true,
  minFilter: T.LinearMipmapLinearFilter,
})
const envCam = new T.CubeCamera(0.08, 220, env)
const { car, update } = await coupe()
scene.add(car)
const blue = basic(0.003, 0.75, 6),
  cyan = basic(0.18, 1.8, 5.6),
  white = basic(3.2, 4.5, 6)
const graphite = metal(0x202c42, 0.32, 0.6),
  steel = metal(0x536076, 0.32, 0.55),
  glass = metal(0x0b243c, 0.18, 0.3),
  wall = metal(0x0d1926, 0.42, 0.3)
const pavement = metal(0x192331, 0.57, 0.18)
const entry = new T.Group()
scene.add(entry)
const facade = (mat, x, y, z, w, h, d) => box(entry, mat, x, y, z, w, h, d)
facade(graphite, 0, 5.16, -0.48, 35, 2.4, 1)
facade(steel, 0, 6.45, -0.58, 35.6, 0.18, 2.65)
facade(white, 0, 6.35, 0.725, 35.5, 0.04, 0.055)
facade(blue, 0, 4, 0.28, 35, 0.046, 0.048)
facade(graphite, 0, 4.04, -0.2, 35.2, 0.12, 1)
for (let i = -43; i <= 43; i++) facade(wall, i * 0.4, 5.18, 0.025, 0.013, 2.29, 0.018)
const sign = await svg("horizontal", 1248, 344)
add(entry, new T.PlaneGeometry(6.6, 1.82), sign, 0, 5.12, 0.1)
facade(wall, 0, 3, -15, 36, 6, 0.3)
facade(graphite, 0, 4, -7.75, 35, 0.36, 15)
for (let i = 0; i < 7; i++) {
  const z = -1.35 - i * 2.08
  facade(white, 0, 3.8, z, 5.52, 0.04, 0.117)
  for (const s of [-1, 1]) {
    facade(white, s * 2.82, 1.93, z, 0.046, 3.76, 0.11)
    facade(steel, s * 2.96, 2, z, 0.24, 4, 0.255)
    facade(graphite, s * 3.1, 2, z, 0.1, 4, 2.2)
    facade(blue, s * 2.85, 0.21, z, 0.074, 0.08, 2.09)
    facade(white, s * 9, 3.62, z, 11, 0.05, 0.077)
  }
}
for (const s of [-1, 1]) {
  facade(steel, s * 3.14, 2, -0.01, 0.48, 4, 0.6)
  facade(cyan, s * 2.93, 2, 0.32, 0.043, 4, 0.043)
  facade(steel, s * 10, 0.13, -6, 14, 0.22, 12)
  for (let i = 0; i < 12; i++) {
    const x = s * (3.46 + i * 1.17)
    facade(steel, x, 2, -0.02, 0.054, 3.98, 0.14)
    facade(steel, x + 0.58 * s, 0.995, -0.04, 1.14, 0.033, 0.1)
    facade(glass, x + 0.58 * s, 2.07, -5, 1.17, 4, 0.05)
    facade(wall, x + 0.58 * s, 3.8, -0.4, 1.17, 0.26, 0.12)
  }
  for (const x of [6.8, 12.4]) {
    let display = car.clone()
    display.position.set(s * x, 0.25, -2.62)
    display.rotation.y = -s * 2.31
    scene.add(display)
  }
  const lamp = new T.PointLight(0x70c7ff, 35, 9)
  lamp.position.set(s * 2.4, 3.25, -1.7)
  scene.add(lamp)
}
const door = new T.Group()
entry.add(door)
for (let i = 0; i < 15; i++) {
  box(door, graphite, 0, 0.135 + i * 0.27, -0.32, 5.87, 0.257, 0.16)
  box(door, steel, 0, 0.025 + i * 0.27, -0.234, 5.87, 0.022, 0.011)
}
box(door, cyan, 0, 0.05, -0.206, 5.89, 0.037, 0.032)
// Fixed seed for identical windows, street furniture and lighting in every render.
let seed = 1531
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const town = document.createElement("canvas")
town.width = 256
town.height = 768
const ct = town.getContext("2d")
ct.fillStyle = "#091322"
ct.fillRect(0, 0, 256, 768)
for (let i = 0; i < 14; i++)
  for (let j = 0; j < 57; j++) {
    ct.fillStyle = rand() < 0.028 ? "#ffdbab" : rand() < 0.22 ? "#86b6e0" : "#1c314b"
    ct.fillRect(i * 18 + 2, j * 13 + 1, 14, 7)
  }
const win = new T.CanvasTexture(town)
win.colorSpace = T.SRGBColorSpace
const office = new T.MeshBasicMaterial({ map: win, color: 0x8194ab })
for (const s of [-1, 1]) {
  for (let i = 0; i < 38; i++) {
    let h = 7 + rand() ** 2 * 43
    box(
      scene,
      office,
      s * (i < 24 ? 18 + rand() * 34 : rand() * 50),
      h / 2,
      i < 24 ? rand() * 109 - 38 : -37 - rand() * 54,
      7 + rand() * 8,
      h,
      9,
    )
  }
  box(scene, pavement, s * 10, 0.062, 41, 7.2, 0.124, 81)
  box(scene, steel, s * 6.4, 0.109, 41, 0.16, 0.22, 81)
  box(scene, blue, s * 6.3, 0.141, 41, 0.042, 0.044, 81)
  box(scene, graphite, s * 7.32, 0.56, 42, 0.16, 0.69, 77)
  for (let i = 0; i < 80; i++) {
    box(scene, steel, s * 7.28, 0.6, 3 + i, 0.168, 0.96, 0.08)
    box(scene, graphite, s * 6.9, 0.13, 3 + i, 1.02, 0.01, 0.024)
  }
  box(scene, cyan, s * 7.28, 1.08, 42, 0.106, 0.017, 78)
  for (let i = 0; i < 8; i++) {
    const z = 5 + i * 9.5
    box(scene, graphite, s * 6.87, 3.51, z, 0.134, 7, 0.2)
    box(scene, graphite, s * 5.31, 7, z, 3.24, 0.146, 0.237)
    box(scene, white, s * 5.23, 6.919, z, 2.96, 0.044, 0.162)
    box(scene, blue, s * 6.79, 1.92, z, 0.033, 2.72, 0.046)
    for (let j = 0; j < 3; j++) box(scene, steel, s * 2.27, 0.005, z + 3.16 * j, 0.102, 0.008, 1.57)
  }
  for (let i = 0; i < 6; i++) {
    const parked = car.clone()
    parked.position.set(s * 4.76, 0, 7 + i * 10.4 + (s > 0 ? 4 : 0))
    parked.traverse((node) => {
      if (node.material?.color.getHex() === 0xe4eeff) node.material = graphite
      if (node.material?.color.r === 3.6) node.material = basic(0.75, 0.008, 0.01)
    })
    scene.add(parked)
  }
}
const lights = new T.Group()
for (let i = 0; i < 4; i++) box(lights, white, 0, 6.4, i * 6 - 7, 7, 0.33, 0.79)
for (let s of [-1, 1]) {
  box(lights, cyan, s * 4, 2.96, 0, 0.07, 0.29, 25)
  box(lights, white, s * 3.7, 1.36, -2, 0.07, 0.15, 9)
}
scene.add(lights)
const roadShader = { ...Reflector.ReflectorShader }
roadShader.vertexShader =
  "varying vec2 world;\n" + roadShader.vertexShader.replace("vUv =", "world=position.xy;vUv =")
roadShader.fragmentShader =
  "varying vec2 world;uniform float vehicle;\n" +
  roadShader.fragmentShader
    .replace(
      "vec4 base = texture2DProj( tDiffuse, vUv );",
      `
  vec2 seed=world*vec2(79.,187.);
  float grain=fract(sin(dot(mod(floor(seed),vec2(501.,733.)),vec2(12.9898,78.233)))*43758.5453);
  vec2 uv=vUv.xy/vUv.w;
  vec3 refl=vec3(0.);
  for(int j=0;j<13;j++){
    float q=(float(j)-6.+grain-.5)/6.;
    refl+=texture2D(tDiffuse,uv+vec2(.0025*(grain-.5),q*.034+grain*.006)).rgb*(1.-abs(q)*.8);
  }
  float dist=length(vec2(world.x*.95,(world.y+vehicle)*.4));
  float shadow=smoothstep(.71,1.58,dist);
  vec3 wet=vec3(.008,.015,.029)+min(vec3(1.7),refl*.048)*(.62+grain*.54);
  float lane=1.-smoothstep(.355,.39,abs(world.x));
  wet+=vec3(.002,.12,.87)*lane*smoothstep(-vehicle-2.,-vehicle+3.,world.y)*smoothstep(-2.,0.,-world.y);
  wet+=vec3(0.,.04,.24)*exp(-abs(world.x*1.95))*smoothstep(-vehicle-2.,-vehicle+3.,world.y);
  vec4 base=vec4((wet+grain*.008)*mix(.045,1.,shadow),1.);
`,
    )
    .replace("vec4( blendOverlay( base.rgb, color ), 1.0 )", "base")
const road = new Reflector(new T.PlaneGeometry(120, 200), {
  textureWidth: 1024,
  textureHeight: 720,
  shader: roadShader,
  multisample: 2,
})
road.material.uniforms.vehicle = { value: 0 }
road.rotation.x = -Math.PI / 2
scene.add(road)
const composer = new EffectComposer(renderer)
composer.renderTarget1.samples = composer.renderTarget2.samples = 4
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new UnrealBloomPass(new T.Vector2(800, 450), 0.125, 0.17, 1.08))
composer.addPass(new OutputPass())
const smooth = (t) => {
  t = T.MathUtils.clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}
let vertical = false
window.setup = (w, h) => {
  vertical = w < h
  renderer.setSize(w, h)
  composer.setSize(w, h)
  camera.aspect = w / h
}
window.renderFrame = (t) => {
  const z = -5.4 + 47 * (1 - t) ** 1.53
  const settle = smooth((t - 0.53) / 0.47)
  update(z, smooth((t - 0.53) / 0.24))
  door.position.y = 4.15 * smooth((t - 0.29) / 0.395)
  door.visible = door.position.y < 4.06
  road.material.uniforms.vehicle.value = z
  const arc = smooth(t / 0.73)
  const distance = vertical ? 10.6 : 7.7
  const x = (vertical ? -2.56 : -3.86) * (1 - arc)
  const y = (vertical ? 3.5 : 2.18) + 1.22 * Math.sin(Math.PI * t) - settle * 0.17
  const follow = Math.sqrt(distance ** 2 - x * x) + z + arc * 1.1
  const end = vertical ? 12.4 : 10.22
  const camZ = end + Math.log(1 + Math.exp((follow - end) * 0.68)) / 0.68
  camera.position.set(x, y, camZ)
  camera.fov = (vertical ? 56 : 40) + arc * 5
  camera.lookAt(
    x * 0.13,
    1.39 + smooth((t - 0.36) / 0.39) * 0.75 + settle * 0.96,
    z + 0.7 + settle * 4.4,
  )
  camera.updateProjectionMatrix()
  // Capture dynamic softbox reflections separately from the visible street.
  car.visible = road.visible = false
  lights.visible = true
  lights.position.z = z * 0.26
  envCam.position.set(0, 0.98, z)
  scene.environment = null
  envCam.update(renderer, scene)
  scene.environment = env.texture
  lights.visible = false
  car.visible = road.visible = true
  composer.render()
  return renderer.domElement.toDataURL("image/jpeg", 0.97)
}
window.frameReady = true
