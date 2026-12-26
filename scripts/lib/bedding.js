// Bedding that lies on what is under it. Runs in any JS host.
// A bed is a mattress with slots: a cover, pillows and sleepers, each of which can be in a state of its own. Here x runs across the
// bed, z from the head at the back to the foot, and y is up from the top of the mattress.
// A cover is cloth, as drape.js has it: it lies on the mattress and on whoever is under it, hangs over the sides, rubs on what it
// touches, and can be pulled up, off or aside. Its states are where it begins, and then it settles.
// A sleeper is a list of round limbs, each [from, to, radius] with from and to as [x, y, z]. under makes them of the bones of
// somebody who lies there, so the cover goes where the knees and elbows really are
// A cover has depth: its top is that far above what it lies on, the lift of a limb is spread over the points around it, and its
// edge is rolled under, so it never reads as a sheet of paper
import { add, clamp, cross, sub, times, unit } from './bones.js'
import { cloth } from './drape.js'

const list = n => Array.from({ length: n }, (_, i) => i)

// thick is half of how deep it is filled, slope how steeply it can fall, crease how deep its wrinkles are, soft how far a lump spreads
// loft is how far its filling billows, in channels or pockets that are that far apart
export const COVERS = { duvet: { thick: 0.03, slope: 0.9, crease: 0.008, loft: 0.022, pocket: 0.3, soft: 5, bend: 0.3, grip: 0.5 }, quilt: { thick: 0.009, slope: 1.3, crease: 0.004, loft: 0.007, pocket: 0.125, soft: 3, bend: 0.14, grip: 0.55 }, blanket: { thick: 0.006, slope: 2, crease: 0.006, loft: 0, pocket: 1, soft: 2, bend: 0.06, grip: 0.6 }, tablecloth: { thick: 0.0015, crease: 0.003, loft: 0, pocket: 1, bend: 0.05, grip: 0.6, table: true } }
// made is pulled straight, turned has the top folded back, thrown is as left by whoever got out on the right, slept is askew
// and creased, heaped is kicked down to the foot
export const STATES = ['made', 'turned', 'thrown', 'slept', 'heaped']
export const PILLOWS = { plump: { high: 0.15 }, flat: { high: 0.09 }, dented: { high: 0.14, dent: 0.07 }, propped: { high: 0.15, prop: 62 } }
const COLS = 25, ROWS = 35, HEAD = 0.44, REACH = 0.025

