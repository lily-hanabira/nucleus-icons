// What stands about a village: chairs by the door, fences and gates, the notice board, the well and what the work is done with.
// Everything is of worked wood, so a post or a plank is a box with its edges cut back (bevel), which costs a few triangles and
// is what makes it look handled. Every piece comes sound, worn and broken, so the same village can be lived in or left:
// worn is grey and a little out of true, broken has rotted, lost members, snapped them or dropped them on the ground.
// A member that can go is marked loose, from 0 to 1, as it is made, and aged does the rest from a seed, so a broken fence is
// broken the same way every time. What is broken keeps no seat and no hinge, since nobody can use it
import { box, tube, lathe, panel, pillow, each, corners } from '../prop-lib.mjs'
import { random } from '../pixels.mjs'
import { sit, tagged } from './furniture.mjs'
import { roughened } from './joinery.mjs'

export const REPAIR = ['sound', 'worn', 'broken']
const MAT = {
  sound: { wood: 'wood_oak_hewn', pale: 'wood_pine_waxed', iron: 'iron_wrought', cloth: 'linen_coarse', stone: ['stone_field'], straw: 'thatch', water: 'water_clear', lit: true },
  worn: { wood: 'wood_elm_weathered', pale: 'wood_oak_hewn', iron: 'iron_wrought', cloth: 'burlap', stone: ['stone_field', 'stone_field', 'stone_field_mossy'], straw: 'thatch', water: 'water_swamp' },
  broken: { wood: 'wood_elm_rotten', pale: 'wood_elm_weathered', iron: 'plate_rusted', cloth: 'sack', stone: ['stone_field_mossy', 'stone_field_mossy', 'stone_field'], straw: 'grass_dry' },
}
const rad = Math.PI / 180, sin = a => Math.sin(a * rad), cos = a => Math.cos(a * rad), tan = a => Math.tan(a * rad)
// A piece of worked wood, and one that may come loose
const beam = (texture, size, at, extra) => box(texture, size, at, { bevel: +Math.min(0.02, Math.min(...size) * 0.22).toFixed(4), ...extra })
const L = (loose, ...parts) => parts.flat(9).filter(Boolean).map(p => ({ ...p, loose }))
const round = (texture, r, h, at, extra) => tube(texture, r, h, at, { sides: 10, ...extra })
// A wheel on its edge at a spot, its axle along x
const wheel = (m, r, [x, y, z], thick = 0.05) => [lathe(m.wood, [[r, 0], [r, thick]], [x - thick / 2, y, z], { sides: 14, turn: [0, 0, -90] }), tube(m.iron, r + 0.006, thick * 0.7, [x - thick * 0.35, y, z], { sides: 14, open: 'both', double: true, turn: [0, 0, -90] }), tube(m.wood, r * 0.22, thick * 2, [x - thick, y, z], { sides: 8, turn: [0, 0, -90] })]
// Staves in hoops
const staved = (m, [r0, r1], h, at = [0, 0, 0], open) => [lathe(m.wood, [[r0, 0], [(r0 + r1) / 2 + (r1 >= r0 ? 0.015 : 0), h / 2], [r1, h]], at, { sides: 12, along: 'y', ...(open && { open: 'top', double: true }) }), each([0.1, 0.85], v => tube(m.iron, r0 + (r1 - r0) * v + 0.012, 0.03, [at[0], at[1] + h * v, at[2]], { sides: 12, open: 'both', double: true }))]

// What time does to a thing. A box snaps along its long side
export function aged(parts, state, seed) {
  const next = random(seed), list = [parts].flat(9).filter(Boolean)
  return list.flatMap(({ loose, ...p }) => {
    if (!loose || state === 'sound') return [p]
    const r = next(), a = next() - 0.5, b = next() - 0.5, c = next(), turn = p.turn ?? [0, 0, 0]
    if (state === 'worn') return [{ ...p, turn: [turn[0] + a * 5 * loose, turn[1], turn[2] + b * 5 * loose].map(v => +v.toFixed(1)) }]
    if (r < 0.25 * loose) return []
    const long = p.shape === 'box' ? p.size.indexOf(Math.max(...p.size)) : 1
    if (r < 0.5 * loose && p.shape === 'box') {
      const k = 0.35 + c * 0.4, size = p.size.map((v, i) => (i === long ? +(v * k).toFixed(3) : v)), at = [...p.at]
      if (long !== 1) at[long] += (a > 0 ? 1 : -1) * ((1 - k) * p.size[long]) / 2
      return [{ ...p, size, at, ...(long === 1 && { taper: [0.55, 1] }) }]
    }
    if (r < 0.75 * loose) {
      const deep = p.shape === 'box' ? p.size[2] / 2 : Math.max(...(p.profile ?? [[0.03]]).map(([q]) => q))
      return [{ ...p, at: [+(p.at[0] + a * 0.5).toFixed(3), long === 1 ? +deep.toFixed(3) : 0, +(p.at[2] + (b > 0 ? 0.25 : -0.25) + b * 0.6).toFixed(3)], turn: long === 1 ? [90, Math.round(c * 360), 0] : [0, Math.round(turn[1] + a * 70), 0] }]
    }
    return [{ ...p, turn: [turn[0] + a * 22, turn[1], turn[2] + b * 22].map(v => +v.toFixed(1)) }]
  })
}
// Boards that stood, laid on the ground with their tops toward +z
const lain = (specs, [dx, dz]) => specs.map(([texture, [w, h, d], [x, y]]) => beam(texture, [w, d, h], [x + dx, 0, dz + y + h / 2]))

