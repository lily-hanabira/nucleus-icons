// The head and neck of a person as one skin, from the crown over the face and under the jaw down to the chest. The eyes and
// the mouth are slits in it. Behind them are eyeballs, teeth and a tongue, and bones open and close them. Runs in any JS host.
// The skin is a grid: columns go round the head and rows go up it. At a slit two rows lie on the same line, and part there.
// Metres, with the chin at the origin and the face toward +z
import { add, axes, clamp, cross, deg, ease, inside, mix, nudge, sub, through, times, unit } from './bones.js'
import { DEEP, SKULL, wide } from './hair.js'

// Half the opening of an eye above and below its middle, how much higher the outer corner is, how much lid shows above the
// lashes, how far the fold hangs over it, what is under it, and how long the lashes are
const SHAPES = {
  almond: { up: 0.0049, low: 0.0038, tilt: 0.001 }, round: { up: 0.0062, low: 0.0048 }, narrow: { up: 0.0036, low: 0.003, tilt: 0.0012, plate: 0.14 }, wide: { up: 0.0082, low: 0.0056 },
  upturned: { up: 0.0049, low: 0.0036, tilt: 0.0026 }, downturned: { up: 0.0048, low: 0.0041, tilt: -0.0022 }, hooded: { up: 0.0041, low: 0.0038, hood: 1, plate: 0.12 }, monolid: { up: 0.0041, low: 0.0034, tilt: 0.0014, hood: 0.7, plate: 0.05 },
  lashes: { up: 0.0055, low: 0.004, tilt: 0.0016, lash: 1.7 }, tired: { up: 0.004, low: 0.004, tilt: -0.0008, bag: 1 }, closed: { up: 0.0058, low: 0.004, pose: { lid: 1 } }, closed_happy: { up: 0.0058, low: 0.0042, pose: { lid: 0.5, squint: 0.5 } }, squeezed: { up: 0.0052, low: 0.004, hood: 0.6, pose: { lid: 0.6, squint: 0.4 } },
}
export const EYES = Object.keys(SHAPES)
// What lids and lips do for a mood, for speech and for a face that is always so. lid lowers the upper lid until 1 and squint lifts
// the lower, smile lifts the corners and skew one of them, wide draws them apart, and bare shows the teeth
export const CHANNELS = ['jaw', 'brow', 'frown', 'smile', 'skew', 'wide', 'bare', 'lid', 'squint']
export const LIDS = { closed: { lid: 1 }, closed_happy: { lid: 0.5, squint: 0.5 }, squeezed: { lid: 0.6, squint: 0.4 }, narrow: { lid: 0.12, squint: 0.22 }, wide: { lid: -0.2 }, downturned: { lid: 0.12 }, hooded: { lid: 0.24 }, tired: { lid: 0.28 } }
export const LIPS = {
  rest: {}, smile: { smile: 0.7 }, smirk: { smile: 0.3, skew: 0.6 }, frown: { smile: -0.7 }, thin: {}, full: {}, grin: { smile: 0.9, bare: 0.7, jaw: 0.07, wide: 0.5 }, laugh: { smile: 0.9, bare: 0.7, jaw: 0.6, wide: 0.3 }, teeth: { bare: 1, jaw: 0.14, wide: 0.5 }, fangs: { bare: 0.4, jaw: 0.05, wide: 0.2 },
  red: {}, pink: {}, berry: {}, say_m: { wide: -0.1 }, say_ee: { wide: 0.6, bare: 0.6, jaw: 0.12 }, say_ah: { jaw: 0.62, bare: 0.25 }, say_oh: { wide: -0.9, jaw: 0.38, bare: 0.15 },
  say_a: { jaw: 0.48, wide: 0.4, bare: 0.5 }, say_i: { jaw: 0.4, wide: 0.15, bare: 0.4 }, say_oo: { wide: -1.3, jaw: 0.16, bare: 0.05 }, say_l: { jaw: 0.32, bare: 0.35, wide: 0.1 }, say_th: { jaw: 0.17, bare: 0.4 }, say_fv: { jaw: 0.03, bare: 0.3, smile: -0.15 },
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
export function features(s = {}) {
  const { jaw = 0, brow = 0, frown = 0, smile = 0, skew = 0, wide: w = 0, bare = 0, eyes: [yaw, pitch] = [0, 0] } = s, squint = clamp(s.squint ?? 0, -0.3, 1), lid = clamp(s.lid ?? 0, -0.3, 1 - squint), up = Math.max(0, smile), kiss = Math.max(0, -w), chew = axes(jaw * 14), hung = v => add(HINGE, through(chew, sub(v, HINGE)))
  const out = { jaw: { at: HINGE, axes: chew }, lip_up: { at: [0, 0.0565 + bare * 0.004 + up * 0.001, 0.1 + kiss * 0.005], axes: axes() }, lip_low: { at: hung([0, 0.046 - bare * 0.0038, 0.1 + kiss * 0.005]), axes: chew } }
  for (const [n, k] of [['r', -1], ['l', 1]]) {
    const lift = smile + k * skew, put = axes(0, k * OUT), at = [k * EYE[0], EYE[1], EYE[2]]
    out[`brow_${n}`] = { at: [k * (0.031 - Math.max(0, frown) * 0.0015), 0.137 + brow * 0.005, 0.094], axes: axes(0, 0, k * frown * 17) }
    out[`corner_${n}`] = { at: [k * (GAPE + Math.max(0, lift) * 0.004 + w * 0.0055), LINE + lift * 0.0065, 0.086 - Math.abs(lift) * 0.003 + kiss * 0.004], axes: axes() }
    out[`lid_${n}`] = { at, axes: inside(put, axes(lid * SHUT * deg)) }
    // The ball gives way to the lids that close over it
    out[`eye_${n}`] = { at: add(at, [0, 0, -0.0034 * clamp(lid + squint, 0, 1)]), axes: inside(put, axes(clamp(pitch, -16, 16), clamp(yaw, -26, 26))) }
    out[`low_${n}`] = { at, axes: inside(put, axes(-squint * SHUT * deg)) }
  }
  return out
}
const REST = features()
// A point taken along by bones. shares are [name, share], and what is not a bone of the face stays
const bent = (p, shares, now) => shares.reduce((sum, [name, share]) => {
  const a = REST[name], b = now[name], local = a && sub(p, a.at)
  return add(sum, times(a ? add(b.at, through(b.axes, [0, 1, 2].map(i => a.axes[i].reduce((m, v, j) => m + v * local[j], 0)))) : p, share))
}, [0, 0, 0])

// Degrees round from the front, and heights. Those without a mark are left out from far away
const COLUMNS = [0, 2.6, 5.2, 7.6, 10, 12.4, 15, 18.4, 22.5, 26.4, 30, 33.8, 37.4, 44, 52, 62, 74, 87, 100, 115, 131, 148, 164, 180], FEW = [0, 5.2, 12.4, 22.5, 30, 37.4, 52, 74, 100, 131, 180]
const row = (y, extra) => ({ y, ...extra })
const ROWS = [
  ...[1, 0.72, 0.46, 0.22, 0].map((t, i) => row(-0.014, { neck: t, few: i % 2 === 0 })), row(-0.007, { under: 0.66 }), row(0, { under: 0.33, few: 1 }), row(0.007, { few: 1 }), row(0.015, { few: 1 }), row(0.021), row(0.027, { few: 1 }), row(0.0325), row(0.0375, { few: 1 }),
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
const settled = ([x, y, z]) => [x, y - 0.0078 * ease(clamp(y / 0.044, 0, 1)) * (1 - ease(clamp((y - 0.07) / 0.033, 0, 1))), z]
const soft = (v, a, b) => ease(clamp((v - a) / (b - a), 0, 1))
const ROUND = 5, TILE = 0.1

// part: texture is the skin, clay what pushes it about, as bumps in mesh.js. neck is { r, low: [y, z, deep, wide] }. tones are the
// textures of { iris, lip, lash, brow, teeth, tongue, gum, nostril }. With view it gives a layer for the skin, as a lathe does, and
// with locks, which are bumps, a scalp of hair over it
export function visage(part) {
  const { texture, clay = [], eyes = 'almond', brows, mouth = 'rest', nostrils = true, lips = 1, lipped = 'even', eyed = 1, tones = {}, neck = { r: 0.047, low: [-0.1, -0.02, 0.056, 0.062] }, view, locks, bridge, coarse } = part
  // The ball, the lid over it, half the length of the slit, and how an iris fits on it
  const BALL = 0.0155 * eyed, OVER = 0.0168 * eyed, HALF = 0.01477 * eyed, IRIS = 1 / (0.044 * eyed)
  const eye = SHAPES[eyes], { up: tall = 0, low: deepest = 0, tilt = 0, plate = 0.2, hood = 0, bag = 0, lash = 1, pose: shut } = eye ?? {}, full = (FULL[mouth] ?? 1) * lips, { upper = 1, lower = 1, bow: peaks = 1, wide: across = 1, droop = 0, uneven = 0, jut = 0 } = SHAPED[lipped], gape = GAPE * across, high = tall * eyed, low = deepest * eyed, pose = { ...LIPS[mouth], ...shut }, still = !Object.values(pose).some(Boolean), now = features(pose), feels = !locks
  const half = coarse ? FEW : COLUMNS, turns = [...half.slice(1).reverse().map(a => -a), ...half], rows = ROWS.filter(r => !coarse || r.few)
  // The skull as it would be without eyes or lips
  const tube = (a, y) => {
    // It leans forward, and runs out into the shoulders
    const [y0, z0, deepest, widest] = neck.low, t = clamp((y - y0) / (0.06 - y0), 0, 1.4), up = ease(Math.min(1, t * 1.35))
    return [Math.sin(a / deg) * mix(widest, neck.r, up), y, mix(z0, -0.01, Math.min(1, t * 1.2)) + Math.cos(a / deg) * mix(deepest, Math.min(0.057, neck.r * 1.06), up)]
  }
  // The profile is a chain of straight pieces, and light would show every joint of it
  const round = y => (y > 0.03 && y < 0.185 ? (wide(y - 0.009) + wide(y - 0.0045) + wide(y) + wide(y + 0.0045) + wide(y + 0.009)) / 5 : wide(y)), bone = (a, y) => {
    // The jaw climbs from the chin to the ear
    const r = round(y), p = [Math.sin(a / deg) * r, y + 0.026 * soft(Math.abs(a), 28, 105) * (1 - soft(y, -0.005, 0.08)), Math.cos(a / deg) * r * DEEP[2]], q = add(p, nudge(p, clay)), behind = soft(Math.abs(a), 92, 138) * (1 - soft(y, 0.05, 0.102))
    return behind ? add(times(q, 1 - behind), times(tube(a, y), behind)) : q
  }
  // The neck starts right under the jaw in front, and lower down behind
  const join = a => mix(0.006, -0.014, soft(Math.abs(a), 60, 115)), base = (a, { y, neck: down, under }) => {
    if (down !== undefined) {
      const p = tube(a, mix(join(a), neck.low[0], down))
      return add(p, nudge(p, clay))
    }
    if (under === undefined) return bone(a, y)
    const from = bone(a, 0.007), to = tube(a, join(a)), p = add(times(from, 1 - under), times(to, under)), behind = soft(Math.abs(a), 92, 138)
    return add(times(p, 1 - behind), times(tube(a, y), behind))
  }
  // A point of the lid, or with r of the ball under it, at s from the inner corner at -1 to the outer at 1
  const lid = (k, s, angle, r = OVER) => {
    const dx = s * HALF, ring = r * Math.sqrt(1 - (Math.min(1, Math.abs(s)) * HALF / (r * 1.22)) ** 2)
    return add([k * EYE[0], EYE[1], EYE[2]], through(axes(0, k * OUT), [k * dx, ring * Math.sin(angle), ring * Math.cos(angle)]))
  }
  const ring = s => OVER * Math.sqrt(1 - (Math.min(1, Math.abs(s)) * HALF / (OVER * 1.22)) ** 2)
  const edge = (s, way) => {
    const c = clamp(s, -1, 1), t = 1 - c * c, y = way > 0 ? high * t ** 0.75 * (1 - c * 0.12) : -low * t ** 0.85 * (1 + c * 0.15)
    return Math.asin(clamp((y + tilt * c) / ring(c), -1, 1))
  }
  const lidRow = (n, k, s) => {
    const t = Math.max(0, 1 - s * s), top = edge(s, 1), deep = edge(s, -1), fold = top + plate * (0.4 + 0.6 * t)
    if (n === 0.1) return [lid(k, s, top), 1]
    if (n === -0.1) return [lid(k, s, deep), 1]
    if (n === 1) return [lid(k, s, mix(top, fold, 0.5)), 1]
    if (n === 2) return [lid(k, s, fold, OVER - 0.0008 * t), 1]
    if (n === 3) return [lid(k, s, fold + 0.07 - hood * 0.19 * (0.6 + s * 0.4), OVER + (0.0012 + hood * 0.0018) * (0.4 + 0.6 * t)), 0.95]
    if (n === 4) return [lid(k, s, fold + 0.26, OVER + 0.0016), 0.4]
    if (n === -1) return [lid(k, s, deep - 0.13, OVER + 0.0003), 1]
    if (n === -2) return [lid(k, s, deep - 0.34, OVER + 0.0002 + bag * 0.0018 * t), 0.8]
    return [lid(k, s, deep - 0.52, OVER - 0.0006), 0.35]
  }
  const eyeShare = s => (Math.abs(s) <= 1 ? (edge(s, 1) - edge(s, -1)) / SHUT : 0)

  // Every point of the grid, with the bones that hold it
  const spot = (a, r, j, i) => {
    const size = Math.abs(a), k = a < 0 ? -1 : 1, held = [], share = (name, w) => { if (w > 1e-3) held.push([name, /^(lid|low)_/.test(name) ? w : Math.min(1, w)]) }
    let p = base(a, r)
    const x0 = size > 90 ? 2 - Math.sin(size / deg) : Math.sin(size / deg), s = (x0 * 0.0752 - EYE[0]) / HALF, m = (x0 * wide(LINE)) / gape, o = Math.sqrt(Math.max(0, 1 - m * m)), level = r.neck === undefined ? p[1] : -1
    // Lips
    if (feels && !bridge && r.lip && size < 60) {
      const near = m < 1 ? (1 - m ** 2.2) ** 0.75 : ease(clamp((m - 1) / 0.45, 0, 1)), far = Math.abs(r.lip), swell = m < 1 ? (1 - m * m) ** 0.8 : 0, shape = { '-3': 0.0004, '-2': 0.004, '-1': 0.0046, '-0.1': 0.001, 0.1: 0.0014, 1: 0.0042, 2: 0.0034, 3: 0.001 }[r.lip]
      const bow = r.lip === 3 && m < 0.55 ? Math.cos((m - 0.24) * 9) * 0.0009 * peaks : 0, thick = full * (r.lip > 0 ? upper : lower) * (1 + uneven * k * 0.22 * Math.min(1, m * 2)), hang = 0.0007 + droop * 0.0028, y = LINE + ((r.y - LINE) * (far > 1 && m < 1 ? thick : 1) + bow) * near - (m < 1 ? m * m * hang : hang * (1 - ease(clamp((m - 1) / 0.45, 0, 1))))
      p = bone(a, y)
      p[2] += shape * swell * (0.45 + 0.55 * thick) * (r.lip < 0 ? 1 + jut : 1)
    }
    if (feels && r.nostril && nostrils && size > 5 && size < 5.4) p = add(p, [0, 0.003, -0.0085])
    // Lids
    if (feels && r.eye && eye && Math.abs(s) < 1.5) {
      const [to, pull] = lidRow(r.eye, k, s), w = pull * (Math.abs(s) <= 1 ? 1 : 1 - ease((Math.abs(s) - 1) / 0.5))
      p = add(times(p, 1 - w), times(to, w))
    }
    // The head and the neck share what is under the jaw
    const behind = soft(size, 92, 138), top = r.neck !== undefined ? soft(p[1], -0.06, 0.028) : mix(r.under ? mix(1, 0.62, r.under) : 1, soft(r.y, -0.045, 0.045), behind), weights = [['head', top], ['chest', 1 - top]].filter(([, w]) => w > 1e-3)
    if (r.neck === undefined) {
      const sides = 1 - soft(size, 52, 108), drop = 1 - soft(r.y, 0.026, 0.084), under = r.under ? 1 - r.under : 1, above = r.y > LINE || r.lip === 0.1, open = m < 1 ? o : 0
      share('jaw', sides * under * (above ? drop * (1 - open) : mix(drop, 1, open)))
      if (above && m < 1) share('lip_up', o ** 0.4 * (1 - clamp((level - LINE) / 0.017, 0, 1)))
      if (!above && m < 1) share('lip_low', o ** 0.4 * (1 - clamp((LINE - level) / 0.013, 0, 1)))
      const d = ((x0 * wide(Math.max(0.01, r.y)) - gape) / (m < 1 ? 0.012 : 0.022)) ** 2 + ((r.y - LINE) / 0.022) ** 2
      if (size > 4 && d < 1) share(`corner_${k < 0 ? 'r' : 'l'}`, (1 - d) * 0.92)
      const e = ((Math.abs(p[0]) - 0.033) / 0.03) ** 2 + ((p[1] - 0.14) / 0.019) ** 2 + ((p[2] - 0.095) / 0.06) ** 2
      if (e < 1 && (r.eye ?? 9) > 3) share(`brow_${k < 0 ? 'r' : 'l'}`, Math.min(0.9, (1 - e) * 1.8))
      if (r.eye && eye) {
        const w = eyeShare(s) * ({ 0.1: 1, 1: 0.6, 2: 0.28, 3: 0.1 }[r.eye] ?? 0), q = eyeShare(s) * ({ '-0.1': 1, '-1': 0.72, '-2': 0.4, '-3': 0.12 }[r.eye] ?? 0), n = k < 0 ? 'r' : 'l'
        share(`lid_${n}`, w)
        share(`low_${n}`, q)
      }
    }
    const all = held.reduce((list, [name, w]) => [...list.map(([b, v]) => [b, v * (1 - w)]), [name, w]], weights)
    p = settled(p)
    return { p: still || !feels ? p : bent(p, all, now), w: settle(all), a, y: r.y - (r.neck ?? 0) * (r.y - neck.low[0]), i, j, m, s }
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
  const cells = []
  for (const [i, line] of grid.entries()) {
    const above = grid[i + 1], r = skinned[i]
    if (!above) continue
    for (const j of Array(turns.length - 1).keys()) {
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
  const normal = v => unit(sums[v.i][v.j]), from = view && { wide: view[0], low: view[1], high: view[2] }, whole = LONG.at(-1)
  const tri = (corners, uv, name, n, double) => {
    const p = corners.map(v => v.p), flat = cross(sub(p[1], p[0]), sub(p[2], p[0]))
    if (Math.hypot(...flat) < 1e-10) return
    out.push({ p, n: n ?? Array(3).fill(unit(flat)), t: uv, texture: name, double, weights: corners.map(v => v.w) })
  }
  const lay = v => (from ? [v.a / from.wide + 0.5, (from.high - v.y) / (from.high - from.low)] : locks ? [v.a / 360 + 0.5, 1 - along(v.y) / whole] : [(v.a / 360 + 0.5) * ROUND, (whole - along(v.y)) / TILE])
  for (const { c, i, j } of cells) {
    if (from && (Math.abs(c[0].a) > from.wide / 2 + 1e-6 || Math.abs(c[1].a) > from.wide / 2 + 1e-6 || c[0].y < from.low - 1e-6 || c[2].y > from.high + 1e-6)) continue
    const r = skinned[i], above = skinned[i + 1], lips = !from && !locks && r.lip && above.lip && Math.max(c[0].m, c[1].m) < 1.02
    const hole = tones.nostril && !from && !locks && nostrils && (r.nostril || above.nostril) && Math.min(Math.abs(c[0].a), Math.abs(c[1].a)) > 2 && Math.max(Math.abs(c[0].a), Math.abs(c[1].a)) < 8
    const uv = c.map(lay), tint = hole ? c.map(v => [0.5 + (Math.abs(v.a) - 5.2) / 5.2, 0.5 - (v.y - 0.0745) / 0.006]) : lips && tones.lip && c.map(v => [v.a / 45 + 0.5, v.y < LINE ? 0.5 + (LINE - v.y) / 0.0084 * 0.5 : 0.5 - (v.y - LINE) / 0.0072 * 0.5])
    // Both halves of a face are split the same way
    for (const list of turns[j] < 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
      const v = list.map(q => c[q]), n = v.map(normal)
      tri(locks ? v.map((q, e) => ({ ...q, p: add(q.p, times(n[e], 0.0025)) })) : v, list.map(q => uv[q]), texture, n, locks ? true : undefined)
      if (tint) tri(v.map((q, e) => ({ ...q, p: add(q.p, times(n[e], 0.0003)) })), list.map(q => tint[q]), hole ? tones.nostril : tones.lip, n)
    }
  }
  if (from || locks) return out

  // ---- What is in the slits, and what grows round them
  const put = (q, w, p = settled(q)) => ({ p: still ? p : bent(p, w, now), w: settle(w) }), sheet = (points, name, uv, double) => {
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
  if (eye) for (const [n, k] of [['r', -1], ['l', 1]]) {
    const across = steps(coarse ? 4 : 10).map(t => (t * 2 - 1) * 1.35), tall = steps(coarse ? 4 : 8).map(t => (t * 2 - 1) * 1.15), turn = axes(0, k * OUT)
    sheet(tall.map(g => across.map(f => put(add([k * EYE[0], EYE[1], EYE[2]], through(turn, [BALL * 1.1 * Math.sin(f), BALL * Math.cos(f) * Math.sin(g), BALL * Math.cos(f) * Math.cos(g)])), [[`eye_${n}`, 1]]))), tones.iris ?? texture, (i, j) => [0.5 + BALL * 1.1 * Math.sin(across[j]) * IRIS, 0.5 - BALL * Math.cos(across[j]) * Math.sin(tall[i]) * IRIS])
    if (coarse) continue
    // The edge of a lid is as thick as the lid. The upper one is where the lashes are
    for (const [key, way, name, bone] of [[0.1, 1, tones.lash, 'lid'], [-0.1, -1, tones.wet, 'low']]) {
      const line = grid[find('eye', key)].map(v => (v.a * k > 0 && Math.abs(v.s) <= 1.01 ? v : null))
      strip(line, v => ({ ...put(lid(k, v.s, edge(v.s, way) - way * 0.015, BALL - 0.0004), [['head', 1 - eyeShare(v.s)], [`${bone}_${n}`, eyeShare(v.s)]]), a: v.a }), (a, b) => (Math.abs(a.s + b.s) > 1.5 ? tones.wet ?? texture : name ?? texture))
      if (!tones.lash) continue
      const count = way > 0 ? 20 : 12
      for (const i of Array(count).keys()) {
        const s = mix(way > 0 ? -0.82 : -0.4, 0.98, i / (count - 1)), f = edge(s, way), w = [['head', 1 - eyeShare(s)], [`${bone}_${n}`, eyeShare(s)]], long = (way > 0 ? 0.0032 : 0.0012) * lash * (0.75 + 0.35 * (s + 1) / 2), thin = 0.026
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
    const [upper, lower] = [0.1, -0.1].map(key => grid[find('lip', key)].filter(v => v.m <= 1.01 && Math.abs(v.a) < 60))
    sheet(steps(coarse ? 4 : 9).map(t => upper.map((v, j) => {
      const e = Math.sin(Math.PI * t), o = Math.sqrt(Math.max(0, 1 - v.m * v.m)), low = lower[j]
      const p = [0, 1, 2].map(i => mix(v.p[i], low.p[i], t)), shares = [...v.w.map(([name, w]) => [name, w * (1 - t)]), ...low.w.map(([name, w]) => [name, w * t])].filter(([, w]) => w > 1e-4)
      return { p: add(p, [-p[0] * 0.12 * e, Math.cos(Math.PI * t) * Math.min(1, e * 2.2) * 0.012 * o, -0.036 * e ** 0.7 * (0.2 + 0.8 * o)]), w: shares }
    })), tones.gum, (i, j) => [j / 12, i / 9], true)
  }
  // Teeth stand in a bow behind the lips, over a tongue
  const front = bone(0, LINE)[2] - 0.0052, chew = [['jaw', 1]], hard = [['head', 1]]
  if (tones.teeth && !coarse) {
    const bow = steps(12).map(t => (t * 2 - 1) * 1.3), arch = (f, y, w, back = 0) => put([Math.sin(f) * 0.0195, y, front - back - 0.034 * (1 - Math.cos(f))], w)
    sheet([0.0502, 0.0615].map((y, i) => bow.map(f => arch(f, y, hard, i ? 0.001 : 0))), tones.teeth, (i, j) => [j / 12, i ? 0 : 1], true)
    sheet([0.0395, 0.0499].map((y, i) => bow.map(f => arch(f, y, chew, i ? 0.0016 : 0.0028))), tones.teeth, (i, j) => [j / 12, i ? 1 : 0], true)
    if (tones.tongue) sheet(steps(4).map(t => steps(6).map(u => {
      const f = (u * 2 - 1) * 1.45, g = t * 2.1
      return put([Math.sin(f) * 0.0135 * Math.sin(g + 0.25), 0.0425 + Math.sin(g * 0.75 + 0.1) * 0.0052 * Math.cos(f * 0.7), front - 0.034 + 0.03 * Math.cos(g * 0.9) ** 1], chew)
    })), tones.tongue, (i, j) => [j / 6, i / 4], true)
    if (mouth === 'fangs') for (const k of [-1, 1]) for (const i of Array(5).keys()) {
      const around = q => [k * 0.0125 + Math.sin(q * 1.2566) * 0.0021, 0.0545, front + 0.004 + Math.cos(q * 1.2566) * 0.0021], list = [around(i), around(i + 1), [k * 0.0132, 0.0425, front + 0.0062]].map(p => put(p, hard))
      tri(list, [[0, 0.5], [0.05, 0.5], [0.02, 0.9]], tones.teeth, undefined, true)
    }
  }
  return out
}
