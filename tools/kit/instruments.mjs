// Pianos and guitars, with what one sits on and puts them in. Every one of a family is made by the same function, so hands
// find the keys and the frets of all of them. See scripts/lib/instrument.js for what a rig says
import { range } from '../pixels.mjs'
import { box, lathe, tube, ball, each, corners } from '../prop-lib.mjs'
import { limb } from '../../scripts/lib/shapes.js'

const solidly = parts => parts.flat(9).filter(Boolean), deg = 57.2958
// A smooth line through points, round and back to the first. A third number keeps a corner sharp
const smoothed = (points, steps = 3) => points.flatMap((p, i) => {
  const at = k => points[(i + k + points.length) % points.length], b = at(1), a = p[2] ? p : at(-1), c = b[2] ? b : at(2)
  return range(0, steps).map(s => [0, 1].map(k => {
    const t = s / steps
    return p[2] && b[2] ? p[k] + (b[k] - p[k]) * t : 0.5 * (2 * p[k] + (b[k] - a[k]) * t + (2 * a[k] - 5 * p[k] + 4 * b[k] - c[k]) * t * t + (3 * p[k] - a[k] - 3 * b[k] + c[k]) * t ** 3)
  }))
})
const area = points => points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length][1] - y * points[(i + 1) % points.length][0], 0)
// A flat piece cut to an outline. Its faces are made of triangles from one point, so all of the outline must be seen from there.
// Gives that point, the best there is unless middle says, and the outline round it
const hidden = (list, [cx, cy]) => list.reduce((worst, [x, y], i) => {
  const [u, v] = list[(i + 1) % list.length], long = Math.hypot(u - x, v - y)
  return long < 1e-6 ? worst : Math.min(worst, ((x - cx) * (v - cy) - (y - cy) * (u - cx)) / long)
}, 1)
const cutOut = (name, points, middle) => {
  const list = area(points) > 0 ? points : [...points].reverse(), [low, high] = [Math.min, Math.max].map(pick => [0, 1].map(k => pick(...list.map(p => p[k]))))
  const best = middle ?? range(0, 900).map(i => [((i % 30) + 0.5) / 30, (Math.floor(i / 30) + 0.5) / 30].map((t, k) => low[k] + (high[k] - low[k]) * t)).reduce((a, b) => (hidden(list, b) > hidden(list, a) ? b : a))
  if (hidden(list, best) < -0.0004) throw new Error(`${name}: part of an outline is hidden from ${best.map(v => v.toFixed(3))}, by ${hidden(list, best).toFixed(4)}`)
  return { middle: best, outline: list.map(([x, y]) => [x - best[0], y - best[1]]) }
}
// edge rounds it off, in metres along z and in shares across
const ribs = (from, to, edge, size = 1) => {
  const full = 2 * size, less = full - edge * 10
  return edge ? [[from, less, less], [from + edge, full, full], [to - edge, full, full], [to, less, less]] : [[from, full, full], [to, full, full]]
}
// Upright, with the grain up it and its face to the front
const plate = (name, texture, points, from, to, { edge = 0, size = 1, middle, ...extra } = {}) => {
  const cut = cutOut(name, points, middle)
  return { shape: 'hull', texture, ribs: ribs(from, to, edge, size), outline: cut.outline.map(([x, y]) => [y, -x]), at: [...cut.middle, 0], turn: [0, 0, 90], tile: 0.5, ...extra }
}
// Lying down, for points of x and z
const slab = (name, texture, points, low, high, extra) => {
  const { middle: [x, z], outline } = cutOut(name, points.map(([u, v]) => [u, -v]))
  return { shape: 'hull', texture, ribs: ribs(low, high, 0), outline, at: [x, 0, -z], turn: [-90, 0, 0], tile: 0.6, ...extra }
}
const half = points => [...points, ...points.slice(1, -1).reverse().map(([x, ...rest]) => [-x, ...rest])]

