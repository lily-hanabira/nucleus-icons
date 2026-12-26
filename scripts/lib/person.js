// Puts people together from the textures of the world kit, as a list of parts for mesh.js. Runs in any JS host.
// A look names the species, the build, the face, skin, eyes, hair, clothes and gear, and every one can change on its own.
// Everyone is made upright with their arms down, on the skeleton in humanoid.js, and rig.js takes them from there
import { retargetProfile } from './retarget.js'
import { DEEP, HIGH, LINE, PEAKED, SKULL, chance, combed, strand, tail } from './hair.js'
import { add, cross, deg, mix, nudge, sub, through, times, unit } from './bones.js'
import { adultContour, anatomyOf, handDefaults, armProfile, legShape, lifeStages, robustFrame } from './anatomy.js'
import { BUILDS, SPECIES, bind, measure, mount, toesOf } from './humanoid.js'
import { hoseOf } from './hosiery.js'
import { gear as find } from './gear.js'
import { boxOf } from './things.js'
import { ball, box, boned, fixed, lathe, limb, panel } from './shapes.js'
import { footSkin, worn as hosed } from './foot.js'
import { footwear, shoe, shoeOf, showing, stands } from './shoe.js'
import { facialSurface } from './facial-surface.js'
import { BROWS, EYES, MOUTHS, SHAPED } from './visage.js'

import { handSkin } from './hand.js'
import { SHORTS, cutFor, dressOf, skirtOf } from './skirt.js'
import { TRUNK, leansOn, onBody, strapOf, trunkOf } from './torso.js'
export { BROWS, EYES, MOUTHS }
export const LIPS = Object.keys(SHAPED)
// What can be picked for each feature, by the name of its texture
export const IRISES = ['blue', 'grey', 'green', 'hazel', 'brown', 'dark', 'violet', 'amber', 'cat', 'blind', 'red', 'arcane']
export const MARKS = ['freckles', 'blush', 'wrinkles_brow', 'wrinkles_eyes', 'wrinkles_mouth', 'dimples', 'spots', 'mole', 'scar_cheek', 'scar_eye', 'vitiligo', 'burn', 'bruise', 'dirt', 'eyeshadow', 'kohl', 'warpaint', 'tattoo', 'gills', 'scales']
export const BEARDS = ['full', 'short', 'goatee', 'moustache', 'handlebar', 'sideburns', 'stubble']
export const WORN = ['glasses_round', 'glasses_square', 'sunglasses', 'eyepatch', 'mask']
export const SKINS = ['porcelain', 'fair', 'rose', 'freckled', 'golden', 'tan', 'olive', 'brown', 'umber', 'deep', 'wrinkled', 'tattooed', 'stitched', 'veined', 'undead', 'green', 'blue', 'grey', 'violet', 'red']
export const HAIRS = ['black', 'brown', 'auburn', 'blonde', 'grey', 'white', 'blue', 'pink', 'curly_black', 'curly_brown']

// The bones under the face. masculine runs from -1, feminine, to 1. The others add to what that gives, also from -1 to 1:
// weight, age, jaw (width), chin (how far it stands out), cheek (bones), brow (ridge), lips, long (the lower face), top (the forehead)
export const FACES = {
  even: {},
  feminine: { masculine: -0.8 },
  feminine_soft: { masculine: -0.9, weight: 0.5, cheek: -0.2, lips: 0.3 },
  feminine_sharp: { masculine: -0.7, weight: -0.5, cheek: 0.9, jaw: 0.2, lips: 0.3 },
  feminine_strong: { masculine: -0.4, jaw: 0.6, chin: 0.4, cheek: 0.4 },
  masculine: { masculine: 0.8 },
  masculine_soft: { masculine: 0.45, weight: 0.5, jaw: -0.3, cheek: -0.2 },
  masculine_sharp: { masculine: 0.7, weight: -0.6, cheek: 0.6, chin: 0.4, long: 0.3 },
  masculine_heavy: { masculine: 1, weight: 0.4, jaw: 0.8, brow: 0.7, chin: 0.6 },
  round: { weight: 0.9, jaw: -0.3, chin: -0.4 },
  long: { weight: -0.4, long: 0.8, jaw: -0.2 },
  gaunt: { masculine: 0.2, weight: -1, age: 0.6, cheek: 0.8 },
  elder_feminine: { masculine: -0.6, age: 0.9, weight: -0.2 },
  elder_masculine: { masculine: 0.6, age: 0.9, weight: -0.1 },
  oval: { masculine: -0.3, weight: 0.1, jaw: -0.1 },
  square: { masculine: 0.2, jaw: 1, chin: 0.2, top: 0.5 },
  heart: { masculine: -0.7, top: 1, cheek: 0.5, jaw: -0.9, chin: 0.1 },
  diamond: { cheek: 1, top: -0.9, jaw: -0.6, weight: -0.3 },
  triangle: { masculine: -0.2, top: 0.6, jaw: -1.3, chin: 0.3, weight: -0.3 },
  pear: { top: -1, jaw: 0.9, weight: 0.6 },
  oblong: { long: 1, jaw: 0.5, weight: -0.3, top: 0.2 },
  chiseled: { masculine: 0.8, jaw: 0.9, weight: -0.8, cheek: 0.7, chin: 0.5, brow: 0.4 },
  youth: { masculine: -0.15, weight: 0.25, age: -0.6, brow: -0.6, chin: -0.4 },
}
// Width of the wings, how far the tip stands out, how far down it comes, the height of the bridge and a hump half way
const NOSE = { button: [0.85, 0.75, -0.5, 0.55, -0.4], straight: [0.9, 1, 0, 1, 0], broad: [1.6, 0.85, 0.1, 0.55, 0], long: [0.9, 1.25, 0.9, 1.1, 0.2], hooked: [1, 1.2, 0.8, 1.25, 1], flat: [1.4, 0.55, 0, 0.25, 0], narrow: [0.65, 1.05, 0.1, 1.2, 0], bulbous: [2.3, 1.45, 0.3, 0.8, 0], huge: [1.7, 2.2, 1.6, 1.7, 1], none: [0, 0, 0, 0, 0] }
export const NOSES = Object.keys(NOSE)
// From under the chin to the crown, half as wide as the head. Eyes are at 0.1175, the mouth at 0.052
// Degrees round the front, and from what height to what height
const FRONT = [104, 0.015, 0.18], WIDE = [200, 0, 0.19]
const pair = (x, y, z, rx, ry, rz, px, py, pz) => [[x, y, z, rx, ry, rz, px, py, pz], [-x, y, z, rx, ry, rz, -px, py, pz]]

