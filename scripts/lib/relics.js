// Fine weapons: staves and maces of druids, shamans, necromancers and priests, swords of the elements, and what elves carry.
// They are written as in arms.js, which adds them to its own, but with far more polygons, as they are looked at closely
import { TAU, add, ease, mix, times, unit } from './bones.js'
import { around, carved, circle, collar, forged, grip, helix, jewel, leaf, list, orb, pair, point, ring, scroll, shard, skull, smooth, spindle, tube, turned } from './ornament.js'
import { limb, moveBy } from './shapes.js'

const UP = [0, 1, 0], AHEAD = [0, 0, 1], spot = (way, r, y) => [way[0] * r, y, way[2] * r]
const swung = (r, more) => ({ mount: 'hand_r', hold: { kind: 'power', r }, ...more }), blunt = (at, r, area) => ({ from: at, to: at, r, way: 'blunt', area })
const edge = (from, to, z = 0, area = 14) => ({ from: [0, from, z], to: [0, to, z], r: 0.012, way: 'edge', area }), tip = (y, z = 0) => ({ from: [0, y, z], to: [0, y, z], r: 0.006, way: 'point', area: 3 })
const staff = (y, r, parts) => swung(0.0165, { two: 0.4, hits: [blunt([0, y, 0], r, 500)], parts }), mace = (y, area, parts) => swung(0.0165, { hits: [blunt([0, y, 0], 0.06, area)], parts })
const sword = (high, two, parts) => swung(0.0155, { hits: [edge(high * 0.4, high * 0.92), tip(high)], ...(two && { two }), parts })

const haft = (texture, low, high, r, { swell = 1, foot = 'silver_polished' } = {}) => [
  turned(texture, smooth([[r * 0.8, low], [r * 0.92, mix(low, 0, 0.5)], [r, 0], [r * 0.94, high * 0.6], [r * swell, high]], 5), [0, 0, 0], { tile: 0.25 }),
  foot && turned(foot, [[0, low - 0.035], [r * 0.45, low - 0.028], [r * 0.95, low - 0.004], [r * 1.05, low + 0.004], [r * 0.88, low + 0.012], [r * 0.95, low + 0.045], [r * 0.82, low + 0.05]]),
]
// Where the hand goes, between two bands
const held = (wrap, metal, r, from = -0.09, to = 0.1) => [turned(wrap, [[r * 0.98, from], [r * 1.05, from + 0.01], [r * 1.05, to - 0.01], [r * 0.98, to]], [0, 0, 0], { open: 'both' }), tube(metal, helix(from, to, r * 1.06, 5), 0.0008, { sides: 3 }), collar(metal, from, r * 0.98, 0.007), collar(metal, to, r * 0.98, 0.007)]
const wound = (texture, low, high, r, turns, thick, { strands = 2 } = {}) => list(strands).map(i => tube(texture, helix(low, high, r, turns, { phase: i / strands }), thick, { sides: 4 }))
const feather = (from, way, long, colour, curl = 0.12) => [leaf(colour, from, way, unit([way[2], 0.2, -way[0]]), long, long * 0.14, { curl, fold: 0.12, full: 0.6 }), tube('bone_polished', [from, add(from, times(unit(way), long * 0.25))], 0.0012, { sides: 3 })]
// A cord with a bead or two and a feather at its end
const tassel = (line, bead, colour, long, way = [0, -1, 0]) => {
  const low = line.at(-1)
  return [tube('leather_brown', smooth(line), 0.0013, { sides: 3 }), orb(bead, 0.0068, low), orb('gold_polished', 0.0044, add(low, [0, -0.01, 0])), feather(add(low, [0, -0.012, 0]), way, long, colour)]
}
const flame = (texture, from, way, out, long, wide) => leaf(texture, from, way, out, long, wide, { curl: 0.25, fold: -0.35, full: 0.25 })
// The arms of a guard, from the middle out through points of [z, y]
const arms = (metal, line, r, { end = 0.15, flat = 0.75 } = {}) => pair(s => tube(metal, smooth(line.map(([z, y]) => [0, y, z * s])), t => r * mix(1, end, t), { sides: 12, flat: { way: [1, 0, 0], by: flat } }))
const set = (stone, y, r, out, { sides = 8, stretch = 0.7 } = {}) => pair(s => jewel(stone, [s * out, y, 0], r, { turn: [0, 0, -s * 90], stretch, sides }))
const pommel = (metal, y, r, stone) => [turned(metal, [[0, -r], [r * 0.55, -r * 0.88], [r * 0.95, -r * 0.35], [r, 0], [r * 0.8, r * 0.5], [r * 0.5, r * 0.85], [r * 0.62, r * 1.05], [r * 0.5, r * 1.2]], [0, y, 0]), stone && set(stone, y, r * 0.52, r * 0.72)]
const block = metal => turned(metal, smooth([[0.014, 0.045], [0.0225, 0.057], [0.0205, 0.078], [0.013, 0.09]], 4))
const swirl = (metal, y, z, r, turns, start, thick) => tube(metal, scroll([0, y, z], r, turns, { start, tight: 0.2 }), point(thick, 0.2), { sides: 8 })

