// Furniture, tools, food and fittings built from simple shapes wearing the kit textures. Writes src/props.json
import { range } from './pixels.mjs'
import { box, panel, lathe, tube, ball, each, corners, ring, shift, writeRecipes } from './prop-lib.mjs'
import { beasts } from './kit/beasts.mjs'
import { worlds } from './kit/worlds.mjs'
import { stations } from './kit/stations.mjs'
import { ships } from './kit/ships.mjs'
import { living } from './kit/living.mjs'
import { groceries } from './kit/goods.mjs'
import { brands } from './kit/branded.mjs'
import { freshGoods } from './kit/fresh.mjs'
import { larder } from './kit/larder.mjs'
import { shopFloor } from './kit/shop.mjs'
import { streets } from './kit/streets.mjs'
import { structures } from './kit/structures.mjs'
import { fronts } from './kit/fronts.mjs'
import { fittings } from './kit/fittings.mjs'
import { vehicles } from './kit/vehicles.mjs'
import { instruments } from './kit/instruments.mjs'
import { weighed } from './kit/weights.mjs'
import { wiring } from './kit/wiring.mjs'
import { computers } from './kit/computers.mjs'
import { atelier } from './kit/atelier.mjs'
import { blisters } from './kit/blisters.mjs'
import { laptops } from './kit/laptops.mjs'
import { peripherals } from './kit/peripherals.mjs'
import { variants } from './kit/variants.mjs'
import { bench } from './kit/bench.mjs'
import { retail } from './kit/retail.mjs'
import { books } from './kit/books.mjs'
import { village } from './kit/village.mjs'
import { furniture, handedOff } from './kit/furniture.mjs'

const props = {}
let group = ''
const kind = name => { group = name }
const prop = (name, ...parts) => { props[name] = { group, parts: parts.flat(9).filter(Boolean) } }
// Something with bones. rig says how it is built and how it stands, for rig.js
const rigged = (name, rig, parts) => { props[name] = { group, rig, parts } }
const legs = (texture, w, d, h, thick = 0.05) => each(corners(w / 2 - thick / 2, d / 2 - thick / 2), ([x, z]) => box(texture, [thick, h, thick], [x, 0, z]))

kind('seating')
prop('chair_wood',
  legs('wood_oak', 0.42, 0.42, 0.44), box('wood_oak', [0.46, 0.04, 0.46], [0, 0.44, 0]),
  each([-0.185, 0.185], x => box('wood_oak', [0.05, 0.5, 0.05], [x, 0.48, -0.185])),
  each([0.6, 0.74, 0.88], y => box('wood_oak', [0.36, 0.07, 0.025], [0, y, -0.185])))
prop('chair_cushioned',
  legs('wood_walnut', 0.5, 0.48, 0.4), box('wood_walnut', [0.54, 0.07, 0.52], [0, 0.38, 0]),
  box('cushion_red', [0.5, 0.09, 0.48], [0, 0.45, 0.01], { taper: [0.92, 0.92], tile: 0.5 }),
  each([-0.24, 0.24], x => box('wood_walnut', [0.05, 0.62, 0.06], [x, 0.45, -0.22])),
  box('wood_walnut', [0.54, 0.08, 0.06], [0, 1.03, -0.22]), box('cushion_red', [0.42, 0.46, 0.08], [0, 0.55, -0.2], { tile: 0.42 }))
prop('armchair',
  each(corners(0.36, 0.32), ([x, z]) => tube('wood_walnut', 0.03, 0.12, [x, 0, z], { sides: 6 })),
  box('velvet_green', [0.9, 0.24, 0.8], [0, 0.12, 0]), box('cushion_green', [0.58, 0.14, 0.62], [0, 0.36, 0.08], { taper: [0.94, 0.94], tile: 0.6 }),
  box('cushion_green', [0.66, 0.62, 0.18], [0, 0.36, -0.31], { tile: 0.6 }),
  each([-0.38, 0.38], x => [box('velvet_green', [0.14, 0.26, 0.78], [x, 0.36, 0]), tube('velvet_green', 0.09, 0.8, [x, 0.62, -0.4], { turn: [90, 0, 0], sides: 8 })]))
prop('sofa',
  each(corners(0.86, 0.34), ([x, z]) => box('wood_walnut', [0.06, 0.1, 0.06], [x, 0, z])),
  box('cushion_velvet_blue', [1.9, 0.26, 0.84], [0, 0.1, 0], { tile: 0.8 }),
  each([-0.42, 0.42], x => [box('velvet_blue', [0.82, 0.15, 0.64], [x, 0.36, 0.08], { taper: [0.96, 0.94] }), box('velvet_blue', [0.82, 0.46, 0.16], [x, 0.46, -0.28], { turn: [-8, 0, 0] })]),
  each([-0.92, 0.92], x => box('velvet_blue', [0.16, 0.54, 0.84], [x, 0.1, 0])), box('velvet_blue', [1.9, 0.7, 0.12], [0, 0.1, -0.4]),
  box('pillow_linen', [0.38, 0.34, 0.12], [-0.6, 0.52, -0.08], { turn: [-18, 14, 8], fit: 'face' }), box('seigaiha', [0.38, 0.34, 0.12], [0.62, 0.52, -0.08], { turn: [-18, -14, -6], tile: 0.4 }))
prop('stool', each(corners(0.12, 0.12), ([x, z]) => box('wood_oak', [0.05, 0.5, 0.05], [x, 0, z], { turn: [z * 40, 0, -x * 40] })), tube('wood_oak', 0.19, 0.06, [0, 0.46, 0]))
prop('bench', each([-0.62, 0.62], x => box('wood_beam_dark', [0.08, 0.42, 0.3], [x, 0, 0])), box('wood_beam', [1.6, 0.07, 0.34], [0, 0.42, 0]), box('wood_beam_dark', [1.2, 0.06, 0.05], [0, 0.18, 0]))
prop('bench_park',
  each([-0.65, 0.65], x => [box('iron_cast', [0.06, 0.44, 0.42], [x, 0, 0]), box('iron_cast', [0.05, 0.5, 0.05], [x, 0.4, -0.22], { turn: [-12, 0, 0] })]),
  each([-0.15, 0, 0.15], z => box('wood_planks_painted', [1.6, 0.04, 0.12], [0, 0.44, z])), each([0.54, 0.7], y => box('wood_planks_painted', [1.6, 0.12, 0.04], [0, y, -0.25 - (y - 0.54) * 0.2], { turn: [-12, 0, 0] })))