function skullBumps({ masculine: m = 0, weight = 0, jaw = 0, cheek = 0, brow = 0, long = 0, age = 0, top = 0, brute = 0, dome = 0,
  vault = 0, occiput = 0, forehead = 0, humanProfile = false }) {
  return [
    // Continue the receding forehead into the hairline and frontal vault.
    ...(humanProfile ? [[0, 0.188, 0.078, 0.121, 0.105, 0.123, 0, 0, -0.019]] : []),
    // Carry the temple and forehead through the scalp and hair without changing stature.
    ...pair(0.068, 0.178, -0.015, 0.066, 0.078, 0.149, 0.009 * vault, 0, 0),
    [0, 0.147, -0.096, 0.11, 0.102, 0.104, 0, 0, -0.014 * occiput],
    [0, 0.187, 0.075, 0.103, 0.067, 0.095, 0, 0, 0.012 * forehead],
    // Orcs and ogres: a low skull, a forehead that runs back from a shelf over the eyes, and a jaw wider than the cheeks that
    // stands out in front of the upper lip
    ...(brute ? [
      [0, 0.225, 0.01, 0.15, 0.1, 0.17, 0, -0.03 * brute, -0.01 * brute], ...pair(0.07, 0.205, 0, 0.065, 0.06, 0.13, -0.004 * brute, 0, 0), [0, 0.182, 0.085, 0.095, 0.055, 0.08, 0, 0, -0.02 * brute],
      [0, 0.139, 0.095, 0.09, 0.0185, 0.07, 0, -0.004 * brute, 0.0175 * brute], ...pair(0.064, 0.03, 0.01, 0.06, 0.06, 0.08, 0.013 * brute, -0.004 * brute, 0.004 * brute), ...pair(0.062, 0.085, 0.045, 0.04, 0.035, 0.06, 0.005 * brute, 0, 0.002 * brute),
      [0, 0.02, 0.085, 0.068, 0.046, 0.08, 0, 0, 0.016 * brute], ...pair(0.028, 0.004, 0.07, 0.03, 0.026, 0.05, 0.005 * brute, 0, 0),
    ] : []),
    ...(dome ? [[0, 0.2, -0.01, 0.17, 0.1, 0.19, 0, 0.03 * dome, 0], ...pair(0.07, 0.175, -0.01, 0.07, 0.08, 0.14, 0.016 * dome, 0, 0), [0, 0.17, -0.1, 0.12, 0.09, 0.09, 0, 0, -0.024 * dome]] : []),
    [0, 0.13, -0.1, 0.1, 0.1, 0.08, 0, 0, -0.014], // the back of the head
    [0, 0.012, 0.055, 0.06, 0.062, 0.075, 0, 0, 0.013 + weight * 0.001], // the lower face comes forward
    [0, 0.034, 0.07, 0.078, 0.07, 0.09, 0, 0, 0.0135 + m * 0.001], // so that lips and chin stand nearly under the brow
    [0, 0.17, 0.09, 0.07, 0.04, 0.05, 0, 0, -0.002 - m * 0.003], // a brow that slopes back, or a round one
    ...pair(0.07, 0.158, 0.045, 0.035, 0.04, 0.045, -0.004, 0, -0.002), // temples
    ...pair(0.062, 0.175, 0.03, 0.05, 0.055, 0.08, top * 0.006, 0, top * 0.002), // how wide the forehead is
    ...pair(0.026, 0.137, 0.085, 0.034, 0.015, 0.05, 0.001, 0, 0.0035 + (m + brow) * 0.0035), // the ridge over the eyes
    ...pair(0.062, 0.028, 0.005, 0.04, 0.034, 0.05, 0.002 + m * 0.006 + jaw * 0.0085 + weight * 0.005, -0.002 + m * -0.004, 0.002), // corners of the jaw
    ...pair(0.042, 0.014, 0.05, 0.034, 0.03, 0.05, m * 0.0035 + jaw * 0.0055 + weight * 0.003, -long * 0.004, 0), // and the line down to the chin
    ...pair(0.052, 0.094, 0.06, 0.03, 0.022, 0.05, 0.003 + cheek * 0.003, 0, 0.002 + cheek * 0.002 - m * 0.0008), // cheekbones
    ...pair(0.05, 0.062, 0.062, 0.03, 0.03, 0.05, weight * 0.007 - 0.0012 - Math.max(0, m) * 0.0016 - age * 0.003 - cheek * 0.001, 0, weight * 0.005 - 0.0006 - Math.max(0, m) * 0.0012 - age * 0.0015), // cheeks
  ]
}
// Only the scalp and neck still use local offsets. The facial surface
// takes over from the temples to the chin in visage.js.
function faceBumps(face) {
  const { masculine: m = 0, weight = 0 } = face
  return [
    ...skullBumps(face),
    [0, -0.024, 0.045, 0.015, 0.016, 0.03, 0, 0, 0.0015 + Math.max(0, m) * 0.0055], // throat
    ...pair(0.03, -0.045, 0.035, 0.013, 0.05, 0.04, 0, 0, 0.003), // cords of the neck
    ...(weight > 0 ? [[0, -0.002, 0.045, 0.05, 0.02, 0.05, 0, -0.011 * weight, 0.004 * weight]] : []),
  ]
}
// What stands away from the head. A haircut keeps close at the hairline and grows fuller behind it
const full = (top, side, behind) => [[0, 0.235, -0.015, 0.17, 0.11, 0.19, 0, top * 0.75, 0], ...pair(0.085, 0.14, -0.035, 0.06, 0.1, 0.085, side, 0, 0), [0, 0.13, -0.11, 0.1, 0.12, 0.08, 0, 0, -behind]]
const fall = (hair, low, r, extra) => lathe(hair, [[r * 0.82, low], [r, low + (0.1 - low) * 0.3], [0.1, 0.07], [0.094, 0.14], [0.084, 0.185]], [0, 0, -0.012], { arc: 218, turn: [0, 180, 0], open: 'both', double: true, sides: 14, stretch: DEEP, tile: 0.2, follow: { axis: 'y', stops: [['lock', low * 0.95 - 0.02], ['mane', Math.min(0.06, low * 0.2 + 0.05)], ['head', 0.13]] }, ...extra })
// Hair wound round itself
const coil = (hair, [x, y, z], r) => [ball(hair, r * 0.8, [x, y, z], { tile: 0.11 }), ...[-0.55, -0.1, 0.4].flatMap((h, n) => [0, 1, 2].map(k => ({ shape: 'lock', texture: hair, at: [0, 0, 0], middle: [x, y, z], tile: 0.11, lay: [n * 0.4, k * 0.3], path: Array.from({ length: 6 }, (_, i) => {
  const a = (k / 3 + i / 12 + n * 0.11) * Math.PI * 2, e = h + (i - 2.5) * 0.09, w = Math.sqrt(1 - e * e) * r * 0.86
  return [x + Math.sin(a) * w, y + e * r * 0.86, z + Math.cos(a) * w, r * (0.5 + Math.sin((i / 5) * Math.PI) * 0.35)]
}) })))]
// A short lock that turns back on itself
const curl = (hair, [a, e], i) => {
  const s = i % 2 ? 1 : -1, [p] = strand(hair, [a, e], [a, e - 1], { base: 0.014 + (i % 3) * 0.005, steps: 1, sunk: 1 }).path, out = unit([p[0], p[1] - 0.135, p[2]]), side = unit([out[2] + 0.01, 0, -out[0]]), up = [out[1] * side[2], out[2] * side[0] - out[0] * side[2], -out[1] * side[0]], r = 0.017 + (i % 4) * 0.002
  return { shape: 'lock', texture: hair, at: [0, 0, 0], out, tile: 0.11, thick: 0.5, lay: [i * 0.37, i * 0.21], path: Array.from({ length: 7 }, (_, k) => {
    const t = k / 6, turn = s * t * 5.2 + i, q = r * (1.15 - t * 0.75)
    return [...[0, 1, 2].map(j => p[j] + (side[j] * Math.sin(turn) + up[j] * Math.cos(turn)) * q + out[j] * t * 0.012), 0.021 * (1 - t * 0.35)]
  }) }
}
const hangs = parts => boned('mane', parts)
const ties = 'cotton_red'
// Rows of short locks, each ending where the next has begun
const tufts = (hair, line, { top = 78, long = 24, width = 0.02, lift = 0.002, forward = 0, ...extra } = {}) => [74, 56, 38, 20, 3, -14].flatMap((e, row) => combed(hair, Math.max(6, Math.round(Math.cos(e / deg) * 24)), (a0, c) => {
  const a = a0 + row * 7, low = line(a)
  return e > top || e - 6 < low ? null : [[a, e + 6 + c * 6], [a + c * 14 + Math.sin(a / deg) * -forward, Math.max(low - 3, e - long + c * 6)]]
}, { width, lift, tip: 0.35, steps: 3, ...extra }))
// From the forehead and temples back over the head, and down behind
const back = (hair, line, { lift = 0.006, ...extra } = {}) => [...combed(hair, 30, (a, c) => (Math.abs(a) > 104 ? null : [[a, line(a) - 1], [Math.sign(a) * (128 + Math.abs(a) * 0.3 + c * 12), -14 - Math.abs(a) * 0.14 + c * 8], { lift: lift * Math.cos(a / deg / 1.4) + 0.002, rise: 0.75 * Math.cos(a / deg) ** 2 }]), { steps: 7, root: 0.2, ...extra }), ...combed(hair, 22, (a, c) => (Math.abs(a) < 92 ? null : [[a * 0.9, 52 + c * 20], [a, line(a) - 4 + c * 5]]), { base: 0.005, ...extra })]
// All round the hairline up to where it is tied
const tied = (hair, knot, line = PEAKED) => [combed(hair, 40, (a, c) => [[a, line(a) - 1], [knot[0] + c * 6, knot[1] + c * 6], { rise: Math.abs(a) < 80 ? 0.3 : 0 }], { base: 0.005, lift: 0.0025, tip: 0.6, root: 0 }), combed(hair, 18, (a, c) => (Math.abs(a) > 130 ? null : [[a, 58 + c * 10], [knot[0] + c * 8, knot[1] + c * 6]]), { base: 0.006, lift: 0.004, tip: 0.6, width: 0.03, seed: 60 })]
// From a parting in the middle or to one side, down to the hairline
const apart = (hair, line, { part = 0.16, lift = 0.008, width = 0.027, count = 38, sweep = 34, ...extra } = {}) => combed(hair, count, (a, c) => {
  const s = a > part * 100 ? 1 : -1, front = Math.max(0, 1 - Math.abs(a) / 62), from = unit([part + s * 0.05, 1, Math.cos(a / deg) * 0.75 - 0.12]), end = a + s * front * sweep
  return [[Math.atan2(from[0], from[2]) * deg, Math.asin(from[1]) * deg], [end, line(end) - 3 + c * 6]]
}, { lift, width, ...extra })
const hung = (low, loose) => ({ axis: 'y', stops: [['lock', low * 0.95 - 0.02], ['mane', Math.min(0.06, low * 0.2 + 0.05)], ['head', loose]] })
const bangs = (hair, low) => combed(hair, 34, (a, c) => (Math.abs(a) > 58 ? null : [[a * 0.8, 80 + c * 10], [a * 1.06 + c * 6, low + c * 5]]), { lift: 0.011, width: 0.022, tip: 0.5 })
// Short fine hair along the edge, from the temples round the ear to the nape
const edge = (hair, line = LINE) => [0, 1].flatMap(row => combed(hair, 60, (a, c) => (Math.abs(a) < 42 ? null : [[a + Math.sign(a) * 6, line(a) + 26 - row * 13 + c * 8], [a - Math.sign(a) * 1, line(a) + 8 - row * 12 + c * 6]]), { width: 0.02, base: 0.005 - row * 0.0015, lift: 0.0015, steps: 2, tip: 0.2, seed: 300 + row * 70 }))
// Hair that hangs all round from a parting. from leaves the front free, up to that many degrees, and only keeps one side
const curtain = (hair, { low, part = 0.02, from = 0, only, wave = 0, flare = 0.12 }) => [[40, 0.005, 0], [30, 0.009, 0.045]].flatMap(([count, base, up], n) => combed(hair, count, (a, c) => {
  const s = a > part * 70 ? 1 : -1, end = s * Math.max(64, Math.abs(a) * 0.9 + 18), start = unit([part + s * 0.03, 1, Math.cos(a / deg) * 0.85 - 0.1])
  return Math.abs(a) < from || (only && s !== only) ? null : [[Math.atan2(start[0], start[2]) * deg, Math.asin(start[1]) * deg], [end, 2 + c * 8], { hang: low + up + c * 0.05 }]
}, { base, lift: 0.005, width: 0.03, flare, wave, seed: n * 40, follow: hung(low, 0.13) }))
const CLOSE = [0.003, 0.002, 0.003]
const STYLES = {
  bald: { },
  cropped: { wrap: 'cropped', volume: CLOSE, more: hair => [edge(hair), tufts(hair, LINE)] },
  fringe: { wrap: 'fringe', volume: CLOSE, more: hair => [combed(hair, 34, (a, c) => [[a * 0.95, 84 + c * 8], [a, Math.abs(a) < 52 ? 14 + c * 7 : LINE(a) - 4 + c * 6]], { lift: 0.01 }), bangs(hair, 15), edge(hair)] },
  parted: { wrap: 'parted', volume: CLOSE, more: hair => [apart(hair, LINE), apart(hair, a => LINE(a) + 10, { count: 24, base: 0.01, lift: 0.009, part: 0.18 }), edge(hair)] },
  widows_peak: { wrap: 'widows_peak', volume: CLOSE, more: hair => [back(hair, PEAKED, { lift: 0.004 }), edge(hair, PEAKED)] },
  receding: { wrap: 'receding', volume: CLOSE, more: hair => [back(hair, HIGH, { lift: 0.002, width: 0.02, base: 0.005 }), edge(hair, HIGH)] },
  balding: { wrap: 'balding', volume: [0, 0.002, 0.003], more: hair => tufts(hair, a => (Math.abs(a) < 66 ? 90 : LINE(a)), { top: 12, long: 22 }) },
  tonsure: { wrap: 'tonsure', volume: [0.001, 0.002, 0.003], more: hair => tufts(hair, LINE, { top: 50, width: 0.022, lift: 0.004 }) },
  undercut: { wrap: 'undercut', volume: CLOSE, more: hair => combed(hair, 26, (a, c) => (Math.abs(a) > 150 ? null : [[180 - a * 0.5, 38 + c * 14], [a * 0.62 + 16, 34 + Math.abs(a) * 0.05 + c * 9]]), { lift: 0.02, width: 0.026, tip: 0.35 }) },
  swept: { wrap: 'widows_peak', volume: CLOSE, more: hair => [back(hair, PEAKED, { lift: 0.019, width: 0.028 }), edge(hair, PEAKED)] },
  long: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.19, 0.1), [[0.02, 40, 0.005, -0.2], [0.05, 30, 0.009, -0.15]].flatMap(([part, count, base, low], n) => combed(hair, count, (a, c) => {
    const s = a > 0 ? 1 : -1, end = s * Math.max(64, Math.abs(a) * 0.9 + 18)
    return [Math.abs(a) < 64 ? [s * 3, mix(36, 84, Math.abs(a) / 64)] : [a, 84], [end, 2 + c * 8], { hang: low + c * 0.05 }]
  }, { base, lift: 0.004, width: 0.03, flare: 0.12, seed: n * 40, follow: hung(-0.2, 0.13) }))] },
  bob: { wrap: 'bob', volume: CLOSE, more: hair => [fall(hair, 0.004, 0.1), bangs(hair, 12), [[40, 0.0075, 0], [26, 0.012, 0.012]].flatMap(([count, base, low], n) => combed(hair, count, (a, c) => {
    const s = a > 0 ? 1 : -1, end = s * Math.max(60, Math.abs(a) * 0.88 + 20)
    return Math.abs(a) < 26 ? null : [[a, 84], [end, 2 + c * 6], { hang: low + c * 0.012 }]
  }, { base, lift: 0.008, width: 0.03, flare: 0.2, tip: 0.5, seed: n * 40, follow: hung(-0.012, 0.13) }))] },
  ponytail: { wrap: 'widows_peak', volume: CLOSE, more: hair => [tied(hair, [180, 34]), ball(ties, 0.016, [0, 0.185, -0.118]), hangs(tail(hair, [[0, 0.187, -0.117], [0, 0.17, -0.158], [0, 0.09, -0.172], [0, 0, -0.163], [0, -0.1, -0.148]], 0.022, { extra: { follow: { axis: 'y', stops: [['lock', -0.07], ['mane', 0.1]] } } }))] },
  pigtails: { wrap: 'parted', volume: CLOSE, more: hair => [...[-1, 1].flatMap(s => combed(hair, 34, (a, c) => (a * s < -4 && Math.abs(a) < 176 ? null : [[a, Math.abs(a) < 8 || Math.abs(a) > 170 ? 70 : LINE(a) - 1], [s * (112 + c * 5), -4 + c * 8]]), { base: 0.005, lift: 0.003, tip: 0.6, seed: 20 + s * 9 })), Array.from({ length: 26 }, (_, i) => strand(hair, [0, mix(36, 212, (i >> 1) / 12)], [(i % 2 ? 1 : -1) * 112, -2], { base: 0.0055, lift: 0.005, width: 0.032, tip: 0.6, seed: i })), hangs([-1, 1].flatMap(s => [ball(ties, 0.014, [s * 0.09, 0.126, -0.045]), tail(hair, [[s * 0.09, 0.126, -0.045], [s * 0.122, 0.1, -0.046], [s * 0.134, 0.02, -0.03], [s * 0.126, -0.05, 0.0], [s * 0.112, -0.12, 0.02]], 0.019, { extra: { follow: { axis: 'y', stops: [['lock', -0.08], ['mane', 0.06]] } } })]))] },
  braid: { wrap: 'widows_peak', volume: CLOSE, more: hair => [tied(hair, [180, -12]), hangs([...Array.from({ length: 11 }, (_, i) => [-1, 1].map(s => {
    const y = 0.108 - i * 0.029, r = 0.021 - i * 0.0009, z = -0.112 - i * 0.0028
    return { shape: 'lock', texture: hair, at: [0, 0, 0], tile: 0.11, out: [s * 0.35, 0.1, -1], thick: 0.45, lay: [i * 0.37, s * 0.3], path: [[s * r * 1.15, y + 0.02, z + 0.004, r * 0.7], [s * r * 0.95, y + 0.004, z - 0.008, r * 1.3], [s * r * 0.2, y - 0.012, z - 0.012, r * 1.2], [s * r * -0.5, y - 0.024, z - 0.003, r * 0.5]], bone: i > 4 ? 'lock' : 'mane' }
  })).flat(), limb(hair, [0, 0.12, -0.112], [0, -0.2, -0.142], 0.015, 0.01, { follow: { axis: 'y', stops: [['mane', 0.14], ['lock', 0.2]] } }), ball(ties, 0.013, [0, -0.215, -0.144], { bone: 'lock' }), tail(hair, [[0, -0.215, -0.144], [0, -0.24, -0.15], [0, -0.275, -0.145]], 0.011, { count: 4, extra: { bone: 'lock' } })])] },
  bun: { wrap: 'widows_peak', volume: CLOSE, more: hair => [tied(hair, [180, 42]), ...coil(hair, [0, 0.212, -0.108], 0.038)] },
  topknot: { wrap: 'undercut', volume: CLOSE, more: hair => [combed(hair, 24, (a, c) => [[a, 34 + c * 4], [180, 84 + c * 4]], { base: 0.0035, lift: 0.004, tip: 0.6, root: 0 }), ball(ties, 0.013, [0, 0.252, -0.02]), ...coil(hair, [0, 0.278, -0.026], 0.026)] },
  buzzed: { wrap: 'cropped', volume: [0, 0, 0] },
  pixie: { wrap: 'parted', volume: CLOSE, more: hair => [apart(hair, a => (Math.abs(a) < 60 ? 26 : LINE(a)), { part: 0.4, count: 44, sweep: 10, lift: 0.011 }), combed(hair, 30, (a, c) => (a < -56 || a > 50 ? null : [[38 + c * 8, 66 + a * 0.24], [a - 8, 13 + Math.abs(a + 10) * 0.12 + c * 6]]), { base: 0.007, lift: 0.011, width: 0.024, tip: 0.3, seed: 90 }), edge(hair)] },
  spiky: { wrap: 'undercut', volume: CLOSE, more: hair => Array.from({ length: 84 }, (_, i) => {
    const e = mix(38, 128, chance(i + 2)), a = (chance(i + 60) * 2 - 1) * 0.62, d = unit([Math.sin(a), Math.sin(e / deg) * Math.cos(a), Math.cos(e / deg) * Math.cos(a)]), tall = 0.032 + chance(i + 31) * 0.026, [root] = strand(hair, [Math.atan2(d[0], d[2]) * deg, Math.asin(d[1]) * deg], [0, 90], { base: 0.002 }).path, lean = [(chance(i + 11) - 0.5) * 0.6, 0.6, 0.35 - chance(i + 19) * 0.7]
    return { shape: 'lock', texture: hair, at: [0, 0, 0], tile: 0.11, out: [chance(i) - 0.5, 0.2, 1], thick: 0.3, lay: [chance(i + 3), chance(i + 5)], path: [0, 0.4, 0.75, 1].map((k, j) => [...root.slice(0, 3).map((v, q) => v + (mix(d[q], lean[q], k * 0.5)) * tall * k), [0.019, 0.017, 0.01, 0.002][j]]) }
  }) },
  straight: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.22, 0.1), bangs(hair, 11), curtain(hair, { low: -0.22, from: 22 })] },
  side_swept: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.17, 0.1), curtain(hair, { low: -0.17, part: 0.42, wave: 0.004 })] },
  waves: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.16, 0.1), curtain(hair, { low: -0.19, part: 0.18, wave: 0.0095, flare: 0.2 })] },
  lob: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.03, 0.1), curtain(hair, { low: -0.055, part: 0.3, wave: 0.007, flare: 0.22 })] },
  half_up: { wrap: 'widows_peak', volume: CLOSE, more: hair => [fall(hair, -0.17, 0.095), curtain(hair, { low: -0.18, from: 78, wave: 0.005 }), tied(hair, [180, 40], PEAKED), ...coil(hair, [0, 0.21, -0.104], 0.024)] },
  shaved_side: { wrap: 'cropped', volume: CLOSE, more: hair => [curtain(hair, { low: -0.15, part: -0.45, only: 1, wave: 0.004 })] },
  mohawk: { more: hair => Array.from({ length: 34 }, (_, i) => {
    const t = (i + 0.5) / 34, e = mix(34, 188, t), tall = 0.075 + Math.sin(t * Math.PI) * 0.03, side = (i % 3) - 1, d = [side * 0.07, Math.sin(e / deg), Math.cos(e / deg)], at = k => [side * 0.009 * (1 - k * 0.6), 0.135 + d[1] * (0.094 + k * tall), d[2] * (0.1 + k * tall) - k * k * 0.018]
    return { shape: 'lock', texture: hair, at: [0, 0, 0], tile: 0.11, out: [side || 0.6, 0.1, 0], lay: [i * 0.31, i * 0.17], thick: 0.2, path: [0, 0.35, 0.7, 1].map((k, j) => [...at(k), [0.028, 0.03, 0.02, 0.004][j]]) }
  }) },
  curly: { wrap: 'parted', volume: [0.014, 0.012, 0.012], more: hair => Array.from({ length: 120 }, (_, i) => {
    const y = 1 - ((i + 0.5) / 120) * 1.4, a = ((i * 137.5) % 360) - 180, e = Math.asin(y) * deg
    return e < LINE(a) - 2 ? null : curl(hair, [a, e], i)
  }).filter(Boolean) },
  afro: { wrap: 'parted', volume: [0.02, 0.01, 0.01], more: hair => [ball(hair, 0.142, [0, 0.185, -0.05], { tile: 0.2, sides: 18, rings: 10, bumps: [[0, 0.06, 0.13, 0.1, 0.1, 0.08, 0, 0, -0.06]] })] },
}
export const HAIRCUTS = Object.keys(STYLES)