// ---- Guitars
// A body with a waist: how long it is, and how wide below, in the middle and above. cut takes a bite out for the high frets
const waisted = (long, low, mid, high, cut) => {
  const right = [[0, 0], [low * 0.3, 0.008], [low * 0.47, long * 0.12], [low * 0.5, long * 0.26], [low * 0.43, long * 0.43], [mid * 0.5, long * 0.585], [high * 0.47, long * 0.72], [high * 0.5, long * 0.82], [high * 0.4, long * 0.95], [high * 0.18, long], [0, long]], made = half(right)
  return cut ? [...right.slice(0, 6), [mid * 0.53, long * 0.67], [high * 0.42, long * 0.77], [0.085, long * 0.8], [0.04, long * 0.84], [0.029, long, 1], [0, long], ...made.slice(right.length)] : made
}
const HEADS = {
  paddle: half([[0, 0], [0.022, 0, 1], [0.034, 0.03], [0.037, 0.1], [0.041, 0.165], [0.022, 0.172], [0, 0.178]]), crown: half([[0, 0], [0.022, 0, 1], [0.037, 0.028], [0.034, 0.09], [0.042, 0.155], [0.03, 0.17], [0.012, 0.164], [0, 0.17]]),
  slotted: half([[0, 0], [0.026, 0, 1], [0.036, 0.016], [0.037, 0.15, 1], [0.026, 0.168], [0.012, 0.172], [0, 0.186]]), blade: half([[0, 0], [0.022, 0, 1], [0.04, 0.04, 1], [0.03, 0.14, 1], [0.004, 0.19, 1], [0, 0.19]]),
  line: [[0.021, 0, 1], [0.023, 0.05], [0.026, 0.1], [0.03, 0.14], [0.034, 0.17], [0.018, 0.192], [-0.008, 0.188], [-0.026, 0.168], [-0.038, 0.16, 1], [-0.032, 0.02], [-0.021, 0, 1]],
}
// A head leans back by so much
const LEAN = 12
function guitar({ name, body, middle, deep, top, sides, back = sides, binding, burst = [], neck = 'wood_cherry', board = 'wood_ebony', scale = 0.645, bridge, width = [0.044, 0.056], spread = [0.036, 0.053], heel, rise = 0.006, high = 0.011, head = 'paddle', headed = neck, pegs = 'chrome', nylon, waist, hole, solid, edge = 0, bar, extra = [], inlay = 'pearl', straps }) {
  const nut = bridge + scale, frets = solid ? 21 : 19, fret = f => nut - scale * (1 - 2 ** (-f / 12)), face = deep + rise, low = fret(frets) - 0.012, long = nut - low, wide = y => width[0] + (width[1] - width[0]) * ((nut - y) / long), line = head === 'line'
  // A point on the head: how far up it, to the side, and out of it
  const onHead = (d, x, out = 0) => [x, nut + d * Math.cos(LEAN / deg) + out * Math.sin(LEAN / deg), face - 0.004 - d * Math.sin(LEAN / deg) + out * Math.cos(LEAN / deg)]
  const headPlate = (texture, from, to, size) => ({ ...plate(name, texture, smoothed(HEADS[head]), from, to, { size, tile: 0.3, middle: [0, 0.09] }), turn: [-LEAN, 0, 90], at: onHead(0.09, 0) })
  // Six pegs in a row on the side of the low string, or three to a side with the middle strings the furthest
  const spots = range(0, 6).map(i => (line ? [-0.026 - i * 0.0012, 0.032 + i * 0.026] : i < 3 ? [-0.022 - i * 0.002, 0.045 + i * 0.037] : [0.022 + (5 - i) * 0.002, 0.045 + (5 - i) * 0.037])), side = i => (line || i < 3 ? -1 : 1), out = 0.02
  const string = i => {
    const t = i / 5 - 0.5, from = [t * spread[1], bridge, deep + high], to = [t * spread[0], nut, face + 0.0025], far = Math.hypot(...to.map((v, k) => v - from[k])), r = (nylon ? 0.0013 : 0.0009) - i * 0.00007, look = { sides: 4, tile: 0.1, shadow: false, open: 'both' }, texture = nylon && i > 2 ? 'plastic_clear' : 'metal_brushed'
    return [{ ...limb(texture, from, to, r, r, look), profile: range(0, 7).map(k => [r, (k / 6) * far]), follow: { axis: 'y', stops: [['body', 0], [`string_${i + 1}`, far / 2], ['body', far]] } }, limb(texture, to, onHead(spots[i][1], spots[i][0], 0.012), r, r, look)]
  }
  const block = Math.max(0.03, deep * 0.7)
  const parts = solidly([
    plate(name, sides, body, 0, deep, { middle, edge, cap: solid ? sides : back, crease: 40 }), top && plate(name, top, body, deep - 0.003, deep + 0.001, { middle, size: binding ? 0.985 : 1.003 }), binding && each([deep - 0.004, 0], z => plate(name, binding, body, z - 0.001, z + 0.003, { middle, size: 1.006 })), binding && plate(name, back, body, -0.0022, 0.001, { middle, size: 0.985 }),
    burst.map(([texture, size], i) => plate(name, texture, body, deep, deep + 0.0016 + i * 0.0007, { middle, size })),
    // The neck is round behind, and the board over it flat
    { shape: 'hull', texture: neck, ribs: [[heel, width[1] * 0.96, 0.024], [nut - 0.02, width[0] * 0.98, 0.019], [nut + 0.004, width[0] * 0.98, 0.019]], outline: [[1, -1], [0.96, -0.2], [0.7, 0.6], [0.25, 1], [-0.25, 1], [-0.7, 0.6], [-0.96, -0.2], [-1, -1]], at: [0, 0, face - 0.016], turn: [-90, 0, 0], tile: 0.4 },
    !solid && box(neck, [0.05, 0.05, block], [0, heel - 0.004, deep - block / 2 - 0.004], { taper: [0.96, 0.4] }),
    box(board, [width[1], long, 0.006], [0, low, face - 0.003], { taper: [width[0] / width[1], 1], faces: { back: null } }), box('ivory', [width[0], 0.005, 0.008], [0, nut, face - 0.002]),
    each(range(1, frets + 1), f => box(pegs === 'gold_hammered' ? pegs : 'chrome', [wide(fret(f)), 0.0018, 0.002], [0, fret(f), face], { faces: { back: null, bottom: null }, shadow: false })),
    inlay && each([3, 5, 7, 9, 12, 15, 17, 19].filter(f => f <= frets), f => each(f === 12 ? [-0.012, 0.012] : [0], x => box(inlay, inlay === 'mother_of_pearl' && f !== 12 ? [0.028, 0.012, 0.001] : [0.0065, 0.0065, 0.001], [x, (fret(f) + fret(f - 1)) / 2 - 0.003, face], { faces: { back: null }, shadow: false, tile: 0.1 }))),
    headPlate(neck, -0.014, 0), headPlate(headed, 0, 0.0012, 0.985), head === 'slotted' && each([-0.019, 0.019], x => box('plastic_black', [0.011, 0.105, 0.002], onHead(0.034, x, 0.0015), { turn: [-LEAN, 0, 0] })),
    range(0, 6).map(i => {
      const [x, d] = spots[i], bone = `peg_${i + 1}`, stem = limb(pegs, onHead(d, x, -0.007), onHead(d, x + side(i) * out, -0.007), 0.0018, 0.0018, { sides: 5 })
      return [tube(pegs, 0.0034, 0.014, onHead(d, x), { turn: [90 - LEAN, 0, 0], sides: 6 }), { ...stem, bone }, { ...ball(head === 'slotted' ? 'ivory' : pegs, 0.0085, onHead(d - 0.0085, x + side(i) * (out + 0.006), -0.007), { rings: 4, sides: 6 }), stretch: [0.9, 1, 0.45], bone }]
    }),
    range(0, 6).map(string), extra,
  ])
  const foot = body.reduce((m, [, y]) => Math.min(m, y), 1), ends = straps ?? [[0, foot, deep / 2], solid ? [-0.08, heel + 0.04, deep / 2] : [-0.02, heel - 0.01, deep * 0.4]]
  const rig = {
    kind: 'guitar', strings: 6, nut: [nut, face + 0.0025], bridge: [bridge, deep + high], spread, waist, deep, hole, heel, solid: solid || undefined, bar, stand: 0.15 - foot, pegs: range(0, 6).map(i => onHead(spots[i][1], spots[i][0] + side(i) * out, -0.007)), straps: ends,
    mounts: { neck: [0, heel + 0.1, deep], head: onHead(0.1, 0, 0.014), front: [0, waist[0], deep] },
  }
  // The ends of a strap are leather, like the strap that performer.js hangs between them
  return [rig, [...parts, tube('leather_brown', 0.007, 0.008, [ends[0][0], ends[0][1] - 0.006, ends[0][2]], { sides: 8, ...(straps && { turn: [0, 0, 70] }) }), tube('leather_brown', 0.007, 0.008, ends[1], { sides: 8, turn: [0, 0, 50] })]]
}

