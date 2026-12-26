// Profiles are in bind space. Evaluate the signed distance during skin
// extraction only. The resulting mesh follows the existing bone weights.
const clamp = x => Math.min(1, Math.max(0, x))
const blend = (a, b, t) => a + (b - a) * t

// Cubic interpolation with horizontal tangents at each local extremum.
// A flat contact patch stays flat between successive sole stations.
function interpolate(rows, u) {
  let i = 0
  while (i < rows.length - 2 && u > rows[i + 1][0]) i++
  const a = rows[i], b = rows[i + 1], span = b[0] - a[0], t = clamp((u - a[0]) / span)
  const slope = (j, k) => {
    if (!j || j === rows.length - 1) return 0
    const l = rows[j - 1], m = rows[j], r = rows[j + 1]
    const before = (m[k] - l[k]) / (m[0] - l[0]), after = (r[k] - m[k]) / (r[0] - m[0])
    return before * after > 0 ? 2 * before * after / (before + after) : 0
  }
  return a.map((v, k) => blend(v, b[k], t * t * (3 - 2 * t)) +
    span * t * (1 - t) * ((1 - t) * slope(i, k) - t * slope(i + 1, k)))
}

// Heel to toe in millimetres. Each row gives longitudinal position,
// medial centre, half width, sole height, instep height and medial lift.
export function footField({ origin, side, size, contour = 0, heel, arch }) {
  const width = 1 + 0.13 * heel
  const stations = [
    [-57, 0, 1, 25, 30, 0], [-54, 0, 14 * width, 10, 43, 0],
    [-45, 0, 24 * width, 2, 60, 0], [-33, 0, 29 * width, 0, 81, 0],
    [-16, 0, 30 * width, 0, 96, 0], [1, -1, 30, 1, 95, 1],
    [24, -4, 29, 5 + arch * 3, 82, 7 + arch * 3],
    [48, -6, 28.5, 9 + arch * 4, 68, 11 + arch * 5],
    [72, -6, 32, 6 + arch * 3, 55, 9 + arch * 4],
    [98, -4, 39, 1, 43, 3], [116, -2, 42, 0, 37, 0],
    [128, 1, 39, 0, 33, 0], [138, 8, 31, 2, 29, 0],
    [145, 17, 18, 5, 24, 0], [149, 21, 1, 13, 16, 0],
  ]
  // Narrow the tendon above the heel pad. The lateral column stays lower
  // than the raised medial arch, with a broader load surface under the ball.
  const sections = Array.from({ length: 208 }, (_, i) => interpolate(stations, i - 57))
  const scale = size / 1000
  return (x, y, z) => {
    const along = (z - origin[2]) / scale + 57
    const u = Math.max(0, Math.min(206, along)), i = Math.floor(u)
    const a = sections[i], b = sections[i + 1], t = u - i
    const top = (y - origin[1]) / scale
    const tendon = clamp((top - 39) / 42) * clamp((78 - u) / 38)
    const ball = clamp(1 - Math.abs(u - 170) / 41)
    const w = blend(a[2], b[2], t) * (1 + contour * (0.055 * ball - 0.18 * tendon))
    const lateral = ((origin[0] - x) * side / scale - blend(a[1], b[1], t)) / w
    const floor = blend(a[3], b[3], t) * (1 - 0.35 * contour * clamp((lateral + 0.1) * -2)) +
      blend(a[5], b[5], t) * (1 + 0.24 * contour) * clamp(0.5 + lateral * 0.75)
    const h = (blend(a[4], b[4], t) - floor) / 2
    const vertical = ((y - origin[1]) / scale - floor) / h - 1
    const power = vertical < 0 ? 2.8 : 2
    const d = (Math.pow(Math.abs(lateral) ** power + Math.abs(vertical) ** power, 1 / power) - 1) * Math.min(w, h)
    return scale * (along === u ? d : Math.hypot(along - u, Math.max(0, d)))
  }
}

// Radii around the bone. Start at the front and turn towards the outer
// thigh, hamstrings, inner thigh and back to the medial quadriceps.
const legRows = [
  [0,    1, 1, 1, 1, 1, 1, 1, 1],
  [0.19, 1.05, 1, 0.99, 1.04, 1.13, 1.08, 0.97, 1],
  [0.31, 1.15, 1.09, 1.03, 1.01, 1.1, 1.06, 0.94, 1.01],
  [0.40, 1.16, 1.1, 1.02, 0.94, 1.04, 1, 0.94, 1.05],
  [0.46, 1.1, 1, 0.95, 0.97, 1.01, 1.02, 1.04, 1.14],
  [0.50, 1.11, 0.94, 0.98, 1.02, 0.98, 1.02, 1, 1.01],
  [0.53, 1.13, 0.92, 0.99, 1.02, 0.94, 1, 0.97, 0.93],
  [0.57, 1.04, 0.93, 0.95, 1.03, 1.07, 1.01, 0.91, 0.9],
  [0.64, 1.02, 0.95, 0.94, 1.02, 1.13, 1.13, 1.02, 0.86],
  [0.70, 0.99, 0.94, 0.92, 1.05, 1.16, 1.1, 0.99, 0.86],
  [0.79, 1.01, 0.95, 0.91, 1.03, 1.15, 1, 0.92, 0.87],
  [0.91, 1, 0.96, 0.93, 0.94, 1.11, 0.94, 0.93, 0.96],
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
]
const rings = Array.from({ length: 102 }, (_, i) => interpolate(legRows, i / 100))
export function legSection(x, z, t, { side, start, end = 1, definition, strength = 1 }) {
  const along = blend(start, end, t), row = clamp(along) * 100, i = Math.floor(row)
  const turn = (Math.atan2(side * x, z) * 4 / Math.PI + 8) % 8, j = Math.floor(turn)
  const radius = offset => {
    const k = 1 + ((j + offset + 8) % 8)
    return blend(rings[i][k], rings[i + 1][k], row - i)
  }
  const a = radius(-1), b = radius(0), c = radius(1), d = radius(2), f = turn - j
  const r = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  const knee = Math.max(0, 1 - ((along - 0.52) / 0.11) ** 2)
  return 1 + (r - 1) * strength * (1 + knee * definition * 0.48)
}