// Somebody lying with the head at [x, z]. lies is back, left or right, and curl from 0 to 1 draws the knees up
export function sleeper({ at: [x, z], tall = 1.7, lies = 'back', curl = 0.3 }) {
  const k = tall / 1.7, side = lies === 'left' ? -1 : lies === 'right' ? 1 : 0, hip = z + 0.56 * k, sh = z + 0.2 * k, limb = (a, b, r) => [[a[0], r, a[1]], [b[0], r, b[1]], r]
  const head = limb([x, z], [x, z + 0.04], 0.1 * k)
  if (!side) return [head, ...[-1, 1].flatMap(s => [limb([x + s * 0.1 * k, sh], [x + s * 0.09 * k, hip], 0.115 * k), limb([x + s * 0.09 * k, hip], [x + s * (0.1 + curl * 0.12) * k, hip + 0.42 * k], (0.085 + curl * 0.05) * k), limb([x + s * (0.1 + curl * 0.12) * k, hip + 0.42 * k], [x + s * 0.1 * k, hip + 0.84 * k], 0.06 * k), limb([x + s * 0.27 * k, sh + 0.02], [x + s * 0.28 * k, hip - 0.1], 0.05 * k)])]
  const knee = [x + side * curl * 0.42 * k, hip + (0.42 - curl * 0.2) * k], feet = [knee[0] - side * curl * 0.36 * k, knee[1] + (0.42 - curl * 0.1) * k]
  return [head, limb([x, sh], [x, hip], 0.165 * k), limb([x, hip], knee, 0.13 * k), limb(knee, feet, 0.08 * k), limb([x + side * 0.12 * k, sh], [x + side * 0.3 * k, sh + 0.22 * k], 0.05 * k)]
}
// The limbs of a biped from its bones, as bonesAt gives them, where at is the spot of the rig in the bed: [x, y, z] from the
// middle of the top of the mattress
const LIMBS = [['head', 'head', 0.105], ['chest', 'hips', 0.15], ['upper_l', 'upper_r', 0.07], ['thigh_l', 'thigh_r', 0.09], ...['_l', '_r'].flatMap(s => [[`upper${s}`, `fore${s}`, 0.05], [`fore${s}`, `hand${s}`, 0.042], [`hand${s}`, `tip${s}`, 0.04], [`thigh${s}`, `shin${s}`, 0.085], [`shin${s}`, `foot${s}`, 0.06], [`foot${s}`, `toe${s}`, 0.075]])]
export const under = (bones, at = [0, 0, 0], k = 1) => LIMBS.filter(([a, b]) => bones[a] && bones[b]).map(([a, b, r]) => [bones[a].at.map((v, i) => v + at[i]), bones[b].at.map((v, i) => v + at[i]), r * k])
// How high the limbs stand at a spot, 0 where there is only mattress
const solid = (bodies, x, z) => {
  let top = 0
  for (const limbs of bodies) for (const [[ax, ay, az], [bx, by, bz], r] of limbs) {
    const ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1), d = Math.hypot(x - ax - ux * t, z - az - uz * t), wide = r + REACH
    if (d < wide) top = Math.max(top, ay + (by - ay) * t + Math.sqrt(wide * wide - d * d))
  }
  return top
}
// Where each point of the cloth would lie on a flat bed: across, along, and whether it is folded back over the rest
const flat = (state, u, v, cw, cl, seed) => {
  if (state === 'turned' || state === 'thrown') {
    const fold = state === 'turned' ? 0.42 : 0.14 + 0.58 * clamp(u / cw + 0.5, 0, 1) ** 1.5
    return v < fold ? [u, fold + (fold - v) * 0.94, 1] : [u, v, 0]
  }
  if (state === 'slept') return [u + 0.07 + 0.05 * Math.sin(v * 3 + seed), v + 0.14 + 0.09 * Math.sin(u * 4 + seed * 2), 0]
  if (state === 'heaped') return [u * (0.82 + 0.1 * Math.sin(v * 5 + seed)), cl - (cl - v) * 0.34, 0]
  return [u, v, 0]
}
const rough = (u, v, seed) => Math.sin(u * 17 + seed) * Math.sin(v * 11 + seed * 2) + 0.6 * Math.sin((u + v) * 23 + seed * 3) + 0.4 * Math.sin((u * 2 - v) * 31 + seed)

