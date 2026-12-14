import * as T from "three"
import { basic, metal, add, box, line, skin, svg } from "./geometry.mjs"

export async function coupe() {
  const car = new T.Group()
  const paint = metal(0xe4eeff, 0.205, 0.67),
    rim = metal(0x9ca5b5, 0.2, 0.91)
  const tyre = metal(0x10121a, 0.78, 0.06),
    black = metal(0x06080c, 0.32, 0.52),
    glass = metal(0x080d18, 0.105, 0.56)
  const lamp = basic(3.6, 0.005, 0.012),
    amber = basic(3, 0.08, 0.008),
    led = basic(5, 6, 9)
  const wheels = []
  // Loft the monocoque from the nose over both axles and round down to the rear valance.
  const stations = [
    [-2.32, 0.81, 0.39, 0.45],
    [-2.25, 0.91, 0.61, 0.58],
    [-2.05, 0.95, 0.72, 0.74],
    [-1.77, 0.985, 0.8, 0.85],
    [-1.4, 0.993, 0.81, 0.89],
    [-1, 0.963, 0.83, 0.85],
    [-0.65, 0.932, 0.84, 0.83],
    [0, 0.91, 0.86, 0.84],
    [0.75, 0.955, 0.92, 0.9],
    [1.12, 1.005, 0.94, 0.96],
    [1.46, 1.018, 0.96, 0.985],
    [1.81, 1.003, 0.964, 0.95],
    [2.08, 0.97, 0.94, 0.91],
    [2.21, 0.92, 0.97, 0.92],
    [2.28, 0.884, 0.901, 0.851],
    [2.296, 0.89, 0.76, 0.76],
    [2.31, 0.91, 0.63, 0.61],
    [2.335, 0.91, 0.46, 0.45],
    [2.29, 0.89, 0.36, 0.33],
    [2.21, 0.81, 0.24, 0.21],
  ]
  function half(arr) {
    return [
      ...arr
        .slice(1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
      ...arr,
    ]
  }
  skin(
    car,
    paint,
    stations.map(([z, w, y, edge], i) =>
      half([
        [0, y, z],
        [w * 0.38, y - 0.006, z],
        [w * 0.68, y - 0.024, z - (i >= 12 ? 0.02 : 0)],
        [w * 0.86, edge + 0.004, z - (i >= 12 ? 0.056 : 0)],
        [w * 0.96, edge - 0.015, z - (i >= 12 ? 0.107 : 0)],
        [w, edge - 0.069, z - (i >= 12 ? 0.168 : 0)],
      ]),
    ),
    66,
    108,
  )
  // Window arch, dark panoramic roof and raked rear windscreen.
  const roof = [
    [-1.23, 0.82, 0.795, 0.795],
    [-0.78, 0.74, 1.055, 0.925],
    [-0.34, 0.687, 1.268, 1.164],
    [0.02, 0.68, 1.334, 1.269],
    [0.51, 0.693, 1.34, 1.278],
    [0.88, 0.714, 1.29, 1.201],
    [1.32, 0.76, 1.142, 1.045],
    [1.83, 0.788, 0.961, 0.886],
    [1.94, 0.76, 0.938, 0.878],
  ]
  skin(
    car,
    glass,
    roof.map(([z, w, y, e]) =>
      half([
        [0, y, z],
        [w * 0.57, y - 0.022, z],
        [w * 0.92, y - 0.048, z],
        [w, e, z],
        [0.85, 0.855 + 0.04 * z, z],
      ]),
    ),
    54,
    58,
  )
  for (const s of [-1, 1]) {
    let side = new T.Group()
    car.add(side)
    side.scale.x = s
    const pillar = roof.slice(1).map(([z, w, y, e]) => [
      [w * 0.925, y - 0.04, z],
      [w * 0.99, e + 0.012, z],
      [w + 0.025, e - 0.033, z],
    ])
    skin(side, paint, pillar, 10, 40)
    skin(
      side,
      paint,
      [
        [
          [0.708, 1.258, 0.72],
          [0.733, 1.227, 0.72],
          [0.737, 1.212, 0.72],
        ],
        [
          [0.731, 1.171, 1.095],
          [0.766, 1.113, 1.018],
          [0.854, 0.91, 1.05],
        ],
        [
          [0.757, 1.041, 1.52],
          [0.794, 1.01, 1.42],
          [0.904, 0.94, 1.31],
        ],
        [
          [0.766, 0.938, 1.87],
          [0.822, 0.932, 1.75],
          [0.931, 0.939, 1.57],
        ],
      ],
      16,
      30,
    )
    line(side, black, 0.023, [0.85, 0.865, -0.9], [0.868, 0.868, 0], [0.872, 0.91, 1.12])
    line(side, black, 0.039, [0.856, 0.855, 0.29], [0.696, 1.27, 0.39])
    // Wheel openings follow the tyre rather than cutting through the bodywork.
    const panels = []
    for (let i = 0; i < 121; i++) {
      const z = -2.21 + (i * 4.31) / 120
      let j = 0
      while (stations[j + 1][0] < z) j++
      let a = stations[j],
        b = stations[j + 1],
        u = (z - a[0]) / (b[0] - a[0])
      const w = a[1] + u * (b[1] - a[1]),
        y = a[3] + u * (b[3] - a[3])
      const dist = Math.abs(Math.abs(z) - 1.44)
      const low = dist < 0.412 ? 0.378 + Math.sqrt(0.412 ** 2 - dist ** 2) : 0.183
      panels.push([
        [w * 0.966, y - 0.026, z],
        [w, y - 0.068, z],
        [w + 0.006, y * 0.7 + low * 0.3 - 0.04, z],
        [w - 0.028, low + 0.023, z],
        [w - 0.034, low, z],
      ])
    }
    skin(side, paint, panels, 13, 220)
    skin(
      side,
      paint,
      [
        [
          [0.954, 0.855, 2.067],
          [0.963, 0.835, 2.086],
          [0.943, 0.777, 2.149],
          [0.887, 0.71, 2.138],
          [0.839, 0.72, 2.218],
        ],
        [
          [0.946, 0.6, 2.054],
          [0.974, 0.623, 2.094],
          [0.954, 0.595, 2.153],
          [0.913, 0.565, 2.18],
          [0.838, 0.56, 2.265],
        ],
        [
          [0.938, 0.44, 2.053],
          [0.954, 0.43, 2.089],
          [0.941, 0.425, 2.157],
          [0.891, 0.401, 2.2],
          [0.82, 0.398, 2.257],
        ],
        [
          [0.934, 0.182, 2.06],
          [0.938, 0.184, 2.097],
          [0.912, 0.19, 2.14],
          [0.858, 0.19, 2.188],
          [0.79, 0.187, 2.201],
        ],
      ],
      24,
      20,
    )
    box(side, black, 0.906, 0.173, 0, 0.088, 0.061, 2.1)
    line(side, black, 0.008, [0.91, 0.197, 0.944], [0.942, 0.612, 0.914], [0.935, 0.879, 0.835])
    box(side, black, 0.946, 0.766, 0.594, 0.016, 0.026, 0.162)
    line(side, black, 0.029, [0.84, 0.875, -0.77], [0.993, 0.95, -0.8])
    const mirror = add(side, new T.SphereGeometry(1, 28, 12), paint, 1.048, 0.974, -0.796)
    mirror.scale.set(0.144, 0.055, 0.073)
    const inset = add(side, new T.SphereGeometry(1, 28, 12), glass, 1.048, 0.972, -0.77)
    inset.scale.set(0.131, 0.048, 0.058)
    for (let z of [-1.44, 1.44]) {
      const wheel = new T.Group()
      side.add(wheel)
      wheel.position.set(0.862, 0.372, z)
      wheels.push(wheel)
      function cylinder(radius, width, x, material) {
        const m = add(wheel, new T.CylinderGeometry(radius, radius, width, 64), material, x, 0, 0)
        m.rotation.z = Math.PI / 2
      }
      cylinder(0.372, 0.241, 0, tyre)
      cylinder(0.299, 0.249, 0, rim)
      cylinder(0.28, 0.256, 0, black)
      cylinder(0.21, 0.26, 0, tyre)
      cylinder(0.054, 0.274, 0, rim)
      for (let j = 0; j < 10; j++) {
        const a = (j * Math.PI) / 5
        box(
          wheel,
          rim,
          0.134,
          0.159 * Math.cos(a),
          0.159 * Math.sin(a),
          0.017,
          0.257,
          0.027,
        ).rotation.x = a + 0.128
      }
    }
    line(
      side,
      black,
      0.048,
      [0.015, 0.758, 2.304],
      [0.52, 0.765, 2.294],
      [0.777, 0.776, 2.253],
      [0.873, 0.776, 2.189],
      [0.925, 0.781, 2.065],
    )
    line(
      side,
      lamp,
      0.013,
      [0, 0.78, 2.347],
      [0.515, 0.785, 2.337],
      [0.774, 0.795, 2.297],
      [0.893, 0.8, 2.225],
      [0.962, 0.805, 2.066],
    )
    line(side, lamp, 0.009, [0.524, 0.739, 2.338], [0.759, 0.753, 2.295], [0.893, 0.767, 2.224])
    for (let j = 0; j < 8; j++) {
      const x = 0.535 + j * 0.03
      line(side, lamp, 0.005, [x, 0.74, 2.337 - j * 0.005], [x + 0.026, 0.789, 2.333 - j * 0.005])
    }
    line(side, amber, 0.007, [0.73, 0.411, 2.306], [0.851, 0.425, 2.265])
    line(side, led, 0.017, [0.51, 0.605, -2.262], [0.82, 0.642, -2.226], [0.927, 0.735, -1.899])
    box(side, black, 0.75, 0.32, 2.244, 0.253, 0.123, 0.153)
    for (let i = 0; i < 2; i++) {
      const x = 0.69 + i * 0.117
      add(side, new T.CylinderGeometry(0.055, 0.058, 0.14, 30), rim, x, 0.306, 2.283).rotation.x =
        Math.PI / 2
      add(side, new T.CircleGeometry(0.045, 32), black, x, 0.306, 2.356)
    }
  }
  box(car, tyre, 0, 0.25, 0, 1.65, 0.2, 4.35)
  box(car, black, 0, 0.212, 2.222, 1.76, 0.115, 0.15)
  for (let i = -3; i <= 3; i++) box(car, tyre, i * 0.157, 0.215, 2.221, 0.023, 0.163, 0.239)
  box(car, black, 0, 0.481, 2.342, 0.474, 0.128, 0.018)
  const mark = await svg("horizontal", 624, 172)
  add(car, new T.PlaneGeometry(0.342, 0.094), mark, 0, 0.48, 2.353)
  const emblem = await svg("symbol", 244, 191)
  add(car, new T.PlaneGeometry(0.098, 0.077), emblem, 0, 0.641, 2.323)
  line(
    car,
    black,
    0.016,
    [-0.84, 0.947, 2.141],
    [-0.48, 0.966, 2.196],
    [0, 0.976, 2.204],
    [0.48, 0.966, 2.196],
    [0.84, 0.947, 2.141],
  )
  const brake = box(car, lamp, 0, 1.249, 0.997, 0.56, 0.014, 0.024)
  return {
    car,
    update(z, b) {
      car.position.z = z
      for (let wheel of wheels) wheel.rotation.x = z / 0.372
      lamp.color.setRGB(3.9 + b * 5, 0.004 + b * 0.037, 0.015 + b * 0.055)
      brake.visible = b > 0.25
    },
  }
}
