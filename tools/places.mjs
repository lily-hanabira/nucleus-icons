// Whole interiors and streets put together from the kit. Writes src/places.json
// eye and look are the first view. key is the one light that casts shadows, lamps light what is near them
import { readFileSync } from 'node:fs'
import { wired } from '../scripts/lib/mesh.js'
import { range } from './pixels.mjs'
import { box, panel, lathe, tube, each, room, ground, hull, writeRecipes } from './prop-lib.mjs'
import { buildings } from './kit/buildings.mjs'
import { downtown } from './kit/downtown.mjs'
import { highstreet } from './kit/highstreet.mjs'
import { musicRoom } from './kit/music.mjs'
import { networkRoom } from './kit/network.mjs'
import { computerRoom } from './kit/workshop.mjs'

const props = JSON.parse(readFileSync(new URL('../src/props.json', import.meta.url)))
const put = (prop, x, z, turn = 0, y = 0, scale) => ({ prop, at: [x, y, z], ...(turn && { turn: [0, turn, 0] }), ...(scale && { scale }) })
const lamp = (at, color, power, reach, flicker) => ({ at, color, power, reach, ...(flicker && { flicker }) })
const glow = (sprite, at, size, alpha) => ({ sprite, at, size, ...(alpha && { alpha }) })
// A sky over the land, turned so that its sun stands where the key light comes from
const under = (cube, [x, , z], zenith, horizon) => ({ zenith, horizon, cubes: [[cube, 1]], turn: Math.round((Math.atan2(-z, x) * 180) / Math.PI) })
// A half round ceiling running away from the viewer
const vault = (texture, r, y, length, extra) => lathe(texture, [[r, 0], [r, length]], [0, y, length / 2], { arc: 180, turn: [-90, 0, 0], open: 'both', inside: true, sides: 14, shadow: false, ...extra })
const flat = list => list.flat(9)

