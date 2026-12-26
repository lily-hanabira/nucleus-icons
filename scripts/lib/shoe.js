// Shoes, moulded on a last as real ones are. Runs in any JS host.
// The upper is one skin: rings that start level round the ankle, turn over the instep and stand up at the toes. Below it lies a sole
// with the same outline, with a waist, a heel and a toe that comes up a little. Other styles are below: each is cut flat on the same
// last, which is then bent over its heel. Sizes are metres for a foot of size 1, with the floor
// at 0 and the ankle above [0, 0]. k is -1 for the right foot and 1 for the left
import { add, clamp, cross, mix, sub, times, unit } from './bones.js'
import { clearOf, nearFoot, slimmed } from './foot.js'
import { SOLE, lastOf } from './last.js'
import { ball, limb } from './shapes.js'
import { bow, buckle, chain, eyelet, flowers, frameOn, framed, pearls, pieces, ribbon, stitches } from './trimming.js'

const list = n => Array.from({ length: n }, (_, i) => i), TAU = Math.PI * 2
// Through points without corners
const smooth = (points, t) => {
  const x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x)), f = x - i, [a, b, c, d] = [-1, 0, 1, 2].map(j => points[clamp(i + j, 0, points.length - 1)])
  return b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f ** 3))
}
// Each ring goes from the instep down to the heel or the sole, as [z, y] of both, and half as wide. in is how far it leans to the big toe
const RINGS = [
  [0.034, 0.135, -0.036, 0.135, 0.033, 0],
  [0.045, 0.107, -0.051, 0.093, 0.039, 0],
  [0.058, 0.096, -0.06, 0.05, 0.0405, 0],
  [0.072, 0.086, -0.056, 0.016, 0.039, 0.001],
  [0.09, 0.077, -0.016, 0.01, 0.0385, 0.002],
  [0.11, 0.068, 0.042, 0.011, 0.0425, 0.003],
  [0.132, 0.06, 0.094, 0.01, 0.0465, 0.004],
  [0.154, 0.053, 0.134, 0.011, 0.0455, 0.006],
  [0.173, 0.045, 0.165, 0.013, 0.038, 0.008],
  [0.187, 0.035, 0.185, 0.016, 0.024, 0.009],
  [0.193, 0.027, 0.193, 0.021, 0.004, 0.009],
]
// Half of the outline of a sole for each z, outside and inside of the foot
const OUTLINE = [[-0.0605, 0.001, 0.001], [-0.0575, 0.016, 0.016], [-0.047, 0.0275, 0.0275], [-0.025, 0.0335, 0.033], [0.01, 0.035, 0.032], [0.045, 0.0375, 0.0325], [0.08, 0.042, 0.037], [0.11, 0.0445, 0.0425], [0.135, 0.0425, 0.046], [0.158, 0.034, 0.046], [0.178, 0.02, 0.039], [0.19, 0.005, 0.027], [0.1945, -0.009, 0.011]]

export function shoe(texture, { at = [0, 0, 0], size = 1, k = 1, sole = 'leather_black', tile = 0.2, around = 20, along = 22 } = {}) {
  const put = p => add(at, times(p, size)), rings = RINGS
  const rows = list(along + 1).map(j => {
    const [tz, ty, bz, by, wide, lean] = smooth(rings, j / along), flat = clamp((j / along - 0.2) * 3, 0, 1)
    return list(around + 1).map(i => {
      // Round at the ankle, and further on flat below and fullest just above the sole
      const a = (i / around) * TAU, s = Math.sin(a), c = Math.cos(a), low = (1 - Math.sign(c) * Math.abs(c) ** mix(1, c < 0 ? 0.55 : 0.95, flat)) / 2, side = Math.sign(s) * Math.abs(s) ** mix(1, c < 0 ? 0.62 : 0.9, flat)
      const [x, y, z] = clearOf([side * wide + lean, mix(ty, by, low), mix(tz, bz, low)], 0.0022)
      return put([-k * x, y, z])
    })
  })
  // A left shoe is a mirrored right one, so it goes round the other way to have its outside out
  const turned = rows => (k > 0 ? rows.map(row => [...row].reverse()) : rows), upper = { shape: 'sheet', texture, at: [0, 0, 0], rows: turned(rows), tile, double: true }
  // Round its whole edge, then the sides from the top down to the floor, and what is below
  const line = list(31).map(i => smooth(OUTLINE, i / 30)), edge = [...line.map(([z, out]) => [out, z]), ...[...line].reverse().map(([z, , into]) => [-into, z])], ring = (grown, y) => [...edge, edge[0]].map(([x, z]) => put([k * (x * (1 + grown / 0.04)), y(z), z + Math.sign(z - 0.066) * grown * Math.min(1, Math.abs(z - 0.066) / 0.1)]))
  const toe = z => 0.011 * clamp((z - 0.12) / 0.076, 0, 1) ** 2, arch = z => 0.008 * clamp((z + 0.008) / 0.006, 0, 1) * clamp((0.085 - z) / 0.05, 0, 1), top = z => 0.015 + toe(z), under = z => toe(z) + arch(z)
  const loop = y => [...edge, edge[0]].map(([, z]) => put([0, y(z), z]))
  return [upper, { shape: 'sheet', texture: sole, at: [0, 0, 0], tile, double: true, rows: turned([loop(top), ring(0.0005, top), ring(0.002, z => top(z) - 0.002), ring(0.002, z => mix(top(z), under(z), 0.8)), ring(0.0005, under), loop(under)]) }]
}

