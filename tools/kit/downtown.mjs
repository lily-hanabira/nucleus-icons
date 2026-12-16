// A whole city block: streets that cross, shops with the supermarket among them, traffic, deliveries, and people about their day.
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

export function downtown({ put, lamp, under, market }) {
  const flat = list => list.flat(9).filter(Boolean)
  // Along x instead of z
  const across = (texture, long, wide, [x, y, z], extra) => panel(texture, [wide, long], [x + long / 2, y, z], { turn: [-90, 90, 0], shadow: false, ...extra })
  const mark = (w, d, x, z) => ground('paint_white', w, d, [x, 0.008, z], { shadow: false })
  // A slab of pavement with its kerbs, from corner to corner
  const slab = (x0, x1, z0, z1, sx, sz) => [
    box('paving_stone', [x1 - x0, KERB, z1 - z0], [(x0 + x1) / 2, 0, (z0 + z1) / 2], { tile: 1.2, shadow: false }), box('kerb', [0.2, KERB + 0.01, z1 - z0], [sx > 0 ? x0 + 0.1 : x1 - 0.1, 0, (z0 + z1) / 2], { along: 'z', shadow: false }), box('kerb', [x1 - x0, KERB + 0.01, 0.2], [(x0 + x1) / 2, 0, sz > 0 ? z0 + 0.1 : z1 - 0.1], { along: 'x', shadow: false }),
  ]
  // A building with its ground floor, its storeys and something along the top
  const house = (x0, x1, z0, z1, high, wall, { tile = 3.2, base = 'stone_blocks_sand', foot = 3.4, top = 'trim_dentil' } = {}) => {
    const w = x1 - x0, d = z1 - z0, mid = [(x0 + x1) / 2, (z0 + z1) / 2]
    return [box(base, [w, foot, d], [mid[0], KERB, mid[1]], { tile: 1.6 }), box(wall, [w, high, d], [mid[0], KERB + foot, mid[1]], { tile }), top && box(top, [w + 0.3, 0.5, d + 0.3], [mid[0], KERB + foot + high, mid[1]])]
  }
  const parts = flat([
    ground('asphalt', 150, 150, [0, 0, -35], { tile: 2, shadow: false }), ground('road_line', 2, 92, [0, 0.004, -53], { tile: 2, shadow: false }), ground('road_line', 2, 40, [0, 0.004, 27], { tile: 2, shadow: false }), each([-32, 32], x => across('road_line', 46, 2, [x, 0.004, 0], { tile: 2 })),
    each([-5.2, 5.2], z => ground('road_crossing', 11, 2.4, [0, 0.006, z], { tile: 2, shadow: false })), each([-7.4, 7.4], x => across('road_crossing', 2.4, 7, [x, 0.006, 0], { tile: 2 })), mark(3.2, 0.3, 1.75, -6.8), mark(3.2, 0.3, -1.75, 6.8), each([-9, 9], x => mark(0.3, 3.2, x, Math.sign(x) * 1.75)),
    each([-3.15, 3.15], x => [range(0, 7).map(i => mark(0.1, 4.6, x, -10.4 - i * 5.8)), range(0, 7).map(i => mark(2.3, 0.1, Math.sign(x) * 4.35, -7.6 - i * 5.8))]), each([-3.15], x => [range(0, 3).map(i => mark(0.1, 4.6, x, 10.8 + i * 5.8)), range(0, 3).map(i => mark(2.3, 0.1, -4.35, 8 + i * 5.8))]),
    slab(-70, -5.5, -100, -3.5, -1, -1), slab(5.5, 70, -100, -3.5, 1, -1), slab(-70, -5.5, 3.5, 45, -1, 1), slab(5.5, 70, 3.5, 45, 1, 1), ground('manhole', 0.7, 0.7, [2.2, 0.007, -1.2]), ground('gutter_grate', 0.5, 0.5, [-5.2, 0.007, -8.4]), ground('gutter_grate', 0.5, 0.5, [5.2, 0.007, -18]),
    // The supermarket has its own room behind the glass. Over it are flats
    market.parts, box('facade_brick', [11.2, 9.6, 12.2], [-14, 4.5, -12.6], { tile: 3.2 }), box('trim_dentil', [11.6, 0.5, 12.6], [-14, 14.1, -12.6]), box('concrete', [11.2, 1.3, 12.1], [-14, 3.2, -12.65], { tile: 1.6, faces: { bottom: 'plaster' } }), panel('stone_blocks_sand', [12.1, 3.3], [-8.44, KERB, -12.6], { turn: [0, 90, 0], tile: 1.6 }), box('stone_blocks_sand', [0.12, 3.3, 12.1], [-19.56, KERB, -12.6], { tile: 1.6 }),
    // Up the left of the main street, then up the right
    house(-21, -8.5, -31, -19.2, 14, 'facade_office', { tile: 3.6 }), house(-22, -8.5, -46, -31, 30, 'facade_curtain_wall', { tile: 4, base: 'concrete', top: null }), house(-20, -8.5, -60, -46, 11, 'facade_panel', { tile: 3.4 }), house(-24, -8.5, -78, -60, 22, 'facade_office', { tile: 3.6 }),
    house(8.5, 20.5, -18.5, -6.5, 8, 'facade_brick'), house(8.5, 21, -30.5, -18.5, 12, 'facade_panel', { tile: 3.4, base: 'brick_old' }), house(8.5, 23, -47, -30.5, 22, 'facade_office', { tile: 3.6 }), house(8.5, 22, -62, -47, 36, 'facade_curtain_wall', { tile: 4, base: 'concrete', top: null }), house(8.5, 20, -78, -62, 14, 'facade_brick'),
    house(-34, -19.8, -18, -6.5, 10, 'facade_panel', { tile: 3.4 }), house(-52, -34, -20, -6.5, 17, 'facade_office', { tile: 3.6 }), house(20.8, 36, -19, -6.5, 15, 'facade_office', { tile: 3.6 }), house(36, 54, -18, -6.5, 9, 'facade_brick'), box('facade_curtain_wall', [24, 46, 14], [0, 0, -98], { tile: 4 }), box('facade_office', [20, 30, 14], [-24, 0, -98], { tile: 3.6 }), box('facade_office', [20, 26, 14], [24, 0, -98], { tile: 3.6 }),
    // A park across the road from the shops
    ground('grass_short', 50, 34, [-35, KERB + 0.006, 26], { tile: 2, shadow: false }), ground('dirt_path', 1.8, 34, [-15, KERB + 0.012, 26], { tile: 1.4, shadow: false }),
  ])
  const traffic = rounded([[-64, -1.75], [-1.6, -1.75], [-1.6, -86], [-64, -86]], 4.5), far = rounded([[64, 1.75], [1.6, 1.75], [1.6, 40], [64, 40]], 5)
  const drives = (prop, from, more) => ({ prop, at: [0, 0, 0], path: traffic, from, pace: 5.5, ...more, play: { exact: true, move: 'drive', lights: ['tail'], ...more?.play } }), parked = (prop, x, z, turn, more) => ({ prop, at: [x, 0, z], turn: [0, turn, 0], ...more, play: { move: 'park', exact: true, ...more?.play } })
  const who = (prop, x, z, turn, play, more) => ({ ...put(prop, x, z, turn, Math.abs(x) < 5.5 || Math.abs(z) < 3.5 ? 0 : KERB), ...(play && { play }), ...more }), stroll = (prop, path, from, play) => ({ prop, at: [0, KERB, 0], path, from, play: { move: 'walk', ...play } })
  const thing = (prop, x, z, turn = 0, y = KERB, scale) => put(prop, x, z, turn, y, scale)
  const props = flat([
    market.props, thing('shop_front_melfood', -14, -6.55), thing('billboard_buzz_original', -8.3, -10.5, 90, 5.2), thing('window_stickered', -8.4, -15.2, 90, KERB + 0.6),
    thing('shop_front_cafe', 11.6, -5.63), thing('shop_front_flowers', 17.4, -5.63), thing('shop_front_books', 7.63, -22, -90), thing('shop_front_arcade', 7.63, -27.6, -90), thing('shop_front_bakery', -23, -5.63), thing('shop_front_books', -29, -5.63), thing('shop_front_bakery', 7.63, -12.4, -90), thing('shop_front_cafe', -7.63, -22.4, 90), thing('shop_front_arcade', -7.63, -28, 90),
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
    parked('car_city', 4.4, -10.3, 0, { paint: 'sky', seats: { driver: { prop: 'person_puffer', play: { move: 'get_in', after: 1.3 } } }, play: { every: 6 } }), parked('car_saloon', 4.4, -16.2, 0, { paint: 'racing' }), parked('car_family', 4.4, -22, 0, { paint: 'bronze' }), parked('car_city', 4.4, -33.6, 0, { paint: 'yellow' }), parked('car_family', -4.4, -22.4, 180, { paint: 'plum' }), parked('car_city', -4.4, -28, 180, { paint: 'orange' }), parked('car_saloon', -4.4, -39.6, 180, { paint: 'silver' }), parked('car_sports', -4.4, 16.6, 180, { paint: 'yellow' }),
    // On foot
    who('person_dress', -10.4, -4.8, 150, { move: 'relax', action: 'talk', mood: 'happy', look: [-9.6, 1.6, -4.2] }), who('person_casual', -9.6, -4.2, -60, { action: 'phone', mood: 'happy' }), stroll('person_suit', [[-30, -5.6], [-7, -5.6], [-7, -5], [-30, -5]], 17, { action: 'carry' }), stroll('person_jogger', [[6.9, -60], [6.9, -5], [6.5, -5], [6.5, -60]], 47, { move: 'jog' }), stroll('person_puffer', [[-7.2, -50], [-7.2, -19], [-6.9, -19], [-6.9, -50]], 30),
    stroll('person_tshirt', [[7.2, -50], [7.2, -7.6], [6.9, -7.6], [6.9, -50]], 31), stroll('person_dress', [[30, -3.9], [8, -3.9], [8, -4.15], [30, -4.15]], 12), who('explorer', 6.6, -4.3, -120, { action: 'point', look: [-14, 4, -6] }), who('visitor', 7.4, -4.1, -100, { look: [-14, 4, -6] }),
    { ...who('diner', 11.2, -4.75, 90, { move: 'sit', action: 'talk', mood: 'joyful', look: [12.6, 1.3, -5.1] }) }, { ...who('drinker', 12.7, -4.75, -90, { move: 'sit', action: 'drink', mood: 'happy' }) }, thing('cafe_chair', 11.2, -4.75, 90), thing('cafe_chair', 12.7, -4.75, -90), thing('cafe_parasol', 11.95, -4.75), thing('cafe_table', 9.6, -4.75), thing('cafe_chair', 9, -4.75, 80), thing('cafe_chair', 10.2, -4.7, -100), who('cat_ginger', 13.6, -4.6, -30, { look: [11.2, 1, -5.1] }),
    who('shopkeeper', 17.4, -4.8, 10, { move: 'relax', mood: 'happy', look: [14, 1.5, -2] }), thing('planter', 15.6, -5.1), thing('planter', 20.6, -5.4),
    // In the park
    who('reader', -12.4, 9.4, 160, { action: 'read' }), thing('bench_park', -12.4, 9.2, 160), who('husky', -13.6, 11, 110, { move: 'walk' }, { path: [[-13.6, 11], [-12, 12.6], [-10, 11.4], [-11.4, 10.4]] }), each([[-9.4, 8.4], [-18, 9], [-24, 12], [-11, 17], [-19, 19]], ([x, z], i) => thing(i % 2 ? 'tree_blossom' : 'tree_street', x, z, i * 50, KERB, 1.2 + (i % 3) * 0.15)), each([-8.7, -10.7, -18.6, -20.6, -22.6, -24.6], x => thing('hedge', x, 6.4)), each([7.6, 9.6], z => thing('hedge', -7.6, z + 1.4, 90)),
    // Along the kerbs
    each([-19, -25, -31, -42], z => [thing('tree_street', -6.5, z, z * 9), thing('tree_street', 6.6, z - 2, z * 7)]), each([-17, -23, -30], x => thing('tree_street', x, -4.4, x * 8)), each([[-6.2, -15.6], [6.2, -8.6], [-6.2, -34], [6.2, -27], [-6.2, 7.2], [9.6, -4.1], [-21, -4.1]], ([x, z]) => thing('street_lamp', x, z, Math.abs(x) > 8 ? 90 : 0)),
    thing('traffic_light', 6.1, -4.1, 180), thing('traffic_light', -6.1, -4.1, 90), thing('traffic_light', -6.1, 4.1, 0), thing('traffic_light', 6.1, 4.1, -90), thing('street_sign', -6.5, -4.6, 0), thing('post_box', 7.5, -5.6, -40), thing('bin', -8, -6.1), thing('bin', 8.4, -5.9), thing('hydrant', 6.3, -13), each([-12.6, -14.2, -15.8], x => thing('bollard', x, -4)), each([-12, -17.8, 11.8], z => thing('parking_meter', z > 0 ? -6 : 6, z, z > 0 ? -90 : 90)),
    thing('news_stand', -18.6, -5.7), thing('poster_stand', -11.6, -5.7, 10), thing('trolley_row', -17, -5.6, 90), thing('cash_machine', -8.1, -17.6, 90), thing('bus_stop', 24, -4.6, 0), each([[1, 2.7], [1.8, 3.2], [2.6, 2.9], [-9.4, -3.9]], ([x, z], i) => who('pigeon', x, z, i * 80, i % 2 ? { move: 'peck' } : undefined)), who('crow', -6.1, -4.1, 120, undefined, { at: [-6.1, 3.28, -4.1] }), each([0, 1], i => thing('traffic_cone', -3.0, -7.2 - i * 8.4, 0, 0)), thing('speed_bump', 1.7, -27, 0, 0), thing('speed_bump', -1.7, -27, 0, 0),
  ])
  return {
    title: 'City block', eye: [4.6, 3.3, 17], look: [-3.0, 2.1, -6], fov: 62, detail: 0.5, shadows: 2048, humps: [{ at: [0, -27], size: [7, 0.9], high: 0.07, soft: 0.35 }],
    key: { from: [0.55, 0.75, 0.62], color: '#fff0c8', power: 1.55 }, ambient: '#a9d6f7', fill: 0.5, sky: under('skybox_fair', [0.55, 0.75, 0.62], '#2f86e0', '#d6eefc'), fog: { color: '#d6eefc', reach: 120 },
    lamps: market.lamps.concat([lamp([11.6, 2.6, -6.2], '#fbe08a', 0.5, 2)]), sprites: [], parts, props,
  }
}
// The supermarket, taken to where it stands in town
export const moveTo = ([x, y, z], { parts, props, lamps }) => {
  const to = ([a, b, c]) => [a + x, b + y, c + z]
  return {
    parts: parts.map(p => ({ ...p, at: to(p.at) })), lamps: lamps.map(l => ({ ...l, at: to(l.at), power: l.power * 1.6 })),
    props: props.map(s => ({ ...s, at: to(s.at), ...(s.play && { play: { ...s.play, ...(Array.isArray(s.play.look) && { look: to(s.play.look) }) } }), ...(s.path && { path: s.path.map(([a, c]) => [a + x, c + z]) }) })),
  }
}