// How ears differ. point is where the top is pulled to
const EAR = {
  round: { lobe: 0.5 }, small: { big: 0.82 }, large: { big: 1.25, lobe: 0.8 }, square: { square: 1, joined: 0.4 }, narrow: { wide: 0.76, lobe: 0.7, big: 1.05 }, joined: { joined: 1 }, broad: { wide: 1.08, joined: 0.6, lobe: 1 }, standing: { out: 48, big: 1.06, lobe: 0.3 },
  pointed: { point: [0.004, 0.026, -0.012] }, elf: { big: 0.95, point: [0.05, 0.035, -0.05] }, none: null,
}
export const EARS = Object.keys(EAR)
const ear = (texture, side, kind) => (kind ? [{ shape: 'ear', texture, at: [0, 0, 0], side, ...kind }] : [])

const frames = {
  glasses_round: ['gold_hammered', 'glass', 0.0205, 14], glasses_square: ['plastic_black', 'glass', 0.0235, 4], sunglasses: ['plastic_black', 'glass_smoked', 0.024, 10],
}
function glasses(kind, out, temple) {
  const [rim, lens, r, sides] = frames[kind], z = 0.1 + out, wide = [1, 1, 0.92], thin = { sides: 4, tile: 0.1 }
  return [-1, 1].flatMap(s => [
    ...(sides === 4
      ? [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]].map(([a, b]) => limb(rim, [s * 0.0315 + a[0] * r, 0.1165 + a[1] * r * 0.66, z], [s * 0.0315 + b[0] * r, 0.1165 + b[1] * r * 0.66, z], 0.0021, 0.0021, thin)).concat(panel(lens, [r * 2, r * 1.32], [s * 0.0315, 0.1165 - r * 0.66, z + 0.001], { double: true, tile: 0.2, shadow: false }))
      : [lathe(rim, [[r, 0], [r + 0.0022, 0], [r + 0.0022, 0.003], [r, 0.003]], [s * 0.0315, 0.1165, z], { turn: [90, 0, 0], stretch: wide, sides, open: 'both', double: true, tile: 0.1 }), lathe(lens, [[r, 0], [0, 0.0004]], [s * 0.0315, 0.1165, z + 0.001], { turn: [90, 0, 0], stretch: wide, sides, open: 'both', double: true, tile: 0.2, shadow: false })]),
    limb(rim, [s * (0.0315 + r), 0.12, z + 0.001], [s * temple, 0.118, 0.048], 0.0016, 0.0016, { sides: 4, tile: 0.1 }), limb(rim, [s * temple, 0.118, 0.048], [s * (temple + 0.002), 0.112, -0.008], 0.0016, 0.0016, { sides: 4, tile: 0.1 }),
  ]).concat(limb(rim, [-0.0115, 0.121, z + 0.002], [0.0115, 0.121, z + 0.002], 0.0016, 0.0016, { sides: 4, tile: 0.1 }))
}
const shapeOf = face => (typeof face === 'string' ? FACES[face] : { ...FACES[face?.like], ...face })

