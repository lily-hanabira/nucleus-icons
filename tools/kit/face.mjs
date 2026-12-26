// Faces in layers. Every feature is see-through and shares one layout, so any of them stack on any skin. The layout covers
// the front of the head in scripts/lib/person.js: the middle is at x 32, the eyes at y 24, the nose ends at y 40 and the
// mouth is at y 50. Beards and masks reach round to the ears, on a wider layout of their own. Brows, beards and haircuts
// are shapes to cut out of a hair texture, written as hair_blonde@beard_full in a recipe, and eyes are shapes to cut out
// of an iris
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, b5, b6, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { clamp, random } from '../pixels.mjs'
import { section, part, cells, cracks, field } from '../texture-lib.mjs'
import { tone, dome, up, soft, rough, fine } from './common.mjs'

const [t1, t2, t3] = ramps.teal, clear = [[n3], 0, 0, { alpha: 0 }], EYE = 15.5, LID = 24
const speck = cells(8001, 16, 16, { jitter: 1 }), wisp = field(8003, [20, 6], 2)
// at gets u, how far out from the middle, and x on its own for what is on one side only
const feature = (name, at, { alpha = 'cutout', rough: r = 0.5, depth = 0.6, ...opts } = {}) => part(name, [r, depth, { fit: 'face', alpha, lift: 0.2, ...opts }], (x, y, [w, h] = opts.size ?? [64, 64]) => at(Math.abs((x + 0.5) * 64 / w - 32), (y + 0.5) * 64 / h - 0.5, x) ?? clear)

