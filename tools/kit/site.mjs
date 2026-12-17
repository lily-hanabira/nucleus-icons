// Tools for putting up buildings, shared by buildings.mjs, premises.mjs and civic.mjs
import { range } from '../pixels.mjs'
import { box, panel, each } from '../prop-lib.mjs'
import { HOLES } from './structures.mjs'

export const STOREY = 3.2
export const flat = list => [list].flat(9).filter(Boolean)
export const put = (prop, x, z, turn = 0, y = 0, more) => ({ prop, at: [x, y, z], ...(turn && { turn: [0, turn, 0] }), ...more })
// How far off the floor things start
export const FOOT = [[/office/, 0.8], [/tall/, 0.3], [/bay/, 0.5], [/bathroom/, 1.3], [/barred/, 1.2], [/window/, 0.95], [/balcony/, 0.1], [/door_(back|fire|front)/, 0.15], [/./, 0]]
export const footOf = name => FOOT.find(([test]) => test.test(name))[1]
export const HOMES = ['room_living', 'room_drawn', 'room_bedroom', 'room_kitchen', 'room_drawn', 'room_study', 'room_bedroom'], home = n => HOMES[n % HOMES.length]
// Places for n things along a wall, gap metres from one to the next
export const along = (n, gap) => range(0, n).map(i => (i - (n - 1) / 2) * gap)

// One side of a building. rows are storeys, each [height of its floor, [[x, prop, room], ...]] with x from the middle of the side
export function side({ at: [x0, z0] = [0, 0], turn = 0, w, from = 0, high, wall, tile = 1, rows = [] }) {
  const a = turn / 57.2958, to = (x, y, z = 0) => [x * Math.cos(a) + z * Math.sin(a) + x0, y, z * Math.cos(a) - x * Math.sin(a) + z0], spun = turn && { turn: [0, turn, 0] }
  const all = rows.flatMap(([y, list]) => list.map(([x, prop, room]) => ({ x, y, prop, room })))
  return {
    parts: [{ shape: 'wall', texture: wall, size: [w, high - from], at: to(0, from), holes: all.filter(o => HOLES[o.prop]).map(({ x, y, prop }) => [x, y + footOf(prop) - from, ...HOLES[prop]]), thick: 0.3, reveal: 'plaster', tile, ...spun }],
    props: all.flatMap(({ x, y, prop, room }) => [{ prop, at: to(x, y + (HOLES[prop] ? footOf(prop) : 0)), ...spun }, room && { prop: room, at: to(x, y + 0.02), ...spun }].filter(Boolean)),
  }
}
// A flat roof with a wall round it
export const roof = (w, d, y, wall, { high = 0.7, rim = 'concrete' } = {}) => [
  box('roof_felt', [w - 0.1, 0.2, d - 0.1], [0, y - 0.12, -d / 2], { tile: 1.2 }), each([[w, 0.28, 0, -0.14], [w, 0.28, 0, 0.14 - d], [0.28, d, 0.14 - w / 2, -d / 2], [0.28, d, w / 2 - 0.14, -d / 2]], ([a, b, x, z]) => [box(wall, [a, high, b], [x, y, z], { tile: 1 }), box(rim, [a + 0.1, 0.08, b + 0.1], [x, y + high, z], { tile: 0.8 })]),
]
// Two slopes with a ridge along x
export const gable = (w, d, y, high, tiles, wall) => [box(tiles, [w + 0.1, high, d + 0.5], [0, y, -d / 2], { taper: [1, 0.02], tile: 1.1, faces: { left: wall, right: wall, bottom: 'plaster' } }), box('enamel_white', [w + 0.1, 0.12, 0.14], [0, y - 0.1, 0.26]), box('enamel_white', [w + 0.1, 0.12, 0.14], [0, y - 0.1, -d - 0.26])]
export const pipe = (x, z, storeys, foot, turn = 0) => [put('drainpipe_foot', x, z, turn, 0), ...range(1, storeys + 1).map(k => put('drainpipe', x, z, turn, foot + (k - 1) * STOREY))]
export const escape = (x, z, storeys, foot, turn = 180) => [put('fire_escape_ladder', x, z, turn, foot - 3.25), ...range(0, storeys).map(k => put('fire_escape', x, z, turn, foot + k * STOREY))]

// The street a building is seen on when it stands alone. It stays behind when the building goes somewhere else
export const alone = (w = 60, d = 60) => [panel('paving_stone', [w, d], [0, -0.005, d / 2 - 6], { turn: [-90, 0, 0], tile: 1.2, shadow: false, alone: true })]
export const seen = (title, kind, eye, look, more) => ({ title, kind, eye, look, fov: 58, hour: 14, shadows: 2048, key: { from: [0.55, 0.75, 0.62], color: '#fff0c8', power: 1.55 }, ambient: '#a9d6f7', fill: 0.5, sky: { zenith: '#2f86e0', horizon: '#d6eefc', cubes: [['skybox_fair', 1]] }, lamps: [], sprites: [], ...more })

// on is the floor of the first storey, over whatever the ground floor is
export const builder = places => (name, title, { w, d, on, storeys, wall, top = 0.35, sides, parts = [], props = [], lamps = [], eye, look, cornice }) => {
  const high = on + storeys * STOREY + top, made = sides.map(s => side({ high, wall, ...s }))
  places[`building_${name}`] = seen(title, 'building', eye ?? [w * 0.55, 1.8, Math.max(w, high) * 0.95 + 2], look ?? [0, high * 0.42, -d * 0.2], { lamps, parts: flat([alone(90, 90), made.map(s => s.parts), cornice && box(cornice, [w + 0.3, 0.4, 0.5], [0, high - 0.2, 0.05]), parts]), props: flat([made.map(s => s.props), props]) })
}
export const up = (on, n, list, from = 0) => range(from, n).map(k => [on + k * STOREY, list(k)])
export const left = (w, d) => ({ at: [-w / 2, -d / 2], turn: -90, w: d }), right = (w, d) => ({ at: [w / 2, -d / 2], turn: 90, w: d }), rear = (w, d) => ({ at: [0, -d], turn: 180, w })
export const inside = (place, x, y = 0, z = 0, more) => ({ place, at: [x, y, z], ...more })
export const pier = (x, high, texture, wide = 0.2) => box(texture, [wide, high, 0.5], [x, 0, -0.25], { tile: 1 })