// What goes on a hollow one: the hole with its rings, the bridge with the saddle in it, and a guard against the plectrum
const round = (texture, r, at, thick = 0.0015, extra) => tube(texture, r, thick, at, { turn: [90, 0, 0], sides: 20, tile: 0.2, ...extra })
const GUARD = hole => smoothed([[0.05, hole + 0.03], [0.062, hole], [0.05, hole - 0.036], [0.075, hole - 0.1], [0.115, hole - 0.085], [0.112, hole - 0.035], [0.085, hole + 0.015]])
const hollow = ({ face, hole, bridge, size = 0.05, ring = 'wood_walnut', rosette = 'mother_of_pearl', guard, pins = true }) => [
  guard && plate('guard', guard, GUARD(hole), face - 0.001, face + 0.002, { tile: 0.2 }), [[ring, size + 0.013], [rosette, size + 0.009], [ring, size + 0.004], ['plastic_black', size]].map(([texture, r], i) => round(texture, r, [0, hole, face - 0.0006 + i * 0.0006])),
  box('wood_ebony', [0.155, 0.028, 0.008], [0, bridge - 0.02, face + 0.004], { taper: [0.92, 1] }), box('ivory', [0.075, 0.003, 0.005], [0, bridge - 0.001, face + 0.0095]), pins && each(range(0, 6), i => ball('ivory', 0.003, [(i - 2.5) * 0.0105, bridge - 0.016, face + 0.0085], { rings: 3, sides: 5 })),
]
// And on a solid one, whose face is at z
const pole = (z, x, y) => round('metal_brushed', 0.0024, [x, y, z], 0.0015, { sides: 5 })
const coil = (z, y, { slant = 0, texture = 'plastic_white' } = {}) => [box(texture, [0.07, 0.017, 0.008], [0, y - 0.0085, z + 0.005], { turn: [0, 0, slant], tile: 0.1 }), each(range(0, 6), i => pole(z + 0.0085, (i - 2.5) * 0.0102, y + (i - 2.5) * 0.0102 * Math.tan(slant / deg)))]
const humbucker = (z, y, texture = 'chrome') => [box('plastic_black', [0.088, 0.044, 0.005], [0, y - 0.022, z + 0.003]), box(texture, [0.07, 0.037, 0.009], [0, y - 0.0185, z + 0.005], { taper: [0.97, 1], tile: 0.2 }), each(range(0, 6), i => pole(z + 0.009, (i - 2.5) * 0.0102, y + 0.009))]
const knobs = (texture, z, spots, r = 0.011) => spots.map(([x, y]) => [round(texture, r, [x, y, z], 0.013, { sides: 10, top: r * 0.85 }), box(texture === 'plastic_white' ? 'plastic_black' : 'plastic_white', [0.0015, r * 0.8, 0.001], [x, y + r * 0.1, z + 0.0135])])
const toggle = (z, x, y) => tube('chrome', 0.002, 0.016, [x, y, z], { turn: [72, 0, 0], sides: 5 })
const hardtail = (z, y, wide) => [box('chrome', [wide, 0.05, 0.003], [0, y - 0.04, z + 0.0015]), each(range(0, 6), i => box('chrome', [0.0085, 0.02, 0.007], [(i - 2.5) * 0.0106, y - 0.012, z + 0.0055]))]
const stopbar = (z, y) => [box('chrome', [0.086, 0.012, 0.01], [0, y - 0.005, z + 0.005]), box('chrome', [0.1, 0.012, 0.011], [0, y - 0.05, z + 0.006]), each([-0.046, 0.046], x => each([y, y - 0.044], v => round('chrome', 0.007, [x, v, z], 0.012, { sides: 8 })))]
const slit = (z, s) => [box('plastic_black', [0.009, 0.11, 0.001], [s * 0.112, 0.115, z + 0.0012], { turn: [0, 0, s * 8] }), [[0.103, 0.225], [0.121, 0.112]].map(([x, y]) => round('plastic_black', 0.009, [s * x, y, z + 0.0004], 0.0014, { sides: 10 }))]