// ---- Styles. heel is how far the heel stands above the ball of the foot, sole how thick the sole is below that, and back how thick it is
// on its way to the heel. base is a slab with a block below the heel, or a wedge that goes down to the floor. block is { front, small,
// curve }: how far forward it reaches, how wide its foot is, and how soon it narrows. open is the edge of the upper, from rings of the
// last, where 0 is the ankle and 10 the toe, to how far down the side it starts: 0 closes over the instep and 0.5 is below.
// lugs cuts notches into the edge of a thick sole, as deep as it says. rands are strips round the edge, { up, high, texture, from, to, by }.
// foxing is how far the side of a rubber sole comes up over the cloth. On top go bow, flowers, pearls, eyelets, stitch and patch, from trimming.js.
// Then there are bands, { v, wide, skew, from, to }, and thongs, ribbons by way of [angle, ring]. shaft goes up the leg, where 1 is the ankle,
// 0.5 the knee and 0 the hip, and hoops go round it there, { t, side, front, wide }, further up on one side or in front
const LOW = [[1.6, 0.5], [2, 0.35], [3, 0.275], [4, 0.265], [5, 0.24], [6, 0.15], [6.7, 0]], SLIP = [[1.1, 0.5], [1.6, 0.36], [2.5, 0.28], [3.5, 0.2], [4.5, 0.1], [5, 0]], LACED = [[0.8, 0.5], [1.3, 0.34], [2, 0.2], [2.5, 0.09], [4.6, 0.04], [5, 0]]
const SMALL = { front: -0.02, small: 0.26, curve: 0.55 }, STACK = { front: 0.012, small: 0.94, curve: 1 }, sole = 0.007
const ROUND = [[1.3, 0.5], [1.8, 0.34], [2.6, 0.27], [4, 0.255], [5, 0.22], [5.8, 0.14], [6.3, 0]], KEDS = [[1.1, 0.5], [1.5, 0.35], [2.2, 0.2], [2.6, 0.085], [5.6, 0.06], [6.3, 0]]
const CANVAS = { under: 'gum_cream', sole: 0.013, back: 0.013, heel: 0.005, welt: 0.002, base: 'wedge', cap: 7.5, caps: 'gum_white', eyelets: true, lacing: 'gum_cream', stitch: { texture: 'gum_white', edge: 0.018, facing: true }, rands: [{ up: 0.0115, high: 0.0016, texture: 'gum_black', by: 0.0043 }, { up: -0.001, high: 0.002, texture: 'gum_black', by: 0.0043 }, { up: 0.0098, high: 0.0105, texture: 'gum_diamond', from: 0.135, by: 0.0048 }], foxing: 0.011 }
const oxford = { texture: 'calf_black', under: 'calf_black', heel: 0.018, sole: 0.01, welt: 0.003, block: STACK, open: LACED, laces: [2.5, 4.6, 5], tongue: true, cap: 8, foot: 'sock_black', bound: 0.02 }
const ankle = { hoops: [0.93], clasp: true }, buckled = (v, wide, more) => ({ v, wide, from: -0.31, to: 0.31, buckle: true, ...more })
export const SHOES = {
  // Formal
  oxford, brogue: { ...oxford, texture: 'calf_brown', under: 'calf_brown', foot: 'sock_grey', studs: true, caps: 'calf_tan' }, loafer: { ...oxford, texture: 'calf_brown', foot: null, open: SLIP, laces: null, tongue: false, cap: null, saddle: 5.7 }, monk_strap: { ...oxford, texture: 'calf_tan', laces: null, tongue: true, bands: [buckled(3.6, 0.026)] },
  // Flat
  ballet_flat: { texture: 'satin_gold', under: 'leather_tan', sole: 0.005, heel: 0.003, open: LOW, bow: 6.75, bound: 0.016 }, mary_jane: { texture: 'patent_black', sole, heel: 0.016, block: STACK, open: LOW, bands: [{ v: 3.9, wide: 0.013, from: -0.28, to: 0.28, buckle: true }], bound: 0.016 }, slipper: { texture: 'velvet_red', under: 'suede', sole: 0.006, heel: 0.002, open: [[4.9, 0.5], [5, 0.2], [5.4, 0.08], [5.8, 0]], bound: 0.02 },
  // With a heel
  kitten_heel: { texture: 'calf_tan', heel: 0.04, sole: 0.006, block: { ...SMALL, small: 0.34 }, open: LOW, bound: 0.014 }, pump: { texture: 'calf_black', under: 'velvet_red', heel: 0.07, sole: 0.006, block: { ...SMALL, small: 0.3 }, open: LOW }, stiletto: { texture: 'patent_red', under: 'calf_black', heel: 0.1, sole: 0.006, block: { front: -0.03, small: 0.17, curve: 0.4 }, open: LOW },
  block_heel: { texture: 'suede', heel: 0.06, sole: 0.007, block: { front: -0.008, small: 0.86, curve: 1 }, open: LOW, ...ankle }, slingback: { texture: 'calf_cream', under: 'calf_tan', heel: 0.05, sole: 0.006, block: SMALL, open: [[4.2, 0.5], [4.6, 0.36], [5.4, 0.24], [6, 0.14], [6.7, 0]], thongs: [{ wide: 0.009, path: [[-0.33, 4.7], [-0.34, 3.2], [-0.42, 1.7], [-0.5, 1.3], [-0.58, 1.7], [-0.66, 3.2], [-0.67, 4.7]] }] },
  platform: { texture: 'patent_black', heel: 0.085, sole: 0.035, back: 0.012, block: { front: -0.012, small: 0.72, curve: 0.8 }, open: LOW, ...ankle }, heel_sandal: { texture: 'satin_gold', under: 'calf_tan', heel: 0.08, sole: 0.007, block: SMALL, bare: true, counter: true, bands: [{ v: 6.3, wide: 0.013, from: -0.3, to: 0.3 }], ...ankle },
  // Sandals
  sandal: { texture: 'leather_brown', under: 'leather_tan', sole: 0.012, heel: 0.004, bare: true, bands: [{ v: 6, wide: 0.02, from: -0.31, to: 0.31 }, { v: 3.9, wide: 0.016, from: -0.31, to: 0.31 }], ...ankle, counter: true }, flip_flop: { texture: 'rubber', under: 'foam_dense', sole: 0.014, heel: 0.004, bare: true, thongs: [{ wide: 0.012, path: [[0.055, 6.9], [0.1, 6.2], [0.2, 5.2], [0.31, 4.2]] }, { wide: 0.012, path: [[0.055, 6.9], [-0.01, 6.2], [-0.14, 5.2], [-0.31, 4.2]] }] },
  footbed: { texture: 'leather_brown', under: 'cork', sole: 0.024, heel: 0.005, welt: 0.004, bare: true, tread: 'rubber', bands: [buckled(6.1, 0.034, { skew: -0.5 }), buckled(4.3, 0.032, { skew: 0.4 })] }, gladiator: { texture: 'leather_tan', under: 'leather_brown', sole: 0.01, heel: 0.003, bare: true, counter: true, bands: [{ v: 6.4, wide: 0.012, from: -0.31, to: 0.31 }, { v: 5.2, wide: 0.012, from: -0.31, to: 0.31 }, { v: 3.9, wide: 0.012, from: -0.31, to: 0.31 }], thongs: [{ wide: 0.011, path: [[0, 6.9], [0, 5], [0, 3], [0, 0.4]] }], hoops: [0.93, 0.89, 0.82, 0.76] },
  wedge_sandal: { texture: 'linen_natural', under: 'rope_coil', heel: 0.07, sole: 0.026, base: 'wedge', bare: true, counter: true, bands: [{ v: 6.1, wide: 0.034, from: -0.31, to: 0.31 }], ...ankle }, espadrille: { texture: 'cotton_red', under: 'rope_coil', heel: 0.004, sole: 0.02, base: 'wedge', open: SLIP, bound: 0.014 }, flatform: { texture: 'cotton_white', under: 'cork', heel: 0.012, sole: 0.045, base: 'wedge', bare: true, bands: [buckled(6, 0.036)], ...ankle, counter: true },
  // Boots
  boot_chelsea: { texture: 'calf_brown', heel: 0.022, sole: 0.01, welt: 0.002, block: STACK, shaft: { top: 0.86, loose: 0.004 }, gusset: 'webbing' }, boot_laced: { texture: 'leather_tan', under: 'rubber', heel: 0.022, sole: 0.016, welt: 0.004, block: STACK, shaft: { top: 0.8, loose: 0.005 }, laces: [0, 4.6, 8], cap: 8 }, boot_ankle: { texture: 'suede', under: 'leather_black', heel: 0.065, sole: 0.007, block: { front: -0.004, small: 0.7, curve: 0.9 }, shaft: { top: 0.87, loose: 0.005 } },
  boot_cowboy: { texture: 'leather_tan', under: 'leather_brown', heel: 0.04, sole: 0.009, welt: 0.003, block: { front: 0.004, small: 0.72, curve: 0.9 }, shaft: { top: 0.68, loose: 0.011, dip: 0.02 }, cap: 8 }, boot_knee: { texture: 'calf_black', heel: 0.07, sole: 0.007, block: { ...SMALL, small: 0.34 }, shaft: { top: 0.56, loose: 0.005 } }, boot_riding: { texture: 'calf_black', under: 'calf_brown', heel: 0.024, sole: 0.01, block: STACK, shaft: { top: 0.57, loose: 0.006, cuff: 'calf_brown' } },
  wellington: { texture: 'rubber', under: 'rubber', heel: 0.02, sole: 0.014, welt: 0.004, block: STACK, shaft: { top: 0.64, loose: 0.014 }, bound: 0.02 },
  // Mary janes, from school shoes to ones with a sole like a tyre
  mary_jane_chunky: { texture: 'patent_black', under: 'gum_black', sole: 0.021, back: 0.016, heel: 0.016, welt: 0.004, lugs: 0.008, block: { front: 0.016, small: 1, curve: 1 }, open: ROUND, bands: [{ v: 3.4, wide: 0.014, from: -0.29, to: 0.29, clip: { shape: 'heart', high: 0.0105 } }], rands: [{ up: 0.0035, high: 0.0028, texture: 'gold_hammered', to: 0.03, by: 0.0032 }], bound: 0.012, foot: 'frilly' },
  mary_jane_block: { texture: 'patent_black', under: 'calf_black', sole: 0.009, heel: 0.045, welt: 0.004, block: { front: 0.01, small: 1.06, curve: 1 }, stacked: 'gum_black', open: ROUND, bands: [{ v: 3.4, wide: 0.011, from: -0.29, to: 0.29, clip: { shape: 'square', high: 0.0085, metal: 'metal_brushed' } }], bound: 0.012, foot: 'ankle' },
  mary_jane_bow: { texture: 'calf_black', under: 'gum_black', sole: 0.046, back: 0.026, heel: 0.034, welt: 0.005, lugs: 0.009, block: { front: 0.004, small: 0.98, curve: 1 }, open: ROUND, thongs: [{ wide: 0.011, path: [[0.27, 3.5], [0.2, 2], [0.1, 0.7], [0.02, -0.35]] }, { wide: 0.011, path: [[-0.27, 3.5], [-0.2, 2], [-0.1, 0.7], [-0.02, -0.35]], clip: 0.3 }], hoops: [{ t: 0.935, wide: 0.011 }], clasp: { shape: 'square', high: 0.0075, metal: 'metal_brushed' }, bow: { on: 'hoop', wide: 0.031, tails: false }, rands: [{ up: 0.001, high: 0.002, texture: 'calf_black', by: 0.007 }], bound: 0.012, foot: 'folded' },
  mary_jane_pearl: { texture: 'calf_cream', under: 'gum_cream', sole: 0.028, back: 0.02, heel: 0.036, welt: 0.005, lugs: 0.008, block: { front: 0.008, small: 1, curve: 1 }, open: ROUND, bow: { v: 6.5, wide: 0.03 }, stacked: 'gum_cream', pearls: { t: 0.965, front: -0.014, r: 0.0036 }, tab: true, rands: [{ up: 0.001, high: 0.0025, texture: 'calf_cream', by: 0.0068 }], stitch: { texture: 'gum_white', edge: 0.018 }, bound: 0.01 },
  mary_jane_flower: { texture: 'calf_pink', under: 'calf_tan', sole: 0.007, heel: 0.024, welt: 0.001, block: { front: -0.004, small: 0.9, curve: 1 }, stacked: 'calf_pink', open: [[1.2, 0.5], [1.7, 0.33], [2.5, 0.34], [3.3, 0.42], [4, 0.49], [4.8, 0.49], [5.4, 0.3], [6, 0.13], [6.4, 0]], flowers: { v: 6.9, texture: 'petal_pink' }, hoops: [{ t: 0.945, side: 0.013, front: 0.004, wide: 0.009 }, { t: 0.95, side: -0.013, front: 0.004, wide: 0.009 }], thongs: [{ wide: 0.009, path: [[0.36, 2], [0.3, 1.2], [0.18, 0.5], [0.04, 0.1], [-0.12, -0.15]] }, { wide: 0.009, path: [[-0.36, 2], [-0.3, 1.2], [-0.18, 0.5], [-0.04, 0.1], [0.12, -0.15]] }], clasp: { shape: 'oval', high: 0.0085 }, bound: 0.01 },
  mary_jane_double: { texture: 'patent_red', under: 'gum_black', sole: 0.01, heel: 0.02, welt: 0.002, block: STACK, open: ROUND, bands: [{ v: 4.4, wide: 0.01, from: -0.29, to: 0.29, clip: { high: 0.007 } }, { v: 2.8, wide: 0.01, from: -0.29, to: 0.29, clip: { high: 0.007 } }], bound: 0.012 }, mary_jane_heel: { texture: 'patent_black', under: 'velvet_red', heel: 0.075, sole: 0.008, block: { ...SMALL, small: 0.36 }, open: ROUND, bands: [{ v: 3.6, wide: 0.01, from: -0.29, to: 0.29, clip: { high: 0.0075 } }], bound: 0.01 },
  mary_jane_bar: { texture: 'calf_tan', under: 'calf_brown', sole: 0.008, heel: 0.03, block: { front: 0, small: 0.84, curve: 1 }, open: ROUND, bands: [{ v: 2.9, wide: 0.011, from: -0.29, to: 0.29, clip: { high: 0.008 } }], thongs: [{ wide: 0.013, path: [[0, 6.6], [0, 5.4], [0, 4.2], [0, 2.8]] }], bound: 0.012 },
  // Canvas and rubber
  sneaker_low: { ...CANVAS, texture: 'canvas_navy', open: KEDS, laces: [2.5, 6, 6], tongue: 'canvas_navy', foot: 'footie' }, sneaker_high: { ...CANVAS, texture: 'canvas_black', under: 'gum_white', shaft: { top: 0.865, loose: 0.006, dip: -0.012 }, laces: [1.6, 6, 5], tongue: 'canvas_black', patch: 'patch_moon', vents: true },
  sneaker_slip: { ...CANVAS, texture: 'canvas_red', under: 'gum_white', cap: null, eyelets: false, lacing: null, open: SLIP }, sneaker_platform: { ...CANVAS, texture: 'canvas_white', under: 'gum_white', sole: 0.04, back: 0.036, heel: 0.008, open: KEDS, laces: [2.5, 6, 6], tongue: 'canvas_white', foot: 'footie' },
  // More to dress up in
  ballet_ribbon: { texture: 'satin_rose', under: 'calf_tan', sole: 0.004, heel: 0.001, open: LOW, bound: 0.014, hoops: [{ t: 0.935, side: 0.016, wide: 0.011 }, { t: 0.93, side: -0.016, wide: 0.011 }, { t: 0.88, side: 0.014, wide: 0.011 }, { t: 0.875, side: -0.014, wide: 0.011 }, { t: 0.845, wide: 0.011 }], thongs: [{ wide: 0.011, path: [[0.3, 3], [0.2, 1.8], [0.05, 0.6], [-0.1, -0.2]] }, { wide: 0.011, path: [[-0.3, 3], [-0.2, 1.8], [-0.05, 0.6], [0.1, -0.2]] }], bow: { on: 'hoop', at: -1, wide: 0.02 } },
  mule: { texture: 'satin_emerald', under: 'calf_black', heel: 0.06, sole: 0.007, block: { ...SMALL, small: 0.34 }, open: [[5.1, 0.5], [5.2, 0.24], [5.6, 0.1], [6, 0]], bound: 0.01, bow: { v: 6.4, wide: 0.022, tails: false } }, boot_platform: { texture: 'patent_black', under: 'gum_black', heel: 0.05, sole: 0.045, back: 0.028, welt: 0.005, lugs: 0.009, block: { front: 0.006, small: 0.98, curve: 1 }, shaft: { top: 0.76, loose: 0.006 }, laces: [0, 4.8, 8] }, boot_thigh: { texture: 'suede', under: 'calf_black', heel: 0.08, sole: 0.008, block: { ...SMALL, small: 0.4 }, shaft: { top: 0.3, loose: 0.005 } },
  // What peasants have
  turnshoe: { texture: 'suede', under: 'leather_brown', heel: 0.001, sole: 0.005, open: LACED, laces: [2.6, 4.2, 2], tongue: true, foot: 'linen_natural' }, clog: { texture: 'wood_hinoki', under: 'wood_hinoki', heel: 0.018, sole: 0.026, back: 0.02, welt: 0.005, block: STACK, open: [[1.4, 0.5], [2, 0.34], [3, 0.27], [4, 0.22], [5, 0.14], [5.8, 0]], foot: 'wool_grey', thick: 0.006, point: 0.02 },
  foot_wraps: { texture: 'burlap', under: 'burlap', sole: 0.004, heel: 0, shaft: { top: 0.84, loose: 0.005 }, bands: [{ v: 6.2, wide: 0.02, skew: 1.4, full: true }, { v: 4.9, wide: 0.02, skew: -1.4, full: true }, { v: 3, wide: 0.02, skew: 1, full: true }], binding: 'homespun_brown', hoops: [0.96, 0.9, 0.85], crossed: true },
}
// A style, and what it is made of after a colon: pump:satin_gold. Anything else is a texture for the plain shoe
export const shoeOf = name => {
  const [style, texture] = String(name).split(':'), made = SHOES[style]
  return made ? { ...made, style, ...(texture && { texture }) } : null
}

