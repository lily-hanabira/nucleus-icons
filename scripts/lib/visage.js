// The head and neck of a person as one skin, from the crown over the face and under the jaw down to the chest. The eyes and
// the mouth are slits in it. Behind them are eyeballs, teeth and a tongue, and bones open and close them. Runs in any JS host.
// The skin is a grid: columns go round the head and rows go up it. At a slit two rows lie on the same line, and part there.
// Metres, with the chin at the origin and the face toward +z
import { add, axes, clamp, cross, deg, ease, inside, mix, nudge, sub, through, times, unit } from './bones.js'
import { contours, facePatch } from './face-loops.js'
import { facialSurface } from './facial-surface.js'
import { DEEP, SKULL, wide } from './hair.js'

// Half the opening of an eye above and below its middle, how much higher the outer corner is, how much lid shows above the
// lashes, how far the fold hangs over it, what is under it, and how long the lashes are
const SHAPES = {
  almond: { up: 0.0058, low: 0.0043, tilt: 0.0013 }, round: { up: 0.0062, low: 0.0048 }, narrow: { up: 0.0036, low: 0.003, tilt: 0.0012, plate: 0.14 }, wide: { up: 0.0082, low: 0.0056 },
  upturned: { up: 0.0049, low: 0.0036, tilt: 0.0026 }, downturned: { up: 0.0048, low: 0.0041, tilt: -0.0022 }, hooded: { up: 0.0041, low: 0.0038, hood: 1, plate: 0.12 }, monolid: { up: 0.0041, low: 0.0034, tilt: 0.0014, hood: 0.7, plate: 0.05 },
  lashes: { up: 0.0055, low: 0.004, tilt: 0.0016, lash: 1.7 }, tired: { up: 0.004, low: 0.004, tilt: -0.0008, bag: 1 }, closed: { up: 0.0058, low: 0.004, pose: { lid: 1 } }, closed_happy: { up: 0.0058, low: 0.0042, pose: { lid: 0.5, squint: 0.5 } }, squeezed: { up: 0.0052, low: 0.004, hood: 0.6, pose: { lid: 0.6, squint: 0.4 } },
}
export const EYES = Object.keys(SHAPES)
// What lids and lips do for a mood, for speech and for a face that is always so. lid lowers the upper lid until 1 and squint lifts
// the lower, smile lifts the corners and skew one of them, wide draws them apart, and bare shows the teeth
export const CHANNELS = ['jaw', 'brow', 'frown', 'smile', 'skew', 'wide', 'bare', 'lid', 'squint', 'puff', 'jawSide', 'snarl', 'purse']
export const LIDS = { closed: { lid: 1 }, closed_happy: { lid: 0.5, squint: 0.5 }, squeezed: { lid: 0.6, squint: 0.4 }, narrow: { lid: 0.12, squint: 0.22 }, wide: { lid: -0.2 }, downturned: { lid: 0.12 }, hooded: { lid: 0.24 }, tired: { lid: 0.28 } }
export const LIPS = {
  rest: {}, smile: { smile: 0.7 }, smirk: { smile: 0.3, skew: 0.6 }, frown: { smile: -0.7 }, thin: {}, full: {}, grin: { smile: 0.9, bare: 0.7, jaw: 0.07, wide: 0.5 }, laugh: { smile: 0.9, bare: 0.7, jaw: 0.6, wide: 0.3 }, teeth: { bare: 1, jaw: 0.14, wide: 0.5 }, fangs: { bare: 0.4, jaw: 0.05, wide: 0.2 },
  red: {}, pink: {}, berry: {}, say_m: { wide: -0.1 }, say_ee: { wide: 0.6, bare: 0.6, jaw: 0.12 }, say_ah: { jaw: 0.62, bare: 0.25 }, say_oh: { purse: 0.45, wide: -0.8, jaw: 0.38, bare: 0.15 },
  say_a: { jaw: 0.48, wide: 0.4, bare: 0.5 }, say_i: { jaw: 0.4, wide: 0.15, bare: 0.4 }, say_oo: { purse: 0.78, wide: -0.95, jaw: 0.16, bare: 0.05 }, say_l: { jaw: 0.32, bare: 0.35, wide: 0.1 }, say_th: { jaw: 0.17, bare: 0.4 }, say_fv: { jaw: 0.03, bare: 0.3, smile: -0.15 },
  say_sh: { wide: -0.6, bare: 0.8, jaw: 0.1 }, say_ch: { wide: -0.4, bare: 0.7, jaw: 0.2 }, say_s: { bare: 0.8, jaw: 0.05, wide: 0.35 }, say_t: { jaw: 0.14, bare: 0.55, wide: 0.1 }, say_r: { wide: -0.6, jaw: 0.24, bare: 0.35 },
}
export const MOUTHS = Object.keys(LIPS)
// The shape of the lips themselves: how thick each is, how deep the bow between the peaks, how wide the mouth, how far its
// corners hang and how much one side differs
export const SHAPED = {
  even: {}, bow: { bow: 2.4 }, heart: { bow: 2.2, upper: 1.2, lower: 1.25, wide: 0.88 }, round: { bow: 0.2, upper: 1.2, lower: 1.1 }, heavy_upper: { upper: 1.35, lower: 0.85 }, heavy_lower: { upper: 0.75, lower: 1.3 },
  thin: { upper: 0.6, lower: 0.7, bow: 0.7 }, full: { upper: 1.35, lower: 1.4 }, wide: { wide: 1.16 }, downturned: { droop: 1 }, uneven: { uneven: 1 }, heavy_jaw: { upper: 0.95, lower: 1.75, wide: 1.34, droop: 1.5, bow: 0.2, jut: 0.8 },
}
const FULL = { thin: 0.55, full: 1.35, red: 1.15, pink: 1.15, berry: 1.15 }
// Brows: how high they are at the inner end, at the arch and at the outer end, and how thick
const HAIRY = { soft: [0.1375, 0.1405, 0.136, 0.0046], thin: [0.1385, 0.1425, 0.1365, 0.0026], thick: [0.1365, 0.1395, 0.1355, 0.0072], straight: [0.1385, 0.1395, 0.1375, 0.0046], arched: [0.1375, 0.1445, 0.1365, 0.0036], angry: [0.1335, 0.1415, 0.139, 0.0056], heavy: [0.1315, 0.1405, 0.138, 0.0088], worried: [0.1415, 0.14, 0.1335, 0.0044], raised: [0.143, 0.1475, 0.1415, 0.0044] }
export const BROWS = Object.keys(HAIRY)