// ---- Chairs. One that has lost a leg still stands on three, so only one leg of each can go
const ladder = (m, o, { arms, rock } = {}) => {
  const up = rock ? 0.06 : 0, lean = z => -0.19 - tan(5) * z
  sit(o, [0, 0.46 + up, 0.01], [0.42, 0.4])
  return [
    each([-1, 1], k => [L(k > 0 && !rock ? 0.9 : 0, beam(m.wood, [0.045, arms ? 0.68 : 0.44, 0.045], [k * 0.19, up, 0.17])), beam(m.wood, [0.045, 1.02, 0.045], [k * 0.19, up, -0.19], { turn: [-5, 0, 0] }), L(0.8, beam(m.wood, [0.025, 0.03, 0.34], [k * 0.19, 0.2 + up, -0.01]))]),
    each([-0.147, 0, 0.147], x => L(0.45, beam(m.pale, [0.143, 0.03, 0.42], [x, 0.43 + up, 0]))), L(0.8, beam(m.wood, [0.36, 0.03, 0.025], [0, 0.18 + up, 0.17])),
    each([0.58, 0.74, 0.9], y => L(1, beam(m.pale, [0.36, 0.075, 0.016], [0, y + up, lean(y)], { turn: [-5, 0, 0] }))),
    arms && each([-1, 1], k => L(0.7, beam(m.wood, [0.05, 0.03, 0.44], [k * 0.19, 0.68, -0.02]))),
    rock && each([-1, 1], k => each([-1, 1], e => L(0.5, beam(m.wood, [0.035, 0.045, 0.42], [k * 0.19, 0.015, e * 0.2], { turn: [e * 7, 0, 0] })))),
  ]
}
const stick = (m, o) => {
  sit(o, [0, 0.45, 0.01], [0.4, 0.4])
  return [
    round(m.pale, 0.21, 0.04, [0, 0.41, 0], { sides: 14 }), each(corners(0.17, 0.16), ([x, z]) => L(x > 0 && z > 0 ? 0.9 : 0, round(m.wood, 0.016, 0.42, [x, 0, z], { top: 0.022, sides: 6, turn: [-Math.sign(z) * 7, 0, Math.sign(x) * 7] }))),
    each([-56, -34, -11, 11, 34, 56], a => L(1, round(m.wood, 0.009, 0.44, [sin(a) * 0.185, 0.45, -cos(a) * 0.185], { sides: 5, turn: [-6, 0, 0] }))), L(0.6, beam(m.wood, [0.36, 0.04, 0.03], [0, 0.88, -0.2], { turn: [-6, 0, 0] })),
  ]
}
const plank = (m, o) => {
  sit(o, [0, 0.45, 0.02], [0.4, 0.36])
  return [beam(m.pale, [0.4, 0.045, 0.38], [0, 0.4, 0]), each([[-0.15, 0.14], [0.15, 0.14], [0, -0.14]], ([x, z]) => L(0, round(m.wood, 0.02, 0.41, [x, 0, z], { top: 0.026, sides: 6, turn: [-Math.sign(z) * 9, 0, Math.sign(x) * 9] }))), L(0.9, beam(m.pale, [0.2, 0.58, 0.028], [0, 0.4, -0.17], { turn: [-9, 0, 0], taper: [1.5, 1] }))]
}
const settleBench = (m, o) => {
  each([-0.33, 0.33], x => sit(o, [x, 0.45, 0.02], [0.6, 0.38]))
  return [
    each([-0.62, 0.62], x => [beam(m.wood, [0.06, 0.92, 0.06], [x, 0, -0.19], { turn: [-6, 0, 0] }), L(x > 0 ? 0.8 : 0, beam(m.wood, [0.06, 0.43, 0.06], [x, 0, 0.17])), L(0.7, beam(m.wood, [0.05, 0.035, 0.44], [x, 0.62, -0.02]))]),
    each([-0.13, 0, 0.13], z => L(0.4, beam(m.pale, [1.4, 0.035, 0.125], [0, 0.42, z]))), each([0.6, 0.78], y => L(0.9, beam(m.pale, [1.24, 0.1, 0.02], [0, y, -0.19 - tan(6) * y], { turn: [-6, 0, 0] }))),
  ]
}