const BODIES = {
  // Two horns, the longer one on the side of the low strings
  double: smoothed([[0, 0], [0.09, 0.006], [0.15, 0.055], [0.158, 0.115], [0.125, 0.19], [0.117, 0.245], [0.135, 0.31], [0.143, 0.37], [0.125, 0.402], [0.098, 0.385], [0.066, 0.348], [0.032, 0.336], [0.028, 0.362, 1], [-0.028, 0.362, 1], [-0.034, 0.348], [-0.07, 0.38], [-0.112, 0.437], [-0.146, 0.428], [-0.15, 0.37], [-0.128, 0.295], [-0.117, 0.235], [-0.135, 0.17], [-0.162, 0.1], [-0.15, 0.04], [-0.09, 0.003]]),
  // One cut, under the high strings
  single: smoothed([[0, 0], [0.1, 0.004], [0.155, 0.05], [0.16, 0.12], [0.126, 0.2], [0.117, 0.255], [0.128, 0.315], [0.12, 0.35], [0.09, 0.345], [0.06, 0.322], [0.031, 0.318], [0.028, 0.375, 1], [-0.028, 0.398, 1], [-0.09, 0.4], [-0.13, 0.375], [-0.138, 0.32], [-0.118, 0.25], [-0.126, 0.195], [-0.16, 0.12], [-0.155, 0.05], [-0.1, 0.004]]),
  carved: smoothed([[0, 0], [0.09, 0.004], [0.155, 0.05], [0.168, 0.125], [0.138, 0.205], [0.112, 0.262], [0.122, 0.318], [0.132, 0.348], [0.112, 0.368], [0.075, 0.342], [0.036, 0.338], [0.028, 0.378, 1], [-0.028, 0.412, 1], [-0.08, 0.43], [-0.125, 0.4], [-0.137, 0.345], [-0.112, 0.265], [-0.138, 0.205], [-0.168, 0.125], [-0.155, 0.05], [-0.09, 0.004]]),
  // Two round ears
  eared: smoothed(half([[0, 0], [0.1, 0.004], [0.185, 0.05], [0.205, 0.13], [0.165, 0.225], [0.135, 0.285], [0.142, 0.345], [0.135, 0.405], [0.098, 0.418], [0.062, 0.388], [0.03, 0.382], [0.028, 0.41, 1], [0, 0.41]])),
  vee: [[0, 0.195], [0.15, 0], [0.215, 0.015], [0.205, 0.065], [0.045, 0.415], [0.028, 0.435], [-0.028, 0.435], [-0.045, 0.415], [-0.205, 0.065], [-0.215, 0.015], [-0.15, 0]],
}
// A burst is the same outline again and again, each a little smaller and lighter
const AMBER = [['wood_walnut', 0.97], ['wood_cherry', 0.9], ['wood_oak', 0.8], ['wood_maple', 0.66]], SUNSET = [['car_paint_red', 0.975], ['car_paint_orange', 0.88], ['car_paint_yellow', 0.72]]
const faceOf = (deep, burst = []) => deep + 0.001 + burst.length * 0.0009
const acoustic = ({ front, deep = 0.105, ...rest }) => {
  const spec = { deep, middle: [0, 0.27], binding: 'ivory', rise: 0.007, high: 0.014, ...rest }
  return guitar({ ...spec, body: smoothed(spec.body), extra: hollow({ ...spec, ...front, face: faceOf(deep, rest.burst) }) })
}
const electric = (shape, { paint, dress, deep = 0.044, ...rest }) => guitar({ body: BODIES[shape], sides: paint, solid: true, edge: rest.binding ? 0 : 0.005, deep, rise: 0.013, high: 0.015, waist: [0.23, 0.235], middle: [0, 0.2], ...rest, extra: dress(faceOf(deep, rest.burst)) })
const GUITARS = {
  guitar_dreadnought: () => acoustic({ body: waisted(0.505, 0.396, 0.285, 0.3), top: 'wood_pine', sides: 'wood_walnut', bridge: 0.218, heel: 0.505, waist: [0.295, 0.285], hole: 0.345, front: { guard: 'plastic_black' } }),
  // Nylon strings, a wide neck without marks, and a head with slots
  guitar_classical: () => acoustic({ body: waisted(0.485, 0.368, 0.24, 0.282), deep: 0.098, top: 'wood_oak', sides: 'wood_walnut', binding: 'wood_maple', headed: 'wood_walnut', bridge: 0.16, scale: 0.65, heel: 0.485, width: [0.052, 0.062], spread: [0.043, 0.058], waist: [0.284, 0.24], hole: 0.325, head: 'slotted', pegs: 'gold_hammered', nylon: true, inlay: null, front: { size: 0.043, rosette: 'mosaic_gold', pins: false } }),
  guitar_parlour: () => acoustic({ body: waisted(0.46, 0.33, 0.225, 0.25), middle: [0, 0.26], deep: 0.1, top: 'wood_cherry', sides: 'wood_cherry', bridge: 0.152, scale: 0.62, heel: 0.46, waist: [0.27, 0.225], hole: 0.31, head: 'slotted', front: { size: 0.042 } }),
  // The biggest, in a burst of browns, with a cut to reach the high frets
  guitar_jumbo: () => acoustic({ body: waisted(0.52, 0.43, 0.28, 0.315, true), deep: 0.118, top: 'wood_walnut', burst: AMBER, sides: 'wood_maple', neck: 'wood_maple', headed: 'wood_ebony', bridge: 0.233, heel: 0.52, waist: [0.304, 0.28], hole: 0.36, head: 'crown', pegs: 'gold_hammered', inlay: 'mother_of_pearl', rise: 0.01, high: 0.017, front: { guard: 'wood_lacquer_black' } }),
  guitar_electric_double: () => electric('double', { paint: 'car_paint_teal', neck: 'wood_maple', board: 'wood_walnut', head: 'line', bridge: 0.137, heel: 0.33, hole: 0.215, bar: [0.03, 0.12, 0.05], dress: z => [
    plate('guard', 'plastic_white', smoothed([[0.03, 0.335], [0.062, 0.34], [0.092, 0.365], [0.112, 0.355], [0.107, 0.3], [0.098, 0.24], [0.105, 0.19], [0.128, 0.13], [0.118, 0.075], [0.085, 0.07], [0.058, 0.1], [0.044, 0.155], [-0.044, 0.155], [-0.052, 0.2], [-0.07, 0.25], [-0.085, 0.31], [-0.082, 0.35], [-0.06, 0.352], [-0.034, 0.33]]), z - 0.001, z + 0.0022),
    coil(z, 0.17, { slant: 10, texture: 'plastic_black' }), coil(z, 0.228, { texture: 'plastic_black' }), coil(z, 0.286, { texture: 'plastic_black' }), knobs('plastic_black', z + 0.002, [[0.07, 0.165], [0.09, 0.125], [0.1, 0.09]]), box('plastic_black', [0.004, 0.03, 0.003], [0.076, 0.2, z + 0.002], { turn: [0, 0, -24] }), hardtail(z, 0.137, 0.076), round('chrome', 0.011, [0.128, 0.052, z], 0.002, { sides: 10 }), round('plastic_black', 0.005, [0.128, 0.052, z + 0.002], 0.001, { sides: 8 }),
    [limb('chrome', [0.03, 0.12, z + 0.006], [0.062, 0.15, z + 0.035], 0.0022, 0.0022, { sides: 5 }), limb('chrome', [0.062, 0.15, z + 0.035], [0.074, 0.245, z + 0.036], 0.0022, 0.0022, { sides: 5 }), ball('plastic_white', 0.005, [0.074, 0.24, z + 0.036], { rings: 4, sides: 6 })].map(p => ({ ...p, bone: 'bar' })),
  ] }),
  guitar_electric_single: () => electric('single', { paint: 'car_paint_cream', neck: 'wood_maple', board: 'wood_maple', inlay: 'obsidian', head: 'line', bridge: 0.13, heel: 0.31, hole: 0.2, dress: z => [
    plate('guard', 'plastic_black', smoothed([[0.03, 0.313], [0.06, 0.316], [0.094, 0.336], [0.108, 0.31], [0.098, 0.25], [0.1, 0.205], [0.09, 0.165], [0.045, 0.172], [-0.045, 0.172], [-0.07, 0.2], [-0.078, 0.27], [-0.09, 0.34], [-0.07, 0.372], [-0.034, 0.36]]), z - 0.001, z + 0.0022),
    coil(z, 0.16, { slant: 12, texture: 'plastic_black' }), coil(z, 0.275, { texture: 'chrome' }), hardtail(z, 0.13, 0.09), box('chrome', [0.032, 0.15, 0.002], [0.098, 0.03, z + 0.001]), knobs('chrome', z + 0.002, [[0.098, 0.06], [0.098, 0.1]], 0.009), box('plastic_black', [0.004, 0.02, 0.012], [0.098, 0.138, z + 0.006]),
  ] }),
  // A carved top, painted like a sunset
  guitar_electric_carved: () => electric('carved', { paint: 'wood_cherry', deep: 0.05, binding: 'ivory', top: 'wood_cherry', burst: SUNSET, scale: 0.628, board: 'wood_walnut', headed: 'wood_lacquer_black', inlay: 'mother_of_pearl', bridge: 0.16, heel: 0.335, hole: 0.235, head: 'crown', dress: z => [
    humbucker(z, 0.205), humbucker(z, 0.3), stopbar(z, 0.16), knobs('gold_hammered', z, [[0.088, 0.12], [0.118, 0.092], [0.092, 0.068], [0.122, 0.13]]), plate('guard', 'plastic_beige', [[0.05, 0.325], [0.05, 0.19], [0.078, 0.2], [0.102, 0.25], [0.1, 0.3], [0.075, 0.33]], z + 0.003, z + 0.0055), round('plastic_beige', 0.013, [-0.1, 0.34, z], 0.003, { sides: 12 }), toggle(z, -0.1, 0.34),
  ] }),
  // Half hollow, with two slits in the top
  guitar_electric_hollow: () => electric('eared', { paint: 'car_paint_red', deep: 0.046, binding: 'ivory', scale: 0.628, board: 'wood_walnut', headed: 'wood_lacquer_black', bridge: 0.175, heel: 0.375, hole: 0.25, middle: [0, 0.21], inlay: 'mother_of_pearl', dress: z => [
    humbucker(z, 0.22), humbucker(z, 0.315), stopbar(z, 0.175), [-1, 1].map(s => slit(z, s)), knobs('plastic_black', z, [[0.1, 0.08], [0.13, 0.06], [0.142, 0.095], [0.17, 0.08]], 0.01), toggle(z, 0.165, 0.15),
  ] }),
  guitar_electric_vee: () => electric('vee', { paint: 'car_paint_black', neck: 'wood_walnut', headed: 'wood_lacquer_black', bridge: 0.24, scale: 0.628, heel: 0.405, hole: 0.31, waist: [0.28, 0.22], middle: [0, 0.3], head: 'blade', edge: 0, straps: [[-0.163, 0.15, 0.022], [-0.06, 0.38, 0.022]], dress: z => [
    humbucker(z, 0.285), humbucker(z, 0.375), stopbar(z, 0.24), plate('guard', 'plastic_white', [[0.05, 0.38], [0.05, 0.2], [0.1, 0.13], [0.15, 0.1], [0.07, 0.35]], z - 0.001, z + 0.0022), knobs('plastic_black', z + 0.002, [[0.078, 0.2], [0.1, 0.162], [0.122, 0.125]]),
  ] }),
}