section('eyes')
{
  // How far the eye opens above and below, half its width, and how much higher the outer corner is than the inner
  const shapes = {
    almond: { top: 2.7, low: 1.9, tilt: 0.7 }, round: { top: 3.2, low: 2.4, w: 7, tilt: 0.2 }, narrow: { top: 1.9, low: 1.5, tilt: 0.9 }, wide: { top: 3.7, low: 2.7, w: 7.6 },
    upturned: { top: 2.6, low: 1.8, tilt: 1.8 }, downturned: { top: 2.6, low: 1.9, tilt: -1.2 }, hooded: { top: 2, low: 1.9, tilt: 0.1, fold: 1.6 }, monolid: { top: 2, low: 1.6, w: 8, tilt: 1.1, fold: 0 },
    lashes: { top: 2.8, low: 1.9, tilt: 1, lash: 1 }, tired: { top: 2, low: 1.9, tilt: -0.4, bag: 1 },
  }
  for (const [name, { top, low, w = 7.5, tilt = 0, lash = 0, bag = 0, fold = 3.2 }] of Object.entries(shapes)) {
    // The lid is highest a little toward the nose, and the corner by the nose sits low
    const edges = u => {
      const d = u - EYE, t = clamp(1 - Math.abs(d / w) ** 2.2, 0, 1), mid = LID - (d / w) * tilt
      return { d, t, mid, high: mid - top * t ** 0.8 * (1 - d * 0.015), deep: mid + low * t }
    }
    feature(`eyes_${name}`, (u, y) => {
      const { t, high, deep } = edges(u)
      return t > 0 && y > high - 0.3 && y < deep + 0.3 ? [[white], 0, 0.5] : null
    })
    part(`lids_${name}`, [0.5, 0.6, { fit: 'face', alpha: 'blend', lift: 0.1 }], (x, y) => {
      const u = Math.abs(x - 31.5), { d, t, mid, high, deep } = edges(u), out = d > w - 1 && d < w + 1 + lash * 2
      const line = t > 0 ? Math.abs(y - high + 0.3) < 0.75 : out && Math.abs(y - mid + (d - w) * 0.6) < 0.8
      if (line) return [[ink, n1], 0.15, 0.7, { alpha: (t > 0 ? 0.75 : 0.5) + lash * 0.25, rough: 0.5 }]
      if (lash && d > 1 && y < high && y > high - 2 && (x + y) % 2) return [[ink], 0, 0.7, { alpha: 0.7 }]
      if (t > 0 && y > high && y < high + 1.5) return [[ink], 0, 0.5, { alpha: 0.3 }]
      if (t > 0 && Math.abs(y - deep - 0.3) < 0.6) return [[r1, n1], 0.4, 0.6, { alpha: 0.35 + lash * 0.2 }]
      if (t > 0 && d < -w + 2 && y > high && y < deep) return [[r3], 0, 0.5, { alpha: 0.5 }]
      if (fold && t > 0.05 && Math.abs(y - high + fold - Math.abs(d) * 0.08) < 0.6) return [[r1, n1], 0.6, 0.15, { alpha: 0.38 }]
      if (t > 0 && y < high && y > high - fold) return [[n1, r1], 0.4, 0.5, { alpha: 0.12 }]
      if (bag && t > 0.1 && y > deep && y < deep + 4) return [[p1, n1], 0.4, 0.3, { alpha: Math.abs(y - deep - 3.4 * t) < 0.6 ? 0.45 : 0.2 }]
      return clear
    })
  }
  // Shut. Swap one of these in for a moment, without the iris, and the face blinks
  const shutter = (name, at, crease = 0) => part(`lids_${name}`, [0.5, 0.6, { fit: 'face', alpha: 'blend', lift: 0.1 }], (x, y) => {
    const d = Math.abs(x - 31.5) - EYE, t = 1 - (d / 8) ** 2, mid = at(d)
    if (t <= 0) return clear
    if (Math.abs(y - mid) < 0.75) return [[ink, n1], 0.25, 0.4, { alpha: 0.85 }]
    if (y < mid && y > mid - 5 * t) return [[n1, r1], 0.5, 0.8, { alpha: 0.14 }]
    return crease && Math.abs(y - mid - 3) < 0.6 ? [[r1, n1], 0.5, 0.2, { alpha: crease }] : clear
  })
  shutter('closed', d => 25.6 - d * d * 0.022)
  shutter('closed_happy', d => 22.6 + d * d * 0.045, 0.2)
  shutter('squeezed', d => 24 + Math.abs(d) * 0.1, 0.4)
  // The whole ball, to be cut to the shape of an eye. Wet, so that it catches the light
  const iris = (name, ramp, { slit, pupil = true, ...opts } = {}) => part(`iris_${name}`, [0.22, 0.2, { fit: 'face', vary: 0, lift: 0, ...opts }], (x, y) => {
    const u = Math.abs(x - 31.5), dx = u - EYE, d = Math.hypot(dx, (y - LID + 0.1) * 1.08)
    if (x === (x < 32 ? 15 : 46) && y === 23) return [[g6], 0, 0.6]
    if (pupil && d < 3 && (slit ? Math.abs(dx) < 0.6 : d < 1.1)) return [[ink], 0, 0.6]
    if (d < 3.2) return [[d > 2.4 ? ramp[0] : y < LID ? ramp[1] : ramp[2]], 0, 0.6, opts.glow ? { glow: ramp.at(-1) } : {}]
    return [[g3, g4, g5, g6], 0.82 - Math.abs(dx) * 0.045 - (y < LID - 1 ? 0.2 : 0), 0.5]
  })
  iris('blue', [b1, b2, b3])
  iris('grey', [g1, g2, g4])
  iris('green', [gr1, gr1, n3])
  iris('hazel', [n1, a1, gr2])
  iris('brown', [ink, n1, n1])
  iris('dark', [ink, ink, n1])
  iris('violet', [p1, p2, p3])
  iris('amber', [n1, a1, a3])
  iris('cat', [gr2, gr3, a4], { slit: true })
  iris('blind', [g3, g4, g5], { pupil: false })
  iris('red', [r1, r2, r3], { glow: 0.8 })
  iris('arcane', [t1, t2, t3], { glow: 1, pupil: false })
}

