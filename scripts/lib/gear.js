// What people wear on their heads and backs and hold in their hands. Runs in any JS host.
// Each is { mount, parts }, written with the mount at the origin and sized for a person 1.71 tall, so it fits anyone.
// In a hand the handle runs along y and the edge looks to +z. Hats start at the chin. Some take a texture: cape:wool_navy
import { ball, box, lathe, limb, moveBy, panel } from './shapes.js'

const tube = (texture, r, h, at, { top = r, ...extra } = {}) => lathe(texture, [[r, 0], [top, h]], at, { along: 'y', sides: 8, ...extra })
const DEEP = { stretch: [1, 1, 1.16] }, round = { fit: 'face' }, open = { open: 'both', double: true }
const hilt = [tube('hilt_wrap', 0.014, 0.17, [0, -0.1, 0], { sides: 6, tile: 0.1 }), box('gold_hammered', [0.03, 0.024, 0.19], [0, 0.07, 0]), ball('gold_hammered', 0.022, [0, -0.115, 0], { sides: 8, rings: 4 })]
const blade = (long, wide = 0.05, at = 0.094) => box('sword_blade', [0.012, long, wide], [0, at, 0], { taper: [1, 0.35], along: 'y', fit: 'strip' })
const brim = (texture, r, y, crown, extra) => [lathe(texture, [[r, y], [0.101, y + 0.012]], [0, 0, 0], { sides: 18, tile: 0.3, ...open, ...DEEP }), lathe(texture, crown.map(([a, b]) => [a, y + b]), [0, 0, 0], { sides: 18, tile: 0.3, open: 'bottom', ...DEEP, ...extra })]
const band = (texture, r, y, h = 0.028, extra) => lathe(texture, [[r, y], [r - 0.002, y + h]], [0, 0, 0], { sides: 18, open: 'both', tile: 0.2, ...DEEP, ...extra })
const pointed = texture => [brim(texture, 0.19, 0.168, [[0.1, 0.01], [0.078, 0.1], [0.05, 0.2], [0.026, 0.29], [0.002, 0.35]], { bumps: [[0, 0.5, 0, 0.12, 0.2, 0.12, 0.02, -0.03, -0.075]] }), band('trim_runes', 0.102, 0.182, 0.034, { repeat: [4, 1] })]
const cape = (texture, long = 1.1) => lathe(texture, [[0.3, -long], [0.25, -long * 0.55], [0.215, -long * 0.2], [0.185, -0.05], [0.12, 0.018]], [0, 0, 0], { arc: 188, turn: [0, 180, 0], sides: 14, ...open, tile: 0.5, stretch: [1.16, 1, 0.74], follow: { axis: 'y', stops: [['cape', -long * 0.55], ['chest', 0]] } })
const pole = (texture, long, low = 0.95, r = 0.015) => tube(texture, r, long, [0, -low, 0], { sides: 6 })
const book = (cover, page) => [-1, 1].map(s => box(cover, [0.155, 0.02, 0.215], [s * 0.076, -0.01, 0.04], { turn: [32, 0, s * 9], faces: { top: page } }))

