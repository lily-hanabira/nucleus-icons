// Whole interiors and streets put together from the kit. Writes src/places.json
// eye and look are the first view. key is the one light that casts shadows, lamps light what is near them
import { range } from './pixels.mjs'
import { box, panel, lathe, tube, each, corners, room, ground, writeRecipes } from './prop-lib.mjs'

const put = (prop, x, z, turn = 0, y = 0, scale) => ({ prop, at: [x, y, z], ...(turn && { turn: [0, turn, 0] }), ...(scale && { scale }) })
const lamp = (at, color, power, reach, flicker) => ({ at, color, power, reach, ...(flicker && { flicker }) })
const glow = (sprite, at, size, alpha) => ({ sprite, at, size, ...(alpha && { alpha }) })
// A half round ceiling running away from the viewer
const vault = (texture, r, y, length, extra) => lathe(texture, [[r, 0], [r, length]], [0, y, length / 2], { arc: 180, turn: [-90, 0, 0], open: 'both', inside: true, sides: 14, shadow: false, ...extra })
const flat = list => list.flat(9)

const places = {
  street: {
    title: 'City street', eye: [-1.6, 1.7, 9], look: [1.2, 2.5, -8], fov: 68,
    key: { from: [-0.5, 0.75, 0.6], color: '#fbe08a', power: 1.5 }, ambient: '#9ad3fa', fill: 0.5, sky: { zenith: '#2f86e0', horizon: '#d6eefc' }, fog: { color: '#d6eefc', reach: 70 },
    lamps: [lamp([-4.2, 2.4, -1.4], '#fbe08a', 0.7, 2)],
    sprites: [glow('cloud_cumulus', [-14, 22, -60], 18), glow('cloud_cumulus', [20, 26, -70], 22)],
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
    props: [put('car', 1.9, -3.4, 180), put('car', -1.7, -14), put('street_lamp', -3.5, -3), put('street_lamp', 3.5, -8), put('street_lamp', -3.5, -14), put('bin', -3.7, 0.4, 0, 0.14), put('hydrant', 3.7, 1.6, 0, 0.14), put('traffic_light', 3.5, 2.6, 0, 0.14), put('bench_park', 4.4, -5.6, -90, 0.14), put('traffic_cone', 3.9, -0.6, 0, 0.14), put('barrier', 4.6, -2, 70, 0.14)],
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
    props: [put('sofa', -0.5, -1.95), put('armchair', -2.2, 0.5, 80), put('table_low', -0.5, -0.3, 0, 0, 0.9), put('lamp_floor', -2.5, -1.95), put('bookcase', 2.5, -2.2), put('drawers', 1.5, -2.2, 0, 0, 0.9), put('lamp_table', 1.6, -2.15, 0, 0.83), put('window_ledge', -3.16, 0.2, 90, 0.8), put('fruit_bowl', -0.3, -0.35, 20, 0.33), put('mug', -0.85, -0.15, 120, 0.33), put('speaker', 0.85, -2.2, 0, 0, 0.8)],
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
    props: [put('table_trestle', 0.2, 0.1, 8), put('bench', 0.25, 0.9, 8), put('bench', 0.05, -0.72, 8), put('keg', 3.4, -3.1, 0, 0.1), put('barrel', 3.5, -1.2), put('barrel', 3.3, -0.4, 40), put('sack', 2.7, -0.9), put('crate', -3.4, 1.4, 12), put('broom', -2.6, -3.2), put('stool', 1.6, -1.5), put('stool', 2.5, -1.5, 30), put('mug', 0.5, 0.2, 40, 0.765), put('mug', -0.5, -0.1, 160, 0.765), put('bread', 0, 0.15, 30, 0.765), put('cheese', -0.15, -0.12, 60, 0.765, 0.8), put('roast', 0.85, 0.08, 0, 0.77), put('bottle', 1.6, -2.2, 0, 1.08), put('bottle', 1.75, -2.25, 0, 1.08), put('goblet', 2.2, -2.1, 0, 1.08), put('lantern', 0.5, 0.2, 10, 1.9), put('lantern', 2.6, -2.6, 0, 1.75), put('cauldron', -2.75, -0.1, 0, 0, 0.8), put('chest', -1.2, 2.2, -150)],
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
    props: [...each([-5.4, -1.8, 1.8, 5.4].map(z => z + 1.8), z => [put('column', -3.2, z), put('column', 3.2, z)]), put('throne', 0, -6.6, 0, 0.32, 1.1), put('chandelier', 0, 2, 0, 2.9), put('chandelier', 0, -3, 0, 2.9), put('brazier', -1.7, -5.7, 0, 0.16), put('brazier', 1.7, -5.7, 0, 0.16), put('chair_cushioned', -2.2, 2.4, 90), put('chair_cushioned', 2.2, 2.4, -90), put('coin_pile', -1.3, -6.5, 0, 0.32), put('chest', 1.5, -6.7, -20, 0.32, 0.8), put('crown', 1.45, -6.1, 0, 0.34, 1.4)],
  },

  kyoto: {
    title: 'Temple in Kyoto', eye: [3.2, 1.7, 8.8], look: [-0.4, 1.95, -3], fov: 64,
    key: { from: [0.65, 0.6, 0.6], color: '#fbe08a', power: 1.6 }, ambient: '#d9c9f5', fill: 0.5, sky: { zenith: '#5cb0f2', horizon: '#f6c6da' }, fog: { color: '#f6c6da', reach: 60 },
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
    props: [put('torii', 0, 2.4, 0, 0, 1), put('lantern_stone', -2, 0.6), put('lantern_stone', 2, -0.6, 30), put('lantern_paper_red', -1.6, -2.9, 0, 1.9), put('lantern_paper_red', 1.6, -2.9, 0, 1.9), put('bell_temple', -5.2, 0.8, 30), put('andon', -0.8, -3, 0, 0.64, 0.8), put('bucket', 2.8, -1.9, 0, 0, 0.9)],
  },

  assyria: {
    title: 'Assyrian ruins', eye: [1.8, 1.6, 8.8], look: [-0.5, 2.4, -3], fov: 64,
    key: { from: [0.7, 0.65, 0.5], color: '#fbe08a', power: 1.9 }, ambient: '#f2b544', fill: 0.36, sky: { zenith: '#2f86e0', horizon: '#f3dca2' }, fog: { color: '#f3dca2', reach: 46 },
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
    props: [put('guardian', -2.5, -0.4), put('guardian', 2.5, -0.4), put('brazier', -1.7, 0.8 + 0.4), put('brazier', 1.7, 0.8 + 0.4), put('obelisk', -5, 1), put('tablet', 4.4, 3.2, -30, 0, 1.6), put('pot_clay', -4, 2.6, 0, 0, 1.2), put('pot_clay', -4.5, 2.2, 60, 0, 0.9)],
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
    props: [put('console', -1.3, -1.6), put('console', 0.5, -1.6), put('chair_office', -1.2, -0.5, 160), put('chair_office', 0.7, -0.4, 200), ...each([-2.7, -1.95, -1.2, -0.45], z => [put('server_rack', -3.5, z, 90)]), put('desk', 3.2, 0.6, -90), put('computer', 3.2, 0.7, -90, 0.75), put('crate_metal', -3.2, 1, 80), put('generator', 3, -1.6, -90, 0, 0.8), put('mug', 3, 0, 30, 0.75)],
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
    props: [put('alien_console', 0, -1.2, 0, 0, 1.2), put('alien_pylon', -2.6, 1.2, 0, 0, 0.9), put('alien_pylon', 2.6, 1.2, 40, 0, 0.9), put('alien_pod', -3.6, -2.5), put('alien_pod', -2.9, -3.1, 70, 0, 0.8), put('alien_pod', 3.5, -2.8, 20, 0, 1.1), put('alien_fungus', 4.2, 3.2, 40, 0, 1.3), put('alien_fungus', -4.1, 2.4, 120, 0, 1.1), put('alien_obelisk', -2.6, -5, 0, 0.1), put('alien_obelisk', 2.6, -5, 0, 0.1), put('alien_arch', 0, 0.4, 0, 0, 2)],
  },
}

writeRecipes('places', places)