section('eyeball')
{
  // One eye from the front, as a picture four centimetres wide, for the balls that turn in the sockets of scripts/lib/visage.js.
  // A dark ring round the iris, streaks toward the pupil, light pooling low and a white that is never quite white
  const vein = cracks(8011, 4, 4, 0.04), streak = random(8012), fibres = Array.from({ length: 48 }, () => streak())
  const ball = (name, ramp, { slit, pupil = true, deep = ink, ...opts } = {}) => part(`eyeball_${name}`, [0.12, 0.15, { fit: 'face', vary: 0, lift: 0, ...opts }], (x, y) => {
    const u = x - 31.5, v = y - 31.5, d = Math.hypot(u, v), way = Math.floor(((Math.atan2(v, u) / Math.PI + 1) / 2) * 48) % 48
    if (Math.hypot(u + 3, v + 4.2) < 1.5) return [[white], 0, 0.6]
    if (pupil && (slit ? Math.abs(u) < 1.5 * Math.sqrt(Math.max(0, 1 - (v / 8) ** 2)) : d < 3.7)) return [[ink], 0, 0.6]
    if (d < 9.2) return [d > 8 ? [deep, ramp[0]] : ramp, d > 8 ? 0.4 : 0.42 + (fibres[way] - 0.5) * 0.4 + (d < 5 ? 0.2 : 0) + v * 0.045, 0.6, opts.glow ? { glow: d > 8 ? ramp[0] : ramp.at(-1) } : {}]
    const side = Math.abs(u) / 31.5
    return [side > 0.55 && vein(x, y) > 0.35 ? [r4, n5] : [g5, n5, g6, white], 0.86 - side * 0.55 - Math.max(0, -v - 1) * 0.045, 0.5]
  })
  ball('blue', [b1, b2, b3, b4])
  ball('grey', [g1, g2, g3, g4])
  ball('green', [gr1, gr2, gr2, n3])
  ball('hazel', [n1, a1, gr2, n3])
  ball('brown', [ink, n1, n1, n2])
  ball('dark', [ink, ink, n1, n1])
  ball('violet', [p1, p2, p2, p3])
  ball('amber', [n1, a1, a2, a3])
  ball('cat', [gr1, gr2, gr3, a4], { slit: true })
  ball('blind', [g3, g4, g5], { pupil: false, deep: g3 })
  ball('red', [r1, r2, r3], { glow: 0.5 })
  ball('arcane', [t1, t2, t3], { glow: 1, pupil: false })
}

section('lips')
{
  // A tint over the skin, so that lips suit every tone. The middle of the picture is where they meet
  const line = field(8021, [26, 3], 2)
  const lips = (name, ramp, strength, rough) => part(`lips_${name}`, [rough, 0.7, { fit: 'face', alpha: 'blend', lift: 0, soft: 1 }], (x, y) => {
    const v = Math.abs(y - 31.5) / 31.5, u = Math.abs(x - 31.5) / 31.5, fold = line(x, y)
    return [ramp, 0.5 + (y > 32 ? 0.22 * (1 - v) : -0.1) + (fold - 0.5) * 0.5, 0.6 + fold * 0.4, { alpha: clamp(strength * (1.12 - v ** 3 * 0.85) * (1 - u ** 6 * 0.6), 0, 1) }]
  })
  lips('bare', [r1, r1, k1, r3], 0.66, 0.47)
  lips('red', [r1, r2, r2], 0.86, 0.26)
  lips('pink', [k1, k2, k2], 0.74, 0.24)
  lips('berry', [p1, r1, p2], 0.84, 0.26)
  // What is behind them: a row of teeth from the left to the right, wide ones in the middle, with the biting edge at the bottom
  const edges = [0, 3.4, 7.4, 11.6, 16, 20.6, 25.4, 31.5]
  part('teeth_row', [0.16, 1.6, { fit: 'face', vary: 0 }], (x, y) => {
    const u = Math.abs(x - 31.5), i = 7 - edges.findIndex(e => e > 31.5 - u), gap = Math.min(...edges.map(e => Math.abs(31.5 - e - u))), gum = 13 + Math.abs(Math.sin((31.5 - u) * 0.8)) * 5
    if (y < gum) return [[r1, r3, k2], 0.5 + y * 0.02, 0.5]
    return gap < 0.6 || (y > 60 && gap < 1.6) ? [[n1, n3], 0.5, 0] : [[n3, n4, n5, g6], 0.95 - i * 0.07 - (y < gum + 6 ? 0.25 : 0), 0.9]
  })
}