// ---- Pianos. The keys are the same on all of them, and what is round them differs
const WHITE = 0.0235, LONG = 0.15, SHIFT = { 1: -0.1, 3: 0.1, 6: -0.13, 8: 0, 10: 0.13 }, dark = n => n % 12 in SHIFT
const keyboard = ([y, z], { first = 21, count = 88, ivory = 'plastic_white', ebony = 'plastic_black' } = {}) => {
  const all = range(first, first + count), whites = all.filter(n => !dark(n)), x = w => (w - (whites.length - 1) / 2) * WHITE, faces = { bottom: null, back: null }
  return all.map(n => (dark(n)
    ? box(ebony, [0.0125, 0.014, 0.098], [x(whites.filter(w => w < n).length - 0.5) + SHIFT[n % 12] * WHITE, y - 0.002, z - LONG + 0.049], { taper: [0.78, 0.94], faces, tile: 0.2, bone: `key_${n}` })
    : box(ivory, [WHITE - 0.0012, 0.02, LONG], [x(whites.indexOf(n)), y - 0.02, z - LONG / 2], { faces, tile: 0.3, bone: `key_${n}` })))
}
const WIDE = 52 * WHITE, felt = (texture, y, z, wide = WIDE) => box(texture, [wide, 0.004, 0.012], [0, y - 0.003, z - LONG - 0.002], { shadow: false })
const three = (y, z) => [-0.07, 0, 0.07].map(x => [x, y, z])
const pedals = (spots, texture) => spots.map(([x, y, z], i) => [box(texture, [0.024, 0.008, 0.13], [x, y - 0.008, z - 0.065], { bone: `pedal_${i}`, tile: 0.2 }), box(texture, [0.04, 0.01, 0.05], [x, y - 0.0085, z - 0.015], { bone: `pedal_${i}`, tile: 0.2, taper: [0.86, 0.86] })])
const sheets = (y, z, lean) => box('paper', [0.42, 0.28, 0.004], [0, y, z], { turn: [-lean, 0, 0], faces: { front: 'book_pages' } })
const TURNED = [[0.03, 0], [0.034, 0.05], [0.02, 0.09], [0.034, 0.24], [0.038, 0.36], [0.022, 0.47], [0.036, 0.52], [0.036, 0.56]]

// The case of an upright: cheeks at the ends of the keys, a panel above them and one below
function upright({ wood, panels = wood, high = 1.2, brass = 'gold_hammered', keys, frame, legs, extra = [], music = true, ...more }) {
  const y = 0.735, z = 0.285, w = 0.75, inner = WIDE / 2, span = 1.4, feet = three(0.075, 0.155)
  const parts = solidly([
    keyboard([y, z], keys), felt('felt_green', y, z), each([-1, 1], s => [
      box(wood, [0.05, high - 0.03, 0.34], [s * (w - 0.025), 0, -0.13]), box(wood, [0.05, 0.17, 0.26], [s * (w - 0.025), 0.625, 0.17], { taper: [1, 0.94] }), box(wood, [w - 0.05 - inner, 0.135, 0.17], [s * (inner + (w - 0.05 - inner) / 2), 0.64, 0.2]), box(wood, [0.07, 0.07, 0.36], [s * (w - 0.035), 0, 0.13]),
      legs === 'turned' ? lathe(wood, TURNED, [s * (w - 0.04), 0.07, 0.25], { along: 'y', sides: 10 }) : box(wood, [0.05, 0.56, 0.05], [s * (w - 0.03), 0.07, 0.25], { taper: [1.2, 1.2] }),
    ]),
    box(wood, [span, 0.07, 0.27], [0, 0.625, 0.165]), box(wood, [span, 0.09, 0.014], [0, 0.625, z + 0.011]), box(panels, [span, 0.5, 0.03], [0, 0.125, 0.015]), box(wood, [span, 0.125, 0.06], [0, 0, 0.005]), box(wood, [span, high - 0.06, 0.02], [0, 0, -0.285]), box(panels, [span, high - 0.8, 0.03], [0, 0.77, 0.05]), box(wood, [1.55, 0.03, 0.4], [0, high - 0.03, -0.115], { bone: 'top' }),
    // The lid over the keys, open against the panel
    box(wood, [WIDE + 0.1, 0.16, 0.014], [0, 0.765, 0.115], { turn: [-12, 0, 0], bone: 'lid' }), each([-0.35, 0.35], x => box(brass, [0.06, 0.02, 0.004], [x, 0.768, 0.124], { turn: [-12, 0, 0], bone: 'lid', tile: 0.1 })),
    box(wood, [0.62, 0.018, 0.055], [0, 0.95, 0.09]), high > 1.1 && box(wood, [0.6, Math.min(0.2, high - 0.99), 0.012], [0, 0.965, 0.076], { turn: [-6, 0, 0] }), music && sheets(0.968, 0.11, high > 1.2 ? 8 : 2),
    frame && each([-0.46, 0, 0.46], x => [box(frame, [0.4, 0.36, 0.008], [x, 0.19, 0.033], { tile: 0.4 }), box(panels, [0.35, 0.31, 0.01], [x, 0.215, 0.035])]), pedals(feet, brass), extra,
  ])
  const hinges = { lid: { at: [0, 0.765, 0.115], axis: 'pitch', turn: 102 }, top: { at: [0, high - 0.03, -0.3], axis: 'pitch', turn: 35, made: 0 } }
  return [{ kind: 'piano', first: 21, count: 88, keys: [y, z], long: LONG, pedals: feet, hinges, open: { lid: 1, top: 0 }, seat: [0, 0, 0.645], mounts: { music: [0, 0.968, 0.09], top: [0, high, -0.1] }, ...more }, parts]
}