// ---- Fences. A length of fence is its left post, at the origin, and two metres of what hangs on it toward +x, so
// lengths are set end to end and the last is closed with a post
const post = (m, h, at = [0, 0, 0], w = 0.11) => [beam(m.wood, [w, h, w], at), beam(m.wood, [w, 0.06, w], [at[0], at[1] + h, at[2]], { taper: [0.4, 0.4] })]
const rails = m => [L(0.25, post(m, 1.2)), each([0.42, 0.88], y => L(0.8, beam(m.pale, [2, 0.09, 0.04], [1, y, 0.03])))]
const picket = m => [L(0.2, post(m, 1.05)), each([0.3, 0.74], y => L(0.3, beam(m.wood, [2, 0.06, 0.035], [1, y, 0]))), each([...Array(12).keys()], i => L(1, beam(m.pale, [0.085, 0.9 + (i % 2) * 0.04, 0.02], [0.14 + i * 0.158, 0.07, 0.03], { taper: [0.3, 1] })))]
const paling = m => [L(0.15, post(m, 1.8, [0, 0, 0], 0.12)), each([0.3, 0.95, 1.55], y => L(0.25, beam(m.wood, [2, 0.07, 0.04], [1, y, -0.01]))), each([...Array(13).keys()], i => L(0.75, beam(m.pale, [0.146, 1.62 + ((i * 7) % 3) * 0.02, 0.02], [0.135 + i * 0.151, 0.05, 0.022])))]
const wattle = m => [each([0, 0.5, 1, 1.5], x => L(0.12, round(m.wood, 0.028, 1.12, [x, 0, 0], { top: 0.02, sides: 6 }))), each([0.5, 1.5], x => L(0.7, box('wicker', [1, 0.86, 0.05], [x, 0.1, 0], { tile: 0.25 })))]
// A wall is its stones: courses of them, each a different size, laid to break the joint below, with a row on edge along the
// top. A broken one has come down in the middle, more the higher up, and what fell lies either side
const stone = (m, next, size, at, turn) => box(m.stone[Math.floor(next() * m.stone.length)], size.map(v => +v.toFixed(3)), at.map(v => +v.toFixed(3)), { bevel: +Math.min(0.045, Math.min(...size) * 0.3).toFixed(3), tile: 0.25, turn: turn.map(Math.round) })
const drystone = (m, state) => {
  const next = random(77), out = [], rows = 5, h = 0.165, down = (x, row) => state === 'broken' && row > 0 && Math.abs(x - 1.05) < 0.1 + row * 0.15 + next() * 0.12
  const fallen = (w, high) => next() < 0.7 && out.push(stone(m, next, [w, high, 0.22 + next() * 0.1], [0.5 + next() * 1.1, 0, (next() > 0.5 ? 1 : -1) * (0.36 + next() * 0.6)], [(next() - 0.5) * 24, next() * 180, (next() - 0.5) * 24]))
  for (let row = 0; row < rows; row++) for (let x = 0, first = true; x < 1.96; first = false) {
    const w = Math.min(2 - x, (first && row % 2 ? 0.14 : 0.22) + next() * 0.2), high = h * (0.9 + next() * 0.2), deep = (0.52 - row * 0.025) * (0.9 + next() * 0.14)
    if (down(x + w / 2, row)) fallen(w * 0.85, high)
    else out.push(stone(m, next, [w - 0.01, high, deep], [x + w / 2, row * h, (next() - 0.5) * 0.04], [0, (next() - 0.5) * 9, (next() - 0.5) * 4]))
    x += w
  }
  for (let x = 0.07; x < 1.95; x += 0.13 + next() * 0.05) down(x, rows) ? fallen(0.2, 0.1) : out.push(stone(m, next, [0.11 + next() * 0.04, 0.2 + next() * 0.05, 0.38 + next() * 0.06], [x, rows * h - 0.01, (next() - 0.5) * 0.03], [0, (next() - 0.5) * 10, 10 + next() * 8]))
  return out
}
// And the wall round a well is the same, laid in a ring
const ringed = (m, state) => {
  const next = random(91), out = []
  for (let row = 0; row < 5; row++) for (let i = 0, n = 13; i < n; i++) {
    const a = ((i + (row % 2) * 0.5) / n) * 360, gone = state === 'broken' && row > 2 && Math.abs(a - 200) < 30 + row * 12
    if (gone) next() < 0.6 && out.push(stone(m, next, [0.28, 0.15, 0.2], [sin(a) * (1.05 + next() * 0.4), 0, cos(a) * (1.05 + next() * 0.4)], [(next() - 0.5) * 20, next() * 180, 0]))
    else out.push(stone(m, next, [0.3 + next() * 0.05, 0.165 * (0.9 + next() * 0.2), 0.2 + next() * 0.04], [sin(a) * 0.68, row * 0.165, cos(a) * 0.68], [0, a + (next() - 0.5) * 6, (next() - 0.5) * 4]))
  }
  return out
}
// A gate between its posts. It swings on the left one, and when it has rotted off it lies where it fell
const gate = (m, o, state, wide, picketed) => {
  const high = picketed ? 1 : 1.2, x0 = 0.1, x1 = wide - 0.1, leaf = [[m.wood, [0.07, high - 0.1, 0.05], [x0 + 0.035, 0.12]], [m.wood, [0.07, high - 0.1, 0.05], [x1 - 0.035, 0.12]]]
  if (picketed) leaf.push(...[0.3, 0.8].map(y => [m.wood, [wide - 0.2, 0.06, 0.035], [wide / 2, y]]), ...[...Array(Math.round((wide - 0.3) / 0.14)).keys()].map(i => [m.pale, [0.085, 0.86, 0.02], [x0 + 0.13 + i * 0.14, 0.14]]))
  else leaf.push(...[0.2, 0.4, 0.6, 0.84, 1.1].map(y => [m.pale, [wide - 0.2, 0.08, 0.03], [wide / 2, y]]))
  const posts = [post(m, high + 0.3, [0, 0, 0], 0.16), L(0.35, post(m, high + 0.3, [wide, 0, 0], 0.16))]
  if (state === 'broken') return [posts, L(0.35, lain(leaf, [0.15, 0.3]))]
  o.hinges.gate = { at: [x0, 0, 0], axis: 'yaw', turn: -100 }
  return [posts, [leaf.map(([texture, size, [x, y]]) => beam(texture, size, [x, y, picketed && size[2] < 0.03 ? 0.03 : 0])), !picketed && beam(m.wood, [Math.hypot(wide - 0.3, 0.8), 0.07, 0.025], [wide / 2, 0.61, 0.03], { turn: [0, 0, Math.atan2(0.8, wide - 0.3) / rad] }), box(m.iron, [0.14, 0.03, 0.02], [x1 - 0.02, high * 0.7, 0.035]), each([0.3, high - 0.15], y => box(m.iron, [0.2, 0.04, 0.012], [x0 + 0.07, y, 0.032]))].flat(9).filter(Boolean).map(p => ({ ...p, bone: 'gate' }))]
}
const stile = m => [each([0.25, 1.75], x => L(0.2, post(m, 1.3, [x, 0, 0]))), each([0.45, 0.9], y => L(0.6, beam(m.pale, [1.5, 0.09, 0.04], [1, y, 0.03]))), each([[0.3, 0.34], [0.58, -0.34]], ([y, z]) => [L(0.6, beam(m.pale, [0.3, 0.045, 0.9], [1, y, z * 0.3])), each([-1, 1], e => L(0.4, beam(m.wood, [0.07, y, 0.07], [1, 0, z * 0.3 + e * 0.38])))])]