section('nail')
{
  // Nails from above, the root at the top. They are a tint as well, with a pale moon and an end of their own colour
  const nail = (name, ramp, strength, rough, end) => part(`nail_${name}`, [rough, 0.6, { fit: 'face', alpha: 'blend', lift: 0.1, soft: 1 }], (x, y) => {
    const u = Math.abs(x - 31.5) / 31.5, v = y / 63, root = 0.17 * (1 - Math.sqrt(Math.max(0, 1 - (u * 0.98) ** 2))) + 0.02, tip = 0.97 - u ** 3 * 0.12
    if (v < root * 1.6 || v > tip || u > 0.94) return clear
    if (end && v > 0.82 - u ** 2 * 0.05) return [end, 0.75 - u * 0.2, 0.9, { alpha: 0.95 }]
    const moon = end && v < 0.3 - u ** 2 * 0.35
    return [moon ? [n4, n5] : ramp, 0.62 - u * 0.3 + (u < 0.35 && u > 0.1 && x < 32 ? 0.3 : 0), 0.8, { alpha: clamp((moon ? 0.75 : strength) - u ** 4 * 0.12, 0, 1) }]
  })
  nail('bare', [k2, k3, n5], 0.6, 0.28, [n4, n5, g6])
  nail('red', [r1, r2, r3], 0.97, 0.12)
  nail('dark', [ink, n1, n2], 0.85, 0.35)
}