// How thick a leg is at shares of the way from the hip to the ankle
const LEG = [[0, 0.07], [0.115, 0.086], [0.22, 0.081], [0.32, 0.073], [0.43, 0.057], [0.485, 0.051], [0.525, 0.049], [0.575, 0.047], [0.65, 0.054], [0.69, 0.055], [0.75, 0.05], [0.83, 0.04], [0.93, 0.034], [1, 0.038]]
// Through points [t, value] without corners
const eased = (line, t) => {
  const i = Math.max(1, line.findIndex(([x]) => x >= t)), [[a, r], [c, q]] = [line[i - 1], line[i]], slope = j => (j > 0 && j < line.length - 1 ? (line[j + 1][1] - line[j - 1][1]) / (line[j + 1][0] - line[j - 1][0]) : 0), x = (t - a) / (c - a), k = c - a
  return (2 * x ** 3 - 3 * x ** 2 + 1) * r + (x ** 3 - 2 * x ** 2 + x) * k * slope(i - 1) + (3 * x ** 2 - 2 * x ** 3) * q + (x ** 3 - x ** 2) * k * slope(i)
}
// What is left of hair with a hat on: the locks that end below the brim, close to the head, and with a hood those in front
const under = (parts, hood) => [parts].flat(9).filter(({ shape, path, arc, out, texture }) => (shape === 'lock' ? path.at(-1)[1] < 0.15 && !(hood && (out || path.at(-1)[2] < 0.045)) : !(hood && (arc || texture === ties)))).map(p => (p.shape === 'lock' && p.middle ? { ...p, path: p.path.map(([x, y, z, w]) => (y > 0.15 ? [x * 0.94, 0.135 + (y - 0.135) * 0.9, z * 0.94, w] : [x, y, z, w])) } : p))
// Only a head, with its chin at the origin
export function head({ face = 'even', skin = 'fair', eyes = 'almond', iris = 'brown', brows = 'soft', mouth = 'rest', lips = 'even', eyed, marks = [], studs = [], beard, worn, hair = 'brown', cut = 'parted', ears = 'round', nose = 'straight', pressed = false, neck } = {}) {
  const flesh = `skin_${skin}`, locks = `hair_${hair}`, { wrap, volume, more } = STYLES[cut], shape = { humanProfile: true, ...shapeOf(face) }, front = texture => ({ texture, view: FRONT }), wide = (texture, lift, bridge) => ({ texture, view: WIDE, lift, bridge })
  const { masculine = 0, age = 0, weight = 0 } = shape, layers = [masculine > 0 || age > 0 || weight < -0.4 ? 'mark_contour' : /green|blue|grey|violet|red|undead|scale|stone/.test(skin) ? null : 'mark_complexion', ...marks.map(m => `mark_${m}`)].filter(Boolean).map(front)
  const clay = skullBumps(shape), tones = { iris: `eyeball_${iris}`, lip: `lips_${['red', 'pink', 'berry'].includes(mouth) ? mouth : 'bare'}`, lash: 'hair_black', brow: locks, teeth: 'teeth_row', tongue: 'flesh_tongue', gum: 'flesh_gum', wet: 'flesh_tongue', nostril: 'flesh_nostril' }
  // Match a standalone human portrait to the default body frame. A
  // fitted neck carries its own shoulder dimensions and stays authoritative.
  if (!neck && shape.humanProfile) {
    const radius = 0.05 + masculine * 0.006 + weight * 0.003
    neck = { r: radius, low: [-0.1, -0.034, radius * 1.02, radius * 1.65] }
  }
  const skull = { shape, nose: NOSE[nose] }
  const sample = facialSurface(skull)
  const earSeat = sample(78, 0.1)[0] - 0.004
  const temple = Math.max(earSeat + 0.009, sample(72, 0.118)[0] + 0.01)
  if (studs.length) tones.stud = 'gold_hammered'
  // Hair lies on this very skull
  const seat = p => (p.shape === 'lock' ? { ...p, path: p.path.map(([x, y, z, w]) => [...on([x, y, z]), w]) } : p.arc ? p : { ...p, at: on(p.at) }), on = p => (p[1] > 0.03 ? p.map((v, i, all) => v + nudge(all, clay)[i]) : p)
  return boned('head', [
    { shape: 'visage', texture: flesh, at: [0, 0, 0], clay: faceBumps(shape), skull, studs, eyes, brows, mouth, lipped: lips, eyed, lips: 1 + (shape.lips ?? 0) * 0.35 - masculine * 0.15, nostrils: nose !== 'none', tones, neck, layers: [...layers, beard && wide(`${locks}@beard_${beard}`, beard === 'full' ? 0.0045 : beard === 'stubble' ? 0 : 0.002), ['mask', 'eyepatch'].includes(worn) && wide(`wear_${worn}`, worn === 'mask' ? 0.006 : 0.003, true)].filter(Boolean) },
    frames[worn] ? glasses(worn, Math.max(-0.006, sample(0, 0.121)[2] - 0.099, sample(28, 0.137)[2] - 0.096), temple) : [],
    [-1, 1].map(s => ear(flesh, s, EAR[ears] && { ...EAR[ears], seat: earSeat })),
    wrap ? { shape: 'visage', texture: `${locks}@haircut_${wrap}`, at: [0, 0, 0], clay, locks: full(...volume) } : [],
    more && !(pressed && /topknot|bun|mohawk|afro|curly/.test(cut)) ? boned(/mohawk|curly|afro/.test(cut) ? 'crest' : 'head', [pressed ? under(more(locks), pressed === 'hood') : more(locks)].flat(9).map(seat)) : [],
  ])
}