// ---- Where things are
const EYE = [0.0322, 0.1165, 0.0655], OUT = 10, SHUT = 35 / deg, GAPE = 0.024, LINE = 0.0512, HINGE = [0, 0.088, 0.004]
// The bones of a face for what it does, in metres from the chin. r is on the right, at -x
const eyeCentre = (k, human) => [k * EYE[0], EYE[1], EYE[2] - (human ? 0.005 : 0)]
export function features(s = {}, human = false) {
  const { jaw = 0, brow = 0, frown = 0, smile = 0, skew = 0, wide: w = 0, bare = 0, eyes: [yaw, pitch] = [0, 0] } = s, squint = clamp(s.squint ?? 0, -0.3, 1), lid = clamp(s.lid ?? 0, -0.3, 1 - squint), up = Math.max(0, smile), kiss = Math.max(0, -w), chew = axes(jaw * 14)
  // The hinge glides forward as the mandible opens. Carry both the
  // lower teeth and the lip with it so the chin clears the throat.
  const shift = clamp(s.jawSide ?? 0, -1, 1) * 0.009 * clamp(jaw * 2, 0, 1)
  const puff = clamp(s.puff ?? 0, -1, 1), snarl = clamp(s.snarl ?? 0, 0, 1), purse = clamp(s.purse ?? 0, 0, 1)
  const hinge = add(HINGE, [shift, -0.002 * jaw * jaw, 0.012 * jaw * jaw]), hung = v => add(hinge, through(chew, sub(v, HINGE)))
  const out = { jaw: { at: hinge, axes: chew }, lip_up: { at: [0, 0.0565 + bare * 0.004 + up * 0.001 + snarl * 0.005, 0.1 + kiss * 0.005 + purse * 0.005], axes: axes() }, lip_low: { at: hung([0, 0.046 - bare * 0.0038, 0.1 + kiss * 0.005 + purse * 0.005]), axes: chew } }
  for (const [n, k] of [['r', -1], ['l', 1]]) {
    const lift = smile + k * skew, put = axes(0, k * OUT), at = eyeCentre(k, human)
    // The lifted cheek moves laterally and forward below the lower lid.
    const cheek = clamp(lift + 0.23 * bare + 0.28 * Math.max(0, squint), 0, 1)
    // The soft cheek below the arch can inflate without lifting the eyelid.
    out[`buccal_${n}`] = { at: [k * (0.044 + puff * 0.009), 0.058 + puff * 0.002, 0.065 + puff * 0.008], axes: axes() }
    out[`alar_${n}`] = { at: [k * (0.014 + snarl * 0.002), 0.075 + snarl * 0.005, 0.092 - snarl * 0.001], axes: axes() }
    out[`cheek_${n}`] = { at: [k * (0.038 + 0.003 * cheek), 0.084 + 0.0065 * cheek + snarl * 0.003, 0.073 + 0.0027 * cheek], axes: axes() }
    out[`brow_${n}`] = { at: [k * (0.031 - Math.max(0, frown) * 0.0015), 0.137 + brow * 0.007 - k * skew * 0.005, 0.094 + frown * 0.0018], axes: axes(0, 0, k * frown * 17) }
    out[`corner_${n}`] = { at: [k * (GAPE + Math.max(0, lift) * 0.0055 + w * 0.0045 - purse * 0.004) + shift * 0.47, LINE + lift * 0.008 - jaw * 0.0105, 0.086 - Math.abs(lift) * 0.007 + kiss * 0.004 + purse * 0.005], axes: axes() }
    out[`lid_${n}`] = { at, axes: inside(put, axes(lid * SHUT * deg)) }
    // The ball gives way to the lids that close over it
    out[`eye_${n}`] = { at: add(at, [0, 0, -0.0034 * clamp(lid + squint, 0, 1)]), axes: inside(put, axes(clamp(pitch, -16, 16), clamp(yaw, -26, 26))) }
    out[`low_${n}`] = { at, axes: inside(put, axes(-clamp(squint + 0.15 * cheek * (1 - lid - squint), -0.3, 1 - lid) * SHUT * deg)) }
  }
  return out
}
// Sparse human expression correctives. Each affected vertex stores one
// driver and three signed offsets in tenths of a millimetre in head space.
// The two sides of the face use separate smile drivers for asymmetric poses.
export function faceDrivers(s) {
  const { smile = 0, skew = 0, jaw = 0, lid = 0, squint = 0, snarl = 0, purse = 0, bare = 0 } = s
  const lift = k => clamp(smile + k * skew, 0, 1)
  const open = clamp(jaw + bare * 0.26, 0, 1)
  const shut = clamp(lid + squint, 0, 1)
  return [0, lift(-1) ** 2, lift(1) ** 2, open * (1 - 0.6 * purse),
    shut ** 2, clamp(snarl, 0, 1), clamp(purse, 0, 1) ** 2]
}

function corrective(r, x, m, s, k) {
  const encode = (driver, dx, dy, dz) => {
    const delta = (Math.round(dx * 10) & 255) << 16 | (Math.round(dy * 10) & 255) << 8 | (Math.round(dz * 10) & 255)
    return delta ? (driver << 24) | delta : 0
  }
  const y = r.y * 1000
  if (r.lip && m < 1) {
    // Roll the lower margin forward when the jaw rotates back. The
    // centre and corners travel less than the two lateral lobes.
    const roll = 1 - m * m
    if (r.lip < 0) {
      const t = roll * (1 - 0.22 * Math.abs(r.lip))
      return encode(3, 0, -6 * m * m * t, 5.2 * t)
    }
    const t = roll * Math.abs(r.lip) / 3
    return encode(6, -k * 2 * t * m, 1.1 * t, 1.6 * t)
  }
  if (r.eye && r.eye > 0.1 && Math.abs(s) < 1) {
    const fold = (1 - s * s) * (1 - r.eye / 5)
    return encode(4, 0, -1.7 * fold, 1.2 * fold)
  }
  if (y < 48 || y > 98 || x > 54) return 0
  if (x < 15) {
    const curl = Math.max(0, 1 - ((y - 74) / 12) ** 2 - ((x - 10) / 7) ** 2)
    return encode(5, k * 1.3 * curl, 1.4 * curl, 0.9 * curl)
  }
  const crease = x - 18 - (76 - y) * 0.39
  const fade = Math.max(0, 1 - ((y - 70) / 22) ** 2) * soft(x, 15, 20)
  const pad = fade * Math.exp(-(((crease - 11) / 11) ** 2))
  const furrow = fade * Math.exp(-((crease / 3.8) ** 2))
  return encode(k < 0 ? 1 : 2, k * pad, 2 * pad, 2.8 * pad - 1.7 * furrow)
}

export function faceOffset(code, drivers) {
  const gain = drivers[code >>> 24] * 0.0001
  return [(code << 8 >> 24) * gain, (code << 16 >> 24) * gain, (code << 24 >> 24) * gain]
}

const REST = features(), HUMAN_REST = features({}, true)
// A point taken along by bones. shares are [name, share], and what is not a bone of the face stays
const bent = (p, shares, now, rest) => shares.reduce((sum, [name, share]) => {
  const a = rest[name], b = now[name], local = a && sub(p, a.at)
  return add(sum, times(a ? add(b.at, through(b.axes, [0, 1, 2].map(i => a.axes[i].reduce((m, v, j) => m + v * local[j], 0)))) : p, share))
}, [0, 0, 0])