// What a shoe does to whoever wears it: rise is how much higher the ankle is, ahead how much nearer the ball comes to it, lift how much
// higher that is, and flex how many degrees it gives there. A thick sole hardly does
export const stands = name => {
  if (/^skin_/.test(name)) return { rise: -SOLE, ahead: 0, lift: -0.008, flex: 60 }
  const made = shoeOf(name)
  if (!made) return null
  const { rise, ahead, lift } = lastOf(made)
  // Degrees of forefoot flex and half-width of the bend zone in metres.
  // Overrides belong to the shoe construction, independent of the dye.
  const rigid = made.base === 'wedge' && !made.rands || /^(wood|metal)_/.test(made.tread ?? made.under ?? made.texture)
  const thickness = (made.sole ?? .015) + .4*(made.lugs ?? 0)
  const capacity = rigid ? 3 : clamp(46 - thickness*1030 - (made.heel ?? 0)*120,5,42)
  const flex = clamp(made.flex ?? capacity,0,60)
  return { rise, ahead, lift, flex, bendZone: .019+.012*flex/42 }
}
const bendOf = made => ({ heel: made.heel ?? 0, sole: made.sole ?? 0.015 })
// What can be seen of the foot in it, for footSkin: how it is bent, whether the toes show, and the sock. In a boot
// the leg ends at hide, some way below the top of it
export const showing = name => {
  const made = shoeOf(name)
  if (!made) return { bend: null, toes: false }
  return { bend: bendOf(made), toes: Boolean(made.bare), ...(made.shaft && { hide: Math.min(0.94, made.shaft.top + 0.06) }) }
}