section('feature')
{
  // Brows are hairs lying outward, dense in the middle and thin at both ends
  const brows = (name, at, thick, dense = 0.8) => part(`brows_${name}`, [0.8, 1, { fit: 'face', alpha: 'blend', lift: 0.2 }], (x, y) => {
    const u = Math.abs(x - 31.5), d = (u - 16) / 9.5, w = thick * clamp(1.1 - Math.abs(d + 0.25) ** 2 * 0.85, 0, 1), off = Math.abs(y - at(u - 16) + (fine(x * 2, y) - 0.5) * 0.8)
    return Math.abs(d) < 1.05 && off < w ? [[ink, n1, n2], 0.5, 0.6, { alpha: clamp(dense * (1.15 - (off / w) * 0.5) * (0.75 + fine(x, y * 3) * 0.5), 0, 1) }] : clear
  })
  const arch = (rise, from = 17, slope = 0) => d => from - rise + (d < 3 ? ((3 - d) / 12.5) ** 2 * rise : ((d - 3) / 6.5) ** 2 * rise * 1.1) + d * slope
  brows('soft', arch(1.6), 1.5, 0.7)
  brows('thin', arch(2.6, 16.6), 0.95, 0.8)
  brows('thick', arch(1.5, 17), 2.3, 0.95)
  brows('straight', arch(0.4, 16.6), 1.6, 0.8)
  brows('arched', arch(3.6, 16.6), 1.25, 0.85)
  brows('angry', arch(1.2, 17.6, -0.2), 1.9, 0.95)
  brows('worried', arch(0.6, 16, 0.16), 1.5, 0.75)
  brows('raised', arch(2.8, 13.6), 1.5, 0.75)

  // Mouths tint the skin below them rather than cover it, so they suit every tone. line is where the lips meet
  const mouth = (name, { w = 11.5, curve = 0, open = 0, lips = [r1, k1], strength = 0.42, full = 1, teeth, tongue, lean = 0, fang }) => part(`mouth_${name}`, [0.45, 0.8, { fit: 'face', alpha: 'blend', lift: 0.25, soft: 1 }], (x, y) => {
    const u = Math.abs(x - 31.5), k = u / w, t = 1 - k * k, mid = 50 + curve * 0.4 - curve * k * k * 1.2 + lean * (x - 31.5) * 0.08, top = mid - open * 0.3 * t, low = mid + open * 0.7 * t
    if (k > 1.12) return clear
    if (k > 0.94) return Math.abs(y - mid) < 1 ? [[r1, n1], 0.3, 0.2, { alpha: 0.4 }] : clear
    if (fang && open && Math.abs(u - 6) < 1.5 - (y - top) * 0.22 && y >= top) return [[g6], 0, 0.9, { rough: 0.2 }]
    if (open && y > top && y < low) {
      const high = teeth && y < top + Math.min(open * 0.42, 3), under = teeth === 'both' && y > low - Math.min(open * 0.35, 2.4)
      if (high || under) return [[g4, n5, g6], 0.85 - k * 0.8 - (x % 3 === 0 ? 0.12 : 0), 0.5, { rough: 0.2 }]
      return tongue && y > low - open * 0.34 * t ? [[r1, r2, k1], 0.5 - k * 0.3, 0.3, { rough: 0.25 }] : [[ink, r1], 0.1 + k * 0.1, 0]
    }
    // A bow on the upper lip, and a fuller lower one that catches the light
    const bow = full * (2 + (u > 1.5 && u < 4.5 ? 0.6 : 0) - k * 1.4), belly = full * 3 * Math.sqrt(t)
    if (!open && Math.abs(y - mid) < 0.6) return [[ink, r1], 0.45, 0.1, { alpha: 0.72 - k * 0.2 }]
    if (y <= top && y > top - bow) return [lips, 0.3, 0.55, { alpha: clamp(strength + 0.1, 0, 1), rough: 0.5 }]
    if (y >= low && y < low + belly) return [lips, 0.65, 0.55 + (1 - (y - low) / belly) * 0.45, { alpha: strength * (0.7 + t * 0.3), rough: 0.32 }]
    return clear
  })
  mouth('rest', {})
  mouth('smile', { curve: 2.4, w: 12.5 })
  mouth('smirk', { curve: 1, lean: -1.1, w: 12 })
  mouth('frown', { curve: -1.8 })
  mouth('thin', { full: 0.6, strength: 0.3 })
  mouth('full', { full: 1.4, strength: 0.5, w: 11 })
  mouth('grin', { curve: 2.6, open: 4.5, w: 13.5, teeth: true, full: 0.8 })
  mouth('laugh', { curve: 2.4, open: 9, w: 12.5, teeth: true, tongue: true, full: 0.8 })
  mouth('teeth', { open: 4.5, w: 12, teeth: 'both', full: 0.7 })
  mouth('fangs', { open: 4.5, w: 12.5, curve: 1, fang: true })
  mouth('red', { full: 1.25, lips: [r1, r2], strength: 0.88 })
  mouth('pink', { full: 1.2, lips: [k1, k2], strength: 0.8 })
  mouth('berry', { full: 1.2, lips: [p1, r1], strength: 0.85 })
  // For speech: closed as in m, then ee, ah and oh
  mouth('say_m', { w: 10.5, full: 0.8 })
  mouth('say_ee', { w: 13, open: 3.5, teeth: 'both', full: 0.8 })
  mouth('say_ah', { w: 10.5, open: 9, teeth: true, tongue: true, full: 0.9 })
  mouth('say_oh', { w: 7, open: 8, full: 1.2 })

  // Colour that goes with the bones, under everything else: warm where blood is near, darker where light does not reach
  const near = (u, y, cx, cy, rx, ry) => clamp(1 - Math.hypot((u - cx) / rx, (y - cy) / ry), 0, 1)
  const toned = (name, deep, flushed) => part(`mark_${name}`, [0.6, 0.2, { fit: 'face', alpha: 'blend', lift: 0, soft: 1 }], (x, y) => {
    // Broad pigmentation survives minification. Sparse marks vary by side,
    // with the alpha channel doing most of the work on a small palette.
    const u = Math.abs(x - 31.5)
    const patch = soft(x, y) - 0.5, grain = fine(x, y) - 0.5
    const orbit = near(u, y, 16, 25, 10, 7)
    const lid = near(u, y, 15, 21, 9, 3)
    const cheek = near(u, y, 20, 35, 14, 11)
    const nose = near(u, y, 4, 38, 6, 6)
    const muzzle = near(u, y, 0, 50, 16, 8)
    const fade = clamp(Math.min(x, 63 - x, y, 63 - y) / 6, 0, 1)
    const warm = (0.17 * cheek + 0.19 * nose + 0.07 * muzzle) * flushed
    const shadow = (0.29 * orbit + 0.16 * lid + 0.13 * near(u, y, 13, 49, 3, 3)) * deep
    const spots = Math.max(near(x, y, 12, 39, 1.1, 1.3), near(x, y, 46, 34, 1.3, 1.2), near(x, y, 53, 42, 1, 1))
    const pigment = 0.055 + patch * 0.12 + grain * 0.08 + spots * 0.28
    const alpha = clamp((pigment + warm + shadow) * fade, 0, 0.45)
    const ramp = shadow > warm || spots > 0 ? [n1, r1] : [r1, r3]
    return [ramp, 0.42 + grain * 0.4, 0.5 + grain * 0.18, { alpha, rough: 0.61 - nose * 0.17 + patch * 0.08 }]
  })
  toned('contour', 1, 0.9)
  toned('complexion', 0.6, 1)
  // Marks lie lightly on the skin
  const shade = [r1, n1], soft1 = { alpha: 'blend', rough: 0.6, depth: 0.3, soft: 1 }
  // Marks are drawn on a grid with the eyes at u 13.5 and y 31, the nose ending at 41 and the mouth at 47
  const rows = [[0, 13], [17, 22], [24, 31], [40, 41], [50, 47], [64, 57]], drawn = y => {
    const i = Math.max(1, rows.findIndex(([v]) => v >= y)), [[v0, w0], [v1, w1]] = [rows[i - 1], rows[i]]
    return w0 + ((w1 - w0) * (y - v0)) / (v1 - v0)
  }
  const mark = (name, at, opts) => feature(`mark_${name}`, (v, y0, x0) => {
    const u = v * 0.87, x = 31.5 + (x0 - 31.5) * 0.87, y = drawn(y0)
    const [ramp, t, a, h = 0.5] = at(u, y, x, x0, y0) ?? [null, 0, 0]
    return ramp && a > 0 ? [ramp, t, h, { alpha: a }] : null
  }, { ...soft1, ...opts })
  mark('freckles', (u, y, x, px, py) => (Math.abs(y - 37) < 7 && u < 24 && speck(px, py).d < 0.19 && speck(px, py).id > 0.3 + Math.abs(y - 37) * 0.06 ? [[a1, n1], 0.5, 0.3 + speck(px, py).id * 0.25] : null))
  mark('blush', (u, y) => [[r2, r3], 0.5, clamp(0.42 - Math.hypot((u - 19) / 10, (y - 38) / 7) * 0.42, 0, 1)])
  mark('wrinkles_brow', (u, y) => ([13, 17].some(c => Math.abs(y - c + Math.cos(u * 0.16)) < 0.6) && u < 17 ? [shade, 0.5, 0.34, 0.1] : null))
  mark('wrinkles_eyes', (u, y) => (u > 21 && u < 27 && [-0.5, 0, 0.5].some(s => Math.abs(y - 31 - (u - 20) * s) < 0.6) || (Math.abs(y - 37 + (u - EYE) ** 2 * 0.04) < 0.6 && Math.abs(u - EYE) < 6) ? [shade, 0.5, 0.34, 0.1] : null))
  mark('wrinkles_mouth', (u, y) => (y > 38 && y < 52 && Math.abs(u - 7 - (y - 38) * 0.45) < 0.8 ? [shade, 0.5, 0.34, 0.1] : null))
  mark('dimples', (u, y) => (Math.abs(u - 13.5 + Math.abs(y - 46) * 0.3) < 0.6 && Math.abs(y - 46) < 1.8 ? [shade, 0.5, 0.4, 0.1] : null))
  mark('spots', (u, y, x, px, py) => (speck(px, py).d < 0.17 && speck(px, py).id > 0.72 && y > 12 && y < 54 && u < 24 && !(Math.abs(y - 31) < 6) ? [[r2, r3], 0.5, 0.75, 0.9] : null))
  mark('mole', (u, y, x) => (Math.hypot(x - 42, (y - 43) * 1.4) < 0.9 ? [[ink, n1], 0.5, 0.95, 1] : null))
  mark('scar_cheek', (u, y, x) => (x > 41 && x < 54 && Math.abs(y - 36 - (x - 41) * 0.6) < 1 ? [[r3, r4, k3], 0.5, 0.65, 0.9] : x > 42 && x < 54 && Math.abs(y - 36 - (x - 41) * 0.6) < 2.6 && Math.floor(x) % 4 === 0 ? [[r2, r3], 0.4, 0.4] : null))
  mark('scar_eye', (u, y, x) => (y > 14 && y < 46 && Math.abs(x - 18 - Math.sin(y * 0.2)) < 1 && !(y > 27 && y < 35) ? [[r3, r4, k3], 0.5, 0.65, 0.9] : null))
  mark('vitiligo', (u, y, x) => (soft(x, y) > 0.55 ? [[n4, n5], 0.6, 0.75] : null))
  mark('burn', (u, y, x) => (x > 36 && soft(x, y) + (x - 36) * 0.02 > 0.62 ? [[r1, r3, r4], rough(x, y), 0.65, rough(x, y)] : null))
  mark('bruise', (u, y, x) => (x > 32 ? [[p1, b1, n1], 0.4 + soft(x, y) * 0.3, clamp(0.75 - Math.hypot((u - EYE) / 11, (y - 33) / 9) * 0.75, 0, 1)] : null))
  mark('dirt', (u, y, x) => (soft(x, y) + fine(x, y) * 0.2 > 0.68 ? [[ink, n1], 0.6, 0.5] : null))
  mark('eyeshadow', (u, y) => [[p1, p2], 0.5, y < 31 ? clamp(0.7 - Math.hypot((u - EYE) / 9, (y - 28) / 6) * 0.8, 0, 1) : 0])
  mark('kohl', (u, y) => (Math.abs(Math.abs(y - 31) - 4.8) < 1 && Math.abs(u - EYE) < 7 || (u > 19 && u < 28 && Math.abs(y - 30) < 1) ? [tone.black, 0.2, 0.95] : null))
  mark('warpaint', (u, y) => (u > 8 && u < 26 && [36, 40, 44].some(c => Math.abs(y - c) < 1.2) ? [[b1, b2], 0.5, 0.9] : null))
  mark('tattoo', (u, y) => (u > 18 && Math.abs(Math.hypot(u - 25, y - 38) % 4 - 2) < 0.8 && Math.hypot(u - 25, y - 38) < 9 || (u < 1.5 && y > 8 && y < 20) ? [[ink, b1], 0.5, 0.85] : null))
  mark('gills', (u, y) => (u > 25 && y > 38 && y < 54 && (y - u * 0.3) % 4 < 1.2 ? [[r1, r2], 0.5, 0.85, 0] : null))
  mark('scales', (u, y, x) => ((u > 20 || y < 14) && (x + (Math.floor(y / 3) % 2) * 2) % 4 + (y % 3) > 1 ? [[t1, t2, t3], 0.3 + (y % 3) * 0.3, 0.7] : null))
  // Worn round the face. This layout reaches from ear to ear, with the eyes at y 24, 8 from the middle, and the mouth at 46.
  // Glasses are shapes of their own
  feature('wear_eyepatch', (u, y, x) => {
    const strap = Math.abs(y - 17 + (x - 23) * 0.42) < 1.1
    return Math.hypot((x - 23.5) / 5.4, (y - 24) / 6) < 1 || strap ? [[ink, ink, n1], strap ? 0.2 : 0.5, 1] : null
  }, { rough: 0.6 })
  feature('wear_mask', (u, y, x) => (y > 34 + u * 0.1 - Math.max(0, 5 - u) * 0.8 && u < 27 || (u >= 27 && Math.abs(y - 33 - (30 - u)) < 1) ? [[b4, b5, b6], y % 6 < 1 ? 0.25 : 0.7 + (fine(x, y) - 0.5) * 0.3, y % 6 < 1 ? 0.3 : 0.9] : null), { rough: 0.9 })
}