// ---- Where the village reads its news and finds its way
const notices = (m, state, list, z) => (state !== 'broken' ? list.map(([texture, w, h, x, y, roll]) => panel(texture, [w, h], [x, y, z], { double: true, turn: [0, 0, roll] })).slice(0, state === 'worn' ? 3 : 9) : [panel('paper_kraft', [0.16, 0.12], [list[0][3], list[0][4], z], { double: true, turn: [0, 0, 24] })])
const BILLS = [['paper', 0.2, 0.26, -0.3, 1.36, 3], ['paper_kraft', 0.16, 0.2, -0.05, 1.42, -4], ['paper', 0.24, 0.16, 0.26, 1.48, 2], ['paper', 0.14, 0.2, 0.3, 1.12, -6], ['paper_kraft', 0.22, 0.14, -0.02, 1.14, 5]]
const noticeBoard = (m, o, state) => [
  each([-0.62, 0.62], x => [beam(m.wood, [0.09, 2.05, 0.09], [x, 0, 0])]), each([...Array(4).keys()], i => L(0.5, beam(m.pale, [1.15, 0.19, 0.025], [0, 1.02 + i * 0.195, 0.01]))),
  each([-1, 1], k => L(0.6, beam(m.wood, [1.55, 0.03, 0.26], [0, 2.02, k * 0.1], { turn: [k * 28, 0, 0] }))), notices(m, state, BILLS, 0.027),
]
const wallBoard = (m, o, state) => [each([0.03, 0.8], y => beam(m.wood, [0.9, 0.05, 0.035], [0, y, 0.018])), each([-0.425, 0.425], x => beam(m.wood, [0.05, 0.72, 0.035], [x, 0.08, 0.018])), beam(m.pale, [0.8, 0.72, 0.015], [0, 0.08, 0.008]), notices(m, state, BILLS.map(([t, w, h, x, y, r]) => [t, w * 0.9, h * 0.9, x * 0.9, y - 0.9, r]), 0.02)]
const signpost = m => [post(m, 2.5, [0, 0, 0], 0.1), L(0.7, beam(m.pale, [0.75, 0.15, 0.028], [0.42, 2.2, 0])), L(0.7, beam(m.pale, [0.7, 0.15, 0.028], [-0.4, 1.98, 0])), L(0.7, beam(m.pale, [0.7, 0.15, 0.028], [0, 1.76, 0.4], { turn: [0, 90, 0] }))]
const lanternPost = (m, o, state) => [
  post(m, 2.5, [0, 0, 0], 0.1), beam(m.wood, [0.6, 0.05, 0.05], [0.3, 2.2, 0]), beam(m.wood, [0.42, 0.04, 0.04], [0.16, 1.92, 0], { turn: [0, 0, 45] }),
  L(1, box(m.iron, [0.01, 0.12, 0.01], [0.52, 2.08, 0]), box(m.iron, [0.16, 0.012, 0.16], [0.52, 2.07, 0], { taper: [0.3, 0.3] }), box(m.iron, [0.14, 0.012, 0.14], [0.52, 1.85, 0]), each(corners(0.062, 0.062), ([x, z]) => box(m.iron, [0.012, 0.21, 0.012], [0.52 + x, 1.86, z])), m.lit && lathe('light_bulb', [[0, 0], [0.02, 0.02], [0.028, 0.06], [0.012, 0.1], [0, 0.12]], [0.52, 1.9, 0], { sides: 6 }), state !== 'broken' && round('wax', 0.02, 0.04, [0.52, 1.862, 0], { sides: 6 })),
]