prop('pew', each([-0.95, 0.95], x => box('wood_walnut', [0.08, 0.95, 0.5], [x, 0, 0])), box('wood_walnut', [1.84, 0.05, 0.4], [0, 0.42, 0.04]), box('panel_walnut', [1.84, 0.5, 0.05], [0, 0.45, -0.2], { turn: [-6, 0, 0], tile: 0.5 }), box('wood_walnut', [1.84, 0.4, 0.04], [0, 0, -0.12]))
prop('throne',
  box('marble_red', [1.3, 0.16, 1.2], [0, 0, 0.1]), box('gold_leaf', [0.9, 0.36, 0.7], [0, 0.16, 0]), box('cushion_red', [0.72, 0.12, 0.62], [0, 0.52, 0.04], { tile: 0.5 }),
  box('gilded_panel', [0.94, 1.5, 0.12], [0, 0.4, -0.34]), box('cushion_red', [0.66, 0.96, 0.08], [0, 0.62, -0.26], { tile: 0.5 }), box('gold_leaf', [0.94, 0.3, 0.12], [0, 1.9, -0.34], { taper: [0, 1] }),
  each([-0.42, 0.42], x => [box('gilded_panel', [0.1, 0.34, 0.62], [x, 0.52, 0]), ball('gold_hammered', 0.08, [x, 0.84, 0.3]), ball('gem_ruby', 0.07, [x, 1.9, -0.34], { sides: 8, rings: 4, facet: true })]))
prop('chair_office',
  ring(5, 0.16, ([x, z], a) => [box('plastic_black', [0.05, 0.04, 0.32], [x, 0.06, z], { turn: [0, a, 0] }), ball('rubber', 0.035, [x * 1.9, 0, z * 1.9], { sides: 6, rings: 4 })]),
  tube('chrome', 0.03, 0.38, [0, 0.08, 0], { sides: 8 }), box('carpet_office', [0.5, 0.09, 0.48], [0, 0.46, 0.02], { taper: [0.9, 0.9], tile: 0.5 }),
  box('plastic_black', [0.06, 0.3, 0.04], [0, 0.46, -0.24]), box('carpet_office', [0.46, 0.56, 0.08], [0, 0.66, -0.25], { turn: [-6, 0, 0], tile: 0.5 }),
  each([-0.28, 0.28], x => [box('plastic_black', [0.05, 0.03, 0.28], [x, 0.7, 0.02]), box('plastic_black', [0.03, 0.22, 0.04], [x, 0.49, -0.02])]))

kind('furniture')
prop('table_dining', legs('wood_oak', 1.5, 0.84, 0.7, 0.08), box('wood_oak', [1.4, 0.09, 0.74], [0, 0.63, 0]), box('wood_oak', [1.62, 0.05, 0.95], [0, 0.72, 0]))
prop('table_trestle', each([-0.6, 0.6], x => [box('wood_beam_dark', [0.1, 0.7, 0.12], [x, 0, 0.16], { turn: [-14, 0, 0] }), box('wood_beam_dark', [0.1, 0.7, 0.12], [x, 0, -0.16], { turn: [14, 0, 0] })]), box('wood_beam_dark', [1.2, 0.08, 0.08], [0, 0.34, 0]), box('wood_planks', [1.9, 0.07, 0.86], [0, 0.69, 0]))
prop('table_low', each(corners(0.5, 0.3), ([x, z]) => box('wood_lacquer_black', [0.07, 0.3, 0.07], [x, 0, z])), box('wood_lacquer_black', [1.2, 0.06, 0.8], [0, 0.3, 0]))
prop('desk', box('laminate_oak', [1.6, 0.04, 0.75], [0, 0.71, 0]), box('laminate_oak', [0.04, 0.71, 0.7], [-0.76, 0, 0]), box('plastic_white', [0.42, 0.68, 0.64], [0.55, 0.02, 0], { faces: { front: 'drawers' } }), box('laminate_oak', [1.1, 0.4, 0.03], [-0.2, 0.3, -0.3]))
prop('bed',
  each(corners(0.72, 0.98), ([x, z]) => box('wood_cherry', [0.08, z < 0 ? 0.9 : 0.5, 0.08], [x, 0, z])), box('wood_cherry', [1.44, 0.22, 2], [0, 0.16, 0]),
  box('panel_walnut', [1.36, 0.5, 0.05], [0, 0.36, -0.98], { tile: 0.5 }), box('wood_cherry', [1.52, 0.07, 0.1], [0, 0.86, -0.98]), box('mattress_ticking', [1.36, 0.2, 1.9], [0, 0.36, 0], { tile: 0.6 }),
  box('duvet_blue', [1.46, 0.12, 1.32], [0, 0.5, 0.3], { taper: [0.95, 0.96], tile: 0.8 }), box('duvet_blue', [1.47, 0.2, 1.3], [0, 0.34, 0.31], { tile: 0.8 }), box('duvet_white', [1.46, 0.135, 0.22], [0, 0.5, -0.42], { tile: 0.8 }),
  each([-0.34, 0.34], x => box('pillow_linen', [0.58, 0.15, 0.36], [x, 0.56, -0.72], { turn: [12, 0, 0], taper: [0.8, 0.7], fit: 'face' })))
prop('futon', box('tatami', [1.2, 0.04, 2.1], [0, 0, 0]), box('duvet_white', [1, 0.1, 1.9], [0, 0.04, 0], { taper: [0.96, 0.98] }), box('seigaiha', [1.06, 0.08, 1.2], [0, 0.12, 0.35], { taper: [0.95, 0.96], tile: 0.8 }), box('pillow_linen', [0.5, 0.12, 0.28], [0, 0.14, -0.72], { taper: [0.8, 0.7], fit: 'face' }))
prop('wardrobe', box('wood_pine', [1.2, 1.9, 0.6], [0, 0.08, 0], { faces: { front: 'cupboard' } }), box('wood_pine', [1.3, 0.08, 0.68], [0, 1.98, 0]), box('wood_pine', [1.26, 0.08, 0.64], [0, 0, 0]))
prop('drawers', box('wood_oak', [0.95, 0.82, 0.5], [0, 0.06, 0], { faces: { front: 'drawers' } }), box('wood_oak', [1.02, 0.04, 0.55], [0, 0.88, 0]), each(corners(0.42, 0.2), ([x, z]) => box('wood_oak', [0.06, 0.06, 0.06], [x, 0, z])))
prop('bookcase', box('wood_walnut', [1.1, 1.9, 0.34], [0, 0.06, 0], { faces: { front: 'shelf_books' } }), box('wood_walnut', [1.18, 0.07, 0.4], [0, 1.96, 0]), box('wood_walnut', [1.14, 0.06, 0.36], [0, 0, 0]))
prop('shelf_wall', each([0, 0.36], y => box('wood_pine', [1.1, 0.04, 0.26], [0, y, 0.13])), each([-0.42, 0.42], x => box('iron_wrought', [0.03, 0.44, 0.03], [x, -0.06, 0.015])),
  each([-0.4, -0.22, -0.02], (x, i) => tube(['ceramic_blue', 'pot_clay', 'ceramic_celadon'][i], 0.07, 0.16 + i * 0.03, [x, 0.04, 0.13], { top: 0.05 })), box('wood_walnut', [0.5, 0.26, 0.17], [0.2, 0.4, 0.13], { faces: { front: 'shelf_books' }, repeat: [1, 0.3] }))
