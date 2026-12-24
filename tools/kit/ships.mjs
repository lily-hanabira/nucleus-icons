// Ships, shuttles, drones and what drifts round a world. Metres, with the nose toward +z. Bodies, wings and fins are hulls:
// one outline drawn through ribs from back to front, so nothing is a box stuck into another box
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each, ring, hull, both, wings, fin } from '../prop-lib.mjs'
import { fixed } from '../../scripts/lib/shapes.js'
import { axes } from '../../scripts/lib/bones.js'
import { globe, glowing } from './worlds.mjs'

const O = [0, 0, 0], bare = { shadow: false }
// An engine that points back, with its fire. long 0 leaves the fire out
export const engine = (r, at, { colour = 'blue', long = r * 5, deep = r * 1.4, shell = 'engine_bell', sides = 16 } = {}) => [
  lathe(shell, [[r * 0.78, -deep * 0.35], [r * 0.82, 0], [r, deep * 0.7], [r * 1.04, deep * 0.72], [r * 1.04, deep * 0.78], [r * 0.94, deep * 0.78], [r * 0.72, deep * 0.1]], at, { turn: [-90, 0, 0], sides, open: 'both', double: true }),
  lathe('hull_dark', [[r * 0.8, 0], [r * 0.8, deep * 0.12]], at, { turn: [-90, 0, 0], sides, cap: `engine_${colour}` }),
  long && lathe(`plume_${colour}`, [[r * 0.8, deep * 0.3], [r * 0.86, deep + long * 0.12], [r * 0.5, deep + long * 0.6], [r * 0.06, deep + long]], at, { turn: [-90, 0, 0], sides: 14, open: 'both', double: true, ...bare }),
].filter(Boolean)
const barrel = (texture, r, long, at, extra) => lathe(texture, [[r, 0], [r, long * 0.6], [r * 0.7, long * 0.62], [r * 0.7, long], [r * 1.1, long], [r * 1.1, long * 1.05]], at, { turn: [90, 0, 0], sides: 8, tile: r * 6, ...extra })
const lamp = (colour, at, r) => [ball(`engine_${colour}`, r, [at[0], at[1] - r, at[2]], { rings: 4, sides: 8, ...bare })]
const dish = (r, at, turn) => [lathe('dish_mesh', [[0.02, 0], [r * 0.5, r * 0.09], [r * 0.85, r * 0.27], [r, r * 0.4]], at, { turn, sides: 20, open: 'both', double: true, tile: r * 1.2 }), lathe('module_hull', [[r * 0.04, 0], [r * 0.02, r * 0.7], [r * 0.08, r * 0.7], [r * 0.08, r * 0.8]], at, { turn, sides: 6, tile: r })]

