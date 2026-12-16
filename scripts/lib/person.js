// Puts people together from the textures of the world kit, as a list of parts for mesh.js. Runs in any JS host.
// A look names the species, the build, the face, skin, eyes, hair, clothes and gear, and every one can change on its own.
// Everyone is made upright with their arms down, on the skeleton in humanoid.js, and rig.js takes them from there
import { DEEP, HIGH, LINE, PEAKED, SKULL, combed, strand, tail } from './hair.js'
import { deg, mix, unit } from './bones.js'
import { BUILDS, SPECIES, bind, measure, mount } from './humanoid.js'
import { gear as find } from './gear.js'
import { ball, box, boned, fixed, lathe, limb, panel } from './shapes.js'

// What can be picked for each feature, by the name of its texture
export const EYES = ['almond', 'round', 'narrow', 'wide', 'upturned', 'downturned', 'hooded', 'monolid', 'lashes', 'tired', 'closed', 'closed_happy', 'squeezed']
export const IRISES = ['blue', 'grey', 'green', 'hazel', 'brown', 'dark', 'violet', 'amber', 'cat', 'blind', 'red', 'arcane']
export const BROWS = ['soft', 'thin', 'thick', 'straight', 'arched', 'angry', 'worried', 'raised']
export const MOUTHS = ['rest', 'smile', 'smirk', 'frown', 'thin', 'full', 'grin', 'laugh', 'teeth', 'fangs', 'red', 'pink', 'berry', 'say_m', 'say_ee', 'say_ah', 'say_oh']
export const MARKS = ['freckles', 'blush', 'wrinkles_brow', 'wrinkles_eyes', 'wrinkles_mouth', 'dimples', 'spots', 'mole', 'scar_cheek', 'scar_eye', 'vitiligo', 'burn', 'bruise', 'dirt', 'eyeshadow', 'kohl', 'warpaint', 'tattoo', 'gills', 'scales']
export const BEARDS = ['full', 'short', 'goatee', 'moustache', 'handlebar', 'sideburns', 'stubble']
export const WORN = ['glasses_round', 'glasses_square', 'sunglasses', 'eyepatch', 'mask']
export const SKINS = ['porcelain', 'fair', 'rose', 'freckled', 'golden', 'tan', 'olive', 'brown', 'umber', 'deep', 'wrinkled', 'tattooed', 'stitched', 'veined', 'undead', 'green', 'blue', 'grey', 'violet', 'red']
export const HAIRS = ['black', 'brown', 'auburn', 'blonde', 'grey', 'white', 'blue', 'pink', 'curly_black', 'curly_brown']

// The bones under the face. masculine runs from -1, feminine, to 1. The others add to what that gives, also from -1 to 1:
// weight, age, jaw (width), chin (how far it stands out), cheek (bones), brow (ridge), lips, long (the lower face)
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
  youth: { masculine: -0.15, weight: 0.25, age: -0.6, brow: -0.6, chin: -0.4 },
}
// Width of the wings, how far the tip stands out, how far down it comes, the height of the bridge and a hump half way
const NOSE = { button: [0.85, 0.75, -0.5, 0.55, -0.4], straight: [0.9, 1, 0, 1, 0], broad: [1.6, 0.85, 0.1, 0.55, 0], long: [0.9, 1.25, 0.9, 1.1, 0.2], hooked: [1, 1.2, 0.8, 1.25, 1], flat: [1.4, 0.55, 0, 0.25, 0], narrow: [0.65, 1.05, 0.1, 1.2, 0], none: [0, 0, 0, 0, 0] }
export const NOSES = Object.keys(NOSE)
// How far each mouth lets the jaw down
const OPEN = { laugh: 0.7, grin: 0.15, teeth: 0.2, fangs: 0.25, say_ah: 0.85, say_oh: 0.5, say_ee: 0.2 }

// From under the chin to the crown, half as wide as the head. Eyes are at 0.1175, the mouth at 0.052
const round = { sides: 36, focus: 1.6, stretch: DEEP }
// Degrees round the front, and from what height to what height
const FRONT = [104, 0.015, 0.18], WIDE = [200, 0, 0.19]
const pair = (x, y, z, rx, ry, rz, px, py, pz) => [[x, y, z, rx, ry, rz, px, py, pz], [-x, y, z, rx, ry, rz, -px, py, pz]]

