import * as T from "three"
const unit = new T.BoxGeometry()
export function basic(r, g, b) {
  return new T.MeshBasicMaterial({ color: new T.Color(r, g, b) })
}
export function metal(color, roughness = 0.38, metalness = 0.5) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })
}
export function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
export function box(parent, mat, x, y, z, w, h, d) {
  const m = add(parent, unit, mat, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function line(parent, mat, r, ...pts) {
  let curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
  return add(parent, new T.TubeGeometry(curve, Math.max(4, pts.length * 5), r, 8, false), mat)
}
// Loft a smooth surface between transverse sections.
export function skin(parent, material, rows, rx = 36, ry = 20) {
  const curves = rows.map((row) => new T.CatmullRomCurve3(row.map((p) => new T.Vector3(...p))))
  const xyz = [],
    idx = []
  for (let i = 0; i <= rx; i++) {
    const col = new T.CatmullRomCurve3(curves.map((c) => c.getPoint(i / rx)))
    for (let j = 0; j <= ry; j++) {
      xyz.push(...col.getPoint(j / ry).toArray())
      const n = i * (ry + 1) + j
      if (i * j) idx.push(n - ry - 2, n - 1, n, n - ry - 2, n, n - ry - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return add(parent, g, material)
}
export async function svg(name, w, h) {
  const img = new Image()
  img.width = w
  img.height = h
  img.src = "/vilar-" + name + ".svg"
  await img.decode()
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  canvas.getContext("2d").drawImage(img, 0, 0, w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, transparent: true, color: new T.Color(1.7, 1.7, 1.7) })
}