// Where the middle of a cover is before it settles: as flat lays it, and lifted over whoever is under it. foot is how far it
// hangs over the foot of the bed, which is not at all where there is a board
function begun(cover, [wide, long], { state = 'made', bodies = [], seed = 1, hang = 0.22, foot = hang }) {
  const { thick, slope, crease, soft } = COVERS[cover], cw = wide + hang * 2, cl = long - HEAD + foot, du = cw / (COLS - 1), dv = cl / (ROWS - 1), z0 = -long / 2 + HEAD
  const spots = list(ROWS).map(j => list(COLS).map(i => flat(state, -cw / 2 + i * du, j * dv, cw, cl, seed)))
  const high = spots.map(row => row.map(([s, q]) => (Math.abs(s) <= wide / 2 && z0 + q <= long / 2 ? solid(bodies, s, z0 + q) : 0)))
  // A cloth cannot drop faster than it bends, so what is high holds up what is next to it
  for (const pass of list(4)) for (const jj of list(ROWS)) for (const ii of list(COLS)) {
    const j = pass % 2 ? ROWS - 1 - jj : jj, i = pass % 2 ? COLS - 1 - ii : ii
    for (const [a, b, far] of [[j - 1, i, dv], [j + 1, i, dv], [j, i - 1, du], [j, i + 1, du]]) if (high[a]?.[b] !== undefined) high[j][i] = Math.max(high[j][i], high[a][b] - slope * far)
  }
  // And a lump is spread over the points round it, never below what holds it up
  for (const _ of list(soft)) {
    const old = high.map(row => [...row])
    for (const j of list(ROWS)) for (const i of list(COLS)) high[j][i] = Math.max(old[j][i], (old[j][i] * 2 + (old[j - 1]?.[i] ?? old[j][i]) + (old[j + 1]?.[i] ?? old[j][i]) + (old[j][i - 1] ?? old[j][i]) + (old[j][i + 1] ?? old[j][i])) / 6)
  }
  const wild = state === 'slept' ? 3 : state === 'heaped' ? 2.4 : state === 'made' ? 0.6 : 1.4
  const start = spots.flatMap((row, j) => row.map(([s, q, over], i) => {
    const out = Math.max(0, Math.abs(s) - wide / 2), past = Math.max(0, z0 + q - long / 2), down = Math.max(out, past), fold = state === 'heaped' ? 0.07 * (1 + Math.sin(j * 1.9 + i * 0.3 + seed)) : 0
    const y = thick * (1 + over * 2.4) + 0.004 + high[j][i] + fold + crease * wild * rough(s, q, seed) * (down ? 0.3 : 1) - down
    return [clamp(s, -wide / 2 - 0.012 - thick, wide / 2 + 0.012 + thick), Math.max(y, -0.24), Math.min(z0 + q, long / 2 + 0.012 + thick)]
  }))
  return { cw, cl, start }
}
// What a cover on a bed has in its way: the mattress, whatever else of the bed is given as boxes, the floor that far below
// the top of the mattress, and the limbs of whoever is in it
const around = ([wide, long], { boxes = [], floor = 0.5 }, bodies) => ({ limbs: bodies.flat(), boxes: [[-wide / 2, -0.2, -long / 2, wide / 2, 0, long / 2], ...boxes], floor: -floor })

