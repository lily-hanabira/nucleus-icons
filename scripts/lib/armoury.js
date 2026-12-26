// What can be worn in the slots of a character. Runs in any JS host.
// An item is { slot, kind, wear, on }. wear is what it changes of the clothes below, as for person.js, and on is a list of pieces:
// a pattern to lay, { cord } for a chain or a strap, and { pin } for a buckle or a stone. See tailor.js for how they come to fit.
// A piece says at: 'trunk', 'mantle', 'neck' or 'head', or 'arm', 'shoulder', 'hand', 'leg' and 'foot', which go on both sides.
// Heights: the trunk has 0 at the hips, 0.18 at the waist, 0.31 below the arms and 0.5 at the neck. An arm is 0 at the shoulder,
// 1 at the elbow and 2 at the wrist, a leg 0 at the hip, 1 at the knee and 2 at the ankle, and a head 0 at the chin and 0.14
// where the dome begins. Angles start in front, on an arm at its outer side, and on a hand and a foot on top
import { ball, box, lathe, limb } from './shapes.js'
import { druidPins, druidSets } from './druid.js'
import { SHOES } from './shoe.js'

// Estimated kg per equipped slot, including both sides of paired pieces.
const plateMass = { head: 2.2, tabard: 1.8, neck: 0.75, shoulders: 2, chest: 7.5, wrists: 1.4, hands: 1, waist: 1.2, legs: 5.2, feet: 1.4, back: 1.2 }
const massRatio = { plate: 1, mail: 0.74, bone: 0.49, wood: 0.45, leather: 0.39, cloth: 0.16, fur: 0.25, shoes: 0.65, jewel: 0.14 }
export const armourKilos = ({ slot, kind, kilos }) => kilos ?? (plateMass[slot] ?? 1) * (massRatio[kind] ?? 0.4)

export const SLOTS = ['head', 'neck', 'shoulders', 'chest', 'wrists', 'hands', 'waist', 'legs', 'feet', 'back', 'main', 'off', 'tabard']

const list = n => Array.from({ length: n }, (_, i) => i)
const read = (line, a) => {
  if (typeof line === 'number') return line
  const i = line.findIndex(([at]) => at > a)
  return i <= 0 ? line.at(i ? -1 : 0)[1] : line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * (a - line[i - 1][0])) / (line[i][0] - line[i - 1][0])
}
// Bands that lie over each other like the tail of a crayfish, each a plate of its own. The lowest layer is laid first, and outer
// says at which end the outermost is
const lames = (n, { low, high, outer = 'low', off = 0, step = 0.004, over = 0.24, open = 0.003, ...piece }) => list(n).map(i => {
  const up = outer === 'high', k = up ? i : n - 1 - i, ends = [...new Set([low, high].flatMap(l => (typeof l === 'number' ? [0] : l.map(([a]) => a))))].sort((a, b) => a - b), at = t => ends.map(a => [a, read(low, a) + (read(high, a) - read(low, a)) * t])
  return { ...piece, hold: 'plate', low: at((k - (up ? over : 0)) / n), high: at((k + 1 + (up ? 0 : over)) / n), off: off + i * step, rows: 4, flare: up ? [[0, open], [0.6, 0]] : [[0.4, 0], [1, open]] }
})
const mirror = (angles, make) => angles.flatMap(u => [make(u), make(-u)])
const hoop = (v, sway = 0) => list(9).map(i => [i * 45, v + (i % 2) * sway])

// ---- Small things to pin on, with z out of the body
const frame = (texture, w, h, r) => [-1, 1].flatMap(s => [limb(texture, [s * w, -h, 0.004], [s * w, h, 0.004], r, r, { sides: 6, tile: 0.1 }), limb(texture, [-w, s * h, 0.004], [w, s * h, 0.004], r, r, { sides: 6, tile: 0.1 })])
const out = { turn: [90, 0, 0], tile: 0.1 }
export const PINS = {
  ...druidPins,
  // The handle of a pot, seen from its side, and what else poor people sew on
  handle: t => [limb(t ?? 'iron_cast', [0, 0, 0], [0, 0.004, 0.05], 0.009, 0.007, { sides: 8, tile: 0.1 }), limb(t ?? 'iron_cast', [0, 0.004, 0.05], [0, 0.008, 0.16], 0.0075, 0.0095, { sides: 8, tile: 0.1 }), ball(t ?? 'iron_cast', 0.0105, [0, 0.008, 0.163], { sides: 8, rings: 5 })],
  knot: t => [ball(t ?? 'rope_coil', 0.015, [0, 0, 0.007], { sides: 8, rings: 6, tile: 0.06 }), [[-0.012, -0.075], [0.014, -0.062]].map(([x, y]) => limb(t ?? 'rope_coil', [0, -0.004, 0.007], [x, y, 0.006], 0.0052, 0.0062, { sides: 6, tile: 0.06 }))],
  patch: t => [box(t ?? 'gingham_red', [0.062, 0.056, 0.003], [0, -0.028, 0.0015], { tile: 0.12 }), [-1, 1].flatMap(s => [-0.018, 0, 0.018].map(y => limb('cotton_white', [s * 0.026, y, 0.0035], [s * 0.036, y, 0.002], 0.0011, 0.0011, { sides: 4 })))],
  turnip: () => [ball('wood_hinoki', 0.02, [0, -0.03, 0.02], { sides: 10, rings: 8, tile: 0.1 }), limb('wood_hinoki', [0, -0.047, 0.02], [0.002, -0.075, 0.02], 0.004, 0.0006, { sides: 5 }), [-1, 0, 1].map(s => limb('homespun_green', [0, -0.013, 0.02], [s * 0.016, 0.018, 0.02], 0.003, 0.0045, { sides: 5 }))],
  buckle: t => [frame(t ?? 'gold_hammered', 0.027, 0.027, 0.0048), limb(t ?? 'gold_hammered', [-0.027, 0, 0.005], [0.025, 0, 0.01], 0.0034, 0.0024, { sides: 6, tile: 0.1 })],
  buckle_small: t => [frame(t ?? 'iron_wrought', 0.011, 0.012, 0.0025), limb(t ?? 'iron_wrought', [-0.011, 0, 0.003], [0.01, 0, 0.006], 0.0016, 0.0012, { sides: 5, tile: 0.1 })],
  buckle_round: t => [lathe(t ?? 'gold_hammered', [[0.04, 0], [0.043, 0.006], [0.034, 0.011], [0.026, 0.007], [0, 0.012]], [0, 0, 0], { ...out, sides: 18 }), ball('gem_ruby', 0.011, [0, 0, 0.012], { sides: 10, rings: 6 })],
  stud: t => [lathe(t ?? 'iron_wrought', [[0.008, 0], [0.007, 0.003], [0.004, 0.006], [0, 0.0068]], [0, 0, 0], { ...out, sides: 8 })],
  rivet: t => [lathe(t ?? 'gold_hammered', [[0.0045, 0], [0.0035, 0.0025], [0, 0.0034]], [0, 0, 0], { ...out, sides: 6 })],
  spike: t => [lathe(t ?? 'iron_wrought', [[0.013, 0], [0.011, 0.006], [0.0075, 0.022], [0, 0.05]], [0, 0, 0], { ...out, sides: 8 })],
  gem: t => [lathe('gold_hammered', [[0.021, 0], [0.023, 0.004], [0.017, 0.007]], [0, 0, 0], { ...out, sides: 14, open: 'both', double: true }), lathe(t ?? 'gem_sapphire', [[0.018, 0.002], [0.013, 0.011], [0, 0.013]], [0, 0, 0], { ...out, sides: 8, facet: true, open: 'bottom' })],
  skull: t => [ball(t ?? 'bone_aged', 0.034, [0, 0.008, 0.016], { stretch: [0.92, 1, 0.72], sides: 12, rings: 8, tile: 0.12 }), box(t ?? 'bone_aged', [0.034, 0.024, 0.026], [0, -0.04, 0.016], { taper: [1.25, 1.1], tile: 0.12 }), [-1, 1].map(s => ball('obsidian', 0.009, [s * 0.0125, 0.002, 0.036], { sides: 8, rings: 5, stretch: [1.1, 1, 0.6] })), box('obsidian', [0.006, 0.009, 0.004], [0, -0.016, 0.038], { taper: [0.2, 1] })],
  pouch: t => [box(t ?? 'leather_tan', [0.075, 0.085, 0.036], [0, -0.075, 0.02], { tile: 0.2, taper: [0.92, 0.8] }), box(t ?? 'leather_tan', [0.08, 0.034, 0.043], [0, -0.016, 0.02], { tile: 0.2 }), box('leather_brown', [0.016, 0.05, 0.046], [0, -0.04, 0.02], { tile: 0.1 }), ball('gold_hammered', 0.0055, [0, -0.033, 0.044], { sides: 6, rings: 4 })],
  horn: t => [limb('iron_wrought', [0, 0, -0.012], [0, 0.002, 0.016], 0.029, 0.026, { sides: 10, tile: 0.1 }), limb(t ?? 'horn', [0, 0, 0.01], [0, 0.02, 0.075], 0.0245, 0.021, { tile: 0.15, sides: 10 }), limb(t ?? 'horn', [0, 0.019, 0.072], [0, 0.07, 0.115], 0.0212, 0.0145, { tile: 0.15, sides: 10 }), limb(t ?? 'horn', [0, 0.068, 0.113], [0, 0.15, 0.125], 0.0148, 0.001, { tile: 0.15, sides: 10 })],
  plume: t => [limb('iron_wrought', [0, 0, -0.004], [0, 0, 0.014], 0.012, 0.009, { sides: 8, tile: 0.1 }), limb(t ?? 'cotton_red', [0, 0, 0.01], [0, -0.035, 0.1], 0.011, 0.027, { sides: 8, tile: 0.12 }), limb(t ?? 'cotton_red', [0, -0.035, 0.1], [0, -0.13, 0.105], 0.027, 0.026, { sides: 8, tile: 0.12 }), limb(t ?? 'cotton_red', [0, -0.13, 0.105], [0, -0.23, 0.05], 0.026, 0.004, { sides: 8, tile: 0.12 })],
  fang: t => [limb(t ?? 'bone', [0, 0.006, 0.004], [0, -0.032, 0.006], 0.006, 0.0008, { sides: 6, tile: 0.08 })],
  rosette: t => [lathe(t ?? 'gold_hammered', [[0.019, 0], [0.02, 0.004], [0.012, 0.006], [0.008, 0.011], [0, 0.013]], [0, 0, 0], { ...out, sides: 12 })],
}