const places = {
  street: {
    title: 'City street', hour: 14.5, eye: [-1.6, 1.7, 9], look: [1.2, 2.5, -8], fov: 68,
    key: { from: [-0.5, 0.75, 0.6], color: '#fbe08a', power: 1.5 }, ambient: '#9ad3fa', fill: 0.5, sky: under('skybox_fair', [-0.5, 0.75, 0.6], '#2f86e0', '#d6eefc'), fog: { color: '#d6eefc', reach: 70 },
    lamps: [lamp([-4.2, 2.4, -1.4], '#fbe08a', 0.7, 2)],
    sprites: [],
    parts: flat([
      ground('road_line', 2, 60, [0, 0, -18], { tile: 2, shadow: false }), each([-2, 2], x => ground('asphalt', 2, 60, [x, 0, -18], { tile: 2, shadow: false })), ground('road_crossing', 6, 2.4, [0, 0.005, 1], { tile: 2 }),
      each([-1, 1], s => [box('paving_stone', [2.6, 0.14, 60], [s * 4.4, 0, -18]), box('kerb', [0.2, 0.16, 60], [s * 3.05, 0, -18], { along: 'z' })]),
      ground('manhole', 0.7, 0.7, [1.6, 0.006, 3.4]), ground('gutter_grate', 0.5, 0.5, [-2.7, 0.006, -1]),
      // Left: a shop under flats, then offices
      box('facade_brick', [5, 8, 7], [-8.2, 3.2, -2], { tile: 3.2 }), box('stone_blocks_sand', [5, 3.2, 7], [-8.2, 0, -2]), panel('shopfront', [3.4, 2.5], [-5.68, 0.2, -1.2], { turn: [0, 90, 0] }), panel('door_glazed', [1, 2.2], [-5.68, 0.14, -4], { turn: [0, 90, 0] }),
      box('awning', [3.6, 0.06, 1.3], [-5.1, 2.72, -1.2], { turn: [0, 90, 0], fit: 'face', repeat: [3, 1] }), box('sign_shop', [1.6, 0.7, 0.1], [-5.6, 3, -4], { turn: [0, 90, 0] }), box('trim_dentil', [5.2, 0.5, 7.2], [-8.2, 11.2, -2]),
      box('facade_office', [6, 17, 9], [-8.8, 0, -11], { tile: 3.6 }), box('facade_curtain_wall', [7, 26, 10], [-9.4, 0, -22], { tile: 4 }),
      // Right: workshop, flats, tower
      box('brick_old', [5, 4.2, 7], [8.2, 0, 0]), panel('door_roller', [3, 2.8], [5.68, 0.1, 0.4], { turn: [0, -90, 0] }), panel('graffiti', [2, 1.6], [5.67, 0.3, -2.3], { turn: [0, -90, 0] }), box('girder_green', [0.2, 0.3, 7], [5.6, 3, 0]), box('concrete', [5.2, 0.3, 7.2], [8.2, 4.2, 0]),
      box('facade_panel', [6, 12, 8], [8.8, 0, -8.5], { tile: 3.4 }), box('facade_office', [8, 21, 10], [9.8, 0, -19], { tile: 3.6 }), box('facade_brick', [20, 12, 6], [0, 0, -50], { tile: 3.2 }),
    ]),
    props: [put('car_city', 1.9, -3.4, 180), put('car_saloon', -1.7, -14), put('street_lamp', -3.5, -3), put('street_lamp', 3.5, -8), put('street_lamp', -3.5, -14), put('bin', -3.7, 0.4, 0, 0.14), put('hydrant', 3.7, 1.6, 0, 0.14), put('traffic_light', 3.5, 2.6, 0, 0.14), put('bench_park', 4.4, -5.6, -90, 0.14), put('traffic_cone', 3.9, -0.6, 0, 0.14), put('barrier', 4.6, -2, 70, 0.14),
      put('person_suit', -0.5, 1.1, 90), put('person_tshirt', -4.1, 1.8, 8, 0.14), put('person_flannel', -4.5, -2.4, 30, 0.14), put('dog', -3.9, -2, 60, 0.14), put('person_dress', 3.6, -2.9, -40, 0.14), put('person_casual', 4.3, 1.8, -50, 0.14), put('person_puffer', 4.2, -10, -10, 0.14), put('worker', 4.9, -1.2, -70, 0.14), put('reader', 4.4, -5.6, -90, 0.14),
      put('cat_black', -5.1, 0.9, 60, 0.14), put('pigeon', 2.5, 3.2, -60), put('pigeon', 2.1, 2.7, 20), put('pigeon', 2.8, 2.5, 150), put('pigeon', -3.2, 3.4, 100, 0.16), put('crow', 4.4, -0.2, -30, 4.5), put('newspaper', 3.4, 3, 30, 0.14)],
  },

  home: {
    title: 'Modern home', eye: [2.5, 1.65, 3.6], look: [-0.5, 0.95, -1.2], fov: 66,
    key: { from: [-0.45, 0.8, 0.75], color: '#fdf5d9', power: 0.8 }, ambient: '#d9c9f5', fill: 0.34, lamps: [lamp([-2.5, 1.5, -1.9], '#fbe08a', 1.2, 1.3), lamp([1.6, 1.2, -1.95], '#fbe08a', 0.8, 0.9), lamp([0, 2.3, 0.6], '#fdf5d9', 0.7, 2.6)],
    sprites: [glow('glow_warm', [-2.5, 1.5, -1.75], 1.5, 0.4)],
    parts: flat([
      room(6.4, 2.6, 5, { floor: 'laminate_oak', wall: 'paint_white', ceiling: 'plaster', floorTile: 1.4 }), panel('wallpaper_retro', [6.4, 2.6], [0, 0, -2.49], { tile: 0.9, shadow: false }),
      box('wood_maple', [6.4, 0.1, 0.03], [0, 0, -2.48]), ground('carpet_ornate', 2.6, 1.9, [-0.5, 0.01, 0.1]),
      panel('painting_landscape', [0.9, 0.66], [-0.5, 1.5, -2.46]), panel('clock_face', [0.36, 0.36], [0.5, 1.75, -2.46]), panel('poster', [0.6, 0.85], [1.55, 1.45, -2.46]), panel('switch_panel', [0.1, 0.1], [2.5, 1.2, -2.46]),
    ]),
    props: [put('sofa', -0.5, -1.95), put('armchair', -2.2, 0.5, 80), put('table_low', -0.5, -0.3, 0, 0, 0.9), put('lamp_floor', -2.5, -1.95), put('bookcase', 2.5, -2.2), put('drawers', 1.5, -2.2, 0, 0, 0.9), put('lamp_table', 1.6, -2.15, 0, 0.83), put('window_ledge', -3.16, 0.2, 90, 0.8), put('fruit_bowl', -0.3, -0.35, 20, 0.33), put('mug', -0.85, -0.15, 120, 0.33), put('speaker', 0.85, -2.2, 0, 0, 0.8),
      put('reader', -2.13, 0.51, 80), put('cat_ginger_asleep', 0, -1.8, -20, 0.5), put('slippers', -1.2, 1.05, 160), put('teapot', -0.55, -0.2, 30, 0.33), put('book_open', -0.1, -0.1, 15, 0.33, 0.8), put('fish_bowl', 1.3, -2.1, 0, 0.83, 0.8), put('flowers_vase', 0.85, -2.2, 0, 0.82), put('coat_stand', 2.85, -0.9, -60), put('dog_asleep', 0.95, 0.6, 40), put('pet_bowl', 1.9, -0.6), put('person_casual', 1.35, -1.2, -30), put('backpack', 2.5, 0.9, -70), put('boots', 2.2, -1.35, -20)],
  },

  ...musicRoom({ put, lamp, glow }),
  ...networkRoom({ put, lamp }),
  ...computerRoom({ put, lamp, glow }),

  supermarket: {
    title: 'Small supermarket', eye: [-3.7, 1.85, 6.3], look: [0.7, 0.95, -1.6], fov: 70, detail: 0.5,
    key: { from: [-0.35, 1, 0.5], color: '#ffffff', power: 0.75 }, ambient: '#dfe8f5', fill: 0.5, lamps: [lamp([-3.2, 2.7, 1], '#fdf5d9', 0.6, 3), lamp([2.6, 2.7, 1], '#fdf5d9', 0.6, 3), lamp([0, 2.7, -3.6], '#d6eefc', 0.6, 3)],
    sprites: [],
    parts: flat([
      room(11, 3, 12, { floor: 'floor_shop', wall: 'wall_shop', ceiling: 'plaster', tile: 3, floorTile: 1.2 }),
      each([-3.2, 0, 3.2], x => each([-3.6, 0, 3.4], z => panel('light_panel', [0.6, 1.5], [x, 2.99, z - 0.75], { turn: [90, 0, 0], tile: 0.6, shadow: false }))),
    ]),
    props: [
      // Cold things along the back, and fresh ones down the left
      ...['cabinet_chilled', 'fridge_dairy', 'fridge_drinks', 'freezer_melfood', 'freezer_melfood', 'fridge_drinks'].map((name, i) => put(name, -2.75 + i * 0.95, -5.6)), put('counter_deli', 4.2, -5.4), put('stand_produce', -5, -2.9, 90), put('stand_bakery', -5.2, -0.6, 90), put('shelf_condiments', -5.25, 0.9, 90), put('shelf_pantry', -5.25, 2.2, 90),
      // Two runs of shelves, back to back
      ...['shelf_cereal', 'shelf_tins', 'shelf_jars'].map((name, i) => put(name, -2.12, -3.4 + i * 1.26, -90)), ...['shelf_crisps', 'shelf_vorp', 'shelf_chocolate'].map((name, i) => put(name, -1.66, -3.4 + i * 1.26, 90)), put('shelf_end_sweets', -1.89, 0.0),
      ...['shelf_melfood', 'shelf_tins_imported', 'shelf_drinks'].map((name, i) => put(name, 1.18, -3.4 + i * 1.26, -90)), ...['shelf_household', 'shelf_toiletries', 'shelf_pets'].map((name, i) => put(name, 1.64, -3.4 + i * 1.26, 90)), put('shelf_end_offer', 1.41, 0.0),
      put('freezer_chest', 4.9, -2.6, -90), put('freezer_chest', 4.9, -1, -90), put('coffee_station', 5.1, 0.7, -90), put('cabinet_hot_food', 5.15, 1.8, -90),
      // The way out
      put('checkout_busy', 1.9, 3.1), put('rack_sweets', 0.3, 3.1, -90), put('shopkeeper', 2.25, 2.15, 10), put('person_casual', 1.3, 3.95, 170), put('checkout_self', 4.5, 3.2, -90), put('checkout_self', 4.5, 4.2, -90), put('basket_stack', -0.9, 4, 20), put('trolley_row', -5, 4.2, 90), put('poster_stand', -1.6, 3.2, -20), put('rack_magazines', 5.2, 5.2, -90),
      put('person_tshirt', -3.5, -1.4, 110), put('trolley_full', -3.4, -0.4, 180), put('person_flannel', 0, -2.2, 170), put('basket_shop_full', 0.35, -2, 20), put('sign_wet_floor', 3.1, 0.5, -30), put('mop_bucket', 3.5, -0.1, 30), put('security_camera', -5.48, 1.6, 70, 2.5), put('person_puffer', 3.2, -3.9, 160),
      // Boards over it all
      put('sign_produce', -3.5, -2.9, 0, 2.2), put('sign_snacks', -0.25, -0.4, 0, 2.2), put('sign_household', 2.9, -1.2, 0, 2.2), put('sign_checkout', 1.9, 2.6, 0, 2.2), put('sign_dairy', -1.8, -4.9, 0, 2.3), put('sign_frozen_aisle', 0.6, -4.9, 0, 2.3), put('sign_meat', 4.2, -4.9, 0, 2.3),
    ],
  },

  tavern: {
    title: 'Fantasy tavern', eye: [2.9, 1.75, 4.3], look: [-0.6, 1, -1.5], fov: 68,
    key: { from: [0.2, 1, 0.35], color: '#e08a1c', power: 0.35 }, ambient: '#a98ae6', fill: 0.16, lamps: [lamp([-3, 0.8, -1.5], '#ef9c2c', 3.4, 1.8, true), lamp([0.5, 2, 0.2], '#f2b544', 1.8, 1.6, true), lamp([2.6, 1.9, -2.6], '#f2b544', 1.5, 1.3, true)],
    sprites: [glow('flame_wide', [-3.25, 0.62, -1.5], 0.95), glow('glow_warm', [-3, 0.7, -1.5], 2.4, 0.4), glow('glow_warm', [0.5, 1.95, 0.2], 0.9, 0.4), glow('glow_warm', [2.6, 1.85, -2.6], 0.9, 0.4), glow('smoke_grey', [-3.2, 1.3, -1.5], 0.6, 0.25)],
    parts: flat([
      room(8, 3, 7, { floor: 'wood_planks_dark', wall: 'timber_frame', ceiling: 'wood_planks_dark', tile: 1.5, floorTile: 1.4 }), each([-2.2, 0, 2.2], z => box('wood_beam_dark', [8, 0.24, 0.24], [0, 2.7, z], { shadow: false })), each([-1.4, 1.6], x => box('wood_beam_dark', [0.22, 2.8, 0.22], [x, 0, -2.4])),
      // Hearth
      each([-2.3, -0.7], z => box('natural_stone', [0.9, 1.3, 0.35], [-3.6, 0, z])), box('natural_stone', [0.95, 0.3, 2], [-3.58, 1.25, -1.5]), box('wood_beam', [1, 0.12, 2.2], [-3.55, 1.55, -1.5]), box('natural_stone', [0.8, 1.35, 1.6], [-3.65, 1.65, -1.5]), box('firebrick', [0.06, 1.3, 1.3], [-3.96, 0, -1.5]), box('forge_coals', [0.6, 0.12, 0.9], [-3.5, 0, -1.5], { tile: 0.6 }), each([-1.75, -1.4], z => tube('bark_oak', 0.07, 0.8, [-3.3, 0.16, z + 0.3], { turn: [-90, 0, 0], cap: 'wood_log_end', sides: 7 })),
      // Bar
      box('panel_walnut', [3, 1, 0.5], [2.3, 0, -2.2], { tile: 0.8 }), box('wood_beam', [3.2, 0.08, 0.66], [2.3, 1, -2.2]), panel('shelf_jars', [1.5, 1.5], [1.6, 1.2, -3.46]), panel('shelf_books', [1.2, 1.5], [3.1, 1.2, -3.46]),
      panel('window_leaded', [1, 1.2], [-1.6, 1.1, -3.47], { repeat: [2, 2] }), box('wood_beam_dark', [1.2, 0.1, 0.14], [-1.6, 1, -3.44]), panel('door_plank', [1.1, 2.2], [0, 0, -3.47]), panel('banner', [0.6, 1.3], [0.9, 1.3, -3.45]),
    ]),
    props: [put('table_trestle', 0.2, 0.1, 8), put('bench', 0.25, 0.9, 8), put('bench', 0.05, -0.72, 8), put('keg', 3.4, -3.1, 0, 0.1), put('barrel', 3.5, -1.2), put('barrel', 3.3, -0.4, 40), put('sack', 2.7, -0.9), put('crate', -3.4, 1.4, 12), put('broom', -2.6, -3.2), put('stool', 1.6, -1.5), put('stool', 2.5, -1.5, 30), put('mug', 0.5, 0.2, 40, 0.765), put('mug', -0.5, -0.1, 160, 0.765), put('bread', 0, 0.15, 30, 0.765), put('cheese', -0.15, -0.12, 60, 0.765, 0.8), put('roast', 0.85, 0.08, 0, 0.77), put('bottle', 1.6, -2.2, 0, 1.08), put('bottle', 1.75, -2.25, 0, 1.08), put('goblet', 2.2, -2.1, 0, 1.08), put('lantern', 0.5, 0.2, 10, 1.9), put('lantern', 2.6, -2.6, 0, 1.75), put('cauldron', -2.75, -0.1, 0, 0, 0.8), put('chest', -1.2, 2.2, -150),
      put('drinker', -0.42, -0.78, 8), put('diner', 0.55, -0.64, 8), put('innkeeper', 2.1, -2.8, -12), put('mage', -2.1, -2.35, 35), put('orc', 1.5, -0.95, -60), put('plate_dinner', 0.5, 0.0, 8, 0.765), put('drumstick', -0.4, 0.22, 60, 0.765), put('sausages', 1.55, -2.3, 0, 2.2, 1.3), put('ham', -1.4, -2.2, 90, 2.2), put('antlers', 0, -3.42, 0, 2.3, 1.1),
      put('dog_asleep', -2.1, 0.6, 60), put('bone', -1.55, 0.95, 30), put('cat_black', -3.3, 1.4, 60, 0.75), put('rat', 2.6, 0.3, -130), put('skull_candle', 3.2, -2.2, -20, 1.08, 0.8)],
  },

  palace: {
    title: 'Grand palace', eye: [0, 1.7, 8.6], look: [0, 2.1, -4], fov: 70,
    key: { from: [0.75, 0.9, 0.35], color: '#fdf5d9', power: 1.15 }, ambient: '#d9c9f5', fill: 0.36, lamps: [lamp([0, 3.1, 2], '#fbe08a', 1.5, 2), lamp([0, 3.1, -3], '#fbe08a', 1.5, 2), lamp([0, 2.4, -6.4], '#f2b544', 1.1, 1.6)],
    sprites: [glow('glow_warm', [0, 3.05, 2], 2.6, 0.35), glow('glow_warm', [0, 3.05, -3], 2.6, 0.35), glow('light_shafts', [2.4, 2.6, -1.5], 4.4, 0.25)],
    parts: flat([
      ground('marble_checker', 9, 18, [0, 0, 0], { tile: 2 }), ground('carpet_red', 1.7, 14.6, [0, 0.012, 0.6], { tile: 0.8 }), each([-0.9, 0.9], x => box('trim_gilded', [0.1, 0.016, 14.6], [x, 0, 0.6])),
      each([-1, 1], s => [
        panel('marble_rose', [18, 3.8], [s * 4.5, 0, 0], { turn: [0, -s * 90, 0], tile: 1.6, shadow: false }), panel('panel_white', [18, 0.9], [s * 4.48, 0, 0], { turn: [0, -s * 90, 0], tile: 0.9, shadow: false }), box('trim_acanthus', [0.3, 0.36, 18], [s * 4.35, 3.62, 0], { shadow: false }), box('trim_gilded', [0.16, 0.12, 18], [s * 4.42, 0.9, 0], { shadow: false }),
        each([-5.4, -1.8, 1.8, 5.4], z => [panel('window_arched', [1.5, 2.3], [s * 4.46, 1.15, z], { turn: [0, -s * 90, 0], shadow: false }), each([-0.95, 0.95], o => box('curtain_red', [0.12, 2.5, 0.36], [s * 4.38, 1.05, z + o], { shadow: false }))]),
      ]),
      vault('fresco_sky', 4.4, 3.9, 18, { tile: 4 }), each([-7.2, -3.6, 0, 3.6, 7.2], z => lathe('trim_gilded', [[4.34, 0], [4.34, 0.3]], [0, 3.9, z], { arc: 180, turn: [-90, 0, 0], open: 'both', inside: true, sides: 14, shadow: false })),
      panel('marble_gold', [9, 8.4], [0, 0, -7.6], { tile: 1.6, shadow: false }), panel('fresco_figures', [2.8, 1.8], [0, 4.3, -7.55], { repeat: [1, 1] }), box('trim_egg_dart', [9, 0.34, 0.3], [0, 3.62, -7.5]), panel('window_arched', [1.4, 2], [0, 6.2, -7.55]),
      box('marble', [5, 0.16, 2.6], [0, 0, -6.4]), box('marble', [4.2, 0.16, 2.1], [0, 0.16, -6.55]), box('velvet_red', [2.2, 2.9, 0.06], [0, 0.4, -7.4]), each([-1.9, 1.9], x => box('gilded_panel', [1.1, 2.2, 0.06], [x, 0.9, -7.5])),
    ]),
    props: [...each([-5.4, -1.8, 1.8, 5.4].map(z => z + 1.8), z => [put('column', -3.2, z), put('column', 3.2, z)]), put('throne', 0, -6.6, 0, 0.32, 1.1), put('chandelier', 0, 2, 0, 2.9), put('chandelier', 0, -3, 0, 2.9), put('brazier', -1.7, -5.7, 0, 0.16), put('brazier', 1.7, -5.7, 0, 0.16), put('chair_cushioned', -2.2, 2.4, 90), put('chair_cushioned', 2.2, 2.4, -90), put('coin_pile', -1.3, -6.5, 0, 0.32), put('chest', 1.5, -6.7, -20, 0.32, 0.8), put('crown', 1.45, -6.1, 0, 0.34, 1.4),
      put('monarch', 0, -6.55, 0, 0.6), put('knight', -1.75, -4.1, 70), put('knight', 1.75, -4.1, -70), put('guard', -1.75, 0.9, 80), put('guard', 1.75, 0.9, -80), put('bishop', -1, -5.5, 25, 0.16), put('knight_captain', 1.1, -5.5, -25, 0.16), put('elf', -0.6, -2.9, 165), put('priest', -2.3, -1.4, 70), put('person_suit', 2.4, -1.5, -80), put('bust', -3.9, 4.6, 70, 0, 1.6), put('bust', 3.9, 4.6, -70, 0, 1.6), put('cat_ginger', 0.75, -5.1, -15, 0.16), put('flowers_vase', -3.8, -6.6, 0, 0, 2)],
  },

  kyoto: {
    title: 'Temple in Kyoto', eye: [3.2, 1.7, 8.8], look: [-0.4, 1.95, -3], fov: 64,
    key: { from: [0.65, 0.6, 0.6], color: '#fbe08a', power: 1.6 }, ambient: '#d9c9f5', fill: 0.5, sky: under('skybox_dawn', [0.65, 0.6, 0.6], '#5cb0f2', '#f6c6da'), fog: { color: '#f9dcc8', reach: 60 },
    lamps: [lamp([-1.6, 1.9, -1.6], '#ef5a4a', 0.8, 1.1), lamp([1.6, 1.9, -1.6], '#ef5a4a', 0.8, 1.1)],
    sprites: [glow('tree_blossom', [-5.8, 2.5, -2.4], 5.4), glow('tree_blossom', [6.6, 2.9, -6], 6.2), glow('tree_pine', [-8.6, 3.3, -8], 7), glow('tree_pine', [3.4, 3.2, -12], 7), glow('bush', [5.2, 0.5, -2.8], 1.2), glow('rock_mossy', [3, 0.3, 1.7], 1), glow('petal', [-1.4, 2.4, 4], 0.14), glow('petal', [0.9, 1.6, 4.6], 0.13), glow('petal', [-2.8, 3.1, 2], 0.16), glow('petal', [2.4, 2.9, 3], 0.13)],
    parts: flat([
      ground('gravel_raked', 40, 34, [0, 0, -8], { tile: 1.2 }), ground('gravel_raked_ring', 2.4, 2.4, [3, 0.008, 1.8]), ground('paving_stone', 1.8, 12, [0, 0.015, 3.6], { tile: 0.9 }), ground('moss', 7, 9, [-7, 0.012, -2], { tile: 1 }), ground('moss', 6, 8, [7.6, 0.012, -6], { tile: 1 }),
      // Platform, steps and posts
      box('stone_blocks_sand', [8, 0.5, 5.4], [0, 0, -5.2]), each([0, 1, 2], i => box('paving_stone', [2.4, 0.17, 0.4], [0, i * 0.165, -1.9 - i * 0.28])), box('wood_hinoki', [7.4, 0.14, 4.8], [0, 0.5, -5.2]),
      each([-3.3, -1.15, 1.15, 3.3], x => [tube('wood_vermilion', 0.14, 2.7, [x, 0.6, -3.1]), tube('gold_leaf', 0.15, 0.16, [x, 0.62, -3.1], { tile: 0.6 })]),
      each([-2.2, 2.2], x => [box('wall_shikkui', [2.1, 2.5, 0.12], [x, 0.64, -3.7], { fit: 'face', faces: { back: null } }), panel('lattice_kumiko', [1.3, 1.2], [x, 1.2, -3.62], { tile: 0.6 })]), panel('shoji', [2.1, 2.5], [0, 0.64, -3.75]), each([-3.35, 3.35], x => box('wall_shikkui', [0.12, 2.5, 3.6], [x, 0.64, -5.5], { fit: 'face' })),
      box('beam_vermilion', [7.6, 0.26, 0.24], [0, 2.9, -3.1]), box('bracket_kumimono', [7.9, 0.62, 0.5], [0, 3.14, -3.1]), box('wood_hinoki', [9.2, 0.1, 6.4], [0, 3.74, -5.2]),
      // Two roofs, the upper one ridged
      box('roof_kawara', [9.8, 1.2, 7], [0, 3.84, -5.2], { taper: [0.7, 0.5], tile: 1.2 }), box('roof_kawara_end', [9.9, 0.2, 7.1], [0, 3.72, -5.2]), box('wall_shikkui', [5.4, 0.8, 2.6], [0, 4.9, -5.2], { tile: 0.8 }), box('bracket_kumimono', [5.6, 0.4, 2.8], [0, 5.4, -5.2]),
      box('roof_kawara', [7.4, 1.7, 4.8], [0, 5.8, -5.2], { taper: [0.78, 0.03], tile: 1.2 }), box('roof_kawara_end', [7.5, 0.18, 4.9], [0, 5.66, -5.2]), box('roof_kawara_end', [5.9, 0.3, 0.3], [0, 7.42, -5.2]), each([-2.9, 2.9], x => box('gold_leaf', [0.14, 0.5, 0.2], [x, 7.5, -5.2], { taper: [1, 0.2], tile: 0.5 })),
      box('shimenawa', [2.4, 0.5, 0.2], [0, 2.6, -2.95]), each([-1, 1], s => box('fence_bamboo', [5.4, 1.2, 0.12], [s * 7.2, 0, -4.6], { tile: 1.2 })),
    ]),
    props: [put('torii', 0, 2.4, 0, 0, 1), put('lantern_stone', -2, 0.6), put('lantern_stone', 2, -0.6, 30), put('lantern_paper_red', -1.6, -2.9, 0, 1.9), put('lantern_paper_red', 1.6, -2.9, 0, 1.9), put('bell_temple', -5.2, 0.8, 30), put('andon', -0.8, -3, 0, 0.64, 0.8), put('bucket', 2.8, -1.9, 0, 0, 0.9),
      put('monk_temple', 1.9, 2.9, -35), put('person_casual', -1.1, 3.1, 160), put('person_tshirt', 0.2, -0.4, 175), put('monk', -1.9, -2.7, 20, 0.64), put('fox', -3.4, 1.9, 50), put('cat_tabby', 1.1, -2.95, -10, 0.64), put('crow', 0.9, 2.4, -20, 3.36), put('crow', 1.3, 2.4, 60, 3.36), put('pigeon', -0.4, 4.6, 70), put('pigeon', -0.8, 4.9, 130), put('pigeon', -0.1, 5.1, -30)],
  },

  assyria: {
    title: 'Assyrian ruins', eye: [1.8, 1.6, 8.8], look: [-0.5, 2.4, -3], fov: 64,
    key: { from: [0.7, 0.65, 0.5], color: '#fbe08a', power: 1.9 }, ambient: '#f2b544', fill: 0.36, sky: under('skybox_desert', [0.7, 0.65, 0.5], '#2f86e0', '#f3dca2'), fog: { color: '#f3dca2', reach: 46 },
    lamps: [lamp([-1.7, 1.4, 0.8], '#ef9c2c', 1.4, 1, true), lamp([1.7, 1.4, 0.8], '#ef9c2c', 1.4, 1, true)],
    sprites: [glow('tree_palm', [-7.4, 2.8, -1], 5.8), glow('tree_palm', [8, 3, -4], 6.4), glow('flame', [-1.7, 1.45, 0.8], 0.8), glow('flame', [1.7, 1.45, 0.8], 0.8), glow('grass_tuft_dry', [3, 0.3, 3.4], 0.7), glow('grass_tuft_dry', [-3.6, 0.3, 4], 0.8), glow('bush_dry', [4.8, 0.4, 1.8], 0.9)],
    parts: flat([
      ground('sand_desert', 60, 50, [0, 0, -14], { tile: 1.6 }), ground('paving_processional', 3, 16, [0, 0.015, 2], { tile: 1.5 }),
      // Gate towers with stepped tops
      each([-1, 1], s => [
        box('glazed_brick_blue', [3, 5.4, 2.4], [s * 3.4, 0.9, -3], { tile: 1.3 }), box('relief_procession', [3.1, 0.9, 2.5], [s * 3.4, 0, -3], { tile: 0.9 }), box('trim_rosette', [3.08, 0.5, 2.48], [s * 3.4, 2.6, -3]), box('trim_rosette', [3.08, 0.5, 2.48], [s * 3.4, 5.6, -3]),
        panel('relief_sacred_tree', [1.2, 1.5], [s * 3.4, 3.6, -1.78]), each([-1.2, -0.4, 0.4, 1.2], o => [box('glazed_brick_gold', [0.6, 0.3, 2.4], [s * 3.4 + o, 6.3, -3]), box('glazed_brick_gold', [0.3, 0.3, 2.4], [s * 3.4 + o, 6.6, -3])]),
      ]),
      box('glazed_rosettes', [3.8, 1.3, 2.2], [0, 4.2, -3], { tile: 1.3 }), panel('relief_winged_disc', [1.8, 1.2], [0, 4.25, -1.88]), each([-1.4, -0.7, 0, 0.7, 1.4], o => box('glazed_brick_gold', [0.4, 0.34, 2.2], [o, 5.5, -3])), each([-1.6, 1.6], x => box('bronze_gate_band', [0.16, 4.2, 1.6], [x, 0, -3.2], { repeat: [4.2, 1] })), box('cuneiform', [3.6, 0.3, 2.3], [0, 3.95, -3], { tile: 0.6 }),
      // What is left of the walls
      box('ruin_wall', [4, 2.6, 1.4], [-7, 0, -3.4], { tile: 1.6 }), box('ruin_wall', [1.6, 1.2, 1.3], [-6.2, 2.6, -3.4], { tile: 1.6, taper: [0.6, 1] }), box('ruin_wall', [3, 1.7, 1.4], [6.8, 0, -3.4], { tile: 1.6, taper: [0.7, 1] }), box('mudbrick', [5, 3, 5], [-3, 0, -13], { tile: 1.6, taper: [0.8, 0.8] }), box('mudbrick', [3.2, 2, 3.2], [-3, 3, -13], { tile: 1.6, taper: [0.8, 0.8] }), box('mudbrick', [7, 2.2, 4], [7, 0, -15], { tile: 1.6 }),
      box('cuneiform', [0.9, 0.5, 0.6], [3.9, 0, 2.4], { turn: [8, 30, 14], tile: 0.5 }), box('relief_rosette', [0.8, 0.6, 0.5], [-3.2, -0.1, 3.2], { turn: [0, -25, 10], tile: 0.5 }),
    ]),
    props: [put('guardian', -2.5, -0.4), put('guardian', 2.5, -0.4), put('brazier', -1.7, 0.8 + 0.4), put('brazier', 1.7, 0.8 + 0.4), put('obelisk', -5, 1), put('tablet', 4.4, 3.2, -30, 0, 1.6), put('pot_clay', -4, 2.6, 0, 0, 1.2), put('pot_clay', -4.5, 2.2, 60, 0, 0.9),
      put('explorer', 0.5, 1.6, 160), put('skeleton_seated', 3.1, 1.9, -15), put('bone_pile', 2.4, 2.9, 20), put('skull_horned', -1.6, 3.4, 40), put('bone', -1.1, 3.9, 70), put('ribcage', -2.5, 2.6, 60), put('crow', -4.9, 1, 60, 2.6), put('crow', 2.9, 4.2, 200), put('sheep', -0.9, -6.4, 40), put('sheep', 0.3, -7.2, -20), put('sheep', -0.2, -8.4, 10), put('farmer', -0.9, -8, 10)],
  },

  orbit: {
    title: 'High orbit', eye: [-16, 5, 34], look: [4, 1, -8], fov: 62,
    key: { from: [-0.8, 0.35, 0.5], color: '#fdf1c8', power: 1.7 }, ambient: '#5cb0f2', fill: 0.1, sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: [['sky_twilight', 0.5], ['starfield_dense', 1]], turn: 165 }, lamps: [],
    sprites: [],
    parts: flat([panel('galaxy_spiral', [60, 60], [150, 60, -300], { turn: [0, -25, 12], shadow: false })]),
    props: [put('world_saturn', 120, -210, 0, 8, 34), put('moon_cratered', -60, -160, 0, 34, 7), put('star_yellow', -330, -40, 0, 80, 14), put('station_trade_hub', 4, -14, 20, 0, 0.085), put('ship_cruiser_gold', -19, -4, 55, 6, 0.09), put('ship_freighter', -14, 11, 130, -3.4, 0.12), put('ship_frigate_slate', 22, 2, -60, -1, 0.1), put('ship_fighter', -13, 20, 150, 3.6, 0.3), put('ship_fighter', -11.2, 21.4, 150, 3.2, 0.3), put('ship_shuttle', -4, 14, -40, 2.4, 0.16), put('jump_gate', 31, -22, -35, 7, 0.16), put('asteroid_rocky', 12, 15, 30, -5, 1.6), put('asteroid_gold', 16, 12, 70, -6, 1), put('drone_mining', 13.6, 16.4, 200, -4, 0.35), put('beacon', -8, 4, 0, -6, 0.3)],
  },

  moon_base: {
    title: 'Moon base', eye: [-4.4, 1.75, 11], look: [1.4, 2, -5], fov: 66,
    key: { from: [-0.75, 0.42, 0.45], color: '#ffffff', power: 1.9 }, ambient: '#aeb6c6', fill: 0.12, sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: [['sky_milky_way', 0.5], ['starfield_band', 0.9]], turn: 245 }, lamps: [lamp([2.6, 1.6, 1.4], '#5cb0f2', 0.6, 2.5)],
    sprites: [],
    parts: flat([ ground('regolith', 300, 300, [0, 0, 0], { tile: 5 }), each([[-30, -70, 22, 7], [8, -95, 34, 11], [50, -80, 26, 9], [-70, -60, 24, 10], [78, -40, 22, 8]], ([x, z, r, h]) => lathe('regolith_dark', [[r, 0], [r * 0.7, h * 0.55], [r * 0.35, h * 0.9], [0, h]], [x, -0.3, z], { sides: 18, tile: 7, bumps: [[x % 9, h, 4, r, h, r, 3, -2, 2]] })),
      each([[-8, 1.6, 1.5], [4.5, 7.6, 0.9], [-10, -9, 3], [11, 3, 1.2]], ([x, z, r]) => lathe('regolith', [[r * 1.5, 0], [r * 1.12, r * 0.16], [r * 0.95, r * 0.14], [r * 0.6, 0.015], [0, 0.012]], [x, 0, z], { sides: 22, tile: 2.5, open: 'both' })),
    ]),
    props: [put('world_earth', -40, -190, 0, 62, 19), put('habitat_dome', 7.6, -7, -35), put('landing_pad', -9, -17), put('ship_shuttle', -9, -17.5, 35, 3.3), put('module_habitat', 17, -13, 70, 2.2), put('module_solar_wing', -20, -6, 60, 4), put('antenna_dish', 16, -22, 0, 0, 1.3), put('ship_lander', -19, -24, 20), put('rover', -3.4, 1.6, 40), put('flag_planted', 1.1, 2.6, -10), put('astronaut', 1.9, 3.4, -30), put('astronaut', -1.2, 5, 60), put('cargo_crate_orange', 4.3, 2.2, 20), put('cargo_crate_teal', 5.6, 1.6, 5), put('cargo_crate_grey', 4.9, 1.9, 40, 1.2), put('drone_repair', 3.2, 4.4, -40, 1.8)],
  },

  ship_bridge: {
    title: 'Bridge of a starship', eye: [2.9, 2.05, 5.6], look: [-0.7, 1.35, -3], fov: 70,
    key: { from: [-0.35, 0.7, -0.35], color: '#d6eefc', power: 0.7 }, ambient: '#5cb0f2', fill: 0.26, sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: [['sky_lagoon', 0.8], ['starfield_sparse', 1]], turn: 110 }, lamps: [lamp([0, 1.7, 1.4], '#5cb0f2', 1.3, 1.8), lamp([-3.6, 2.6, 1.5], '#d6eefc', 1, 2.2), lamp([3.6, 2.6, 1.5], '#d6eefc', 1, 2.2), lamp([-2, 2.7, -2], '#fbe08a', 0.7, 2), lamp([2, 2.7, -2], '#fbe08a', 0.7, 2)],
    sprites: [],
    parts: flat([
      ground('deck_hex', 10, 11, [0, 0, 0.5], { tile: 1.6 }), panel('ceiling_ship', [10, 8], [0, 3.1, -2.5], { turn: [90, 0, 0], tile: 2, shadow: false }), each([-1, 1], s => [panel('corridor_white', [11, 3.1], [s * 5, 0, 0.5], { turn: [0, -s * 90, 0], repeat: [4, 1], shadow: false }), hull('hull_dark', [[-5.4, 0.4, 0.4], [1.5, 0.4, 0.4]], { at: [s * 4.8, 3, 0], cut: 0.4, tile: 1 })]),
      panel('corridor_dark', [10, 3.1], [0, 0, 6], { turn: [0, 180, 0], repeat: [4, 1], shadow: false }),
      // A window from wall to wall, leaning in, with ribs between the panes
      box('hull_dark', [10, 0.7, 0.6], [0, 0, -4.9], { tile: 1.2 }), box('trim_lights', [10, 0.08, 0.04], [0, 0.62, -4.58]), box('hull_dark', [10, 0.5, 0.8], [0, 2.85, -4], { tile: 1.2 }), each([-5, -3, -1, 1, 3, 5], x => hull('hull_grey', [[0, 0.16, 0.22], [2.5, 0.16, 0.22]], { at: [x, 0.65, -4.95], turn: [-72, 0, 0], cut: 0.4, tile: 0.8 })),
      // The captain sits a step up
      lathe('deck_plate', [[2, 0], [2, 0.16]], [0, 0, 2.7], { sides: 28, tile: 1 }), lathe('trim_lights', [[2.01, 0.05], [2.01, 0.11]], [0, 0, 2.7], { sides: 28, open: 'both' }),
    ]),
    props: [put('world_neptune', -34, -95, 0, 12, 26), put('moon_ice', 18, -70, 0, 14, 4), put('ship_dreadnought', 46, -120, -125, -4, 0.14), put('captains_chair', 0, 2.8, 180, 0.16), put('holo_table', 0, 0.1), put('helm_console', -1.5, -3.1), put('helm_console', 1.5, -3.1), put('pilot_seat', -1.5, -2, 180), put('pilot_seat', 1.5, -2, 180), put('console_bank', -4.7, 0.6, 90), put('console_bank', -4.7, 2.8, 90), put('console_bank', 4.7, -1, -90), put('airlock_frame', 4.8, 2.1, -90), put('ship_captain', 0, 2.75, 180, 0.22), put('operator', -1.5, -2, 180), put('operator', 1.5, -2, 180), put('pilot', -1.9, 1.3, 120), put('visitor', 2, 0.5, -100), put('drone_scout', -2.9, -0.6, 60, 1.9)],
  },

  hangar: {
    title: 'Hangar', eye: [-7.4, 2.3, 12.5], look: [2, 2.2, -6], fov: 68,
    key: { from: [-0.4, 0.85, 0.4], color: '#d6eefc', power: 1 }, ambient: '#9ad3fa', fill: 0.3, sky: { zenith: '#1f242e', horizon: '#1f242e', cubes: [['sky_ember', 1], ['starfield_sparse', 1]], turn: 250 }, lamps: [lamp([-8, 3, -4], '#fbe08a', 1.2, 3), lamp([9, 3, -6], '#fbe08a', 1.2, 3), lamp([0, 4, -15], '#5cb0f2', 2, 4), lamp([5.5, 1.4, 6.6], '#f2b632', 0.7, 1.6)],
    sprites: [],
    parts: flat([
      ground('deck_plate', 26, 34, [0, 0, -2], { tile: 2.4 }), ground('decal_chevrons', 20, 1.4, [0, 0.012, -14], { shadow: false }), ground('hazard_stripes', 26, 0.8, [0, 0.01, -18.4], { tile: 1 }),
      each([-1, 1], s => [panel('wall_machinery', [34, 4], [s * 13, 0, -2], { turn: [0, -s * 90, 0], tile: 3, shadow: false }), panel('hull_grey', [34, 5], [s * 13, 4, -2], { turn: [0, -s * 90, 0], tile: 4, shadow: false }), box('trim_conduit_blue', [0.3, 0.4, 34], [s * 12.9, 4, -2], { shadow: false }), each([-16, -9, -2, 5, 12], z => hull('hull_dark', [[0, 0.9, 0.9], [9, 0.9, 0.9]], { at: [s * 12.6, 0, z], turn: [-90, 0, 0], cut: 0.3, tile: 1.8 }))]),
      panel('hull_dark', [26, 34], [0, 9, -19], { turn: [90, 0, 0], tile: 4, shadow: false }), each([-16, -9, -2, 5, 12], z => [box('girder_steel', [26, 0.7, 0.7], [0, 8.3, z], { tile: 0.7, shadow: false }), each([-7, 0, 7], x => box('light_panel', [2.4, 0.1, 0.9], [x, 8.2, z], { shadow: false }))]),
      // The mouth, held shut against the dark by a field
      box('hull_grey', [5, 9, 1], [-10.5, 0, -19], { tile: 3 }), box('hull_grey', [5, 9, 1], [10.5, 0, -19], { tile: 3 }), box('hull_grey', [16, 2, 1], [0, 7, -19], { tile: 3 }), each([-8.1, 8.1], x => box('trim_docking_lights', [0.3, 7, 0.4], [x, 0, -18.5], { along: 'y' })), panel('shield_blue', [16, 7], [0, 0, -19], { tile: 3, double: true, shadow: false }),
    ]),
    props: [put('world_mars', 34, -150, 0, 16, 36), put('ship_fighter', 4.4, -4.5, 205, 1.6), put('ship_fighter', -7, -9.5, 150, 1.6), put('ship_dropship', 8.6, -14, 190, 2.6, 0.75), put('ship_carrier', -44, -130, 120, 10, 0.11), put('turret', -10.8, 2, 60, 0, 0.7), ...each([[5.4, 6.4], [6.9, 6.2], [6, 5]], ([x, z], i) => [put(`cargo_crate_${['orange', 'teal', 'grey'][i]}`, x, z, i * 12)]), put('cargo_crate_grey', 6.1, 6.1, 30, 1.2), put('rover', 8.4, 1.6, 230), put('missile', -2, -1.4, 70, 0.9), put('drone_repair', 1.6, -1, 60, 2.6), put('drone_combat', -10.6, -3, 70, 2.4), put('pilot', -2.4, 3.4, 20), put('worker', -0.9, 2.2, -50), put('trooper', -5.4, -3, 20), put('trooper', 9.5, -6, -30), put('ladder', 2.2, -3.4, 60)],
  },

  control_room: {
    title: 'Control room', eye: [2.4, 1.75, 4.4], look: [-0.4, 1.15, -2], fov: 68,
    key: { from: [0.1, 1, 0.2], color: '#d6eefc', power: 0.5 }, ambient: '#5cb0f2', fill: 0.22, lamps: [lamp([-1.6, 2.7, 0.8], '#d6eefc', 1.1, 2), lamp([1.8, 2.7, 0.8], '#d6eefc', 1.1, 2), lamp([0, 1.8, -2.5], '#5cb0f2', 1.4, 1.5), lamp([-3.2, 1.6, -1], '#37a84a', 0.5, 1), lamp([3.4, 2.4, -2.6], '#d93a3a', 1.2, 1)],
    sprites: [glow('glow_red', [3.4, 2.4, -2.9], 1, 0.6)],
    parts: flat([
      room(8, 3, 7, { floor: 'floor_raised', wall: 'metal_plate', ceiling: 'ceiling_tile', tile: 1.4, floorTile: 1.2 }), box('hazard_stripes', [8, 0.12, 0.04], [0, 0, -3.47]), each([-3.95, 3.95], x => box('girder_steel', [0.1, 0.24, 7], [x, 2.5, 0], { shadow: false })), box('pipes_steel', [8, 0.5, 0.2], [0, 2.45, -3.4], { tile: 1 }), box('cable_bundle', [0.3, 0.05, 5], [-1.9, 2.92, 0], { shadow: false }),
      each([-1.6, 1.8], x => panel('light_panel', [1, 1], [x, 2.98, 0.3], { turn: [90, 0, 0] })),
      // The wall of screens
      box('metal_plate_dark', [4.2, 1.75, 0.14], [-0.4, 0.95, -3.4]), each(['screen_chart', 'screen_radar', 'screen_static', 'screen_terminal', 'screen_error', 'screen_chart'], (t, i) => panel(t, [1.28, 0.78], [-1.75 + (i % 3) * 1.35, 1.82 - Math.floor(i / 3) * 0.82, -3.32])),
      panel('door_bulkhead', [1.3, 2.2], [2.9, 0, -3.46]), panel('label_hazard', [0.35, 0.35], [2, 1.5, -3.46]), tube('taillight', 0.09, 0.12, [3.4, 2.4, -3.4], { turn: [90, 0, 0] }), panel('vent_grille', [1, 0.6], [-3.97, 0.3, 1.2], { turn: [0, 90, 0] }), panel('wall_outlet_data', [0.7, 0.4], [-3.97, 1.4, 1.6], { turn: [0, 90, 0] }), panel('led_matrix', [2, 0.4], [3.96, 1.9, 0], { turn: [0, -90, 0], repeat: [4, 1] }),
    ]),
    props: [put('console', -1.3, -1.6), put('console', 0.5, -1.6), put('chair_office', -1.2, -0.5, 160), put('chair_office', 0.7, -0.4, 200), ...each([-2.7, -1.95, -1.2, -0.45], z => [put('server_rack', -3.5, z, 90)]), put('desk', 3.2, 0.6, -90), put('computer', 3.2, 0.7, -90, 0.75), put('crate_metal', -3.2, 1, 80), put('generator', 3, -1.6, -90, 0, 0.8), put('mug', 3, 0, 30, 0.75),
      put('operator', -1.2, -0.5, 172), put('operator', 0.7, -0.4, 188), put('scientist', 2.1, -1.5, -40), put('brain_jar', 3.25, 0.25, -90, 0.75), put('person_suit', -0.4, -2.75, -60), put('cat_tabby_asleep', -3.15, 1, 80, 0.62), put('plate_dinner', 2.9, 1.15, -90, 0.75), put('coat_stand', 1.9, -3.1)],
  },

  alien_temple: {
    title: 'Alien temple', eye: [1.6, 1.7, 8.2], look: [-0.2, 2.1, -3], fov: 68,
    key: { from: [0.25, 1, 0.4], color: '#a98ae6', power: 0.55 }, ambient: '#7a4fd0', fill: 0.3, fog: { color: '#1e2430', reach: 30 },
    lamps: [lamp([0, 2.6, -4.6], '#d78ad2', 3.4, 2.4), lamp([-2.6, 2.4, 1.2], '#3fc9c3', 1.8, 1.6), lamp([2.6, 2.4, 1.2], '#3fc9c3', 1.8, 1.6), lamp([0, 1.2, -1.2], '#f2b544', 0.9, 1), lamp([-3.6, 1, -2.4], '#7fe07a', 1, 1.2)],
    sprites: [glow('portal', [0, 2.5, -5.6], 3.4), glow('glow_violet', [0, 2.5, -5.4], 5.6, 0.45), glow('energy_orb', [0, 1.6, -1.2], 0.7), glow('glow_cool', [-2.6, 2.75, 1.2], 1.6, 0.5), glow('glow_cool', [2.6, 2.75, 1.2], 1.6, 0.5), glow('stardust', [1, 2.4, -1], 2.4, 0.5)],
    parts: flat([
      ground('alien_tiles', 11, 16, [0, 0, 0], { tile: 1.6 }), ground('alien_seal', 2.8, 2.8, [0, 0.012, -1.2]), ground('trim_alien', 0.6, 8, [-1.8, 0.012, 3.6], { along: 'y', fit: 'strip' }), ground('trim_alien', 0.6, 8, [1.8, 0.012, 3.6], { along: 'y', fit: 'strip' }),
      each([-1, 1], s => [panel('alien_glyphs', [16, 2.2], [s * 5, 0, 0], { turn: [0, -s * 90, 0], tile: 1.1, shadow: false }), panel('alien_ribs', [16, 4], [s * 5, 2.2, 0], { turn: [0, -s * 90, s * 0], tile: 2, shadow: false }), box('alien_conduit', [0.3, 0.3, 16], [s * 4.8, 2.1, 0], { shadow: false })]),
      vault('alien_veins', 5, 4, 16, { tile: 2.4 }), panel('alien_hull_lit', [10, 9], [0, 0, -6.8], { tile: 2, shadow: false }),
      box('alien_tiles', [5.4, 0.2, 2.8], [0, 0, -5.4], { tile: 1.2 }), box('alien_obelisk', [4.4, 0.2, 2.2], [0, 0.2, -5.6]), lathe('alien_iridescent', [[1.75, 0], [1.95, 0.1], [1.95, 0.4], [1.75, 0.5]], [0, 2.5, -6], { turn: [90, 0, 0], open: 'both', double: true, sides: 20, tile: 1 }),
      each([-3.6, 3.6], x => each([-4, -1, 2, 5], z => box('alien_hull', [0.7, 4.6, 0.7], [x, 0, z], { taper: [0.5, 0.5], tile: 1 }))), each([[-4.2, -2.6, 1], [4.3, -2.2, 0.8], [-4.3, 3.4, 0.7]], ([x, z, r]) => lathe('alien_crystal_rock', [[r, 0], [r * 0.7, r * 0.5], [0, r * 0.8]], [x, 0, z], { sides: 7, facet: true })),
    ]),
    props: [put('alien_console', 0, -1.2, 0, 0, 1.2), put('alien_pylon', -2.6, 1.2, 0, 0, 0.9), put('alien_pylon', 2.6, 1.2, 40, 0, 0.9), put('alien_pod', -3.6, -2.5), put('alien_pod', -2.9, -3.1, 70, 0, 0.8), put('alien_pod', 3.5, -2.8, 20, 0, 1.1), put('alien_fungus', 4.2, 3.2, 40, 0, 1.3), put('alien_fungus', -4.1, 2.4, 120, 0, 1.1), put('alien_obelisk', -2.6, -5, 0, 0.1), put('alien_obelisk', 2.6, -5, 0, 0.1), put('alien_arch', 0, 0.4, 0, 0, 2),
      put('visitor', 0, -2.3), put('acolyte', -1.5, -2.5, 50), put('acolyte', 1.5, -2.5, -50), put('acolyte', -1.6, 0.4, 150), put('explorer', 1.75, 3.1, 200), put('skeleton_seated', -2.9, 3.6, 70), put('bone_pile', 3.1, 4.3, -30), put('eyeball', 2.6, -5, 0, 1.9, 4), put('ribcage', 2.9, 2.6, -40)],
  },

  farmyard: {
    title: 'Farmyard', hour: 10, eye: [2.6, 1.7, 8.2], look: [-0.6, 1.1, -2], fov: 64,
    key: { from: [0.6, 0.65, 0.6], color: '#fbe08a', power: 1.6 }, ambient: '#9ad3fa', fill: 0.5, sky: under('skybox_summer', [0.6, 0.65, 0.6], '#2f86e0', '#d6eefc'), fog: { color: '#d6eefc', reach: 70 }, lamps: [],
    sprites: [glow('tree_oak', [7.4, 3.4, -6], 7), glow('tree_oak', [-12, 3.6, -14], 8), glow('tree_birch', [3.6, 2.7, -13], 5.6), glow('bush', [5.4, 0.5, 0.8], 1.2), glow('flowers_meadow', [3.4, 0.3, 4.3], 0.7), glow('grass_tuft', [-2.6, 0.3, 5], 0.6), glow('smoke_grey', [-6.2, 7.2, -6.5], 1.4, 0.3)],
    parts: flat([
      ground('grass', 60, 50, [0, 0, -14], { tile: 1.6 }), ground('dirt_path', 2, 14, [0.4, 0.01, 3], { tile: 1.4 }), ground('mud', 4.4, 3.4, [4.4, 0.012, -2.4], { tile: 1.2 }), ground('dirt_farmland_crops', 12, 9, [-2, 0.012, -13], { tile: 1.6 }),
      // A cottage and a barn
      box('timber_frame', [5, 2.6, 4], [-5.6, 0, -5], { tile: 1.5 }), box('thatch', [5.8, 2, 5], [-5.6, 2.6, -5], { taper: [0.86, 0.02], tile: 1.2 }), box('natural_stone', [0.8, 4.8, 0.8], [-6.6, 0, -6.5]), panel('door_plank', [1, 2.1], [-5, 0, -2.98]), panel('window_leaded', [0.9, 0.9], [-6.8, 1, -2.98], { repeat: [2, 2] }),
      box('wood_planks_painted', [5.6, 3, 4.6], [1.2, 0, -8], { tile: 1.4 }), box('thatch', [6.2, 2.2, 5.4], [1.2, 3, -8], { taper: [0.9, 0.02], tile: 1.2 }), panel('door_plank', [2.2, 2.4], [1.2, 0, -5.68], { tile: 1.1 }),
      // The pen
      each([[2.3, -2.4, 0], [6.5, -2.4, 0], [4.4, -4.1, 1]], ([x, z, side]) => each([0.35, 0.75], y => box('wood_planks', side ? [4.3, 0.1, 0.05] : [0.05, 0.1, 3.4], [x, y, z], { tile: 0.6 }))), each([[2.3, -0.7], [2.3, -4.1], [6.5, -0.7], [6.5, -4.1], [4.4, -4.1]], ([x, z]) => box('wood_beam', [0.12, 1, 0.12], [x, 0, z])),
      each([[-2.4, -3.2, 10], [-1.5, -3.7, -8]], ([x, z, a]) => lathe('straw_woven', [[0.5, 0], [0.5, 0.8]], [x, 0.5, z], { turn: [90, a, 0], sides: 14, tile: 0.5 })),
    ]),
    props: [put('farmer', -0.7, 1.4, 25), put('villager', -3, 0.2, 40), put('cow', -3.4, -11, 70), put('cow', 0.6, -2.1, 60), put('horse_pinto', 5.6, -7, -55), put('cow_highland', -7.8, -0.4, 60), put('pig', 4, -2.2, -20), put('pig', 5.4, -3, -70), put('sheep', -5.6, 2.2, 70), put('sheep', -6.7, 3, 30), put('hen', 1.4, 3.4, -50), put('hen', 0.7, 4, 70), put('hen', 2.2, 2.6, 10), put('rooster', 2.4, 3.6, -80), ...each([[1, 3.5], [1.15, 3.8], [0.85, 3.7], [1.2, 3.2]], ([x, z], i) => [put('chick', x, z, i * 70 - 50)]),
      put('dog', -0.2, 2.1, -10), put('cat_tabby', -4.1, -2.5, 20), put('crow', 3.4, -5.6, -20, 3), put('owl', 1.2, -5.5, 10, 2.45), put('laundry_line', -7.2, -1.8, 8, 0, 0.9), put('eggs', -1.6, 1.7, 20), put('bucket', 2, 0, 0), put('barrel', -3.3, -2.5), put('ladder', 3.2, -5.4), put('pumpkin', -2.6, 2.7, 0, 0, 1.2), put('pumpkin', -3.1, 3, 60)],
  },

  reef: {
    title: 'Coral reef', eye: [0.6, 1.25, 5], look: [-0.1, 0.95, -2], fov: 66,
    key: { from: [0.2, 1, 0.25], color: '#d6eefc', power: 1.15 }, ambient: '#5cb0f2', fill: 0.55, sky: { zenith: '#9ad3fa', horizon: '#2f6fd0' }, fog: { color: '#2f6fd0', reach: 15 }, lamps: [lamp([-1.6, 1, 0.6], '#7fe0dc', 0.7, 1.6), lamp([2, 1.2, -0.6], '#d78ad2', 0.7, 1.6)],
    sprites: [...each([[-0.9, 1.9, 1.6, 0.14], [-0.8, 2.2, 1.5, 0.1], [-0.95, 1.6, 1.7, 0.08], [1.7, 1.5, 0, 0.16], [1.8, 1.9, -0.1, 0.1], [-2.4, 2.3, -2, 0.2]], ([x, y, z, r]) => [glow('bubble', [x, y, z], r)]), glow('light_shafts', [-1.5, 2.6, -4], 5, 0.3), glow('light_shafts', [2.6, 2.6, -3], 4, 0.22)],
    parts: flat([
      ground('seabed', 40, 34, [0, 0, -10], { tile: 1.4 }), ground('caustics', 40, 34, [0, 0.02, -10], { tile: 1.8, shadow: false }),
      each([[-3.6, -2.2, 1.5, 1.9], [3.8, -2.8, 1.8, 2.2], [0.4, -5.4, 2.4, 1.5], [-5.6, -6.5, 2.6, 3], [6.4, -7, 2.8, 2.6], [-2, -1.4, 0.7, 0.6], [2.4, 0, 0.6, 0.5]], ([x, z, r, h], i) => lathe(['reef_rock', 'reef_rock', 'coral_brain', 'reef_rock', 'coral_pink', 'sea_sponge', 'barnacles'][i], [[r, 0], [r * 0.95, h * 0.4], [r * 0.6, h * 0.82], [0, h]], [x, 0, z], { sides: 9, tile: 1, turn: [0, i * 50, 0] })),
      box('wood_driftwood', [0.3, 0.3, 3.4], [-1.4, 0.05, -3.9], { turn: [-14, 60, 0], tile: 0.8 }),
    ]),
    props: [put('coral_red', -2, -1.3, 0, 0.5, 1.3), put('coral_violet', 2.4, 0, 40, 0.4, 1.1), put('coral_orange', -3.1, -1.1, 70, 0.9, 1.4), put('coral_fan', 3, -1.4, -20, 0.8, 1.9), put('coral_brain', 1.2, -0.7, 20, 0, 1.2), put('coral_brain', -3.9, 0.4, 160, 0, 1.3), put('coral_tube', -1.2, 0.3, 0, 0, 1.3), put('coral_tube', 0.6, -3.6, 50, 0.9, 1.6), put('coral_bleached', 3.7, 0.5, 0, 0, 1.2), put('coral_red', 1.4, -3.9, 100, 0.8, 1.5), put('anemone', -0.35, 1.1, 0, 0, 1.3), put('anemone', 1.8, 1.6, 60), put('kelp', -4.2, -2.6, 0, 1, 1.5), put('kelp', -2.8, -4, 50, 0, 1.6), put('kelp', 4.6, -3.2, 100, 1.4, 1.3), put('kelp', 2.2, -4.6, 150, 0, 1.5),
      put('starfish', 0.6, 2.2, 20, 0.02), put('starfish', -1.75, 1.5, 70, 0.02), put('urchin', 1.1, 1, 0), put('crab', 0, 2.5, -20, 0.02), put('shell_conch', -0.75, 2.4, 60), put('shell_scallop', 1.3, 2.4, -30), put('octopus', -2.4, 0.7, 40, 0, 1.2), put('turtle', 0.9, -1.2, 70, 1.75, 1.2), put('jellyfish', -1.5, -2.2, 0, 1.3, 1.4), put('jellyfish', 2.8, -3.4, 0, 1.9, 1.2), put('merfolk', -0.5, -2.8, 15, 0.35),
      ...each([[-0.3, 0.6, 1.3, 70], [-0.6, 0.5, 1.15, 100], [0, 0.45, 0.9, 50]], ([x, y, z, a]) => [put('fish_clown', x, z, a, y, 1.2)]), ...each([[1.7, 1.2, 0.4, -70], [2, 1.35, 0.1, -80], [1.5, 1.45, 0, -65]], ([x, y, z, a]) => [put('fish_tang', x, z, a, y)]), ...each([[-1.7, 1.45, 0.5, 80], [-2.1, 1.3, 0.3, 75]], ([x, y, z, a]) => [put('fish_angel', x, z, a, y, 1.2)]), ...each(range(0, 9), i => [put('fish_mackerel', -0.6 + (i % 3) * 0.5 + i * 0.07, -5 - Math.floor(i / 3) * 0.5, 80, 2.3 + Math.sin(i * 2) * 0.35)]), put('fish_puffer', 0.3, 1.6, -40, 1.2), put('fish_parrot', 2.6, -0.8, -100, 1.9), put('fish_tuna', -3.5, -6, 85, 2.9)],
  },
}