export function ships({ kind, prop, rigged }) {
  // A ship rides a little up and down where it hangs. bones are more that move on their own
  const flown = (name, size, parts, { bones = {}, fast = size, bob = 0.012 } = {}) => rigged(name, { kind: 'machine', fast, bones: { body: { at: O, bob: [size * bob, 9] }, ...Object.fromEntries(Object.entries(bones).map(([k, b]) => [k, { on: 'body', ...b }])) }, pose: { move: 'run' } }, parts.flat(9).filter(Boolean).map(p => ({ bone: 'body', ...p })))

  kind('ship')
  flown('ship_fighter', 9, [
    hull('hull_white', [[-3.6, 1.5, 0.8, 0, 0.05], [-2.4, 1.9, 1.1, 0, 0.05], [0, 1.5, 1.15], [2, 1, 0.85, 0, -0.06], [4, 0.45, 0.4, 0, -0.16], [4.9, 0.1, 0.1, 0, -0.2]], { cut: 0.5, tile: 1.6, smooth: 2, bands: [{ texture: 'hull_blue', sides: [2], ribs: [0, 2] }], cap: 'hull_dark' }),
    hull('canopy_gold', [[-0.5, 0.5, 0.2, 0, 0.5], [0.3, 0.72, 0.7, 0, 0.42], [1.4, 0.66, 0.62, 0, 0.3], [2.5, 0.2, 0.1, 0, 0.2]], { outline: 'round', smooth: 2, ...bare }),
    wings('hull_white', [0.7, -0.05, -1.5], [[0, 3.2, 0.26], [1.2, 2.4, 0.18, 0.5], [3, 1.1, 0.08, 1.5, -0.1]], { tile: 1.6, bands: [{ texture: 'hull_blue', sides: [1], ribs: [1, 2] }] }),
    both([barrel('engine_bell', 0.1, 2.2, [2.2, -0.16, -1.9]), hull('hull_blue', [[-2.1, 0.26, 0.26], [-1.2, 0.34, 0.34], [0, 0.2, 0.2]], { at: [3.75, -0.14, -1], outline: 'hex' }), hull('hull_dark', [[-2.4, 0.7, 0.7], [-0.4, 0.8, 0.8], [1.1, 0.62, 0.5]], { at: [0.95, 0.22, -1.2], cut: 0.5, tile: 1.2 }), engine(0.33, [0.95, 0.22, -3.6], { long: 2.4 }), fin('hull_blue', [0.95, 0.5, -2.7], [[0, 1.7, 0.14], [1.3, 0.8, 0.06, -0.8, 0.35]], { tile: 1.4 }), panel('insignia_star', [0.7, 0.7], [2.1, 0.1, -2.15], { turn: [-90, 0, 0] })]),
  ])
  flown('ship_interceptor', 10, [
    hull('hull_stealth', [[-3, 1.7, 0.5], [-1, 1.5, 0.85], [1.8, 0.75, 0.6], [5, 0.06, 0.06, 0, -0.1]], { outline: 'diamond', tile: 2, smooth: 1 }),
    hull('canopy_dark', [[-0.5, 0.3, 0.12, 0, 0.38], [0.5, 0.55, 0.5, 0, 0.3], [2.1, 0.2, 0.1, 0, 0.2]], { outline: 'hex' }),
    // Swept forward, so the tips lead
    wings('hull_stealth', [0.4, 0, -1.7], [[0, 2.6, 0.24], [1.5, 1.8, 0.16, -0.4, -0.15], [3.4, 0.7, 0.06, -2.6, -0.5]], { tile: 2, bands: [{ texture: 'hull_red', sides: [4], ribs: [0, 2] }] }),
    both([engine(0.36, [0.55, 0, -2.9], { colour: 'red', long: 3 }), fin('hull_stealth', [0.7, 0.1, -2.5], [[0, 1.6, 0.12], [1.1, 0.7, 0.05, -0.7, 0.8]], { tile: 2 }), barrel('hull_dark', 0.07, 1.8, [1.4, -0.12, -0.6]), panel('trim_conduit_red', [2, 0.1], [0.63, 0.12, -0.3], { turn: [0, 78, 0] })]),
  ])
  flown('ship_shuttle', 16, [
    // Tiles below and at the nose, white above, with a hold for cargo
    hull('hull_white', [[-6.5, 3.3, 3.1, 0, 0.1], [-5, 3.4, 3.4], [4, 3.3, 3.3], [6, 2.8, 2.6, 0, -0.32], [7.6, 1.7, 1.4, 0, -0.8], [8.4, 0.3, 0.3, 0, -1.1]], { outline: 'belly', smooth: 2, tile: 2.6, bands: [{ texture: 'hull_tiles_black', sides: [7, 8, 9] }, { texture: 'hull_tiles_black', sides: range(0, 10), ribs: [4, 6] }], cap: 'hull_dark' }),
    hull('hull_grey', [[-4.6, 1.9, 0.2], [3.4, 1.9, 0.2]], { at: [0, 1.66, 0], tile: 2, cut: 0.6 }),
    hull('canopy_dark', [[5, 2, 0.5, 0, 1.0], [5.9, 1.9, 0.62, 0, 0.58], [6.6, 1.5, 0.3, 0, 0.18]], { outline: 'block', cut: 0.4 }),
    wings('hull_white', [1.4, -1.15, -1.2], [[0, 9, 0.55], [1.2, 7, 0.4, 1], [3.6, 2.8, 0.16, 3]], { tile: 2.6, bands: [{ texture: 'hull_tiles_black', sides: [2, 3] }] }),
    fin('hull_white', [0, 1.4, -4.6], [[0, 3.4, 0.4], [3.6, 1.7, 0.16, -1.8]], { tile: 2.4, bands: [{ texture: 'hull_tiles_black', sides: [0, 4] }] }),
    both([hull('hull_white', [[-2, 1, 1.1], [0, 1.2, 1.3], [1.6, 0.3, 0.4, -0.3, -0.2]], { at: [1.15, 1.25, -4.9], cut: 0.5, smooth: 1, tile: 2 }), engine(0.3, [1.2, 1.25, -6.8], { long: 0 }), panel('insignia_star', [1.2, 1.2], [2.9, -0.86, -3.2], { turn: [-90, 0, 0] })]),
    engine(0.6, [0, 0.75, -6.4], { long: 4 }), engine(0.6, [-0.8, -0.5, -6.4], { long: 4 }), engine(0.6, [0.8, -0.5, -6.4], { long: 4 }),
  ])
  flown('ship_dropship', 14, [
    hull('hull_green', [[-5, 2.6, 2.2, 0, 0.3], [-4, 3, 2.8], [2, 3, 2.8], [4, 2.4, 2, 0, -0.25], [5.4, 1.2, 0.9, 0, -0.6]], { cut: 0.4, tile: 2.2, bands: [{ texture: 'hull_yellow', sides: [0, 4], ribs: [1, 2] }], cap: 'hangar_door' }),
    hull('canopy_dark', [[2.3, 1.8, 0.4, 0, 1.25], [3.3, 2, 1, 0, 0.75], [4.6, 1.3, 0.5, 0, 0.1]], { outline: 'block', cut: 0.45 }),
    wings('hull_green', [1.4, 0.9, -1], [[0, 3.4, 0.5], [2, 2.6, 0.4, 0.2, 0.2]], { tile: 2 }),
    both([2.3, -3.2].map((z, i) => [hull('hull_dark', [[-1.1, 0.9, 0.9], [-0.4, 1.3, 1.3], [0.9, 1.3, 1.3], [1.4, 0.9, 0.9]], { at: [3.6 - i * 0.5, i ? 0.5 : 1, z - 0.7], turn: [12, 0, 0], cut: 0.5, tile: 1.6, cap: 'engine_grille', bone: i ? 'aft' : 'fore' }), engine(0.5, [3.6 - i * 0.5, (i ? 0.5 : 1) - 0.22, z - 1.7], { colour: 'orange', long: 2.2 }).map(p => ({ ...p, bone: i ? 'aft' : 'fore' })), box('truss_steel', [1.2, 0.3, 0.3], [2.6, (i ? 0.5 : 1) - 0.15, z - 0.7])]).flat(9)),
    each([-2.6, -1.2, 0.2], z => both([panel('airlock_green', [1.1, 1.7], [1.51, -1.05, z], { turn: [0, 90, 0] })])),
    box('hull_greeble', [1.6, 0.4, 3.4], [0, 1.38, -1.9], { tile: 1.6 }), both([barrel('hull_dark', 0.09, 1.7, [0.5, -1.1, 3.4])]),
  ], { bones: { fore: { at: [0, 1, 1.6], tilt: [0, 0, 0] }, aft: { at: [0, 0.5, -3.9] } } })
  flown('ship_miner', 18, [
    hull('hull_yellow', [[-6, 4, 3.4], [-5, 5, 4], [1, 5, 4], [3, 3.6, 3], [4.4, 2.6, 2]], { cut: 0.35, tile: 2.6, bands: [{ texture: 'hull_greeble', sides: [0, 4], ribs: [1, 2] }], cap: 'hull_vents' }),
    hull('canopy_gold', [[2.5, 2, 0.7, 0, 1.5], [3.7, 2.2, 1, 0, 0.9], [4.8, 1.6, 0.6, 0, 0.3]], { cut: 0.4, ...bare }),
    both([hull('hull_dark', [[-2, 0.9, 0.9], [2.8, 0.9, 0.9], [3.6, 0.5, 0.5]], { at: [3.4, -0.6, 2], cut: 0.4, tile: 1.6 }), box('girder_steel', [1.4, 0.4, 0.8], [2.8, -0.8, 1]), barrel('engine_bell', 0.3, 2.4, [3.4, -0.6, 5]), lathe('beam_green', [[0.13, 0], [0.13, 5]], [3.4, -0.6, 7.4], { turn: [90, 0, 0], sides: 8, open: 'both', along: 'y', repeat: [4, 1], ...bare }), ball('coolant_tank', 1.2, [2.9, 0.2, -3.6], { sides: 16, rings: 8, repeat: [4, 1] }), engine(0.8, [1.3, 0, -5.8], { colour: 'orange' })]),
    each([0, 1, 2], i => box(`cargo_${['grey', 'teal', 'orange'][i]}`, [1.5, 1.5, 1.5], [(i - 1) * 1.6, 2, -2.2])),
  ])
  flown('ship_freighter', 70, [
    hull('hull_grey', [[22, 7, 6], [25, 8, 7.5], [30, 7, 6.5, 0, -0.5], [34, 3.5, 3, 0, -1.6]], { cut: 0.35, tile: 6, bands: [{ texture: 'hull_windows', sides: [0, 4], ribs: [1, 2] }, { texture: 'hull_red', sides: [2], ribs: [0, 3] }] }),
    hull('canopy_dark', [[27.5, 4.6, 1.2, 0, 3.2], [30, 4.4, 1.8, 0, 2.2], [31.6, 3.4, 0.8, 0, 1.5]], { cut: 0.4 }),
    hull('truss_steel', [[-20, 2.6, 2.6], [22, 2.6, 2.6]], { tile: 2.6, cut: 0.05 }),
    hull('hull_dark', [[-30, 10, 8], [-27, 12, 9.5], [-21, 10, 8], [-19, 5, 4]], { cut: 0.4, tile: 6, bands: [{ texture: 'hull_greeble', sides: [0, 4, 2], ribs: [1, 2] }] }),
    // Boxes in rows round the spine
    each(range(0, 5), i => each([[-3.6, 1.6], [3.6, 1.6], [-3.6, -4.6], [3.6, -4.6], [0, 1.6], [0, -4.6]], ([x, y], k) => (i * 7 + k * 5) % 13 ? box(`cargo_${['orange', 'teal', 'grey', 'orange', 'grey'][(i * 3 + k * 2) % 5]}`, [3.4, 3, 7.4], [x, y, 17.6 - i * 8]) : [])),
    both([engine(2, [3, 0, -29.5], { long: 14 }), hull('radiator_panel', [[-8, 0.3, 4], [4, 0.3, 5]], { at: [6.4, 3.4, -20], tile: 4, cut: 0 })]), engine(1.5, [0, 2, -29.5], { long: 9 }), dish(1.8, [0, 4.6, -24], [-30, 0, 0]),
  ])
  // Blocks and slabs, longer on one side than the other
  flown('ship_frigate_slate', 60, [
    hull('hull_slate', [[-22, 9, 8], [-18, 12, 10], [2, 12, 10], [10, 8, 8, 1], [28, 5, 5, 2]], { cut: 0.25, tile: 6, bands: [{ texture: 'hull_decks', sides: [0, 4], ribs: [1, 3] }] }),
    hull('hull_slate', [[-16, 4, 5], [-10, 5, 6], [14, 5, 6], [20, 2, 3]], { at: [-8, -1, 0], cut: 0.3, tile: 6 }), hull('hull_greeble', [[-9, 8, 4], [4, 8, 4]], { at: [0, 5.4, -6], tile: 5 }),
    hull('hull_slate', [[-5, 5, 5], [0, 5, 6], [5, 3.6, 3]], { at: [0.6, 8.4, -9], cut: 0.4, tile: 5, bands: [{ texture: 'hull_windows_blue', sides: [0, 1, 2, 3, 4], ribs: [0, 2] }] }),
    wings('hull_slate', [4, -2, -14], [[0, 11, 1.8], [8, 8, 1.2, 1, -1], [11, 5, 0.6, 3, -1.4]], { tile: 6 }), each([[2.4, 3, -20], [-2.4, 3, -20], [2.4, -2, -20], [-2.4, -2, -20]], at => engine(1.9, [at[0], at[1] - 0.6, at[2] - 1.5], { long: 11 })),
    both([barrel('hull_dark', 0.5, 12, [3.6, -4.4, 4])]), tube('hull_dark', 0.16, 9, [0, 11, -11], { top: 0.04, sides: 6 }), lamp('red', [0, 20, -11], 0.3), panel('insignia_fang', [5, 5], [6.05, -2, -11], { turn: [0, 90, 0] }),
  ])
  // Gold and ceremony: long swept curves over a dark core
  flown('ship_cruiser_gold', 130, [
    hull('hull_gold', [[-50, 6, 9], [-38, 18, 17], [-10, 22, 19, 0, 1], [18, 14, 13, 0, 0], [44, 6, 7, 0, -2], [72, 0.6, 0.8, 0, -5]], { outline: 'round', smooth: 3, tile: 12, bands: [{ texture: 'hull_decks_gold', sides: [0, 1, 8, 9], ribs: [1, 4] }] }),
    both([hull('hull_gold', [[-58, 1, 2, 5, 3], [-40, 7, 8, 3, 2], [-8, 8, 10, 0, 0], [20, 5, 8, -4, -2], [46, 0.6, 2, -9, -3]], { at: [19, -1, 0], outline: 'round', smooth: 3, tile: 12 }), hull('trim_conduit_orange', [[-30, 0.6, 1.6, 1], [10, 0.6, 1.6, -2]], { at: [23, -1, 0], cut: 0 }), engine(4, [19, 0.4, -45], { colour: 'orange', long: 26 })]),
    wings('hull_gold', [8, 2, -24], [[0, 26, 3], [12, 20, 2, 3, 0]], { tile: 12 }), fin('hull_gold', [0, 8, -30], [[0, 24, 2.4], [9, 13, 1.4, -8], [17, 3, 0.4, -19]], { tile: 12, bands: [{ texture: 'hull_decks_gold', sides: [0, 1, 3], ribs: [0, 1] }] }), engine(5, [0, 0, -48], { colour: 'orange', long: 30 }),
    hull('hull_gold', [[-8, 6, 4], [-4, 8, 8], [5, 6, 6], [10, 1, 1]], { at: [0, 13, -6], outline: 'round', smooth: 2, tile: 10, bands: [{ texture: 'hull_decks_gold', sides: [0, 1, 8, 9], ribs: [0, 3] }] }),
  ])
  // Grown more than built, with a ring for a wing
  flown('ship_cruiser_jade', 100, [
    hull('hull_jade', [[-44, 4, 5, 0, 2], [-34, 14, 13], [-14, 19, 20, 0, 2], [8, 22, 13, 0, 0], [30, 15, 8, 0, -2], [44, 3, 2, 0, -3]], { outline: 'round', smooth: 3, tile: 9, bands: [{ texture: 'hull_windows_blue', sides: [1, 2, 7], ribs: [2, 4] }] }),
    lathe('hull_jade', range(0, 13).map(i => [24 + Math.cos(i / 12 * Math.PI * 2) * 2.6, Math.sin(i / 12 * Math.PI * 2) * 5]), [0, 1, -16], { turn: [90, 0, 0], sides: 40, open: 'both', tile: 9 }), lathe('trim_conduit_green', [[26.7, -1], [26.7, 1]], [0, 1, -16], { turn: [90, 0, 0], sides: 40, open: 'both' }),
    wings('hull_jade', [7, 1, -17], [[0, 18, 4], [16, 9, 2]], { tile: 9 }), both([hull('hull_jade', [[-14, 3, 3], [-6, 7, 7], [8, 6, 6], [17, 1, 1]], { at: [12, -5, 14], outline: 'round', smooth: 2, tile: 8 }), engine(3, [5, 0.5, -38], { colour: 'green', long: 18 })]),
    globe('reactor_core', 3.4, { at: [0, 10.4, -20], repeat: [4, 2], sides: 20, rings: 12 }), hull('hull_jade', [[-9, 4, 2], [-2, 9, 3], [6, 5, 2]], { at: [0, 10, -16], outline: 'round', smooth: 2, tile: 8 }),
  ])
  // Whatever was to hand, held together by girders and hope
  flown('ship_destroyer_rust', 80, [
    hull('hull_rust', [[-30, 8, 9], [-24, 11, 12], [-10, 10, 10], [-6, 5, 5], [14, 4, 5], [16, 9, 8], [28, 7, 6], [36, 3, 3]], { cut: 0.3, tile: 5, bands: [{ texture: 'hull_greeble_dark', sides: range(0, 8), ribs: [3, 5] }, { texture: 'hull_decks_dark', sides: [0, 4], ribs: [5, 6] }] }),
    both([box('girder_red', [1.2, 1.2, 34], [5.6, 1.4, 4], { tile: 1.2 }), box('girder_steel', [1.2, 1.2, 30], [5, -4, 2], { tile: 1.2 }), hull('hull_rust', [[-20, 1.4, 22, 0, 3], [-2, 1.2, 26, 0, 5], [4, 1, 18, 0, 4]], { at: [12, 2, -6], cut: 0.05, tile: 5 }), each([0, 1, 2], i => box('truss_steel', [8, 0.9, 0.9], [8, 3 + i * 4, -8 - i * 3], { tile: 0.9 })), hull('solar_array_gold', [[-17, 0.3, 11, 0, 0], [0, 0.3, 14, 0, 0]], { at: [12.9, 8, -8], cut: 0, tile: 4 }), engine(2.3, [2.6, 2, -29], { colour: 'orange', long: 14 }), engine(1.6, [3, -3, -29], { colour: 'orange', long: 8 })]),
    barrel('hull_dark', 1, 18, [0, -5, 18]), each([[0, 6, -18], [0, 5, 22]], ([x, y, z]) => [hull('hull_yellow', [[-2.4, 3, 2], [1.6, 3.4, 2.6], [3, 2.4, 1.4]], { at: [x, y + 1.2, z], tile: 3 }), barrel('hull_dark', 0.35, 5, [-0.8, y + 1.2, z + 2.6]), barrel('hull_dark', 0.35, 5, [0.8, y + 1.2, z + 2.6])]),
  ])
  // A city with engines. The towers are tiers of decks, and the trench is full of machinery
  const tier = (w, h, d, at, texture = 'hull_decks') => hull(texture, [[-d / 2, w * 0.94, h * 0.96], [-d / 2 + h * 0.3, w, h], [d / 2 - h * 0.6, w, h], [d / 2, w * 0.8, h * 0.6, 0, -h * 0.2]], { at: [at[0], at[1] + h / 2, at[2]], cut: 0.12, tile: 12 })
  flown('ship_dreadnought', 420, [
    hull('hull_grey', [[-160, 128, 26], [-140, 140, 34], [-40, 96, 34], [80, 48, 26], [200, 5, 7]], { outline: [[1, -0.16], [1, 0.16], [0.34, 1], [-0.34, 1], [-1, 0.16], [-1, -0.16], [-0.3, -1], [0.3, -1]], tile: 22, bands: [{ texture: 'hull_trench', sides: [0, 4] }], cap: 'hull_dark' }),
    tier(62, 12, 130, [0, 14, -84]), tier(44, 12, 96, [0, 25, -94], 'hull_grey'), tier(34, 12, 66, [0, 36, -104]), tier(22, 14, 34, [0, 47, -112], 'hull_grey'),
    hull('hull_decks', [[-9, 50, 9], [2, 54, 12], [9, 46, 7]], { at: [0, 68, -112], tile: 12, cut: 0.2 }), tier(12, 8, 20, [0, 60, -112], 'hull_greeble'), both([globe('dish_mesh', 5, { at: [17, 78, -114], sides: 16, rings: 10, repeat: [6, 3] }), box('hull_greeble', [10, 5, 60], [26, 12, 0], { tile: 10 }), each([-10, 20, 50], z => [hull('hull_dark', [[-5, 7, 4], [4, 8, 5], [7, 5, 2]], { at: [27 - z * 0.12, 15 - z * 0.03, z + 10], tile: 8 }), barrel('hull_dark', 0.8, 13, [25.6 - z * 0.12, 16 - z * 0.03, z + 15]), barrel('hull_dark', 0.8, 13, [28.4 - z * 0.12, 16 - z * 0.03, z + 15])])]),
    each([-38, 0, 38], x => engine(11, [x, 0, -156], { long: 60 })), both([engine(6, [19, 7, -157], { long: 30 }), engine(6, [19, -7, -157], { long: 30 })]), panel('hangar_door', [30, 14], [0, -17.2, -50], { turn: [90, 0, 0], double: true }), each(range(0, 4), i => box('trim_lights', [1.4, 0.8, 24], [0, 14.6 - i * 1.7, -2 + i * 30])),
  ])
  flown('ship_carrier', 300, [
    hull('hull_dark', [[-130, 46, 30], [-118, 60, 40], [100, 60, 40], [124, 44, 26], [134, 28, 14]], { cut: 0.22, tile: 18, bands: [{ texture: 'hull_decks', sides: [1, 3] }] }),
    both([
      // Bays open through both sides, lit from within
      each(range(0, 5), i => [panel('deck_lit', [26, 17], [30.2, -9, -84 + i * 40], { turn: [0, 90, 0], tile: 6 }), panel('engine_grille', [9, 9], [30.4, -5, -84 + i * 40], { turn: [0, 90, 0] }), box('trim_docking_lights', [2, 2, 30], [30.6, 8.4, -84 + i * 40]), box('hazard_stripes', [5, 0.8, 30], [32, -10, -84 + i * 40], { tile: 3 })]),
      hull('hull_dark', [[-116, 14, 12], [-100, 18, 15], [90, 18, 15], [120, 6, 6]], { at: [36, -18, 0], cut: 0.3, tile: 18, bands: [{ texture: 'hull_windows', sides: [0, 4], ribs: [1, 2] }] }), engine(8, [18, 5, -126], { long: 44 }), engine(8, [18, -9, -126], { long: 44 }), engine(5, [36, -18, -114], { long: 24 })]),
    // A runway on top, and an island beside it
    box('hull_stealth', [40, 1, 220], [0, 19.6, -6], { tile: 20 }), box('decal_chevrons', [8, 0.4, 200], [-6, 20.5, -6], { ...bare }), both([box('trim_lights', [1, 0.6, 210], [16, 20.4, -6])]), tier(16, 14, 46, [22, 20, -40]), tier(11, 12, 26, [22, 33, -44], 'hull_windows_blue'), dish(7, [22, 45, -44], [-25, 30, 0]), each([40, 64], z => hull('hull_white', [[-7, 5, 1.6], [0, 7, 2], [9, 0.4, 0.4]], { at: [8, 21.6, z], outline: 'diamond', tile: 5 })),
  ])
  flown('ship_bio', 50, [
    hull('hull_bio', [[-24, 0.6, 0.6, 0, 5], [-15, 4, 5, 0, 3], [-4, 11, 10], [8, 14, 12, 0, -1], [18, 7, 6, 0, -2], [22, 1, 1, 0, -3]], { outline: 'round', smooth: 3, tile: 5 }),
    both([hull('alien_chitin', [[0, 6, 2, 0, 0], [7, 4, 1.6, 1, 2.4], [14, 2, 1, 5, 2], [20, 0.2, 0.2, 11, -2]], { at: [5.5, 1, 4], turn: [0, 90, 0], outline: 'round', smooth: 3, tile: 4, bone: 'wing_r' }), hull('alien_bone', [[0, 2.4, 2.4], [7, 1.6, 1.8, -1, -1], [15, 0.1, 0.1, -6, 0]], { at: [3.6, -3, 17], outline: 'round', smooth: 3, tile: 3 }), globe('alien_eye', 1.3, { at: [4.3, 1.6, 16.4], turn: [0, 35, 0] }), lathe('alien_ribs', [[2, 0], [2.6, 3], [1.8, 5]], [3.2, 1.6, -9], { turn: [-80, 0, 0], sides: 14, cap: 'engine_green', tile: 3 })]),
    each(range(0, 5), i => hull('alien_bone', [[0, 2.4 - i * 0.2, 0.5], [3.6 - i * 0.3, 0.2, 0.1, -2]], { at: [0, 5 - i * 0.2, 7 - i * 4.4], turn: [-90, 0, -90], outline: 'blade', tile: 2 })),
  ], { bones: { wing_r: { at: [5, 1, 0], tilt: [90, 0, 0], swing: [9, 14] }, wing_l: { at: [-5, 1, 0], tilt: [90, 0, 0], swing: [-9, 14] } } })
  flown('ship_saucer', 16, [
    lathe('alien_hull', [[1.5, -1.3], [4.5, -0.9], [7.6, -0.1], [7.9, 0.12], [7.6, 0.34], [4, 1.2], [2.6, 1.5]], O, { sides: 40, tile: 2.4, cap: 'engine_violet', bone: 'spin' }), lathe('trim_conduit_violet', [[7.93, -0.02], [7.93, 0.26]], O, { sides: 40, open: 'both', bone: 'spin' }),
    lathe('canopy_glass', [[2.6, 1.45], [2.4, 2.2], [1.6, 2.9], [0, 3.2]], O, { sides: 24, rings: 6, ...bare }), globe('alien_iridescent', 0.9, { at: [0, 2, 0], sides: 18, rings: 10 }), lathe('trim_docking_lights', [[5.2, 0.92], [5.8, 0.76]], O, { sides: 40, open: 'both', bone: 'spin' }), lathe('plume_violet', [[1.4, 1.3], [2.6, 4], [3.2, 6]], O, { turn: [180, 0, 0], sides: 20, open: 'both', double: true, ...bare }),
  ], { bones: { spin: { at: O, turns: 10 } } })
  flown('ship_yacht', 34, [
    hull('paint_white', [[-13, 3, 3, 0, 0.4], [-9, 5.4, 4.4], [2, 5.6, 4.4], [10, 3.8, 3, 0, -0.5], [18, 0.2, 0.3, 0, -1.4]], { outline: 'belly', smooth: 3, tile: 4, bands: [{ texture: 'gold_hammered', sides: [0, 6], ribs: [0, 4] }, { texture: 'canopy_dark', sides: [1, 5], ribs: [2, 4] }] }),
    hull('canopy_dark', [[-5, 2, 0.6, 0, 2], [0, 3, 1.6, 0, 2], [5, 2.2, 1, 0, 1.6], [10, 0.4, 0.2, 0, 0.9]], { outline: 'round', smooth: 3 }), wings('paint_white', [2, -0.4, -6], [[0, 8, 0.6], [5, 4, 0.3, 4, 1], [8, 0.8, 0.06, 8, 2.2]], { tile: 4 }), both([engine(0.9, [1.1, 0.5, -12.4], { colour: 'violet', long: 7 })]), fin('paint_white', [0, 2, -9], [[0, 5, 0.4], [4, 1.6, 0.1, -4]], { tile: 4 }),
  ])
  flown('ship_rocket', 22, [
    lathe('enamel_white', [[0.9, 0], [1.7, 3], [2.1, 7], [1.9, 11], [1.2, 14.5]], [0, 0, -8], { turn: [90, 0, 0], sides: 24, tile: 3, open: 'both' }), lathe('car_paint_red', [[1.2, 14.5], [0.6, 16.6], [0.1, 18], [0.06, 20]], [0, 0, -8], { turn: [90, 0, 0], sides: 24, tile: 3 }), lathe('car_paint_red', [[1.92, 4.2], [2.02, 5.4]], [0, 0, -8], { turn: [90, 0, 0], sides: 24, open: 'both', tile: 3, scale: 1.006 }),
    ring(3, 1, (_, a) => lathe('chrome', [[0.62, 0], [0.62, 0.12], [0.44, 0.12]], [Math.sin((a + 60) / 57.3) * 2, Math.cos((a + 60) / 57.3) * 2, 0.5], { turn: [90 - Math.cos((a + 60) / 57.3) * 90, Math.sin((a + 60) / 57.3) * 90, 0], sides: 18, cap: 'canopy_dark' })).slice(0, 2),
    ring(4, 1, ([x, y]) => hull('car_paint_red', [[-3.6, 0.3, 0.5, x * 3.6, y * 3.6], [-1.2, 0.36, 1.4, x * 2.9, y * 2.9], [3, 0.2, 0.3, x * 1.6, y * 1.6]].map(([z, w, h, a, b]) => [z, x ? h * 2.4 : w, x ? w : h * 2.4, a, b]), { at: [0, 0, -7.6], outline: 'round', smooth: 2, tile: 3 })), engine(0.95, [0, 0, -7.8], { colour: 'orange', long: 8 }),
  ])
  // Foil and struts, for where there is no air to mind
  rigged('ship_lander', { kind: 'machine', bones: { dish: { at: [1.1, 5.4, 0], swing: [40, 4] } }, pose: { move: 'run' } }, [
    lathe('insulation_foil', [[2.2, 1.5], [2.4, 1.6], [2.4, 2.9], [2.2, 3]], O, { sides: 8, facet: true, tile: 1.2 }), hull('module_hull', [[-1.6, 2, 1.8], [-0.9, 3, 2.5], [0.7, 3, 2.5], [1.5, 1.9, 1.7]], { at: [0, 4.2, 0], cut: 0.5, tile: 1.6 }), both([panel('canopy_dark', [0.7, 0.6], [0.55, 4.1, 1.42], { turn: [-18, 22, 0] }), tube('hull_dark', 0.35, 0.6, [1.5, 4, -0.2], { turn: [0, 0, -90], top: 0.5 }), ball('insulation_foil', 0.6, [1.5, 3.2, -1], { sides: 12 })]),
    panel('airlock_green', [0.9, 1], [0, 3, 1.56], { turn: [-8, 0, 0] }), lathe('engine_bell', [[0.3, 0], [0.8, 0.9]], [0, 1.6, 0], { turn: [180, 0, 0], sides: 16, double: true, open: 'top' }),
    ring(4, 2.2, ([x, z], a) => [limb('metal_brushed', [x * 0.95, 2.8, z * 0.95], [x * 1.85, 0.2, z * 1.85], 0.09), limb('metal_brushed', [x * 0.8 + z * 0.35, 1.6, z * 0.8 + x * 0.35], [x * 1.6, 0.9, z * 1.6], 0.05), limb('metal_brushed', [x * 0.8 - z * 0.35, 1.6, z * 0.8 - x * 0.35], [x * 1.6, 0.9, z * 1.6], 0.05), lathe('insulation_foil', [[0.1, 0.22], [0.45, 0.08], [0.45, 0]], [x * 1.88, 0, z * 1.88], { sides: 12, double: true, tile: 0.6 })], 0.5),
    each(range(0, 7), i => box('metal_brushed', [0.6, 0.05, 0.06], [0, 0.4 + i * 0.36, 2.78 - i * 0.06])), both([box('metal_brushed', [0.05, 2.6, 0.05], [0.3, 0.3, 2.72], { turn: [-9, 0, 0] })]), dish(0.6, [1.1, 5.4, 0], [40, 0, 0]).map(p => ({ ...p, bone: 'dish' })),
  ].flat(9))
  flown('escape_pod', 4, [
    lathe('hull_yellow', [[1.2, 0], [1.4, 0.3], [1.3, 1.6], [0.8, 2.6], [0.4, 2.9]], [0, 0, -1.3], { turn: [90, 0, 0], sides: 20, tile: 1.4, cap: 'docking_port' }), lathe('hull_tiles_black', [[1.42, 0.25], [1.2, -0.1], [0, -0.25]].reverse(), [0, 0, -1.3], { turn: [90, 0, 0], sides: 20, tile: 1.2 }), ring(4, 1.33, ([x, y], a) => lathe('metal_brushed', [[0.3, 0], [0.3, 0.1], [0.2, 0.1]], [x * 0.98, y * 0.98, 0], { turn: [90 - Math.cos(a / 57.3) * 90, Math.sin(a / 57.3) * 90, 0], sides: 14, cap: 'canopy_gold' })), both([engine(0.16, [0.6, 0.6, -1.4], { colour: 'orange', long: 0.8 }), engine(0.16, [0.6, -0.6, -1.4], { colour: 'orange', long: 0.8 })]), lamp('red', [0, 1.2, 0.4], 0.1),
  ])
  // Broken in two, long cold but for the last embers. Ribs and girders stick out where it tore
  const half = (bone, at, turn, parts) => fixed(parts, { bone, at, axes: axes(...turn), size: 1 })
  const ribs = (z, way) => [each(range(0, 9), i => {
    const a = (i / 9) * 6.283, long = 1.4 + ((i * 5) % 4) * 0.9, u = Math.sin(a), v = Math.cos(a)
    return [hull(i % 3 ? 'hull_scorched' : 'girder_steel', [[0, 2.6, 0.24], [long, 1.3, 0.16]], { at: [u * 4.4, v * 3.9, z], turn: [0, way > 0 ? 0 : 180, 0], cut: 0, tile: 3 })].map(p => ({ ...p, turn: [-v * 8 * way, way > 0 ? u * 8 : 180 - u * 8, (-way * a * 180) / Math.PI] }))
  }), both([box('girder_red', [0.6, 0.6, 7], [1.8, 1, z + way], { tile: 0.6 })]), box('truss_steel', [0.8, 0.8, 9], [0, -2, z + way * 1.5], { tile: 0.8 })]
  rigged('ship_wreck', { kind: 'machine', bones: { front: { at: [3, 1, 14], tilt: [14, 10, 20], swing: [6, 1] }, back: { at: [-1, -1, -14], tilt: [-6, -14, -16], swing: [-5, 1] }, bits: { at: O, turns: 0.3 } }, pose: { move: 'run' } }, [
    half('front', [3, 1, 14], [14, 10, 20], [hull('hull_scorched', [[-8, 9.4, 8.4], [0, 10, 9], [6, 8, 7], [15, 3, 2.6, 0, -1]], { cut: 0.3, tile: 6, cap: 'hull_greeble_dark', bands: [{ texture: 'hull_decks_dark', sides: [0, 4], ribs: [1, 2] }] }), panel('decal_breach', [5, 5], [4.96, -2.4, -2], { turn: [0, 90, 0], double: true, ...bare }), ribs(-8, -1)]),
    half('back', [-1, -1, -14], [-6, -14, -16], [hull('hull_scorched', [[-14, 8, 8], [-9, 11, 10], [5, 10.4, 9.4], [9, 9.6, 8.6]], { cut: 0.3, tile: 6, cap: 'hull_greeble_dark', bands: [{ texture: 'hull_greeble', sides: [0, 1], ribs: [1, 2] }] }), both([engine(2, [2.2, 0, -13.4], { long: 0 })]), panel('decal_breach', [7, 7], [0, 4.95, 2], { turn: [-90, 0, 0], double: true, ...bare }), ribs(9, 1)]),
    each(range(0, 14), i => hull(['hull_scorched', 'truss_steel', 'hull_greeble_dark'][i % 3], [[-1 + (i % 4) * 0.2, 1.4, 0.2], [0.9, 0.8 + (i % 3) * 0.5, 0.16]], { at: [Math.sin(i * 2.4) * (4 + (i % 5)), Math.cos(i * 1.7) * 5, (i % 5) * 2 - 3], turn: [i * 47, i * 83, i * 29], tile: 2, cut: 0.1, bone: 'bits' })),
  ].flat(9))

  kind('drone')
  flown('drone_scout', 1, [
    globe('hull_white', 0.26, { sides: 22, rings: 14, tile: 0.4 }), lathe('trim_hull', [[0.27, -0.04], [0.27, 0.04]], O, { sides: 22, open: 'both' }), lathe('chrome', [[0.13, 0], [0.13, 0.05], [0.1, 0.05]], [0, 0.02, 0.22], { turn: [90, 0, 0], sides: 18, cap: 'engine_blue', tile: 0.3 }), both([fin('hull_blue', [0.24, 0.02, -0.06], [[0, 0.26, 0.04], [0.34, 0.1, 0.015, -0.1, 0.12]], { tile: 0.4 })]), tube('hull_dark', 0.008, 0.3, [0.08, 0.2, -0.1], { top: 0.004, sides: 5 }), lamp('red', [0.08, 0.5, -0.1], 0.015), engine(0.08, [0, 0, -0.23], { long: 0.35 }),
  ], { bob: 0.05, fast: 3 })
  flown('drone_combat', 3, [
    hull('hull_dark', [[-0.8, 0.5, 0.3], [-0.2, 0.8, 0.42], [0.6, 0.5, 0.3], [1.1, 0.12, 0.1]], { outline: 'hex', tile: 0.7, smooth: 1 }), hull('canopy_dark', [[0.3, 0.2, 0.1, 0, 0.14], [0.6, 0.24, 0.14, 0, 0.08], [0.95, 0.08, 0.04, 0, 0.04]], { outline: 'hex' }), wings('hull_red', [0.3, 0, -0.2], [[0, 0.9, 0.12], [0.7, 0.5, 0.07, 0.1, 0.14], [1, 0.9, 0.05, -0.2, -0.3]], { tile: 0.7 }), both([barrel('hull_dark', 0.04, 0.9, [0.45, -0.08, 0.1]), engine(0.12, [0.2, 0, -0.75], { colour: 'red', long: 0.9 }), lamp('red', [0.12, 0.04, 0.82], 0.03)]),
  ], { bob: 0.03, fast: 12 })
  flown('drone_mining', 3, [
    hull('hull_yellow', [[-0.7, 0.7, 0.6], [-0.5, 1, 0.8], [0.4, 1, 0.8], [0.7, 0.6, 0.5]], { cut: 0.4, tile: 0.8, cap: 'hull_vents' }), lathe('metal_brushed', [[0.24, 0], [0.26, 0.2], [0.14, 0.5], [0.02, 0.8]], [0, -0.05, 0.65], { turn: [90, 0, 0], sides: 6, facet: true, tile: 0.2, bone: 'drill' }), both([hull('hull_dark', [[0, 0.16, 0.16], [0.4, 0.14, 0.14, -0.04, 0.02]], { at: [0.5, -0.1, 0.2], tile: 0.5 }), lathe('engine_bell', [[0.14, 0], [0.2, 0.16]], [0.42, -0.42, -0.2], { turn: [180, 0, 0], sides: 12, double: true, open: 'bottom' }), lathe('plume_orange', [[0.15, 0.1], [0.04, 0.6]], [0.42, -0.42, -0.2], { turn: [180, 0, 0], sides: 10, open: 'both', double: true, ...bare }), lamp('orange', [0.3, 0.2, 0.62], 0.06), lathe('trim_pipes', [[0.05, 0], [0.05, 0.9]], [0.36, 0.42, -0.5], { turn: [90, 0, 0], sides: 6, along: 'y' })]), box('asteroid_ore_gold', [0.6, 0.16, 0.6], [0, 0.36, -0.05], { tile: 0.5 }),
  ], { bones: { drill: { at: [0, -0.05, 0.65], tilt: [90, 0, 0], turns: 40 } }, bob: 0.03, fast: 4 })
  flown('drone_repair', 2, [
    lathe('hull_white', [[0.1, 0], [0.4, 0.06], [0.46, 0.2], [0.38, 0.36], [0.12, 0.42]], [0, -0.2, 0], { sides: 20, tile: 0.5 }), lathe('trim_lights', [[0.465, 0.17], [0.465, 0.23]], [0, -0.2, 0], { sides: 20, open: 'both' }), globe('canopy_dark', 0.16, { at: [0, 0.04, 0.34], sides: 16, rings: 10 }), lamp('green', [0, 0.04, 0.49], 0.035),
    both([limb('metal_brushed', [0.3, -0.12, 0.2], [0.5, -0.5, 0.5], 0.035), limb('metal_brushed', [0.5, -0.5, 0.5], [0.28, -0.6, 0.85], 0.028), ball('hull_dark', 0.05, [0.5, -0.55, 0.5]), box('metal_brushed', [0.03, 0.05, 0.12], [0.24, -0.62, 0.9]), box('metal_brushed', [0.03, 0.05, 0.12], [0.32, -0.62, 0.9])]), lathe('plume_blue', [[0.16, 0], [0.22, 0.1], [0.03, 0.6]], [0, -0.2, 0], { turn: [180, 0, 0], sides: 12, open: 'both', double: true, ...bare }),
  ], { bob: 0.06, fast: 2 })
  flown('drone_sentinel', 3, [
    globe('hull_stealth', 0.5, { sides: 24, rings: 16, tile: 0.8 }), globe('eye_demon', 0.2, { at: [0, 0, 0.36], sides: 16, rings: 10 }), ring(3, 1, (_, a) => lathe('alien_hull_lit', [[0.72, -0.1], [0.8, 0], [0.72, 0.1], [0.66, 0]], O, { sides: 10, arc: 80, tile: 0.5, turn: [0, a, 0], double: true, bone: 'ring' })), ring(5, 0.3, ([x, z], a) => lathe('alien_conduit', [[0.06, 0], [0.04, 0.6], [0.01, 1.2]], [x, -0.36, z], { turn: [165, a, 0], sides: 6, tile: 0.3, bone: 'tail' })),
  ], { bones: { ring: { at: O, tilt: [20, 0, 0], turns: 15 }, tail: { at: O, swing: [40, 8] } }, bob: 0.06, fast: 3 })
  flown('satellite', 8, [
    box('insulation_foil', [1.2, 1.4, 1.2], [0, -0.7, 0], { tile: 0.8, faces: { front: 'hull_greeble' } }), mirroredPair(x => [hull('solar_array_blue', [[0, 1.3, 0.04], [3, 1.3, 0.04]], { at: [x * 1.1, 0, 0], turn: [0, x * 90, 0], cut: 0, tile: 1.2, bone: 'sail' }), box('metal_brushed', [0.6, 0.08, 0.08], [x * 0.85, -0.04, 0], { bone: 'sail' })]), dish(0.9, [0, 0.8, 0.3], [35, 0, 0]), tube('metal_brushed', 0.03, 1.2, [0.4, 0.7, -0.4], { sides: 5 }), engine(0.16, [0, 0, -0.6], { long: 0 }),
  ], { bones: { sail: { at: O, tilt: [0, 0, 0], swing: [3, 2] } }, fast: 2 })
  flown('satellite_old', 3, [
    globe('metal_brushed', 0.6, { sides: 24, rings: 16, tile: 1 }), lathe('metal_brushed', [[0.62, -0.03], [0.62, 0.03]], O, { sides: 24, open: 'both', tile: 0.4 }), each([[1, 1], [1, -1], [-1, 1], [-1, -1]], ([x, y]) => limb('metal_brushed', [x * 0.3, y * 0.3, -0.4], [x * 0.7, y * 0.7, -2.6], 0.022, 0.01)),
  ], { bones: {}, fast: 2 })
  flown('space_telescope', 12, [
    lathe('insulation_foil', [[1, 0], [1.1, 0.1], [1.1, 4], [0.9, 4]], [0, 0, -2.5], { turn: [90, 0, 0], sides: 24, tile: 1.4, open: 'both', double: true }), lathe('module_hull', [[1.35, 0], [1.4, 0.1], [1.4, 2.4], [1.1, 2.6]], [0, 0, -4.4], { turn: [90, 0, 0], sides: 24, tile: 1.4 }), lathe('mirror', [[0.2, 0], [1.05, 0.12]], [0, 0, -1.6], { turn: [90, 0, 0], sides: 24, tile: 2, open: 'both' }), panel('metal_brushed', [2, 2], [0, 1, 1.6], { turn: [-35, 0, 0], double: true, tile: 1 }), mirroredPair(x => hull('solar_array_gold', [[0, 2.2, 0.05], [4, 2.2, 0.05]], { at: [x * 1.5, 0, -1], turn: [0, x * 90, 0], cut: 0, tile: 1.3 })), dish(0.6, [0, -1.2, -2], [180, 0, 0]),
  ])
  flown('probe', 6, [
    lathe('insulation_foil', [[0.8, -0.25], [0.8, 0.25]], O, { sides: 10, facet: true, tile: 0.8 }), dish(1.7, [0, 0.4, 0], O), limb('truss_steel', [0.7, 0, 0], [4, -0.3, 0.6], 0.07), limb('metal_brushed', [-0.6, 0, 0], [-2.6, -0.4, 0.3], 0.06), each([0, 1, 2], i => tube('hull_ribbed', 0.17, 0.5, [-1.5 - i * 0.5, -0.45, 0.2], { turn: [0, 0, 80] })), box('hull_dark', [0.5, 0.5, 0.5], [2.4, -0.5, 0.35]), lathe('canopy_dark', [[0.16, 0], [0.16, 0.3]], [2.4, -0.25, 0.6], { turn: [90, 0, 0] }), lathe('gold_hammered', [[0.2, 0], [0.2, 0.02]], [0, -0.1, 0.78], { turn: [90, 0, 0], sides: 16, tile: 0.6 }),
  ], { bones: {}, fast: 4 })

  kind('warfare')
  const missile = (texture = 'missile_body') => [lathe(texture, [[0.12, 0], [0.12, 1.5]], [0, 0, -1], { turn: [90, 0, 0], sides: 12, open: 'both', along: 'y', repeat: [3, 2] }), lathe('hull_red', [[0.12, 0], [0.1, 0.2], [0.02, 0.45]], [0, 0, 0.5], { turn: [90, 0, 0], sides: 12, tile: 0.6 }), ring(4, 1, ([x, y]) => hull('hull_dark', [[0, x ? 0.22 : 0.02, x ? 0.02 : 0.22, x * 0.2, y * 0.2], [0.36, 0.02, 0.02, x * 0.11, y * 0.11]], { at: [0, 0, -0.98], cut: 0, tile: 0.4 }))]
  flown('missile', 2, [missile(), engine(0.1, [0, 0, -1], { colour: 'orange', long: 1.1 })], { bob: 0, fast: 40 })
  for (const colour of ['blue', 'green', 'red']) prop(`laser_bolt_${colour}`, lathe(`beam_${colour}`, [[0.02, 0], [0.07, 0.2], [0.07, 1.7], [0.01, 2]], [0, 0, -1], { turn: [90, 0, 0], sides: 10, open: 'both', along: 'y', repeat: [2, 1], ...bare }), lathe('star_white_dwarf', [[0.01, 0.05], [0.03, 0.3], [0.03, 1.7], [0.01, 1.95]], [0, 0, -1], { turn: [90, 0, 0], sides: 8, tile: 1, ...bare }))
  for (const colour of ['blue', 'green', 'orange', 'violet', 'red']) prop(`shield_bubble_${colour}`, globe(`shield_${colour}`, 1, { sides: 32, rings: 20, repeat: [5, 3], double: true, ...bare }))
  const burst = (kind, colour) => [...[0, 60, 120].map(a => panel(`blast_${kind}`, [2, 2], [0, 0, 0], { turn: [0, a, 0], double: true, ...bare })), panel(`blast_${kind}`, [2, 2], [0, 1, 1], { turn: [-90, 0, 0], double: true, ...bare }), glowing(colour, 1.2, { at: [0, 1, 0] })]
  prop('explosion', ...burst('fire', 'orange'))
  prop('explosion_plasma', ...burst('plasma', 'blue'))
  rigged('turret', { kind: 'machine', bones: { head: { at: [0, 0.9, 0], swing: [70, 5] } }, pose: { move: 'run' } }, [
    lathe('hull_dark', [[1.5, 0], [1.5, 0.3], [1.1, 0.6], [1, 0.9]], O, { sides: 12, facet: true, tile: 1.2 }), hull('hull_grey', [[-1.3, 1.4, 0.8], [-0.8, 1.9, 1.2], [0.6, 1.8, 1.1], [1.2, 1, 0.5, 0, -0.1]], { at: [0, 1.5, 0], cut: 0.35, tile: 1.3, bone: 'head', bands: [{ texture: 'hull_red', sides: [2], ribs: [0, 2] }] }), both([barrel('hull_dark', 0.14, 2.4, [0.42, 1.45, 0.9], { bone: 'head' }), lamp('red', [0.75, 1.9, 0.5], 0.06).map(p => ({ ...p, bone: 'head' }))]),
  ].flat(9))
  rigged('turret_missile', { kind: 'machine', bones: { head: { at: [0, 0.9, 0], swing: [50, 3] } }, pose: { move: 'run' } }, [
    lathe('hull_dark', [[1.2, 0], [1.2, 0.3], [0.5, 0.5], [0.5, 1.4]], O, { sides: 12, facet: true, tile: 1.2 }), both([hull('hull_green', [[-0.9, 0.9, 0.9], [0.9, 0.9, 0.9]], { at: [0.75, 1.7, 0], turn: [-20, 0, 0], cut: 0.1, tile: 1, bone: 'head' }), each([[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]], ([x, y]) => lathe('hull_red', [[0.15, 0], [0.12, 0.14], [0.02, 0.3]], [0.75 + x, 1.98 + y * 0.94, 0.84 + y * 0.34], { turn: [70, 0, 0], sides: 10, tile: 0.5, bone: 'head' }))]), box('hull_grey', [0.7, 0.5, 0.7], [0, 1.3, 0], { bone: 'head' }),
  ].flat(9))
}
const limb = (texture, from, to, r0, r1 = r0) => {
  const d = to.map((v, i) => v - from[i]), far = Math.hypot(...d)
  return lathe(texture, [[r0, 0], [r1, far]], from, { turn: [Math.acos(d[1] / far) * 57.2958, Math.atan2(d[0], d[2]) * 57.2958, 0], sides: 8, tile: 0.4 })
}
const mirroredPair = make => [1, -1].flatMap(make)
export { barrel, lamp, dish, limb, mirroredPair }