// A cover as cloth on a bed of [wide, long], settled. bodies are sleepers as lists of limbs
export function covered(cover, size, how = {}) {
  const { thick, bend, grip } = COVERS[cover], bodies = how.bodies ?? [], { cw, cl, start } = begun(cover, size, { ...how, bodies }), made = cloth({ cols: COLS, rows: ROWS, wide: cw, long: cl, thick, bend, grip, start })
  for (const _ of list(how.settle ?? 5)) made.step(0.2, around(size, how, bodies))
  return made
}
// The rows of the sheet that shows a cloth as a cover: the top is half its depth above the middle of it, the filling billows
// between its seams, and the edge is rolled under
export function skinned(made, cover) {
  const { thick, loft, pocket } = COVERS[cover], { cols, rows, wide, long } = made, at = (j, i) => made.at(clamp(j, 0, rows - 1) * cols + clamp(i, 0, cols - 1))
  const face = (j, i) => unit(cross(sub(at(j + 1, i), at(j - 1, i)), sub(at(j, i + 1), at(j, i - 1))))
  const billow = (u, v) => loft * (pocket < 0.2 ? Math.abs(Math.sin((u * Math.PI) / pocket) * Math.sin((v * Math.PI) / pocket)) ** 0.6 : Math.abs(Math.sin((v * Math.PI) / pocket)) ** 0.5 * (0.75 + 0.25 * Math.abs(Math.sin((u * Math.PI) / pocket))))
  const top = (j, i) => { const edge = !j || !i || j === rows - 1 || i === cols - 1; return add(at(j, i), times(face(j, i), thick + (edge ? 0 : billow((i * wide) / (cols - 1), (j * long) / (rows - 1))))) }
  const under = (j, i) => { const jj = clamp(j, 0, rows - 1), ii = clamp(i, 0, cols - 1), inner = sub(at(clamp(jj, 1, rows - 2), clamp(ii, 1, cols - 2)), at(jj, ii)); return add(add(at(jj, ii), times(face(jj, ii), -thick)), times(unit(inner), 0.012)) }
  return list(rows + 2).map(j => list(cols + 2).map(i => (j && i && j <= rows && i <= cols ? top(j - 1, i - 1) : under(j - 1, i - 1))))
}
// A cloth on a table top of [wide, deep], with y up from the top. hang is how far it comes over each side and foot over each
// end, and either can be less than nothing, which is a runner
export function draped(cover, [wide, deep], { hang = 0.25, foot = hang, seed = 0, settle = 4, floor = 0.74 } = {}) {
  const { thick, bend, grip, crease } = COVERS[cover], cw = wide + hang * 2, cl = deep + foot * 2, cols = clamp(Math.round(cw / 0.07) + 1, 5, 31), rows = clamp(Math.round(cl / 0.07) + 1, 5, 31), edge = 0.012 + thick
  const start = list(rows).flatMap(j => list(cols).map(i => {
    const x = -cw / 2 + (i * cw) / (cols - 1), z = -cl / 2 + (j * cl) / (rows - 1), down = Math.max(0, Math.abs(x) - wide / 2, Math.abs(z) - deep / 2)
    return [clamp(x, -wide / 2 - edge, wide / 2 + edge), thick + 0.004 + crease * rough(x, z, seed) * (down ? 0.3 : 1) - down, clamp(z, -deep / 2 - edge, deep / 2 + edge)]
  }))
  const made = cloth({ cols, rows, wide: cw, long: cl, thick, bend, grip, start })
  for (const _ of list(settle)) made.step(0.2, { limbs: [], boxes: [[-wide / 2, -0.04, -deep / 2, wide / 2, 0, deep / 2]], floor: -floor })
  return made
}
export const laid = (cover, size, how) => skinned(COVERS[cover].table ? draped(cover, size, how) : covered(cover, size, how), cover)
// A cover that is lived in. step takes the sleepers as they are now, as lists of limbs, and gives the rows. grab takes hold of
// it at a spot, to pull it up, off or aside: move what it gives back, and release it
export function bedclothes(cover, size, how = {}) {
  const made = covered(cover, size, how)
  return {
    cloth: made, grab: (spot, reach) => made.grab(spot, reach),
    get rows() { return skinned(made, cover) }, get still() { return made.still },
    step(dt, bodies = [], more = {}) {
      made.step(dt, around(size, { ...how, ...more }, bodies))
      return skinned(made, cover)
    },
  }
}
// A pillow as the sheet over it: plump, slept on, or leant against the head of the bed
export function pillowed(kind, [w, d], seed = 1) {
  const { high, dent = 0, prop = 0 } = PILLOWS[kind], a = prop / 57.2958
  return list(9).map(j => list(13).map(i => {
    const x = i / 12 - 0.5, z = j / 8 - 0.5, y = high * (1 - (2 * Math.abs(x)) ** 3.5) ** 0.45 * (1 - (2 * Math.abs(z)) ** 3.5) ** 0.45 - dent * Math.exp(-(x * x * 6 + z * z * 9) * 2.4) * (Math.abs(x) < 0.5 && Math.abs(z) < 0.5 ? 1 : 0) + 0.004 * Math.sin(x * 40 + seed) * Math.sin(z * 31 + seed)
    const flatZ = z * d * (1 - 0.06 * Math.cos(x * Math.PI)), lift = (flatZ + d / 2)
    return prop ? [x * w, Math.max(0, y) * Math.cos(a) + (d - lift) * Math.sin(a), -d / 2 + lift * Math.cos(a) + Math.max(0, y) * Math.sin(a)] : [x * w, Math.max(0, y), flatZ]
  }))
}
// A part of shape cover as the sheet it is: { cover, size, state, bodies, seed } or { pillow, size }
const spreads = new Map()
export function spread(part) {
  const { cover, pillow, size, state, bodies, limbs, seed, hang, foot, boxes, ...rest } = part, key = JSON.stringify([cover, pillow, size, state, bodies, limbs, seed, hang, foot, boxes])
  if (!spreads.has(key)) spreads.set(key, pillow ? pillowed(pillow, size, seed) : laid(cover, size, { state, seed, hang, foot, boxes, bodies: [...(bodies ?? []).map(sleeper), ...(limbs ?? [])] }))
  return { ...rest, shape: 'sheet', double: true, rows: spreads.get(key) }
}