function skullBumps({ masculine: m = 0, weight = 0, jaw = 0, cheek = 0, brow = 0, long = 0, age = 0 }) {
  return [
    [0, 0.13, -0.1, 0.1, 0.1, 0.08, 0, 0, -0.014], // the back of the head
    [0, 0.012, 0.055, 0.06, 0.062, 0.075, 0, 0, 0.013 + weight * 0.001], // the lower face comes forward
    [0, 0, -0.09, 0.12, 0.07, 0.11, 0, 0.055, 0.02], // and where it runs into the neck
    [0, 0.17, 0.09, 0.07, 0.04, 0.05, 0, 0, -0.002 - m * 0.003], // a brow that slopes back, or a round one
    ...pair(0.07, 0.158, 0.045, 0.035, 0.04, 0.045, -0.004, 0, -0.002), // temples
    ...pair(0.026, 0.137, 0.085, 0.034, 0.015, 0.05, 0.001, 0, 0.0035 + (m + brow) * 0.0035), // the ridge over the eyes
    ...pair(0.062, 0.028, 0.005, 0.04, 0.034, 0.05, 0.002 + (m + jaw) * 0.006 + weight * 0.005, -0.002 + m * -0.004, 0.002), // corners of the jaw
    ...pair(0.042, 0.014, 0.05, 0.034, 0.03, 0.05, (m + jaw) * 0.0045 + weight * 0.003 - 0.002, -long * 0.004, 0), // and the line down to the chin
    ...pair(0.052, 0.094, 0.06, 0.03, 0.022, 0.05, 0.003 + cheek * 0.003, 0, 0.0035 + cheek * 0.0035 - m * 0.0008), // cheekbones
    ...pair(0.05, 0.062, 0.062, 0.03, 0.03, 0.05, weight * 0.007 - 0.0012 - Math.max(0, m) * 0.0016 - age * 0.003 - cheek * 0.001, 0, weight * 0.005 - 0.0006 - Math.max(0, m) * 0.0012 - age * 0.003), // cheeks
  ]
}
function faceBumps(face, nose, mouth) {
  const { masculine: m = 0, weight = 0, age = 0, chin = 0, lips = 0, long = 0, jaw = 0 } = face, [wide, out, drop, bridge, hump] = NOSE[nose], size = 1 + m * 0.1 + Math.max(0, age) * 0.08, tip = 0.081 - drop * 0.004 - age * 0.001 - m * 0.001, open = OPEN[mouth] ?? 0, full = 1 + lips * 0.6 - m * 0.25
  return [
    ...skullBumps(face),
    ...pair(0.033, 0.121, 0.08, 0.025, 0.017, 0.05, 0, 0, -0.011 - m * 0.0015 - Math.max(0, age) * 0.002), // sockets
    ...pair(0.031, 0.1165, 0.083, 0.0165, 0.0105, 0.05, 0, 0, 0.0058), // the eyes in them
    ...pair(0.031, 0.129, 0.083, 0.02, 0.006, 0.05, 0, 0, 0.0015), // lids
    ...pair(0.03, 0.103, 0.085, 0.018, 0.007, 0.05, 0, 0, -0.001 - Math.max(0, age) * 0.0025), // and under them
    ...(bridge ? [
      [0, 0.126, 0.09, 0.013, 0.024, 0.06, 0, 0, 0.0085 * bridge * size], // the nose from the top down
      [0, 0.106, 0.09, 0.0125, 0.025, 0.06, 0, 0, (0.0135 * bridge + hump * 0.005) * size],
      [0, tip + 0.009, 0.09, 0.0145, 0.02, 0.06, 0, 0, 0.0135 * out * size],
      [0, tip, 0.09, 0.0125, 0.0115, 0.06, 0, -0.0015 * drop, 0.0155 * out * size],
      ...pair(0.0115 * (0.8 + wide * 0.2), 0.077 - drop * 0.001, 0.09, 0.0105, 0.0085, 0.06, 0.003 * wide * size, 0, 0.0085 * Math.sqrt(wide) * size),
      ...pair(0.022, 0.083, 0.088, 0.01, 0.014, 0.05, 0, 0, -0.0022),
      [0, 0.0695, 0.09, 0.02, 0.0055, 0.06, 0, 0, -0.003],
    ] : []),
    [0, 0.054, 0.09, 0.04, 0.026, 0.06, 0, 0, 0.0055 - age * 0.002], // the teeth behind the lips
    [0, 0.0565, 0.095, 0.021, 0.0055, 0.06, 0, 0, 0.0028 * full],
    [0, 0.0465, 0.095, 0.0195, 0.006, 0.06, 0, 0, 0.0036 * full],
    ...pair(0.026, 0.052, 0.09, 0.009, 0.01, 0.05, 0, 0, -0.0022), // corners
    [0, 0.0365, 0.095, 0.024, 0.0085, 0.06, 0, 0, -0.0045],
    ...(age > 0 ? pair(0.032, 0.058, 0.08, 0.009, 0.022, 0.05, 0, 0, -0.003 * age) : []), // folds
    [0, 0.018, 0.07, 0.024 + (m + jaw) * 0.005, 0.021, 0.07, 0, -0.001 - long * 0.006, 0.0105 + m * 0.002 + chin * 0.004], // chin
    ...(weight > 0 ? [[0, -0.002, 0.045, 0.05, 0.02, 0.05, 0, -0.011 * weight, 0.004 * weight]] : []),
    ...(open ? [[0, 0.02, 0.07, 0.07, 0.034, 0.1, 0, -0.014 * open, -0.004 * open]] : []),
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
  const s = i % 2 ? 1 : -1, [p] = strand(hair, [a, e], [a, e - 1], { base: 0.014 + (i % 3) * 0.005, steps: 1 }).path, out = unit([p[0], p[1] - 0.135, p[2]]), side = unit([out[2] + 0.01, 0, -out[0]]), up = [out[1] * side[2], out[2] * side[0] - out[0] * side[2], -out[1] * side[0]], r = 0.017 + (i % 4) * 0.002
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
  long: { wrap: 'long', volume: CLOSE, more: hair => [fall(hair, -0.19, 0.1), [[0.02, 40, 0.0075, -0.2], [0.05, 30, 0.012, -0.15]].flatMap(([part, count, base, low], n) => combed(hair, count, (a, c) => {
    const s = a > 0 ? 1 : -1, end = s * Math.max(64, Math.abs(a) * 0.9 + 18)
    return [Math.abs(a) < 64 ? [s * 5, mix(38, 84, Math.abs(a) / 64)] : [a, 84], [end, 2 + c * 8], { hang: low + c * 0.05 }]
  }, { base, lift: 0.006, width: 0.03, flare: 0.12, seed: n * 40, follow: hung(-0.2, 0.13) }))] },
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

// Size, and a point that is pulled out and up
const EAR = { round: [1], small: [0.82], large: [1.25], pointed: [1, [0.004, 0.026, -0.012]], elf: [0.95, [0.05, 0.035, -0.05]], none: [0] }
export const EARS = Object.keys(EAR)
const ear = (skin, s, [size, point]) => (size ? [ball(skin, 0.0275 * size, [s * 0.079, 0.099, -0.006], {
  stretch: [0.34, 1.1, 0.68], turn: [-8, s * 14, 0], sides: 14, rings: 10, tile: 0.12,
  bumps: [[s * 0.012, 0.036, 0.004, 0.012, 0.02, 0.014, s * -0.009, 0, 0], [s * 0.008, 0.008, 0.008, 0.02, 0.016, 0.018, s * -0.003, 0, 0.002], ...(point ? [[0, 0.066, -0.004, 0.022, 0.03, 0.02, s * point[0], point[1], point[2]]] : [])],
})] : [])

const frames = {
  glasses_round: ['gold_hammered', 'glass', 0.0205, 14], glasses_square: ['plastic_black', 'glass', 0.0235, 4], sunglasses: ['plastic_black', 'glass_smoked', 0.024, 10],
}
function glasses(kind, out) {
  const [rim, lens, r, sides] = frames[kind], z = 0.1 + out, wide = [1, 1, 0.92], thin = { sides: 4, tile: 0.1 }
  return [-1, 1].flatMap(s => [
    ...(sides === 4
      ? [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]].map(([a, b]) => limb(rim, [s * 0.0315 + a[0] * r, 0.1165 + a[1] * r * 0.66, z], [s * 0.0315 + b[0] * r, 0.1165 + b[1] * r * 0.66, z], 0.0021, 0.0021, thin)).concat(panel(lens, [r * 2, r * 1.32], [s * 0.0315, 0.1165 - r * 0.66, z + 0.001], { double: true, tile: 0.2, shadow: false }))
      : [lathe(rim, [[r, 0], [r + 0.0022, 0], [r + 0.0022, 0.003], [r, 0.003]], [s * 0.0315, 0.1165, z], { turn: [90, 0, 0], stretch: wide, sides, open: 'both', double: true, tile: 0.1 }), lathe(lens, [[r, 0], [0, 0.0004]], [s * 0.0315, 0.1165, z + 0.001], { turn: [90, 0, 0], stretch: wide, sides, open: 'both', double: true, tile: 0.2, shadow: false })]),
    limb(rim, [s * (0.0315 + r), 0.12, z + 0.001], [s * 0.084, 0.118, z - 0.022], 0.0016, 0.0016, { sides: 4, tile: 0.1 }), limb(rim, [s * 0.084, 0.118, z - 0.022], [s * 0.087, 0.112, -0.008], 0.0016, 0.0016, { sides: 4, tile: 0.1 }),
  ]).concat(limb(rim, [-0.0115, 0.121, z + 0.002], [0.0115, 0.121, z + 0.002], 0.0016, 0.0016, { sides: 4, tile: 0.1 }))
}
const shapeOf = face => (typeof face === 'string' ? FACES[face] : { ...FACES[face?.like], ...face })

// What is left of hair with a hat on: the locks that end below the brim, close to the head, and with a hood those in front
const under = (parts, hood) => [parts].flat(9).filter(({ shape, path, arc, out, texture }) => (shape === 'lock' ? path.at(-1)[1] < 0.15 && !(hood && (out || path.at(-1)[2] < 0.045)) : !(hood && (arc || texture === ties)))).map(p => (p.shape === 'lock' && p.middle ? { ...p, path: p.path.map(([x, y, z, w]) => (y > 0.15 ? [x * 0.94, 0.135 + (y - 0.135) * 0.9, z * 0.94, w] : [x, y, z, w])) } : p))
// Only a head, with its chin at the origin
export function head({ face = 'even', skin = 'fair', eyes = 'almond', iris = 'brown', brows = 'soft', mouth = 'rest', marks = [], beard, worn, hair = 'brown', cut = 'parted', ears = 'round', nose = 'straight', pressed = false } = {}) {
  const flesh = `skin_${skin}`, locks = `hair_${hair}`, { wrap, volume, more } = STYLES[cut], shut = !eyes || ['closed', 'closed_happy', 'squeezed'].includes(eyes), shape = shapeOf(face), front = texture => ({ texture, view: FRONT }), wide = (texture, lift) => ({ texture, view: WIDE, lift })
  const jaw = { pulls: [
    { bone: 'jaw', at: [0, 0.004, 0.055], reach: [0.085, 0.047, 0.1] },
    ...['r', 'l'].flatMap((n, i) => [{ bone: `brow_${n}`, at: [(i ? 1 : -1) * 0.033, 0.14, 0.095], reach: [0.03, 0.019, 0.06], most: 0.9 }, { bone: `corner_${n}`, at: [(i ? 1 : -1) * 0.028, 0.053, 0.09], reach: [0.02, 0.017, 0.05], most: 0.9 }]),
  ] }
  const { masculine = 0, age = 0, weight = 0 } = shape, layers = [masculine > 0 || age > 0 || weight < -0.4 ? 'mark_contour' : /green|blue|grey|violet|red|undead|scale|stone/.test(skin) ? null : 'mark_complexion', ...marks.map(m => `mark_${m}`), `mouth_${mouth}`, !shut && `iris_${iris}@eyes_${eyes}`, eyes && `lids_${eyes}`, brows && `${locks}@brows_${brows}`].filter(Boolean).map(front)
  return boned('head', [
    lathe(flesh, SKULL, [0, 0, 0], { ...round, ...jaw, tile: 0.1, bumps: faceBumps(shape, nose, mouth), layers: [...layers, beard && wide(`${locks}@beard_${beard}`, beard === 'full' ? 0.006 : beard === 'stubble' ? 0 : 0.002), ['mask', 'eyepatch'].includes(worn) && wide(`wear_${worn}`, 0.003)].filter(Boolean) }),
    frames[worn] ? glasses(worn, 0.004) : [],
    [-1, 1].map(s => ear(flesh, s, EAR[ears])),
    wrap ? lathe(`${locks}@haircut_${wrap}`, SKULL.map(([r, y], i) => [r ? r + 0.0025 : 0, i > 25 ? y + 0.0025 : y]), [0, 0, 0], { ...round, sides: 28, double: true, bumps: [...skullBumps(shape), ...full(...volume)] }) : [],
    more && !(pressed && /topknot|bun|mohawk|afro|curly/.test(cut)) ? boned(/mohawk|curly|afro/.test(cut) ? 'crest' : 'head', pressed ? under(more(locks), pressed === 'hood') : more(locks)) : [],
  ])
}

// ---- The body, upright on the bones of humanoid.js
const sized = (bumps, [x, y, z]) => bumps.map(([a, b, c, d, e, f, g, h, i]) => [a * x, b * y, c * z, d * x, e * y, f * z, g * x, h * y, i * z])
// Palm, thumb and fingers. The four fingers bend together, at the knuckles and half way
function hand(texture, b, m, n, s) {
  const { at, axes } = b[`hand_${n}`], h = m.hands, spot = (along, across, out) => at.map((v, i) => v + (axes[1][i] * along + axes[2][i] * across + axes[0][i] * s * out) * h), thin = { sides: 6, tile: 0.1 }
  const row = [[0.026, 0.056], [0.0088, 0.063], [-0.0085, 0.058], [-0.0245, 0.046]]
  return [
    ...boned(`hand_${n}`, [limb(texture, spot(-0.02, 0, 0), spot(0.02, 0.002, 0), 0.0245 * h, 0.028 * h, { sides: 8, tile: 0.1 }), [0.021, 0.004, -0.015].map((c, i) => limb(texture, spot(0.004, c * 0.75, 0), spot(0.088, c + 0.001, 0), 0.0165 * h, (0.0125 - i * 0.0006) * h, thin)), limb(texture, spot(0.008, 0.016, 0.004), spot(0.04, 0.032, 0.01), 0.015 * h, 0.0125 * h, thin)]),
    ...boned(`finger_${n}`, row.map(([c, long]) => limb(texture, spot(0.084, c, 0), spot(0.084 + long * 0.5, c * 1.04, 0), 0.0098 * h, 0.009 * h, thin))), ...boned(`tip_${n}`, row.map(([c, long]) => limb(texture, spot(0.084 + long * 0.5, c * 1.04, 0), spot(0.084 + long, c * 1.04, 0.001), 0.009 * h, 0.0062 * h, thin))),
    ...boned(`thumb_${n}`, [limb(texture, spot(0.036, 0.03, 0.009), spot(0.068, 0.046, 0.012), 0.0125 * h, 0.0105 * h, thin), limb(texture, spot(0.068, 0.046, 0.012), spot(0.096, 0.05, 0.013), 0.0105 * h, 0.0072 * h, thin)]),
  ]
}
// Heights are from the hips, for the trunk of someone 1.71 tall
const TRUNK = [[0.146, -0.03], [0.145, -0.005], [0.14, 0.04], [0.131, 0.09], [0.1245, 0.15], [0.1245, 0.21], [0.131, 0.28], [0.139, 0.34], [0.146, 0.385], [0.149, 0.425], [0.142, 0.462], [0.12, 0.497], [0.086, 0.527], [0.057, 0.555], [0.053, 0.57]]
const PELVIS = [[0, -0.105], [0.075, -0.1], [0.118, -0.07], [0.135, -0.02], [0.131, 0.05]]
const girthBumps = ({ masculine: m = 0, weight = 0, muscle = 0 }) => [
  ...pair(0.17, 0.455, 0, 0.1, 0.09, 0.12, 0.017 + m * 0.008 + muscle * 0.014, 0.004 + muscle * 0.004, 0), // shoulders
  ...pair(0.066, 0.37, 0.1, 0.068, 0.064, 0.09, 0, Math.min(0, m) * 0.004, Math.max(0, -m) * 0.036 + 0.003 + Math.max(0, m) * 0.006 + muscle * 0.012 + Math.max(0, weight) * 0.012), // chest
  ...pair(0.15, 0.17, 0, 0.1, 0.12, 0.15, Math.min(0, m) * 0.016 - muscle * 0.004 + Math.min(0, weight) * 0.012, 0, 0), // waist
  ...pair(0.14, 0, -0.01, 0.1, 0.12, 0.14, Math.max(0, -m) * 0.018 + Math.max(0, weight) * 0.014, 0, 0), // hips
  ...pair(0.07, -0.01, -0.1, 0.08, 0.09, 0.08, 0, 0, -0.012 - Math.max(0, -m) * 0.008 - Math.max(0, weight) * 0.014), // seat
  ...(weight > 0 ? [[0, 0.11, 0.08, 0.22, 0.21, 0.14, 0, -0.01 * weight, weight * 0.092], ...pair(0.14, 0.12, 0, 0.12, 0.21, 0.16, weight * 0.045, 0, 0), [0, 0.12, -0.1, 0.2, 0.2, 0.1, 0, 0, weight * -0.025]] : []),
]
// What each people looks like unless told otherwise
const KIN = {
  elf: { ears: 'elf', nose: 'narrow' }, dwarf: { nose: 'broad', ears: 'large' }, gnome: { nose: 'button', ears: 'large' }, goblin: { skin: 'green', ears: 'elf', nose: 'hooked', eyes: 'narrow', iris: 'amber', mouth: 'fangs' }, orc: { skin: 'green', ears: 'pointed', nose: 'flat', iris: 'red', gear: ['tusks'] },
  ogre: { skin: 'olive', ears: 'small', nose: 'broad', cut: 'bald', gear: ['tusks'] }, troll: { skin: 'blue', ears: 'elf', nose: 'long', iris: 'amber', gear: ['tusks'] }, alien: { skin: 'grey', ears: 'none', nose: 'none', mouth: 'thin', cut: 'bald', eyes: null, brows: null, gear: ['alien_eyes'] },
}
// The skeleton for a look, with the measurements of its species and build
const BONES = { orc: { masculine: 0.3, jaw: 0.9, brow: 0.9 }, ogre: { jaw: 1, brow: 1, weight: 0.5 }, troll: { long: 1, jaw: 0.4, brow: 0.7 }, goblin: { weight: -0.6, chin: 0.5, cheek: 0.6 }, dwarf: { jaw: 0.5, brow: 0.4 }, elf: { cheek: 0.6, weight: -0.3 }, gnome: { weight: 0.4 }, alien: { masculine: -0.6, jaw: -1, chin: -0.5, weight: -0.5 } }
const plus = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (a[k] ?? 0) + (b[k] ?? 0)]))
export const skeleton = ({ species = 'human', build = 'average', face = 'even' } = {}) => ({ kind: 'biped', ...(typeof species === 'string' ? SPECIES[species] : species), ...(typeof build === 'string' ? BUILDS[build] : build), masculine: shapeOf(face)?.masculine ?? 0 })