// ---- Patterns that several items share
const BODICE = [[0, 0.455], [22, 0.455], [48, 0.455], [72, 0.335], [90, 0.305], [108, 0.335], [134, 0.46], [180, 0.47]]
const VEST = [[0, 0.43], [20, 0.44], [46, 0.47], [70, 0.35], [90, 0.315], [110, 0.35], [136, 0.47], [180, 0.48]]
const bound = (texture, wide = 0.01, high = 0.001, edges) => ({ wide, high, texture, ...(edges && { edges }) })
const belt = (texture, more) => ({ id: 'belt', at: 'trunk', texture, low: 0.06, high: 0.112, sits: true, taut: 60, thick: 0.005, clear: 0.003, cols: 48, rows: 3, tile: 0.2, hide: false, ...more })
const fingers = texture => ['index', 'middle', 'ring', 'little'].flatMap(d => [1, 2].map(j => ({ at: `${d}_${j}`, texture, low: j === 1 ? 0.22 : 0.12, high: 0.92, arc: 168, cols: 6, rows: 3, hold: 'plate', bone: `${d}_${j}_`, thick: .0022, clear: .002, taut: 4, give: 0, tile: 0.1, margin: 0.004, flare: [[0, 0.0012], [0.4, 0]] })))
const strapped = (at, v, where, wide = 0.015) => [{ cord: hoop(v), at, texture: 'leather_tan', wide, steps: 28, tile: 0.1 }, { pin: 'buckle_small', where: [where, v], at }]