prop('window_ledge',
  panel('window_sash', [1, 1.25], [0, 0.1, 0.02]), box('wood_pine', [1.3, 0.05, 0.3], [0, 0.06, 0.15]), each([-0.4, 0.4], x => box('wood_pine', [0.05, 0.18, 0.2], [x, -0.12, 0.1], { taper: [1, 1] })),
  tube('pot_clay', 0.075, 0.16, [0.36, 0.11, 0.16], { top: 0.1 }), ball('leaves', 0.15, [0.36, 0.24, 0.16], { sides: 8, rings: 4, tile: 0.4 }),
  each([-0.6, 0.6], x => box('curtain_cream', [0.26, 1.45, 0.06], [x, 0.05, 0.08], { tile: 0.8 })), tube('wood_walnut', 0.02, 1.6, [-0.8, 1.5, 0.08], { turn: [0, 0, -90], sides: 6 }))
prop('mirror_standing', box('wood_walnut', [0.56, 1.5, 0.05], [0, 0.12, 0], { turn: [-8, 0, 0], faces: { front: 'mirror' } }), each([-0.31, 0.31], x => box('wood_walnut', [0.05, 1.15, 0.05], [x, 0, -0.08])), each([-0.31, 0.31], x => box('wood_walnut', [0.05, 0.05, 0.5], [x, 0, -0.06])))
prop('folding_screen', each(range(0, 4), i => box('wood_lacquer_black', [0.6, 1.5, 0.03], [(i - 1.5) * 0.56, 0, 0], { turn: [0, i % 2 ? 22 : -22, 0], faces: { front: 'byobu_gold' } })))

kind('lighting')
prop('lamp_table', tube('ceramic_celadon', 0.09, 0.03), lathe('ceramic_celadon', [[0.05, 0], [0.1, 0.08], [0.11, 0.15], [0.05, 0.26], [0.03, 0.3]], [0, 0.03, 0]), tube('gold_hammered', 0.012, 0.1, [0, 0.32, 0], { sides: 6 }), tube('lamp_shade', 0.18, 0.22, [0, 0.38, 0], { top: 0.11, open: 'both', double: true, fit: 'face' }))
prop('lamp_floor', tube('iron_cast', 0.15, 0.03), tube('iron_wrought', 0.015, 1.4, [0, 0.03, 0], { sides: 6 }), tube('lamp_shade', 0.24, 0.28, [0, 1.36, 0], { top: 0.15, open: 'both', double: true, fit: 'face' }))
prop('lamp_desk', tube('plastic_green', 0.1, 0.03), box('chrome', [0.02, 0.34, 0.02], [0, 0.02, 0], { turn: [-20, 0, 0] }), box('chrome', [0.02, 0.3, 0.02], [0, 0.33, -0.11], { turn: [55, 0, 0] }), lathe('plastic_green', [[0.1, 0], [0.07, 0.08], [0.03, 0.12]], [0, 0.42, 0.15], { open: 'bottom', double: true }), ball('light_bulb', 0.045, [0, 0.42, 0.15], { sides: 8, rings: 4 }))
prop('lantern', box('iron_wrought', [0.2, 0.03, 0.2]), box('iron_wrought', [0.16, 0.24, 0.16], [0, 0.03, 0], { faces: Object.fromEntries(['front', 'back', 'left', 'right'].map(s => [s, 'lantern_glass'])) }), box('iron_wrought', [0.22, 0.1, 0.22], [0, 0.27, 0], { taper: [0.25, 0.25] }), tube('iron_wrought', 0.012, 0.06, [0, 0.37, 0], { sides: 5 }))
prop('lantern_paper_red', tube('wood_lacquer_black', 0.1, 0.03), lathe('lamp_paper_red', [[0.1, 0], [0.17, 0.08], [0.2, 0.22], [0.17, 0.36], [0.1, 0.44]], [0, 0.03, 0], { repeat: [2, 1], sides: 12 }), tube('wood_lacquer_black', 0.1, 0.03, [0, 0.47, 0]))
prop('andon', box('wood_lacquer_black', [0.34, 0.04, 0.34]), box('lamp_paper', [0.26, 0.52, 0.26], [0, 0.1, 0]), each(corners(0.14, 0.14), ([x, z]) => box('wood_lacquer_black', [0.025, 0.66, 0.025], [x, 0.02, z])), box('wood_lacquer_black', [0.32, 0.03, 0.32], [0, 0.66, 0]))
prop('lantern_stone', tube('granite', 0.34, 0.14, [0, 0, 0], { sides: 6, facet: true }), tube('granite', 0.12, 0.6, [0, 0.14, 0], { sides: 8 }), tube('granite', 0.18, 0.12, [0, 0.74, 0], { top: 0.3, sides: 6, facet: true }), box('lantern_stone', [0.34, 0.34, 0.34], [0, 0.86, 0]), lathe('mossy_stone', [[0.46, 0], [0.42, 0.06], [0.14, 0.24], [0.06, 0.28]], [0, 1.2, 0], { sides: 6, facet: true }), ball('granite', 0.08, [0, 1.46, 0], { squash: 1.3 }))
prop('chandelier',
  tube('gold_hammered', 0.015, 0.7, [0, 0.62, 0], { sides: 6 }), lathe('gold_hammered', [[0.02, 0], [0.1, 0.08], [0.06, 0.2], [0.09, 0.3], [0.03, 0.6]], [0, 0.05, 0]),
  tube('chandelier_crystal', 0.5, 0.24, [0, 0.06, 0], { open: 'both', double: true, top: 0.56, repeat: [5, 1] }), tube('chandelier_crystal', 0.28, 0.2, [0, -0.1, 0], { open: 'both', double: true, top: 0.3, repeat: [3, 1] }), tube('trim_gilded', 0.57, 0.06, [0, 0.29, 0], { open: 'both', double: true }),
  ring(10, 0.56, ([x, z]) => [tube('wax', 0.02, 0.1, [x, 0.35, z], { sides: 6 }), ball('light_bulb', 0.025, [x, 0.45, z], { sides: 6, rings: 4, squash: 1.6 })]))
prop('street_lamp', tube('iron_cast', 0.14, 0.4, [0, 0, 0], { top: 0.08, sides: 8 }), tube('iron_cast', 0.05, 2.9, [0, 0.4, 0], { sides: 8 }), box('iron_cast', [0.5, 0.04, 0.04], [0, 2.9, 0]), box('iron_wrought', [0.2, 0.34, 0.2], [0, 3.3, 0], { faces: Object.fromEntries(['front', 'back', 'left', 'right'].map(s => [s, 'lantern_glass'])) }), box('iron_cast', [0.3, 0.16, 0.3], [0, 3.64, 0], { taper: [0.2, 0.2] }))
prop('brazier', each([0, 120, 240], a => box('bronze_gate_band', [0.05, 0.9, 0.05], [Math.sin(a / 57.3) * 0.2, 0, Math.cos(a / 57.3) * 0.2], { turn: [-10, a, 0], along: 'y' })), lathe('metal_copper', [[0.1, 0], [0.3, 0.1], [0.38, 0.24]], [0, 0.78, 0], { open: 'top', double: true }), tube('forge_coals', 0.35, 0.02, [0, 0.95, 0], { tile: 0.5 }))