const GEAR = {
  // Heads
  wizard_hat: { mount: 'head', parts: t => pointed(t ?? 'satin_violet') },
  straw_hat: { mount: 'head', parts: () => [brim('straw_woven', 0.2, 0.165, [[0.101, 0.01], [0.095, 0.08], [0.06, 0.1], [0, 0.102]]), band('cotton_red', 0.1025, 0.178)] },
  fedora: { mount: 'head', parts: t => [brim(t ?? 'suede', 0.155, 0.168, [[0.101, 0.01], [0.094, 0.085], [0.05, 0.105], [0, 0.085]]), band('leather_brown', 0.1025, 0.181)] },
  top_hat: { mount: 'head', parts: t => [brim(t ?? 'cotton_black', 0.14, 0.172, [[0.1, 0.01], [0.098, 0.15], [0.103, 0.17], [0, 0.17]]), band('cotton_red', 0.102, 0.184)] },
  cap: { mount: 'head', parts: t => [lathe(t ?? 'cotton_blue', [[0.099, 0.165], [0.098, 0.2], [0.078, 0.24], [0.04, 0.258], [0, 0.262]], [0, 0, 0], { sides: 18, open: 'bottom', tile: 0.3, ...DEEP }), lathe(t ?? 'cotton_blue', [[0.085, 0], [0.085, 0.008], [0, 0.012]], [0, 0.166, 0.085], { sides: 12, tile: 0.3, stretch: [1, 1, 1.1] })] },
  beanie: { mount: 'head', parts: t => [lathe(t ?? 'knit', [[0.102, 0.15], [0.105, 0.17], [0.101, 0.2], [0.08, 0.245], [0.045, 0.268], [0, 0.275]], [0, 0, 0], { sides: 18, open: 'bottom', tile: 0.2, ...DEEP }), ball('fleece', 0.028, [0, 0.285, 0], { sides: 8, tile: 0.1 })] },
  hard_hat: { mount: 'head', parts: () => [lathe('plastic_yellow', [[0.126, 0.152], [0.106, 0.163], [0.101, 0.21], [0.076, 0.258], [0.035, 0.277], [0, 0.28]], [0, 0, 0], { sides: 18, open: 'bottom', double: true, tile: 0.3, ...DEEP }), box('plastic_yellow', [0.024, 0.02, 0.15], [0, 0.265, 0], { tile: 0.3, taper: [1, 0.6] })] },
  // A bubble with a gilded visor, and the pack that keeps the air in it fresh
  helmet_space: { mount: 'head', covers: 'all', parts: t => {
    const shell = [[0.105, -0.05], [0.13, -0.02], [0.152, 0.05], [0.152, 0.15], [0.12, 0.235], [0.065, 0.28], [0, 0.295]]
    return [lathe(t ?? 'enamel_white', shell, [0, 0, 0], { sides: 22, tile: 0.4 }), lathe('canopy_gold', [[0.151, 0.012], [0.161, 0.05], [0.161, 0.15], [0.142, 0.2]], [0, 0, 0.004], { arc: 190, sides: 16, ...open, tile: 0.4 }), lathe('engine_bell', [[0.128, -0.06], [0.136, -0.05], [0.136, -0.03], [0.124, -0.02]], [0, 0, 0], { sides: 22, open: 'both' }), [-1, 1].map(s => [lathe('hull_dark', [[0.035, 0], [0.035, 0.025], [0.02, 0.03]], [s * 0.145, 0.1, -0.01], { turn: [0, 0, s * -90], sides: 12, tile: 0.2 }), ball('engine_blue', 0.014, [s * 0.1, 0.22, 0.09], { sides: 8, rings: 4 })])]
  } },
  helmet_pilot: { mount: 'head', covers: 'hair', parts: t => [lathe(t ?? 'hull_white', [[0.114, 0.02], [0.122, 0.08], [0.12, 0.17], [0.092, 0.24], [0.045, 0.272], [0, 0.28]], [0, 0, -0.004], { sides: 18, arc: 240, turn: [0, 180, 0], double: true, tile: 0.3, ...DEEP }), lathe(t ?? 'hull_white', [[0.12, 0.168], [0.092, 0.24], [0.045, 0.272], [0, 0.28]], [0, 0, -0.004], { sides: 22, double: true, tile: 0.3, ...DEEP }), lathe('canopy_dark', [[0.123, 0.15], [0.118, 0.205]], [0, 0, 0], { arc: 170, sides: 14, ...open, tile: 0.3, ...DEEP })] },
  life_support: { mount: 'back', parts: () => [box('module_hull', [0.36, 0.5, 0.2], [0, -0.06, -0.12], { taper: [0.9, 0.85], tile: 0.4 }), [-1, 1].map(s => [lathe('coolant_tank', [[0.03, 0], [0.055, 0.03], [0.055, 0.32], [0.03, 0.35]], [s * 0.1, 0, -0.25], { sides: 12, repeat: [1, 1] }), limb('rubber', [s * 0.13, 0.38, -0.1], [s * 0.15, 0.44, 0.06], 0.014, 0.014, { sides: 6 })]), ball('engine_red', 0.016, [0.14, 0.43, -0.16], { sides: 6, rings: 4 })] },
  hood: { mount: 'head', covers: 'hair', parts: t => lathe(t ?? 'homespun_brown', [[0.12, -0.05], [0.106, 0.03], [0.107, 0.12], [0.102, 0.2], [0.07, 0.258], [0, 0.275]], [0, 0, -0.008], { arc: 262, turn: [0, 180, 0], sides: 16, double: true, tile: 0.3, ...DEEP }) },
  headband: { mount: 'head', parts: t => band(t ?? 'cotton_red', 0.0835, 0.158, 0.02) },
  flower_crown: { mount: 'head', parts: () => Array.from({ length: 14 }, (_, i) => ball(i % 4 === 3 ? 'plastic_green' : ['plastic_red', 'plastic_yellow', 'plastic_white'][i % 3], 0.015, [Math.sin(i * 0.449) * 0.09, 0.185, Math.cos(i * 0.449) * 0.104], { sides: 6, rings: 4 })) },
  crown: { mount: 'head', parts: () => [lathe('gold_hammered', [[0.096, 0], [0.1, 0.036]], [0, 0.175, 0], { sides: 18, ...open, tile: 0.2, ...DEEP }), Array.from({ length: 9 }, (_, i) => [box('gold_hammered', [0.026, 0.04, 0.006], [Math.sin(i * 0.698) * 0.1, 0.208, Math.cos(i * 0.698) * 0.115], { turn: [0, i * 40, 0], taper: [0.1, 1], tile: 0.2 }), ball(i % 2 ? 'gem_ruby' : 'gem_sapphire', 0.009, [Math.sin(i * 0.698) * 0.102, 0.194, Math.cos(i * 0.698) * 0.118], { sides: 6, rings: 4 })])] },
  mitre: { mount: 'head', parts: () => [lathe('cotton_white', [[0.1, 0.17], [0.112, 0.27], [0.09, 0.36], [0.006, 0.46]], [0, 0, 0], { sides: 18, open: 'bottom', tile: 0.3, stretch: [1, 1, 0.72], double: true }), lathe('trim_vestment', [[0.102, 0.17], [0.106, 0.21]], [0, 0, 0], { sides: 18, open: 'both', repeat: [4, 1], ...DEEP }), box('trim_vestment', [0.03, 0.2, 0.004], [0, 0.2, 0.082], { along: 'y', taper: [1, 1] })] },
  headphones: { mount: 'head', parts: () => [[-1, 1].map(s => ball('plastic_black', 0.034, [s * 0.09, 0.1, -0.004], { stretch: [0.5, 1, 1], sides: 10 })), lathe('plastic_black', [[0.104, -0.011], [0.104, 0.011]], [0, 0.14, -0.004], { arc: 180, turn: [-90, 0, 0], sides: 14, ...open })] },
  great_helm: { mount: 'head', covers: 'all', parts: () => {
    const shell = [[0.07, -0.04], [0.1, 0.02], [0.106, 0.1], [0.102, 0.18], [0.082, 0.24], [0.045, 0.268], [0, 0.276]], all = { sides: 10, stretch: [1, 1, 1.2] }
    return [lathe('armour_visor', shell, [0, 0, 0.004], { arc: 180, ...all }), lathe('plate_steel', shell, [0, 0, 0.004], { arc: 180, turn: [0, 180, 0], tile: 0.3, ...all }), limb('cotton_red', [0, 0.265, -0.02], [0, 0.4, -0.12], 0.02, 0.035, { bone: 'lock' }), limb('cotton_red', [0, 0.4, -0.12], [0, 0.2, -0.27], 0.036, 0.008, { bone: 'lock' })]
  } },
  kettle_helm: { mount: 'head', parts: () => lathe('plate_steel', [[0.165, 0.14], [0.104, 0.168], [0.099, 0.21], [0.076, 0.255], [0, 0.28]], [0, 0, 0], { sides: 18, open: 'bottom', double: true, tile: 0.3, ...DEEP }) },
  horned_helm: { mount: 'head', parts: () => [lathe('plate_rusted', [[0.103, 0.14], [0.101, 0.2], [0.076, 0.252], [0, 0.282]], [0, 0, 0], { sides: 18, open: 'bottom', double: true, tile: 0.3, ...DEEP }), [-1, 1].map(s => [limb('horn', [s * 0.09, 0.2, 0], [s * 0.17, 0.225, 0.01], 0.026, 0.021, { tile: 0.15 }), limb('horn', [s * 0.17, 0.225, 0.01], [s * 0.2, 0.33, 0.035], 0.021, 0.003, { tile: 0.15 })])] },
  alien_eyes: { mount: 'head', under: true, parts: () => [-1, 1].map(s => ball('obsidian', 0.024, [s * 0.034, 0.117, 0.083], { stretch: [1.1, 0.95, 0.55], turn: [0, s * 24, s * 24], sides: 12 })) },
  tusks: { mount: 'head', under: true, parts: () => [-1, 1].map(s => limb('bone', [s * 0.021, 0.046, 0.1], [s * 0.026, 0.074, 0.112], 0.0055, 0.0015, { sides: 6, tile: 0.1, bone: 'jaw' })) },
  // Necks, backs and belts
  scarf: { mount: 'neck', parts: t => [lathe(t ?? 'wool_grey', [[0.078, -0.03], [0.092, 0], [0.084, 0.03], [0.066, 0.045]], [0, 0.01, 0], { sides: 14, ...open, tile: 0.2, stretch: [1.1, 1, 1] }), limb(t ?? 'wool_grey', [0.05, 0, 0.085], [0.06, -0.3, 0.135], 0.03, 0.032, { stretch: [1, 1, 0.4], tile: 0.2 })] },
  beads: { mount: 'neck', parts: () => [Array.from({ length: 18 }, (_, i) => ball('wood_walnut', 0.0085, [Math.sin(i * 0.349) * 0.1, -0.1 - Math.cos(i * 0.349) * 0.085, 0.135 - Math.max(0, -Math.cos(i * 0.349)) * 0.075], { sides: 5, rings: 3 })), box('gold_hammered', [0.012, 0.07, 0.008], [0, -0.255, 0.142]), box('gold_hammered', [0.045, 0.012, 0.008], [0, -0.22, 0.142])] },
  cape: { mount: 'cape', parts: t => cape(t ?? 'wool_navy') },
  cloak_short: { mount: 'cape', parts: t => cape(t ?? 'homespun_green', 0.66) },
  backpack: { mount: 'back', parts: () => [box('backpack', [0.29, 0.4, 0.15], [0, 0, -0.085], { ...round, taper: [0.88, 0.8] }), [-1, 1].map(s => limb('leather_brown', [s * 0.09, 0.39, -0.02], [s * 0.1, 0.1, -0.01], 0.012, 0.012, { sides: 5, tile: 0.2 }))] },
  quiver: { mount: 'back', parts: () => [lathe('leather_brown', [[0.04, 0], [0.052, 0.4]], [0.1, 0.02, -0.06], { turn: [0, 0, 22], sides: 8, open: 'top', double: true, tile: 0.2 }), Array.from({ length: 5 }, (_, i) => tube('wood_pine', 0.004, 0.52, [0.1 + (i % 3) * 0.014 - 0.014, 0.06, -0.06 + (i % 2) * 0.018], { turn: [0, 0, 22], sides: 4 }))] },
  wings_feathered: { mount: 'back', parts: t => [-1, 1].map(s => [0, 1, 2, 3].map(i => box(t ?? 'feathers_white', [0.16, 0.5 + i * 0.12, 0.014], [s * (0.1 + i * 0.1), 0.3 + i * 0.05, -0.05 - i * 0.02], { turn: [12, s * 14, s * (180 - 16 - i * 13)], taper: [0.5, 1], tile: 0.3, double: true }))) },
  scabbard: { mount: 'hip_l', parts: () => [box('leather_black', [0.028, 0.72, 0.058], [0.02, -0.66, -0.16], { turn: [16, 0, 0], tile: 0.2 }), tube('hilt_wrap', 0.014, 0.15, [0.02, 0.05, 0.042], { turn: [16, 0, 0], sides: 6, tile: 0.1 }), box('gold_hammered', [0.026, 0.02, 0.15], [0.02, 0.035, 0.038], { turn: [16, 0, 0] })] },
  pouch: { mount: 'hip_r', parts: () => box('leather_tan', [0.05, 0.11, 0.12], [-0.015, -0.1, 0.02], { tile: 0.2, taper: [0.8, 0.9] }) },
  pauldrons: { mount: 'shoulder_r', twin: 'shoulder_l', parts: t => lathe(t ?? 'plate_steel', [[0.1, -0.03], [0.098, 0.02], [0.075, 0.065], [0.035, 0.088], [0, 0.092]], [0, 0, 0], { sides: 12, open: 'bottom', double: true, tile: 0.25 }) },
  // Hands, on the handle
  sword: { mount: 'hand_r', parts: () => [hilt, blade(0.76)] },
  dagger: { mount: 'hand_r', parts: () => [tube('hilt_wrap', 0.012, 0.12, [0, -0.06, 0], { sides: 6, tile: 0.1 }), box('iron_wrought', [0.02, 0.014, 0.09], [0, 0.06, 0]), blade(0.24, 0.035, 0.07)] },
  greatsword: { mount: 'hand_r', parts: () => [tube('hilt_wrap', 0.016, 0.36, [0, -0.28, 0], { sides: 6, tile: 0.1 }), box('gold_hammered', [0.034, 0.028, 0.28], [0, 0.08, 0]), ball('gold_hammered', 0.028, [0, -0.295, 0], { sides: 8, rings: 4 }), blade(1.1, 0.068, 0.1)] },
  axe: { mount: 'hand_r', parts: () => [tube('wood_oak', 0.015, 0.72, [0, -0.2, 0], { sides: 6 }), box('plate_steel', [0.02, 0.15, 0.14], [0, 0.35, 0.065], { taper: [0.6, 1], tile: 0.2 }), box('plate_steel', [0.028, 0.06, 0.05], [0, 0.4, -0.03], { tile: 0.2 })] },
  battleaxe: { mount: 'hand_r', parts: () => [tube('wood_oak', 0.018, 1.1, [0, -0.4, 0], { sides: 6 }), [-1, 1].map(s => box('plate_rusted', [0.024, 0.26, 0.17], [0, 0.46, s * 0.1], { taper: [0.6, 1.1], tile: 0.25 }))] },
  mace: { mount: 'hand_r', parts: () => [tube('wood_walnut', 0.015, 0.5, [0, -0.12, 0], { sides: 6 }), ball('iron_cast', 0.06, [0, 0.42, 0], { sides: 10 }), Array.from({ length: 8 }, (_, i) => limb('iron_cast', [0, 0.42, 0], [Math.sin(i * 0.785) * 0.09, 0.42 + (i % 2 ? 0.02 : -0.02), Math.cos(i * 0.785) * 0.09], 0.014, 0.002, { sides: 5 }))] },
  hammer: { mount: 'hand_r', parts: () => [tube('wood_oak', 0.013, 0.34, [0, -0.1, 0], { sides: 6 }), box('iron_cast', [0.045, 0.045, 0.13], [0, 0.2, 0.01])] },
  warhammer: { mount: 'hand_r', parts: () => [tube('wood_oak', 0.02, 1.1, [0, -0.36, 0], { sides: 6 }), box('natural_stone', [0.16, 0.18, 0.32], [0, 0.62, 0], { tile: 0.4 }), box('iron_wrought', [0.17, 0.03, 0.33], [0, 0.7, 0])] },
  pickaxe: { mount: 'hand_r', parts: () => [tube('wood_oak', 0.016, 0.85, [0, -0.3, 0], { sides: 6 }), [-1, 1].map(s => limb('iron_wrought', [0, 0.5, 0], [0, 0.44, s * 0.24], 0.022, 0.004, { sides: 5 }))] },
  spade: { mount: 'hand_r', parts: () => [tube('wood_pine', 0.015, 0.95, [0, -0.35, 0], { sides: 6 }), box('iron_wrought', [0.17, 0.25, 0.012], [0, 0.58, 0], { taper: [0.8, 1], tile: 0.3 }), box('wood_pine', [0.12, 0.025, 0.025], [0, -0.37, 0])] },
  broom: { mount: 'hand_r', parts: () => [tube('wood_bamboo_panel', 0.013, 1.3, [0, -0.95, 0], { sides: 6 }), limb('broom_bristles', [0, -0.92, 0], [0, -1.26, 0.03], 0.028, 0.095, { sides: 8, tile: 0.2 })] },
  wand: { mount: 'hand_r', parts: () => [tube('wood_walnut', 0.008, 0.3, [0, -0.06, 0], { top: 0.004, sides: 6 }), ball('gem_emerald', 0.012, [0, 0.25, 0], { sides: 6, rings: 4 })] },
  spoon: { mount: 'hand_r', parts: () => [tube('wood_maple', 0.006, 0.26, [0, -0.2, 0], { sides: 5 }), ball('wood_maple', 0.022, [0, -0.215, 0.004], { stretch: [0.9, 1.2, 0.4], sides: 8 })] },
  drumstick: { mount: 'hand_r', parts: () => [tube('bone', 0.008, 0.13, [0, -0.05, 0], { sides: 6 }), ball('flesh_roasted', 0.042, [0, 0.11, 0], { stretch: [1, 1.25, 1], tile: 0.2 })] },
  phone: { mount: 'hand_r', parts: () => box('plastic_black', [0.01, 0.15, 0.074], [0.004, -0.035, 0.012], { faces: { right: 'phone_screen' }, turn: [0, 0, 0] }) },
  // Hands, kept upright whatever the wrist does
  mug: { mount: 'upright_r', parts: () => [lathe('wood_oak', [[0.044, 0], [0.047, 0.11], [0.04, 0.11], [0.038, 0.09]], [0.0, -0.05, 0.035], { sides: 10, tile: 0.25, along: 'y', open: 'top' }), lathe('foam_dense', [[0.04, 0], [0.03, 0.018], [0, 0.022]], [0, 0.048, 0.035], { sides: 10, tile: 0.2 })] },
  torch: { mount: 'upright_r', parts: () => [tube('wood_oak', 0.015, 0.5, [0, -0.2, 0], { top: 0.021, sides: 6 }), ball('burlap', 0.036, [0, 0.31, 0], { tile: 0.15 }), ball('light_bulb', 0.026, [0, 0.35, 0], { stretch: [1, 1.8, 1] })] },
  lantern: { mount: 'upright_r', parts: () => [lathe('iron_wrought', [[0.03, 0], [0.033, 0.004]], [0, -0.03, 0], { turn: [90, 0, 0], ...open, sides: 10 }), box('iron_wrought', [0.13, 0.02, 0.13], [0, -0.28, 0]), box('iron_wrought', [0.11, 0.16, 0.11], [0, -0.26, 0], { faces: Object.fromEntries(['front', 'back', 'left', 'right'].map(s => [s, 'lantern_glass'])) }), box('iron_wrought', [0.14, 0.05, 0.14], [0, -0.1, 0], { taper: [0.3, 0.3] })] },
  staff: { mount: 'upright_r', parts: t => [pole('wood_driftwood', 1.62, 1.12, 0.016), ball(t ?? 'gem_sapphire', 0.052, [0, 0.56, 0], { ...round, sides: 10 }), [0, 1, 2].map(i => limb('gold_hammered', [Math.sin(i * 2.09) * 0.014, 0.49, Math.cos(i * 2.09) * 0.014], [Math.sin(i * 2.09) * 0.053, 0.6, Math.cos(i * 2.09) * 0.053], 0.009, 0.004, { sides: 5 }))] },
  crozier: { mount: 'upright_r', parts: () => [pole('gold_hammered', 1.6, 1.12, 0.013), lathe('gold_hammered', [[0.06, 0], [0.074, 0], [0.074, 0.02], [0.06, 0.02]], [0, 0.55, -0.01], { turn: [90, 0, 0], arc: 290, sides: 12, ...open, tile: 0.2 })] },
  spear: { mount: 'upright_r', parts: () => [pole('wood_oak', 2, 1.12), box('sword_blade', [0.07, 0.28, 0.012], [0, 0.87, 0], { taper: [0.05, 1], along: 'y' })] },
  pitchfork: { mount: 'upright_r', parts: () => [pole('wood_oak', 1.48, 1.12), box('iron_wrought', [0.16, 0.016, 0.016], [0, 0.35, 0]), [-0.07, 0, 0.07].map(x => tube('iron_wrought', 0.007, 0.28, [x, 0.36, 0], { top: 0.002, sides: 5 }))] },
  umbrella: { mount: 'upright_r', parts: t => [tube('wood_walnut', 0.01, 0.9, [0, -0.1, 0], { sides: 6 }), lathe(t ?? 'cotton_red', [[0.55, 0], [0.42, 0.14], [0.2, 0.24], [0, 0.27]], [0, 0.55, 0], { sides: 8, facet: true, open: 'bottom', double: true, tile: 0.4 })] },
  briefcase: { mount: 'upright_r', parts: () => [box('leather_brown', [0.08, 0.28, 0.4], [0, -0.33, 0], { tile: 0.3 }), lathe('leather_black', [[0.045, -0.008], [0.045, 0.008]], [0, -0.045, 0], { arc: 180, turn: [-90, 90, 0], ...open })] },
  scepter: { mount: 'upright_r', parts: () => [tube('gold_hammered', 0.011, 0.52, [0, -0.16, 0], { sides: 6 }), ball('gem_ruby', 0.036, [0, 0.39, 0], { ...round, sides: 8 })] },
  basket: { mount: 'upright_l', parts: () => [lathe('straw_woven', [[0.1, 0], [0.145, 0.14], [0.135, 0.14], [0.09, 0.02]], [0, -0.28, 0], { sides: 12, ...open, tile: 0.2 }), lathe('straw_woven', [[0.132, -0.01], [0.132, 0.01]], [0, -0.14, 0], { arc: 180, turn: [-90, 0, 0], sides: 10, ...open, tile: 0.2 }), Array.from({ length: 6 }, (_, i) => ball('apple_red', 0.036, [Math.sin(i) * 0.065, -0.165, Math.cos(i) * 0.065], { sides: 8, tile: 0.1 }))] },
  shield: { mount: 'upright_l', parts: t => [box('wood_oak', [0.38, 0.46, 0.015], [0, -0.2, 0.05], { tile: 0.5 }), panel(t ?? 'shield_cross', [0.54, 0.64], [0, -0.3, 0.07], { double: true })] },
  bow: { mount: 'upright_l', parts: () => [limb('wood_walnut', [0, 0, 0], [0, 0.36, -0.06], 0.014, 0.011, { along: 'x' }), limb('wood_walnut', [0, 0.36, -0.06], [0, 0.62, -0.19], 0.011, 0.006, { along: 'x' }), limb('wood_walnut', [0, 0, 0], [0, -0.36, -0.06], 0.014, 0.011, { along: 'x' }), limb('wood_walnut', [0, -0.36, -0.06], [0, -0.62, -0.19], 0.011, 0.006, { along: 'x' }), limb('cotton_white', [0, 0.62, -0.19], [0, -0.62, -0.19], 0.002, 0.002, { sides: 4 })] },
  book: { mount: 'upright_l', parts: t => moveBy(book(t === 'spells' ? 'leather_black' : 'leather_brown', 'book_pages'), [-0.14, 0.035, -0.02]) },
  clipboard: { mount: 'upright_l', parts: () => box('cardboard', [0.21, 0.012, 0.29], [-0.1, 0.02, 0.06], { turn: [34, 0, 0], faces: { top: 'book_pages' } }) },
}
export const ITEMS = Object.keys(GEAR), TWINNED = Object.entries(GEAR).filter(([, g]) => g.twin).map(([name]) => name)
// Look up a name, with its texture after a colon. Also takes { mount, parts } made elsewhere, or { item, mount } to wear a thing
// in another place
export const gear = wanted => {
  const { item, ...own } = typeof wanted === 'string' ? { item: wanted } : wanted
  if (!item) return [{ ...own, parts: own.parts.flat(9) }]
  const [name, texture] = item.split(':'), { parts, twin, ...rest } = GEAR[name], made = { ...rest, ...own, name, parts: [parts(texture)].flat(9) }
  return twin && !own.mount ? [made, { ...made, mount: twin }] : [made]
}