// Degrees round from the front, and heights. Those without a mark are left out from far away
const COLUMNS = [0, 2.6, 5.2, 7.6, 10, 12.4, 15, 18.4, 22.5, 26.4, 30, 33.8, 37.4, 44, 52, 62, 74, 87, 100, 115, 131, 148, 164, 180], FEW = [0, 5.2, 12.4, 22.5, 30, 37.4, 52, 74, 100, 131, 180]
const row = (y, extra) => ({ y, ...extra })
const ROWS = [
  ...[1, 0.72, 0.46, 0.22, 0].map((t, i) => row(-0.014, { neck: t, few: i % 2 === 0 })), row(-0.0105, { under: 0.84 }), row(-0.007, { under: 0.66 }), row(-0.0035, { under: 0.5 }), row(0, { under: 0.33, few: 1 }), row(0.0035, { under: 0.16 }), row(0.007, { few: 1 }), row(0.015, { few: 1 }), row(0.021), row(0.027, { few: 1 }), row(0.0325), row(0.0375, { few: 1 }),
  row(0.0405), row(0.043, { lip: -3, few: 1 }), row(0.046, { lip: -2 }), row(0.0492, { lip: -1 }), row(LINE, { lip: -0.1, few: 1, part: 'mouth' }), row(LINE, { lip: 0.1, few: 1 }), row(0.0532, { lip: 1 }), row(0.0558, { lip: 2 }), row(0.0583, { lip: 3, few: 1 }), row(0.0612), row(0.0648),
  row(0.0692, { few: 1 }), row(0.072), row(0.0745, { nostril: 1 }), row(0.077, { few: 1 }), row(0.0797), row(0.083, { few: 1 }), row(0.0865), row(0.0905, { few: 1 }), row(0.0955), row(0.101, { few: 1 }), row(0.1045, { eye: -3 }), row(0.1085, { eye: -2 }), row(0.1125, { eye: -1 }),
  row(EYE[1], { eye: -0.1, few: 1, part: 'eye' }), row(EYE[1], { eye: 0.1, few: 1 }), row(0.1195, { eye: 1 }), row(0.1222, { eye: 2 }), row(0.1248, { eye: 3 }), row(0.128, { eye: 4, few: 1 }), row(0.1325), row(0.137, { few: 1 }), row(0.142), row(0.148, { few: 1 }), row(0.156), row(0.168, { few: 1 }),
  row(0.18), row(0.19, { few: 1 }), row(0.202), row(0.2135, { few: 1 }), row(0.224), row(0.231, { few: 1 }), row(0.2355, { few: 1 }),
]
const LONG = SKULL.reduce((list, [r, y], i) => [...list, i ? list[i - 1] + Math.hypot(r - SKULL[i - 1][0], y - SKULL[i - 1][1]) : 0], [])
const along = y => {
  if (y <= SKULL[1][1]) return LONG[1] + y - SKULL[1][1]
  const i = Math.max(1, SKULL.findIndex(([, h]) => h >= y - 1e-9)), t = (y - SKULL[i - 1][1]) / (SKULL[i][1] - SKULL[i - 1][1])
  return mix(LONG[i - 1], LONG[i], t)
}
// The mouth is a third of the way from the chin to the eyes, and the end of the nose half way
const settleHeight = ([x, y, z], drop) => [x, y - drop * ease(clamp(y / 0.044, 0, 1)) * (1 - ease(clamp((y - 0.07) / 0.033, 0, 1))), z]
const soft = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1))
const ROUND = 5, TILE = 0.1

