// Skirts, dresses and shorts by name. Runs in any JS host.
// A skirt is cut to a body: cutFor says how, in a few numbers that go with the rig, and gridOf makes the net of points from that,
// which is the shape it has before it hangs. cloth.js lets it hang
import { back, mix, nudge, sub } from './bones.js'
import { bind, measure } from './humanoid.js'
import { trunkOf } from './torso.js'

const list = n => Array.from({ length: n }, (_, i) => i), TAU = Math.PI * 2
// hem is how far down it comes as a share of the leg, flare how much wider it gets for every metre down, folds and deep the waves it is
// gathered or pleated in, and heavy how much it keeps from creasing. stiff holds it to the shape it was cut in
export const SKIRTS = {
  plain: { hem: 0.42, flare: 0.16, heavy: 0.8 }, pencil: { hem: 0.5, flare: 0.015, heavy: 0.5 }, mini: { hem: 0.27, flare: 0.2, heavy: 0.9 },
  skater: { hem: 0.37, flare: 0.52, folds: 11, deep: 0.016 }, pleated: { hem: 0.34, flare: 0.3, folds: 24, deep: 0.011, sharp: true, stiff: 0.25, heavy: 1.2 }, tiered: { hem: 0.6, flare: 0.36, folds: 15, deep: 0.012, tiers: 3 },
  a_line: { hem: 0.5, flare: 0.34, folds: 8, deep: 0.008 }, circle: { hem: 0.54, flare: 0.8, folds: 12, deep: 0.02, heavy: 0.4 }, midi: { hem: 0.64, flare: 0.36, folds: 10, deep: 0.013 }, maxi: { hem: 0.82, flare: 0.3, folds: 11, deep: 0.013 }, gown: { hem: 0.885, flare: 0.5, folds: 14, deep: 0.018 }, slip: { hem: 0.64, flare: 0.1, folds: 5, deep: 0.004, heavy: 0.3 },
}
// A dress is a skirt with a top of the same cloth
export const DRESSES = {
  sundress: { skirt: 'a_line', sleeves: 'none' }, tea: { skirt: 'midi', sleeves: 'short' }, skater: { skirt: 'skater', sleeves: 'short' }, shift: { skirt: 'mini', sleeves: 'none' }, shirt: { skirt: 'a_line', sleeves: 'long' }, swing: { skirt: 'circle', sleeves: 'none' },
  maxi: { skirt: 'maxi', sleeves: 'none' }, slip: { skirt: 'slip', sleeves: 'none' }, gown: { skirt: 'gown', sleeves: 'none' }, ball: { skirt: 'gown', sleeves: 'long' }, tiered: { skirt: 'tiered', sleeves: 'short' }, pencil: { skirt: 'pencil', sleeves: 'short' },
}
// How far down trousers and shorts come, as a share of the leg. loose is how far they stand off at the hem
export const SHORTS = { hot: { to: 0.25 }, mid: { to: 0.33, loose: 0.004 }, short: { to: 0.46 }, flared: { to: 0.34, loose: 0.02 }, bermuda: { to: 0.5, loose: 0.006 }, culottes: { to: 0.68, loose: 0.032 }, capri: { to: 0.78 }, long: { to: 0.985 } }
// A style and its cloth: pleated:tartan_red. A cloth alone is plain
const split = (name, known, usual) => {
  const [style, cloth] = String(name).split(':')
  return known[style] ? [style, cloth] : [usual, style]
}
export const skirtOf = name => {
  if (!name || name === 'none') return null
  const [style, texture = 'crepe_black'] = split(name, SKIRTS, 'plain')
  return { style, ...SKIRTS[style], texture }
}
export const dressOf = name => {
  if (!name || name === 'none') return null
  const [style, texture = 'crepe_red'] = split(name, DRESSES, 'sundress')
  return { ...DRESSES[style], style, texture, skirt: `${DRESSES[style].skirt}:${texture}` }
}