// ---- What the work is done with
const barrow = m => [
  beam(m.pale, [0.5, 0.03, 0.72], [0, 0.4, -0.05]), each([-1, 1], k => L(0.5, beam(m.pale, [0.03, 0.24, 0.72], [k * 0.26, 0.42, -0.05], { turn: [0, 0, -k * 12] }))), L(0.5, beam(m.pale, [0.52, 0.26, 0.03], [0, 0.42, 0.3], { turn: [14, 0, 0] })),
  each([-1, 1], k => [beam(m.wood, [0.045, 0.045, 1.5], [k * 0.2, 0.33, -0.2], { turn: [9, 0, 0] }), L(0.6, beam(m.wood, [0.045, 0.4, 0.045], [k * 0.22, 0, -0.42]))]), L(0.45, wheel(m, 0.2, [0, 0.2, 0.52])), box(m.iron, [0.44, 0.02, 0.02], [0, 0.19, 0.52]),
]
const butterChurn = m => [staved(m, [0.17, 0.13], 0.62), round(m.pale, 0.14, 0.03, [0, 0.62, 0], { sides: 12 }), L(1, round(m.pale, 0.015, 0.55, [0, 0.62, 0], { sides: 6 }), beam(m.pale, [0.12, 0.025, 0.03], [0, 1.15, 0]))]
const milkChurn = (m, o, state) => {
  const metal = state === 'sound' ? 'metal_pewter' : m.iron
  const body = [lathe(metal, [[0.14, 0], [0.155, 0.04], [0.155, 0.4], [0.095, 0.52], [0.095, 0.6], [0.115, 0.62]], [0, 0, 0], { sides: 12 }), state !== 'broken' && round(metal, 0.1, 0.03, [0, 0.62, 0], { top: 0.07 }), each([-1, 1], k => box(m.iron, [0.02, 0.07, 0.05], [k * 0.165, 0.34, 0]))].flat(9).filter(Boolean)
  return state === 'broken' ? body.map(p => ({ ...p, at: [p.at[0], 0.155, p.at[1] - 0.3], turn: [90, 0, 0] })) : body
}
const handcart = m => [
  beam(m.pale, [0.9, 0.04, 1.4], [0, 0.55, 0]), each([-1, 1], k => [L(0.5, beam(m.pale, [0.03, 0.28, 1.4], [k * 0.45, 0.59, 0])), L(0.5, wheel(m, 0.42, [k * 0.52, 0.42, 0], 0.06)), beam(m.wood, [0.05, 0.05, 2.5], [k * 0.36, 0.5, 0.5])]),
  each([-0.69, 0.69], z => L(0.5, beam(m.pale, [0.9, 0.28, 0.03], [0, 0.59, z]))), box(m.iron, [1.1, 0.03, 0.03], [0, 0.405, 0]), each([-1, 1], k => L(0.4, beam(m.wood, [0.05, 0.5, 0.05], [k * 0.36, 0, 1.5]))), L(0.6, beam(m.wood, [0.8, 0.04, 0.04], [0, 0.5, 1.7])),
]
const trough = m => [beam(m.pale, [1.4, 0.04, 0.34], [0, 0.22, 0]), each([-1, 1], k => L(0.4, beam(m.pale, [1.4, 0.3, 0.04], [0, 0.22, k * 0.2], { turn: [k * 12, 0, 0] }))), each([-0.68, 0.68], x => beam(m.wood, [0.05, 0.32, 0.5], [x, 0.22, 0])), each([-0.5, 0.5], x => beam(m.wood, [0.09, 0.22, 0.6], [x, 0, 0])), m.water && box(m.water, [1.3, 0.01, 0.38], [0, 0.44, 0])]
const bucket = (m, at = [0, 0, 0]) => [lathe(m.wood, [[0.11, 0], [0.145, 0.25]], at, { sides: 10, along: 'y', open: 'top', double: true }), each([0.04, 0.2], y => tube(m.iron, 0.117 + y * 0.14, 0.022, [at[0], at[1] + y, at[2]], { sides: 10, open: 'both', double: true })), box(m.iron, [0.3, 0.012, 0.012], [at[0], at[1] + 0.26, at[2]])]
const well = (m, o, state) => [
  ringed(m, state), lathe('laminate_black', [[0.57, 0.02], [0.57, 0.8]], [0, 0, 0], { sides: 14, open: 'both', double: true }), m.water && round('water_deep', 0.58, 0.01, [0, 0.3, 0], { sides: 14 }),
  each([-0.72, 0.72], x => L(0.25, beam(m.wood, [0.1, 2.05, 0.1], [x, 0, 0]))), each([-1, 1], k => L(0.8, beam(m.pale, [1.9, 0.03, 0.72], [0, 1.82, k * 0.29], { turn: [k * 32, 0, 0] }))), L(0.5, beam(m.wood, [1.5, 0.06, 0.06], [0, 2.02, 0])),
  L(0.6, round(m.wood, 0.055, 1.34, [-0.67, 1.4, 0], { sides: 8, turn: [0, 0, -90] }), box(m.iron, [0.02, 0.24, 0.02], [0.82, 1.28, 0]), box(m.iron, [0.14, 0.02, 0.02], [0.88, 1.28, 0])),
  state !== 'broken' && round('rope_coil', 0.01, 0.55, [0.1, 0.85, 0], { sides: 5 }), L(1, bucket(m, [0.62, 0.82, 0.3])),
]
const hay = (m, o, state) => [lathe(m.straw, state === 'broken' ? [[0.95, 0], [0.75, 0.25], [0.2, 0.5], [0, 0.52]] : state === 'worn' ? [[0.95, 0], [1, 0.4], [0.75, 1], [0.2, 1.4], [0, 1.45]] : [[0.9, 0], [1, 0.5], [0.8, 1.3], [0.25, 1.9], [0, 1.95]], [0, 0, 0], { sides: 12, tile: 0.5 }), state !== 'broken' && L(0.8, round(m.wood, 0.025, 0.5, [0, state === 'worn' ? 1.3 : 1.8, 0], { sides: 5 }))]
const woodpile = m => [each([-0.62, 0.62], x => L(0.3, beam(m.wood, [0.06, 1, 0.06], [x, 0, 0]))), each([...Array(4).keys()], row => each([...Array(7 - (row % 2)).keys()], i => L(row > 1 ? 0.8 : 0.15, round('bark_oak', 0.075, 0.5, [-0.48 + i * 0.16 + (row % 2) * 0.08, 0.075 + row * 0.135, -0.25], { sides: 7, turn: [90, 0, 0], tile: 0.25 }))))]
const block = m => [round('bark_oak', 0.24, 0.46, [0, 0, 0], { sides: 9, tile: 0.25 }), round('wood_log_end', 0.235, 0.008, [0, 0.46, 0], { sides: 9 }), L(1, beam(m.wood, [0.03, 0.62, 0.03], [0.04, 0.44, 0.02], { turn: [0, 0, -38] }), box(m.iron, [0.14, 0.09, 0.022], [0.06, 0.45, 0.02], { turn: [0, 0, -38], taper: [0.5, 1] }))]
const rainBarrel = m => [staved(m, [0.3, 0.3], 0.9, [0, 0, 0], true), m.water && round(m.water, 0.29, 0.01, [0, 0.78, 0], { sides: 12 })]
const ladder2 = m => [each([-0.2, 0.2], x => L(0.3, beam(m.wood, [0.05, 2.7, 0.035], [x, 0, 0], { turn: [-14, 0, 0] }))), each([...Array(8).keys()], i => L(0.9, beam(m.pale, [0.4, 0.03, 0.03], [0, (0.3 + i * 0.3) * cos(14), -(0.3 + i * 0.3) * sin(14)])))]
const washing = (m, o, state) => [each([-1.5, 1.5], x => [beam(m.wood, [0.08, 1.95, 0.08], [x, 0, 0]), L(0.5, beam(m.wood, [0.06, 0.05, 0.5], [x, 1.9, 0]))]), state !== 'broken' && round('rope_coil', 0.006, 3, [-1.5, 1.86, 0], { sides: 4, turn: [0, 0, -90] }), state !== 'broken' && each([['linen_white', 0.7, 0.9, -0.9], ['linen_blush', 0.4, 0.5, -0.25], ['cotton_check_blue', 0.5, 0.6, 0.3], ['linen_coarse', 0.6, 0.8, 0.95]], ([cloth, w, h, x], i) => (state === 'worn' && i % 2 ? [] : panel(state === 'worn' ? 'linen_coarse' : cloth, [w, h], [x, 1.86 - h, 0], { double: true, tile: 0.25 })))]
const skep = m => [beam(m.pale, [0.6, 0.04, 0.6], [0, 0.42, 0]), each(corners(0.24, 0.24), ([x, z]) => L(0.4, beam(m.wood, [0.05, 0.42, 0.05], [x, 0, z]))), L(0.6, lathe('straw_woven', [[0.2, 0], [0.245, 0.14], [0.22, 0.32], [0.1, 0.44], [0, 0.47]], [0, 0.46, 0], { sides: 12, tile: 0.25 })), box('laminate_black', [0.07, 0.03, 0.01], [0, 0.47, 0.205])]
const coop = m => [each(corners(0.4, 0.26), ([x, z]) => L(0.3, beam(m.wood, [0.06, 0.34, 0.06], [x, 0, z]))), beam(m.pale, [0.95, 0.5, 0.62], [0, 0.32, 0]), L(0.6, box(m.straw, [1.1, 0.3, 0.78], [0, 0.82, 0], { taper: [1, 0.05], tile: 0.5 })), box('laminate_black', [0.2, 0.24, 0.01], [0.22, 0.34, 0.312]), L(0.9, beam(m.wood, [0.2, 0.02, 0.62], [0.22, 0.17, 0.56], { turn: [29, 0, 0] })), each([-0.25, 0.05], x => L(0.8, beam(m.wood, [0.03, 0.2, 0.012], [x, 0.5, 0.315])))]
const hitch = m => [each([-0.8, 0.8], x => post(m, 1.1, [x, 0, 0], 0.12)), L(0.6, round(m.wood, 0.045, 1.9, [-0.95, 0.95, 0], { sides: 8, turn: [0, 0, -90] })), each([-0.3, 0.4], x => L(0.8, tube(m.iron, 0.04, 0.012, [x, 0.87, 0.05], { sides: 8, open: 'both', double: true, turn: [90, 0, 0] })))]
const crate = (m, at = [0, 0, 0]) => [box(m.pale, [0.5, 0.02, 0.36], at), each([-1, 1], k => [each([0.03, 0.14], y => beam(m.pale, [0.5, 0.09, 0.018], [at[0], at[1] + y, at[2] + k * 0.18])), each([0.03, 0.14], y => beam(m.pale, [0.018, 0.09, 0.36], [at[0] + k * 0.25, at[1] + y, at[2]]))]), each(corners(0.235, 0.165), ([x, z]) => beam(m.wood, [0.035, 0.24, 0.035], [at[0] + x, at[1], at[2] + z]))]
const stall = (m, o, state) => [
  each(corners(0.85, 0.36), ([x, z]) => L(0.25, beam(m.wood, [0.07, z > 0 ? 1.85 : 2.15, 0.07], [x, 0, z]))), each([-0.24, 0, 0.24], z => L(0.4, beam(m.pale, [1.9, 0.04, 0.235], [0, 0.84, z]))), each([-1, 1], k => beam(m.wood, [0.05, 0.07, 0.72], [k * 0.85, 0.77, 0])),
  state !== 'broken' && L(1, box(state === 'sound' ? 'canvas_red' : 'canvas', [2.05, 0.015, 1.1], [0, 2, 0.03], { turn: [15, 0, 0] })), L(0.6, beam(m.wood, [1.8, 0.05, 0.05], [0, 1.82, 0.36]), beam(m.wood, [1.8, 0.05, 0.05], [0, 2.12, -0.36])),
  L(0.9, crate(m, [-0.5, 0.88, 0]), pillow('sack', [0.34, 0.2, 0.3], [0.45, 0.88, 0.05])),
]
const scarecrow = (m, o, state) => [
  beam(m.wood, [0.06, 1.95, 0.06], [0, 0, 0], state === 'broken' ? { turn: [-14, 0, 9] } : state === 'worn' ? { turn: [-4, 0, 3] } : {}), L(0.6, beam(m.wood, [1.3, 0.05, 0.05], [0, 1.4, 0.01])),
  L(0.8, box(m.cloth, [0.5, 0.62, 0.2], [0, 0.84, 0.01], { taper: [1.15, 1] }), each([-1, 1], k => round(m.cloth, 0.06, 0.42, [k * 0.22, 1.425, 0.01], { sides: 6, turn: [0, 0, -k * 90] }))),
  L(0.9, lathe('sack', [[0.06, 0], [0.13, 0.08], [0.13, 0.2], [0.07, 0.27]], [0, 1.5, 0.01], { sides: 8 }), lathe(m.straw, [[0.26, 0], [0.25, 0.02], [0.12, 0.05], [0.09, 0.18], [0, 0.2]], [0, 1.74, 0.01], { sides: 10, tile: 0.25 })),
]
const cross = m => [beam(m.wood, [0.09, 1.1, 0.06], [0, 0, 0], { turn: [-3, 0, 2] }), L(0.9, beam(m.wood, [0.6, 0.09, 0.05], [0, 0.72, 0.01], { turn: [0, 0, 2] })), box('dirt', [0.8, 0.14, 1.8], [0, 0, 0.95], { bevel: 0.06, taper: [0.8, 0.9] })]
const sack = (m, o, state) => (state === 'broken' ? [pillow('sack', [0.62, 0.1, 0.42], [0, 0, 0]), lathe(m.straw, [[0.3, 0], [0.12, 0.05], [0, 0.07]], [0.3, 0, 0.1], { sides: 8 })] : [pillow('sack', [0.42, 0.62, 0.28], [0, 0, 0], state === 'worn' ? { turn: [0, 0, 8] } : {}), tube('rope_coil', 0.05, 0.03, [0, 0.56, 0], { sides: 6 })])

