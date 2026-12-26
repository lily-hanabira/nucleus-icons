// Whole buildings, each a place of its own that can be set down in another place. A building has its front in line with z 0,
// facing +z, and goes back from there. Walls have real holes with windows in them and rooms behind. The shops on their ground
// floors are in premises.mjs, and banks, schools and the like in civic.mjs
import { range } from '../pixels.mjs'
import { box, panel, each } from '../prop-lib.mjs'
import { STOREY, along, alone, builder, escape, flat, gable, home, inside, left, pier, pipe, put, rear, right, roof, seen, up } from './site.mjs'
import { premises } from './premises.mjs'
import { civic } from './civic.mjs'

export function buildings(props) {
  const places = {}, build = builder(places)
  premises(places, props)

  // Red brick on a corner, with two shops under three floors of flats
  {
    const w = 12.4, d = 9, on = 3.6, n = 3, cols = along(4, 3.04), kinds = ['window_sash', 'window_boxed', 'window_sash_open', 'window_sash']
    build('corner', 'Corner flats over shops', {
      w, d, on, storeys: n, wall: 'brick_red', cornice: 'trim_dentil',
      sides: [{ w, from: 3.46, rows: up(on, n, k => cols.map((x, i) => ((i + k) % 4 === 1 && k ? [x, 'balcony_iron', home(i + k * 3)] : [x, kinds[(i * 3 + k) % 4], home(i + k * 3)]))) }, { ...right(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, kinds[(i + k) % 4], home(i + k)])) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_sash', home(k + 1)]]) },
        { ...rear(w, d), rows: [[0, [[-4.4, 'door_back'], [-1.4, 'window_barred', 'room_drawn'], [1.4, 'door_back'], [4.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-4.4, 'window_sash', home(k + 4)], [-2.2, 'window_bathroom', 'room_drawn'], [1.2, 'door_fire'], [4.4, 'window_casement', home(k + 2)]])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_red'), each([-6.1, 1.2, 6.1], x => pier(x, 3.5, 'stone_blocks_sand')), box('concrete', [w + 0.1, 0.16, 0.4], [0, 3.46, -0.08], { tile: 0.8 })],
      props: [inside('shop_cafe', -2.4), inside('shop_flowers', 3.6), pipe(-6, 0, n, on), pipe(5.9, -d, n, on, 180), escape(-1.2, -d, n, on), put('air_conditioner', -5.6, -d, 180, 3), put('extractor', 5.6, -d, 180, 2.6), put('roof_plant', -2, -5, 0, on + n * STOREY + 0.4), put('satellite_dish', 4.6, 0, 0, on + STOREY * 2.2), put('chimney', 4.6, -4.4, 90, on + n * STOREY + 0.3), put('air_conditioner', w / 2, -6.6, 90, on + STOREY + 0.2)],
    })
  }
  // Old and pale, with shutters
  {
    const w = 12.4, d = 9, on = 3.6, n = 2, cols = along(4, 3.04)
    build('arcade', 'Shuttered flats over shops', {
      w, d, on, storeys: n, wall: 'stucco', cornice: 'trim_egg_dart',
      sides: [{ w, from: 3.46, rows: up(on, n, k => cols.map((x, i) => [x, k ? 'window_shutters' : i % 3 ? 'window_tall' : 'balcony_iron', home(i * 2 + k)])) }, { ...right(w, d), rows: up(on, n, k => [[-2, 'window_shutters', home(k)]]) }, { ...left(w, d), rows: up(on, n, k => [[2, 'window_shutters', home(k + 3)]]) }, { ...rear(w, d), rows: [[0, [[-4, 'door_back'], [4, 'door_back'], [0.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => along(3, 3.8).map((x, i) => [x, i % 2 ? 'window_casement' : 'window_sash', home(i + k)]))] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.2, 'roof_tiles_red', 'stucco'), each([-6.1, -1.2, 6.1], x => pier(x, 3.5, 'stucco')), box('trim_greek_key', [w + 0.1, 0.2, 0.36], [0, 3.46, -0.06])],
      props: [inside('shop_books', -3.6), inside('shop_arcade', 2.4), pipe(6, 0, n, on), put('chimney', -3.6, -6.2, 0, on + n * STOREY + 1.2), put('satellite_dish', -5.6, 0, 0, on + 4.6), put('meter_box', 2.4, -d, 180, 1), put('air_conditioner', -2, -d, 180, 3)],
    })
  }
  // One shop wide
  {
    const w = 6.4, d = 8.4, on = 3.6, n = 2
    build('bakery', 'Bakery with rooms above', {
      w, d, on, storeys: n, wall: 'brick_white',
      sides: [{ w, from: 3.46, rows: up(on, n, k => (k ? along(2, 2.9).map((x, i) => [x, 'window_casement', home(i + 5)]) : [[-1.45, 'window_bay', 'room_living'], [1.45, 'window_sash', 'room_kitchen']])) }, { ...right(w, d), rows: up(on, n, k => [[1.6, 'window_sash', home(k + 2)]]) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_bathroom', 'room_drawn']]) }, { ...rear(w, d), rows: [[0, [[-1.6, 'door_back'], [1.5, 'window_barred', 'room_drawn']]], ...up(on, n, k => along(2, 2.9).map((x, i) => [x, 'window_sash_open', home(i + k * 2)]))] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.4, 'roof_slate', 'brick_white'), each([-3.1, 3.1], x => pier(x, 3.5, 'brick_white'))], props: [inside('shop_bakery', 0), pipe(-3, 0, n, on), put('chimney', 2.3, -4.2, 90, on + n * STOREY + 2), put('extractor', -2.5, -d, 180, 2.4)],
    })
  }
  // A house in a row, with its steps in front and its yard behind
  {
    const w = 5.8, d = 8.4, on = 3.4, n = 2, end = -d - 5
    build('terrace', 'Town house with a back yard', {
      w, d, on, storeys: n, wall: 'brick_old', cornice: 'trim_dentil', eye: [5, 2, 11], look: [-0.4, 3.6, -1],
      sides: [{ w, rows: [[0, [[1.7, 'door_front', null], [-1.25, 'window_bay', 'room_living']]], ...up(on, n, k => along(2, 2.9).map((x, i) => [x, k ? 'window_sash' : 'window_tall', home(i * 2 + k + 2)]))] }, { ...right(w, d) }, { ...left(w, d) }, { ...rear(w, d), rows: [[0, [[-1.6, 'door_back'], [1.3, 'window_casement', 'room_kitchen']]], ...up(on, n, k => [[-1.45, 'window_sash', home(k + 5)], [1.2, 'window_bathroom', 'room_drawn']])] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.2, 'roof_slate', 'brick_old'), panel('grass_short', [w - 0.2, 3.2], [0, 0.008, end + 3.3], { turn: [-90, 0, 0], tile: 1.4, shadow: false }), panel('paving_stone', [w - 0.2, 1.9], [0, 0.008, -d], { turn: [-90, 0, 0], tile: 1, shadow: false })],
      props: [put('railings', -1.6, 1.15), put('railings', 2.86, 0.16, 90, 0, { scale: 0.5 }), pipe(-2.75, 0, n, on), put('chimney', 2.1, -4.2, 90, on + n * STOREY + 1.8), range(0, 2).flatMap(i => [put('fence_boards', -2.86, -d - 1.1 - i * 2, 90), put('fence_boards', 2.86, -d - 1.1 - i * 2, 90)]), put('fence_boards', -1.8, end), put('fence_broken', 0.25, end), put('fence_boards', 2.2, end, 0, 0, { scale: 0.7 }), put('bin_wheelie_black', -2.3, -d - 0.5, 180), put('bin_wheelie_green', -1.6, -d - 0.5, 176), put('laundry_line', 0.6, end + 1.7, 0), put('hedge', 2.4, end + 1.6, 90, 0, { scale: 0.7 }), put('satellite_dish', 2.4, -d, 180, 6)],
    })
  }
  // Concrete, with a balcony for nearly everyone
  {
    const w = 15.4, d = 9.6, on = 3.6, n = 5, cols = along(5, 3), kinds = ['balcony_washing', 'window_casement', 'balcony_glass', 'window_casement', 'balcony_washing']
    build('flats', 'Block of flats', {
      w, d, on, storeys: n, wall: 'concrete_board', eye: [9.5, 1.8, 17],
      sides: [{ w, rows: [[0, [[0, 'door_lobby', 'lobby_flats'], [-6, 'window_barred', 'room_drawn'], [-3.6, 'window_barred', 'room_drawn'], [3.8, 'window_casement', 'room_study'], [6.2, 'window_bathroom', 'room_drawn']]], ...up(on, n, k => cols.map((x, i) => [x, kinds[i], home(i * 2 + k * 3)]))] }, { ...right(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, 'window_casement', home(i + k)])) }, { ...left(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, 'window_casement', home(i + k + 3)])) },
        { ...rear(w, d), rows: [[0, [[-5, 'door_back'], [0, 'door_back'], [5, 'window_barred', 'room_drawn']]], ...up(on, n, k => cols.map((x, i) => [x, i === 2 ? 'window_bathroom' : 'window_casement', home(i + k * 2)]))] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'concrete_board', { high: 0.5 }), each(range(0, n + 1), k => box('paint_white', [w + 0.06, 0.18, 0.06], [0, on - 0.2 + k * STOREY, 0.02], { tile: 1 }))],
      props: [put('roof_stairs', -3, -5, 0, on + n * STOREY + 0.4), put('roof_tank', 3.6, -5.6, 0, on + n * STOREY + 0.4), put('satellite_dish', -1.4, 0, 0, on + 5.4), put('satellite_dish', 4.6, 0, 0, on + 8.6), put('meter_box', -5, 0, 0, 1), each([-6.4, -5.7, 5.6], (x, i) => put(`bin_wheelie_${['black', 'blue', 'green'][i]}`, x, 0.5, i * 4)), put('bicycle_stand', 3.6, 1.2, 90)],
    })
  }
  // Offices behind brick, with someone to ask in the hall
  {
    const w = 14.8, d = 10, on = 4, n = 5, cols = along(4, 3.6)
    build('office', 'Offices with a reception', {
      w, d, on, storeys: n, wall: 'brick_brown', cornice: 'trim_greek_key', eye: [8, 1.8, 16],
      sides: [{ w, rows: [[0, [[0, 'door_lobby', 'lobby_office'], [-5.6, 'window_office', 'room_office'], [5.6, 'window_office', 'room_meeting']]], ...up(on, n, k => cols.map((x, i) => [x, 'window_office', (i + k * 3) % 5 === 2 ? 'room_meeting' : 'room_office']))] }, ...[right, left].map(f => ({ ...f(w, d), rows: up(on, n, () => along(2, 4).map(x => [x, 'window_office', 'room_drawn'])) })), { ...rear(w, d), rows: [[0, [[-4.6, 'door_loading'], [2, 'door_back'], [5.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-5, 'window_office', 'room_drawn'], [-1.6, 'window_office', 'room_drawn'], [1.9, 'door_fire'], [5.4, 'window_office', 'room_drawn']])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_brown'), box('stone_blocks_sand', [w + 0.08, 0.3, 0.12], [0, on - 0.35, 0], { tile: 1 }), each([-7.2, -3.9, 3.9, 7.2], x => box('stone_blocks_sand', [0.5, on - 0.35, 0.12], [x, 0, 0.02], { tile: 1 }))],
      props: [put('roof_plant', -3, -5, 0, on + n * STOREY + 0.4), put('roof_plant', 2.4, -6, 90, on + n * STOREY + 0.4), put('roof_stairs', 5, -5, 0, on + n * STOREY + 0.4), escape(-1.9, -d, n, on), each([-6.2, -4.6], (x, i) => put('air_conditioner', x, -d, 180, on + i * STOREY - 0.8)), put('planter', -2.9, 0.7), put('planter', 2.9, 0.7), put('security_camera', 2.4, 0.1, 0, 3)],
    })
  }
  // Glass from the pavement to the sky. One sees the floors, the lamps and the desks on them
  {
    const w = 15, d = 15, on = 4.2, n = 12, rise = 3.4, high = on + n * rise, floors = range(0, n + 1).map(k => (k ? on + (k - 1) * rise : 0))
    const faces = [[0, 0, 0], [w / 2, -d / 2, 90], [0, -d, 180], [-w / 2, -d / 2, -90]], R = k => ({ room: `floor_${k}` })
    places.building_tower = seen('Glass tower', 'building', [12, 1.8, 24], [0, 14, -4], {
      lamps: floors.map((y, k) => ({ at: [0, y + (k ? 3 : 3.8), -3.4], color: k ? '#eef4ff' : '#fdf5d9', power: 1.7, reach: 5.5, when: k ? 'office' : 'always', ...R(k) })),
      parts: flat([
        alone(90, 90), floors.map((y, k) => {
          const h = k ? rise : on, top = y + h, when = k ? 'office' : 'always'
          return [
            box('concrete', [w - 0.1, 0.3, d - 0.1], [0, top - 0.3, -d / 2], { tile: 1.2, faces: { bottom: null } }), faces.map(([x, z, turn]) => [panel('window_tower', [w, h - 0.5], [x, y + 0.2, z], { turn: [0, turn, 0], tile: 3.4, double: true, shadow: false }), panel('metal_plate_dark', [w, 0.5], [x, top - 0.3, z], { turn: [0, turn, 0], tile: 1.2 })]),
            [panel(k ? 'carpet_office' : 'marble', [w - 0.2, d - 0.2], [0, y + 0.01, -0.1], { turn: [-90, 0, 0], tile: 1.4, shadow: false }), panel('plaster', [w - 0.2, d - 0.2], [0, top - 0.31, 0.1 - d], { turn: [90, 0, 0], tile: 1.4, shadow: false }), box(k ? 'paint_white' : 'panel_walnut', [6, h - 0.32, 6], [0, y, -d / 2 - 1], { tile: 1.4 }), each([-5, -1.7, 1.7, 5], x => panel('light_panel', [0.7, 1.6], [x, top - 0.32, -3.4], { turn: [90, 0, 0], shadow: false, when })), each([-5.6, 5.6], x => each([-6.4, -11], z => panel('light_panel', [0.7, 1.6], [x, top - 0.32, z], { turn: [90, 0, 0], shadow: false, when }))),
              k && each([-5.4, -2, 2, 5.4].filter((_, i) => (i + k) % 4), x => [box('laminate_oak', [1.6, 0.05, 0.8], [x, y + 0.72, -2.2], { tile: 1 }), box('plastic_grey', [1.5, 0.7, 0.06], [x, y, -2], { tile: 0.8 }), box('plastic_black', [0.6, 0.36, 0.04], [x, y + 0.84, -2.2], { faces: { back: 'screen_chart' } }), box('denim', [0.46, 0.9, 0.1], [x, y + 0.2, -3.1], { tile: 0.5 })])].flat(9).filter(Boolean).map(p => ({ ...p, ...R(k) })),
          ]
        }), faces.map(([x, z, turn]) => along(6, 2.95).map(u => box('aluminium', [0.1, high, 0.16], [x + u * Math.cos(turn / 57.2958), 0, z - u * Math.sin(turn / 57.2958)], { turn: [0, turn, 0], tile: 1.2 }))), roof(w, d, high, 'metal_plate_dark', { high: 1.1, rim: 'aluminium' }),
      ]),
      props: [put('door_lobby', 0, 0.22), put('roof_plant', -3, -6, 0, high + 0.1), put('roof_plant', 3, -8, 90, high + 0.1), put('sofa', -4.6, -2.4, 180, 0.02, R(0)), put('planter', 4.8, -1.8, 0, 0.02, R(0)), put('planter', -6.4, -1.6, 90, 0.02, R(0)), put('table_low', -4.6, -3.6, 0, 0.02, R(0))],
    })
  }
  // The supermarket, whole, with flats on top and its deliveries round the back
  {
    const w = 11.8, d = 12.8, on = 4.9, n = 3, cols = along(4, 2.94)
    build('market', 'Supermarket with flats above', {
      w, d, on, storeys: n, wall: 'brick_brown', cornice: 'trim_dentil',
      sides: [{ w, from: 4.6, rows: up(on, n, k => cols.map((x, i) => [x, ['window_sash', 'balcony_iron', 'window_casement', 'window_boxed'][(i + k * 2) % 4], home(i * 3 + k)])) }, { ...right(w, d), rows: up(on, n, k => along(3, 4).map((x, i) => [x, i === 1 ? 'balcony_glass' : 'window_casement', home(i + k * 2)])) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_sash', home(k)]]) }, { ...rear(w, d), rows: [[0, [[-3.4, 'door_loading'], [0.6, 'door_back'], [4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-4.2, 'window_casement', home(k + 1)], [-1.4, 'window_bathroom', 'room_drawn'], [1, 'window_sash', home(k + 5)], [4.2, 'door_fire']])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_brown'), each([-5.75, 5.75], x => pier(x, 4.62, 'stone_blocks_sand', 0.3))],
      props: [inside('supermarket', 0, 0.02, -6.5, { room: true, bright: 2 }), put('shop_front_melfood', 0, -0.06), escape(-4.2, -d, n, on), pipe(5.7, -d, n, on, 180), each([-1.2, -2.4], (x, i) => put('air_conditioner', x - 1, -d, 180, 2.6)), put('extractor', -2.3, -d, 180, 3.2), put('roof_plant', -2.6, -6, 0, on + n * STOREY + 0.4), put('roof_tank', 3, -8, 0, on + n * STOREY + 0.4), put('window_stickered', w / 2 + 0.05, -3.4, 90, 0.6), put('billboard_buzz_original', w / 2 + 0.1, -9, 90, 0.4)],
    })
  }
  // The computer superstore, with offices over it where somebody writes the prices
  {
    const w = 12.4, d = 12.8, on = 3.6, n = 2, cols = along(4, 2.94)
    build('superstore', 'Computer superstore with offices above', {
      w, d, on, storeys: n, wall: 'brick_white', cornice: 'trim_dentil',
      sides: [{ w, from: 3.46, rows: up(on, n, k => cols.map((x, i) => [x, 'window_office', home(i * 2 + k + 3)])) }, { ...right(w, d), rows: up(on, n, k => along(4, 3).map((x, i) => [x, 'window_office', home(i + k * 2 + 1)])) }, { ...left(w, d), rows: up(on, n, k => along(4, 3).map((x, i) => [x, 'window_office', home(i * 3 + k)])) }, { ...rear(w, d), rows: [[0, [[-3.4, 'door_loading'], [0.6, 'door_back'], [4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-4, 'window_casement', home(k + 1)], [0, 'door_fire'], [4, 'window_casement', home(k + 2)]])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_white'), each([-6.05, 6.05], x => pier(x, 3.5, 'concrete_board', 0.3))],
      props: [inside('shop_superstore', 0), escape(0, -d, n, on), pipe(6, -d, n, on, 180), put('air_conditioner', 2.4, -d, 180, 2.8), put('air_conditioner', -5.4, -d, 180, 3), put('roof_plant', -2.6, -6, 0, on + n * STOREY + 0.4), put('satellite_dish', 4, -3, 0, on + n * STOREY + 0.4)],
    })
  }
  // Where things are kept before they are sold
  {
    const w = 13, d = 9, on = 4, n = 1
    build('warehouse', 'Warehouse', {
      w, d, on, storeys: n, wall: 'brick_old', eye: [6, 1.8, 11], look: [-0.5, 2.6, -1],
      sides: [{ w, rows: [[0, [[-3.8, 'door_loading'], [0.2, 'door_loading'], [3.4, 'door_back'], [5.2, 'window_barred', 'room_drawn']]], [on, along(5, 2.5).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...right(w, d), rows: [[on, along(3, 2.6).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...left(w, d), rows: [[on, along(3, 2.6).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...rear(w, d), rows: [[on, along(4, 2.8).map(x => [x, 'window_barred', 'room_drawn'])]] }],
      parts: [gable(w, d, on + STOREY + 0.3, 1.8, 'metal_corrugated', 'brick_old')], props: [pipe(6.3, 0, n, on), put('extractor', 6, 0, 0, 2.6), put('gas_bottles', 4.4, 0.4), put('pallet_stocked', -5.8, 0.9, 12), put('cardboard_stack', 2, 0.6, 20), put('roll_cage', -1.8, 0.6)],
    })
  }
  civic(places)
  return places
}