// What everyone is up to, by place and prop, in the order they stand there. path is a loop of [x, z] to walk round
const LIFE = {
  street: {
    person_suit: [{ path: [[-3.6, 0.9], [3.6, 0.9], [3.6, 1.3], [-3.6, 1.3]], from: 3.2, play: { move: 'walk', action: 'carry' } }], person_tshirt: [{ path: [[-3.9, 5], [-3.9, -14], [-4.4, -14], [-4.4, 5]], from: 3.4 }],
    person_flannel: [{ play: { move: 'relax', action: 'talk', look: [-3.6, 1.6, -0.6] } }], dog: [{ play: { move: 'sit_idle', look: [-4.5, 1.7, -2.4] } }], person_dress: [{ play: { action: 'wave', mood: 'joyful', look: 'eye' } }], person_casual: [{ play: { action: 'phone' } }],
    person_puffer: [{ path: [[3.9, 4], [3.9, -16], [4.5, -16], [4.5, 4]], from: 12, play: { move: 'walk' } }], worker: [{ play: { action: 'point', look: [1.9, 1, -3.4] } }], cat_black: [{ play: { look: [-3.2, 0.2, 3.4] } }], pigeon: [{ play: { move: 'peck' } }, { play: { move: 'walk' }, path: [[2.1, 2.7], [1.5, 3.1], [1.9, 3.5]] }, { play: { move: 'peck' } }],
  },
  home: { reader: [{ play: { action: 'read' } }], person_casual: [{ play: { action: 'phone', mood: 'happy' } }] },
  supermarket: {
    shopkeeper: [{ play: { move: 'relax', mood: 'happy', look: [1.3, 1.5, 3.9] } }], person_casual: [{ play: { action: 'phone' } }], person_tshirt: [{ play: { look: [-4.8, 1, -2.4] } }], person_flannel: [{ play: { action: 'hands_on_hips', look: [1.1, 1.1, -2.8] } }], person_puffer: [{ play: { look: [2.9, 1.2, -5.4] } }],
  },
  tavern: {
    drinker: [{ play: { action: 'drink', mood: 'happy' } }], diner: [{ play: { action: 'talk', mood: 'joyful', look: [-0.42, 1.2, -0.78] } }], innkeeper: [{ play: { action: 'hold', mood: 'happy', look: 'eye' } }], mage: [{ play: { look: [0.2, 1, 0] } }], orc: [{ play: { move: 'relax', mood: 'joyful', look: [0.5, 1.2, -0.6] } }], cat_black: [{ play: { look: [0.5, 0.9, -0.6] } }],
  },
  palace: {
    monarch: [{ play: { look: [0, 1.5, -2.9] } }], knight: [{ play: { look: [0, 1.5, -2.9] } }], guard: [{}, { play: { look: 'eye' } }], bishop: [{ play: { look: [-0.6, 1.5, -2.9] } }], knight_captain: [{ play: { look: [-0.6, 1.5, -2.9], action: 'fold_arms' } }], elf: [{ play: { action: 'bow' } }], priest: [{ play: { look: [-0.6, 1.5, -2.9] } }], person_suit: [{ play: { move: 'relax', action: 'think', look: [0, 1.5, -2.9] } }], cat_ginger: [{ play: { look: 'eye' } }],
  },
  kyoto: { person_casual: [{ play: { action: 'phone' } }], person_tshirt: [{ play: { move: 'stand', action: 'pray' } }], fox: [{ path: [[-3.4, 1.9], [-2.6, 3.2], [-4.2, 4], [-4.8, 2.4]], play: { move: 'walk' } }], pigeon: [{ play: { move: 'peck' } }, { play: { move: 'peck' } }], crow: [{ play: { look: 'eye' } }] },
  assyria: { explorer: [{ play: { look: [-2.5, 3, -0.4] } }], sheep: [{ play: { move: 'eat' } }, { play: { move: 'eat' } }], farmer: [{ play: { action: 'staff' } }] },
  orbit: { ship_fighter: [{ path: [[-24, 24], [2, 14], [24, 20], [4, 34]], play: { move: 'fly' } }, { path: [[-24, 24], [2, 14], [24, 20], [4, 34]], from: 3, play: { move: 'fly' } }], ship_shuttle: [{ path: [[-8, 16], [10, 2], [2, -8], [-12, 2]], play: { move: 'fly' } }] },
  moon_base: { ship_shuttle: [{ play: { move: 'still' } }], astronaut: [{ play: { action: 'salute' } }, { path: [[-1.2, 5], [0.4, 3.6], [-2.4, 3.2]], play: { move: 'walk' } }] },
  ship_bridge: { ship_captain: [{ play: { move: 'sit', mood: 'focused', look: [0, 1.5, 0] } }], operator: [{ play: { action: 'type' } }, { play: { action: 'type', mood: 'focused' } }], pilot: [{ play: { move: 'relax', action: 'talk', look: [0, 1.5, 0.1] } }], visitor: [{ play: { look: [0, 1.5, 0.1] } }] },
  hangar: { pilot: [{ play: { move: 'relax', action: 'talk', look: [-0.9, 1.6, 2.2] } }], worker: [{ play: { action: 'hands_on_hips', look: [-2.4, 1.6, 3.4] } }], trooper: [{ play: { action: 'guard' } }, { path: [[9.5, -6], [9.5, 0], [10.6, -2]], play: { move: 'walk' } }], ship_fighter: [{ play: { move: 'still' } }, { play: { move: 'still' } }], ship_dropship: [{ play: { move: 'still' } }], missile: [{ play: { move: 'still' } }], drone_combat: [{ path: [[-10.6, -3], [-9, 3], [-4, 5], [-3, -6]], play: { move: 'fly' } }] },
  control_room: { operator: [{ play: { action: 'type' } }, { play: { action: 'type', mood: 'focused' } }], scientist: [{ play: { look: [-0.4, 1.6, -2.75] } }], person_suit: [{ play: { move: 'relax', action: 'talk', look: [2.1, 1.5, -1.5] } }] },
  alien_temple: { visitor: [{ play: { look: 'eye' } }], acolyte: [{ play: { move: 'kneel', look: [0, 1.5, -2.3] } }, { play: { move: 'kneel', look: [0, 1.5, -2.3] } }], explorer: [{ play: { mood: 'surprised', look: [0, 1.6, -2.3] } }] },
  farmyard: {
    farmer: [{ play: { look: [0.6, 1, -2.1] } }], villager: [{ path: [[-3, 0.2], [-1.8, 2.4], [-2.4, 3.4], [-4, 1.6]], play: { move: 'walk' } }], cow: [{ play: { move: 'eat' } }, { play: { look: [-0.7, 1.6, 1.4] } }], cow_highland: [{ play: { move: 'eat' } }], pig: [{ path: [[4, -2.2], [5, -2], [5.6, -3], [4.6, -3.4]], play: { move: 'walk' } }], sheep: [{ play: { move: 'eat' } }],
    hen: [{ play: { move: 'peck' } }, { path: [[0.7, 4], [1.5, 4.3], [1.6, 3.7]], play: { move: 'walk' } }, { play: { move: 'peck' } }], rooster: [{ play: { look: 'eye' } }], chick: [{ play: { move: 'peck' } }, { play: { move: 'walk' }, path: [[1.15, 3.8], [0.9, 3.5], [1.2, 3.3]] }], dog: [{ play: { move: 'sit_idle', look: [-0.7, 1.7, 1.4] } }], cat_tabby: [{ play: { look: [1.4, 0.2, 3.4] } }],
    ranger: [{ path: [[-6.5, -4.6], [1.5, -4.6], [1.5, -5.6], [-6.5, -5.6]], from: 2.2, riding: { prop: 'horse', move: 'walk' } }],
  },
}
// Fish go round and round
const round = ([x, , z], a, r, n = 8) => range(0, n).map(i => [x + Math.cos((i / n) * 6.283 + a) * r * 1.5, z + Math.sin((i / n) * 6.283 + a) * r])
places.farmyard.props.push(put('ranger', -2, -4.6))
places.reef.props.push(put('shark', 3, -6.5, -90, 3.1, 0.8))
for (const [name, { props }] of Object.entries(places)) {
  const met = {}
  for (const spot of props) {
    const n = (met[spot.prop] = (met[spot.prop] ?? -1) + 1)
    Object.assign(spot, LIFE[name]?.[spot.prop]?.[n])
    if (/^(fish_(?!bowl)|shark)/.test(spot.prop)) Object.assign(spot, spot.prop === 'fish_mackerel' ? { path: round([0.2, 0, -5.5], 0, 2.2, 12), from: spot.at[0] * 1.4 + n * 0.13 } : { path: round(spot.at, spot.at[0] * 3, { shark: 2.6, fish_tuna: 1.6 }[spot.prop] ?? 0.45), from: n * 0.4 }, spot.prop === 'shark' && { from: 1 })
  }
}
places.reef.props.find(s => s.prop === 'merfolk').play = { move: 'undulate', mood: 'happy', look: 'eye' }

// The street goes dark at night like the rest of town
for (const part of places.street.parts) if (/^(facade_|shopfront)/.test(part.texture)) part.when = 'dark'
for (const l of places.street.lamps) l.when = 'dark'

const city = downtown({ put }), built = buildings(props)

// What sits in something, or is plugged straight into it, has its place from that
for (const place of [...Object.values(places), ...Object.values(built)]) {
  if (!place.props?.some(s => s.in)) continue
  const { wiring, problems } = wired(place, props)
  if (problems.length) throw new Error(problems.join('\n'))
  const near = v => v.map(n => +n.toFixed(5))
  place.props = place.props.map(s => (s.in || props[s.prop].ports?.some(p => p.tip) ? { prop: s.prop, at: near(wiring.item(s.id).at), turn: near(wiring.item(s.id).turn ?? [0, 0, 0]), ...(s.in ? s : { id: s.id }) } : s))
}
writeRecipes('places', Object.fromEntries([...Object.entries(places).flatMap(([name, place]) => (name === 'street' ? [[name, place], ['city', city], ['highstreet', highstreet()]] : [[name, place]])), ...Object.entries(built)]))
