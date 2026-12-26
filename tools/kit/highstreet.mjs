// The rest of the town, along one long street: places to learn, to bank, to eat and to have a car mended. Where the city block
// repeats a building it swaps the shops inside, and so does this one. Everyone keeps left
import { range } from '../pixels.mjs'
import { box, panel, each, ground } from '../prop-lib.mjs'
import { flat, put } from './site.mjs'

const KERB = 0.14

export function highstreet() {
  const stands = (name, x, z, turn = 0, more) => ({ place: `building_${name}`, at: [x, KERB, z], ...(turn && { turn: [0, turn, 0] }), ...more })
  const thing = (prop, x, z, turn = 0, y = KERB, more) => put(prop, x, z, turn, y, more), who = (prop, x, z, turn, play, more) => ({ ...put(prop, x, z, turn, Math.abs(z) < 4 ? 0 : KERB), play, ...more })
  const stroll = (prop, path, from, play, bag) => ({ prop, at: [0, KERB, 0], path, from, play: { move: 'walk', ...play }, ...(bag && { wear: { carrier_bakery: `carrier_${bag}` } }) })
  const across = (texture, long, wide, x, y, z) => panel(texture, [wide, long], [x + long / 2, y, z], { turn: [-90, 90, 0], tile: 2, shadow: false })
  const parked = (prop, x, z, turn, more) => ({ prop, at: [x, 0, z], turn: [0, turn, 0], ...more, play: { move: 'park', exact: true, ...more?.play } })
  const drives = (prop, way, from, more) => ({ prop, at: [0, 0, 0], path: way, from, pace: 5.5, ...more, play: { exact: true, move: 'drive', lights: ['tail'] } })
  const loop = [[-70, -1.8], [70, -1.8], [76, 0], [70, 1.8], [-70, 1.8], [-76, 0]].reverse()
  const north = -8, south = 8
  return {
    title: 'High street', eye: [9.4, 3.1, 4.4], look: [-8, 2.7, -6.4], fov: 66, detail: 0.5, shadows: 2048, hour: 14, humps: [],
    key: { from: [0.5, 0.82, 0.55], color: '#fff0c8', power: 1.55 }, ambient: '#a9d6f7', fill: 0.5, sky: { zenith: '#2f86e0', horizon: '#d6eefc', cubes: [['skybox_fair', 1]] }, fog: { color: '#d6eefc', reach: 130 }, lamps: [], sprites: [],
    parts: flat([
      ground('asphalt', 170, 120, [0, 0, 0], { tile: 2, shadow: false }), across('road_line', 170, 2, -85, 0.004, 0),
      each([-1, 1], s => [box('paving_stone', [170, KERB, 50], [0, 0, s * 29.5], { tile: 1.2, shadow: false }), box('kerb', [170, KERB + 0.01, 0.2], [0, 0, s * 4.6], { along: 'x', shadow: false })]),
      each([4], x => across('road_crossing', 2.6, 9, x - 1.3, 0.006, 0)), ground('grass_short', 60, 26, [-20, KERB + 0.006, 46], { tile: 2, shadow: false }),
      each([[-60, -44, 26, 22], [-26, -50, 24, 30], [10, -52, 26, 18], [46, -44, 22, 26]], ([x, z, w, high], i) => box(['facade_office', 'facade_panel', 'facade_brick', 'facade_curtain_wall'][i], [w, high, 16], [x, 0, z], { tile: 3.5, when: 'dark' })),
    ]),
    props: flat([
      // The side in the sun
      stands('pub', -31, north), stands('cornershop', -20.6, north), stands('parade', -6.2, north, 0, { swap: { shop_barber: 'shop_computers' } }), stands('bank', 10.4, north), stands('studios', 22.8, north), stands('corner', 35.4, north, 0, { wear: { brick_red: 'brick_old' }, swap: { shop_cafe: 'shop_electronics', shop_flowers: 'shop_repair' } }), stands('bakery', 45.6, north, 0, { wear: { brick_white: 'stucco' }, swap: { shop_bakery: 'shop_boutique' } }), stands('superstore', 55.4, north),
      stands('terrace', -41, north, 0, { wear: { brick_old: 'brick_red' } }), stands('terrace', -46.8, north), stands('terrace', -52.6, north, 0, { wear: { brick_old: 'stucco', door_green: 'door_red' } }),
      // And the other
      stands('garage', -35, south, 180), stands('dealership', -14.4, 17.2, 180), stands('school', 30, 23, 180), stands('bakery', 5, south, 180, { wear: { brick_white: 'brick_old', roof_slate: 'roof_tiles_red' }, swap: { shop_bakery: 'shop_dentist' } }),
      // Along the kerbs
      each([-36.4, -15.4, 17, 29.2, 42], x => thing('tree_street', x, -5.6, x * 9)), each([-25.6, 17, 41], x => thing('tree_street', x, 5.8, x * 7)), each([-24, -9, 7, 19.6, 33], x => thing('street_lamp', x, -5.2, 90)), each([-28, -3, 15], x => thing('street_lamp', x, 5.2, -90)), thing('post_box', -13.2, -5.6), thing('bin', -2.4, -5.5), thing('bus_stop', 16, -5.6), thing('bench_park', 0.6, -5.7), thing('bollard', 2.2, -4.9), thing('bollard', 5.8, -4.9), thing('bicycle_stand', 21, -5.8, 90), thing('cafe_table', -8, -6.8),
      parked('car_city', -7, -3.5, 90, { paint: 'teal' }), parked('car_saloon', -14, -3.5, 90, { paint: 'cream' }), parked('car_family', 14, -3.5, 90, { paint: 'racing' }), parked('car_taxi', 20, 3.5, -90), parked('car_sports', 27, -3.5, 90, { paint: 'red' }),
      drives('car_family', loop, 205, { paint: 'sky', seats: { driver: 'person_dress' } }), drives('truck_box', loop, 40, { seats: { driver: 'worker' } }), drives('car_city', loop, 250, { paint: 'pink', seats: { driver: 'person_flannel' } }),
      // Out with their shopping
      stroll('shopper', [[12, -6.9], [-24, -6.9], [-24, -6.4], [12, -6.4]], 8, { action: 'carry' }, 'books'), stroll('shopper_tweed', [[-24, -6], [16, -6], [16, -6.5], [-24, -6.5]], 26, { action: 'carry' }), stroll('shopper', [[40, -6.6], [4, -6.6], [4, -6.2], [40, -6.2]], 24, { action: 'carry' }, 'boutique'), stroll('person_puffer', [[4, -5], [4, 5], [4.6, 5], [4.6, -5]], 5), stroll('shopper_tweed', [[9, 6.6], [26, 6.6], [26, 7], [9, 7]], 4, { action: 'carry' }, 'pharmacy'),
      who('person_casual', 0.2, -5.7, 0, { move: 'sit', action: 'phone' }), who('person_suit', 10.2, -6.4, 160, { move: 'relax', action: 'phone' }), who('pupil', 8.4, -6.1, 60, { move: 'walk' }, { path: [[8, -6], [2.4, -6], [2.4, -5.6], [8, -5.6]], from: 1 }), who('pupil_pigtails', 7.6, -5.8, 60, { move: 'walk' }, { path: [[7.4, -5.8], [1.8, -5.8], [1.8, -5.4], [7.4, -5.4]], from: 1 }), who('dog_collie', -1, -5.5, 60, { move: 'sit_idle' }),
      each([[6.4, -4.9], [6.9, -5.2], [-4, -5.1]], ([x, z], i) => who('pigeon', x, z, i * 90, i % 2 ? { move: 'peck' } : undefined)), each(range(0, 3), i => thing('planter', -10.6 + i * 4.2, -5.3)),
    ]),
  }
}