const plated = (metal, trim, mail = 'chainmail') => {
  const lip = (wide, edges) => ({ ...trim, wide, ...(edges && { edges }) }), plate = { texture: metal, hold: 'plate' }
  return {
    helm: { slot: 'head', kind: 'plate', hair: 'hood', on: [
      { ...plate, at: 'head', bone: 'head', low: [[0, 0.138], [28, 0.136], [50, 0.122], [64, 0.03], [80, -0.012], [180, -0.035]], high: 0.287, cols: 60, rows: 18, clear: 0.006, taut: 60, lip: lip(0.008, 'b'), keel: [0.006, 12], margin: 0.012 },
      { ...plate, at: 'head', bone: 'head', low: [[0, -0.02], [30, -0.016], [70, 0.004]], high: [[0, 0.098], [20, 0.102], [52, 0.104], [76, 0.09]], arc: 150, cols: 30, rows: 9, clear: 0.007, off: 0.0055, taut: 80, lip: lip(0.007), keel: [0.012, 40], margin: 0.008 },
      ...mirror([14, 26, 38], u => ({ pin: 'rivet', where: [u, 0.045], at: 'head', tint: 'obsidian' })), ...mirror([70], u => ({ pin: 'rosette', where: [u, 0.1], at: 'head' })), { pin: 'plume', where: [180, 0.262], at: 'head' },
    ] },
    gorget: { slot: 'neck', kind: 'plate', on: [
      { ...plate, at: 'trunk', bone: 'chest', low: [[0, 0.385], [40, 0.42], [90, 0.44], [180, 0.43]], high: 0.5, cols: 36, rows: 5, clear: 0.004, off: 0.007, taut: 30, lip: lip(0.009, 'b') },
      { ...plate, at: 'neck', bone: 'chest', low: -0.12, high: 0.62, cols: 30, rows: 4, clear: 0.008, taut: 60, lip: lip(0.006, 't'), needs: 'neck', flare: [[0, 0.004], [0.5, 0], [1, 0.004]] },
    ] },
    pauldrons: { slot: 'shoulders', kind: 'plate', on: [
      ...lames(2, { ...plate, at: 'shoulder', low: .12, high: .415, arc: 162, cols: 18, clear: .0015, step: .0005, thick: .0016, open: .0008, give: .004, taut: 6, lip: lip(0.006, 't') }),
      { ...plate, at: 'shoulder', low: [[0, -.155], [60, -.112], [120, -.06]], high: [[0, .18], [70, .14], [120, .105]], arc: 182, cols: 26, rows: 10, clear: .0015, off: .001, thick: .0018, taut: 8, lip: lip(.006), keel: [.002, 24], give: .005 },
      { pin: 'rosette', where: [0, 0.02], at: 'shoulder' },
    ] },
    cuirass: { slot: 'chest', kind: 'plate', wear: { top: 'gambeson', sleeve: mail, sleeves: 'long' }, on: [
      ...lames(3, { ...plate, at: 'trunk', outer: 'high', low: -.045, high: .138, cols: 44, clear: .0015, thick: .0016, step: .0004, open: .0004, give: .002, taut: 6, lip: lip(0.005, 'b') }),
      { ...plate, at: 'trunk', bone: 'chest', low: [[0, .122], [60, .135], [180, .131]], high: BODICE, cols: 60, rows: 18, clear: .002, thick: .0018, taut: 7, give: .003, lip: lip(.008, 'tb'), keel: [.004, 26], flare: [[0, .001], [.12, 0]] },
    ] },
    vambraces: { slot: 'wrists', kind: 'plate', on: [
      { ...plate, at: 'arm', low: 1.2, high: 1.735, cols: 24, rows: 8, clear: .002, thick: .0016, give: .003, taut: 8, lip: lip(0.008), keel: [0.004, 30] },
      { ...plate, at: 'arm', low: .9, high: 1.115, arc: 168, from: -90, cols: 18, rows: 7, clear: .003, thick: .002, taut: 10, lip: lip(.005), keel: [.004,35], give: .005 },
    ] },
    gauntlets: { slot: 'hands', kind: 'plate', wear: { gloves: mail }, on: [
      { ...plate, at: 'arm', low: 1.77, high: 1.975, cols: 24, rows: 6, clear: .002, thick: .0016, give: .002, taut: 6, lip: lip(.005, 'b'), flare: [[0, .003], [.5, .001], [1, 0]] },
      { ...plate, at: 'hand', bone: 'hand_', low: 0.01, high: 1, arc: 204, cols: 14, rows: 7, clear: .0045, thick: .0035, taut: 14, lip: lip(0.005, 't'), margin: 0.006, give: 0.004, tile: 0.2 },
      ...fingers(metal),
    ] },
    girdle: { slot: 'waist', kind: 'plate', on: [belt('leather_black', { low: .118, high: .168, sits: false, thick: .0035, clear: .0015, taut: 10, give: .002 }), ...mirror([38, 70, 105, 142], u => ({ pin: 'rosette', onto: 'belt', where: [u, 0.5], size: 0.82 })), { pin: 'buckle_round', onto: 'belt', where: [0, 0.5] }] },
    legplates: { slot: 'legs', kind: 'plate', wear: { legs: mail, shorts: 'long' }, on: [
      { ...plate, at: 'leg', low: .26, high: .815, arc: 205, from: 14, cols: 26, rows: 10, clear: .002, thick: .0018, taut: 8, lip: lip(.006, 'tb'), keel: [.002, 40], give: .003 },
      { ...plate, at: 'leg', low: 1.17, high: 1.855, cols: 26, rows: 10, clear: .002, thick: .0018, give: .003, taut: 8, lip: lip(.006), keel: [.004, 26] },
      { ...plate, at: 'leg', low: .855, high: 1.125, arc: 173, cols: 22, rows: 9, clear: .003, thick: .002, taut: 12, lip: lip(.005), swell: [[0, .5, 32, .42, .006]], give: .005 },
      ...lames(2, { ...plate, at: 'leg', low: -.015, high: .225, arc: 78, from: 39, cols: 12, clear: .002, thick: .0018, open: .001, step: .0005, give: .003, taut: 8, lip: lip(0.006), hide: false }),
    ] },
    sabatons: { slot: 'feet', kind: 'plate', wear: { feet: metal }, on: [
      ...lames(5, { ...plate, at: 'foot', low: 0.5, high: 1.04, arc: 152, cols: 16, clear: 0.001, thick: 0.0015, step: 0, open: 0.0008, over: 0.14, taut: 2, give: 0, lip: { ...lip(0.004, 't'), high: 0.0009 } }),
      { ...plate, at: 'leg', low: 1.76, high: 1.91, cols: 22, rows: 4, clear: 0.004, off: 0.006, taut: 20, lip: lip(0.006) },
    ] },
  }
}