const neat = v => Math.round(v * 1e5) / 1e5
// leg gives how thick a leg is at shares of the way from where it starts, up above the joint, to the ankle
export function cutFor(rig, { style, hem, flare, folds = 0, deep = 0, sharp, tiers, stiff, heavy }, { leg, up }) {
  const m = measure(rig), { wide, stretch, slim, bumps, low } = trunkOf(rig), { weight = 0 } = rig, whole = up + m.thigh + m.shin
  const lines = [[0.075, -0.1], [0.118, -0.07], [0.135, -0.02], [0.14, 0.01], [0.139, 0.03], [0.1365, 0.052]].map(([r, y]) => {
    const size = r * (y > 0 ? wide(y) : low) * slim * (1 - Math.max(0, weight) * (y > 0 ? 0.05 : 0.07)), at = [[1, 0], [0, 1], [0, -1]].map(([x, z]) => [size * stretch[0] * x, y * m.torso, size * stretch[2] * z]).map(p => p.map((v, i) => v + nudge(p, bumps)[i]))
    return [y * m.torso, at[0][0], at[1][2], -at[2][2]]
  })
  // The leg goes straight down from the hip to the ankle as it was made, so its middle is behind the bone at the knee. Each has [x, y, z, radius] by its own bone
  const b = bind(rig), along = (n, name, from, to) => [0, 1, 2, 3].map(i => {
    const t = mix(from, to, i / 3), top = b[`thigh_${n}`].at, end = b[`foot_${n}`].at, p = [0, 1, 2].map(k => mix(top[k] + (k === 1 ? up : 0), end[k], t)), bone = b[`${name}_${n}`]
    return [...back(bone.axes, sub(p, bone.at)), leg(t)].map(neat)
  })
  return {
    style, at: [0, m.hip, 0], hips: lines.map(l => l.map(neat)), legs: Object.fromEntries(['r', 'l'].map(n => [n, [along(n, 'thigh', up / whole, (up + m.thigh) / whole), along(n, 'shin', (up + m.thigh) / whole, 1)]])), apart: neat(m.hipWide + leg(0.14)), size: neat(m.tall), long: neat(hem * m.leg),
    cols: folds > 20 ? folds * 4 : folds ? 72 : 48, rows: Math.max(7, Math.round(hem * 19)), flare, folds, deep, ...(sharp && { sharp }), ...(tiers && { tiers }), ...(stiff && { stiff }), ...(heavy && { heavy }),
  }
}
const cuts = new WeakMap()
export function gridOf(cut) {
  if (cuts.has(cut)) return cuts.get(cut)
  const { at, hips, apart, size, long, cols, flare, folds, deep, sharp, tiers } = cut, rows = cut.rows + 1, top = hips.at(-1)[0]
  // The body as wide as it is there, and below the widest place no narrower again
  const outline = y => {
    const i = Math.max(1, hips.findIndex(([h]) => h >= y)), f = Math.max(0, Math.min(1, (y - hips[i - 1][0]) / (hips[i][0] - hips[i - 1][0]))), here = [1, 2, 3].map(k => mix(hips[i - 1][k], hips[i][k], f))
    return here.map((v, k) => Math.max(v, ...hips.filter(([h]) => h >= y).map(h => h[k + 1]), k ? 0 : apart * Math.min(1, (top - y) / (0.18 * size))))
  }
  const points = list(rows).flatMap(r => {
    const t = r / (rows - 1), y = mix(top, -long, t), down = top - y, [side, front, back] = outline(y), tier = tiers ? (t * tiers) % 1 : 0
    const grown = (r ? 0.007 : 0.0035) * size + flare * down * (0.35 + 0.65 * Math.min(1, down / (0.3 * size))) + (tiers && r ? 0.018 * size * (1 - tier) * Math.min(1, t * tiers) : 0), wave = deep * size * Math.min(1, down / (0.16 * size))
    return list(cols).map(c => {
      // Front first, then to the left, so that a row runs from left to right as seen from outside
      const a = (c / cols) * TAU, s = (a * folds) / TAU % 1, fold = folds ? (sharp ? (s < 0.75 ? s / 0.75 : (1 - s) / 0.25) * 2 - 1 : Math.sin(a * folds + Math.sin(a * 3) * 0.7)) : 0, out = grown + wave * fold
      return [at[0] + Math.sin(a) * (side + out), at[1] + y, at[2] + Math.cos(a) * ((Math.cos(a) > 0 ? front : back) + out)]
    })
  })
  // Cut scallops into the rest net before the solver measures its thread lengths.
  // Leave the waistband and first rows level so the belt stays pinned.
  if (cut.scallop) {
    for (let c = 0; c < cols; c++) {
      const phase = c * cut.lobes / cols
      const lift = long * cut.scallop * 2 * Math.abs(phase - Math.round(phase))
      for (let r = 2; r < rows; r++) points[r * cols + c][1] += lift * ((r - 1) / (rows - 2)) ** 2
    }
  }
  const made = { ...cut, rows, points, lines: list(rows).map(r => [...points.slice(r * cols, (r + 1) * cols), points[r * cols]]) }
  cuts.set(cut, made)
  return made
}