const through = (points, v, at = 1) => {
  const i = points.findIndex(([x]) => x > v)
  if (i <= 0) return points.at(i ? -1 : 0)[at]
  const [a, b] = [points[i - 1], points[i]]
  return mix(a[at], b[at], (v - a[0]) / (b[0] - a[0]))
}
// leg is { at, to, r }: the hip, the ankle, and how thick the leg is along it. The foot itself is in foot.js
export function footwear(name, { at = [0, 0, 0], size = 1, k = 1, leg, n = 'r', tile = 0.2 } = {}) {
  const made = shoeOf(name), { texture, under = texture, heel = 0, sole: thick = 0.015, back = Math.min(thick, 0.007), welt = 0, base, block, open, bands = [], thongs = [], shaft, bare } = made, opened = bare || open, { put: bend } = lastOf(made), bent = bendOf(made), legs = slimmed(leg, size), out = []
  const place = p => add(at, times(p, size)), put = p => place(bend(p)), sheet = (texture, rows, extra) => ({ shape: 'sheet', texture, at: [0, 0, 0], tile, double: true, rows: k > 0 ? rows.map(row => [...row].reverse()) : rows, ...extra })
  // The last itself. a goes once round, from the instep by the side of the big toe to the sole and back
  const on = (a, v, rings = RINGS) => {
    const t = clamp(v, 0, rings.length - 1) / (rings.length - 1), [tz, ty, bz, by, wide, lean] = smooth(rings, t), flat = clamp((t * (rings === RINGS ? 1 : 0.8) - 0.2) * 3, 0, 1), turn = a * TAU, s = Math.sin(turn), c = Math.cos(turn), low = (1 - Math.sign(c) * Math.abs(c) ** mix(1, c < 0 ? 0.55 : 0.95, flat)) / 2, side = Math.sign(s) * Math.abs(s) ** mix(1, c < 0 ? 0.62 : 0.9, flat), up = Math.max(0, -v) * 0.034
    const tip = made.point ? Math.max(0, v - 8) / 2 * made.point : 0
    return [-k * side * wide - k * lean, mix(ty, by, low) + up + tip, mix(tz, bz, low) + tip * 0.8]
  }
  // The same, a little off its surface
  const off = (a, v, by, rings) => {
    const p = on(a, v, rings), e = 0.004, u = sub(on(a + e, v, rings), on(a - e, v, rings)), w = sub(on(a, Math.min(v + 0.05, 9.9), rings), on(a, Math.min(v, 9.85) - 0.05, rings)), normal = cross(u, w), long = Math.hypot(...normal)
    if (long < 1e-9) return p
    const sign = k < 0 ? -1 : 1, out = times(normal, sign / long), at = t => add(p, times(out, t))
    // Straps lie on the foot itself, and an upper gives way where the foot needs more room
    let d = by
    for (const _ of list(bare ? 5 : 3)) {
      const [x, y, z] = at(d), room = nearFoot([-k * x, y, z], bare, bent) - by
      d = clamp(bare ? d - room : Math.max(d, d - room), -0.02, bare ? 0.034 : 0.02)
    }
    const n = times(out, d)
    return [p[0] + n[0], p[1] + (p[1] < 0.02 ? Math.max(0, n[1]) : n[1]), p[2] + n[2]]
  }
  // A place on it, to put something on
  const spot = (a, v, by) => frameOn(put(off(a, v, by)), put(off(a - 0.02, v, by)), put(off(a, v - 0.2, by)), size, put(off(a, v, by - 0.01)))
  const edge = v => (open ? through(open, v) : 0), start = open ? open[0][0] : 0, wall = made.thick ?? 0.0012
  const patch = (texture, v0, v1, from, to, by, { rows = 6, cols = 10, skew = 0, ...extra } = {}) => sheet(texture, list(rows + 1).map(j => list(cols + 1).map(i => {
    const a = mix(from, to, i / cols), v = mix(v0, v1, j / rows)
    return put(off(a, v + skew * (Math.abs(a) < 0.5 ? a * 4 : 0), by))
  })), extra)
  const upper = !bare && !shaft
  if (upper) {
    const rows = list(25).map(j => start + (10 - start) * (j / 24) ** (open ? 1.15 : 1))
    const shell = by => [...rows.map(v => list(23).map(i => put(off(mix(edge(v), 1 - edge(v), i / 22), v, by)))), list(23).map(() => put(add(on(0.25, 10), [0, 0, by])))]
    out.push(sheet(texture, shell(wall)))
    if (made.thick) out.push(sheet(texture, shell(0.0004)), ...[0, 1].map(side => sheet(texture, rows.map(v => [0.0004, wall].map(by => put(off(side ? 1 - edge(v) : edge(v), v, by)))))))
    if (made.bound) out.push(...[0, 1].map(side => sheet(made.caps ?? texture, rows.filter(v => v <= open.at(-1)[0] + 0.3).map(v => list(3).map(i => {
      const a = Math.min(0.5, edge(v) + (i / 2) * made.bound)
      return put(off(side ? 1 - a : a, v, wall + (i === 1 ? 0.0016 : 0.0002)))
    })), { tile: 0.1 })))
  }
  // Up the leg. The rings go from round the leg to the ones of the last
  if (shaft) {
    const { top, loose = 0.005, dip = 0, cuff } = shaft, long = Math.hypot(...sub(leg.to, leg.at)), way = unit(sub(leg.to, leg.at)), ring = (t, grown, r = leg.r(t)) => list(25).map(i => {
      const a = (i / 24) * TAU, c = add(leg.at, times(way, long * t)), low = dip * size * (Math.abs(Math.cos(a)) - 0.5)
      return add(c, [-k * Math.sin(a) * (r + grown), -low, Math.cos(a) * (r + grown)])
    })
    const ankleAt = 0.94, higher = list(9).map(j => ring(mix(top, ankleAt, j / 8), loose * size * (1 - (j / 8) * 0.4))), end = leg.r(ankleAt) + loose * 0.6 * size
    const lower = list(21).map(j => {
      const v = 0.35 + (9.65 * j) / 20, wide = clamp(1 - (v - 0.35) / 2.6, 0, 1), grown = Math.max(0, end / size - 0.0345) * wide * wide * (3 - 2 * wide)
      return list(25).map(i => put(off(i / 24, v, wall + grown)))
    })
    const rows = [...higher, ...lower], bones = { axis: 'y', stops: [[`foot_${n}`, leg.to[1] + 0.005 * size], [`shin_${n}`, leg.to[1] + 0.06 * size]] }, upward = (texture, rows, extra) => ({ ...sheet(texture, rows, extra), follow: bones, bone: `shin_${n}` })
    out.push(upward(texture, rows), upward(cuff ?? texture, [higher[0], ring(top, (loose + 0.0025) * size), ring(top + (cuff ? 0.06 : 0.012), (loose + 0.0025) * size), ring(top + (cuff ? 0.062 : 0.014), loose * 0.9 * size)]))
    if (made.gusset) out.push(...[0, 1].map(side => upward(made.gusset, [...list(6).map(j => ring(mix(top + 0.012, 0.94, j / 5), (loose + 0.0012) * size).slice(side ? 4 : 16, side ? 9 : 21)), ...lower.slice(0, 2).map(row => row.slice(side ? 4 : 16, side ? 9 : 21).map((p, i, all) => add(p, times(unit(sub(p, add(leg.to, [0, p[1] - leg.to[1], 0]))), 0.0012 * size))))])))
    if (made.laces && !made.eyelets) out.push(...list(Math.round((0.93 - top) / 0.018)).map(j => {
      const row = ring(top + 0.012 + j * 0.018, (loose + 0.003) * size)
      return { ...limb('cotton_white', row[j % 2 ? 1 : 23], row[j % 2 ? 23 : 1], 0.0021 * size, 0.0021 * size, { sides: 5, tile: 0.05 }), bone: `shin_${n}` }
    }))
  }
  const hoops = (made.hoops ?? []).map((h, j) => ({ side: made.crossed ? 0.014 * (j % 2 ? 1 : -1) : 0, front: 0, wide: 0.012, ...(typeof h === 'number' ? { t: h } : h) })), snug = 0.0022
  const onLeg = ({ t, side = 0, front = 0 }, a, up, grown) => {
    const c = add(leg.at, times(sub(leg.to, leg.at), t)), y = c[1] + (Math.sin(a) * side + Math.cos(a) * front + up) * size, at = (y - leg.at[1]) / (leg.to[1] - leg.at[1]), r = (shaft ? leg.r(at) + shaft.loose * size : legs(at)) + grown * size
    return [c[0] + k * Math.sin(a) * r, y, c[2] + Math.cos(a) * r]
  }
  for (const h of hoops) out.push({ ...sheet(made.binding ?? texture, [[0.5, snug - 0.0016], [0.5, snug], [-0.5, snug], [-0.5, snug - 0.0016]].map(([v, g]) => list(25).map(i => onLeg(h, -(i / 24) * TAU, h.wide * v, g))), { tile: 0.1 }), bone: `shin_${n}` })
  const ofLeg = parts => parts.map(p => ({ ...p, bone: `shin_${n}` })), legSpot = (h, a, grown = snug) => frameOn(onLeg(h, a, 0, grown), onLeg(h, a + 0.1 * k, 0, grown), onLeg(h, a, 0.01, grown), size, onLeg(h, a, 0, grown - 0.01))
  if (made.clasp) out.push(...ofLeg(buckle(legSpot(hoops[0], 1.25), { high: 0.0085, ...(made.clasp === true ? {} : made.clasp) })))
  if (made.pearls) {
    const { t, front, r } = made.pearls, line = { t, front }, count = Math.round((TAU * (legs(t) / size + 0.011)) / (r * 2.05)), at = i => onLeg(line, (i / count) * TAU + 0.25, 0, 0.0105), shut = Math.round(count * 0.33)
    out.push(...ofLeg([...pearls(list(count).filter(i => i !== shut).map(at), r * size), ball('gold_hammered', r * 0.8 * size, at(shut), { sides: 6, rings: 4, stretch: [0.7, 0.7, 1.3], tile: 0.05 }), ...chain(add(at(shut), [k * 0.004 * size, 0, 0]), 0.03, size)]))
    if (made.tab) {
      const top = onLeg(line, Math.PI, 0.004, 0.014), low = put(off(0.5, 1.5, wall + 0.001))
      out.push(sheet(texture, list(6).map(j => [-1, 1].map(s => add(low.map((v, i) => mix(v, top[i], j / 5)), [s * 0.0065 * size, 0, -Math.sin((j / 5) * Math.PI) * 0.002 * size])))))
    }
  }
  if (made.tongue && !shaft) out.push(patch(made.tongue === true ? texture : made.tongue, made.eyelets ? 0.75 : 0.3, made.eyelets ? 6.4 : 5, -0.1, 0.1, 0.0003, { rows: 8, cols: 4 }))
  if (made.tongue && shaft) out.push({ ...sheet(texture, list(7).map(j => list(7).map(i => {
    const a = (i / 6 - 0.5) * 1.05, t = mix(0.93, shaft.top - 0.03, j / 6), c = add(leg.at, times(sub(leg.to, leg.at), t)), r = leg.r(t) + (shaft.loose + 0.0024 + 0.011 * Math.max(0, j / 6 - 0.45)) * size
    return add(c, [k * Math.sin(a) * r, -0.005 * size * (i / 3 - 1) ** 2, Math.cos(a) * r])
  }))), bone: `shin_${n}` })
  if (made.cap) out.push(patch(made.caps ?? texture, made.cap - 0.1, 9.95, 0, 1, wall + 0.0014, { cols: 22 }))
  if (made.studs) out.push(...list(7).map(i => ball('leather_black', 0.0016 * size, put(off(-0.21 + i * 0.07, 7.75, wall + 0.0016)), { sides: 5, rings: 3 })))
  if (made.saddle) out.push(patch(texture, made.saddle - 0.5, made.saddle + 0.5, -0.29, 0.29, wall + 0.0018), patch(under, made.saddle - 0.12, made.saddle + 0.12, -0.06, 0.06, wall + 0.0026, { rows: 1, cols: 4 }))
  if (made.laces) {
    const [from, to, count] = made.laces, by = wall + 0.0022, wide = made.eyelets ? 0.125 : 0.1, flat = made.lacing
    for (const i of list(count)) {
      const v = mix(from, to, i / (count - 1)), step = (to - from) / (count - 1), middle = put(off(0, v + step * 0.4, by + 0.002))
      if (made.eyelets) out.push(...[-1, 1].flatMap(s => eyelet(spot(s * wide, v, wall + 0.0004))))
      if (flat) for (const s of [-1, 1]) out.push(ribbon(flat, list(6).map(j => spot(mix(s * wide, -s * wide, j / 5), v - (i ? (step * j) / 5 : 0), by + Math.sin((j / 5) * Math.PI) * 0.0016 + (s > 0 ? 0.0006 : 0))), 0.0062 * size))
      else out.push(...[0.1, -0.1].map(a => limb('cotton_white', put(off(a, v, by)), middle, 0.0019 * size, 0.0019 * size, { sides: 5, tile: 0.05 })))
    }
    const knot = (s, v, by) => put(off(s, v, by))
    if (!shaft) out.push(...(flat ? bow(spot(0, from - 0.15, 0.0045), flat, { wide: 0.021 }) : [-1, 1].flatMap(s => [[knot(0, from, 0.005), knot(s * 0.09, from + 0.3, 0.009)], [knot(s * 0.09, from + 0.3, 0.009), knot(s * 0.02, from + 0.5, 0.005)]].map(([a, b]) => limb('cotton_white', a, b, 0.002 * size, 0.002 * size, { sides: 5, tile: 0.05 })))))
  }
  if (made.bow) {
    const { v, on: where, at = 0, ...how } = typeof made.bow === 'number' ? { v: made.bow, wide: 0.016, tails: false } : made.bow
    out.push(...(where ? ofLeg(bow(legSpot(hoops.at(at), 0), made.binding ?? texture, how)) : bow(spot(0, v, wall + 0.0008), texture, how)))
  }
  if (made.flowers) out.push(...flowers(spot(0, made.flowers.v, wall + 0.001), made.flowers.texture))
  if (made.stitch) {
    const { texture: thread, edge: from, facing } = made.stitch, sew = path => out.push(...stitches(thread, path.map(([a, v]) => put(off(a, v, wall + 0.0005))), {}, size)), walk = (a, b, at) => list(21).map(i => at(mix(a, b, i / 20)))
    for (const s of [-1, 1]) {
      if (open) sew(walk(open[0][0] + 0.12, facing ? 2.2 : open.at(-1)[0], v => [s * Math.min(0.5, edge(v) + from), v]))
      if (facing && made.laces) for (const more of [0, 0.02]) sew(walk(shaft ? 0.3 : 2, (made.cap ?? 8) - 0.3, v => [s * (0.17 + more - 0.07 * clamp((v - 5.4) / 1.8, 0, 1) ** 2), v]))
    }
  }
  // Eyelets and laces go on up the front of the leg, and so does the seam beside them
  if (shaft && made.eyelets) {
    const count = Math.round((0.965 - shaft.top) / 0.024), rows = list(count).map(i => ({ t: 0.957 - i * 0.024 }))
    for (const [i, h] of rows.entries()) {
      const next = rows[i + 1]
      for (const s of [-1, 1]) {
        out.push(...ofLeg(eyelet(legSpot(h, s * 0.62, 0.0006))))
        out.push(...ofLeg([ribbon(made.lacing, list(6).map(j => legSpot({ t: next ? mix(h.t, next.t, j / 5) : h.t }, s * mix(0.62, -0.62, j / 5), 0.003 + (s > 0 ? 0.0006 : 0))), 0.0062 * size)]))
      }
    }
    for (const s of [-1, 1]) for (const a of [0.86, 0.95]) out.push(...ofLeg(stitches(made.stitch.texture, list(9).map(j => onLeg({ t: mix(0.965, shaft.top + 0.016, j / 8) }, s * a, 0, 0.0005)), {}, size)))
    out.push(...ofLeg(bow(legSpot({ t: rows.at(-1).t - 0.008 }, 0, 0.005), made.lacing, { wide: 0.021 })))
  }
  // A patch on the inner side of the ankle, and two holes for air below it
  if (made.patch) {
    const f = legSpot({ t: 0.938 }, -1.75, 0.0022)
    out.push({ ...sheet(made.patch, list(7).map(j => list(7).map(i => {
      const x = (i / 6 - 0.5) * 0.041, y = (0.5 - j / 6) * 0.041
      return framed(f, [x, y, -x * x * 13])
    })), { crop: [0, 0, 1, 1] }), bone: `shin_${n}` })
  }
  if (made.vents) out.push(...[3.1, 4.4].flatMap(v => eyelet(spot(0.31, v, wall + 0.0004))))
  // Straps. Width is in metres and the rings lie about 22 millimetres apart on top
  const onto = bare ? 0.0016 : wall + 0.0016
  for (const { v, wide, skew = 0, from = -0.5, to = 0.5, full, buckle: plain, clip } of bands) {
    const half = wide / 0.044 / (v < 1 ? 1.5 : 1), cloth = made.binding ?? texture, ends = full ? [-0.5, 0.5] : [from, to]
    for (const by of [onto, onto + 0.0016]) out.push(sheet(cloth, list(3).map(j => list(21).map(i => {
      const a = mix(...ends, i / 20)
      return put(off(a, v + (j - 1) * half + skew * Math.sin(a * TAU), by))
    })), { tile: 0.12 }))
    if (plain || clip) out.push(...buckle(spot(-0.185, v + skew * Math.sin(-0.185 * TAU), onto + 0.002), { high: wide * 0.62, ...clip }))
  }
  for (const { wide, path, clip } of thongs) {
    const line = list(17).map(i => smooth(path, i / 16)), spots = line.map(([a, v]) => off(a, v, onto + 0.0012))
    out.push(sheet(texture, spots.map((p, i) => {
      const [a, v] = line[i], way = unit(sub(spots[Math.min(16, i + 1)], spots[Math.max(0, i - 1)])), up = unit(sub(off(a, v, 0.01), on(a, v))), side = times(unit(cross(way, up)), wide / 2)
      return [add(p, side), add(p, times(up, 0.0012)), sub(p, side)].map(put)
    }), { tile: 0.1 }))
    if (clip) out.push(...buckle(spot(...smooth(path, clip), onto + 0.003), { high: wide * 0.66, metal: 'metal_brushed' }))
  }
  // Round the back of the heel, for what has nothing else there
  if (made.counter) for (const by of [onto, onto + 0.0014]) out.push(sheet(texture, list(8).map(j => list(13).map(i => {
    const v = 1 + j * 0.33, reach = 0.06 + j * 0.012
    return put(off(mix(0.5 - reach, 0.5 + reach, i / 12), v, by))
  })), { tile: 0.12 }))

  // The sole. Its edge is followed round, and goes down by how thick it is there, or to the floor
  const line = list(31).map(i => smooth(OUTLINE, i / 30)), rim = [...line.map(([z, o]) => [o, z]), ...[...line].reverse().map(([z, , i]) => [-i, z])], loop = [...rim, rim[0]], grow = ([x, z], by) => [k * x * (1 + by / 0.04), z + Math.sign(z - 0.066) * by * Math.min(1, Math.abs(z - 0.066) / 0.1)]
  const toe = z => 0.011 * clamp((z - 0.12) / 0.076, 0, 1) ** 2 + (made.point ?? 0) * clamp((z - 0.145) / 0.05, 0, 1) * 0.8, floor = base === 'wedge', deep = z => mix(back, thick, clamp((z - 0.06) / 0.05, 0, 1)), top = (z, by = 0) => 0.015 + toe(z) - by
  const ringed = (by, drop, down) => loop.map(([x, z]) => {
    const [gx, gz] = grow([x, z], by), p = put([gx, top(z, drop), gz])
    return down ? [p[0], at[1] + toe(z) * 0.7 * size, p[2]] : p
  }), middle = (drop, down) => loop.map(([, z]) => {
    const p = put([0, top(z, drop), z])
    return down ? [p[0], at[1] + toe(z) * 0.7 * size, p[2]] : p
  })
  const { lugs = 0 } = made, cutAt = z => lugs * clamp((z - 0.058) / 0.006, 0, 1), below = by => loop.map(([x, z]) => {
    const [gx, gz] = grow([x, z], by)
    return put([gx, top(z, deep(z) - cutAt(z)), gz])
  }), underside = loop.map(([, z]) => put([0, top(z, deep(z) - cutAt(z)), z]))
  const foot = made.tread ?? under, raised = made.foxing, sides = floor ? [middle(0), ringed(welt * 0.6, 0), ...(raised ? [ringed(welt - 0.002, -raised)] : []), ringed(welt + 0.0015, raised ? -raised : 0.002), ringed(welt + 0.0015, 0, 1), middle(0, 1)] : [middle(0), ringed(welt * 0.6, 0), ringed(welt + 0.0015, 0.0015), below(welt + 0.0015), below(welt), underside]
  out.push(sheet(under, sides, { tile: 0.12 }))
  // Lugs stand out of the sole, so that there are notches between them
  const studs = (line, count, share, shape) => pieces(line, count, share).flatMap(part => {
    const [a, b, c] = [0, 1, 2].map(i => part.map(p => shape(p, i))), ends = [0, part.length - 1].map(i => [a[i], b[i], c[i]])
    return [sheet(under, [a, b, c], { tile: 0.12 }), ...ends.map(([p, q, r]) => sheet(under, [[p, p], [q, r]], { tile: 0.12 }))]
  })
  if (lugs) {
    const front = line.filter(([z]) => z > 0.064), whole = [...front.map(([z, o]) => [o, z]), ...[...front].reverse().map(([z, , i]) => [-i, z])]
    out.push(...studs(whole, 15, 0.74, ([x, z], part) => {
      const [gx, gz] = part === 2 ? [k * x * 0.55, mix(z, 0.12, 0.3)] : grow([x, z], welt + 0.0019)
      return put([gx, top(z, deep(z) - (part ? 0 : lugs * 1.5)), gz])
    }))
  }
  for (const { up, high, texture: own, from = -1, to = 1, by } of made.rands ?? []) {
    // One round the heel starts at the toe and one round the toe at the heel, so that neither is cut in two
    const ring = to < 1 ? [...rim.slice(31), ...rim.slice(0, 31)] : loop, path = ring.filter(([, z]) => z >= from && z <= to)
    out.push(sheet(own, [[up, by - 0.004], [up, by], [up - high, by], [up - high, by - 0.004]].map(([y, g]) => path.map(([x, z]) => {
      const [gx, gz] = grow([x, z], g)
      return put([gx, top(z, -y), gz])
    })), { tile: 0.08 }))
  }
  if (made.tread) out.push(sheet(foot, [below(welt + 0.0025).map(p => add(p, [0, 0.005 * size, 0])), below(welt + 0.0028), underside.map(p => add(p, [0, -0.0004, 0]))], { tile: 0.12 }))
  if (block && !floor) {
    const { front, small, curve } = block, half = line.filter(([z]) => z < front), outline = [...half.map(([z, o]) => [o, z]), [half.at(-1)[1], front], [0, front + 0.002 * (small < 0.9 ? 0 : 1)], [-half.at(-1)[2], front], ...[...half].reverse().map(([z, , i]) => [-i, z])], closed = [...outline, outline[0]]
    const centre = put([0, top(-0.04, back), -0.045]), head = closed.map(p => {
      const [x, z] = grow(p, welt + 0.0005)
      return put([x, top(p[1], back * 0.6), z])
    }), rows = [0, 0.12, 0.28, 0.5, 0.75, 1].map(t => {
      const s = mix(1, small, t ** curve)
      return head.map(([x, y, z]) => [centre[0] + (x - centre[0]) * s, mix(y, at[1] + lugs * size, t), centre[2] + (z - centre[2]) * s])
    })
    out.push(sheet(made.stacked ?? (heel > 0.03 ? texture : under), [...rows, rows.at(-1).map(() => [centre[0], at[1] + lugs * size, centre[2]])], { tile: 0.12 }))
    if (lugs) out.push(...studs(rows.at(-1).slice(0, -1), 9, 0.72, ([x, , z], part) => [mix(centre[0], x, part === 2 ? 0.5 : 1.012), at[1] + (part ? 0 : lugs * 1.5 * size), mix(centre[2], z, part === 2 ? 0.5 : 1.012)]))
  }
  return out.map(p => ({ bone: `foot_${n}`, ...p }))
}