const LEAD = [0.2, 0.25, 0.3, 0.35]
const ranger = {
  cowl: { slot: 'head', kind: 'leather', hair: 'hood', on: [
    { at: 'head', bone: 'head', texture: 'leather', low: [[0, 0.176], [26, 0.172], [52, 0.13], [64, 0.05], [78, -0.03], [180, -0.06]], high: 0.287, cols: 54, rows: 16, hold: 'plate', clear: 0.01, thick: 0.004, taut: 80, lip: bound('leather_tan', 0.012, 0.001, 'b'), tile: 0.2, margin: 0.014 },
    { cord: [[0, 0.22], [0, 0.262], [180, 0.262], [180, 0.2], [180, 0.12]], at: 'head', texture: 'leather_tan', wide: 0.01, steps: 24 },
  ] },
  amulet: { slot: 'neck', kind: 'jewel', on: [{ cord: [[0, 0.372], [16, 0.4], [42, 0.452], [80, 0.485], [130, 0.492], [180, 0.49], [230, 0.492], [280, 0.485], [318, 0.452], [344, 0.4], [360, 0.372]], at: 'trunk', texture: 'gold_hammered', r: 0.0028, steps: 64 }, { pin: 'gem', tint: 'gem_emerald', where: [0, 0.352], at: 'trunk' }] },
  spaulders: { slot: 'shoulders', kind: 'leather', on: [
    ...lames(2, { at: 'shoulder', texture: 'leather_studded', low: 0.1, high: 0.54, arc: 200, cols: 16, clear: 0.005, tile: 0.2, lip: bound('leather_tan', 0.008) }),
    { at: 'shoulder', texture: 'leather', low: [[0, -0.26], [100, -0.1]], high: [[0, 0.22], [100, 0.12]], arc: 206, cols: 22, rows: 8, hold: 'plate', clear: 0.005, off: 0.011, thick: 0.004, taut: 40, tile: 0.2, lip: bound('leather_tan'), give: 0.018 },
    ...[[0, -0.1], [45, 0], [-45, 0]].map(where => ({ pin: 'stud', where, at: 'shoulder', tint: 'gold_hammered' })),
  ] },
  jerkin: { slot: 'chest', kind: 'leather', wear: { top: 'linen_natural', sleeve: 'linen_natural', sleeves: 'long' }, on: [
    { at: 'trunk', texture: 'leather', low: [[0, -0.2], [40, -0.25], [180, -0.26]], high: 0.08, cols: 48, rows: 9, hold: 'skirt', clear: 0.007, thick: 0.004, taut: 30, hang: 0.16, tile: 0.22, lip: bound('leather_tan', 0.011) },
    { at: 'trunk', texture: 'leather', low: 0.045, high: VEST, cols: 54, rows: 18, clear: 0.005, thick: 0.004, taut: 10, tile: 0.22, lip: bound('leather_tan', 0.012) },
    ...LEAD.flatMap(v => mirror([7], u => ({ cord: [[u, v], [0, v + 0.025], [-u, v + 0.05]], at: 'trunk', texture: 'leather_tan', r: 0.0024, steps: 8 }))), ...[...LEAD, 0.4].flatMap(v => mirror([7.5], u => ({ pin: 'rivet', where: [u, v], at: 'trunk' }))),
    ...[0.17, 0.24].flatMap(v => mirror([34, 58], u => ({ pin: 'stud', where: [u, v], at: 'trunk' }))),
  ] },
  bracers: { slot: 'wrists', kind: 'leather', on: [{ at: 'arm', texture: 'leather', low: 1.24, high: 1.86, cols: 22, rows: 8, clear: 0.003, thick: 0.004, taut: 8, tile: 0.2, lip: bound('leather_tan', 0.009) }, ...[1.36, 1.55, 1.74].flatMap(v => strapped('arm', v, 0, 0.013))] },
  gloves: { slot: 'hands', kind: 'leather', wear: { gloves: 'leather_brown' }, on: [
    { at: 'arm', texture: 'leather', low: 1.74, high: 1.99, cols: 20, rows: 5, clear: 0.004, off: 0.005, taut: 8, tile: 0.2, lip: bound('leather_tan', 0.009), flare: [[0, 0.011], [0.8, 0]] },
    { at: 'hand', bone: 'hand_', texture: 'leather_tan', low: 0.2, high: 0.85, arc: 130, cols: 12, rows: 6, hold: 'plate', clear: 0.0015, thick: 0.002, taut: 10, give: 0, tile: 0.12, margin: 0.006 },
  ] },
  belt: { slot: 'waist', kind: 'leather', on: [belt('leather_black'), { pin: 'buckle', onto: 'belt', where: [0, 0.5] }, { pin: 'pouch', onto: 'belt', where: [-62, 0.75] }, { pin: 'pouch', onto: 'belt', where: [100, 0.75], tint: 'leather_brown', size: 1.12 }] },
  leggings: { slot: 'legs', kind: 'leather', wear: { legs: 'suede', shorts: 'long' }, on: [
    { at: 'leg', texture: 'leather', low: 0.22, high: 0.84, arc: 196, from: 20, cols: 20, rows: 9, clear: 0.003, thick: 0.004, taut: 6, tile: 0.22, lip: bound('leather_tan') },
    { at: 'leg', texture: 'leather_studded', low: 0.87, high: 1.14, arc: 190, cols: 18, rows: 6, hold: 'plate', clear: 0.005, thick: 0.004, taut: 26, tile: 0.2, lip: bound('leather_tan', 0.008), give: 0.018, flare: [[0, 0], [0.5, 0.005], [1, 0]] },
    ...[0.34, 0.7].flatMap(v => strapped('leg', v, 50, 0.018)),
  ] },
  boots: { slot: 'feet', kind: 'leather', wear: { feet: 'leather_brown' }, on: [
    { at: 'leg', texture: 'leather', low: 1.26, high: 1.985, cols: 24, rows: 12, clear: 0.005, thick: 0.004, taut: 16, tile: 0.22, flare: [[0, 0.006], [0.25, 0]] },
    { at: 'leg', texture: 'leather_tan', low: 1.25, high: 1.44, cols: 24, rows: 5, hold: 'plate', bone: 'shin_', clear: 0.004, thick: 0.004, off: 0.0075, taut: 16, tile: 0.2, flare: [[0, 0.004], [0.6, 0.001], [1, 0.009]] }, ...strapped('leg', 1.8, 60, 0.016),
  ] },
}
const mage = {
  circlet: { slot: 'head', kind: 'jewel', hair: true, on: [{ at: 'head', bone: 'head', texture: 'gold_hammered', low: [[0, 0.158], [24, 0.163], [180, 0.163]], high: [[0, 0.183], [24, 0.175], [180, 0.175]], cols: 40, rows: 2, hold: 'plate', clear: 0.006, thick: 0.0025, taut: 60, tile: 0.15, hide: false }, { pin: 'gem', tint: 'gem_amethyst', where: [0, 0.171], at: 'head', size: 0.75 }] },
  torc: { slot: 'neck', kind: 'jewel', on: [{ cord: list(15).map(i => [14 + (i * 332) / 14, 0.465]), at: 'trunk', texture: 'gold_hammered', r: 0.0085, steps: 60, tile: 0.05 }, ...mirror([13], u => ({ pin: 'rosette', where: [u, 0.465], at: 'trunk', size: 0.9 }))] },
  mantle: { slot: 'shoulders', kind: 'cloth', on: [
    { at: 'mantle', texture: 'velvet_blue', low: [[0, 0.3], [45, 0.31], [90, 0.315], [135, 0.3], [180, 0.26]], high: [[0, 0.46], [180, 0.485]], cols: 56, rows: 12, clear: 0.009, thick: 0.004, taut: 24, tile: 0.25, lip: bound('trim_embroidered', 0.018, 0.0012, 'b') },
    ...mirror([13], u => ({ pin: 'rosette', where: [u, 0.43], at: 'mantle' })), { cord: [[-13, 0.43], [0, 0.415], [13, 0.43]], at: 'mantle', texture: 'gold_hammered', r: 0.0028, steps: 10 },
  ] },
  vestment: { slot: 'chest', kind: 'cloth', wear: { top: 'garment_robe_mage', sleeve: 'satin_violet', sleeves: 'long', skirt: 'maxi:satin_violet', hem: .82, shorts: 'long' },
    drape: { panel: 'trim_embroidered', border: 'brocade_gold', lobes: 0, scallop: 0 },
    on: [
      { at: 'trunk', texture: 'trim_embroidered', low: .05, high: [[0,.4],[14,.43]], arc: 26, cols: 5, rows: 14, clear: .005, tile: .1, hide: false },
      { at: 'arm', panel: 'sleeve', texture: 'satin_violet', low: 1.02, high: 1.64, cols: 18, rows: 10, clear: .005, thick: .002, flare: [[0,0],[.5,.028],[1,.071]], lip: bound('brocade_gold',.012,.001,'t'), hide: false },
    ] },
  cuffs: { slot: 'wrists', kind: 'cloth', on: [{ at: 'arm', texture: 'gold_hammered', low: 1.6, high: 1.72, cols: 20, rows: 3, clear: 0.004, taut: 6, tile: 0.1, lip: bound('gold_hammered', 0.005, 0.002) }, { pin: 'gem', tint: 'gem_amethyst', where: [0, 1.66], at: 'arm', size: 0.7 }] },
  wraps: { slot: 'hands', kind: 'cloth', wear: { gloves: 'satin_violet' }, on: [{ at: 'hand', bone: 'hand_', texture: 'trim_embroidered', low: 0.35, high: 0.75, arc: 150, cols: 12, rows: 3, hold: 'plate', clear: 0.002, thick: 0.0015, taut: 12, give: 0, tile: 0.08, hide: false }] },
  sash: { slot: 'waist', kind: 'cloth', on: [belt('brocade_gold', { low: 0.035, high: 0.13, thick: 0.004, rows: 6, taut: 26, flare: [[0, 0], [0.5, 0.004], [1, 0]] }), { pin: 'rosette', onto: 'belt', where: [24, 0.5], size: 1.4 }] },
  stockings: { slot: 'legs', kind: 'cloth', kneeClearance: .016, thighClearance: .011, wear: { legs: 'satin_violet' }, on: [{ at: 'leg', texture: 'trim_embroidered', low: 0.8, high: 0.86, cols: 18, rows: 2, clear: 0.003, thick: 0.002, tile: 0.1 }] },
  slippers: { slot: 'feet', kind: 'cloth', wear: { feet: 'velvet_blue' }, on: [{ at: 'leg', texture: 'velvet_blue', low: 1.82, high: 1.985, cols: 20, rows: 4, clear: 0.004, taut: 10, flare: [[0, 0.007], [0.7, 0]], lip: bound('gold_hammered', 0.009, 0.001, 'b') }, { pin: 'rosette', where: [0, 0.62], at: 'foot', size: 0.8 }] },
}
const horde = {
  horns: { slot: 'head', kind: 'plate', hair: 'hood', on: [
    { at: 'head', bone: 'head', texture: 'plate_rusted', low: [[0, 0.14], [30, 0.142], [56, 0.13], [72, 0.04], [96, 0.02], [180, -0.01]], high: 0.287, cols: 54, rows: 14, hold: 'plate', clear: 0.006, thick: 0.004, taut: 60, lip: bound('iron_wrought', 0.013, 0.002, 'b'), margin: 0.012 },
    { at: 'head', bone: 'head', texture: 'iron_wrought', low: 0.088, high: 0.155, arc: 19, cols: 4, rows: 7, hold: 'plate', clear: 0.004, off: 0.002, taut: 16, hide: false }, ...mirror([68], u => ({ pin: 'horn', where: [u, 0.2], at: 'head' })), ...mirror([24, 110, 150], u => ({ pin: 'stud', where: [u, 0.152], at: 'head' })),
  ] },
  fangs: { slot: 'neck', kind: 'bone', on: [{ cord: [[0, 0.385], [20, 0.41], [44, 0.452], [80, 0.485], [180, 0.49], [280, 0.485], [316, 0.452], [340, 0.41], [360, 0.385]], at: 'trunk', texture: 'leather_black', r: 0.003, steps: 60 }, ...[[0, 0.383], [12, 0.396], [-12, 0.396], [25, 0.419], [-25, 0.419]].map((where, i) => ({ pin: 'fang', where, at: 'trunk', size: i ? 1 : 1.5 }))] },
  furs: { slot: 'shoulders', kind: 'fur', on: [
    { at: 'mantle', texture: 'pelt_bear', low: [[0, 0.365], [30, 0.345], [90, 0.335], [140, 0.31], [180, 0.29]], high: [[0, 0.445], [180, 0.475]], cols: 56, rows: 11, clear: 0.012, thick: 0.012, taut: 50, tile: 0.22, flare: [[0, 0.008], [0.4, 0.012], [1, 0]] },
    { pin: 'skull', where: [0, 0.41], at: 'mantle', size: 0.8 }, ...[[-20, -0.04], [20, -0.04], [0, 0.06]].map(where => ({ pin: 'spike', where, at: 'shoulder', size: 1.1 })),
  ] },
  harness: { slot: 'chest', kind: 'leather', wear: { top: 'skin', sleeves: 'none' }, on: [
    { at: 'trunk', texture: 'leather_black', low: 0.1, high: 0.26, cols: 48, rows: 7, clear: 0.003, thick: 0.005, taut: 24, tile: 0.2, lip: bound('leather_brown', 0.011) },
    ...[1, -1].map(s => ({ cord: [[-30, 0.24], [-14, 0.3], [6, 0.36], [30, 0.43], [52, 0.478], [110, 0.48], [150, 0.42], [176, 0.34], [205, 0.24]].map(([u, v]) => [u * s, v]), at: 'trunk', texture: 'leather_black', wide: 0.036, steps: 46, tile: 0.2 })),
    { pin: 'rosette', where: [0, 0.345], at: 'trunk', tint: 'iron_wrought', size: 1.7 }, ...mirror([30, 62, 100, 140], u => ({ pin: 'stud', where: [u, 0.18], at: 'trunk' })),
  ] },
  spikes: { slot: 'wrists', kind: 'leather', on: [{ at: 'arm', texture: 'leather_black', low: 1.3, high: 1.86, cols: 22, rows: 8, clear: 0.003, thick: 0.005, taut: 8, tile: 0.2, lip: bound('iron_wrought', 0.01, 0.0015) }, ...[1.45, 1.7].flatMap(v => [-60, 0, 60].map(u => ({ pin: 'spike', where: [u, v], at: 'arm', size: 0.62 })))] },
  grips: { slot: 'hands', kind: 'leather', wear: { gloves: 'leather_black' }, on: [{ at: 'hand', bone: 'hand_', texture: 'iron_wrought', low: 0.7, high: 0.95, arc: 150, cols: 12, rows: 3, hold: 'plate', clear: 0.002, taut: 14, give: 0, tile: 0.1, margin: 0.006 }] },
  girdle: { slot: 'waist', kind: 'leather', on: [belt('leather_black', { low: 0.04, high: 0.125, thick: 0.007, rows: 4, lip: bound('iron_wrought', 0.008) }), { pin: 'skull', onto: 'belt', where: [0, 0.5], size: 1.15 }, ...mirror([40, 70, 105, 140], u => ({ pin: 'stud', onto: 'belt', where: [u, 0.5], size: 1.3 }))] },
  kilt: { slot: 'legs', kind: 'fur', wear: { legs: 'homespun_brown' }, on: [{ at: 'trunk', texture: 'pelt_bear', low: [[0, -0.34], [30, -0.36], [180, -0.4]], high: 0.06, cols: 48, rows: 12, hold: 'skirt', clear: 0.006, thick: 0.008, taut: 26, hang: 0.2, tile: 0.25 }] },
  boots: { slot: 'feet', kind: 'fur', wear: { feet: 'leather_black' }, on: [{ at: 'leg', texture: 'pelt_bear', low: 1.3, high: 1.985, cols: 24, rows: 11, clear: 0.006, thick: 0.01, taut: 16, tile: 0.22, flare: [[0, 0.01], [0.3, 0]] }, ...[1.5, 1.72].map(v => ({ cord: hoop(v, 0.03), at: 'leg', texture: 'leather_black', wide: 0.012, steps: 26 }))] },
}
// What poor people have. The levy sews its own, scrap comes from the kitchen and the woodpile, and rust was left on a battlefield. only
// is for what there is just one of
const strip = (texture, at, v, wide = 0.02, sway = 0.02, more) => ({ cord: list(9).map(i => [i * 45, v + Math.sin(i * Math.PI / 4) * sway]), at, texture, wide, steps: 28, tile: 0.1, ...more })
const levy = {
  coif: { slot: 'head', kind: 'cloth', hair: 'hood', on: [
    { at: 'head', bone: 'head', texture: 'gambeson', low: [[0, 0.172], [28, 0.168], [52, 0.12], [66, 0.04], [84, -0.01], [180, -0.04]], high: 0.287, cols: 50, rows: 14, hold: 'plate', clear: 0.007, thick: 0.006, taut: 70, tile: 0.2, lip: bound('linen_natural', 0.012, 0.0015, 'b'), margin: 0.014 },
    { cord: [[-74, 0.03], [-40, -0.02], [0, -0.034], [40, -0.02], [74, 0.03]], at: 'head', texture: 'linen_natural', wide: 0.011, steps: 20 },
  ] },
  scarf: { slot: 'neck', kind: 'cloth', on: [{ at: 'mantle', texture: 'homespun_rust', low: [[0, 0.37], [40, 0.405], [90, 0.425], [180, 0.4]], high: [[0, 0.49], [180, 0.5]], cols: 44, rows: 8, clear: 0.006, thick: 0.008, taut: 30, tile: 0.2, flare: [[0, 0], [0.5, 0.012], [1, 0.004]] }, { pin: 'knot', tint: 'homespun_rust', where: [18, 0.4], at: 'mantle', size: 1.25 }] },
  pads: { slot: 'shoulders', kind: 'cloth', on: [{ at: 'shoulder', texture: 'gambeson', low: [[0, -0.2], [100, -0.08]], high: [[0, 0.5], [100, 0.36]], arc: 214, cols: 22, rows: 10, clear: 0.005, thick: 0.009, taut: 24, tile: 0.2, lip: bound('linen_natural', 0.009) }, { pin: 'patch', tint: 'homespun_green', where: [10, 0.3], at: 'shoulder' }] },
  jack: { slot: 'chest', kind: 'cloth', wear: { top: 'linen_natural', sleeve: 'homespun_brown', sleeves: 'long' }, on: [
    { at: 'trunk', texture: 'gambeson', low: [[0, -0.14], [180, -0.16]], high: 0.08, cols: 48, rows: 8, hold: 'skirt', clear: 0.007, thick: 0.007, taut: 30, hang: 0.14, tile: 0.24, lip: bound('homespun_brown', 0.01) },
    { at: 'trunk', texture: 'gambeson', low: 0.045, high: VEST, cols: 54, rows: 18, clear: 0.005, thick: 0.008, taut: 14, tile: 0.24, lip: bound('homespun_brown', 0.01) },
    ...[0.14, 0.21, 0.28, 0.35].map(v => ({ cord: [[-8, v], [0, v - 0.004], [8, v]], at: 'trunk', texture: 'leather_brown', wide: 0.011, steps: 6 })), { pin: 'patch', where: [36, 0.3], at: 'trunk' }, { pin: 'patch', tint: 'homespun_rust', where: [-52, 0.17], at: 'trunk', size: 0.85 },
  ] },
  cuffs: { slot: 'wrists', kind: 'leather', on: [{ at: 'arm', texture: 'leather_brown', low: 1.3, high: 1.82, cols: 20, rows: 7, clear: 0.003, thick: 0.004, taut: 8, tile: 0.2, lip: bound('suede', 0.008) }, ...[1.42, 1.56, 1.7].map(v => strip('linen_natural', 'arm', v, 0.007, 0))] },
  mitts: { slot: 'hands', kind: 'leather', wear: { gloves: 'suede' }, on: [{ at: 'arm', texture: 'suede', low: 1.8, high: 1.99, cols: 18, rows: 4, clear: 0.004, off: 0.004, taut: 8, tile: 0.2, flare: [[0, 0.009], [0.8, 0]] }] },
  belt: { slot: 'waist', kind: 'leather', on: [belt('leather_brown', { low: 0.07, high: 0.104 }), { pin: 'buckle', tint: 'iron_wrought', onto: 'belt', where: [0, 0.5], size: 0.8 }, { pin: 'pouch', tint: 'suede', onto: 'belt', where: [64, 0.75] }, { pin: 'turnip', onto: 'belt', where: [-70, 0.4] }] },
  hose: { slot: 'legs', kind: 'cloth', wear: { legs: 'homespun_brown', shorts: 'long' }, on: [{ at: 'leg', texture: 'gambeson', low: 0.3, high: 1.12, cols: 24, rows: 12, clear: 0.004, thick: 0.006, taut: 8, tile: 0.2, lip: bound('linen_natural', 0.008) }, { pin: 'patch', tint: 'flannel_plaid', where: [8, 0.8], at: 'leg', only: 'l' }, ...[1.3, 1.5, 1.7].map(v => strip('linen_natural', 'leg', v, 0.018, 0.07))] },
  shoes: { slot: 'feet', kind: 'leather', wear: { feet: 'turnshoe' }, on: [] },
}
const scrap = {
  pot: { slot: 'head', kind: 'plate', hair: 'hood', on: [
    { at: 'head', bone: 'head', texture: 'iron_cast', low: [[0, 0.162], [40, 0.16], [90, 0.14], [180, 0.12]], high: 0.287, cols: 44, rows: 12, hold: 'plate', clear: 0.01, thick: 0.004, taut: 110, tile: 0.25, lip: { wide: 0.012, high: 0.0035, texture: 'iron_cast', edges: 'b' }, margin: 0.012 },
    { pin: 'handle', where: [148, 0.172], at: 'head' }, { cord: [[-82, 0.145], [-74, 0.04], [-40, -0.02], [0, -0.034], [40, -0.02], [74, 0.04], [82, 0.145]], at: 'head', texture: 'rope_coil', r: 0.0042, steps: 36, tile: 0.05 },
  ] },
  charm: { slot: 'neck', kind: 'bone', on: [{ cord: [[0, 0.36], [20, 0.4], [44, 0.452], [80, 0.485], [180, 0.49], [280, 0.485], [316, 0.452], [340, 0.4], [360, 0.36]], at: 'trunk', texture: 'rope_coil', r: 0.003, steps: 56, tile: 0.04 }, { pin: 'fang', where: [0, 0.358], at: 'trunk', size: 1.7 }, { pin: 'rosette', tint: 'metal_rust', where: [15, 0.386], at: 'trunk', size: 0.7 }] },
  shingles: { slot: 'shoulders', kind: 'wood', on: [
    ...lames(3, { at: 'shoulder', only: 'r', texture: 'wood_driftwood', low: -0.14, high: 0.5, arc: 150, cols: 5, clear: 0.007, thick: 0.009, step: 0.006, taut: 60, tile: 0.25, give: 0.02 }), ...[-40, 40].map(u => ({ pin: 'stud', where: [u, 0.1], at: 'shoulder', only: 'r' })),
    { at: 'shoulder', only: 'l', texture: 'burlap', low: [[0, -0.2], [100, -0.06]], high: [[0, 0.4], [100, 0.28]], arc: 210, cols: 20, rows: 8, clear: 0.005, thick: 0.007, taut: 20, tile: 0.15, lip: bound('rope_coil', 0.006, 0.002) },
    { cord: [[-70, 0.4], [-38, 0.35], [0, 0.31], [36, 0.35], [62, 0.43], [100, 0.46], [150, 0.4], [190, 0.36], [240, 0.43], [290, 0.4]], at: 'trunk', texture: 'rope_coil', r: 0.0055, steps: 60, tile: 0.05 },
  ] },
  staves: { slot: 'chest', kind: 'wood', wear: { top: 'garment_patched', sleeve: 'burlap', sleeves: 'long' }, on: [
    ...list(12).map(i => ({ at: 'trunk', bone: 'chest', texture: i % 3 ? 'wood_oak' : 'wood_driftwood', low: 0.075 + (i % 4) * 0.004, high: 0.3 - (i % 3) * 0.007, arc: 27, from: i * 30, cols: 3, rows: 7, hold: 'plate', clear: 0.008, off: (i % 2) * 0.0015, thick: 0.009, taut: 60, tile: 0.3, margin: 0.004, give: 0.02 })),
    ...[0.13, 0.245].map(v => ({ cord: hoop(v), at: 'trunk', texture: 'metal_rust', wide: 0.017, steps: 60, tile: 0.15 })), ...[24, -24, 156, -156].map(u => ({ cord: [[u, 0.27], [u * (Math.abs(u) > 90 ? 0.98 : 1.1), 0.4], [u * (Math.abs(u) > 90 ? 0.92 : 1.6), 0.47]], at: 'trunk', texture: 'rope_coil', r: 0.0065, steps: 16, tile: 0.05 })),
  ] },
  rags: { slot: 'wrists', kind: 'cloth', on: [1.28, 1.4, 1.52, 1.64, 1.76, 1.86].map((v, i) => strip(i % 2 ? 'burlap' : 'linen_natural', 'arm', v, 0.034, i % 2 ? 0.05 : -0.04)) },
  wraps: { slot: 'hands', kind: 'cloth', on: [{ at: 'hand', bone: 'hand_', texture: 'burlap', low: 0.22, high: 0.82, cols: 18, rows: 5, hold: 'plate', clear: 0.0015, thick: 0.002, taut: 10, give: 0, tile: 0.1, margin: 0.004 }] },
  rope: { slot: 'waist', kind: 'cloth', on: [...[0.075, 0.094].map(v => ({ cord: hoop(v), at: 'trunk', texture: 'rope_coil', r: 0.0075, steps: 60, tile: 0.06 })), { pin: 'knot', where: [12, 0.085], at: 'trunk', size: 1.7 }, { pin: 'pouch', tint: 'burlap', where: [-64, 0.092], at: 'trunk', size: 1.1 }] },
  slats: { slot: 'legs', kind: 'wood', wear: { legs: 'burlap', shorts: 'long' }, on: [
    ...[-30, 0, 30].map(from => ({ at: 'leg', texture: from ? 'wood_driftwood' : 'wood_oak', low: 1.2, high: from ? 1.7 : 1.76, arc: 26, from, cols: 3, rows: 6, hold: 'plate', clear: 0.005, thick: 0.007, taut: 30, tile: 0.25, margin: 0.003 })), ...[1.3, 1.62].map(v => ({ cord: hoop(v), at: 'leg', texture: 'rope_coil', r: 0.004, steps: 28, tile: 0.05 })),
    { pin: 'patch', where: [6, 0.5], at: 'leg', only: 'r', size: 1.3 }, { pin: 'patch', tint: 'denim', where: [-12, 0.92], at: 'leg', only: 'l', size: 1.2 },
  ] },
  footwraps: { slot: 'feet', kind: 'cloth', wear: { feet: 'foot_wraps' }, on: [] },
}
const rust = {
  kettle: { slot: 'head', kind: 'plate', hair: 'hood', on: [
    { at: 'head', bone: 'head', texture: 'chainmail', low: [[0, 0.17], [30, 0.164], [54, 0.1], [66, 0.02], [82, -0.03], [180, -0.06]], high: 0.287, cols: 48, rows: 14, hold: 'plate', clear: 0.005, thick: 0.003, taut: 60, tile: 0.2, margin: 0.014 },
    { at: 'head', bone: 'head', texture: 'plate_rusted', low: [[0, 0.172], [180, 0.162]], high: 0.287, cols: 48, rows: 11, hold: 'plate', clear: 0.008, off: 0.008, thick: 0.003, taut: 100, tile: 0.3, flare: [[0, 0.05], [0.16, 0.012], [0.22, 0]], hide: false }, ...[40, 100, 160, 220, 280, 340].map(u => ({ pin: 'rivet', tint: 'iron_wrought', where: [u, 0.212], at: 'head' })),
  ] },
  collar: { slot: 'neck', kind: 'mail', on: [{ at: 'mantle', texture: 'chainmail', low: [[0, 0.35], [30, 0.375], [90, 0.4], [150, 0.37], [180, 0.36]], high: [[0, 0.485], [180, 0.495]], cols: 46, rows: 9, clear: 0.005, thick: 0.004, taut: 16, tile: 0.2 }] },
  pauldron: { slot: 'shoulders', kind: 'plate', on: [
    ...lames(2, { at: 'shoulder', only: 'l', texture: 'plate_rusted', low: 0.14, high: 0.5, arc: 206, cols: 16, clear: 0.005, taut: 40, tile: 0.3, lip: bound('iron_wrought', 0.006) }), { at: 'shoulder', only: 'l', texture: 'plate_rusted', low: [[0, -0.28], [60, -0.22], [120, -0.1]], high: [[0, 0.26], [70, 0.23], [120, 0.16]], arc: 220, cols: 24, rows: 9, hold: 'plate', clear: 0.005, off: 0.012, thick: 0.004, taut: 60, tile: 0.3, lip: bound('iron_wrought', 0.009), give: 0.02 },
    { cord: [[62, 0.43], [36, 0.37], [0, 0.31], [-40, 0.25], [-78, 0.24], [-130, 0.3], [-180, 0.37], [-240, 0.44], [-298, 0.43]], at: 'trunk', texture: 'leather_brown', wide: 0.022, steps: 54, tile: 0.15 }, { pin: 'buckle', tint: 'iron_wrought', where: [4, 0.316], at: 'trunk', size: 0.75 },
  ] },
  breastplate: { slot: 'chest', kind: 'plate', wear: { top: 'homespun_brown', sleeve: 'homespun_brown', sleeves: 'long' }, on: [
    { at: 'trunk', texture: 'chainmail', low: -0.1, high: 0.12, cols: 46, rows: 8, hold: 'skirt', clear: 0.006, thick: 0.003, taut: 22, hang: 0.1, tile: 0.2 },
    { at: 'trunk', bone: 'chest', texture: 'plate_rusted', low: [[0, 0.085], [80, 0.11]], high: [[0, 0.43], [22, 0.435], [46, 0.43], [70, 0.33], [86, 0.3]], arc: 172, cols: 38, rows: 16, hold: 'plate', clear: 0.006, off: 0.006, thick: 0.004, taut: 46, tile: 0.35, lip: bound('iron_wrought', 0.01, 0.002), keel: [0.007, 26], margin: 0.01, give: 0.02 },
    ...[0.15, 0.24].map(v => ({ cord: [[84, v + 0.01], [120, v], [180, v], [240, v], [276, v + 0.01]], at: 'trunk', texture: 'leather_brown', wide: 0.02, steps: 34, tile: 0.15 })), ...[1, -1].map(s => ({ cord: [[s * 40, 0.42], [s * 58, 0.475], [s * 110, 0.47], [s * 146, 0.38], [s * 172, 0.24]], at: 'trunk', texture: 'leather_brown', wide: 0.022, steps: 26, tile: 0.15 })),
  ] },
  vambrace: { slot: 'wrists', kind: 'plate', on: [{ at: 'arm', only: 'l', texture: 'plate_rusted', low: 1.2, high: 1.82, cols: 22, rows: 7, hold: 'plate', clear: 0.004, thick: 0.003, taut: 24, tile: 0.25, lip: bound('iron_wrought', 0.007) }, ...[1.32, 1.46, 1.6, 1.74].map(v => ({ ...strip('leather_tan', 'arm', v, 0.022, 0.04), only: 'r' }))] },
  gloves: { slot: 'hands', kind: 'leather', wear: { gloves: 'leather_tan' }, on: [{ at: 'hand', bone: 'hand_', only: 'l', texture: 'plate_rusted', low: 0.1, high: 0.9, arc: 160, cols: 12, rows: 5, hold: 'plate', clear: 0.002, thick: 0.002, taut: 14, give: 0, tile: 0.15, margin: 0.006 }] },
  belt: { slot: 'waist', kind: 'leather', on: [belt('leather_tan', { low: 0.062, high: 0.108 }), { pin: 'buckle', tint: 'metal_rust', onto: 'belt', where: [8, 0.5] }, ...mirror([60, 95], u => ({ pin: 'stud', tint: 'metal_rust', onto: 'belt', where: [u, 0.5] }))] },
  greave: { slot: 'legs', kind: 'plate', wear: { legs: 'homespun_rust', shorts: 'long' }, on: [
    { at: 'leg', only: 'r', texture: 'plate_rusted', low: 1.14, high: 1.8, arc: 220, cols: 20, rows: 9, hold: 'plate', clear: 0.004, thick: 0.003, taut: 30, tile: 0.3, lip: bound('iron_wrought', 0.007), keel: [0.005, 26] }, ...[1.28, 1.64].map(v => ({ cord: hoop(v), at: 'leg', only: 'r', texture: 'leather_brown', wide: 0.014, steps: 28, tile: 0.1 })),
    { at: 'leg', texture: 'leather_studded', low: 0.86, high: 1.12, arc: 190, cols: 18, rows: 6, hold: 'plate', clear: 0.005, thick: 0.004, taut: 26, tile: 0.2, lip: bound('leather_tan', 0.008), give: 0.018, flare: [[0, 0], [0.5, 0.005], [1, 0]] }, ...[1.3, 1.5, 1.7].map(v => ({ ...strip('linen_natural', 'leg', v, 0.024, 0.06), only: 'l' })),
  ] },
  boots: { slot: 'feet', kind: 'leather', wear: { feet: 'boot_laced:leather_brown' }, on: [] },
}
// Separates use the same fitting pass as armour. The upper course of
// the blouse follows the ribs and the lower courses fall over the waist.
const blouse = (texture,edge) => ({
  slot: 'chest', kind: 'cloth', kilos: .32,
  wear: {top:texture,sleeve:texture,sleeves:'long'},
  on: [
    {at:'trunk',panel:'blouse',texture,low:[ [0,-.014],[90,.008],[180,-.024] ],
      high:.25,clear:.0015,thick:.001,taut:3,hang:.012,cols:36,rows:12,
      pinTo:.46,flare:[[0,.012],[.42,.003],[1,0]],hide:false,lip:bound(edge,.011,.001,'b')},
    {at:'arm',texture:edge,low:1.75,high:1.88,cols:16,rows:3,clear:.002,thick:.0015},
  ],
})
const skirt = (style,texture,hem) => ({
  slot:'legs',kind:'cloth',kilos:.46,wear:{skirt:style+':'+texture,hem,shorts:'none'},
  drape:{},on:[],
})
const separates = {
  blouse_ivory:blouse('crepe_ivory','linen_natural'),
  blouse_emerald:blouse('satin_emerald','wool_navy'),
  blouse_navy:blouse('wool_navy','crepe_ivory'),
  skirt_check:skirt('pleated','tartan_red',.51),
  skirt_midnight:skirt('midi','crepe_black',.64),
  skirt_wine:skirt('a_line','velvet_red',.54),
}
const tabard = texture => ({ slot: 'tabard', kind: 'cloth', on: [
  // A single warp runs from neckline to hem. The belt goes on last.
  { at: 'trunk', texture, panel: 'tabard', low: -.59, high: [[0,.39],[35,.425]],
    arc: 60, cols: 14, rows: 34, hold: 'skirt', clear: .003, thick: .0015,
    taut: 5, hang: .024, hide: false, lip: bound('brocade_gold',.009,.001,'bs') },
] })
const cape = texture => ({ slot: 'back', kind: 'cloth', on: [
  { at: 'mantle', texture, low: [[110, -0.72], [180, -0.78]], high: [[60, 0.46], [110, 0.465], [180, 0.47]], arc: 144, from: 180, cols: 26, rows: 26, hold: 'cape', clear: 0.014, thick: 0.004, taut: 200, hang: 0.1, hide: false, lip: bound('trim_embroidered', 0.02, 0.001, 'b') },
  ...mirror([40], u => ({ pin: 'rosette', where: [u, 0.45], at: 'mantle', size: 1.2 })), { cord: [[-112, 0.472], [-60, 0.47], [-40, 0.45], [0, 0.41], [40, 0.45], [60, 0.47], [112, 0.472]], at: 'mantle', texture: 'gold_hammered', r: 0.0035, steps: 40 },
] })

const STYLES = { steel: plated('metal_brushed', bound('gold_hammered', 0.011, 0.0022)), black: plated('iron_wrought', bound('gold_hammered', 0.009, 0.0022)), ranger, mage, horde, levy, scrap, rust, ...druidSets({ ranger, mage, belt, bound, lames, VEST }) }
// Every style of shoe.js can go on the feet as it is
const SHOD = Object.fromEntries(Object.keys(SHOES).map(style => [`shoes_${style}`, { slot: 'feet', kind: 'shoes', wear: { feet: style }, on: [] }]))
const named = (set, items) => Object.entries(items).map(([name, item]) => [`${set}_${name}`, { ...item, set }])
export const ARMOUR = { ...Object.fromEntries(Object.entries(STYLES).flatMap(([set, items]) => named(set, items))), tabard_navy: tabard('wool_navy'), tabard_red: tabard('velvet_red'), cape_navy: cape('wool_navy'), cape_red: cape('velvet_red'), ...separates, ...SHOD }
// Whole sets, as { slot: item }
export const SETS = Object.fromEntries(Object.entries(STYLES).map(([set, items]) => [set, Object.fromEntries(named(set, items).map(([name, { slot }]) => [slot, name]))]))