kind('workshop')
prop('anvil',
  tube('bark_oak', 0.28, 0.46, [0, 0, 0], { cap: 'wood_log_end' }), box('anvil_iron', [0.34, 0.08, 0.24], [0, 0.46, 0], { taper: [0.8, 0.8] }), box('anvil_iron', [0.2, 0.12, 0.14], [0, 0.54, 0]), box('anvil_iron', [0.42, 0.12, 0.18], [0.02, 0.66, 0]),
  lathe('anvil_iron', [[0.075, 0], [0.06, 0.14], [0.02, 0.28]], [-0.18, 0.71, 0], { turn: [0, 0, 90], sides: 8 }))
prop('forge',
  box('firebrick', [1.3, 0.72, 0.95]), each([[0, -0.4, 1.3, 0.16], [0, 0.42, 1.3, 0.12]], ([x, z, w, d]) => box('firebrick', [w, 0.14, d], [x, 0.72, z])), each([-0.58, 0.58], x => box('firebrick', [0.14, 0.14, 0.72], [x, 0.72, 0])),
  panel('forge_coals', [1.04, 0.7], [0, 0.8, 0.36], { turn: [-90, 0, 0], tile: 0.6 }), each(corners(0.57, 0.4), ([x, z]) => box('iron_wrought', [0.07, 0.66, 0.07], [x, 0.86, z])),
  box('steel_riveted', [1.36, 0.7, 1], [0, 1.5, 0], { taper: [0.36, 0.4], tile: 0.8, faces: { bottom: 'soot' } }), box('firebrick', [0.46, 1, 0.38], [0, 2.2, 0]), box('metal_hot', [0.04, 0.03, 0.5], [0.2, 0.84, 0.28], { turn: [4, 20, 0], tile: 0.4 }))
prop('hammer', tube('wood_oak', 0.016, 0.32, [0, 0, 0], { sides: 6 }), box('anvil_iron', [0.14, 0.055, 0.055], [0.01, 0.3, 0], { tile: 0.3 }))
prop('tongs', each([-1, 1], s => box('iron_wrought', [0.015, 0.5, 0.015], [s * 0.04, 0, 0], { turn: [0, 0, s * 7] })))
prop('grindstone', each([-0.2, 0.2], x => box('wood_beam_dark', [0.06, 0.62, 0.3], [x, 0, 0], { taper: [1, 0.3] })), tube('sandstone', 0.28, 0.12, [0.06, 0.6, 0], { turn: [0, 0, 90], sides: 16 }), tube('iron_wrought', 0.02, 0.6, [0.3, 0.6, 0], { turn: [0, 0, 90], sides: 6 }))
prop('broom', tube('wood_pine', 0.014, 1.15, [0, 0.3, 0], { sides: 6 }), lathe('broom_bristles', [[0.14, 0], [0.11, 0.16], [0.035, 0.32]], [0, 0, 0], { fit: 'face', repeat: [2, 1], sides: 8 }))
prop('bucket', lathe('bucket_side', [[0.12, 0], [0.165, 0.28]], [0, 0, 0], { open: 'top', double: true, fit: 'face' }), tube('water', 0.15, 0.01, [0, 0.2, 0], { tile: 0.4 }), lathe('iron_wrought', [[0.165, 0], [0.165, 0.012]], [0, 0.27, -0.005], { arc: 180, turn: [-70, 0, 0], open: 'both', double: true }))
prop('barrel', lathe('barrel_side', [[0.25, 0], [0.31, 0.22], [0.33, 0.42], [0.31, 0.62], [0.25, 0.84]], [0, 0, 0], { fit: 'face', repeat: [2, 1], cap: 'barrel_lid', sides: 14 }))
prop('keg', lathe('barrel_side', [[0.25, 0], [0.31, 0.22], [0.33, 0.42], [0.31, 0.62], [0.25, 0.84]], [0, 0.4, -0.42], { fit: 'face', repeat: [2, 1], cap: 'barrel_lid', sides: 14, turn: [90, 0, 0] }), each([-0.25, 0.25], z => box('wood_beam_dark', [0.7, 0.16, 0.1], [0, 0, z])), tube('gold_hammered', 0.02, 0.12, [0, 0.2, 0.42], { turn: [90, 0, 0], sides: 6 }))
prop('barrel_oil', tube('barrel_oil', 0.29, 0.88, [0, 0, 0], { repeat: [1, 1], cap: 'steel_riveted', sides: 16 }), tube('iron_cast', 0.04, 0.02, [0.16, 0.88, 0], { sides: 8 }))
prop('crate', box('crate_wood', [0.7, 0.7, 0.7]))
prop('crate_metal', box('crate_metal', [1.1, 0.6, 0.7]), each([-0.56, 0.56], x => box('rubber', [0.03, 0.05, 0.22], [x, 0.36, 0])))
prop('chest',
  box('chest_side', [0.9, 0.42, 0.54]), lathe('wood_beam_banded', [[0.27, 0], [0.27, 0.9]], [-0.45, 0.42, 0], { arc: 180, turn: [-90, 0, -90], open: 'both', sides: 8, repeat: [1.5, 1], along: 'y' }),
  each([-0.45, 0.45], x => lathe('wood_cherry', [[0.27, 0], [0.001, 0.001]], [x, 0.42, 0], { arc: 180, turn: [-90, 0, -90], sides: 8, double: true })), box('gold_hammered', [0.12, 0.16, 0.03], [0, 0.34, 0.28], { tile: 0.3 }))
prop('sack', lathe('sack', [[0.18, 0], [0.24, 0.12], [0.22, 0.32], [0.09, 0.46], [0.13, 0.54]], [0, 0, 0], { tile: 0.5, sides: 10 }), tube('rope_coil', 0.1, 0.03, [0, 0.44, 0], { tile: 0.2 }))
prop('basket', lathe('basket_wicker', [[0.2, 0], [0.27, 0.24]], [0, 0, 0], { open: 'top', double: true, tile: 0.4 }), lathe('wicker', [[0.26, 0], [0.26, 0.03]], [0, 0.22, 0], { arc: 180, turn: [-90, 0, 0], open: 'both', double: true }))
prop('ladder', each([-0.2, 0.2], x => box('wood_pine', [0.05, 2.2, 0.04], [x, 0, 0])), each(range(0, 7), i => box('wood_pine', [0.4, 0.03, 0.03], [0, 0.2 + i * 0.3, 0])))