// ---- The body, upright on the bones of humanoid.js
// Heights are from the hips
const PELVIS = [[0, -0.105], [0.089, -0.095], [0.136, -0.075], [0.138, -0.053], [0.13, -0.032], [0.114, 0.035]]
// What each people looks like unless told otherwise
const KIN = {
  elf: { ears: 'elf', nose: 'narrow', eyes: 'upturned', brows: 'arched' }, dwarf: { nose: 'bulbous', brows: 'thick', ears: 'large' }, gnome: { nose: 'bulbous', eyed: 1.1, ears: 'large' }, child: { nose: 'button', eyed: 1.12 }, goblin: { skin: 'green', ears: 'elf', nose: 'huge', eyes: 'round', eyed: 1.22, brows: 'angry', iris: 'amber', mouth: 'fangs' }, orc: { skin: 'green', ears: 'pointed', nose: 'bulbous', eyes: 'narrow', eyed: 0.86, brows: 'heavy', lips: 'heavy_jaw', iris: 'red', marks: ['wrinkles_brow'], gear: ['tusks'] },
  ogre: { skin: 'olive', ears: 'pointed', nose: 'bulbous', eyes: 'hooded', eyed: 0.82, brows: 'heavy', lips: 'heavy_jaw', marks: ['wrinkles_brow', 'wrinkles_mouth'], cut: 'bald', gear: ['tusks'] }, troll: { skin: 'blue', ears: 'elf', nose: 'huge', eyes: 'narrow', eyed: 0.9, brows: 'thick', lips: 'wide', iris: 'amber', gear: ['tusks'] }, alien: { skin: 'grey', ears: 'none', nose: 'none', mouth: 'thin', cut: 'bald', eyes: null, brows: null, gear: ['alien_eyes'] },
}
const BONES = {
  orc: { jawAdvance: 26, boneMass: 0.77, facialWidth: 0.46, brute: 0.85, masculine: 0.3, jaw: 0.3, brow: 0.6 }, ogre: { jawAdvance: 36, vault: 1.2, occiput: 0.7, boneMass: 1.22, facialWidth: 0.96, brute: 1.15, jaw: 0.3, brow: 0.7, weight: 0.4 }, troll: { brute: 0.5, long: 1.3, jaw: -0.2, brow: 0.9, weight: -0.5, chin: 0.8 }, goblin: { brute: 0.25, weight: -0.7, jaw: -0.9, chin: 1.6, cheek: 0.9, long: 0.6, top: 0.8 },
  dwarf: { brute: 0.3, jaw: 0.4, brow: 0.5, cheek: 0.4 }, elf: { facialWidth: -0.96, facialLength: 0.94, cheek: 0.8, weight: -0.35, jaw: -0.5, top: 0.2, long: 0.2 }, gnome: { weight: 0.5, jaw: -0.3, cheek: 0.6, top: 0.5, dome: 0.3 }, child: { weight: 0.5, jaw: -0.5, chin: -0.3, age: -0.6, brow: -0.6, top: 0.6, dome: 0.25 }, alien: { masculine: -0.6, jaw: -1.3, chin: -0.5, weight: -0.6, top: 0.8, dome: 1 },
}
const plus = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (a[k] ?? 0) + (b[k] ?? 0)]))
function facialShape(species, face, weight = 0, anatomy = {}) {
  const own = shapeOf(face) ?? {}, base = typeof species === 'string' ? BONES[species] ?? {} : {}
  const result = plus(base, own)
  result.humanProfile = species === 'human'
  result.masculine = Math.max(-1, Math.min(1.2, result.masculine ?? 0))
  result.weight = Math.max(-1, Math.min(1.2, (own.weight ?? 0) + weight * 0.6 + (anatomy.faceFullness ?? 0) * 0.82 + (base.weight ?? 0) * 0.5))
  return result
}

// Standalone portrait with the same species defaults as the dressed rig.
export function portraitHead({ species = 'human', face = 'even', ...look }) {
  return head({ ...KIN[species], ...look, face: facialShape(species, face) })
}