// top goes round the trunk, robe round everything down to the feet. sleeve and legs are cloth, and sleeves and shorts say how far
// it reaches: long, short or none. skirt hangs from the waist for hem metres. gear is a list from gear.js.
// pose is how they stand until told otherwise: { move, action, mood, seconds }
export function person({ species = 'human', build = 'average', pose = {}, top = 'garment_tshirt', robe, skirt, hem = 0.42, sleeve = 'cotton_teal', sleeves = 'long', legs = 'denim', shorts = 'long', feet = 'leather_brown', gloves, collar, gear = [], tail, ...given } = {}) {
  const kin = typeof species === 'string' ? KIN[species] ?? {} : {}, { gear: born = [], ...look } = { face: 'even', skin: 'fair', ...kin, ...given, gear: kin.gear }, rig = { ...skeleton({ species, build, face: look.face }), pose }, b = bind(rig), m = measure(rig), { masculine = 0, weight = 0, muscle = 0 } = rig
  const flesh = `skin_${look.skin}`, worn = [...(born ?? []), ...gear].flatMap(find), hat = worn.some(g => g.mount === 'head' && !g.under), w = m.wide.limbs * (1 + weight * (weight > 0 ? 0.13 : 0.16)), skinned = { tile: 0.1 }, cloth = { tile: 0.3 }
  // Pieces of cloth are round limbs from one point to another, with radii at shares of the way
  const sewing = [], legging = [], piece = ({ texture, tile, from, to, radii, soft, stops }) => {
    const long = Math.hypot(...to.map((v, k) => v - from[k])), way = to.map((v, k) => (v - from[k]) / long), at = t => from.map((v, k) => v + way[k] * long * t), last = radii.findIndex(([t]) => t >= 1), over = 1 + 0.1 * m.tall / long
    const rs = [...radii.slice(0, last < 0 ? undefined : last), [over, (radii[last] ?? radii.at(-1))[1]]]
    return { line: { texture, tile, path: [from, to], ends: [{ at: to, way }], follow: { from, way, stops } }, blobs: rs.slice(1).map(([t, r], k) => ({ from: at(rs[k][0]), to: at(t), r: [rs[k][1], r], soft: k ? 0.012 * m.tall : soft })) }
  }
  // Skin under a short sleeve starts a little way in, narrow, so that it never shows through the cloth
  const inner = (tube, from) => {
    const long = tube.profile.at(-1)[1], rest = tube.profile.filter(([, y]) => y > from * long)
    return { ...tube, profile: [[rest[0][0] * 0.55, (from - 0.06) * long], ...rest], open: 'bottom' }
  }
  const sew = (texture, body, follow, ends, pieces, extra) => {
    const ys = body.profile.map(([, y]) => y + body.at[1]), most = Math.max(...body.profile.map(([r]) => r)) * Math.max(body.stretch[0], body.stretch[2]) + 0.05 * m.tall + Math.max(0, weight) * 0.07 * m.wide.girth
    return { shape: 'flesh', sewn: true, double: true, texture, at: [0, 0, 0], cell: 0.03 * m.tall, soft: 0.04 * m.tall, give: 0.028 * m.tall, blobs: [{ from: [0, ys[0], 0], to: [0, ys.at(-1), 0], r: [most, most], body }, ...pieces.flatMap((p, i) => p.blobs.map(q => ({ ...q, line: i + 1 })))], lines: [{ texture, tile: 1, follow: { from: body.at, way: [0, 1, 0], ...follow }, ends: ends.map(([k, way]) => ({ at: [0, ys.at(k), 0], way: [0, way, 0] })) }, ...pieces.map(p => p.line)], ...extra }
  }
  const arms = ['r', 'l'].flatMap((n, i) => {
    const s = i ? 1 : -1, a = b[`upper_${n}`].at, e = b[`fore_${n}`].at, h = b[`hand_${n}`].at, way = h.map((v, k) => (v - a[k]) / Math.hypot(...h.map((q, j) => q - a[j]))), long = m.upper + m.fore, to = t => a.map((v, k) => v + way[k] * long * t), big = w * (1 + muscle * 0.2 + masculine * 0.06), loose = robe ? 1 : 0
    const follow = { axis: 'y', stops: [[`upper_${n}`, m.upper - 0.045 * m.arm], [`fore_${n}`, m.upper + 0.045 * m.arm], [`twist_${n}`, m.upper + m.fore * 0.65], [`hand_${n}`, long + 0.01]] }
    const tube = (texture, end, grown, extra) => limb(texture, a, to(end), 0.05 * big + grown, (end > 0.9 ? 0.0265 * w : end > 0.5 ? 0.04 * big : 0.044 * big) + grown * 1.4 + loose * 0.026, { radii: [[0.25 / end, 0.0475 * big + grown + muscle * 0.006], [0.47 / end, 0.0395 * big + grown + loose * 0.004], [0.56 / end, 0.0395 * big + grown + loose * 0.008], [0.68 / end, 0.0405 * big + grown + loose * 0.012]].filter(([t]) => t < 0.97), sides: 10, follow, ...extra })
    const bare = sleeves === 'none', end = bare ? 0.99 : sleeves === 'short' ? 0.42 : robe ? 0.97 : 0.95, more = bare ? 0 : 0.005 * m.tall
    sewing.push(piece({ texture: bare ? flesh : sleeve, tile: bare ? 0.1 : 0.3, from: a, to: to(end), soft: 0.07 * m.tall, stops: follow.stops, radii: [[0, 0.05 * big + more], [0.25, 0.0475 * big + more + muscle * 0.006], [0.47, 0.0395 * big + more + loose * 0.004], [0.56, 0.0395 * big + more + loose * 0.008], [0.68, 0.0405 * big + more + loose * 0.012], [0.97, 0.0265 * w + more * 1.4 + loose * 0.026]].map(([t, r]) => [t / end, r]) }))
    return [...(sleeves === 'short' ? [inner(tube(flesh, 1, 0, skinned), 0.34)] : []), ...hand(gloves ?? flesh, b, m, n, s)]
  })
  const walk = tail ? [] : ['r', 'l'].flatMap(n => {
    const at = b[`thigh_${n}`].at, hip = [at[0], at[1] + 0.04 * m.torso, at[2]], f = b[`foot_${n}`].at, k = m.feet, floor = [f[0], f[1] - m.ankle, f[2] + 0.02 * k], long = hip[1] - f[1], up = 0.04 * m.torso, big = w * (1 + muscle * 0.1) * (1 - Math.min(0, masculine) * 0.05)
    const follow = { axis: 'y', stops: [['hips', 0], [`thigh_${n}`, up + 0.06 * m.leg], [`thigh_${n}`, up + m.thigh - 0.055 * m.leg], [`shin_${n}`, up + m.thigh + 0.055 * m.leg]] }
    const tube = (texture, end, grown, extra) => limb(texture, hip, hip.map((v, i) => v + (f[i] - v) * end), (0.066 + Math.max(0, weight) * 0.008) * big + grown, (end > 0.9 ? 0.039 : 0.066) * big + grown * 1.5, { radii: [[0.14 / end, 0.08 * big + grown], [0.3 / end, 0.07 * big + grown], [0.46 / end, 0.054 * big + grown], [0.54 / end, 0.05 * big + grown], [0.66 / end, 0.054 * big + grown], [0.82 / end, 0.043 * big + grown]].filter(([t]) => t < 0.97), sides: 12, follow, ...extra })
    const shoe = boned(`foot_${n}`, [ball(feet, 0.046 * k, [f[0], floor[1] + 0.056 * k, floor[2] - 0.022 * k], { tile: 0.2, stretch: [0.95, 1.1, 1] }), limb(feet, [f[0], floor[1] + 0.05 * k, f[2]], [f[0], floor[1] + 0.13 * k, f[2]], 0.045 * k, 0.047 * k, { tile: 0.2 }), box(feet, [0.088 * k, 0.026 * k, 0.25 * k], [floor[0], floor[1], floor[2] + 0.045 * k], { tile: 0.2, taper: [0.94, 0.97] }), box(feet, [0.08 * k, 0.052 * k, 0.13 * k], [floor[0], floor[1] + 0.02 * k, floor[2] + 0.03 * k], { taper: [0.8, 0.5], tile: 0.2 }), ball(feet, 0.043 * k, [floor[0], floor[1] + 0.03 * k, floor[2] + 0.115 * k], { stretch: [0.98, 0.66, 1.25], tile: 0.2 })])
    const bare = shorts === 'none', end = bare ? 1 : shorts === 'short' ? 0.46 : 0.985, more = bare ? 0 : 0.005 * m.tall
    if (!robe) legging.push(piece({ texture: bare ? flesh : legs, tile: bare ? 0.1 : 0.3, from: hip, to: hip.map((v, i) => v + (f[i] - v) * end), soft: 0.03 * m.tall, stops: follow.stops, radii: [[0, (0.066 + Math.max(0, weight) * 0.008) * big + more], [0.14, 0.08 * big + more], [0.3, 0.07 * big + more], [0.46, 0.054 * big + more], [0.54, 0.05 * big + more], [0.66, 0.054 * big + more], [0.82, 0.043 * big + more], [1, 0.039 * big + more * 1.5]].map(([t, r]) => [t / end, r]) }))
    return [...shoe, ...(robe || shorts === 'short' ? [inner(tube(flesh, 1, -0.004 * m.tall, skinned), 0.4)] : [])]
  })
  // The trunk grows wider toward the shoulders or the hips as the body does
  const { hips: low, shoulders: high, girth } = m.wide, wide = y => low + (high - low) * Math.max(0, Math.min(1, y / 0.45)), middle = (low + high) / 2, stretch = [1.22, 1, (0.8 * girth) / middle], size = [middle, m.torso, girth], bumps = sized(girthBumps({ masculine, weight, muscle }), size), slim = 1 + Math.min(0, weight) * 0.1
  const trunkStops = y => ({ axis: 'y', stops: [['hips', y + 0.04 * m.torso], ['chest', y + 0.25 * m.torso]] })
  const trunk = robe
    ? [sew(robe, { at: [0, m.hip, 0], stretch, bumps, profile: [...[[0.25, 0.965], [0.24, 0.8], [0.23, 0.68], [0.222, 0.58], [0.214, 0.5], [0.206, 0.42], [0.193, 0.3], [0.179, 0.2], [0.167, 0.1]].map(([r0, y]) => [r0, -y * (m.hip / m.torso)]), ...TRUNK.slice(1).map(([r0, y]) => [r0 + 0.011 + Math.max(0, 0.06 - y) * 0.2, y])].map(([r0, y]) => [r0 * wide(y) * slim, y * m.torso]) }, { split: 0.13 * low, stops: [['shin_', -m.thigh - 0.09 * m.leg], ['thigh_', -m.thigh + 0.07 * m.leg], ['thigh_', -0.17 * m.leg], ['hips', 0.02 * m.torso], ...trunkStops(0).stops] }, [[0, -1], [-1, 1]], sewing, { fine: { y: [0, m.hip - 0.1 * m.torso, 2] } })]
    : [sew(top, { at: [0, m.hip, 0], stretch, bumps, profile: TRUNK.map(([r0, y]) => [r0 * wide(y) * slim, y * m.torso]) }, trunkStops(0), [[0, -1], [-1, 1]], sewing), !tail && sew(shorts === 'none' ? flesh : legs, { at: [0, m.hip, 0], stretch, bumps, profile: PELVIS.map(([r0, y]) => [r0 * low * slim, y * m.torso]) }, { stops: [['hips', 0]] }, [[-1, 1]], legging, { fine: { x: [-0.06 * m.tall, 0.06 * m.tall, 0.45] } }), skirt && lathe(skirt, [[0.2 + hem * 0.12, -hem * m.leg], [0.19 + hem * 0.085, -hem * 0.75 * m.leg], [0.18 + hem * 0.05, -hem * 0.5 * m.leg], [0.17 + hem * 0.02, -hem * 0.25 * m.leg], [0.158, 0], [0.142, 0.07 * m.torso]].map(([r0, y]) => [r0 * low * slim, y]), [0, m.hip, 0], { bone: 'hips', sides: 24, stretch, bumps, open: 'both', double: true, tile: 0.4, follow: { axis: 'y', split: 0.13 * low, stops: [...(hem > 0.45 ? [['shin_', -m.thigh - 0.09 * m.leg], ['thigh_', -m.thigh + 0.07 * m.leg]] : []), ['thigh_', -0.17 * m.leg], ['hips', 0.02 * m.torso]] } })]
  const base = b.chest.at[1] + 0.35 * m.torso, chin = mount(rig, 'head', b), thick = (0.05 + masculine * 0.006 + muscle * 0.006 + Math.max(0, weight) * 0.009) * ((m.wide.limbs + m.head) / 2)
  const neck = [limb(flesh, [0, base, -0.012 * m.tall], [0, chin.at[1] + 0.07 * m.head, -0.002], thick * 1.2, thick, { sides: 14, tile: 0.1, follow: { axis: 'y', stops: [['chest', b.chest.at[1] + m.neck - base - 0.02], ['head', b.chest.at[1] + m.neck - base + 0.05 * m.head]] } }), collar && lathe(collar, [[0.08 * m.tall, 0], [0.066 * m.tall, 0.05 * m.tall]], [0, b.chest.at[1] + 0.4 * m.torso, 0], { bone: 'chest', sides: 14, open: 'both', double: true, tile: 0.3 })]
  // Species and build show in the face too
  const own = { ...shapeOf(look.face) }, face = { ...plus(typeof species === 'string' ? BONES[species] ?? {} : {}, own), masculine: Math.max(-1, Math.min(1.2, (own.masculine ?? 0) + (BONES[species]?.masculine ?? 0))), weight: Math.max(-1, Math.min(1.2, (own.weight ?? 0) + weight * 0.6 + (BONES[species]?.weight ?? 0) * 0.5)) }
  const parts = [...walk, ...trunk, ...arms, ...neck, ...(worn.some(g => g.covers === 'all') ? [] : fixed(head({ ...look, face, pressed: worn.some(g => g.covers === 'hair') ? 'hood' : hat }), chin)), ...worn.flatMap(g => fixed(g.parts, mount(rig, g.mount, b)))].filter(Boolean)
  return { parts: tail ? [...parts, ...tail(b, m)] : parts, rig }
}