kind('kitchen')
prop('cauldron', lathe('pot_iron', [[0.12, 0], [0.28, 0.1], [0.32, 0.26], [0.25, 0.42], [0.28, 0.46]], [0, 0.1, 0], { open: 'top', double: true }), tube('slime', 0.27, 0.01, [0, 0.46, 0], { tile: 0.4 }), ring(3, 0.18, ([x, z]) => tube('iron_cast', 0.03, 0.16, [x, 0, z], { sides: 6 })))
prop('pot_clay', lathe('pot_clay', [[0.1, 0], [0.2, 0.14], [0.19, 0.3], [0.09, 0.42], [0.12, 0.48]], [0, 0, 0], { open: 'top', double: true, fit: 'face', repeat: [2, 1] }))
prop('pan_copper', tube('pot_copper', 0.15, 0.08, [0, 0, 0], { top: 0.17, open: 'top', double: true, tile: 0.4 }), box('iron_wrought', [0.03, 0.02, 0.24], [0, 0.06, 0.28]))
prop('sink', box('plastic_white', [1, 0.8, 0.6], [0, 0, 0], { faces: { front: 'cupboard', top: null } }), box('laminate_walnut', [1.04, 0.05, 0.64], [0, 0.8, 0]), panel('sink_steel', [0.6, 0.44], [0, 0.855, 0.24], { turn: [-90, 0, 0] }), tube('chrome', 0.018, 0.26, [0, 0.85, -0.25], { sides: 6 }), box('chrome', [0.03, 0.03, 0.2], [0, 1.09, -0.16]), each([-0.12, 0.12], x => tube('chrome', 0.025, 0.06, [x, 0.85, -0.25], { sides: 6 })))
prop('basin_pedestal', tube('porcelain', 0.13, 0.7, [0, 0, 0], { top: 0.09 }), lathe('porcelain', [[0.12, 0], [0.27, 0.12], [0.3, 0.18]], [0, 0.68, 0], { open: 'top' }), tube('basin', 0.3, 0.005, [0, 0.86, 0]), tube('chrome', 0.016, 0.12, [0, 0.86, -0.22], { sides: 6 }), box('chrome', [0.025, 0.025, 0.12], [0, 0.97, -0.17]))
prop('stove', box('enamel_white', [0.62, 0.86, 0.6], [0, 0.04, 0]), panel('glass_smoked', [0.44, 0.3], [0, 0.22, 0.305], { repeat: [1, 1] }), box('plastic_black', [0.5, 0.36, 0.01], [0, 0.19, 0.296]), box('chrome', [0.46, 0.025, 0.04], [0, 0.6, 0.32]), each([-0.2, -0.07, 0.07, 0.2], x => tube('plastic_black', 0.025, 0.03, [x, 0.78, 0.3], { turn: [90, 0, 0], sides: 8 })), each(corners(0.15, 0.14), ([x, z]) => tube('iron_cast', 0.1, 0.02, [x, 0.9, z], { tile: 0.2 })))
prop('fridge', box('enamel_white', [0.68, 1.1, 0.62], [0, 0.04, 0]), box('enamel_white', [0.68, 0.56, 0.62], [0, 1.16, 0]), each([[0.7, 0.36], [1.24, 0.28]], ([y, h]) => box('chrome', [0.03, h, 0.04], [0.26, y, 0.33])), box('sticky_notes', [0.2, 0.2, 0.005], [-0.14, 0.82, 0.315], { fit: 'face' }))
prop('bowl', lathe('ceramic_blue', [[0.05, 0], [0.12, 0.04], [0.16, 0.1]], [0, 0, 0], { open: 'top', double: true, tile: 0.3 }))
prop('mug', tube('wood_oak', 0.05, 0.12, [0, 0, 0], { sides: 8, tile: 0.25, cap: 'foam_sponge' }), box('wood_oak', [0.05, 0.07, 0.015], [0.07, 0.025, 0], { tile: 0.25 }))
prop('bottle', lathe('glass_green', [[0.04, 0], [0.04, 0.16], [0.015, 0.22], [0.015, 0.28]], [0, 0, 0], { sides: 8 }), tube('cork', 0.014, 0.03, [0, 0.275, 0], { sides: 6, tile: 0.2 }), tube('paper', 0.042, 0.07, [0, 0.05, 0], { open: 'both', tile: 0.2 }))

kind('food')
const fruit = (name, texture, r, squash, extra) => prop(name, ball(texture, r, [0, 0, 0], { squash, fit: 'face', ...extra }), tube('bark_oak', r * 0.1, r * 0.4, [0, r * squash * 1.95, 0], { sides: 4, tile: 0.1 }))
fruit('apple_red', 'apple_red', 0.045, 0.92)
fruit('apple_green', 'apple_green', 0.045, 0.92)
fruit('orange', 'orange', 0.046, 0.96)
fruit('lemon', 'lemon', 0.032, 1.3)
fruit('strawberry', 'strawberry', 0.022, 1.2)
fruit('pumpkin', 'pumpkin', 0.2, 0.72, { repeat: [2, 1], sides: 16 })
fruit('melon', 'melon', 0.1, 0.95, { repeat: [2, 1] })
prop('watermelon_cut', lathe('watermelon', range(0, 5).map(i => [Math.sin((i / 4) * Math.PI / 2) * 0.15, 0.17 * (1 - Math.cos((i / 4) * Math.PI / 2))]), [0, 0, 0], { fit: 'face', repeat: [2, 1], cap: 'watermelon_flesh', sides: 14 }))
prop('banana', each([-2, -1, 0, 1, 2], i => tube(Math.abs(i) === 2 ? 'banana' : 'lemon', 0.02 - Math.abs(i) * 0.002, 0.05, [i * 0.04, i * i * 0.008, 0], { turn: [0, 0, -90 + i * 14], sides: 6, fit: 'face' })))
prop('grapes', range(0, 16).map(i => ball('grapes', 0.018, [Math.sin(i * 2.4) * (0.05 - i * 0.002), 0.1 - Math.floor(i / 3) * 0.02, Math.cos(i * 2.4) * (0.05 - i * 0.002)], { sides: 6, rings: 4, fit: 'face' })))
prop('bread', lathe('bread_crust', [[0, 0], [0.05, 0.03], [0.065, 0.12], [0.05, 0.21], [0, 0.24]], [-0.12, 0.05, 0], { turn: [0, 0, -90], fit: 'face', repeat: [1, 1], sides: 10 }))
prop('cheese', lathe('cheese', [[0.14, 0], [0.14, 0.09]], [0, 0, 0], { arc: 290, tile: 0.25, open: 'both' }), each([-145, 145], a => panel('cheese', [0.14, 0.09], [Math.sin(a / 57.3) * 0.07, 0, Math.cos(a / 57.3) * 0.07], { turn: [0, a + 90, 0], tile: 0.25, double: true })),
  lathe('cheese', [[0.14, 0], [0.0005, 0.0005]], [0, 0.09, 0], { arc: 290, tile: 0.25, open: 'both' }))