// The skeleton for a look, with the measurements of its species and build
export function skeleton({ species = 'human', build = 'average', face = 'even', heightCm, frame, anatomy, bodyKg, lifeStage } = {}) {
  if (frame != null && (!Number.isFinite(frame) || Math.abs(frame) > 1)) throw new RangeError('Expected frame in [-1, 1]')
  const rig = { kind: 'biped', humanProfile: species === 'human', ...(typeof species === 'string' ? SPECIES[species] : species), ...(typeof build === 'string' ? BUILDS[build] : build), masculine: frame ?? shapeOf(face)?.masculine ?? 0 }
  if (lifeStage != null) {
    if (species !== 'human' || typeof lifeStage !== 'string' || !Object.hasOwn(lifeStages, lifeStage)) {
      throw new RangeError('Expected a human life stage: child, adolescent, adult or older')
    }
    rig.lifeStage = lifeStage
    for (const [key, value] of Object.entries(lifeStages[lifeStage])) {
      if (key === 'stoop') rig.stoop = (rig.stoop ?? 0) + value
      else rig[key] = (rig[key] ?? 1) * value
    }
    if (lifeStage === 'child') rig.masculine *= 0.15
    if (lifeStage === 'adolescent') rig.masculine *= 0.65
  }
  if (bodyKg != null) {
    if (!Number.isFinite(bodyKg) || bodyKg <= 0) throw new RangeError('Expected positive mass in kg')
    rig.bodyKg = bodyKg
  }
  if (anatomy != null) {
    const a = anatomyOf(anatomy)
    rig.anatomy = a
    if (a.armLength) rig.arms = (rig.arms ?? 1) * (1 + 0.07 * a.armLength)
    if (a.legLength) {
      // Exchange height between hip and trunk without changing head size
      // or arm reach. These coefficients match the bind landmarks in measure.
      const shift = (rig.legs ?? 1) * 0.05 * a.legLength
      rig.legs = (rig.legs ?? 1) + shift
      if (heightCm != null) rig.torso = (rig.torso ?? 1) - shift * 0.81 / 0.55
    }
    if (a.handSize) rig.hands = (rig.hands ?? 1) * (1 + 0.095 * a.handSize)
    if (a.footSize) rig.feet = (rig.feet ?? 1) * (1 + 0.085 * a.footSize)
    // A convenience blend in build space. Resolve before measuring or fitting
    // clothing so the skin, equipment and mass estimator see the same build.
    if (a.fitness) {
      rig.weight = Math.max(-1, Math.min(1.6, (rig.weight ?? 0) - 0.48 * a.fitness))
      rig.muscle = Math.max(0, Math.min(1, (rig.muscle ?? 0) + 0.72 * a.fitness))
    }
    rig.shoulders = (rig.shoulders ?? 1) * (1 + 0.135 * (a.shoulderBreadth ?? 0))
    rig.hips = (rig.hips ?? 1) * (1 + 0.078 * (a.pelvisWidth ?? 0))
    rig.stoop = (rig.stoop ?? 0) + 5 * (a.posture ?? 0)
  }
  if (rig.humanProfile && rig.masculine) {
    rig.anatomy = { ...handDefaults(rig.masculine), ...rig.anatomy }
  }
  if (heightCm == null) return rig
  if (!Number.isFinite(heightCm) || heightCm <= 0) throw new RangeError('Expected positive height in cm')
  // Standard barefoot neutral mesh. Exclude hair, footwear and helmets.
  const m = measure(rig)
  // The child facial preset also raises the skull dome.
  const crown = rig.lifeStage === 'child' || species === 'child' ? 0.246 : 0.2417
  const stature = m.hip + 0.12 * m.torso + m.neck + crown * m.head
  const factor = heightCm / (100 * stature)
  const sized = { ...rig, heightCm, tall: m.tall * factor }
  // Adult widths grow more slowly than lengths. This keeps the mass
  // estimate near height squared for the same build (PMID 31087593).
  if (species === 'human') {
    for (const key of ['shoulders', 'hips', 'girth', 'limbs']) sized[key] = (rig[key] ?? 1) / Math.sqrt(factor)
  }
  return sized
}

// What is on a back lies against it, however round that is
const seated = (rig, name, b) => {
  const spot = mount(rig, name, b)
  return name === 'back' ? { ...spot, at: [0, spot.at[1], 0.008 * spot.size - leansOn(rig, -1, [[0, 0.18], [0.07, 0.3], [0, 0.42]])] } : spot
}
// What is held in a hand goes on a back too, as { item: 'greatsword', mount: 'back' }. A blade points down with its handle over the right
// shoulder, a shield lies flat, and a strap over the same shoulder holds it
const BALDRIC = { ends: [[-0.085, 0.37, -0.02], [0.1, 0.08, -0.02]], via: [[-0.09, 0.47, -0.06], [-0.09, 0.5, -0.02], [-0.085, 0.47, 0.06], [-0.03, 0.33, 0.13], [0.08, 0.18, 0.12], [0.145, 0.11, 0.02], [0.13, 0.09, -0.07]], wide: 0.036 }
const stowed = (rig, g, b) => {
  const spot = seated(rig, 'back', b), [low, high] = boxOf(g), flat = high[0] - low[0] > 0.3 && high[1] - low[1] > 0.3, size = sizeFor(rig, g, b)
  const y = flat ? [0, 1, 0] : unit([0.5, -0.86, 0]), z = flat ? [0, 0, -1] : [y[1], -y[0], 0], turn = [cross(y, z), y, z].map(v => through(spot.axes, v))
  // The thickest part of it touches the back, and it is no further up than the head
  const deep = flat ? -low[2] : Math.max(high[0], -low[0]), middle = flat ? [0, (low[1] + high[1]) / 2, 0] : [0, Math.max((low[1] + high[1]) / 2, high[1] - 0.72), 0]
  const at = sub(add(spot.at, through(spot.axes, [0, (flat ? 0.24 : 0.22) * spot.size, -(deep + 0.006) * size - 0.004])), through(turn, times(middle, size)))
  return { ...spot, at, axes: turn, size }
}
const sizeFor = (rig, g, b) => mount(rig, 'upright_r', b).size
const onBack = g => g.mount === 'back' && g.hold
// The straps of what is worn, from where they are fastened to it and by way of points on the body
const slung = (rig, { slings = [] }, { at, axes, size }) => {
  const { hip } = measure(rig), end = v => sub(add(at, through(axes, times(v, size))), [0, hip, 0])
  // One that goes round the body and back to itself has no ends of its own
  return slings.map(({ ends, via, ...how }) => strapOf(rig, [...(ends ? [end(ends[0])] : []), ...via.map(v => onBody(rig, v)), ...(ends ? [end(ends[1])] : [])], how))
}

