// The body of a ship, a wing or a fin: one outline drawn through a row of ribs, from back to front along z.
// Runs in any JS host. Where two faces meet at a shallow angle the light runs on, and elsewhere there is a crease
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const size = v => Math.hypot(...v)

// Outlines from -1 to 1 both ways, against the clock as seen from the front, from the middle of the right side on. cut is
// how much of a corner is taken off
const round = n => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2 - Math.PI / n), Math.sin((i / n) * Math.PI * 2 - Math.PI / n)])
export const OUTLINES = {
  block: c => [[1, -1 + c], [1, 1 - c], [1 - c, 1], [-1 + c, 1], [-1, 1 - c], [-1, -1 + c], [-1 + c, -1], [1 - c, -1]],
  hex: () => [[1, 0], [0.5, 1], [-0.5, 1], [-1, 0], [-0.5, -1], [0.5, -1]],
  round: () => round(16),
  // Flat below, with shoulders that lean in
  wedge: c => [[1, -1], [1, -1 + c], [0.45, 1], [-0.45, 1], [-1, -1 + c], [-1, -1]],
  // Flat above, running down to a narrow keel
  keel: c => [[1, 1 - c], [1 - c * 0.5, 1], [-1 + c * 0.5, 1], [-1, 1 - c], [-0.3, -1], [0.3, -1]],
  // Broad at the belly and round above, as what comes down through air is
  belly: () => [[1, -0.55], [0.96, 0], [0.7, 0.65], [0.28, 1], [-0.28, 1], [-0.7, 0.65], [-0.96, 0], [-1, -0.55], [-0.8, -1], [0.8, -1]],
  // A wing, thick a third of the way back from its leading edge
  blade: () => [[1, 0], [0.45, 1], [-1, 0.12], [-1, -0.12], [0.45, -1]],
  diamond: () => [[1, 0], [0, 1], [-1, 0], [0, -1]],
}
const eased = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)

// ribs are [z, width, height, x, y], outline the name of one above or points of one's own, and smooth how many ribs to put
// between each two, for a hull that swells instead of one with corners. bands give some faces another texture:
// { texture, sides: [numbers of the sides], ribs: [first, last] }. cap is the texture of both ends. A strip runs along z
export function hull({ ribs, outline = 'block', cut = 0.3, smooth = 0, tile = 1, bands = [], texture, cap = texture, crease = 32, double }, fitOf) {
  const shape = typeof outline === 'string' ? OUTLINES[outline](cut) : outline, rows = [], n = shape.length, faces = []
  for (const [i, rib] of ribs.entries()) {
    const steps = i < ribs.length - 1 ? smooth + 1 : 1, at = j => ribs[Math.max(0, Math.min(ribs.length - 1, j))]
    for (const s of Array(steps).keys()) rows.push({ from: i, at: s ? [0, 1, 2, 3, 4].map(k => {
      const v = eased(at(i - 1)[k] ?? 0, rib[k] ?? 0, at(i + 1)[k] ?? 0, at(i + 2)[k] ?? 0, s / steps)
      return k === 1 || k === 2 ? Math.max(0, v) : k === 0 ? rib[0] + (at(i + 1)[0] - rib[0]) * (s / steps) : v
    }) : rib })
  }
  const spot = ({ at: [z, w, h, x = 0, y = 0] }, [u, v]) => [x + (u * w) / 2, y + (v * h) / 2, z]
  const face = (p, name, uv) => {
    const flat = cross(sub(p[1], p[0]), sub(p[2], p[0])), other = p[3] ? cross(sub(p[2], p[0]), sub(p[3], p[0])) : [0, 0, 0], sum = flat.map((v, i) => v + other[i]), far = size(sum)
    if (far < 1e-9) return
    const normal = sum.map(v => v / far)
    faces.push({ p, normal, area: far, texture: name, uv: uv ?? p.map(v => laid(v, normal)) })
  }
  // Plates lie square on the side they face, so none is stretched or slanted
  const laid = ([x, y, z], [a, b, c]) => {
    const [u, v] = Math.abs(b) >= Math.max(Math.abs(a), Math.abs(c)) ? [z, x * Math.sign(b)] : Math.abs(a) >= Math.abs(c) ? [-z * Math.sign(a), -y] : [x * Math.sign(c), -y]
    return [u / tile, v / tile]
  }
  for (const [i, row] of rows.slice(0, -1).entries()) for (const k of shape.keys()) {
    const next = rows[i + 1], a = shape[k], b = shape[(k + 1) % n], p = [spot(row, a), spot(row, b), spot(next, b), spot(next, a)], band = bands.find(({ sides, ribs: [lo, hi] = [0, ribs.length] }) => sides.includes(k) && row.from >= lo && row.from < hi), name = band?.texture ?? texture, fit = fitOf(name)
    // As seen from outside the side runs forward from left to right, and b is above a
    if (fit === 'strip') {
      const high = Math.max(1e-3, (size(sub(p[0], p[1])) + size(sub(p[3], p[2]))) / 2), k0 = p[0][2] / high, k1 = p[3][2] / high
      face(p, name, [[-k0, 1], [-k0, 0], [-k1, 0], [-k1, 1]])
    } else face(p, name, fit === 'face' ? [[1, 1], [1, 0], [0, 0], [0, 1]] : undefined)
  }
  for (const [row, way] of [[rows[0], -1], [rows.at(-1), 1]]) {
    const { at: [z, w, h, x = 0, y = 0] } = row
    if (w < 1e-4 || h < 1e-4) continue
    const edge = shape.map(s => spot(row, s)), whole = fitOf(cap) === 'face'
    for (const k of shape.keys()) {
      const p = way > 0 ? [[x, y, z], edge[k], edge[(k + 1) % n]] : [[x, y, z], edge[(k + 1) % n], edge[k]]
      face(p, cap, whole ? p.map(v => [0.5 + ((v[0] - x) * way) / w, 0.5 - (v[1] - y) / h]) : undefined)
    }
  }
  const limit = Math.cos((crease * Math.PI) / 180), key = v => v.map(c => Math.round(c * 1e4) + 0).join(), met = new Map()
  for (const f of faces) for (const v of f.p) met.set(key(v), [...(met.get(key(v)) ?? []), f])
  const shade = (v, f) => {
    const sum = [0, 0, 0]
    for (const o of met.get(key(v))) if (dot(o.normal, f.normal) > limit) for (const i of [0, 1, 2]) sum[i] += o.normal[i] * o.area
    const far = size(sum) || 1
    return sum.map(c => c / far)
  }
  return faces.flatMap(f => {
    const n = f.p.map(v => shade(v, f))
    return (f.p.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]).filter(l => size(cross(sub(f.p[l[1]], f.p[l[0]]), sub(f.p[l[2]], f.p[l[0]]))) > 1e-9).map(l => ({ p: l.map(i => f.p[i]), n: l.map(i => n[i]), t: l.map(i => f.uv[i]), texture: f.texture, double }))
  })
}