// The rim of a grand from the bass end of the keys, round the tail and the long curve, to the treble end
const CURVE = [[-0.74, -0.45], [-0.71, -0.62], [-0.6, -0.72], [-0.42, -0.74], [-0.24, -0.7], [-0.08, -0.58], [0.06, -0.4], [0.2, -0.22], [0.38, -0.1], [0.56, -0.02], [0.69, 0.08], [0.74, 0.22], [0.74, 0.42, 1], [-0.74, 0.42, 1]]
const RIM = [[-0.74, 0.42], [-0.74, 0.1], [-0.74, -0.2], ...smoothed(CURVE).slice(0, 37)]
function grand({ paint, trim = 'gold_hammered', board = 'gold_leaf' }) {
  const y = 0.735, z = 0.62, low = 0.63, high = 0.965, inner = WIDE / 2, at = (points, h) => points.map(([x, v]) => [x, h, v]), within = RIM.map(([x, v]) => [x * 0.962 - 0.004, v > 0.41 ? v : v * 0.955 + 0.012]), round = [...RIM].reverse(), feet = three(0.075, 0.46)
  const wall = rows => ({ shape: 'sheet', texture: paint, rows, at: [0, 0, 0], tile: 0.6 }), lidded = [[-0.74, 0.2], ...RIM.filter(([, v]) => v < 0.2), [0.735, 0.2]]
  const leg = (x, v) => [box(paint, [0.11, 0.1, 0.11], [x, low - 0.1, v]), lathe(paint, [[0.026, 0.06], [0.034, 0.1], [0.05, 0.48], [0.056, 0.54]], [x, 0, v], { sides: 12, tile: 0.4 }), tube(trim, 0.03, 0.016, [x, 0.052, v], { sides: 10 }), tube(trim, 0.028, 0.03, [x - 0.015, 0.028, v], { turn: [0, 0, -90], sides: 10 })]
  const parts = solidly([
    keyboard([y, z]), felt('velvet_red', y, z), wall([at(round, high), at(round, low)]), wall([at(within, high), at(within, low + 0.1)]), wall([at(within, high).reverse(), at(round, high)]), slab('floor', paint, RIM, low, low + 0.02), slab('board', board, within, low + 0.18, low + 0.2, { tile: 0.8 }),
    // It sounds through speakers, under a frame that looks the part
    each([[-0.48, -0.34, 0.15], [-0.14, -0.28, 0.12], [0.44, 0.13, 0.1], [-0.5, 0.06, 0.1]], ([x, v, r]) => [tube('chrome', r + 0.014, 0.008, [x, low + 0.2, v], { sides: 18 }), tube('plastic_black', r, 0.012, [x, low + 0.2, v], { sides: 18, cap: 'speaker_grille', tile: r * 2 })]), each([[-0.02, 0.3, 1.3, 0], [-0.31, -0.1, 0.62, 62], [0.12, 0.06, 0.5, 34]], ([x, v, l, a]) => box(trim, [l, 0.018, 0.03], [x, low + 0.2, v], { turn: [0, a, 0], tile: 0.3 })),
    // The keys, with an arm at each end
    each([-1, 1], s => [box(paint, [0.045, 0.2, 0.25], [s * 0.7175, low, 0.545], { taper: [1, 0.9] }), box(paint, [0.695 - inner, 0.13, 0.2], [s * (inner + (0.695 - inner) / 2), low, 0.52])]), box(paint, [1.4, 0.07, 0.24], [0, low - 0.005, 0.54]), box(paint, [1.4, 0.09, 0.014], [0, low - 0.005, z + 0.012]), box(paint, [1.48, high - low - 0.1, 0.02], [0, low + 0.1, 0.412]), box(paint, [WIDE + 0.1, 0.16, 0.014], [0, 0.765, 0.45], { turn: [-10, 0, 0], bone: 'lid' }),
    // What makes it digital: a screen, buttons and a dial on the left arm
    box('plastic_black', [0.07, 0.006, 0.13], [-0.645, 0.76, 0.53]), box('plastic_black', [0.055, 0.003, 0.034], [-0.645, 0.766, 0.5], { faces: { top: 'screen_scanner' } }), each([0, 1, 2], i => box(i ? 'plastic_white' : 'lamp_turn_on', [0.012, 0.005, 0.008], [-0.662 + i * 0.017, 0.766, 0.545])), tube('chrome', 0.011, 0.012, [-0.645, 0.766, 0.575], { sides: 10 }),
    box(paint, [0.7, 0.02, 0.1], [0, high - 0.01, 0.36]), box(paint, [0.68, 0.22, 0.012], [0, high + 0.008, 0.335], { turn: [-18, 0, 0] }), sheets(high + 0.012, 0.352, 18),
    slab('lid', paint, lidded, high + 0.004, high + 0.024, { bone: 'top' }), each([-0.4, -0.15, 0.1], v => box(trim, [0.02, 0.012, 0.05], [-0.742, high + 0.002, v])), { ...limb(paint, [0.66, high - 0.03, 0.26], [-0.04, high - 0.03, 0.26], 0.011, 0.011, { sides: 6 }), bone: 'stick' },
    leg(-0.62, 0.42), leg(0.62, 0.42), leg(-0.45, -0.55), each([-0.07, 0.07], x => box(paint, [0.02, 0.5, 0.03], [x, 0.12, 0.34])), box(paint, [0.26, 0.07, 0.13], [0, 0.06, 0.34]), pedals(feet, trim),
  ])
  const hinges = { lid: { at: [0, 0.765, 0.45], axis: 'pitch', turn: 98 }, top: { at: [-0.745, high + 0.004, 0], axis: 'roll', turn: -28, made: 0 }, stick: { at: [0.66, high - 0.03, 0.26], axis: 'roll', turn: 80, made: 0, with: 'top' } }
  return [{ kind: 'piano', first: 21, count: 88, keys: [y, z], long: LONG, pedals: feet, hinges, open: { lid: 1, top: 1 }, seat: [0, 0, 0.98], mounts: { music: [0, high + 0.012, 0.35], top: [-0.3, high + 0.024, -0.2] } }, parts]
}