// top goes round the trunk, robe round everything down to the feet. sleeve and legs are cloth, and sleeves and shorts say how far
// it reaches: long, short or none, and for shorts any name in skirt.js or a share of the leg. gear is a list from gear.js.
// skirt is a style and its cloth, pleated:tartan_red, with hem as the share of the leg it covers if not the usual. dress is the same with a top to it, and
// socks are from hosiery.js, such as tights:fishnet_black
// pose is how they stand until told otherwise: { move, action, mood, seconds }
export function person({ dress, ...asked } = {}) {
  const gown = dressOf(dress)
  return clad(gown ? { top: gown.texture, sleeve: gown.texture, sleeves: gown.sleeves, ...asked, skirt: gown.skirt } : asked)
}
function clad({ species = 'human', build = 'average', pose = {}, top = 'garment_tshirt', robe, skirt, hem, sleeve = 'cotton_teal', sleeves = 'long', legs = 'denim', shorts = String(skirt).includes(':') ? 'none' : 'long', feet = 'leather_brown', gloves, collar, nails = 'nail_bare', socks, under = 'linen_natural', gear = [], tail, ...given }) {
  const kin = typeof species === 'string' ? KIN[species] ?? {} : {}, { gear: born = [], ...look } = { face: 'even', skin: 'fair', ...kin, ...given, gear: kin.gear }, worn = [...(born ?? []), ...gear].flatMap(find), holds = Object.fromEntries(worn.flatMap(g => (g.hold && /^(hand|upright)_/.test(g.mount) ? [[g.mount.at(-1), g.hold]] : []))), shoots = worn.filter(g => g.aim && /^hand_/.test(g.mount)), rig = { ...skeleton({ species, build, lifeStage: look.lifeStage, face: look.face, heightCm: look.heightCm, frame: look.frame, anatomy: look.anatomy, bodyKg: look.bodyKg }), ...(BONES[species]?.brute && { brute: BONES[species].brute }), ...(Object.keys(holds).length && { holds: { ...shoots.find(g => g.fore) && { l: shoots.find(g => g.fore).fore.hold }, ...holds } }), ...(shoots.length && { aims: Object.fromEntries(shoots.map(g => [g.mount.at(-1), { by: g.aim, fore: g.fore }])) }), ...(stands(feet) && { shoes: stands(feet) }), pose }, b = bind(rig), m = measure(rig), { masculine = 0, weight = 0, muscle = 0 } = rig
  const anatomy = rig.anatomy ?? {}
  const contour = adultContour(rig)
  const flesh = `skin_${look.skin}`, hat = worn.some(g => g.mount === 'head' && !g.under), w = m.wide.limbs * (1 + weight * (weight > 0 ? 0.175 : 0.15)), skinned = { tile: 0.1 }, cloth = { tile: 0.3 }
  // Pieces of cloth are round limbs from one point to another, with radii at shares of the way
  const hose = hoseOf(socks ?? shoeOf(feet)?.foot), veils = [], sewing = [], legging = [], piece = ({ texture, tile, from, to, radii, soft, stops, until = 1, shape }) => {
    const long = Math.hypot(...to.map((v, k) => v - from[k])), way = to.map((v, k) => (v - from[k]) / long), at = t => from.map((v, k) => v + way[k] * long * t), last = radii.findIndex(([t]) => t >= 1), over = 1 + 0.1 * m.tall / long
    const rs = [...radii.slice(0, last < 0 ? undefined : last), [over, (radii[last] ?? radii.at(-1))[1]]]
    const point = t => shape ? shape(at(t), t) : at(t)
    return { line: { texture, tile, path: [from, to], ends: [{ at: at(until), way }], follow: { from, way, stops } }, blobs: rs.slice(1).map(([t, r], k) => ({ from: point(rs[k][0]), to: point(t), r: [rs[k][1], r], soft: k ? 0.012 * m.tall : soft })) }
  }
  // Skin under a short sleeve starts a little way in, narrow, so that it never shows through the cloth
  const inner = (tube, from) => {
    const long = tube.profile.at(-1)[1], rest = tube.profile.filter(([, y]) => y > from * long)
    return { ...tube, profile: [[rest[0][0] * 0.55, (from - 0.06) * long], ...rest], open: 'bottom' }
  }
  const sew = (texture, body, follow, ends, pieces, extra) => {
    const ys = body.profile.map(([, y]) => y + body.at[1]), most = Math.max(...body.profile.map(([r]) => r)) * Math.max(body.stretch[0], body.stretch[2]) + 0.05 * m.tall + Math.max(0, weight) * 0.07 * m.wide.girth
    return { shape: 'flesh', sewn: true, double: true, texture, at: [0, 0, 0], cell: 0.026 * m.tall, soft: 0.04 * m.tall, give: 0.028 * m.tall, blobs: [{ from: [0, ys[0], 0], to: [0, ys.at(-1), 0], r: [most, most], body }, ...pieces.flatMap((p, i) => p.blobs.map(q => ({ ...q, line: i + 1 })))], lines: [{ texture, tile: 0.4, follow: { from: body.at, way: [0, 1, 0], ...follow }, ends: ends.map(e => (e.level ? e : { at: [0, ys.at(e[0]), 0], way: [0, e[1], 0] })) }, ...pieces.map(p => p.line)], ...extra }
  }
  const profile = armProfile(rig, m)
  const arms = ['r', 'l'].flatMap((n, i) => {
    const s = i ? 1 : -1, a = b[`upper_${n}`].at, e = b[`fore_${n}`].at, h = b[`hand_${n}`].at, way = h.map((v, k) => (v - a[k]) / Math.hypot(...h.map((q, j) => q - a[j]))), long = m.upper + m.fore, to = t => a.map((v, k) => v + way[k] * long * t), loose = robe ? 1 : 0
    const follow = { axis: 'y', stops: [[`upper_${n}`, m.upper - 0.045 * m.arm], [`fore_${n}`, m.upper + 0.045 * m.arm], [`twist_${n}`, m.upper + m.fore * 0.65], [`hand_${n}`, long + 0.01]] }
    const bare = sleeves === 'none', end = bare ? 0.99 : sleeves === 'short' ? 0.42 : robe ? 0.97 : 0.95
    const more = bare ? 0 : (robe ? .0035 : .002) * m.tall
    const clothRadius = t => eased(profile, t) + more * (1 + 0.4 * t ** 3) + loose * 0.026 * t ** 2
    // Interpolate at the actual cuff so a short sleeve ends above the elbow.
    const radii = profile.filter(([t]) => t < end).map(([t]) => [t / end, clothRadius(t)])
    radii.push([1, clothRadius(end)])
    sewing.push(piece({ until: bare ? 0.6 / end : 1, texture: bare ? flesh : sleeve, tile: bare ? 0.1 : 0.3,
      from: a, to: to(end), soft: (bare ? .063 : robe ? .032 : .018) * m.tall, stops: follow.stops, radii }))
    if (contour || !bare) {
      // The lateral cap tapers into the shaft before the biceps peak.
      // Keep the joint centres and sleeve fitting profile unchanged.
      for (const [j, blob] of sewing.at(-1).blobs.entries()) {
        blob.upperArm = { side: s, start: radii[j][0] * (bare ? 1 : end), end: radii[j+1][0] * (bare ? 1 : end),
          amount: (bare ? 1 : .55) * (contour + robustFrame(rig) * 0.58) * (1 + muscle * 0.25) }
      }
    }
    const thick = 0.8 + 0.2 * Math.min(1.5, w / m.tall) + masculine * 0.03
    const radius = t => eased(profile, t)
    const stops = [bare ? 0.54 : 0.37, ...profile.filter(([t]) => t > (bare ? 0.54 : 0.37)).map(([t]) => t)]
    const underGlove = () => limb(flesh, a, to(1), radius(0), radius(1), {
      radii: profile.slice(1, -1), sides: 10, follow, ...skinned,
    })
    const arm = sleeves !== 'long' && !gloves ? { cuts: [{ at: to(bare ? 0.6 : 0.403), way: way.map(v => -v) }], path: [a, h], follow: { from: a, way, stops: follow.stops }, blobs: stops.slice(1).map((t, k) => ({ from: to(stops[k]), to: to(t), r: [radius(stops[k]), t === 1 ? 0.021 * m.hands * thick : radius(t)], bone: `fore_${n}`, soft: 0.002 * m.tall })) } : undefined
    return [...(sleeves === 'short' && gloves ? [inner(underGlove(), 0.34)] : []), ...handSkin(gloves ?? flesh, b, n, { size: m.hands, thick, arm, contour, anatomy, nails: !gloves && nails })]
  })
  const bare = shorts === 'none', { to: end, loose = 0 } = bare ? { to: 1 } : SHORTS[shorts] ?? { to: shorts }, full = end > 0.9, more = bare ? 0 : (loose ? .005 : .0025) * m.tall, stout = w * (1 + muscle * 0.1) * (1 - Math.min(0, masculine) * 0.05)
  // Share the leg contour with the trouser mesh, boots and drape colliders.
  const legRadius = t => {
    const upper = Math.max(0, 1 - (t / 0.51) ** 2)
    const fullness = 1 + upper * (Math.max(0, weight) * 0.09 - masculine * 0.047)
    // Reduce the conical sweep into the knee, retaining the lateral calf
    // peak and a narrower Achilles transition above the ankle.
    const taper = eased([[0, 0], [0.14, 0.027], [0.28, 0.066], [0.41, 0.028],
      [0.52, 0.04], [0.61, 0.017], [0.69, -0.016], [0.84, 0.046], [1, 0]], t)
    const calf = Math.exp(-(((t - 0.69) / 0.105) ** 2))
    return (1 + robustFrame(rig) * (0.028 + 0.055 * calf)) * eased(LEG, t) * stout * fullness * legShape(anatomy, t, weight, muscle) * (1 - taper * contour)
  }
  const thickness = t => legRadius(t) + (t <= end ? more + loose * m.tall * (t / end) ** 3 : 0)
  const walk = tail ? [] : ['r', 'l'].flatMap(n => {
    const at = b[`thigh_${n}`].at, hip = [at[0], at[1] + 0.04 * m.torso, at[2]], f = b[`foot_${n}`].at, k = m.feet, long = hip[1] - f[1], up = 0.04 * m.torso, big = stout
    const follow = { axis: 'y', stops: [['hips', 0], [`thigh_${n}`, up + 0.06 * m.leg], [`thigh_${n}`, up + m.thigh - 0.055 * m.leg], [`shin_${n}`, up + m.thigh + 0.055 * m.leg]] }
    const tube = (texture, end, grown, extra) => limb(texture, hip, hip.map((v, i) => v + (f[i] - v) * end), (0.066 + Math.max(0, weight) * 0.008) * big + grown, (end > 0.9 ? 0.039 : 0.066) * big + grown * 1.5, { radii: [[0.14 / end, 0.08 * big + grown], [0.3 / end, 0.07 * big + grown], [0.46 / end, 0.054 * big + grown], [0.54 / end, 0.05 * big + grown], [0.66 / end, 0.054 * big + grown], [0.82 / end, 0.043 * big + grown]].filter(([t]) => t < 0.97), sides: 12, follow, ...extra })
    // How thick the leg is, with what is on it, for a boot to go round
    const girth = t => {
      const over = robe || !full || bare ? 0 : 0.005 * m.tall
      return legRadius(t) + over * (t > 0.82 ? 1.5 : 1)
    }
    const ankle = anatomy.ankle ?? 0
    const sweep = t => m.leg * eased([[0, 0], [0.44, 0.003], [0.525, 0.006], [0.575, 0.002],
      [0.68, -0.014 - 0.005 * (anatomy.calf ?? 0)], [0.83, -0.003], [1, 0]], t)
    const shod = shoeOf(feet) ? footwear(feet, { at: [f[0], f[1] - m.ankle, f[2]], size: k, k: n === 'l' ? 1 : -1, n, leg: { at: hip, to: f, ankle, r: girth } }) : boned(`foot_${n}`, /^skin_/.test(feet) ? [] : shoe(feet, { at: [f[0], f[1] - m.ankle, f[2]], size: k, k: n === 'l' ? 1 : -1 }))
    // The skin of the foot is one with that of the leg, as far up as that can be seen. Nothing of it shows in boots and plain shoes under trousers
    const alone = made => ({ ...made, line: { ...made.line, alone: 0.5 * Math.hypot(...sub(f, hip)) } })
    const barefoot = /^skin_/.test(feet), seen = barefoot ? { toes: true } : showing(feet), covered = !robe && !bare && full
    const skin = covered && !barefoot && !(shoeOf(feet)?.open || shoeOf(feet)?.bare) ? [] : footSkin(barefoot ? feet : flesh, n, { at: [f[0], f[1] - m.ankle, f[2]], size: k, nails, anatomy, contour, ...seen, hose, leg: { at: hip, to: f, ankle, sweep: covered || hose || shoeOf(feet)?.shaft ? undefined : sweep, r: t => girth(t) - (covered ? 0.006 * m.tall : 0), from: robe ? 0.42 : covered ? 0.88 : bare ? 0.6 : Math.max(0.12, Math.min(0.6, end - 0.05)), whole: !robe && bare, knee: up + m.thigh, fold: (0.055 + 0.037 * contour) * m.leg } })
    const cut = hose && bare && hosed(hose, { at: hip, to: f }, n === 'l' ? 1 : -1)
    if (cut) veils.push({ ...cut, only: hose.top < 0 ? undefined : flesh })
    if (!robe && bare) legging.push({ ...alone(piece({ until: 0.6, texture: flesh, tile: 0.1, from: hip, to: f, soft: 0.03 * m.tall, stops: follow.stops, radii: [[0, 0.08], [1, 0.08]] })), blobs: [{ from: hip, to: f, r: [0.085 * big, 0.085 * big], section: { start: 0, side: n === 'l' ? 1 : -1, definition: anatomy.kneeDefinition ?? 0 }, swell: Array.from({ length: 33 }, (_, i) => girth(i / 32)), soft: 0.03 * m.tall }] })
    else if (!robe) {
      // The thighs sweep forward to the knee, the calf sits behind the shin.
      // Keep joint weights on the straight bone while moving the surface.
      const contour = [[0, -0.014], [0.115, -0.021 - (anatomy.seatProjection ?? 0) * 0.011], [0.22, 0.003 - (anatomy.seatProjection ?? 0) * 0.005], [0.44, 0.003], [0.525, 0.009 + 0.003 * (anatomy.kneeDefinition ?? 0)], [0.575, 0.002], [0.68, -0.014], [0.83, -0.003], [1, 0]]
      const shape = ([x, y, z], t) => {
        const u = Math.min(1, t * end), root = Math.max(0, 1 - u / 0.14)
        const inner = (n === 'l' ? -1 : 1) * 0.003 * m.leg * Math.max(0, 1 - Math.abs(u - 0.465) / 0.06)
        return [inner + x * (1 - 0.27 * root + 0.046 * Math.max(0, 1 - Math.abs(u - 0.115) / 0.11)), y - (0.058 * root + 0.035 * Math.max(0, 1 - u / 0.3)) * m.leg, z + eased(contour, u) * m.leg * Math.min(1, Math.max(0, (end - u) / 0.12))]
      }
      const leg = piece({ texture: legs, tile: 0.3, from: hip, to: hip.map((v, i) => v + (f[i] - v) * end), soft: 0.03 * m.tall,
        shape, stops: follow.stops, radii: LEG.map(([t]) => [t / end, thickness(Math.min(t, end)) * (t === 0 ? 0.68 : 1)]) })
      for (const [j, blob] of leg.blobs.entries()) {
        const upper = Math.max(0, 1 - LEG[j][0] / 0.5)
        // Fitted cloth follows the same landmarks with reduced relief.
        // Leave the pelvic join and loose garments clear.
        if (j > 0 && loose < 0.01) {
          blob.section = { start: LEG[j][0], end: Math.min(end, LEG[j + 1][0]),
            side: n === 'l' ? 1 : -1, definition: anatomy.kneeDefinition ?? 0, strength: 0.52 }
        }
        blob.flat = [1 - 0.08 * upper, 1 - upper * 0.19, 1.035 + upper * 0.078]
      }
      legging.push(leg)
    }
    return [...shod, ...skin].map(p => ({ ...p, toes: toesOf(rig, b) }))
  })
  const { low, wide, stretch, slim, chin, thick, deep, bumps, brink, opened, profile: trunkProfile } = trunkOf(rig), neckline = { level: brink }, close = { x: [-0.085 * m.tall, 0.085 * m.tall, 0.5], z: [-0.02 * m.tall, 0.09 * m.tall, 0.6] }
  const swirl = robe || tail ? null : skirtOf(skirt), cut = swirl && cutFor(rig, { ...swirl, hem: hem ?? swirl.hem }, { leg: thickness, up: 0.04 * m.torso })
  if (cut) rig.cloth = cut
  const trunkStops = y => ({ axis: 'y', stops: [['hips', y + 0.04 * m.torso], ['chest', y + 0.25 * m.torso]] })
  const trunk = robe
    ? [sew(robe, { at: [0, m.hip, 0], stretch, bumps, profile: opened([...[[0.25, 0.965], [0.24, 0.8], [0.23, 0.68], [0.222, 0.58], [0.214, 0.5], [0.206, 0.42], [0.193, 0.3], [0.179, 0.2], [0.167, 0.1]].map(([r0, y]) => [r0, -y * (m.hip / m.torso)]), ...TRUNK.slice(1).map(([r0, y]) => [r0 + (y > 0.5 ? 0.004 : 0.011) + Math.max(0, 0.06 - y) * 0.2, y])].map(([r0, y]) => [r0 * wide(y) * slim, y * m.torso])) }, { split: 0.13 * low, stops: [['shin_', -m.thigh - 0.09 * m.leg], ['thigh_', -m.thigh + 0.07 * m.leg], ['thigh_', -0.17 * m.leg], ['hips', 0.02 * m.torso], ...trunkStops(0).stops] }, [[0, -1], neckline], sewing, { fine: { ...close, y: [0, m.hip - 0.1 * m.torso, 2] } })]
    : [sew(top, { at: [0, m.hip, 0], stretch, bumps, profile: trunkProfile }, trunkStops(0), [[0, -1], neckline], sewing, { fine: close }), !tail && sew(shorts === 'none' ? under : legs, { at: [0, m.hip, 0], stretch, bumps, profile: PELVIS.map(([r0, y]) => [r0 * low * slim * (1 - Math.max(0, weight) * (y > 0 ? 0.09 : 0.02)), y * m.torso]) }, { stops: [['hips', 0]] }, [[-1, 1]], legging, { ...(shorts === 'none' && { cell: 0.017 * m.tall, cuts: veils }), fine: { x: [-0.06 * m.tall, 0.06 * m.tall, 0.45] } }), cut && { shape: 'skirt', texture: swirl.texture, at: [0, 0, 0], tile: 0.4, double: true, cut, follow: { axis: 'y', split: 0.13 * low, stops: [...(cut.long > 0.45 * m.leg ? [['shin_', m.hip - m.thigh - 0.09 * m.leg], ['thigh_', m.hip - m.thigh + 0.07 * m.leg]] : []), ['thigh_', m.hip - 0.17 * m.leg], ['hips', m.hip + 0.02 * m.torso]] } }]
  const base = b.chest.at[1] + 0.35 * m.torso
  // The neck is of one skin with the head, so it is given as the head sees it
  const throat = { r: thick / chin.size, low: [(base - chin.at[1]) / chin.size, (-0.018 * m.tall - chin.at[2]) / chin.size, deep / chin.size, (thick * 1.65) / chin.size] }
  const neck = [collar && lathe(collar, [[0.08 * m.tall, 0], [0.066 * m.tall, 0.05 * m.tall]], [0, b.chest.at[1] + 0.4 * m.torso, 0], { bone: 'chest', sides: 14, open: 'both', double: true, tile: 0.3 })]
  // Species and build show in the face too
  const face = facialShape(species, look.face, weight, anatomy)
  if (rig.lifeStage === 'child') {
    Object.assign(face, plus(face, BONES.child), { masculine: rig.masculine })
  } else if (rig.lifeStage === 'adolescent') {
    Object.assign(face, plus(face, { age: -0.35, brow: -0.18, chin: -0.15 }), { masculine: rig.masculine })
  } else if (rig.lifeStage === 'older') {
    face.age = Math.max(0.85, face.age ?? 0)
    look.marks ??= ['wrinkles_brow', 'wrinkles_mouth']
  }
  const bones = skullBumps(face)
  const fitFace = g => {
    const shift = nudge(g.seated, bones)
    // Tusk roots travel with the lower dental arch.
    if (face.jawAdvance && g.seated[1] < 0.05) {
      const sample = facialSurface({ shape: face, nose: NOSE[look.nose ?? 'straight'] })
      const anchor = sample(21, 0.04, g.seated)
      // The tusk elbow is 77 mm forward in the authored part. Keep
      // the lower root buried, with just the elbow clearing the lip.
      shift[2] = anchor[2] - 0.077 + 0.002
      shift[1] = anchor[1] - 0.04 - 0.007
    }
    return g.parts.map(p => ({ ...p, at: p.at.map((v, i) => v + shift[i]) }))
  }
  const parts = [...trunk, ...walk, ...arms, ...neck, ...(worn.some(g => g.covers === 'all') ? [] : fixed(head({ ...look, face, neck: throat, pressed: worn.some(g => g.covers === 'hair') ? 'hood' : hat }), chin)), ...worn.flatMap(g => fixed(g.seated ? fitFace(g) : g.parts, onBack(g) ? stowed(rig, g, b) : seated(rig, g.mount, b))), ...worn.flatMap(g => slung(rig, onBack(g) ? { slings: [BALDRIC] } : g, seated(rig, g.mount, b)))].filter(Boolean)
  if (rig.humanProfile) rig.retarget = retargetProfile(rig, bind, measure, given.retarget)
  return { parts: tail ? [...parts, ...tail(b, m)] : parts, rig }
}