section('haircut')
{
  // Beards, on the wide layout. The edge comes from the strands, and thins out
  const beard = (name, at, dense = 1.5) => part(`beard_${name}`, [0.8, 1, { fit: 'face', alpha: dense < 1 ? 'blend' : 'cutout', lift: 0.2, size: [128, 128] }], (i, j) => {
    const x = (i - 0.5) / 2, y = (j - 0.5) / 2, u = Math.abs(x - 31.5), a = clamp(at(u, y) * 0.5 + (wisp(i % 64, j % 64) - 0.5) * 1.1 + 0.35, 0, 1) * dense
    return at(u, y) > -1.5 && a > (dense < 1 ? 0.12 : 0.5) ? [[ink, n1, n2], 0.5, 0.8, { alpha: dense < 1 ? clamp(a, 0, 1) : 1 }] : clear
  })
  // Each gives how far inside the beard a pixel is. The lips stay clear
  const lips = (u, y) => Math.max(u - 6.6, Math.abs(y - 46.6) - 2.6), least = Math.min, most = Math.max
  const lipHair = (u, y, wide = 8) => least(2.4 - Math.abs(y - 41.6 - u * 0.12), wide - u, u - 0.2), cheeks = (u, y, low) => y - low + most(0, u - 8) * 1.05
  beard('full', (u, y) => least(lips(u, y), most(lipHair(u, y, 9), cheeks(u, y, 44)), 29.5 - u, y - 22))
  beard('short', (u, y) => least(lips(u, y), most(lipHair(u, y), cheeks(u, y, 49)), 28.5 - u, y - 24), 1)
  beard('goatee', (u, y) => least(lips(u, y), most(lipHair(u, y), least(8 - u, y - 43))))
  beard('moustache', (u, y) => lipHair(u, y, 9) * 1.3)
  beard('handlebar', (u, y) => most(lipHair(u, y, 9) * 1.3, least(1.7 - Math.abs(y - 42.6 + (u - 8) * 1.2), 13 - u, u - 7)))
  beard('sideburns', (u, y) => least(u - 23, 29.5 - u, y - 14, 44 - y))
  beard('stubble', (u, y) => least(1.5, lips(u, y), most(lipHair(u, y, 9), cheeks(u, y, 45)), 28.5 - u, y - 24), 0.35)
  // Hair round the whole head: the front is in the middle, the back where the sides meet. line gives where it ends,
  // in rows down from the crown, for an angle of 0 at the front and 180 at the back
  const ramped = (stops, a) => {
    const i = stops.findIndex(([s]) => s > a), [a0, v0] = stops[Math.max(0, (i < 0 ? stops.length : i) - 1)], [a1, v1] = stops[i < 0 ? stops.length - 1 : i]
    return a1 === a0 ? v0 : v0 + ((v1 - v0) * (a - a0)) / (a1 - a0)
  }
  const cut = (name, stops, { top = () => 0, ragged = 3, short = 2 } = {}) => feature(`haircut_${name}`, (u, y, x) => {
    const a = (u / 32) * 180
    return y < ramped(stops, a) - short * (a > 44 && a < 112 ? 4 : 1) + ((wisp(x % 64, 8) - 0.5) * 0.4 + ((Math.abs(Math.sin(x * 12.9898 + Math.round(y * 2) * 78.233)) * 43758.5453) % 1) - 0.5) * ragged * 1.3 && y >= top(a, x) ? [[ink, n1, n2], 0.5, 0.6] : null
  }, { depth: 1, size: [256, 128] })
  cut('cropped', [[0, 17], [30, 16], [50, 19], [63, 28], [76, 37], [92, 37], [104, 38], [120, 47], [180, 50]], { ragged: 1.5 })
  cut('fringe', [[0, 23], [45, 24], [60, 32], [74, 40], [95, 39], [120, 50], [180, 53]], { ragged: 6 })
  cut('parted', [[0, 17], [20, 17], [45, 20], [60, 30], [74, 39], [95, 38], [120, 50], [180, 53]])
  cut('long', [[0, 19], [12, 18], [25, 18], [42, 21], [60, 30], [76, 48], [84, 64], [180, 64]])
  cut('bob', [[0, 20], [40, 20], [60, 30], [76, 46], [90, 52], [180, 55]], { ragged: 4 })
  cut('receding', [[0, 15], [14, 13], [25, 8], [42, 12], [62, 27], [78, 37], [100, 37], [120, 48], [180, 51]], { ragged: 1.5 })
  cut('balding', [[0, 0], [54, 0], [60, 34], [70, 35], [100, 36], [120, 48], [180, 50]], { top: a => (a > 56 ? Math.max(18, 38 - (a - 56) * 0.9) : 64), ragged: 2, short: 0 })
  cut('tonsure', [[0, 19], [50, 20], [66, 30], [78, 36], [100, 36], [120, 47], [180, 50]], { top: () => 9, ragged: 2, short: 0 })
  cut('undercut', [[0, 16], [45, 16], [60, 19], [180, 24]], { short: 0 })
  cut('widows_peak', [[0, 19], [9, 15], [30, 14], [50, 20], [64, 31], [78, 39], [95, 38], [120, 50], [180, 53]], { ragged: 1 })
}