// For the stage: a slab with wooden ends on a folding stand. lift makes it one to play standing up
function stagePiano({ lift = 0, shell = 'plastic_black', ends = 'wood_walnut' } = {}) {
  const y = 0.735 + lift, z = 0.155, wide = WIDE + 0.09, w = wide / 2, low = y - 0.095, face = y + 0.028, feet = [[0.16, 0.05, 0.03]], far = Math.hypot(0.76, low - 0.03), lean = Math.atan2(0.76, low - 0.03) * deg
  return [{ kind: 'piano', first: 21, count: 88, keys: [y, z], long: LONG, pedals: feet, open: {}, seat: [0, 0, 0.515], mounts: { music: [0, y + 0.05, -0.13], top: [0.35, face, -0.1] } }, solidly([
    keyboard([y, z]), felt('velvet_red', y, z - 0.002), box(shell, [wide, 0.06, 0.34], [0, low, 0]), box(shell, [wide, 0.02, 0.012], [0, low + 0.06, z + 0.009]), box(shell, [wide, 0.063, 0.17], [0, low + 0.06, -0.085], { taper: [1, 0.96] }), each([-1, 1], s => [box(ends, [0.022, 0.128, 0.35], [s * (w + 0.011), low - 0.002, 0]), box(shell, [0.044, 0.04, 0.16], [s * (w - 0.022), low + 0.06, 0.088])]),
    // Dials, a screen and sliders
    box('plastic_black', [0.16, 0.004, 0.07], [0, face, -0.085], { faces: { top: 'screen_scanner' } }), range(0, 5).map(i => [tube('chrome', 0.012, 0.01, [-0.5 + i * 0.05, face, -0.085], { sides: 9 }), tube('plastic_grey', 0.0085, 0.018, [-0.5 + i * 0.05, face, -0.085], { sides: 9 })]), range(0, 18).map(i => box(i === 2 ? 'lamp_tail_on' : 'plastic_white', [0.02, 0.006, 0.014], [0.14 + (i % 9) * 0.028, y + 0.026, i < 9 ? -0.11 : -0.06])), range(0, 6).map(i => [box('plastic_grey', [0.003, 0.002, 0.06], [0.45 + i * 0.026, face, -0.08]), box('metal_brushed', [0.013, 0.01, 0.009], [0.45 + i * 0.026, face, -0.095 + ((i * 7) % 5) * 0.009])]),
    [-0.2, 0.2].map(x => limb('chrome', [x, y + 0.02, -0.14], [x, y + 0.22, -0.19], 0.004, 0.004, { sides: 5 })), box('chrome', [0.42, 0.006, 0.04], [0, y + 0.04, -0.14]), sheets(y + 0.046, -0.146, 14),
    // Two frames that cross
    each([-1, 1], s => each([-0.15, 0.15], v => box('metal_plate_dark', [0.028, far, 0.028], [s * 0.38, 0.02, v * (s > 0 ? 1 : 0.78)], { turn: [0, 0, s * lean], tile: 0.4 }))), each([-0.38, 0.38], x => [tube('metal_plate_dark', 0.016, 0.42, [x, 0.02, -0.21], { turn: [90, 0, 0], sides: 8 }), each([-0.21, 0.21], v => box('rubber', [0.045, 0.034, 0.04], [x, 0, v])), box('rubber', [0.04, 0.02, 0.36], [x, low - 0.02, 0])]), tube('chrome', 0.014, 0.33, [0, 0.02 + (low - 0.03) / 2, -0.165], { turn: [90, 0, 0], sides: 8 }),
    box('rubber', [0.1, 0.018, 0.2], [0.16, 0, -0.06]), box('chrome', [0.075, 0.01, 0.15], [0.16, 0.04, -0.045], { bone: 'pedal_0', taper: [0.9, 0.95] }), box('plastic_black', [0.08, 0.04, 0.05], [0.16, 0.012, -0.12]), limb('rubber', [0.16, 0.03, -0.15], [0.3, 0.02, -0.3], 0.004, 0.004, { sides: 5 }), limb('rubber', [0.3, 0.02, -0.3], [0.34, low + 0.03, -0.17], 0.004, 0.004, { sides: 5 }),
  ])]
}
// The kind with hammers and tines, in a black case under a curved lid, on four chrome legs. 73 keys
function tinePiano() {
  const y = 0.735, z = 0.2, wide = 43 * WHITE + 0.13, w = wide / 2, feet = [[0.1, 0.06, 0.07]], low = 0.6, lid = [[0.16, -0.06], [0.16, 0.02], [0.12, 0.075], [0.04, 0.1], [-0.12, 0.1], [-0.16, 0.06], [-0.16, -0.06]]
  return [{ kind: 'piano', first: 28, count: 73, keys: [y, z], long: LONG, pedals: feet, open: {}, seat: [0, 0, 0.56], mounts: { music: [0, y + 0.115, -0.1], top: [0, y + 0.115, -0.15] } }, solidly([
    keyboard([y, z], { first: 28, count: 73, ivory: 'ivory' }), box('leather_black', [wide, 0.1, 0.5], [0, low, -0.02], { tile: 0.3 }), each([-1, 1], s => [box('leather_black', [0.06, 0.09, 0.2], [s * (w - 0.03), low + 0.1, 0.13], { tile: 0.3, taper: [1, 0.9] }), each([-0.265, 0.225], v => box('chrome', [0.03, 0.05, 0.012], [s * (w - 0.02), low - 0.004, v])), box('chrome', [0.006, 0.02, 0.5], [s * (w + 0.001), low + 0.09, -0.02])]),
    box('chrome', [wide, 0.016, 0.012], [0, low + 0.1, z + 0.012]), { shape: 'hull', texture: 'car_paint_silver', ribs: [[-w, 2, 2], [w, 2, 2]], outline: lid.map(([a, b]) => [-a, b]).reverse(), at: [0, y + 0.015, -0.11], turn: [0, 90, 0], tile: 0.6, crease: 40 },
    // Two dials on a strip, and a lamp
    box('chrome', [wide - 0.13, 0.034, 0.004], [0, y + 0.004, 0.053]), [-0.42, -0.36].map(x => tube('plastic_black', 0.012, 0.018, [x, y + 0.021, 0.055], { turn: [90, 0, 0], sides: 10 })), ball('lamp_tail_on', 0.006, [0.42, y + 0.015, 0.057], { rings: 4, sides: 6 }),
    each(corners(w - 0.07, 0.2), ([x, v]) => [limb('chrome', [x, low, v - 0.02], [x * 1.1, 0.02, v * 1.25 - 0.02], 0.014, 0.012, { sides: 8 }), tube('rubber', 0.018, 0.03, [x * 1.1, 0, v * 1.25 - 0.02], { sides: 8 })]), each([-1, 1], s => limb('chrome', [s * (w - 0.05), 0.3, -0.245], [s * 0.1, low, -0.2], 0.006, 0.006, { sides: 6 })),
    box('rubber', [0.1, 0.016, 0.17], [0.1, 0, -0.005]), box('chrome', [0.07, 0.01, 0.14], [0.1, 0.05, 0], { bone: 'pedal_0', taper: [0.8, 0.96] }), box('chrome', [0.07, 0.045, 0.03], [0.1, 0.01, -0.07]), limb('chrome', [0.1, 0.05, -0.08], [0.02, low, -0.15], 0.004, 0.004, { sides: 5 }),
  ])]
}
const candles = each([-0.56, 0.56], x => [limb('gold_hammered', [x, 1.02, 0.06], [x, 1.0, 0.15], 0.006, 0.006, { sides: 6 }), lathe('gold_hammered', [[0.012, 0], [0.034, 0.012], [0.034, 0.016], [0.014, 0.018]], [x, 1, 0.15], { sides: 10 }), tube('wax', 0.011, 0.11, [x, 1.016, 0.15], { sides: 8 })])
const PIANOS = {
  piano_electric: () => stagePiano(), piano_electric_standing: () => stagePiano({ lift: 0.27, shell: 'car_paint_red', ends: 'plastic_black' }), piano_electric_tines: tinePiano,
  piano_grand_digital: () => grand({ paint: 'car_paint_black' }), piano_grand_digital_white: () => grand({ paint: 'car_paint_white', trim: 'chrome', board: 'metal_brushed' }),
  piano_upright_modern: () => upright({ wood: 'car_paint_black', high: 1.14 }), piano_upright_parlour: () => upright({ wood: 'wood_walnut', panels: 'panel_walnut', high: 1.3, legs: 'turned', keys: { ivory: 'ivory', ebony: 'wood_ebony' }, extra: candles }),
  // Its top is up, and nobody has tuned it for years
  piano_upright_saloon: () => upright({ wood: 'wood_oak', high: 1.36, legs: 'turned', frame: 'wood_beam_dark', keys: { ivory: 'bone', ebony: 'wood_ebony' }, music: false, tune: 'blues', open: { lid: 1, top: 1 }, extra: [box('metal_gold', [1.38, 0.5, 0.02], [0, 0.8, -0.2], { tile: 0.4 }), range(0, 30).map(i => box('velvet_red', [0.012, 0.1, 0.03], [(i - 14.5) * 0.043, 1.18, -0.12], { tile: 0.2 }))] }),
  piano_upright_spinet: () => upright({ wood: 'wood_cherry', high: 1.0, legs: 'turned', frame: 'wood_walnut', music: false }),
}