export const RELICS = {
  // ---- Druids. The wood is alive, and grows round what it carries
  staff_grove: staff(0.9, 0.09, () => [
    around(3, (_, i) => {
      const turn = (y, r, by) => [Math.sin((i / 3) * TAU + by) * r, y, Math.cos((i / 3) * TAU + by) * r]
      return tube(i === 1 ? 'bark_smooth' : 'lacquer_heart', smooth([...list(19).map(k => turn(-0.88 + k * 0.086, 0.0085 + 0.0015 * Math.sin(k * 1.7 + i), k * 0.62)), turn(0.74, 0.03, 12), turn(0.82, 0.076, 12.3), turn(0.92, 0.09, 12.6), turn(1.02, 0.062, 13), turn(1.1, 0.02, 13.6), turn(1.13, 0.026, 15)], 5), t => 0.0105 * (t < 0.1 ? 0.5 + t * 5 : t < 0.8 ? 1 : mix(1, 0.2, (t - 0.8) / 0.2)), { sides: 10, tile: 0.2 })
    }),
    shard('crystal_sap', [0, 0.79, 0], [0, 1.03, 0], 0.036, { sides: 8 }), around(5, (way, i) => shard('crystal_sap', spot(way, 0.012, 0.79), spot(way, 0.05, 0.87 + (i % 2) * 0.025), 0.011)), held('leather_moss', 'gold_polished', 0.0205),
    list(13).map(i => {
      const a = i * 2.4, y = 0.36 + i * 0.033, out = [Math.sin(a), 0, Math.cos(a)]
      return leaf('leaf_spring', spot(out, y < 0.74 ? 0.017 : 0.03 + (y - 0.74) * 0.6, y), add(out, [0, 0.9, 0]), unit([-out[0], 0.6, -out[2]]), 0.062 + (i % 3) * 0.012, 0.017, { curl: -0.3 })
    }),
    tube('lacquer_heart', helix(0.2, 0.78, 0.0185, 2.5), spindle(0.0036), { sides: 7 }), around(6, (way, i) => orb('crystal_sun', 0.006, spot(way, 0.02 + (i % 2) * 0.004, 0.3 + i * 0.075))),
  ]),
  staff_antler: staff(0.9, 0.08, () => [
    haft('lacquer_heart', -0.86, 0.7, 0.0155, { swell: 1.15, foot: 'gold_polished' }), held('leather_moss', 'gold_polished', 0.016), [0.3, 0.46, 0.62].map(y => collar('gold_polished', y, 0.0158)), wound('gold_polished', 0.31, 0.61, 0.0168, 2, 0.0014),
    // A pair of antlers that close into a ring round the moon
    pair(s => {
      const beam = smooth([[0, 0.69, 0], [0, 0.75, s * 0.05], [0, 0.83, s * 0.125], [0, 0.94, s * 0.145], [0, 1.05, s * 0.112], [0, 1.12, s * 0.05]], 8), tine = (i, up, out, long) => tube('bone_polished', smooth([beam[i], add(beam[i], [0, (up + 0.1) * long * 0.5, out * s * long * 0.5]), add(beam[i], [0, (up + 0.5) * long, out * s * long * 0.85])], 6), point(0.0085), { sides: 9 })
      return [tube('bone_polished', beam, t => 0.0155 * (t < 0.75 ? 1 - t * 0.35 : mix(0.74, 0.1, (t - 0.75) * 4)), { sides: 10 }), tine(10, 0.1, 0.9, 0.09), tine(18, 0.3, 0.9, 0.11), tine(26, 0.55, 0.8, 0.1), tine(33, 0.8, 0.5, 0.075)]
    }),
    carved('crystal_moon', [0, 0.94, 0], 0.058, v => [v[0] * 0.42, v[1], v[2]]), ring('gold_polished', [0, 0.94, 0], 0.064, 0.005, { x: AHEAD, y: UP, steps: 36 }), list(4).map(i => {
      const a = (i / 4) * TAU + TAU / 8, at = r => [0, 0.94 + Math.sin(a) * r, Math.cos(a) * r]
      return tube('gold_polished', [at(0.066), at(0.1), at(0.13)], point(0.0034), { sides: 8 })
    }),
    around(6, way => leaf('leaf_gold', spot(way, 0.012, 0.675), add(way, [0, 1.6, 0]), [-way[0], 0.5, -way[2]], 0.066, 0.015, { curl: -0.35 })), orb('gold_polished', 0.024, [0, 0.702, 0]),
    pair(s => [tube('leather_moss', smooth([[0, 0.83, s * 0.125], [0.004, 0.77, s * 0.128], [0, 0.72, s * 0.127]]), 0.0013, { sides: 3 }), orb('crystal_sap', 0.0075, [0, 0.715, s * 0.127]), leaf('leaf_spring', [0, 0.71, s * 0.127], [0.1, -1, 0], [1, 0, 0], 0.05, 0.011), leaf('leaf_spring', [0, 0.71, s * 0.127], [-0.2, -1, 0.35 * s], [1, 0, 0], 0.042, 0.01)]),
  ]),
  mace_seed: mace(0.47, 90, () => [
    haft('lacquer_heart', -0.13, 0.4, 0.0155, { swell: 1.3, foot: 'gold_polished' }), held('leather_moss', 'gold_polished', 0.0162, -0.1, 0.09), list(3).map(i => tube('bark_smooth', helix(0.1, 0.4, t => 0.0165 + t * 0.005, 1.4, { phase: i / 3 }), t => 0.0062 * (0.35 + t * 0.65), { sides: 8 })),
    // A seed that glows, under scales that open at the top
    carved('crystal_sap', [0, 0.485, 0], 0.052, v => [v[0] * 0.82, v[1] * 1.45, v[2] * 0.82]),
    list(6).map(j => around(9, way => {
      const t = j / 5, r = 0.046 * Math.sin(0.5 + t * 1.75), y = 0.405 + t * 0.105
      return leaf(j % 2 ? 'leaf_gold' : 'lacquer_heart', spot(way, r, y), [way[0] * (0.9 - t), 1.1, way[2] * (0.9 - t)], way, 0.046, 0.0185, { curl: 0.5, fold: -0.5, rows: 8 })
    }, j % 2 ? TAU / 18 : 0)),
    collar('gold_polished', 0.398, 0.022), around(5, way => tube('lacquer_heart', smooth([spot(way, 0.016, 0.36), spot(way, 0.036, 0.395), spot(way, 0.05, 0.43), spot(way, 0.062, 0.45)]), point(0.0065, 0.3), { sides: 8 }), 0.3),
  ]),
  // ---- Shamans. Horn, bone, stone and feathers, tied on
  staff_totem: staff(0.84, 0.09, () => [
    haft('lacquer_heart', -0.86, 0.72, 0.0165, { swell: 1.2, foot: 'horn_polished' }), held('leather_brown', 'gold_polished', 0.0168),
    // The skull of a bull, with a spirit in it
    carved('bone_polished', [0, 0.83, 0.018], 0.088, v => {
      const snout = Math.max(0, -v[1]), front = Math.max(0, v[2]), pit = (x, y, z, wide, k = 1) => Math.exp(-((v[0] - x) ** 2 * k + (v[1] - y) ** 2 + (v[2] - z) ** 2) / wide), r = 1 - (pit(0.62, 0.08, 0.75, 0.045) + pit(-0.62, 0.08, 0.75, 0.045)) * 0.5 - (pit(0.16, -0.86, 0.5, 0.03, 3) + pit(-0.16, -0.86, 0.5, 0.03, 3)) * 0.22
      return [v[0] * r * (0.74 - Math.sin(snout * 2.2) * 0.3 + (snout > 0.75 ? (snout - 0.75) * 0.5 : 0) + pit(0.75, 0.25, 0.6, 0.1) * 0.12 + pit(-0.75, 0.25, 0.6, 0.1) * 0.12), v[1] * r * (v[1] > 0 ? 0.72 : 1.35), v[2] * r * (0.5 + front * 0.12) + snout * 0.16]
    }, { rows: 26, sides: 32 }),
    pair(s => [orb('crystal_spirit', 0.012, [s * 0.034, 0.837, 0.052]), tube('horn_polished', smooth([[s * 0.035, 0.868, 0.01], [s * 0.095, 0.872, 0.012], [s * 0.15, 0.91, 0.02], [s * 0.168, 0.985, 0.03], [s * 0.135, 1.05, 0.035]], 4), point(0.0215), { sides: 10 }), [[0.085, 0.02, 0.0028], [0.097, 0.0193, 0.002]].map(([x, r, thick]) => ring('gold_polished', [s * x, 0.872, 0.012], r, thick, { x: UP, y: AHEAD, steps: 24 }))]),
    jewel('crystal_spirit', [0, 0.872, 0.057], 0.015, { turn: [80, 0, 0], stretch: 0.8 }), ring('gold_polished', [0, 0.872, 0.057], 0.0165, 0.0026, { y: [0, 0.985, -0.17], steps: 28 }),
    [0.6, 0.64, 0.68].map((y, i) => collar(i === 1 ? 'enamel_teal' : 'gold_polished', y, 0.0188, 0.014)), tube('leather_brown', helix(0.44, 0.58, 0.018, 9), 0.0028, { sides: 7 }),
    pair(s => list(3).map(i => tassel([[s * 0.02, 0.6, (i - 1) * 0.016], [s * 0.032, 0.58, (i - 1) * 0.016], [s * (0.04 + i * 0.006), 0.53 - i * 0.02, (i - 1) * 0.04]], ['enamel_teal', 'bone_polished', 'enamel_red'][i], i === 1 ? 'quill_red' : 'quill_white', 0.14 - i * 0.015, [s * 0.15, -1, (i - 1) * 0.15]))),
  ]),
  staff_spirits: staff(0.85, 0.09, () => [
    haft('lacquer_ash', -0.86, 0.66, 0.016, { swell: 1.25, foot: 'horn_polished' }), held('leather_brown', 'silver_polished', 0.0165), tube('horn_polished', helix(0.16, 0.6, 0.0175, 3), spindle(0.0042), { sides: 8 }), collar('enamel_teal', 0.63, 0.019, 0.014), collar('silver_polished', 0.6, 0.019, 0.01), collar('silver_polished', 0.66, 0.02, 0.01),
    // Four tusks hold a stone that floats, with smaller ones going round it
    around(4, way => [tube('bone_polished', smooth([spot(way, 0.012, 0.65), spot(way, 0.055, 0.685), spot(way, 0.096, 0.76), spot(way, 0.098, 0.86), spot(way, 0.066, 0.95), spot(way, 0.03, 0.995)], 4), point(0.0135, 0.15), { sides: 10 }), ring('silver_polished', spot(way, 0.1, 0.8), 0.0135, 0.0022, { x: way, y: [-way[2], 0, way[0]], steps: 20 })], TAU / 8),
    jewel('crystal_spirit', [0, 0.83, 0], 0.047, { stretch: 1.75, sides: 10 }), around(8, (way, i) => jewel(i % 2 ? 'crystal_spirit' : 'enamel_teal', spot(way, 0.068, 0.83 + Math.sin(i * 2.4) * 0.03), i % 2 ? 0.007 : 0.01, { stretch: 1.5, sides: 6, turn: [i * 40, i * 70, 0] })),
    ring('silver_polished', [0, 0.83, 0], 0.112, 0.0035, { steps: 36 }), around(16, way => orb('silver_polished', 0.0048, spot(way, 0.112, 0.83))),
    around(4, (way, i) => tassel([spot(way, 0.112, 0.826), spot(way, 0.115, 0.8), spot(way, 0.114, 0.77)], i % 2 ? 'enamel_red' : 'enamel_teal', i % 2 ? 'quill_white' : 'quill_blue', 0.12, [way[0] * 0.12, -1, way[2] * 0.12])),
  ]),
  mace_stone: mace(0.46, 120, () => [
    haft('lacquer_heart', -0.14, 0.52, 0.0158, { swell: 1.1, foot: 'horn_polished' }), held('leather_brown', 'gold_polished', 0.0165, -0.1, 0.09),
    // Polished stone with a waist, and thongs over it
    carved('lapis', [0, 0.455, 0], 0.07, v => [v[0] * 0.66, v[1] * (0.82 - Math.abs(v[2]) * 0.1) * (1 - 0.12 * Math.exp(-(v[2] ** 2) / 0.06)), v[2] * (1.35 + 0.08 * Math.cos(v[1] * 9))], { rows: 18, sides: 32 }),
    pair(s => [tube('gold_polished', circle([0, 0.455, s * 0.045], 1, { x: [0.047, 0, 0], y: [0, 0.056, 0], steps: 36 }), 0.0036, { sides: 9 }), shard('crystal_spirit', [0, 0.455, s * 0.085], [0, 0.455, s * 0.142], 0.017, { sides: 8, root: 0.9, waist: 0.12 }), ring('gold_polished', [0, 0.455, s * 0.09], 0.0205, 0.0036, { y: UP, steps: 28 }), pair(k => tube('leather_brown', smooth([[s * 0.018, 0.375, k * 0.02], [s * 0.045, 0.43, k * 0.012], [s * 0.05, 0.46, -k * 0.004], [s * 0.034, 0.51, -k * 0.022], [s * 0.012, 0.53, -k * 0.012]]), 0.0034, { sides: 8 }))]),
    tube('leather_brown', helix(0.33, 0.392, 0.0185, 7), 0.0044, { sides: 8 }), orb('gold_polished', 0.015, [0, 0.532, 0]), collar('enamel_teal', 0.31, 0.0172, 0.01),
    list(3).map(i => tassel([[0, 0.335, -0.018], [(i - 1) * 0.01, 0.31, -0.03], [(i - 1) * 0.014 - 0.006, 0.27 - i * 0.012, -0.03]], ['enamel_red', 'enamel_teal', 'bone_polished'][i], i === 1 ? 'quill_red' : 'quill_white', 0.1, [(i - 1) * 0.15, -1, -0.15])),
  ]),
  // ---- Necromancers. Bone, black steel and green fire
  staff_bone: staff(0.87, 0.07, () => [
    haft('lacquer_night', -0.86, 0.3, 0.0155, { foot: 'nightsteel_polished' }), held('leather_night', 'silver_polished', 0.016), collar('nightsteel_polished', 0.29, 0.0165, 0.016),
    // The upper half is a spine
    limb('nightsteel_polished', [0, 0.28, 0], [0, 0.78, 0], 0.008, 0.008, { sides: 10 }), list(13).map(i => {
      const y = 0.325 + i * 0.034, k = 1 - Math.abs(i - 6) * 0.018
      return [turned('bone_polished', [[0.008, -0.0125], [0.0165 * k, -0.0115], [0.0178 * k, -0.007], [0.0138 * k, 0], [0.0178 * k, 0.007], [0.0165 * k, 0.0115], [0.008, 0.0125]], [0, y, 0], { sides: 20 }), tube('bone_polished', smooth([[0, y, -0.012], [0, y - 0.004, -0.027], [0, y - 0.014, -0.039]]), point(0.0046), { sides: 8 }), pair(s => tube('bone_polished', smooth([[s * 0.012, y, 0], [s * 0.024, y + 0.002, -0.004], [s * 0.034, y - 0.004, -0.01]]), point(0.0038), { sides: 8 }))]
    }),
    moveBy([
      skull('bone_polished', [0, 0.87, 0.012], 0.078, { glow: 'crystal_soul' }),
      pair(s => tube('horn_polished', smooth([[s * 0.04, 0.905, -0.01], [s * 0.085, 0.935, -0.03], [s * 0.118, 0.915, -0.06], [s * 0.118, 0.855, -0.06], [s * 0.095, 0.82, -0.02], [s * 0.088, 0.835, 0.03], [s * 0.1, 0.865, 0.05]], 6), t => 0.019 * Math.max(0.04, 1 - t ** 1.3) * (1 + 0.07 * Math.sin(t * 90)), { sides: 10 })),
      // Fire comes out of the crown
      ring('nightsteel_polished', [0, 0.925, -0.005], 0.047, 0.0042, { steps: 28 }), around(8, ([x, , z], i) => tube('nightsteel_polished', smooth([[0.047, 0.925], [0.052, 0.95], [0.048, i % 2 ? 0.97 : 0.99]].map(([r, y]) => [x * r, y, z * r - 0.005])), point(0.0045), { sides: 8 })), around(7, (way, i) => flame('flame_soul', spot(way, 0.018, 0.935), [way[0] * 0.2, 1, way[2] * 0.2], way, 0.1 + (i % 3) * 0.028, 0.019)), flame('flame_soul', [0, 0.935, 0], UP, [1, 0, 0], 0.17, 0.022),
    ].flat(9).filter(Boolean), [0, -0.028, 0.012]),
  ]),
  staff_lich: staff(0.86, 0.08, () => [
    haft('lacquer_night', -0.86, 0.66, 0.0155, { swell: 1.2, foot: 'nightsteel_polished' }), held('leather_night', 'silver_polished', 0.016), wound('silver_polished', 0.14, 0.6, 0.0168, 3.5, 0.0013), collar('nightsteel_polished', 0.13, 0.0162), collar('nightsteel_polished', 0.61, 0.0182, 0.016),
    // A hand of bone round a soul
    turned('bone_polished', smooth([[0.014, 0.625], [0.017, 0.65], [0.014, 0.69], [0.019, 0.725], [0.012, 0.745]], 4)), carved('crystal_soul', [0, 0.855, 0], 0.056, v => v),
    around(5, (way, i) => {
      const knots = [spot(way, 0.012, 0.715), spot(way, 0.045, 0.755), spot(way, 0.073, 0.82), spot(way, 0.068, i ? 0.885 : 0.865), spot(way, 0.034, i ? 0.932 : 0.9)]
      return knots.slice(1).map((b, k) => [limb('bone_polished', knots[k], b, 0.0072 - k * 0.0006, 0.0066 - k * 0.0006, { radii: [[0.25, 0.0046], [0.75, 0.0044]], sides: 12, tile: 0.05 }), orb('bone_polished', 0.0078 - k * 0.0007, b), k === 3 && shard('horn_polished', b, add(b, spot(way, -0.022, 0.016)), 0.0052, { sides: 8, root: 0.9, waist: 0.1 })])
    }),
    around(6, (way, i) => flame('flame_soul', spot(way, 0.03, 0.895), [way[0] * 0.25, 1, way[2] * 0.25], way, 0.085 + (i % 2) * 0.03, 0.017), 0.4), pair(s => tube('nightsteel_polished', smooth([[0, 0.64, s * 0.016], [0, 0.66, s * 0.06], [0, 0.73, s * 0.1], [0, 0.83, s * 0.108], [0, 0.92, s * 0.085]], 4), point(0.0078, 0.2), { sides: 10, flat: { way: [1, 0, 0], by: 0.55 } })),
    pair(s => [orb('crystal_soul', 0.0075, [0, 0.655, s * 0.056]), skull('bone_polished', [s * 0.021, 0.575, 0], 0.016, { turn: ([x, y, z]) => [z * s, y, -x * s] })]),
  ]),
  mace_skull: mace(0.47, 60, () => [
    haft('lacquer_night', -0.13, 0.41, 0.0152, { swell: 1.2, foot: null }), grip(-0.11, 0.09, 0.017), pommel('nightsteel_polished', -0.135, 0.02, 'crystal_soul'), collar('nightsteel_polished', 0.1, 0.0162), [0.14, 0.2, 0.26, 0.32].map(y => turned('bone_polished', [[0.014, -0.02], [0.0195, -0.018], [0.021, -0.011], [0.0165, 0], [0.021, 0.011], [0.0195, 0.018], [0.014, 0.02]], [0, y, 0])), collar('nightsteel_polished', 0.365, 0.02, 0.018),
    skull('bone_polished', [0, 0.478, 0.008], 0.07, { glow: 'crystal_soul' }),
    // A band and a strap of black steel round it, and spikes
    tube('nightsteel_polished', circle([0, 0.508, 0.004], 1, { x: [0.0505, 0, 0], y: [0, 0.006, 0.066], steps: 36 }), 0.0052, { flat: { way: UP, by: 1.5 } }), tube('nightsteel_polished', list(17).map(i => {
      const a = mix(0.35, 2.95, i / 16)
      return [0, 0.478 + Math.sin(a) * 0.0625, 0.005 + Math.cos(a) * (a < 1.57 ? 0.0655 : 0.0715)]
    }), 0.005, { flat: { way: [1, 0, 0], by: 1.5 } }),
    [[[0, 0.54, 0], [0, 0.625, 0]], [[0.05, 0.508, 0], [0.115, 0.522, 0]], [[-0.05, 0.508, 0], [-0.115, 0.522, 0]], [[0, 0.506, -0.06], [0, 0.522, -0.128]]].map(([a, b]) => [shard('nightsteel_polished', a, b, 0.0115, { sides: 8, root: 1, waist: 0.05 }), orb('silver_polished', 0.0125, a)]),
  ]),
  // ---- Priests. White enamel, gold and the sun
  staff_sun: staff(0.86, 0.1, () => [
    haft('enamel_pearl', -0.86, 0.68, 0.0155, { swell: 1.1, foot: 'gold_polished' }), held('leather_cream', 'gold_polished', 0.016), [0.2, 0.42, 0.64].map(y => collar('gold_polished', y, 0.0162, 0.014)), wound('gold_polished', 0.215, 0.405, 0.0163, 1, 0.0015), wound('gold_polished', 0.435, 0.625, 0.0165, -1, 0.0015),
    turned('gold_polished', smooth([[0.016, 0.65], [0.026, 0.675], [0.03, 0.69], [0.018, 0.715], [0.012, 0.74]], 4)), around(8, way => leaf('leaf_gold', spot(way, 0.018, 0.67), add(way, [0, 0.7, 0]), [-way[0], 0.8, -way[2]], 0.045, 0.011, { curl: -0.3 })),
    carved('crystal_sun', [0, 0.865, 0], 0.05, v => [v[0] * 0.55, v[1], v[2]]), [[0.056, 0.0052], [0.096, 0.0042]].map(([r, thick]) => ring('gold_polished', [0, 0.865, 0], r, thick, { x: AHEAD, y: UP, steps: 36 })), list(16).map(i => {
      const a = (i / 16) * TAU, at = (r, off = 0) => [0, 0.865 + Math.sin(a) * r + Math.cos(a) * off, Math.cos(a) * r - Math.sin(a) * off], long = i % 2 ? 0.142 : i % 4 ? 0.165 : 0.19
      return [i % 2 ? tube('gold_polished', smooth([at(0.058), at(0.078, 0.008), at(0.108, -0.008), at(long)], 6), point(0.0055, 0.15), { sides: 9, flat: { way: [1, 0, 0], by: 0.6 } }) : shard('gold_polished', at(0.057), at(long), 0.0105, { sides: 4, root: 0.75, waist: 0.22 }), orb('enamel_pearl', 0.0048, at(0.096))]
    }),
    // Wings below the sun
    pair(s => list(5).map(i => leaf('leaf_gold', [0, 0.7 + i * 0.006, s * 0.014], [0, 0.35 + i * 0.28, s], [1, 0, 0], 0.135 - i * 0.017, 0.0135, { curl: 0, fold: 0.2, full: 0.65 }))),
  ]),
  staff_crozier: staff(0.88, 0.09, () => {
    // The crook is a stem that winds in on a stone, with leaves all along its back
    const line = [...smooth([[0, 0.715, 0], [0, 0.765, -0.035], [0, 0.82, -0.078]], 6).slice(0, -1), ...scroll([0, 0.875, 0.005], 0.098, -1.62, { start: Math.PI, tight: 0.34 }).slice(1)], rim = x => tube('enamel_pearl', line.map(([, y, z]) => [x, y, z]), t => mix(0.0068, 0.0025, t), { sides: 8 })
    return [
      haft('lacquer_pale', -0.86, 0.6, 0.0155, { swell: 1.1, foot: 'gold_polished' }), held('leather_cream', 'gold_polished', 0.016), [0.24, 0.44].map(y => collar('gold_polished', y, 0.016)), wound('gold_polished', 0.25, 0.43, 0.0163, 1.5, 0.0013),
      turned('gold_polished', smooth([[0.016, 0.59], [0.024, 0.605], [0.017, 0.62], [0.03, 0.655], [0.017, 0.69], [0.024, 0.705], [0.013, 0.72]], 4)), around(6, way => jewel('gem_sapphire', spot(way, 0.028, 0.655), 0.0075, { turn: [90, (Math.atan2(way[0], way[2]) * 360) / TAU, 0] })),
      tube('gold_polished', line, t => mix(0.0118, 0.0052, t), { sides: 10 }), pair(s => rim(s * 0.0075)), list(8).map(i => {
        const p = line[12 + i * 2], way = unit([0, p[1] - 0.875, p[2] - 0.005])
        return leaf('leaf_gold', add(p, times(way, 0.008)), [0, way[1] + way[2] * 0.7, way[2] - way[1] * 0.7], [1, 0, 0], 0.034, 0.0095, { curl: 0.1 })
      }),
      carved('crystal_sun', [0, 0.875, 0.005], 0.0235, v => [v[0] * 0.8, v[1], v[2]]), ring('gold_polished', [0, 0.875, 0.005], 0.026, 0.0028, { x: AHEAD, y: UP, steps: 36 }),
    ]
  }),
  mace_dawn: mace(0.47, 40, () => [
    haft('enamel_pearl', -0.12, 0.4, 0.0148, { swell: 1.15, foot: null }), grip(-0.11, 0.09, 0.0168, { wrap: 'leather_cream', wire: 'gold_polished' }), pommel('gold_polished', -0.135, 0.021, 'crystal_sun'), [0.1, 0.24, 0.38].map(y => collar('gold_polished', y, 0.0162, 0.014)), wound('gold_polished', 0.115, 0.225, 0.0158, 1, 0.0014), wound('gold_polished', 0.255, 0.365, 0.0162, -1, 0.0014),
    // Eight flanges round a stone, each a thin plate with a curved edge
    around(8, way => {
      const inner = y => 0.012 + 0.026 * Math.sin(Math.min(1, Math.max(0, (y - 0.41) / 0.13)) * Math.PI), at = (r, y, off) => [way[0] * r + way[2] * off, y, way[2] * r - way[0] * off]
      return { shape: 'sheet', texture: 'gold_polished', at: [0, 0, 0], tile: 0.1, double: true, facet: true, rows: smooth([[0.02, 0.395], [0.04, 0.415], [0.066, 0.45], [0.07, 0.485], [0.05, 0.525], [0.022, 0.552]], 5).map(([r, y]) => [[0, -1], [0.7, -1], [1, 0], [0.7, 1], [0, 1]].map(([k, s]) => at(mix(inner(y), r, k), y, s * 0.0032))) }
    }),
    jewel('crystal_sun', [0, 0.475, 0], 0.036, { stretch: 1.6, sides: 16 }), turned('gold_polished', [[0.014, 0.385], [0.028, 0.395], [0.03, 0.402], [0.016, 0.415]]), turned('gold_polished', [[0.024, 0.54], [0.028, 0.549], [0.02, 0.558], [0.01, 0.566], [0.013, 0.574], [0.009, 0.582], [0, 0.612]]), around(8, way => orb('enamel_pearl', 0.005, spot(way, 0.029, 0.398)), TAU / 16),
  ]),
  // ---- Swords of the elements
  sword_ember: sword(1.02, 0.17, () => [
    forged('nightsteel_polished', [[0.07, 0.024], [0.16, 0.026], [0.28, 0.021], [0.42, 0.024, 0.003], [0.56, 0.021, -0.003], [0.7, 0.025, 0.002], [0.82, 0.021], [0.93, 0.013], [1.02, 0]], { deep: 0.0125, core: 'engraved_ember', hone: 'crystal_ember', wide: 0.24, tile: 0.045 }),
    grip(-0.2, 0.055, 0.0158, { wire: 'gold_polished' }), pommel('nightsteel_polished', -0.222, 0.024, 'crystal_ember'), block('nightsteel_polished'), arms('nightsteel_polished', [[0.008, 0.066], [0.045, 0.062], [0.085, 0.08], [0.112, 0.118], [0.108, 0.15]], 0.0115), arms('gold_polished', [[0.012, 0.056], [0.045, 0.046], [0.075, 0.05], [0.092, 0.034]], 0.006), set('crystal_ember', 0.068, 0.0135, 0.017),
    // Fire along both sides of the first of the blade
    pair(s => list(4).map(i => pair(k => flame('flame_ember', [k * 0.004, 0.085 + i * 0.026, s * (0.021 - i * 0.0005)], [k * 0.1, 1, s * (0.55 - i * 0.08)], [k, 0, 0], 0.075 - i * 0.008, 0.0105)))),
  ]),
  sword_frost: sword(1, 0.16, () => [
    forged('crystal_frost', [[0.075, 0.018], [0.13, 0.03], [0.3, 0.026], [0.6, 0.027], [0.8, 0.024], [0.9, 0.016], [1, 0]], { deep: 0.015, core: 'engraved_frost', hone: 'moonsteel_polished', wide: 0.22, tile: 0.045, steps: 4 }),
    grip(-0.185, 0.055, 0.0155, { wrap: 'enamel_blue' }), pommel('silver_polished', -0.205, 0.021, 'crystal_frost'), block('silver_polished'), set('crystal_frost', 0.066, 0.013, 0.018, { sides: 6 }),
    // The guard is ice that grew outwards
    pair(s => [[0.075, 0.02, 0.115, 0.014], [0.07, 0.06, 0.085, 0.0115], [0.065, -0.01, 0.085, 0.0105], [0.08, 0.1, 0.06, 0.009]].map(([y, rise, long, r], i) => shard('crystal_frost', [0, y, s * 0.008], [(i % 2 ? 1 : -1) * 0.008, y + rise, s * (0.01 + long)], r, { waist: 0.45, root: 0.75 }))), pair(s => list(3).map(i => shard('crystal_frost', [0, 0.14 + i * 0.1, s * 0.022], [0, 0.185 + i * 0.1, s * (0.046 - i * 0.004)], 0.0065))),
  ]),
  sword_storm: sword(1.02, 0.16, () => [
    // A blade in two prongs, with lightning between them
    pair(s => forged('steel_polished', [[0.08, 0.011, s * 0.011], [0.2, 0.011, s * 0.016], [0.45, 0.0105, s * 0.0175], [0.7, 0.01, s * 0.017], [0.86, 0.0085, s * 0.014], [0.96 + s * 0.04, 0.0003, s * 0.009]], { deep: 0.0105, core: 'engraved_storm', wide: 0.34, bevel: 0.6, tile: 0.045 })),
    pair(s => tube('crystal_storm', list(27).map(i => [s * 0.0025 * Math.sin(i * 1.9), 0.09 + i * 0.031, (i % 2 ? 1 : -1) * 0.0052 * Math.sin(Math.min(1, i / 4) * 1.57) * s]), point(0.0017, 0.7), { sides: 4 })),
    grip(-0.185, 0.055, 0.0155, { wire: 'gold_polished' }), pommel('gold_polished', -0.205, 0.021, 'crystal_storm'), block('gold_polished'), set('crystal_storm', 0.068, 0.0135, 0.018),
    // Wings for a guard
    arms('gold_polished', [[0.01, 0.066], [0.05, 0.06], [0.095, 0.072], [0.125, 0.102]], 0.0085), pair(s => list(5).map(i => pair(k => leaf('leaf_gold', [k * 0.003, 0.066 + i * 0.003, s * (0.024 + i * 0.018)], [0, 1 - i * 0.06, s * (0.4 + i * 0.16)], [k, 0, 0], 0.052 + i * 0.005, 0.0095, { curl: 0.04, full: 0.6 })))),
  ]),
  sword_earth: sword(0.98, 0.15, () => [
    forged('steel_polished', [[0.08, 0.03], [0.14, 0.034], [0.24, 0.031], [0.6, 0.033], [0.8, 0.034], [0.88, 0.028], [0.98, 0]], { deep: 0.015, core: 'engraved_earth', wide: 0.34, bevel: 0.66, tile: 0.06, steps: 5 }),
    grip(-0.18, 0.055, 0.0162, { wrap: 'leather_moss', wire: 'gold_polished' }), jewel('malachite', [0, -0.203, 0], 0.028, { sides: 10 }), collar('gold_polished', -0.18, 0.0168, 0.009),
    // Cut stone with gold round it
    { shape: 'sheet', texture: 'malachite', at: [0, 0, 0], tile: 0.1, double: true, facet: true, rows: [[0.1, 0.0001, 0.0001, 0.092], [0.1, 0.008, 0.011, 0.092], [0.092, 0.012, 0.019, 0.088], [0.04, 0.015, 0.018, 0.072], [0, 0.02, 0.026, 0.07], [-0.04, 0.015, 0.018, 0.072], [-0.092, 0.012, 0.019, 0.088], [-0.1, 0.008, 0.011, 0.092], [-0.1, 0.0001, 0.0001, 0.092]].map(([z, x, y, mid]) => [[1, 0.45], [0.45, 1], [-0.45, 1], [-1, 0.45], [-1, -0.45], [-0.45, -1], [0.45, -1], [1, -0.45], [1, 0.45]].map(([a, b]) => [a * x, mid + b * y, z])) },
    pair(s => [[0.096, 0.09, 0.016, 0.0105], [0.03, 0.072, 0.02, 0.0165]].map(([z, y, high, wide]) => tube('gold_polished', circle([0, y, s * z], 1, { x: [wide, 0, 0], y: [0, high, 0], steps: 24 }), 0.0026, { sides: 8 }))), set('crystal_sap', 0.07, 0.0145, 0.021, { stretch: 0.6 }), pair(s => jewel('gem_emerald', [0, 0.092, s * 0.101], 0.009, { turn: [s * 90, 0, 0] })), pair(s => pair(k => shard('crystal_sap', [k * 0.004, 0.105, s * 0.024], [k * 0.007, 0.17, s * 0.036], 0.0065))),
  ]),
  sword_tide: sword(0.93, 0, () => [
    // Curved, and sharp on the outside
    forged('moonsteel_polished', [[0.07, 0.016], [0.18, 0.0165, -0.002], [0.36, 0.018, -0.006], [0.54, 0.021, 0.002], [0.7, 0.022, 0.024], [0.82, 0.017, 0.054], [0.93, 0, 0.098]], { deep: 0.0095, core: 'engraved_tide', hone: 'silver_polished', wide: 0.26, tile: 0.05, back: true, hollow: 0.82, steps: 8 }),
    grip(-0.125, 0.052, 0.0152, { wrap: 'enamel_blue' }), block('silver_polished'), set('crystal_tide', 0.066, 0.0125, 0.018, { sides: 10 }),
    // A wave that breaks over the hand, and a shell at its foot
    tube('silver_polished', smooth([[0, 0.06, 0.006], [0, 0.062, 0.04], [0, 0.035, 0.07], [0, -0.03, 0.074], [0, -0.09, 0.056], [0, -0.135, 0.016]], 8), spindle(0.0075, 0.5), { sides: 10 }), swirl('silver_polished', 0.083, 0.047, 0.0205, 1.3, -1.4, 0.0052), tube('silver_polished', [...smooth([[0, 0.06, -0.006], [0, 0.056, -0.035], [0, 0.06, -0.058]], 5).slice(0, -1), ...scroll([0, 0.078, -0.058], 0.018, -1.3, { start: -1.57, tight: 0.2 })], t => mix(0.0078, 0.002, t), { sides: 10 }),
    list(4).map(i => orb('pearl', 0.0055 - i * 0.0006, [0, 0.036 - i * 0.024, [0.0765, 0.0795, 0.0805, 0.0785][i]])), carved('silver_polished', [0, -0.142, 0], 0.023, v => {
      const rib = 1 + 0.07 * Math.cos(Math.atan2(v[0], v[2]) * 12)
      return [v[0] * 0.75 * rib, v[1] * 0.85, v[2] * rib]
    }, { rows: 12, sides: 48 }), orb('pearl', 0.0105, [0, -0.166, 0]),
  ]),
  // ---- Elves. Long curves, pale wood, moon steel and leaves
  sword_elven: sword(1.04, 0.17, () => [
    forged('moonsteel_polished', [[0.08, 0.0145], [0.2, 0.0135, -0.003], [0.42, 0.0145, -0.006], [0.64, 0.0185, -0.002], [0.82, 0.0185, 0.012], [0.95, 0.0125, 0.034], [1.06, 0, 0.066]], { deep: 0.0085, core: 'engraved_vine', hone: 'silver_polished', wide: 0.3, tile: 0.055, back: true, hollow: 0.8, steps: 8 }),
    turned('lacquer_pale', smooth([[0.0125, -0.215], [0.0152, -0.15], [0.0142, -0.06], [0.0152, 0.02], [0.0125, 0.06]], 5), [0, 0, 0], { tile: 0.25 }), wound('gold_polished', -0.21, 0.055, 0.0152, 2.5, 0.0013), collar('gold_polished', 0.056, 0.0132, 0.007),
    // Two leaves hold the blade, and the guard goes one way up and the other way down
    pair(s => leaf('leaf_silver', [s * 0.009, 0.05, 0], [s * 0.06, 1, 0], [s, 0, 0], 0.115, 0.014, { curl: -0.06, fold: -0.2 })), set('crystal_moon', 0.062, 0.0095, 0.0145),
    [[[0, 0.062, 0.004], [0, 0.062, 0.035], [0, 0.08, 0.068], [0, 0.115, 0.084]], [[0, 0.062, -0.004], [0, 0.06, -0.035], [0, 0.038, -0.066], [0, 0, -0.074]]].map(line => tube('moonsteel_polished', smooth(line), point(0.0072, 0.1), { sides: 10 })), swirl('gold_polished', 0.084, 0.039, 0.0125, 1.2, -1.57, 0.0026), swirl('gold_polished', 0.037, -0.037, 0.0125, 1.2, 1.57, 0.0026),
    tube('moonsteel_polished', smooth([[0, -0.205, 0], [0, -0.235, -0.002], [0, -0.258, -0.016], [0, -0.266, -0.036]]), t => 0.0145 * mix(1, 0.12, ease(t)), { sides: 10 }), around(5, way => leaf('leaf_silver', spot(way, 0.012, -0.215), [way[0] * 0.15, 1, way[2] * 0.15], way, 0.05, 0.008, { curl: -0.02 })), collar('gold_polished', -0.215, 0.013, 0.006),
  ]),
  dagger_elven: swung(0.0145, { hits: [edge(0.08, 0.3), tip(0.34)], parts: () => [
    forged('moonsteel_polished', [[0.055, 0.009], [0.09, 0.0155], [0.15, 0.014], [0.22, 0.0175], [0.28, 0.013], [0.345, 0]], { deep: 0.0075, core: 'engraved_vine', hone: 'silver_polished', wide: 0.34, tile: 0.055, steps: 8 }),
    turned('lacquer_pale', smooth([[0.0105, -0.07], [0.0145, -0.035], [0.0135, 0.01], [0.011, 0.04]], 5), [0, 0, 0], { tile: 0.25 }), wound('gold_polished', -0.066, 0.036, 0.0142, 1.5, 0.0011), collar('gold_polished', 0.04, 0.0115, 0.005), collar('gold_polished', -0.07, 0.0108, 0.005),
    pair(s => [tube('moonsteel_polished', smooth([[0, 0.046, s * 0.004], [0, 0.042, s * 0.022], [0, 0.052, s * 0.042], [0, 0.076, s * 0.05]]), point(0.0054, 0.1), { sides: 10 }), leaf('leaf_silver', [s * 0.006, 0.04, 0], [s * 0.08, 1, 0], [s, 0, 0], 0.06, 0.009, { curl: -0.08, fold: -0.2 })]), carved('crystal_moon', [0, -0.09, 0], 0.0105, v => v, { rows: 14, sides: 20 }), around(5, way => leaf('leaf_silver', spot(way, 0.008, -0.072), [way[0] * 0.75, -1, way[2] * 0.75], way, 0.026, 0.007, { curl: -0.5 })),
  ] }),
  glaive_elven: swung(0.0155, { two: 0.42, hits: [edge(0.75, 1.15, 0.02), tip(1.24, 0.07)], parts: () => [
    haft('lacquer_pale', -0.82, 0.66, 0.0148, { foot: 'moonsteel_polished' }), held('leather_moss', 'gold_polished', 0.0153), wound('gold_polished', 0.36, 0.63, 0.0156, 1.5, 0.0013), [0.35, 0.64].map(y => collar('gold_polished', y, 0.0152)),
    forged('moonsteel_polished', [[0.7, 0.012], [0.76, 0.02, 0.002], [0.84, 0.0215, 0.001], [0.96, 0.027, 0], [1.08, 0.028, 0.012], [1.17, 0.018, 0.04], [1.25, 0, 0.078]], { deep: 0.0105, core: 'engraved_vine', hone: 'silver_polished', wide: 0.24, tile: 0.055, back: true, hollow: 0.8, steps: 8 }),
    turned('moonsteel_polished', smooth([[0.0152, 0.64], [0.019, 0.665], [0.0145, 0.7], [0.01, 0.725]], 4)), pair(s => leaf('leaf_silver', [s * 0.0125, 0.655, 0], [s * 0.02, 1, 0], [s, 0, 0], 0.15, 0.0165, { curl: -0.05, fold: -0.2 })), set('crystal_moon', 0.672, 0.0095, 0.017),
    tube('moonsteel_polished', [...smooth([[0, 0.67, -0.008], [0, 0.69, -0.034], [0, 0.735, -0.055]]).slice(0, -1), ...scroll([0, 0.742, -0.037], 0.019, -1.25, { start: Math.PI + 0.35, tight: 0.2 })], t => mix(0.0068, 0.0014, t), { sides: 10 }), tube('moonsteel_polished', smooth([[0, 0.67, 0.008], [0, 0.69, 0.036], [0, 0.735, 0.054], [0, 0.785, 0.05]]), point(0.0068, 0.1), { sides: 10 }), list(4).map(i => leaf('leaf_spring', [0, 0.5 - i * 0.035, i % 2 ? 0.0145 : -0.0145], [0.1, 1, i % 2 ? 0.9 : -0.9], [1, 0, 0], 0.036, 0.0085)),
  ] }),
  staff_moon: staff(0.9, 0.08, () => {
    // A crescent of two long stems, with the stone hung in it
    const long = smooth([[0, 0.655, 0], [0, 0.71, 0.045], [0, 0.79, 0.1], [0, 0.9, 0.118], [0, 1.01, 0.08], [0, 1.1, -0.006]], 8), short = smooth([[0, 0.655, 0], [0, 0.71, -0.04], [0, 0.78, -0.078], [0, 0.86, -0.088], [0, 0.94, -0.068]], 8)
    return [
      haft('lacquer_ash', -0.86, 0.66, 0.015, { swell: 1.05, foot: 'moonsteel_polished' }), held('leather_night', 'silver_polished', 0.0155), wound('moonsteel_polished', 0.2, 0.66, 0.0155, 2, 0.0015, { strands: 3 }), [0.19, 0.66].map(y => collar('silver_polished', y, 0.0156, 0.01)),
      [long, short].map(line => tube('moonsteel_polished', line, point(0.0095, 0.3), { sides: 14, flat: { way: [1, 0, 0], by: 0.7 } })), pair(s => swirl('silver_polished', 0.735, s * 0.033, 0.0225, 1.4 * s, s > 0 ? 0.6 : Math.PI - 0.6, 0.0031)),
      list(7).map(i => {
        const k = 9 + i * 4, p = long[k], way = unit([0, long[k + 1][1] - p[1], long[k + 1][2] - p[2]])
        return leaf('leaf_silver', p, [0, way[1] - way[2] * 0.8, way[2] + way[1] * 0.8], [1, 0, 0], 0.046 - i * 0.003, 0.0105, { curl: 0.06 })
      }),
      jewel('crystal_moon', [0, 0.885, 0.012], 0.032, { stretch: 1.7, sides: 10 }), ring('gold_polished', [0, 0.885, 0.012], 0.0335, 0.0022, { steps: 36 }), tube('silver_polished', [[0, 1.092, 0.004], [0, 1, 0.012], [0, 0.937, 0.012]], 0.0009, { sides: 3 }), [0.965, 0.995, 1.025].map((y, i) => orb('pearl', 0.0048 - i * 0.0007, [0, y, 0.0115])),
    ]
  }),
  mace_elven: mace(0.49, 30, () => [
    haft('lacquer_pale', -0.1, 0.41, 0.0148, { foot: null }), tube('moonsteel_polished', smooth([[0, -0.095, 0], [0, -0.125, -0.002], [0, -0.148, -0.016], [0, -0.154, -0.034]]), t => 0.0142 * mix(1, 0.12, ease(t)), { sides: 10 }), held('leather_moss', 'gold_polished', 0.0154, -0.085, 0.085), wound('gold_polished', 0.1, 0.4, 0.015, 2, 0.0012),
    // A bud of steel leaves round a moonstone
    around(6, way => ({ shape: 'sheet', texture: 'moonsteel_polished', at: [0, 0, 0], tile: 0.1, double: true, rows: smooth([[0.022, 0.612, 0.0006], [0.032, 0.575, 0.005], [0.049, 0.525, 0.0105], [0.05, 0.475, 0.0135], [0.03, 0.43, 0.011], [0.013, 0.405, 0.004]]).map(([r, y, w]) => list(7).map(j => {
      const u = j / 3 - 1, far = r + 0.009 * (1 - Math.abs(u)) ** 1.3
      return [way[0] * far + way[2] * w * u, y, way[2] * far - way[0] * w * u]
    })) })),
    around(6, way => leaf('leaf_gold', spot(way, 0.014, 0.4), add(way, [0, 0.9, 0]), [-way[0], 0.8, -way[2]], 0.044, 0.0095, { curl: -0.3 }), TAU / 12), jewel('crystal_moon', [0, 0.49, 0], 0.028, { stretch: 1.8, sides: 10 }), collar('gold_polished', 0.404, 0.0155, 0.009), turned('moonsteel_polished', [[0.02, 0.6], [0.0235, 0.606], [0.012, 0.616], [0.006, 0.63], [0, 0.665]]),
  ]),
  bow_elven: { mount: 'upright_l', hold: { r: 0.0145 }, hands: 2, string: [0, 0, -0.17], parts: () => [
    pair(s => {
      const limbs = smooth([[0, 0, 0], [0, s * 0.055, 0.002], [0, s * 0.1, 0.014], [0, s * 0.24, 0.012], [0, s * 0.42, -0.055], [0, s * 0.58, -0.15], [0, s * 0.68, -0.185], [0, s * 0.75, -0.165], [0, s * 0.785, -0.125]], 7)
      return [
        tube('lacquer_pale', limbs, t => 0.0142 * mix(1, 0.28, t ** 0.8), { sides: 12, tile: 0.25 }), tube('gold_polished', limbs.slice(13, 47).map(([, y, z], i) => [Math.sin(i * 0.4) * 0.0125 * (1 - i / 60), y, z + Math.cos(i * 0.4) * 0.0125 * (1 - i / 60)]), spindle(0.0016, 0.3), { sides: 6 }), leaf('leaf_silver', [0, s * 0.075, 0.021], [0, s, 0.06], AHEAD, 0.13, 0.0125, { curl: -0.08 }),
        [0, 1].map(i => leaf('leaf_gold', limbs[35 + i * 6], [0, s, 0.9], [1, 0, 0], 0.044 - i * 0.008, 0.0095, { curl: 0.1 })), orb('crystal_moon', 0.0068, limbs.at(-1)), collar('gold_polished', s * 0.066, 0.0145, 0.006), tube('cotton_white', [limbs[43], [0, 0, -0.17]], 0.0011, { sides: 4 }),
      ]
    }),
    turned('leather_moss', [[0.0142, -0.062], [0.0152, -0.05], [0.0152, 0.05], [0.0142, 0.062]], [0, 0, 0], { open: 'both' }), tube('gold_polished', helix(-0.06, 0.06, 0.0154, 5), 0.0009, { sides: 3 }), jewel('crystal_moon', [0, 0.088, 0.025], 0.008, { turn: [90, 0, 0] }),
  ] },
  shield_elven: { mount: 'upright_l', hold: { kind: 'power', r: 0.013 }, kind: 'shield', parts: t => {
    // A long leaf, bent round the arm, with a vein down its middle
    const wide = v => 0.2 * Math.max(0.001, v < 0.36 ? Math.sin((v / 0.36) * 1.57) ** 0.75 : Math.cos(((v - 0.36) / 0.64) * 1.57) ** 0.85), rows = list(33).map(i => i / 32)
    const at = (v, u, z = 0) => [u * wide(v), 0.46 - v * 0.98, 0.088 + z + 0.05 * (1 - u * u) * Math.min(1, wide(v) / 0.1) + 0.012 * Math.sin(v * Math.PI) * (1 - Math.abs(u)) ** 4]
    return [
      turned('leather_moss', [[0.012, -0.075], [0.0135, -0.06], [0.0135, 0.06], [0.012, 0.075]]), pair(s => tube('moonsteel_polished', smooth([[0, s * 0.072, 0], [0, s * 0.095, 0.03], [0, s * 0.1, 0.1]]), 0.0075, { sides: 10 })),
      [[t ?? 'enamel_green', 0.006], ['lacquer_pale', -0.004]].map(([texture, z]) => ({ shape: 'sheet', texture, at: [0, 0, 0], tile: 0.3, double: true, rows: rows.map(v => list(21).map(j => at(v, j / 10 - 1, z))) })),
      pair(s => tube('moonsteel_polished', rows.map(v => at(v, s)), 0.0085, { sides: 10 })), tube('moonsteel_polished', rows.map(v => at(v, 0, 0.008)), t => 0.0075 * mix(1, 0.4, t), { sides: 10 }),
      // Veins that end in scrolls
      pair(s => list(5).map(i => {
        const v = 0.3 + i * 0.12, line = smooth([[v + 0.06, 0.02], [v + 0.01, 0.25], [v - 0.05, 0.52], [v - 0.075, 0.74]]), [end, u] = line.at(-1), far = Math.max(0.05, wide(end)), r = 0.024 * (1 - i * 0.12)
        return [tube('gold_polished', line.map(([v, u]) => at(v, u * s, 0.009)), t => mix(0.0036, 0.0022, t), { sides: 8 }), tube('gold_polished', list(25).map(k => {
          const a = (k / 24) * 7.5, near = r * mix(1, 0.15, k / 24)
          return at(end + r - Math.cos(a) * near, (u + (Math.sin(a) * near) / far) * s, 0.009)
        }), t => mix(0.0022, 0.0012, t), { sides: 7 })]
      })),
      carved('crystal_moon', [0, 0.125, 0.16], 0.033, v => [v[0], v[1] * 1.5, v[2] * 0.55]), tube('gold_polished', circle([0, 0.125, 0.154], 1, { x: [0.037, 0, 0], y: [0, 0.054, 0], steps: 28 }), 0.0042, { sides: 10 }), list(8).map(i => {
        const a = (i / 8) * TAU + TAU / 16, way = [Math.sin(a), Math.cos(a), 0]
        return leaf('leaf_silver', add([0, 0.125, 0.154], [way[0] * 0.036, way[1] * 0.053, 0]), way, AHEAD, 0.052, 0.0125, { curl: -0.1 })
      }),
    ]
  } },
}