prop('roast', ball('meat', 0.1, [0, 0, 0], { squash: 0.8, fit: 'face' }), tube('bone', 0.016, 0.12, [0.08, 0.08, 0], { turn: [0, 0, -80], sides: 6, tile: 0.2 }))
prop('cake', tube('porcelain', 0.17, 0.015), tube('cake', 0.13, 0.11, [0, 0.015, 0], { repeat: [2, 1], fit: 'face', cap: 'duvet_white' }), ring(6, 0.09, ([x, z]) => ball('strawberry', 0.018, [x, 0.12, z], { sides: 6, rings: 4, fit: 'face' })))
prop('fruit_bowl', props.bowl.parts, shift([0, 0.04, 0.05], props.apple_red.parts), shift([0.07, 0.05, -0.03], props.orange.parts), shift([-0.07, 0.05, -0.03], props.apple_green.parts), shift([0, 0.1, -0.01], props.lemon.parts), shift([0, 0.12, -0.07], props.banana.parts))

const shop = groceries({ kind, prop, props })
const made = { kind, prop, ...shop, ...brands({ kind, prop, ...shop }) }, stocked = { ...made, ...freshGoods(made) }
shopFloor({ ...stocked, ...larder(stocked) })

kind('treasure')
const gem = (name, texture) => prop(name, lathe(texture, [[0.002, 0], [0.06, 0.07], [0.06, 0.085], [0.036, 0.11]], [0, 0, 0], { sides: 8, facet: true, cap: texture, fit: 'face', repeat: [2, 1] }))
for (const stone of ['ruby', 'sapphire', 'emerald', 'diamond', 'topaz', 'amethyst']) gem(`gem_${stone}`, `gem_${stone}`)
prop('coin_pile', lathe('coins_gold', [[0.4, 0], [0.3, 0.1], [0.12, 0.2], [0, 0.23]], [0, 0, 0], { tile: 0.4, sides: 11 }), each([[0.2, 0.14, 0.12], [-0.12, 0.19, 0.1], [0.02, 0.2, 0.14]], (at, i) => props[['gem_ruby', 'gem_emerald', 'gem_sapphire'][i]].parts.map(p => ({ ...p, at, turn: [30, i * 50, 20] }))))
prop('goblet', tube('gold_hammered', 0.05, 0.015), tube('gold_hammered', 0.012, 0.08, [0, 0.015, 0], { sides: 6 }), lathe('gold_hammered', [[0.015, 0], [0.05, 0.03], [0.055, 0.09]], [0, 0.09, 0], { open: 'top', double: true, tile: 0.3 }), ring(5, 0.054, ([x, z]) => ball('gem_ruby', 0.009, [x, 0.13, z], { sides: 4, rings: 2, facet: true })))
prop('crown', tube('gold_hammered', 0.1, 0.05, [0, 0, 0], { open: 'both', double: true, tile: 0.3, top: 0.105 }), ring(8, 0.105, ([x, z], a, i) => [box('gold_hammered', [0.05, 0.06, 0.008], [x, 0.05, z], { turn: [6, a, 0], taper: [0.1, 1], tile: 0.3 }), ball(i % 2 ? 'gem_ruby' : 'gem_sapphire', 0.012, [x, 0.015, z], { sides: 5, rings: 3, facet: true }), ball('pearl', 0.008, [x * 1.06, 0.108, z * 1.06], { sides: 6, rings: 4 })]))
prop('jewel_box', box('mother_of_pearl', [0.3, 0.14, 0.2], [0, 0, 0], { tile: 0.3 }), each([0, 0.13], y => box('trim_gilded', [0.31, 0.02, 0.21], [0, y, 0])), box('velvet_red', [0.28, 0.01, 0.18], [0, 0.145, 0]), box('mother_of_pearl', [0.3, 0.2, 0.02], [0, 0.14, -0.1], { turn: [-18, 0, 0], faces: { front: 'velvet_red' } }), shift([0, 0.15, 0], props.gem_diamond.parts))

kind('city')
prop('bus_stop', each([-1.1, 1.1], x => box('metal_brushed', [0.06, 2.2, 0.06], [x, 0, -0.5])), panel('glass', [2.2, 1.7], [0, 0.3, -0.5], { double: true }), box('metal_brushed', [2.4, 0.06, 1.2], [0, 2.2, 0]), panel('poster', [0.9, 1.3], [0.55, 0.5, -0.48], { double: true }), box('mesh_perforated', [1.2, 0.04, 0.32], [-0.4, 0.44, -0.28]), each([-0.9, 0.1], x => box('metal_brushed', [0.04, 0.44, 0.04], [x, 0, -0.28])))
prop('hydrant', tube('plastic_red', 0.13, 0.04), tube('plastic_red', 0.09, 0.5, [0, 0.04, 0]), ball('plastic_red', 0.1, [0, 0.46, 0], { squash: 0.8 }), each([-90, 90], a => tube('iron_cast', 0.045, 0.16, [0, 0.36, 0], { turn: [0, 0, a], sides: 8 })), tube('iron_cast', 0.05, 0.14, [0, 0.36, 0], { turn: [90, 0, 0], sides: 8 }))
prop('bin', tube('metal_corrugated', 0.24, 0.62, [0, 0, 0], { top: 0.27, tile: 0.5 }), tube('metal_brushed', 0.29, 0.05, [0, 0.62, 0], { top: 0.2 }), box('iron_cast', [0.12, 0.03, 0.03], [0, 0.67, 0]))
prop('traffic_cone', box('rubber', [0.36, 0.03, 0.36]), tube('plastic_red', 0.13, 0.2, [0, 0.03, 0], { top: 0.09, open: 'both' }), tube('plastic_white', 0.09, 0.14, [0, 0.23, 0], { top: 0.063, open: 'both' }), tube('plastic_red', 0.063, 0.16, [0, 0.37, 0], { top: 0.03 }))
prop('barrier', each([-0.8, 0.8], x => box('iron_cast', [0.06, 0.95, 0.4], [x, 0, 0], { taper: [1, 0.2] })), each([0.42, 0.7], y => box('hazard_stripes', [1.9, 0.18, 0.04], [0, y, 0])), ball('indicator', 0.07, [0.8, 0.94, 0], { fit: 'face', sides: 8 }))
prop('container', box('container_side', [2.4, 2.5, 6], [0, 0.05, 0], { faces: { top: 'metal_corrugated' } }), each(corners(1.18, 2.98), ([x, z]) => box('girder_red', [0.14, 2.6, 0.14], [x, 0, z])), each([-0.5, 0.5], x => tube('metal_brushed', 0.025, 2.3, [x, 0.15, 3.04], { sides: 6 })))
prop('traffic_light', tube('iron_cast', 0.06, 2.4, [0, 0, 0], { sides: 8 }), box('plastic_black', [0.3, 0.84, 0.24], [0, 2.3, 0]), each(['taillight', 'indicator', 'plastic_green'], (t, i) => tube(t, 0.1, 0.03, [0, 2.98 - i * 0.26, 0.12], { turn: [90, 0, 0] })))
prop('truss_tower', each([0, 90, 180, 270], a => panel('truss_steel', [1, 5], [Math.sin(a / 57.2958) * 0.5, 0, Math.cos(a / 57.2958) * 0.5], { turn: [0, a, 0], along: 'y', double: true })), box('catwalk', [1.3, 0.04, 1.3], [0, 5, 0], { double: true }))
prop('girder', box('girder_steel', [3, 0.3, 0.04]), each([0, 0.28], y => box('steel_riveted', [3, 0.03, 0.26], [0, y, 0])))