export function instruments({ kind, prop, rigged }) {
  kind('instrument')
  for (const [name, make] of Object.entries({ ...PIANOS, ...GUITARS })) rigged(name, ...make())
  // Seats are as high as the one everybody sits down on
  prop('piano_stool', lathe('wood_walnut', [[0.05, 0.1], [0.035, 0.16], [0.042, 0.24], [0.03, 0.3]], [0, 0, 0], { sides: 10, along: 'y' }), tube('iron_wrought', 0.016, 0.14, [0, 0.28, 0], { sides: 8 }), each([0, 120, 240], a => limb('wood_walnut', [0, 0.16, 0], [Math.sin(a / deg) * 0.2, 0.012, Math.cos(a / deg) * 0.2], 0.022, 0.016, { sides: 8 })), tube('wood_walnut', 0.17, 0.03, [0, 0.4, 0], { sides: 16 }), lathe('leather_black', [[0.165, 0], [0.172, 0.018], [0.15, 0.036], [0, 0.042]], [0, 0.425, 0], { sides: 16, tile: 0.3, open: 'bottom' }))
  prop('piano_bench', each(corners(0.31, 0.12), ([x, z]) => box('wood_lacquer_black', [0.045, 0.4, 0.045], [x, 0, z], { taper: [1.2, 1.2] })), box('wood_lacquer_black', [0.7, 0.06, 0.32], [0, 0.36, 0]), box('leather_black', [0.7, 0.05, 0.32], [0, 0.415, 0], { taper: [0.97, 0.94], tile: 0.35 }), each([-0.2, 0, 0.2], x => ball('leather_black', 0.009, [x, 0.458, 0], { rings: 4, sides: 6 })))
  const steel = 'metal_plate_dark', rod = (from, to, r = 0.009) => limb(steel, from, to, r, r, { sides: 6 }), knobbed = at => ball('rubber', 0.013, at, { rings: 4, sides: 6 })
  prop('guitar_stand', each([-1, 1], s => [rod([0, 0.3, -0.04], [s * 0.17, 0.014, 0.1]), rod([0, 0.22, -0.04], [s * 0.1, 0.13, -0.02]), rod([s * 0.1, 0.13, -0.02], [s * 0.1, 0.13, 0.14], 0.008), limb('rubber', [s * 0.1, 0.135, 0.0], [s * 0.1, 0.135, 0.13], 0.014, 0.014, { sides: 8, tile: 0.1 }), knobbed([s * 0.1, 0.137, 0.135]), knobbed([s * 0.17, 0, 0.1])]), rod([0, 0.3, -0.04], [0, 0.014, -0.22]), knobbed([0, 0, -0.22]), rod([0, 0.28, -0.04], [0, 0.82, -0.01]), box(steel, [0.11, 0.016, 0.016], [0, 0.81, -0.005]), each([-0.05, 0.05], x => limb('rubber', [x, 0.818, -0.005], [x, 0.818, 0.1], 0.009, 0.009, { sides: 6, tile: 0.1 })))
  prop('guitar_amplifier', box('leather_black', [0.6, 0.5, 0.27], [0, 0.015, 0], { tile: 0.4, taper: [1, 0.9] }), box('tweed', [0.54, 0.35, 0.01], [0, 0.04, 0.134], { tile: 0.3, turn: [-1.5, 0, 0] }), box('chrome', [0.54, 0.07, 0.006], [0, 0.415, 0.126], { turn: [-2, 0, 0] }), range(0, 7).map(i => tube('plastic_black', 0.013, 0.016, [-0.18 + i * 0.055, 0.45, 0.128], { turn: [88, 0, 0], sides: 9 })), tube('plastic_black', 0.009, 0.005, [-0.235, 0.45, 0.129], { turn: [88, 0, 0], sides: 8 }), ball('lamp_tail_on', 0.009, [0.235, 0.44, 0.13], { rings: 4, sides: 6 }), box('leather_brown', [0.2, 0.018, 0.03], [0, 0.515, 0]), each(corners(0.27, 0.11), ([x, z]) => tube('rubber', 0.016, 0.02, [x, 0, z], { sides: 8 })))
}
