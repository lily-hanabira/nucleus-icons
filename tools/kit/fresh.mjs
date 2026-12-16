// The cold end of the shop and the greengrocer. Anything that comes off a pack is a piece of its own. See market.mjs for the artwork
import { range, random } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, hull, each, shift } from '../prop-lib.mjs'

export function freshGoods({ kind, prop, about, gap, cooler, dish, film, as }) {
  kind('chilled')
  const flavour = name => [
    tube(`yoghurt_${name}`, 0.0265, 0.068, [0, 0, 0], { top: 0.0325, sides: 14, fit: 'face', open: 'top' }),
    tube('plastic_white', 0.0345, 0.0025, [0, 0.068, 0], { sides: 14, tile: 0.1, cap: `yoghurt_lid_${name}` }),
  ]
  const YOGHURTS = { vanilla: Array(4).fill('vanilla'), greek_honey: Array(4).fill('greek_honey'), mixed: ['cherry', 'mango', 'strawberry', 'peach'] }, HALF = 0.0345
  const four = (name, card = true) => [
    ...as('pots', YOGHURTS[name].flatMap((pot, i) => shift([((i % 2) * 2 - 1) * HALF, 0, (i < 2 ? 1 : -1) * HALF], flavour(pot)))),
    ...(card ? as('sleeve', [box(`yoghurt_sleeve_${name}`, [0.142, 0.0735, 0.142], [0, -0.001, 0], { double: true, faces: { left: null, right: null }, crop: { front: [0, 0, 1, 0.333], back: [0, 0, 1, 0.333], top: [0, 0.344, 1, 1], bottom: [0, 0.9, 1, 1] } })]) : []),
  ]
  for (const name of ['vanilla', 'greek_honey', 'cherry', 'mango', 'strawberry', 'peach']) prop(`yoghurt_${name}`, flavour(name))
  for (const name of Object.keys(YOGHURTS)) {
    prop(`yoghurt_${name}_4_pack`, four(name))
    prop(`yoghurt_${name}_4_pack_unsleeved`, four(name, false))
  }
  const tub = name => [
    tube(`yoghurt_tub_${name}`, 0.051, 0.112, [0, 0, 0], { top: 0.0585, sides: 18, fit: 'face', open: 'top' }),
    ...as('lid', [tube('plastic_white', 0.061, 0.008, [0, 0.11, 0], { sides: 18, tile: 0.1, cap: `yoghurt_tub_lid_${name}` })]),
  ]
  for (const name of ['plain', 'vanilla']) prop(`yoghurt_tub_${name}_900ml`, tub(name))

  // A clear pot: layers against the side, something good on top, then the lid
  const pot = (name, share, lid = true) => {
    const r = share ? 0.072 : 0.037, h = share ? 0.085 : 0.066, low = r * 0.82
    return [
      ...as('food', [tube(`pot_${name}`, low - 0.001, h * 0.86, [0, 0.001, 0], { top: low + (r - low) * 0.86 - 0.001, sides: 18, fit: 'face', repeat: [share ? 2 : 1, 1], cap: `dessert_${name}` })]),
      ...as('pot', [tube('jar_glass', low, h, [0, 0, 0], { top: r, sides: 18, open: 'both', repeat: [2, 1], double: true }), tube('plastic_clear', r * 1.05, 0.002, [0, h - 0.002, 0], { sides: 18, open: 'both', tile: 0.1 })]),
      ...(lid ? as('lid', [tube('plastic_white', r * 1.06, 0.003, [0, h, 0], { sides: 18, tile: 0.1, cap: `pot_lid_${name}` })]) : []),
    ]
  }
  for (const [name, title] of [['custard', 'custard_pudding'], ['trifle', 'strawberry_trifle']]) for (const [size, share] of [['snack', false], ['share', true]]) {
    prop(`${title}_${size}`, pot(name, share))
    prop(`${title}_${size}_open`, pot(name, share, false))
  }

  const sticker = (name, w, at, turn = [-90, 0, 0]) => as('label', [panel(`tag_${name}`, [w, w / 2], at, { turn })])
  const pancake = (y = 0, a = 0) => lathe('pancake_edge', [[0.044, 0], [0.05, 0.004], [0.05, 0.007], [0.045, 0.011]], [0, y, 0], { sides: 16, tile: 0.1, cap: 'pancake', turn: [0, a, 0] })
  const pancakes = (sealed = true) => [
    ...as('food', [-0.053, 0.053].flatMap((x, k) => range(0, 3).flatMap(i => shift([x, 0.003, 0], [pancake(i * 0.0115, i * 70 + k * 40)])))),
    ...(sealed ? [...as('film', [box('meal_film', [0.22, 0.044, 0.112], [0, 0, 0], { taper: [0.97, 0.95] })]), ...sticker('pancakes', 0.12, [0, 0.0455, 0.03])] : []),
  ]
  prop('pancake', pancake())
  prop('pancakes_6_pack', pancakes())
  prop('pancakes_6_pack_open', pancakes(false))

  // Meat on a tray: what is in it, a film over it, and a sticker on that
  const W = 0.2, D = 0.145
  const flat = (texture, y, w = W * 0.9, d = D * 0.9) => [box(texture, [w, y, d], [0, 0.002, 0], { faces: { front: null, back: null, left: null, right: null, bottom: null } })]
  const ends = (x0, x1, r, y, z) => lathe('sausage_raw', [[0, 0], [r * 0.7, r * 0.25], [r, r * 0.9], [r, x1 - x0 - r * 0.9], [r * 0.7, x1 - x0 - r * 0.25], [0, x1 - x0]], [x0, y, z], { turn: [0, 0, -90], sides: 8, tile: 0.06 })
  const sirloin = [lathe('flesh_fat', [[0.048, 0], [0.05, 0.005], [0.05, 0.015], [0.047, 0.02]], [0, 0, 0], { sides: 18, tile: 0.2, cap: 'cut_sirloin', stretch: [1.65, 1, 1] })]
  const MEATS = {
    bacon_smoked: [0.024, flat('food_bacon_smoked', 0.018), 'plastic_black'], bacon_unsmoked: [0.024, flat('food_bacon_unsmoked', 0.018), 'plastic_white'], mince: [0.045, flat('food_mince', 0.036), 'plastic_black'],
    sausages: [0.034, each(range(0, 6), i => ends(-0.077 + (i % 2) * 0.004, 0.073 + (i % 2) * 0.004, 0.0095, 0.013, (i - 2.5) * 0.0188)), 'plastic_black'], sirloin: [0.03, shift([0, 0.003, 0], sirloin), 'plastic_black'],
  }
  const TITLES = { bacon_smoked: 'bacon_smoked_pack', bacon_unsmoked: 'bacon_unsmoked_pack', mince: 'beef_mince_400g', sausages: 'pork_sausages_6_pack', sirloin: 'sirloin_steak_200g' }
  const pack = (name, sealed = true) => {
    const [h, food, colour] = MEATS[name]
    return [...dish({ w: W, h, d: D, texture: colour }), ...as('food', food), ...(sealed ? [...film(W, h, D), ...sticker(name, 0.11, [0.035, h + 0.003, D * 0.43])] : [])]
  }
  for (const [name, title] of Object.entries(TITLES)) {
    prop(title, pack(name))
    prop(`${title}_open`, pack(name, false))
  }
  prop('sirloin_steak', sirloin)
  prop('pork_sausage', ends(-0.075, 0.075, 0.0115, 0.0115, 0))
  for (const name of ['smoked', 'unsmoked']) prop(`bacon_rasher_${name}`, box(`food_bacon_${name}`, [0.19, 0.003, 0.055], [0, 0, 0], { crop: { top: [0, 0.22, 1, 0.5], bottom: [0, 0.22, 1, 0.5], front: [0, 0.47, 1, 0.5], back: [0, 0.24, 1, 0.26], left: [0, 0.22, 0.05, 0.5], right: [0.95, 0.22, 1, 0.5] } }))

  // Things laid flat, stood up to face the shopper
  const stood = (parts, d) => parts.map(p => ({ ...p, at: [p.at[0], d / 2 + 0.003 - p.at[2], p.at[1]], turn: [(p.turn?.[0] ?? 0) + 90, 0, 0] }))
  const row = (n, wide, y, level, make, deep = [0.02, 0.14]) => range(0, n).flatMap(i => deep.filter((z, k) => !k || !gap(i, level)).flatMap((z, k) => shift([(i - (n - 1) / 2) * (wide / n), y, z], about((i * 23 + level * 11 + k * 7) % 8 - 4, make(i)))))
  const pick = list => i => list[i % list.length]
  // Sausages are turned already, so they stay lying down
  const stands = ['bacon_smoked', 'bacon_unsmoked', 'mince', 'bacon_smoked']
  prop('cabinet_chilled', cooler('sign_chilled'),
    range(0, 4).flatMap(i => shift([(i - 1.5) * 0.205, 0.152, 0.1], stood(pack(stands[i]), D))), range(0, 8).flatMap(i => shift([((i % 4) - 1.5) * 0.205, 0.512 + Math.floor(i / 4) * 0.04, 0.1], pack(i % 4 < 2 ? 'sausages' : 'sirloin'))),
    row(5, 0.82, 0.832, 2, pick(['vanilla', 'greek_honey', 'mixed', 'vanilla', 'mixed'].map(name => four(name))), [0.1]), range(0, 5).filter(i => i !== 3).flatMap(i => shift([(i - 2) * 0.164, 0.907, 0.1], four(['vanilla', 'greek_honey', 'mixed', 'vanilla', 'mixed'][i]))),
    row(6, 0.82, 1.112, 3, i => tub(i < 3 ? 'plain' : 'vanilla')), row(5, 0.82, 1.392, 4, i => pot(i < 3 ? 'custard' : 'trifle', i % 2 === 0), [0.1]), row(5, 0.82, 1.49, 5, i => pot(i < 2 ? 'trifle' : 'custard', false), [0.1]))

  kind('produce')
  // Each fruit has a full shape and where it rests, at for a heap and loose for one by itself with its stalk
  const apple = (texture, at, turn, light) => lathe(texture, light ? [[0.004, 0.006], [0.027, 0.004], [0.038, 0.026], [0.039, 0.046], [0.026, 0.067], [0.004, 0.061]] : [[0, 0.007], [0.012, 0.001], [0.026, 0.004], [0.035, 0.018], [0.0395, 0.037], [0.037, 0.053], [0.027, 0.066], [0.013, 0.069], [0, 0.06]], at, { sides: light ? 8 : 14, fit: 'face', turn })
  const stalk = (y, r = 0.0022, h = 0.018) => tube('bark_oak', r, h, [0, y, 0], { sides: 5, tile: 0.1, turn: [8, 0, 12] })
  const citrus = (texture, at, turn, light, k = 1) => lathe(texture, (light ? [[0.003, 0], [0.023, 0.016], [0.03, 0.038], [0.023, 0.06], [0.003, 0.079]] : [[0, 0], [0.007, 0.003], [0.012, 0.009], [0.024, 0.019], [0.03, 0.033], [0.03, 0.046], [0.024, 0.059], [0.011, 0.07], [0.007, 0.076], [0, 0.079]]).map(p => p.map(v => v * k)), at, { sides: light ? 8 : 14, fit: 'face', turn })
  const onion = (texture, at, turn, light) => lathe(texture, light ? [[0.004, 0], [0.034, 0.016], [0.039, 0.035], [0.026, 0.055], [0.005, 0.078]] : [[0.006, 0], [0.014, 0.002], [0.031, 0.013], [0.039, 0.028], [0.039, 0.039], [0.031, 0.052], [0.016, 0.062], [0.007, 0.071], [0.006, 0.086]], at, { sides: light ? 8 : 14, fit: 'face', turn })
  const melon = (texture, r, squash, at, turn, light) => ball(texture, r, at, { squash, fit: 'face', repeat: [2, 1], sides: light ? 10 : 16, rings: light ? 6 : 9, turn })
  const potato = (i, at, turn, light) => ball('potato', 0.03 + ((i * 7) % 5) * 0.0015, at, { fit: 'face', sides: light ? 8 : 12, rings: light ? 5 : 8, stretch: [1.35 + ((i * 3) % 4) * 0.08, 0.86, 1.02], turn })
  const carrot = (at, turn, light) => lathe('carrot', light ? [[0.001, 0], [0.011, 0.07], [0.016, 0.15], [0.005, 0.172]] : [[0, 0], [0.004, 0.012], [0.009, 0.05], [0.0135, 0.1], [0.0165, 0.148], [0.014, 0.164], [0.005, 0.17]], at, { sides: light ? 7 : 11, fit: 'face', repeat: [1, 1], turn })
  const cabbage = (at, turn, light) => [
    ball('cabbage_head', 0.08, at, { squash: 0.9, fit: 'face', repeat: [2, 1], sides: light ? 10 : 16, rings: light ? 6 : 8, turn }),
    ...range(0, light ? 3 : 5).map(i => lathe('cabbage_leaf', [[0.03, 0.002], [0.074, 0.02], [0.091, 0.055], [0.092, 0.084], [0.1, 0.1]], at, { arc: 92, sides: 5, open: 'both', double: true, fit: 'face', turn: [0, i * (light ? 120 : 72) + 10, 0] })),
  ]
  const banana = (at, turn) => hull('banana_skin', range(0, 9).map(i => {
    const t = i / 8, a = (t - 0.5) * 1.7, r = t < 0.06 ? 0.008 : t > 0.94 ? 0.007 : t < 0.2 ? 0.02 : t > 0.85 ? 0.022 : 0.034
    return [Math.sin(a) * 0.105, r, r, 0, 0.105 * (1 - Math.cos(a))]
  }), { at, turn, outline: 'hex', crease: 70, fit: 'face' })
  const bunch = range(0, 5).map(i => banana([Math.sin((i - 2) * 0.3) * 0.05, 0.016 + Math.abs(i - 2) * 0.004, 0.02], [0, (i - 2) * 15, (i - 2) * -20]))

  // What each is called loose and by the six, the shape of one in a heap, how far apart they lie, and its net
  const spun = i => [(i * 37) % 50 - 25, (i * 83) % 360, (i * 53) % 50 - 25]
  const KINDS = {
    apple_golden: { many: 'apples_golden', net: 'net_green', step: 0.079, one: (at, i, light) => apple('apple_golden', at, spun(i), light), lone: [apple('apple_golden'), stalk(0.058)] },
    apple_gala: { many: 'apples_gala', net: 'net_red', step: 0.079, one: (at, i, light) => apple('apple_gala', at, spun(i), light), lone: [apple('apple_gala'), stalk(0.058)] },
    lemon_waxed: { many: 'lemons', net: 'net_yellow', step: 0.07, one: ([x, y, z], i, light) => citrus('lemon_waxed', [x + Math.cos((i * 40) / 57.3) * -0.038, y + 0.03, z + Math.sin((i * 40) / 57.3) * 0.038], [0, i * 40, -90], light), lone: [citrus('lemon_waxed', [-0.039, 0.03, 0], [0, 0, -90])] },
    lime: { many: 'limes', net: 'net_green', step: 0.062, one: ([x, y, z], i, light) => citrus('lime', [x + Math.cos((i * 40) / 57.3) * -0.032, y + 0.026, z + Math.sin((i * 40) / 57.3) * 0.032], [0, i * 40, -90], light, 0.84), lone: [citrus('lime', [-0.033, 0.0255, 0], [0, 0, -90], false, 0.84)] },
    onion_red: { many: 'onions_red', net: 'net_red', step: 0.08, one: (at, i, light) => onion('onion_red', at, spun(i), light), lone: [onion('onion_red')] },
    onion_white: { many: 'onions_white', net: 'net_white', step: 0.08, one: (at, i, light) => onion('onion_white', at, spun(i), light), lone: [onion('onion_white')] },
  }
  // A net is tied at both ends and hugs what is in it, so it is wide and low. The tag lies on top
  const netted = ({ many, net, step, one }) => {
    const r = step / 2, long = step * 3 + 0.02, wide = step + 0.012
    return [
      ...as('food', range(0, 6).flatMap(i => one([((i % 3) - 1) * step, 0.001, (i < 3 ? 1 : -1) * r], i + 2))),
      ...as('net', [lathe(net, [[0.012, 0], [0.005, 0.016], [wide * 0.72, 0.034], [wide, 0.034 + r], [wide, 0.034 + long - r], [wide * 0.72, 0.034 + long], [0.005, 0.052 + long], [0.014, 0.07 + long]], [-(0.068 + long) / 2, r + 0.002, 0], { turn: [0, 0, -90], stretch: [(r + 0.006) / wide, 1, 1], sides: 14, open: 'both', double: true, tile: 0.07 })]),
      ...as('label', [box(`tag_${many}`, [0.084, 0.0015, 0.042], [0, step + 0.006, 0.004], { turn: [0, 0, 0], faces: { left: null, right: null, front: null, back: null }, crop: { top: [0, 0, 1, 1], bottom: [0, 0, 1, 1] } })]),
    ]
  }
  // Slats all round, and a false floor so that a heap needs only its top
  const crate = (w, h, d) => [
    each([0.004, 0.36, 0.7], y => [each([-1, 1], s => box('wood_pine', [w, h * 0.26, 0.01], [0, y * h, s * (d / 2 - 0.005)], { tile: 0.5 })), each([-1, 1], s => box('wood_pine', [0.01, h * 0.26, d - 0.02], [s * (w / 2 - 0.005), y * h, 0], { tile: 0.5 }))]),
    each([[-1, -1], [1, -1], [-1, 1], [1, 1]], ([a, b]) => box('wood_pine', [0.02, h + 0.01, 0.02], [a * (w / 2 - 0.02), 0, b * (d / 2 - 0.02)], { tile: 0.5 })), box('wood_pine', [w - 0.02, 0.008, d - 0.02], [0, h * 0.5, 0], { tile: 0.5 }),
  ].flat(9)
  const heaped = (w, h, d, step, one, up = 0.7) => {
    const nx = Math.floor((w - 0.03) / step), nz = Math.floor((d - 0.03) / step), rnd = random(Math.round(step * 1e4) + nx)
    const layer = (a, b, k) => (a < 1 || b < 1 ? [] : range(0, a * b).flatMap(i => {
      const shake = () => (rnd() - 0.5) * step * 0.14
      return one([((i % a) - (a - 1) / 2) * ((w - 0.03) / nx) + shake(), h * 0.5 + 0.008 + k * step * up, (Math.floor(i / a) - (b - 1) / 2) * ((d - 0.03) / nz) + shake()], i + k * 31, true)
    }))
    return [...crate(w, h, d), ...layer(nx, nz, 0), ...layer(nx - 1, nz - 1, 1), ...layer(nx - 3, nz - 2, 2)]
  }
  const CRATES = {}
  for (const [name, look] of Object.entries(KINDS)) {
    prop(name, look.lone)
    prop(`${look.many}_6_pack`, netted(look))
    CRATES[look.many] = heaped(0.5, 0.17, 0.36, look.step, look.one)
    prop(`crate_${look.many}`, CRATES[look.many])
  }
  prop('bananas', bunch, box('banana_skin', [0.03, 0.022, 0.03], [0, 0.046, -0.078], { crop: { front: [0, 0.08, 1, 0.14], back: [0, 0.08, 1, 0.14], left: [0, 0.08, 1, 0.14], right: [0, 0.08, 1, 0.14], top: [0, 0, 1, 0.05] }, taper: [0.5, 0.5] }))
  prop('honeydew', melon('honeydew', 0.075, 1.12), stalk(0.164, 0.004, 0.014))
  prop('watermelon', melon('watermelon', 0.115, 1.28, [-0.147, 0.115, 0], [0, 0, -90]))
  CRATES.honeydews = heaped(0.5, 0.17, 0.36, 0.155, (at, i, light) => melon('honeydew', 0.073, 1.1, at, spun(i), light), 0.75)
  CRATES.watermelons = heaped(0.78, 0.24, 0.56, 0.25, ([x, y, z], i, light) => melon('watermelon', 0.112, 1.22, [x - 0.137, y + 0.112, z], [0, (i % 3) * 8 - 8, -90], light), 0.75)
  // Long ones lie along the crate, so they are packed closer the other way
  CRATES.potatoes = heaped(0.5, 0.17, 0.36, 0.078, (at, i, light) => potato(i, at, [(i * 37) % 40 - 20, (i * 83) % 360, 0], light), 0.62)
  CRATES.carrots = [...crate(0.5, 0.17, 0.36), ...[[14, 2, 0], [13, 2, 1], [11, 1, 2], [8, 1, 3]].flatMap(([n, deep, k]) => range(0, n * deep).flatMap(i => {
    const way = i % 2 ? 1 : -1, z = deep === 2 ? (Math.floor(i / n) ? 0.082 : -0.082) : 0, at = [((i % n) - (n - 1) / 2) * 0.034, 0.11 + k * 0.026, z - way * 0.085], lean = ((i * 37) % 16) - 8
    return [carrot(at, [90 * way, 0, lean], true), lathe('carrot_top', [[0.004, 0], [0.007, 0.012]], [at[0] - Math.sin(lean / 57.3) * 0.17, at[1], at[2] + way * 0.166], { turn: [90 * way, 0, 0], sides: 5, tile: 0.05 })]
  }))]
  CRATES.cabbages = heaped(0.56, 0.19, 0.4, 0.172, (at, i, light) => cabbage(at, [0, i * 50, 0], light), 0.72)
  for (const name of ['honeydews', 'watermelons', 'potatoes', 'carrots', 'cabbages']) prop(`crate_${name}`, CRATES[name])
  prop('potato', potato(2))
  prop('carrot', carrot([-0.085, 0.0165, 0], [0, 0, -90]), each(range(0, 7), i => lathe('carrot_top', [[0.0015, 0], [0.004, 0.05], [0.009, 0.085], [0.001, 0.12]], [0.082, 0.016, 0], { turn: [(i % 3) * 14 - 14, 0, -90 + (i - 3) * 9], sides: 5, tile: 0.05 })))
  prop('cabbage', cabbage())

  // Sacks stand up, gathered at the neck, with the tag on the front
  const sack = (name, net, r, h, inside) => [
    ...as('food', inside),
    ...as('net', [lathe(net, [[r * 0.7, 0], [r, h * 0.1], [r * 1.02, h * 0.55], [r * 0.9, h * 0.78], [r * 0.3, h * 0.93], [0.01, h], [0.032, h + 0.04]], [0, 0, 0], { sides: 16, open: 'top', double: true, tile: 0.07 })]),
    ...as('label', [panel(`tag_${name}`, [r * 1.5, r * 0.75], [0, h * 0.28, r * 1.06], { double: true })]),
  ]
  const rings = (rows, each0) => rows.flatMap(([y, n, far], k) => range(0, n).flatMap(i => each0([Math.sin((i / n) * 6.283 + k) * far, y, Math.cos((i / n) * 6.283 + k) * far], i + k * 7)))
  prop('potatoes_bag', sack('potatoes', 'net_orange', 0.105, 0.28, rings([[0.004, 7, 0.06], [0.053, 8, 0.066], [0.102, 8, 0.066], [0.151, 7, 0.06], [0.195, 4, 0.034]], (at, i) => potato(i, at, [0, (i * 83) % 360, (i * 29) % 40 - 20], true))))
  prop('carrots_bag', sack('carrots', 'net_orange', 0.072, 0.22, rings([[0.006, 10, 0.05], [0.012, 5, 0.022]], (at, i) => [carrot([at[0], at[1] + 0.172, at[2]], [180, i * 40, (i % 3) * 3 - 3], true), tube('carrot_top', 0.006, 0.012, [at[0], at[1] + 0.17, at[2]], { sides: 5, tile: 0.05 })])))
  prop('cabbages_bag', sack('cabbages', 'net_green', 0.152, 0.34, [...cabbage([-0.066, 0.004, 0.03], [0, 20, 0], true), ...cabbage([0.07, 0.004, 0.0], [0, 80, 0], true), ...cabbage([0, 0.135, -0.005], [0, 140, 0], true)]))

  // Two steps of crates under a sign
  const STAND = [['apples_golden', 'apples_gala', 'lemons', 'limes'], ['potatoes', 'carrots', 'onions_red', 'onions_white']]
  prop('stand_produce', box('wood_oak', [2.16, 0.5, 0.42], [0, 0, 0.22], { tile: 0.8 }), box('wood_oak', [2.16, 0.82, 0.42], [0, 0, -0.2], { tile: 0.8 }), each([-1.04, 1.04], x => box('wood_oak', [0.06, 1.9, 0.06], [x, 0, -0.38], { tile: 0.6 })),
    box('wood_oak', [2.16, 0.56, 0.03], [0, 1.4, -0.38], { tile: 0.8 }), panel('sign_fresh', [1.56, 0.52], [0, 1.42, -0.362]),
    STAND.flatMap((names, k) => names.flatMap((name, i) => shift([(i - 1.5) * 0.53, k ? 0.5 : 0.82, k ? 0.22 : -0.2], CRATES[name]))))
  return { tub, crates: CRATES }
}