kind('technical')
prop('monitor', box('plastic_beige', [0.3, 0.05, 0.28]), box('plastic_beige', [0.46, 0.4, 0.1], [0, 0.07, 0.12]), box('plastic_beige', [0.4, 0.34, 0.3], [0, 0.1, -0.07], { turn: [0, 0, 0] }), panel('screen_terminal', [0.38, 0.31], [0, 0.12, 0.172]))
prop('computer', box('plastic_beige', [0.48, 0.14, 0.42]), box('plastic_black', [0.16, 0.02, 0.005], [0.12, 0.08, 0.212]), panel('vent_grille', [0.14, 0.08], [-0.14, 0.03, 0.212]), shift([0, 0.14, -0.02], props.monitor.parts), box('plastic_beige', [0.46, 0.03, 0.17], [0, 0, 0.36], { faces: { top: 'keyboard' } }))
prop('console',
  box('metal_plate_dark', [1.5, 0.72, 0.6], [0, 0, -0.05]), box('plastic_grey', [1.5, 0.05, 0.75], [0, 0.72, 0]), panel('control_panel', [1.44, 0.5], [0, 0.78, 0.32], { turn: [-68, 0, 0], repeat: [2, 1] }), box('metal_plate_dark', [1.5, 0.62, 0.16], [0, 0.9, -0.3], { turn: [-10, 0, 0] }),
  each(['screen_radar', 'screen_chart', 'screen_terminal'], (t, i) => panel(t, [0.44, 0.44], [(i - 1) * 0.48, 1, -0.22], { turn: [-10, 0, 0] })))
prop('server_rack', box('metal_plate_dark', [0.64, 2, 0.8], [0, 0, 0], { faces: { front: 'server_rack', back: 'fan_housing' } }), box('plastic_black', [0.68, 0.04, 0.84], [0, 2, 0]))
prop('generator', box('girder_green', [1.4, 0.16, 0.8]), tube('pipes_painted', 0.36, 1, [-0.5, 0.52, 0], { turn: [0, 0, -90], repeat: [2, 2], cap: 'fan_housing', sides: 14 }), box('steel_riveted', [0.3, 0.5, 0.5], [0.1, 0.7, 0], { tile: 0.5 }), box('metal_plate_dark', [0.12, 0.5, 0.4], [0.64, 0.16, 0], { faces: { right: 'switch_panel' } }), box('label_voltage', [0.16, 0.16, 0.01], [0.1, 0.96, 0.255]))
prop('speaker', box('laminate_walnut', [0.4, 0.75, 0.34], [0, 0, 0]), panel('speaker_grille', [0.34, 0.34], [0, 0.04, 0.172]), panel('speaker_grille', [0.2, 0.2], [0, 0.46, 0.172]))
prop('solar_array', box('metal_brushed', [0.1, 0.8, 0.1]), box('solar_panel', [1.8, 0.05, 1.1], [0, 0.8, 0], { turn: [30, 0, 0], tile: 1.1, faces: { bottom: 'metal_brushed' } }))
prop('robot_arm', tube('steel_riveted', 0.3, 0.2, [0, 0, 0], { tile: 0.6 }), tube('plastic_yellow', 0.2, 0.22, [0, 0.2, 0]), box('plastic_yellow', [0.18, 0.8, 0.2], [0, 0.4, 0], { turn: [-18, 0, 0] }), tube('metal_plate_dark', 0.14, 0.26, [0.13, 1.16, -0.25], { turn: [0, 0, 90] }), box('plastic_yellow', [0.14, 0.75, 0.15], [0, 1.16, -0.25], { turn: [70, 0, 0] }), tube('rubber', 0.06, 0.14, [0, 1.41, 0.44], { turn: [110, 0, 0] }), each([-0.05, 0.05], x => box('chrome', [0.02, 0.18, 0.05], [x, 1.37, 0.55], { turn: [130, 0, 0], fit: 'face' })))