// part: texture is the skin, clay what pushes it about, as bumps in mesh.js. neck is { r, low: [y, z, deep, wide] }. tones are the
// textures of { iris, lip, lash, brow, teeth, tongue, gum, nostril }. With view it gives a layer for the skin, as a lathe does, and
// with locks, which are bumps, a scalp of hair over it
export function visage(part) {
  const { texture, clay = [], eyes = 'almond', brows, mouth = 'rest', nostrils = true, lips = 1, lipped = 'even', eyed = 1, tones = {}, neck = { r: 0.047, low: [-0.1, -0.02, 0.056, 0.062] }, view, locks, bridge, coarse } = part
  // The ball, the lid over it, half the length of the slit, and how an iris fits on it
  const humanEyes = part.skull?.shape.humanProfile && eyes === 'almond'
  const BALL = 0.0155 * eyed, OVER = 0.0168 * eyed, HALF = 0.01477 * eyed, IRIS = 1 / ((humanEyes ? 0.048 : 0.044) * eyed)
  const eye = SHAPES[eyes], { up: tall = 0, low: deepest = 0, tilt = 0, plate = 0.2, hood = 0, bag = 0, lash = 1, pose: shut } = eye ?? {}, full = (FULL[mouth] ?? 1) * lips, { upper = 1, lower = 1, bow: peaks = 1, wide: across = 1, droop = 0, uneven = 0, jut = 0 } = SHAPED[lipped], gape = GAPE * across, high = tall * eyed, low = deepest * eyed, pose = { ...LIPS[mouth], ...part.expression, ...shut }, still = !Object.values(pose).some(Boolean), feels = !locks
  const half = coarse ? FEW : COLUMNS, turns = [...half.slice(1).reverse().map(a => -a), ...half], rows = ROWS.filter(r => !coarse || r.few)
  const surface = part.skull && !locks ? facialSurface(part.skull) : null
  // The skull as it would be without eyes or lips
  const human = surface && part.skull.shape.humanProfile
  const drivers = human && !still ? faceDrivers(pose) : null
  const now = features(pose, human), rest = human ? HUMAN_REST : REST
  const settled = p => settleHeight(p, human ? 0.0045 : 0.0078)
  const tube = (a, y) => {
    // It leans forward, and runs out into the shoulders
    const [y0, z0, deepest, widest] = neck.low, t = clamp((y - y0) / (0.06 - y0), 0, 1.4), up = ease(Math.min(1, t * 1.35))
    // Paired neck muscles descend from behind the ears toward the sternum.
    const ridge = Math.exp(-(((Math.abs(a) - 15 - t * 88) / 17) ** 2))
    const flare = surface ? t * (0.004 * ridge + 0.011 * (part.skull.shape.boneMass ?? 0)) : 0
    // Confine the shoulder flare to the lower neck. The base ring stays
    // fixed to the torso and the upper neck widens again toward the ears.
    const blend = human ? 1 - Math.max(0, 1 - t * 1.65) ** 2.65 : up
    const radius = human ? neck.r * (0.91 + 0.09 * soft(y, -0.02, 0.06)) : neck.r
    const centre = mix(z0, human ? -0.017 : -0.01, Math.min(1, t * 1.2))
    const breadth = mix(widest, radius, blend) + flare
    const depth = mix(deepest, Math.min(0.057, radius * 1.06), blend)
    return [Math.sin(a / deg) * breadth, y, centre + Math.cos(a / deg) * depth]
  }
  // The profile is a chain of straight pieces, and light would show every joint of it
  const round = y => (y > 0.03 && y < 0.185 ? (wide(y - 0.009) + wide(y - 0.0045) + wide(y) + wide(y + 0.0045) + wide(y + 0.009)) / 5 : wide(y)), bone = (a, y) => {
    // The jaw climbs from the chin to the ear
    if (surface && Math.abs(a) <= 78 && y <= 0.151) return surface(a, y)
    const r = round(y), p = [Math.sin(a / deg) * r, y + 0.026 * soft(Math.abs(a), 28, 105) * (1 - soft(y, -0.005, 0.08)), Math.cos(a / deg) * r * DEEP[2]], q = add(p, nudge(p, clay)), behind = soft(Math.abs(a), 92, 138) * (1 - soft(y, 0.05, 0.102))
    // The rear jaw meets the neck behind the ear. Avoid folding the
    // narrow chin section into the wider neck on the back of the head.
    const wrap = surface ? soft(Math.abs(a), 78, 109) * (1 - soft(y, 0.036, 0.105)) : behind
    const scalp = wrap ? add(times(q, 1 - wrap), times(tube(a, y), wrap)) : q
    return surface ? surface(a, y, scalp) : scalp
  }
  // The neck starts right under the jaw in front, and lower down behind
  const join = a => mix(0.006, -0.014, soft(Math.abs(a), 60, 115)), base = (a, { y, neck: down, under }) => {
    if (surface && (down !== undefined || under !== undefined)) {
      const rim = bone(a, 0.007)
      const end = Math.min(-0.037, rim[1] - 0.033)
      if (down !== undefined) return tube(a, mix(end, neck.low[0], down))
      // Round the chin, run back along the floor of the mouth and
      // turn down the throat. Ease out the shelf behind the jaw angle.
      const rear = soft(Math.abs(a), 42, 105)
      const throat = tube(a, end)
      const travel = mix(under * (1 + (human ? 0.52 : 0.36) * (1 - under)), under, rear)
      const p = add(times(rim, 1 - travel), times(throat, travel))
      p[1] = mix(rim[1], end, mix(human ? 0.28 * under + 0.72 * under ** 3 : 0.38 * under + 0.62 * under ** 3, under, rear))
      return p
    }
    if (down !== undefined) {
      const p = tube(a, mix(Math.min(join(a), bone(a, 0.007)[1] - 0.01), neck.low[0], down))
      return add(p, nudge(p, clay))
    }
    if (under === undefined) return bone(a, y)
    const from = bone(a, 0.007), to = tube(a, Math.min(join(a), from[1] - 0.01)), p = add(times(from, 1 - under), times(to, under)), behind = soft(Math.abs(a), 92, 138)
    return add(times(p, 1 - behind), times(tube(a, y), behind))
  }
  // A point of the lid, or with r of the ball under it, at s from the inner corner at -1 to the outer at 1
  const lid = (k, s, angle, r = OVER) => {
    const dx = s * HALF, ring = r * Math.sqrt(1 - (Math.min(1, Math.abs(s)) * HALF / (r * 1.22)) ** 2)
    return add(eyeCentre(k, human), through(axes(0, k * OUT), [k * dx, ring * Math.sin(angle), ring * Math.cos(angle)]))
  }
  const ring = s => OVER * Math.sqrt(1 - (Math.min(1, Math.abs(s)) * HALF / (OVER * 1.22)) ** 2)
  const edge = (s, way) => {
    const c = clamp(s, -1, 1), t = 1 - c * c, y = way > 0 ? high * (humanEyes ? 0.85 : 1) * t ** 0.75 * (1 - c * (human ? 0.24 : 0.12)) : -low * t ** 0.85 * (human ? 0.89 + c * 0.19 : 1 + c * 0.15)
    return Math.asin(clamp((y + tilt * c) / ring(c), -1, 1))
  }
  const lidRow = (n, k, s) => {
    const t = Math.max(0, 1 - s * s), top = edge(s, 1), deep = edge(s, -1), fold = top + plate * (0.4 + 0.6 * t)
    if (n === 0.1) return [lid(k, s, top), 1]
    if (n === -0.1) return [lid(k, s, deep), 1]
    if (n === 1) return [lid(k, s, mix(top, fold, 0.5)), 1]
    if (n === 2) return [lid(k, s, fold, OVER - 0.00135 * t), 1]
    if (n === 3) return [lid(k, s, fold + 0.07 - hood * 0.19 * (0.6 + s * 0.4), OVER + (0.0012 + hood * 0.0018) * (0.4 + 0.6 * t)), 0.95]
    if (n === 4) return [lid(k, s, fold + 0.26, OVER + 0.0016), 0.4]
    if (n === -1) return [lid(k, s, deep - 0.13, OVER + 0.0003), 1]
    if (n === -2) return [lid(k, s, deep - 0.34, OVER + 0.0002 + bag * 0.0018 * t), 0.8]
    return [lid(k, s, deep - 0.52, OVER - 0.0011), 0.51]
  }
  const eyeShare = s => (Math.abs(s) <= 1 ? (edge(s, 1) - edge(s, -1)) / SHUT : 0)

  // Every point of the grid, with the bones that hold it
  const spot = (a, r, j, i) => {
    const size = Math.abs(a), k = a < 0 ? -1 : 1, held = [], share = (name, w) => { if (w > 1e-3) held.push([name, /^(lid|low)_/.test(name) ? w : Math.min(1, w)]) }
    let p = r.point ?? base(a, r), lipHeight = r.y
    const x0 = size > 90 ? 2 - Math.sin(size / deg) : Math.sin(size / deg), s = r.eyeRatio ?? (x0 * 0.0752 - EYE[0]) / HALF, m = r.mouthRatio ?? (x0 * wide(LINE)) / gape, o = Math.sqrt(Math.max(0, 1 - m * m)), level = r.neck === undefined ? r.y : -1
    // Lips
    if (!r.point && feels && !bridge && r.lip && size < 60) {
      const near = m < 1 ? (1 - m ** 2.2) ** 0.75 : ease(clamp((m - 1) / 0.45, 0, 1)), far = Math.abs(r.lip), swell = m < 1 ? (1 - m * m) ** 0.8 : 0, shape = { '-3': 0.0004, '-2': 0.004, '-1': 0.0046, '-0.1': 0.001, 0.1: 0.0014, 1: 0.0042, 2: 0.0034, 3: 0.001 }[r.lip]
      const bow = r.lip > 1 && m < 0.55 ? Math.cos((m - 0.24) * 9) * 0.00135 * peaks * (r.lip - 1) / 2 : 0, thick = full * (human ? 1.12 : 1) * (r.lip > 0 ? upper : lower) * (1 + uneven * k * 0.22 * Math.min(1, m * 2)), hang = 0.00035 + droop * 0.0028, y = LINE + ((r.y - LINE) * (far > 1 && m < 1 ? thick : 1) + bow) * near - (m < 1 ? m * m * hang : hang * (1 - ease(clamp((m - 1) / 0.45, 0, 1))))
      lipHeight = y
      p = bone(a, y)
      if (human && m < 1) {
        // Both margins meet along the same shallow cupid's bow.
        p[1] += 0.0005 * swell * (Math.cos((m - 0.28) * 7) - 0.32)
      }
      p[2] += shape * swell * (human ? 0.78 : 1) * (0.4 + 0.5 * thick) * (r.lip < 0 ? 1 + jut : 1)
    }
    if (feels && !surface && r.nostril && nostrils && size > 5 && size < 5.4) p = add(p, [0, 0.0016, -0.004])
    // Lids
    if (!r.point && feels && r.eye && eye && Math.abs(s) < 1.5) {
      const [to, pull] = lidRow(r.eye, k, s), w = pull * (Math.abs(s) <= 1 ? 1 : 1 - ease((Math.abs(s) - 1) / 0.5))
      p = add(times(p, 1 - w), times(to, w))
    }
    // The head and the neck share what is under the jaw
    const behind = soft(size, 92, 138), top = r.neck !== undefined ? soft(p[1], -0.06, 0.028) : mix(r.under ? mix(1, 0.62, r.under) : 1, soft(r.y, -0.045, 0.045), behind), weights = [['head', top], ['chest', 1 - top]].filter(([, w]) => w > 1e-3)
    if (r.neck === undefined && r.ring === undefined) {
      const sides = 1 - soft(size, 52, 100), drop = 1 - soft(lipHeight, 0.026, 0.084), under = r.under ? 1 - r.under ** 2 : 1, above = r.y > LINE || r.lip === 0.1, open = m < 1 ? o : 0
      share('jaw', sides * under * (above ? drop * (1 - open) : mix(drop, 1, open)))
      if (above && m < 1) share('lip_up', o ** 1.2 * (1 - clamp((level - LINE) / 0.017, 0, 1)))
      if (!above && m < 1) share('lip_low', o ** 1.2 * (1 - clamp((LINE - level) / 0.013, 0, 1)))
      // Fade to zero at the eyelid seam and across the nasal bridge.
      const cheek = ((Math.abs(p[0]) - 0.038) / 0.032) ** 2 + ((level - 0.084) / 0.033) ** 2
      if (size < 80 && cheek < 1 && (!r.lip || m > 1)) {
        share(`cheek_${k < 0 ? 'r' : 'l'}`, 0.92 * (1 - cheek) ** 2 * soft(Math.abs(p[0]), 0.013, 0.026) * (1 - soft(level, 0.1, 0.111)))
      }
      if (size < 83 && level > 0.028 && level < 0.103) {
        const side = k < 0 ? 'r' : 'l'
        const pad = ((Math.abs(p[0]) - 0.046) / 0.024) ** 2 + ((level - 0.058) / 0.029) ** 2
        const wing = ((Math.abs(p[0]) - 0.014) / 0.015) ** 2 + ((level - 0.075) / 0.021) ** 2
        if (pad < 1 && m > 1) share(`buccal_${side}`, 0.95 * (1 - pad) ** 2)
        if (wing < 1 && !r.lip) share(`alar_${side}`, 0.88 * (1 - wing) ** 2)
      }
      const d = ((x0 * wide(Math.max(0.01, lipHeight)) - gape) / (m < 1 ? 0.021 : 0.022)) ** 2 + ((lipHeight - LINE) / 0.022) ** 2
      if (size > 4 && d < 1) share(`corner_${k < 0 ? 'r' : 'l'}`, (1 - d) ** 1.35 * 0.92)
      const e = ((Math.abs(p[0]) - 0.033) / 0.03) ** 2 + ((p[1] - 0.14) / 0.019) ** 2 + ((p[2] - 0.095) / 0.06) ** 2
      if (e < 1 && (r.eye ?? 9) > 2) share(`brow_${k < 0 ? 'r' : 'l'}`, Math.min(0.9, (1 - e) * 1.8) * (r.eye === 3 ? 0.35 : 1))
      if (r.eye && eye) {
        const w = eyeShare(s) * ({ 0.1: 1, 1: 0.6, 2: 0.28, 3: 0.1 }[r.eye] ?? 0), q = eyeShare(s) * ({ '-0.1': 1, '-1': 0.72, '-2': 0.4, '-3': 0.12 }[r.eye] ?? 0), n = k < 0 ? 'r' : 'l'
        share(`lid_${n}`, w)
        share(`low_${n}`, q)
      }
    }
    let all = held.reduce((list, [name, w]) => [...list.map(([b, v]) => [b, v * (1 - w)]), [name, w]], weights)
    if (!r.point && r.lip && feels && !bridge && m < 1) {
      // Keep the centre on the dental arch. Blend toward each corner
      // along the rim, then fade back into the cheek and chin across it.
      const corner = m ** 3.2
      const influence = { 0.1: 1, 1: 0.93, 2: 0.68, 3: 0.33 }[Math.abs(r.lip)]
      const lip = r.lip > 0 ? 'lip_up' : 'lip_low'
      const side = k < 0 ? 'corner_r' : 'corner_l'
      const result = new Map(all.map(([name, w]) => [name, w * (1 - influence)]))
      result.set(lip, (result.get(lip) ?? 0) + influence * (1 - corner))
      result.set(side, (result.get(side) ?? 0) + influence * corner)
      all = [...result].filter(([, w]) => w > 0)
    }
    if (r.ring !== undefined) {
      // Carry each spoke from the commissure to the jaw or maxilla.
      // Reusing the grid's horizontal distance here pulls the outer
      // lower lip up through the inner roll during a smile.
      const level = r.ring
      const side = k < 0 ? 'corner_r' : 'corner_l'
      const low = r.sign < 0
      const corner = m ** 3.2 * [1, 1, 1, 0.99, 0.94, 0.82][level]
      const lip = [1, 0.94, 0.78, 0.55, 0.32, 0.12][level]
      const base = (1 - corner) * (1 - lip)
      const jaw = low ? 1 - 0.48 * m ** 4 : 0.52 * m ** 4
      all = [[side, corner], [low ? 'lip_low' : 'lip_up', (1 - corner) * lip],
        ['jaw', base * jaw], ['head', base * (1 - jaw)]].filter(([, w]) => w > 0)
    }
    const code = human && size < 68 && r.neck === undefined && !bridge ? corrective(r, Math.abs(p[0]) * 1000, m, s, k) : 0
    p = settled(p)
    if (!still && feels) p = bent(p, all, now, rest)
    if (code && drivers) p = add(p, faceOffset(code, drivers))
    return { p, code, w: settle(all), a, y: r.y - (r.neck ?? 0) * (r.y - neck.low[0]), i, j, m, s }
  }
  // Eyes that are always shut do not shut any more
  const settle = list => (shut ? list.filter(([name]) => !/^(lid|low)_/.test(name)).map(([name, v], _, l) => [name, v / l.reduce((sum, [, w]) => sum + w, 0)]) : list)
  const skinned = locks ? rows.filter(r => r.y > 0.028 && !(r.part && feels)) : rows, grid = skinned.map((r, i) => turns.map((a, j) => spot(a, r, j, i))), out = []

  if (locks) for (const line of grid) for (const v of line) v.p = add(v.p, nudge(v.p, locks))
  // Smooth normals, by area. What lies on one spot shares one, such as both rows of a slit beyond its corners
  const sums = grid.map(line => line.map(() => [0, 0, 0])), gather = (a, b, c) => {
    const n = cross(sub(b.p, a.p), sub(c.p, a.p))
    for (const v of [a, b, c]) sums[v.i][v.j] = add(sums[v.i][v.j], n)
  }
  const patches = []
  if (human && !bridge) {
    patches.push(facePatch(grid, skinned, turns, 'mouth', -37.4, 37.4, 0.027, 0.0692))
    if (eye) for (const side of [-1, 1]) {
      const first = side < 0 ? -52 : 5.2, last = side < 0 ? -5.2 : 52
      patches.push({ ...facePatch(grid, skinned, turns, 'eye', first, last, coarse ? 0.0905 : 0.0955, 0.137), side })
    }
  }
  const cells = []
  for (const [i, line] of grid.entries()) {
    const above = grid[i + 1], r = skinned[i]
    if (!above) continue
    for (const j of Array(turns.length - 1).keys()) {
      if (patches.some(patch => patch.contains(i, j))) continue
      const c = [line[j], line[j + 1], above[j + 1], above[j]]
      if (r.part) {
        if (bridge) cells.push({ c, i, j })
        continue
      }
      gather(c[0], c[1], c[2])
      gather(c[0], c[2], c[3])
      cells.push({ c, i, j })
    }
  }
  for (const [i, line] of sums.entries()) {
    const both = add(line[0], line.at(-1))
    line[0] = line[line.length - 1] = both
    if (skinned[i].part) for (const j of line.keys()) {
      const v = grid[i][j], apart = skinned[i].part === 'eye' ? eye && Math.abs(v.s) < 0.99 : v.m < 0.99
      if (!apart) line[j] = sums[i + 1][j] = add(line[j], sums[i + 1][j])
    }
    if (i === sums.length - 1) line.fill(line.reduce(add, [0, 0, 0]))
  }
  // Rings use the same pose, bone weights, corrective drivers and UV
  // projection as the surrounding grid. Accumulate normals across the join.
  const loopFaces = [], rims = new Map()
  const loopVertex = (a, r) => {
    const i = sums.length
    sums.push([[0, 0, 0]])
    return spot(a, r, 0, i)
  }
  for (const patch of patches) {
    const k = patch.side
    if (!k) {
      // The moist seam, lip rolls, vermilion border and orbicularis oris.
      // Widen each ring laterally so the corners are real arcs, not fans
      // of triangles all terminating on a single mouth vertex.
      const widths = [0, 0.0007, 0.0016, 0.0028, 0.005, 0.008]
      const heights = [0, 0.24, 0.62, 1, 1.28, 1.62]
      const jawScale = bone(22, LINE)[0] / (wide(LINE) * Math.sin(22 / deg))
      const makeLip = (level, u, rise, sign) => {
        const m = Math.abs(u), side = u < 0 ? -1 : 1
        const width = Math.min(gape, 0.027)
        const x = (width + widths[level]) * u
        const a = Math.asin(x / wide(LINE)) * deg
        const bow = Math.exp(-(((m - 0.27) / 0.19) ** 2)) - 0.48 * Math.exp(-((m / 0.15) ** 2))
        const plump = full * (sign > 0 ? upper : lower) * (1 + uneven * side * 0.15)
        const height = sign > 0 ? 0.0065 + 0.001 * peaks * bow : 0.0075
        const depth = mix(clamp(plump, 0.65, 1.48), 1, soft(level, 3, 5))
        const seam = 0.00062 * rise ** 2 * Math.sin(m * 6.5 - 0.95) * (1 - soft(m, 0.65, 0.92)) - (0.00025 + droop * 0.0024) * soft(m, 0, 0.88)
        const y = LINE + seam + sign * height * heights[level] * depth * rise ** 1.15
        const p = bone(a, y)
        // Keep the lip edges aligned across the changing jaw breadth.
        p[0] = x * jawScale
        const roll = sign > 0 ? [0.0004, 0.0027, 0.0034, 0.0011, 0.0005, 0] : [0.0004, 0.003, 0.004, 0.0012, -0.0003, 0]
        p[2] += roll[level] * rise ** 1.5 * (level ? 0.65 + 0.35 * plump : 1) * (sign < 0 && level ? 1 + jut : 1)
        p[2] -= 0.0016 * m ** 6 * (1 - level / 5)
        const lip = level <= 3 ? sign * (level || 0.1) : undefined
        const v = loopVertex(a, { y, lip, point: p, ring: level, sign, mouthRatio: m })
        v.tint = [0.5 + u * 0.5, 0.5 - sign * heights[level] * 0.5]
        return v
      }
      const levels = coarse ? [0, 2, 3, 5] : [0, 1, 2, 3, 4, 5]
      const rows = contours(patch, coarse ? 20 : 40, levels, makeLip, (v, level) => {
        gather(...v)
        loopFaces.push([v, level <= 3])
      })
      rims.set('mouth', rows[0])
      rims.set('labret', rows[levels.indexOf(3)][1])
    } else {
      // Wrap the margin around the globe, then turn the upper lid back
      // into the crease and spread the lower lid across the orbital rim.
      const rimWidth = Math.abs(bone(52, EYE[1])[0])
      const makeLid = (level, u, rise, sign) => {
        const s = k * u
        const margin = lid(k, s, edge(s, sign))
        const spread = [0, 0.00085, 0.0018, 0.003, 0.0046, 0.006][level]
        const room = clamp((rimWidth - 0.0025 - Math.abs(margin[0])) / 0.006, 0.15, 1)
        const x = margin[0] + u * spread * (s > 0 ? room : 1)
        const up = [0, 0.0015, 0.0036, 0.0052, 0.0082, 0.012]
        const down = [0, 0.0016, 0.0032, 0.0054, 0.0085, 0.0125]
        const y = margin[1] + sign * rise * (sign > 0 ? up[level] * (1 - hood * 0.22) : down[level])
        const a = Math.asin(clamp(x / (rimWidth / Math.sin(52 / deg)), -0.96, 0.96)) * deg
        const socket = bone(a, y)
        const roll = sign > 0 ? [0, 0.00028, -0.00095, 0.00028 + hood * 0.001, 0.00042, 0] : [0, 0.00025, -0.00022, -0.00045, bag * 0.0014, 0]
        // The tear trough slopes into the cheek. Avoid a ridge where the
        // flatter inner socket meets the projecting infraorbital rim.
        const depth = mix(margin[2], socket[2], [0, 0.07, 0.2, 0.42, 0.66, 0.87][level])
        const z = depth + roll[level] * rise
        const eye = sign * (level || 0.1)
        return loopVertex(a, { y, eye, point: [x, y, z], eyeRatio: s })
      }
      const levels = coarse ? [0, 1, 3, 5] : [0, 1, 2, 3, 4, 5]
      const rings = contours(patch, coarse ? 16 : 32, levels, makeLid, v => {
        gather(...v)
        loopFaces.push([v, false])
      })
      rims.set(k, rings[0])
    }
  }
  const normal = v => unit(sums[v.i][v.j]), from = view && { wide: view[0], low: view[1], high: view[2] }, whole = LONG.at(-1)
  const tri = (corners, uv, name, n, double) => {
    const p = corners.map(v => v.p), flat = cross(sub(p[1], p[0]), sub(p[2], p[0]))
    if (Math.hypot(...flat) < 1e-10) return
    const triangle = { p, n: n ?? Array(3).fill(unit(flat)), t: uv, texture: name, double, weights: corners.map(v => v.w) }
    if (corners.some(v => v.code)) triangle.corrective = corners.map(v => v.code ?? 0)
    out.push(triangle)
  }
  const lay = v => (from ? [v.a / from.wide + 0.5, (from.high - v.y) / (from.high - from.low)] : locks ? [v.a / 360 + 0.5, 1 - along(v.y) / whole] : [(v.a / 360 + 0.5) * ROUND, (whole - along(v.y)) / TILE])
  for (const { c, i, j } of cells) {
    if (from && (Math.abs(c[0].a) > from.wide / 2 + 1e-6 || Math.abs(c[1].a) > from.wide / 2 + 1e-6 || c[0].y < from.low - 1e-6 || c[2].y > from.high + 1e-6)) continue
    const r = skinned[i], above = skinned[i + 1], lips = !from && !locks && r.lip && above.lip && Math.max(c[0].m, c[1].m) < 1.02
    const hole = tones.nostril && !from && !locks && nostrils && (human ? above.nostril : r.nostril || above.nostril) && Math.min(Math.abs(c[0].a), Math.abs(c[1].a)) > 2 && Math.max(Math.abs(c[0].a), Math.abs(c[1].a)) < 8
    const uv = c.map(lay), tint = hole ? c.map(v => [0.5 + (Math.abs(v.a) - 5.2) / 5.2, 0.5 - (v.y - 0.0745) / 0.006]) : lips && tones.lip && c.map(v => [v.a / 45 + 0.5, v.y < LINE ? 0.5 + (LINE - v.y) / 0.0084 * 0.5 : 0.5 - (v.y - LINE) / 0.0072 * 0.5])
    // Both halves of a face are split the same way
    for (const list of turns[j] < 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
      const v = list.map(q => c[q]), n = v.map(normal)
      tri(locks ? v.map((q, e) => ({ ...q, p: add(q.p, times(n[e], 0.0025)) })) : v, list.map(q => uv[q]), texture, n, locks ? true : undefined)
      if (tint) tri(v.map((q, e) => ({ ...q, p: add(q.p, times(n[e], 0.0003)) })), list.map(q => tint[q]), hole ? tones.nostril : tones.lip, n)
    }
  }
  for (const [v, tinted] of loopFaces) {
    if (from && v.some(q => Math.abs(q.a) > from.wide / 2 + 1e-6 || q.y < from.low || q.y > from.high)) continue
    const n = v.map(normal)
    tri(v, v.map(lay), texture, n)
    if (tinted && !from && tones.lip) {
      tri(v.map((q, e) => ({ ...q, p: add(q.p, times(n[e], 0.0003)) })), v.map(q => q.tint), tones.lip, n)
    }
  }
  if (from || locks) return out

  // ---- What is in the slits, and what grows round them
  const put = (q, w, p = settled(q)) => ({ p: still ? p : bent(p, w, now, rest), w: settle(w) }), sheet = (points, name, uv, double) => {
    const n = points.map((line, i) => line.map((v, j) => {
      const a = points[Math.max(0, i - 1)][j].p, b = points[Math.min(points.length - 1, i + 1)][j].p, c = line[Math.max(0, j - 1)].p, d = line[Math.min(line.length - 1, j + 1)].p
      return unit(cross(sub(d, c), sub(b, a)))
    }))
    for (const i of Array(points.length - 1).keys()) for (const j of Array(points[0].length - 1).keys()) {
      const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]
      for (const list of [[0, 1, 2], [0, 2, 3]]) tri(list.map(q => points[c[q][0]][c[q][1]]), list.map(q => uv(...c[q])), name, list.map(q => n[c[q][0]][c[q][1]]), double)
    }
  }
  const find = (kind, key) => skinned.findIndex(r => r[kind] === key), strip = (line, inner, name) => {
    for (const j of Array(line.length - 1).keys()) {
      const [a, b] = [line[j], line[j + 1]]
      if (a && b) for (const list of [[a, b, inner(b)], [a, inner(b), inner(a)]]) tri(list, list.map((v, q) => [(v.a ?? a.a) / 30, q / 3]), name(a, b), undefined, true)
    }
  }
  const steps = n => Array.from({ length: n + 1 }, (_, i) => i / n)
  // Use rows shared by both meshes. Studs inherit the local skin weights
  // once, so a moving lower lip carries the whole bead with it.
  if (tones.stud) for (const site of new Set(part.studs)) {
    const lip = site === 'labret'
    if (!lip && (!nostrils || !['nostril_l', 'nostril_r'].includes(site))) continue
    const line = (lip && rims.get('labret')) || grid[lip ? find('lip', -3) : find('y', 0.077)]
    const target = lip ? 0 : (site === 'nostril_l' ? 1 : -1) * 0.011 * Math.sqrt(part.skull?.nose[0] ?? 1)
    const error = v => Math.abs(v.a) > 40 ? Infinity : Math.abs(v.p[0] - target)
    const anchor = line.reduce((a, b) => error(a) <= error(b) ? a : b)
    const centre = add(anchor.p, times(normal(anchor), 0.0008))
    const sides = coarse ? 5 : 10
    sheet(steps(coarse ? 3 : 6).map(t => steps(sides).map(u => {
      const a = u * 2 * Math.PI, b = (t - 0.5) * 3.13
      const dir = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]
      return { p: add(centre, times(dir, 0.0022)), w: anchor.w, code: anchor.code }
    })), tones.stud, (i, j) => [j / sides, i / 6], true)
  }
  if (eye) for (const [n, k] of [['r', -1], ['l', 1]]) {
    const across = steps(coarse ? 4 : 10).map(t => (t * 2 - 1) * 1.35), tall = steps(coarse ? 4 : 8).map(t => (t * 2 - 1) * 1.15), turn = axes(0, k * OUT)
    sheet(tall.map(g => across.map(f => put(add(eyeCentre(k, human), through(turn, [BALL * 1.1 * Math.sin(f), BALL * Math.cos(f) * Math.sin(g), BALL * Math.cos(f) * Math.cos(g)])), [[`eye_${n}`, 1]]))), tones.iris ?? texture, (i, j) => [0.5 + BALL * 1.1 * Math.sin(across[j]) * IRIS, 0.5 - BALL * Math.cos(across[j]) * Math.sin(tall[i]) * IRIS])
    if (coarse) continue
    // The edge of a lid is as thick as the lid. The upper one is where the lashes are
    for (const [key, way, name, bone] of [[0.1, 1, tones.lash, 'lid'], [-0.1, -1, tones.wet, 'low']]) {
      const line = rims.get(k)?.[way > 0 ? 0 : 1] ?? grid[find('eye', key)].map(v => (v.a * k > 0 && Math.abs(v.s) <= 1.01 ? v : null))
      strip(line, v => ({ ...put(lid(k, v.s, edge(v.s, way) - way * 0.015, BALL - 0.0004), [['head', 1 - eyeShare(v.s)], [`${bone}_${n}`, eyeShare(v.s)]]), a: v.a }), (a, b) => (Math.abs(a.s + b.s) > 1.5 ? tones.wet ?? texture : name ?? texture))
      if (!tones.lash) continue
      const count = way > 0 ? 20 : 12
      for (const i of Array(count).keys()) {
        const s = mix(way > 0 ? -0.82 : -0.4, 0.98, i / (count - 1)), f = edge(s, way), w = [['head', 1 - eyeShare(s)], [`${bone}_${n}`, eyeShare(s)]], long = (way > 0 ? 0.0032 : 0.0012) * (human ? 0.55 : 1) * lash * (0.75 + 0.35 * (s + 1) / 2), thin = 0.026
        const root = [s - thin, s + thin].map(q => lid(k, q, edge(q, way), OVER + 0.0002)), tip = add(lid(k, s, f, OVER + long), [k * (0.0004 + s * 0.0016) * lash, way * long * (way > 0 ? 0.62 : 0.3), 0])
        const corners = [...root, tip].map(p => put(p, w))
        tri(corners, [[0, 1], [0.2, 1], [0.1, 0]], tones.lash, undefined, true)
      }
    }
  }
  if (brows && tones.brow) for (const [n, k] of [['r', -1], ['l', 1]]) {
    const [y0, y1, y2, thick] = HAIRY[brows], line = t => (t < 0.62 ? mix(y0, y1, Math.sin((t / 0.62) * Math.PI / 2)) : mix(y1, y2, ((t - 0.62) / 0.38) ** 1.5)), size = t => thick * Math.min(1, 0.55 + t * 2.2) * (1 - Math.max(0, t - 0.45) * 1.35)
    const on = (t, y, off) => {
      const x = mix(0.0105, 0.0505, t), a = k * Math.asin(x / wide(y)) * deg, p = bone(a, y), e = 0.4, flat = unit(cross(sub(bone(a + e, y), bone(a - e, y)), sub(bone(a, y + 0.001), bone(a, y - 0.001)))), q = add(p, times(flat, off))
      const d = ((Math.abs(q[0]) - 0.033) / 0.03) ** 2 + ((q[1] - 0.14) / 0.019) ** 2 + ((q[2] - 0.095) / 0.06) ** 2, w = d < 1 ? Math.min(0.9, (1 - d) * 1.8) : 0
      return { ...put(q, [['head', 1 - w], [`brow_${n}`, w]]), x, y }
    }
    const way = steps(coarse ? 3 : 8), bed = [-0.42, 0.05, 0.42].map((h, i) => (k > 0 ? way : [...way].reverse()).map(t => on(t, line(t) + h * size(t), [0.0003, 0.0015, 0.0003][i])))
    sheet(bed, tones.brow, (i, j) => [bed[i][j].x / 0.11, bed[i][j].y / 0.11], true)
    // Hairs lie outward, steep at the nose and flat at the temple
    if (!coarse) for (const i of Array(26).keys()) {
      const t = (i + 0.5) / 26, up = (i * 0.618) % 1, y = line(t) + (up - 0.62) * size(t) * 0.9, long = 0.1 + 0.06 * (1 - t), lean = size(t) * mix(0.75, -0.12, Math.min(1, t * 1.5)), root = [0.028, -0.028].map(e => on(clamp(t + e, 0, 1), y, 0.0012)), tip = on(Math.min(1.04, t + long), line(Math.min(1, t + long)) + (up - 0.5) * size(t) * 0.7 + lean * 0.6, 0.0016)
      tri([...root, tip], [...root, tip].map(v => [v.x / 0.11 + up, v.y / 0.11]), tones.brow, undefined, true)
    }
  }
  // The skin goes on over the lips and round a dark hollow, so that nothing is ever seen through an open mouth
  if (tones.gum) {
    const [upper, lower] = rims.get('mouth') ?? [0.1, -0.1].map(key => grid[find('lip', key)].filter(v => v.m <= 1.01 && Math.abs(v.a) < 60))
    sheet(steps(coarse ? 4 : 9).map(t => upper.map((v, j) => {
      const e = Math.sin(Math.PI * t), o = Math.sqrt(Math.max(0, 1 - v.m * v.m)), low = lower[j]
      const p = [0, 1, 2].map(i => mix(v.p[i], low.p[i], t)), shares = [...v.w.map(([name, w]) => [name, w * (1 - t)]), ...low.w.map(([name, w]) => [name, w * t])].filter(([, w]) => w > 1e-4)
      return { code: t === 0 ? v.code : t === 1 ? low.code : 0, p: add(p, [-p[0] * 0.12 * e, Math.cos(Math.PI * t) * Math.min(1, e * 2.2) * 0.012 * o, -0.036 * e ** 0.7 * (0.2 + 0.8 * o)]), w: shares }
    })), tones.gum, (i, j) => [j / 12, i / 9], true)
  }
  // Teeth stand in a bow behind the lips, over a tongue
  const mouthCentre = bone(0, LINE), mouthShift = mouthCentre[1] - LINE, front = mouthCentre[2] - 0.0052, chew = [['jaw', 1]], hard = [['head', 1]]
  if (tones.teeth && !coarse) {
    const bow = steps(12).map(t => (t * 2 - 1) * 1.3), arch = (f, y, w, back = 0) => put([Math.sin(f) * 0.0195, y + mouthShift, front - back - (w === chew ? 0 : (part.skull?.shape.jawAdvance ?? 0) * 0.00029) - 0.034 * (1 - Math.cos(f))], w)
    sheet([0.048, 0.0615].map((y, i) => bow.map(f => arch(f, y, hard, i ? 0.001 : 0))), tones.teeth, (i, j) => [j / 12, i ? 0 : 1], true)
    sheet([0.0395, 0.0477].map((y, i) => bow.map(f => arch(f, y, chew, i ? 0.0016 : 0.0028))), tones.teeth, (i, j) => [j / 12, i ? 1 : 0], true)
    if (tones.tongue) sheet(steps(4).map(t => steps(6).map(u => {
      const f = (u * 2 - 1) * 1.45, g = t * 2.1
      return put([Math.sin(f) * 0.0135 * Math.sin(g + 0.25), 0.0425 + mouthShift + Math.sin(g * 0.75 + 0.1) * 0.0052 * Math.cos(f * 0.7), front - 0.034 - (part.skull?.shape.jawAdvance ?? 0) * 0.00018 + 0.03 * Math.cos(g * 0.9) ** 1], chew)
    })), tones.tongue, (i, j) => [j / 6, i / 4], true)
    if (mouth === 'fangs') for (const k of [-1, 1]) for (const i of Array(5).keys()) {
      const around = q => [k * 0.0125 + Math.sin(q * 1.2566) * 0.0021, 0.0545, front + 0.004 + Math.cos(q * 1.2566) * 0.0021], list = [around(i), around(i + 1), [k * 0.0132, 0.0425, front + 0.0062]].map(p => put(p, hard))
      tri(list, [[0, 0.5], [0.05, 0.5], [0.02, 0.9]], tones.teeth, undefined, true)
    }
  }
  return out
}
