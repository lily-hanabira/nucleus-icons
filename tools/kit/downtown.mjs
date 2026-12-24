// A whole city block: streets that cross, shops one can look into, alleys and yards behind them, traffic, deliveries, and
// people about their day. The buildings are places of their own, from buildings.mjs. It has an hour, so it has a night as well.
// Everyone keeps left. x runs to the right, and the main street away from the viewer to -z
import { range } from '../pixels.mjs'
import { box, panel, each, ground } from '../prop-lib.mjs'

// A loop through corners, each one rounded by r metres
const rounded = (corners, r) => corners.flatMap((b, i) => {
  const toward = p => {
    const d = [p[0] - b[0], p[1] - b[1]], long = Math.hypot(...d)
    return [b[0] + (d[0] / long) * r, b[1] + (d[1] / long) * r]
  }
  const a = toward(corners.at(i - 1)), c = toward(corners[(i + 1) % corners.length])
  return range(0, 7).map(k => {
    const t = k / 6, u = 1 - t
    return [0, 1].map(j => Math.round((a[j] * u * u + b[j] * 2 * u * t + c[j] * t * t) * 100) / 100)
  })
})
const KERB = 0.14

export function downtown({ put }) {
  const flat = list => list.flat(9).filter(Boolean)
  // Along x instead of z
  const across = (texture, long, wide, [x, y, z], extra) => panel(texture, [wide, long], [x + long / 2, y, z], { turn: [-90, 90, 0], shadow: false, ...extra })
  const mark = (w, d, x, z) => ground('paint_white', w, d, [x, 0.008, z], { shadow: false })
  // A slab of pavement with its kerbs, from corner to corner
  const slab = (x0, x1, z0, z1, sx, sz) => [
    box('paving_stone', [x1 - x0, KERB, z1 - z0], [(x0 + x1) / 2, 0, (z0 + z1) / 2], { tile: 1.2, shadow: false }), box('kerb', [0.2, KERB + 0.01, z1 - z0], [sx > 0 ? x0 + 0.1 : x1 - 0.1, 0, (z0 + z1) / 2], { along: 'z', shadow: false }), box('kerb', [x1 - x0, KERB + 0.01, 0.2], [(x0 + x1) / 2, 0, sz > 0 ? z0 + 0.1 : z1 - 0.1], { along: 'x', shadow: false }),
  ]
  // Far off a texture on a box will do. Its windows light up after dark
  const distant = (x, z, w, d, high, wall, tile = 3.6) => box(wall, [w, high, d], [x, 0, z], { tile, when: 'dark' })
  const parts = flat([
    ground('asphalt', 150, 150, [0, 0, -35], { tile: 2, shadow: false }), ground('road_line', 2, 92, [0, 0.004, -53], { tile: 2, shadow: false }), ground('road_line', 2, 40, [0, 0.004, 27], { tile: 2, shadow: false }), each([-32, 32], x => across('road_line', 46, 2, [x, 0.004, 0], { tile: 2 })),
    each([-5.2, 5.2], z => ground('road_crossing', 11, 2.4, [0, 0.006, z], { tile: 2, shadow: false })), each([-7.4, 7.4], x => across('road_crossing', 2.4, 7, [x, 0.006, 0], { tile: 2 })), mark(3.2, 0.3, 1.75, -6.8), mark(3.2, 0.3, -1.75, 6.8), each([-9, 9], x => mark(0.3, 3.2, x, Math.sign(x) * 1.75)),
    each([-3.15, 3.15], x => [range(0, 7).map(i => mark(0.1, 4.6, x, -10.4 - i * 5.8)), range(0, 7).map(i => mark(2.3, 0.1, Math.sign(x) * 4.35, -7.6 - i * 5.8))]), each([-3.15], x => [range(0, 3).map(i => mark(0.1, 4.6, x, 10.8 + i * 5.8)), range(0, 3).map(i => mark(2.3, 0.1, -4.35, 8 + i * 5.8))]),
    slab(-70, -5.5, -100, -3.5, -1, -1), slab(5.5, 70, -100, -3.5, 1, -1), slab(-70, -5.5, 3.5, 45, -1, 1), slab(5.5, 70, 3.5, 45, 1, 1), ground('manhole', 0.7, 0.7, [2.2, 0.007, -1.2]), ground('gutter_grate', 0.5, 0.5, [-5.2, 0.007, -8.4]), ground('gutter_grate', 0.5, 0.5, [5.2, 0.007, -18]),
    // Setts in the alleys, and concrete in the yard they lead to
    each([[-19.3, -8.4, -21.1, 3.6], [8.4, 21, -17.1, 3.2]], ([x0, x1, z, wide]) => [ground('cobblestone', x1 - x0, wide, [(x0 + x1) / 2, KERB + 0.006, z], { tile: 1.2, shadow: false }), ground('gutter_grate', 0.5, 0.5, [(x0 + x1) / 2, KERB + 0.012, z])]), ground('concrete', 12.6, 17.6, [-25, KERB + 0.006, -28.2], { tile: 1.6, shadow: false }), ground('concrete', 6.4, 5, [-25.6, KERB + 0.008, -17.4], { tile: 1.6, shadow: false }),
    panel('graffiti', [2.6, 1.8], [-16.6, KERB + 0.5, -22.88], { shadow: false }), panel('graffiti', [2.4, 1.7], [17.4, KERB + 0.6, -18.68], { shadow: false }),
    distant(-24, -84, 22, 16, 26, 'facade_office'), distant(0, -100, 26, 14, 46, 'facade_curtain_wall', 4), distant(-26, -104, 22, 14, 38, 'facade_panel', 3.4), distant(26, -100, 22, 14, 30, 'facade_office'), distant(18, -84, 18, 14, 20, 'facade_brick', 3.2), distant(-44, -44, 18, 22, 24, 'facade_panel', 3.4), distant(38, -36, 18, 24, 21, 'facade_office'), distant(-66, -16, 12, 16, 20, 'facade_brick', 3.2), distant(62, -14, 14, 16, 24, 'facade_panel', 3.4), distant(34, 30, 20, 20, 16, 'facade_brick', 3.2), distant(0, 62, 30, 12, 18, 'facade_office'), distant(-40, 56, 34, 12, 14, 'facade_brick', 3.2),
    // A park across the road from the shops
    ground('grass_short', 50, 34, [-35, KERB + 0.006, 26], { tile: 2, shadow: false }), ground('dirt_path', 1.8, 34, [-15, KERB + 0.012, 26], { tile: 1.4, shadow: false }),
  ])
  const traffic = rounded([[-64, -1.75], [-1.6, -1.75], [-1.6, -86], [-64, -86]], 4.5), far = rounded([[64, 1.75], [1.6, 1.75], [1.6, 40], [64, 40]], 5)
  const drives = (prop, from, more) => ({ prop, at: [0, 0, 0], path: traffic, from, pace: 5.5, ...more, play: { exact: true, move: 'drive', lights: ['tail'], ...more?.play } }), parked = (prop, x, z, turn, more, y = 0) => ({ prop, at: [x, y, z], turn: [0, turn, 0], ...more, play: { move: 'park', exact: true, ...more?.play } })
  const who = (prop, x, z, turn, play, more) => ({ ...put(prop, x, z, turn, Math.abs(x) < 5.5 || Math.abs(z) < 3.5 ? 0 : KERB), ...(play && { play }), ...more }), stroll = (prop, path, from, play) => ({ prop, at: [0, KERB, 0], path, from, play: { move: 'walk', ...play } })
  const thing = (prop, x, z, turn = 0, y = KERB, scale) => put(prop, x, z, turn, y, scale), stands = (name, x, z, turn = 0, wear, swap) => ({ place: `building_${name}`, at: [x, KERB, z], ...(turn && { turn: [0, turn, 0] }), ...(wear && { wear }), ...(swap && { swap }) })
  const props = flat([
    // Up the left of the main street, up the right, and along the one that crosses it
    stands('market', -14.3, -6.5), stands('office', -8.4, -30.3, 90), stands('tower', -8.4, -47.4, 90), stands('corner', -8.4, -61.6, 90, { brick_red: 'brick_white', stone_blocks_sand: 'brick_old', wood_planks_painted: 'wood_planks_dark' }, { shop_cafe: 'shop_launderette', shop_flowers: 'shop_lettings' }),
    stands('corner', 14.7, -6.5), stands('arcade', 8.4, -24.9, -90), stands('terrace', 8.4, -34, -90), stands('terrace', 8.4, -39.8, -90, { brick_old: 'brick_white', door_green: 'door_red', wood_walnut: 'enamel_white' }), stands('flats', 8.4, -51.2, -90), stands('office', 8.4, -67, -90, { brick_brown: 'brick_white', stone_blocks_sand: 'concrete' }),
    stands('bakery', -25.6, -6.5), stands('terrace', -31.7, -6.5, 0, { brick_old: 'brick_red' }), stands('terrace', -37.5, -6.5, 0, { brick_old: 'stucco', door_green: 'door_red' }), stands('terrace', -43.3, -6.5), stands('flats', -54, -6.5, 0, { concrete_board: 'brick_brown' }), stands('bakery', 25.2, -6.5, 0, { brick_white: 'brick_old', roof_slate: 'roof_tiles_red' }, { shop_bakery: 'shop_boutique' }), stands('terrace', 31.3, -6.5, 0, { brick_old: 'stucco' }), stands('terrace', 37.1, -6.5), stands('arcade', 46.3, -6.5, 0, { stucco: 'brick_red' }, { shop_books: 'shop_barber', shop_arcade: 'shop_pharmacy' }),
    stands('bakery', 12.2, 6.8, 180, { brick_white: 'stucco', roof_slate: 'roof_tiles_red' }, { shop_bakery: 'shop_dentist' }), stands('warehouse', -31, -29.2, 90),
    // Behind the supermarket: what is thrown away, what comes in, and somebody having five minutes to themselves
    each([['bin_commercial_green', -11.2], ['bin_commercial_open', -12.9], ['bin_commercial_blue', -19.4]], ([name, x], i) => thing(name, x, -22.1, i * 3 - 3)), thing('rubbish_bags', -14.5, -22.2, 30), thing('cardboard_stack', -13.4, -20, 14), thing('wall_lamp', -14.4, -22.9, 0, KERB + 3), thing('wall_lamp', -18.8, -22.9, 0, KERB + 3), thing('drainpipe_foot', -9, -22.9), thing('drainpipe', -9, -22.9, 0, KERB + 3.2), thing('puddle', -11.8, -20.9, 20, KERB + 0.012), thing('puddle', -17, -21.4, 70, KERB + 0.012), thing('pallet', -16.9, -19.9, 8), thing('crate_stack', -9.2, -19.9, 4),
    thing('fence_wire_gate', -20.6, -20.4, 90), thing('fence_wire', -20.6, -22.2, 90), who('person_puffer', -15.8, -20.1, 200, { move: 'relax', action: 'phone', mood: 'happy' }), who('cat_black', -12.4, -21.3, 70, { look: [-14.5, 0.3, -22] }), who('rat', -14.6, -21.5, 200),
    // The yard, with the warehouse on the far side
    thing('skip', -20.6, -27, 4), parked('truck_box', -25.4, -29.4, 90, { play: { open: { boot_r: 1, boot_l: 1 } }, cargo: { cargo_1: 'pallet_stocked', cargo_2: 'pallet_stocked' } }, KERB), who('worker', -29.2, -30.6, 60, { action: 'hold_both' }), thing('pallet_stocked', -29.4, -25.2, 90), thing('pallet', -28.2, -24, 30), thing('container', -23.6, -34.8, 90), thing('bin_commercial_blue', -19.4, -31, 90), thing('bin_commercial_green', -19.4, -33, 90), thing('barrel_oil', -19.2, -24.6), thing('barrel_oil', -19.8, -24, 30), each([-23.4, -25.4, -27.4], x => thing('fence_boards', x, -19.9)), thing('fence_broken', -29.6, -19.96),
    thing('bin_wheelie_black', -24, -15.5, 180), thing('bin_wheelie_blue', -24.8, -15.5, 176), thing('rubbish_bags', -26, -15.6, 100), thing('gas_bottles', -27.9, -15.3, 180), thing('fence_wire_gate', -21.3, -7.2),
    // The alley on the right
    thing('bin_commercial_green', 11, -16.2, 180), thing('bin_commercial_blue', 15.9, -16.2, 184), thing('rubbish_bags', 12.4, -18.1, 60), thing('dustbin', 9.6, -18.2), thing('dustbin', 10.2, -18.3), thing('cardboard_stack', 16.6, -18.1, 30), thing('puddle', 10.6, -17.2, 40, KERB + 0.012), thing('puddle', 14.4, -17, 0, KERB + 0.012), thing('wall_lamp', 13.2, -18.7, 0, KERB + 3), thing('bicycle_stand', 20, -17.8, 0), each([-16.5, -18.1], z => thing('fence_boards', 21.4, z, 90)), who('cat_ginger_asleep', 11, -16.2, 0, undefined, { at: [11, KERB + 1.34, -16.2] }),
    // Traffic, all the way round the block and back
    drives('truck_haulage', 104, { seats: { driver: 'worker' }, play: { lights: ['tail'] } }), drives('car_family', 52, { paint: 'teal', seats: { driver: 'person_dress', front: 'person_flannel' }, play: { lights: ['tail', 'left'] } }), drives('car_city', 28, { paint: 'cream', seats: { driver: 'person_suit' } }), drives('car_sports', 128, { paint: 'purple', seats: { driver: 'person_suit' } }), drives('truck_box', 190, { seats: { driver: 'worker' } }),
    drives('car_city', 150, { paint: 'pink', seats: { driver: 'person_flannel' } }), { ...drives('truck_flatbed', 12, { seats: { driver: 'worker' }, cargo: { container_1: { prop: 'container', kilos: 4000 }, container_2: { prop: 'container', kilos: 4000 } } }), path: far }, { ...drives('car_saloon', 40, { paint: 'white', seats: { driver: 'person_dress' } }), path: far },
    // Someone is in the way
    parked('car_saloon', 1.7, -9.5, 0, { paint: 'red', seats: { driver: { prop: 'person_flannel', play: { mood: 'angry' } }, front: 'person_dress' }, play: { move: 'idle', action: 'honk', every: 2.4, lights: ['head', 'brake', 'tail'] } }), parked('car_taxi', 1.7, -15.6, 0, { seats: { driver: 'person_tshirt', rear_l: 'person_suit' }, play: { move: 'idle' } }),
    who('person_tshirt', 1.2, -5.1, 80, { move: 'relax', action: 'phone' }), who('dog_dalmatian', 0.4, -4.6, 60, { move: 'sit_idle' }),
    parked('car_sports', -1.7, 9.2, 180, { paint: 'orange', seats: { driver: 'person_dress', front: 'person_suit' }, play: { move: 'idle', action: 'indicate_left', lights: ['brake', 'tail'] } }),
    // A delivery, a family shop, and somebody on their way home
    parked('truck_chilled', -4.45, -11.6, 180, { play: { open: { boot_r: 1, boot_l: 1 }, action: 'hazards', lights: ['tail'] }, cargo: { cargo_1: 'pallet_stocked', cargo_2: 'pallet_stocked', cargo_3: 'roll_cage', cargo_4: 'pallet_stocked', cargo_6: 'roll_cage', cargo_7: 'crate_stack' } }),
    who('worker', -6.4, -7.4, -70, { move: 'walk', action: 'hold_both' }, { path: [[-6.2, -7.2], [-9.6, -5.6], [-11, -5.2], [-9.4, -5.1]], from: 1 }), thing('roll_cage', -6.6, -8.6, 20), thing('pallet_stocked', -6.8, -10.4, 90), thing('crate_stack', -7.7, -9, 10),
    parked('car_family', -4.4, 10.4, 180, { paint: 'gunmetal', play: { open: { boot: 1 } }, cargo: { boot: 'crate_stack' }, seats: { front: 'person_dress' } }), who('person_flannel', -3.9, 13.5, -160, { move: 'relax', action: 'hold_both', look: [-4.4, 0.8, 12] }), { ...thing('trolley_full', -5.0, 13.9, 30, 0) },
    parked('car_city', 4.4, -10.3, 0, { paint: 'sky', seats: { driver: { prop: 'person_puffer', play: { move: 'get_in', after: 1.3 } } }, play: { every: 6 } }), parked('car_saloon', 4.4, -16.2, 0, { paint: 'racing' }), parked('car_family', 4.4, -22, 0, { paint: 'bronze' }), parked('car_saloon', 4.3, -33.6, 8, { paint: 'yellow', damage: { front: 1, left: 0.4 }, play: { action: 'hazards', open: { bonnet: 0.5 } } }), each([[3.2, -30.2], [4.6, -29.7], [2.9, -32.6]], ([x, z]) => thing('traffic_cone', x, z, 0, 0)), who('person_suit', 6.1, -32.6, -120, { move: 'relax', action: 'think', mood: 'sad', look: [4.3, 0.8, -32] }), parked('car_family', -4.4, -22.4, 180, { paint: 'plum' }), parked('car_city', -4.4, -28, 180, { paint: 'orange' }), parked('car_saloon', -4.4, -39.6, 180, { paint: 'silver' }), parked('car_sports', -4.4, 16.6, 180, { paint: 'yellow' }),
    // On foot
    who('person_dress', -10.4, -4.8, 150, { move: 'relax', action: 'talk', mood: 'happy', look: [-9.6, 1.6, -4.2] }), who('person_casual', -9.6, -4.2, -60, { action: 'phone', mood: 'happy' }), stroll('person_suit', [[-30, -5.6], [-7, -5.6], [-7, -5], [-30, -5]], 17, { action: 'carry' }), stroll('person_jogger', [[6.9, -60], [6.9, -5], [6.5, -5], [6.5, -60]], 47, { move: 'jog' }), stroll('person_puffer', [[-7.2, -50], [-7.2, -19], [-6.9, -19], [-6.9, -50]], 30),
    stroll('person_tshirt', [[7.2, -50], [7.2, -7.6], [6.9, -7.6], [6.9, -50]], 31), stroll('person_dress', [[30, -3.9], [8, -3.9], [8, -4.15], [30, -4.15]], 12), who('explorer', 6.6, -4.3, -120, { action: 'point', look: [-14, 4, -6] }), who('visitor', 7.4, -4.1, -100, { look: [-14, 4, -6] }),
    { ...who('diner', 11.2, -4.75, 90, { move: 'sit', action: 'talk', mood: 'joyful', look: [12.6, 1.3, -5.1] }) }, { ...who('drinker', 12.7, -4.75, -90, { move: 'sit', action: 'drink', mood: 'happy' }) }, thing('cafe_chair', 11.2, -4.75, 90), thing('cafe_chair', 12.7, -4.75, -90), thing('cafe_parasol', 11.95, -4.75), thing('cafe_table', 9.6, -4.75), thing('cafe_chair', 9, -4.75, 80), thing('cafe_chair', 10.2, -4.7, -100), who('cat_ginger', 13.6, -4.6, -30, { look: [11.2, 1, -5.1] }),
    who('shopkeeper', 17.4, -4.8, 10, { move: 'relax', mood: 'happy', look: [14, 1.5, -2] }), thing('planter', 15.6, -5.1), thing('planter', 20.6, -5.4),
    // In the park
    who('reader', -12.4, 9.4, 160, { action: 'read' }), thing('bench_park', -12.4, 9.2, 160), who('husky', -13.6, 11, 110, { move: 'walk' }, { path: [[-13.6, 11], [-12, 12.6], [-10, 11.4], [-11.4, 10.4]] }), each([[-9.4, 8.4], [-18, 9], [-24, 12], [-11, 17], [-19, 19]], ([x, z], i) => thing(i % 2 ? 'tree_blossom' : 'tree_street', x, z, i * 50, KERB, 1.2 + (i % 3) * 0.15)), each([-8.7, -10.7, -18.6, -20.6, -22.6, -24.6], x => thing('hedge', x, 6.4)), each([7.6, 9.6], z => thing('hedge', -7.6, z + 1.4, 90)),
    // Along the kerbs
    each([-25, -36, -42, -56], z => [thing('tree_street', -6.5, z, z * 9), thing('tree_street', 6.6, z - 2, z * 7)]), each([-23, -29, -37], x => thing('tree_street', x, -4.4, x * 8)), each([[-6.2, -15.6], [6.2, -8.6], [-6.2, -31], [6.2, -23], [6.2, -44], [-6.2, -50], [-6.2, 7.2], [9.6, -4.1], [-21, -4.1]], ([x, z]) => thing('street_lamp', x, z, Math.abs(x) > 8 ? 90 : 0)),
    thing('traffic_light', 6.1, -4.1, 180), thing('traffic_light', -6.1, -4.1, 90), thing('traffic_light', -6.1, 4.1, 0), thing('traffic_light', 6.1, 4.1, -90), thing('street_sign', -6.5, -4.6, 0), thing('post_box', 7.5, -5.6, -40), thing('bin', -8, -6.1), thing('bin', 8.4, -5.9), thing('hydrant', 6.3, -13), each([-12.6, -14.2, -15.8], x => thing('bollard', x, -4)), each([-12, -17.8, 11.8], z => thing('parking_meter', z > 0 ? -6 : 6, z, z > 0 ? -90 : 90)),
    thing('news_stand', -18.6, -5.7), thing('poster_stand', -11.6, -5.7, 10), thing('trolley_row', -17, -5.6, 90), thing('cash_machine', -8.1, -17.6, 90), thing('bus_stop', 24, -4.6, 0), each([[1, 2.7], [1.8, 3.2], [2.6, 2.9], [-9.4, -3.9]], ([x, z], i) => who('pigeon', x, z, i * 80, i % 2 ? { move: 'peck' } : undefined)), who('crow', -6.1, -4.1, 120, undefined, { at: [-6.1, 3.28, -4.1] }), each([0, 1], i => thing('traffic_cone', -3.0, -7.2 - i * 8.4, 0, 0)), thing('speed_bump', 1.7, -27, 0, 0), thing('speed_bump', -1.7, -27, 0, 0),
  ])
  return {
    title: 'City block', eye: [4.6, 3.3, 17], look: [-3.0, 2.1, -6], fov: 62, detail: 0.5, shadows: 2048, hour: 14, humps: [{ at: [0, -27], size: [7, 0.9], high: 0.07, soft: 0.35 }],
    key: { from: [-0.5, 0.82, 0.5], color: '#fff0c8', power: 1.55 }, ambient: '#a9d6f7', fill: 0.5, sky: { zenith: '#2f86e0', horizon: '#d6eefc', cubes: [['skybox_fair', 1]] }, fog: { color: '#d6eefc', reach: 130 }, lamps: [], sprites: [], parts, props,
  }
}