const PIECES = {
  chair_ladderback: { title: 'ladderback chair', group: 'seating', tags: ['chair'], make: m => o => ladder(m, o) },
  chair_carver: { title: 'ladderback chair with arms', group: 'seating', tags: ['chair'], make: m => o => ladder(m, o, { arms: true }) },
  chair_rocking: { title: 'rocking chair', group: 'seating', tags: ['chair'], make: m => o => ladder(m, o, { arms: true, rock: true }) },
  chair_stick: { title: 'stick back chair', group: 'seating', tags: ['chair'], make: m => o => stick(m, o) },
  chair_plank: { title: 'three legged plank chair', group: 'seating', tags: ['chair'], make: m => o => plank(m, o) },
  bench_porch: { title: 'porch bench', group: 'seating', tags: ['bench'], make: m => o => settleBench(m, o) },
  fence_post: { title: 'fence post', group: 'fence', tags: ['fence'], make: m => () => L(0.5, post(m, 1.2)) },
  fence_post_tall: { title: 'tall fence post', group: 'fence', tags: ['fence'], make: m => () => L(0.5, post(m, 1.8, [0, 0, 0], 0.12)) },
  fence_rails: { title: 'two metres of post and rail fence', group: 'fence', tags: ['fence'], make: m => () => rails(m) },
  fence_picket: { title: 'two metres of picket fence', group: 'fence', tags: ['fence'], make: m => () => picket(m) },
  fence_paling: { title: 'two metres of tall board fence', group: 'fence', tags: ['fence'], make: m => () => paling(m) },
  fence_wattle: { title: 'two metres of wattle hurdle', group: 'fence', tags: ['fence'], make: m => () => wattle(m) },
  wall_drystone: { title: 'two metres of dry stone wall', group: 'fence', tags: ['fence'], make: (m, state) => () => drystone(m, state) },
  gate_field: { title: 'five bar field gate', group: 'fence', tags: ['gate'], make: (m, state) => o => gate(m, o, state, 2.6) },
  gate_garden: { title: 'garden gate', group: 'fence', tags: ['gate'], make: (m, state) => o => gate(m, o, state, 1.1, true) },
  stile: { title: 'stile over a fence', group: 'fence', tags: ['fence'], make: m => () => stile(m) },
  notice_board: { title: 'village notice board', group: 'village', tags: ['notice_board'], make: (m, state) => o => noticeBoard(m, o, state) },
  notice_board_wall: { title: 'notice board for a wall', group: 'village', tags: ['notice_board', 'wall_hung'], make: (m, state) => o => wallBoard(m, o, state) },
  signpost: { title: 'finger post', group: 'village', tags: ['signpost'], make: m => () => signpost(m) },
  lantern_post: { title: 'lantern on a post', group: 'village', tags: ['lamp'], make: (m, state) => o => lanternPost(m, o, state) },
  wheelbarrow: { title: 'wheelbarrow', group: 'village', tags: ['wheelbarrow'], make: m => () => barrow(m) },
  handcart: { title: 'handcart', group: 'village', tags: ['cart'], make: m => () => handcart(m) },
  churn_butter: { title: 'butter churn', group: 'village', tags: ['churn'], make: m => () => butterChurn(m) },
  churn_milk: { title: 'milk churn', group: 'village', tags: ['churn'], make: (m, state) => o => milkChurn(m, o, state) },
  trough: { title: 'water trough', group: 'village', tags: ['trough'], make: m => () => trough(m) },
  well: { title: 'well', group: 'village', tags: ['well'], make: (m, state) => o => well(m, o, state) },
  bucket_wood: { title: 'wooden bucket', group: 'village', tags: ['yard'], make: m => () => bucket(m) },
  rain_barrel: { title: 'rain barrel', group: 'village', tags: ['cask'], make: m => () => rainBarrel(m) },
  haystack: { title: 'haystack', group: 'village', tags: ['yard'], make: (m, state) => o => hay(m, o, state) },
  woodpile: { title: 'woodpile', group: 'village', tags: ['yard'], make: m => () => woodpile(m) },
  chopping_block: { title: 'chopping block and axe', group: 'village', tags: ['yard'], make: m => () => block(m) },
  ladder_wood: { title: 'ladder leant on a wall', group: 'village', tags: ['yard'], make: m => () => ladder2(m) },
  washing_line: { title: 'washing line', group: 'village', tags: ['yard'], make: (m, state) => o => washing(m, o, state) },
  beehive_skep: { title: 'straw beehive on a stand', group: 'village', tags: ['yard'], make: m => () => skep(m) },
  hen_coop: { title: 'hen coop', group: 'village', tags: ['yard'], make: m => () => coop(m) },
  hitching_post: { title: 'hitching rail', group: 'village', tags: ['yard'], make: m => () => hitch(m) },
  market_stall: { title: 'market stall', group: 'village', tags: ['market_stall'], make: (m, state) => o => stall(m, o, state) },
  crate_slatted: { title: 'slatted crate', group: 'village', tags: ['yard'], make: m => () => L(0.5, crate(m)) },
  sack_grain: { title: 'sack of grain', group: 'village', tags: ['yard'], make: (m, state) => o => sack(m, o, state) },
  scarecrow: { title: 'scarecrow', group: 'village', tags: ['scarecrow'], make: (m, state) => o => scarecrow(m, o, state) },
  grave_cross: { title: 'grave with a wooden cross', group: 'village', tags: ['grave'], make: m => () => cross(m) },
}
const seeded = name => [...name].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) | 0, 7)

// Every piece in each state of repair. Seats and hinges go in the handoff that the furniture is in
export function village({ props, handoff }) {
  for (const [piece, { title, group, tags, make }] of Object.entries(PIECES)) for (const state of REPAIR) {
    const name = `${piece}_${state}`, o = { mounts: [], hinges: {}, slides: [], slots: [] }, parts = aged(make(MAT[state], state)(o), state, seeded(piece)), hinged = Object.keys(o.hinges).length > 0
    if (props[name]) throw new Error(`there is a prop called ${name} already`)
    const made = roughened(parts, seeded(name), { boards: false, splits: state === 'sound' ? 0.2 : 0.45, nails: MAT[state].iron })
    props[name] = { group, title: `${title[0].toUpperCase()}${title.slice(1)}, ${state}`, tags: tagged([...tags, 'village', state !== 'sound' && state, hinged && 'openable']), ...(hinged && { rig: { kind: 'hinged', hinges: o.hinges } }), parts: made }
    if (state !== 'broken' && (o.mounts.length || hinged)) handoff[name] = { ...(o.mounts.length && { mounts: o.mounts }), ...(hinged && { hinges: o.hinges }) }
  }
  return handoff
}