kind('monument')
prop('column', box('marble', [0.8, 0.16, 0.8]), tube('column_base', 0.38, 0.28, [0, 0.16, 0], { top: 0.31 }), tube('column_fluted', 0.29, 2.6, [0, 0.44, 0], { top: 0.25, repeat: [2, 2], sides: 16, open: 'both' }), tube('column_capital', 0.26, 0.46, [0, 3.04, 0], { top: 0.4, repeat: [3, 1], sides: 16 }), box('marble', [0.84, 0.12, 0.84], [0, 3.5, 0]))
prop('altar_table', box('marble', [1.8, 0.1, 0.8]), box('gilded_panel', [1.5, 0.8, 0.6], [0, 0.1, 0], { repeat: [2, 1], faces: { top: 'marble' } }), box('marble', [1.8, 0.08, 0.8], [0, 0.9, 0]), box('lace', [1, 0.5, 0.01], [0, 0.5, 0.4], { double: true }), each([-0.6, 0.6], x => [tube('gold_hammered', 0.05, 0.04, [x, 0.98, 0]), tube('gold_hammered', 0.015, 0.2, [x, 1, 0], { sides: 6 }), tube('wax', 0.02, 0.18, [x, 1.2, 0], { sides: 6 })]))
prop('organ', box('wood_walnut', [2.4, 1, 0.8], [0, 0, 0], { faces: { front: 'panel_walnut' } }), panel('organ_pipes', [2.2, 2.2], [0, 1, 0.16], { repeat: [2, 1] }), box('wood_walnut', [2.3, 2.2, 0.3], [0, 1, 0]), each([-1.2, 1.2], x => box('trim_gilded', [0.14, 3.4, 0.5], [x, 0, 0.1])), box('trim_gilded', [2.6, 0.22, 0.6], [0, 3.2, 0.05]), box('wood_ebony', [1.2, 0.04, 0.2], [0, 0.78, 0.5]), box('heatsink', [1.1, 0.02, 0.16], [0, 0.82, 0.52], { fit: 'face' }))
prop('torii', each([-1.3, 1.3], x => [tube('torii_paint', 0.17, 3, [x, 0, 0], { top: 0.14, fit: 'face', repeat: [1, 1] }), tube('granite', 0.24, 0.18, [x, 0, 0])]), box('beam_vermilion', [3, 0.2, 0.14], [0, 2.2, 0]), box('beam_vermilion', [3.7, 0.2, 0.26], [0, 2.9, 0]), box('wood_lacquer_black', [4, 0.12, 0.36], [0, 3.1, 0], { taper: [1.03, 1] }), box('wood_lacquer_black', [0.34, 0.5, 0.08], [0, 2.4, 0.06]), box('gold_leaf', [0.22, 0.38, 0.02], [0, 2.46, 0.11], { tile: 0.5 }))
prop('bell_temple', lathe('bronze_bell', [[0.3, 0], [0.29, 0.5], [0.24, 0.72], [0.08, 0.82]], [0, 0.5, 0], { fit: 'face', repeat: [3, 1], open: 'bottom', double: true }), each(corners(0.6, 0.5), ([x, z]) => box('wood_vermilion', [0.1, 1.7, 0.1], [x, 0, z])), box('wood_vermilion', [1.5, 0.12, 0.12], [0, 1.6, 0]), each([-0.5, 0.5], z => box('wood_vermilion', [1.5, 0.1, 0.1], [0, 1.62, z])), box('roof_kawara', [1.9, 0.5, 1.7], [0, 1.72, 0], { taper: [0.8, 0.05], faces: { bottom: 'wood_hinoki', left: 'wall_shikkui', right: 'wall_shikkui' } }))
prop('obelisk', box('relief_rosette', [0.7, 0.3, 0.7], [0, 0, 0], { tile: 0.6 }), box('relief_procession', [0.5, 2, 0.5], [0, 0.3, 0], { taper: [0.8, 0.8], tile: 0.66 }), box('cuneiform', [0.5, 0.5, 0.5], [0, 2.3, 0], { taper: [0.5, 0.5], tile: 0.6 }))
prop('tablet', box('cuneiform_clay', [0.2, 0.28, 0.05], [0, 0, 0], { turn: [-12, 0, 0], tile: 0.3 }))
prop('guardian',
  // A winged bull of the gates, seen from the front and the side
  box('paving_processional', [1.1, 0.2, 2.6]), box('relief_curls', [0.8, 1, 2], [0, 1, -0.1], { tile: 0.7 }), each(corners(0.28, 0.82), ([x, z]) => box('sandstone', [0.24, 0.9, 0.28], [x, 0.2, z])), box('relief_curls', [0.72, 0.8, 0.5], [0, 1.8, 0.75], { tile: 0.7 }),
  each([-0.44, 0.44], x => box('relief_feathers', [0.1, 1.1, 1.8], [x, 1.5, -0.4], { turn: [-14, 0, 0], tile: 0.6 })), box('sandstone', [0.5, 0.56, 0.5], [0, 2.4, 0.85]), box('relief_curls', [0.46, 0.6, 0.2], [0, 1.95, 1.08], { tile: 0.4 }),
  each([-0.11, 0.11], x => box('lapis', [0.1, 0.05, 0.02], [x, 2.72, 1.1])), box('sandstone', [0.07, 0.16, 0.08], [0, 2.56, 1.12]), box('trim_rosette', [0.56, 0.36, 0.56], [0, 2.94, 0.85], { taper: [0.9, 0.9] }), box('relief_feathers', [0.5, 0.1, 0.5], [0, 3.3, 0.85], { tile: 0.4 }))

kind('alien')
prop('alien_pod', lathe('alien_flesh', [[0.2, 0], [0.42, 0.2], [0.46, 0.5], [0.3, 0.9], [0.12, 1.1]], [0, 0, 0], { open: 'top', double: true }), ball('alien_eggs', 0.28, [0, 0.5, 0], { squash: 1.2, tile: 0.8 }), ring(5, 0.16, ([x, z], a) => box('alien_chitin', [0.14, 0.5, 0.04], [x, 1, z], { turn: [24, a, 0], taper: [0.1, 1], tile: 0.5 })))
prop('alien_obelisk', box('alien_tiles', [1.1, 0.2, 1.1]), box('alien_obelisk', [0.7, 3.2, 0.36], [0, 0.2, 0], { taper: [0.86, 0.8] }))
prop('alien_console', tube('alien_ribs', 0.3, 0.8, [0, 0, 0], { top: 0.18 }), tube('alien_hull', 0.3, 0.16, [0, 0.8, 0], { top: 0.5, cap: 'alien_console' }))
prop('alien_arch', each([-1, 1], s => range(0, 6).map(i => {
  const a = (i / 6) * 1.5, r = 1.5
  return box('alien_bone', [0.34 - i * 0.02, 0.62, 0.4 - i * 0.03], [s * Math.cos(a) * r, Math.sin(a) * 2.4 + (i ? 0 : -0.1), 0], { turn: [0, 0, s * (i * 13 + 3)] })
})), box('alien_glyphs', [0.6, 0.5, 0.42], [0, 2.35, 0], { turn: [0, 0, 45], tile: 0.6 }))
prop('alien_pylon', lathe('alien_hull_lit', [[0.4, 0], [0.22, 0.5], [0.16, 1.6], [0.3, 2.2]], [0, 0, 0], { sides: 6, facet: true }), lathe('crystal_clear_violet', [[0, 0], [0.22, 0.4], [0, 1]], [0, 2.1, 0], { sides: 6, facet: true, tile: 0.6 }), ring(3, 0.4, ([x, z], a) => box('alien_ribs', [0.1, 2.4, 0.16], [x, 0, z], { turn: [-8, a, 0] })))
prop('alien_fungus', tube('alien_bone', 0.07, 0.7, [0, 0, 0], { top: 0.05, sides: 8 }), lathe('alien_fungus', [[0.06, 0], [0.4, 0.02], [0.3, 0.18], [0, 0.28]], [0, 0.66, 0], { tile: 0.7 }), tube('alien_bone', 0.04, 0.34, [0.28, 0, 0.12], { sides: 6 }), lathe('alien_fungus', [[0.03, 0], [0.2, 0.01], [0.14, 0.1], [0, 0.14]], [0.28, 0.32, 0.12], { tile: 0.5 }))

beasts({ kind, prop, rigged })
streets({ kind, prop, props })
structures({ kind, prop, props })
vehicles({ kind, rigged })
living({ kind, prop, rigged, props })
worlds({ kind, prop, rigged })
ships({ kind, prop, rigged })
stations({ kind, prop, rigged })
fronts({ kind, prop, props })
fittings({ kind, prop, props })
instruments({ kind, prop, rigged })
wiring({ kind, prop, props })
computers({ kind, prop, props })
atelier({ kind, prop, props })
blisters({ kind, prop, rigged, props })
laptops({ kind, rigged, props })
peripherals({ kind, prop, props })
variants(props)
bench({ kind, prop, rigged, props })
retail({ kind, prop, rigged, props })
books({ props })
handedOff(village({ props, handoff: furniture({ props }) }))

weighed(props)
writeRecipes('props', props)
