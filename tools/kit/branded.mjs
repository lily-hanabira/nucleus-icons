// What Vorp and MelFood make, how it is sold, and the adverts for it. See brands.mjs for the artwork
import { range } from '../pixels.mjs'
import { box, panel, pillow, lathe, tube, each, shift } from '../prop-lib.mjs'
import { FLAVOURS } from './brands.mjs'

export function brands({ kind, prop, about, gap, bay, bag, can, bottle, glassware, cooler, door }) {
  const spread = (n, wide, i) => (i - (n - 1) / 2) * (wide / n), LEVELS = [0.145, 0.525, 0.905, 1.325]

  kind('vorp')
  const BUZZ = ['buzz_original', 'buzz_white'], names = Object.keys(FLAVOURS)
  for (const name of BUZZ) {
    for (const size of [250, 330, 500]) prop(`can_${name}_${size}ml`, can(name, size))
    for (const size of ['500ml', '750ml']) prop(`bottle_${name}_${size}`, bottle(name, size))
  }
  for (const name of ['feros', 'vorps']) {
    prop(`crisps_${name}`, bag(name))
    prop(`crisps_${name}_sharing`, bag(name, 1.6))
  }
  // One bean of each flavour, wrapped in its own cell of the flavour sheet
  const bean = (i, at = [0, 0, 0], turn) => lathe('vorps_flavours', range(0, 7).map(j => {
    const a = (Math.PI * j) / 6
    return [j % 6 ? Math.sin(a) ** 0.8 * 0.0065 : 0, 0.02 * (1 - Math.cos(a)) / 2]
  }), at, { sides: 8, fit: 'face', crop: [(i % 8) / 8 + 0.004, Math.floor(i / 8) / 4 + 0.008, (i % 8 + 1) / 8 - 0.004, (Math.floor(i / 8) + 1) / 4 - 0.008], turn })
  const lying = (i, x, y, z) => bean(i, [x - Math.cos((i * 47) / 57.3) * 0.01, y + 0.0065, z + Math.sin((i * 47) / 57.3) * 0.01], [0, i * 47, -90])
  for (const [i, name] of names.entries()) prop(`vorps_${name}`, [lying(i * 1, 0, 0, 0)])
  const pile = range(0, 64).map(i => {
    const k = 1 - i / 64, d = Math.sqrt(k) * 0.07
    return lying((i * 13) % 32, Math.sin(i * 2.4) * d, (1 - k) ** 1.3 * 0.034, Math.cos(i * 2.4) * d)
  })
  prop('vorps_pile', pile)
  prop('vorps_flavours_all', range(0, 32).map(i => lying(i, ((i % 8) - 3.5) * 0.028, 0, (Math.floor(i / 8) - 1.5) * 0.028)))
  prop('vorps_jar', glassware({ r: 0.085, h: 0.26, fill: 'vorps_heap', wrap: 'jar_vorps', lid: 'plastic_yellow', tall: 0.12, base: 0.05 }))
  const bowl = lathe('plastic_blue', [[0.05, 0], [0.085, 0.02], [0.105, 0.055]], [0, 0, 0], { open: 'top', double: true, sides: 14, tile: 0.3 })
  prop('vorps_bowl', bowl, tube('vorps_heap', 0.085, 0.004, [0, 0.026, 0], { tile: 0.1, sides: 14 }), shift([0, 0.032, 0], pile))
  prop('shelf_vorp', bay, each(LEVELS, (y, row) => {
    const deep = [0.02, 0.12], open = (i, k) => !k || !gap(i, row)
    if (row === 3) return range(0, 12).flatMap(i => deep.filter((z, k) => open(i, k)).flatMap((z, k) => shift([spread(12, 1.16, i), y, z], about((i * 41 + k * 9) % 22 - 11, can(BUZZ[i < 6 ? 0 : 1], 500)))))
    if (row === 2) return range(0, 8).flatMap(i => deep.filter((z, k) => open(i, k)).flatMap((z, k) => shift([spread(8, 1.18, i), y, z], about((i * 23 + k * 7) % 14 - 7, bag(i < 4 ? 'feros' : 'vorps')))))
    if (row === 1) return range(0, 5).flatMap(i => deep.filter((z, k) => open(i, k)).flatMap((z, k) => shift([spread(5, 1.18, i), y, z], about((i * 23 + k * 7) % 12 - 6, bag(i % 2 ? 'vorps' : 'feros', 1.6)))))
    return range(0, 13).flatMap(i => deep.filter((z, k) => open(i, k)).flatMap((z, k) => shift([spread(13, 1.16, i), y, z], about((i * 41 + k * 9) % 22 - 11, bottle(BUZZ[i < 7 ? 0 : 1], '750ml')))))
  }))

  kind('melfood')
  // Boxes wear one sheet: the front, a strip for the sides, then the back
  const PIZZAS = ['hawaiian', 'margherita', 'meat_feast', 'feta_pepper_mushroom'], strip = [0, 0.667, 1, 0.75]
  const pizzaBox = name => [box(`pizza_box_${name}`, [0.28, 0.28, 0.035], [0, 0, 0], { crop: { front: [0, 0, 1, 0.667], back: [0, 0, 1, 0.667], left: [0, 0.667, 0.06, 0.75], right: [0, 0.667, 0.06, 0.75], top: strip, bottom: strip } })]
  for (const name of PIZZAS) {
    prop(`pizza_box_${name}`, pizzaBox(name))
    prop(`pizza_${name}`, lathe('bread_crust', [[0.125, 0], [0.133, 0.008], [0.13, 0.015]], [0, 0, 0], { sides: 20, tile: 0.2, cap: `pizza_${name}` }))
  }

  // A ready meal is four things in one another: the food in a tray, a film over it, and a sleeve of card round the lot.
  // Each part says which piece it is, so any of them can be hidden or moved
  const MEALS = { lasagne: ['lasagne'], carbonara: ['carbonara'], chicken_korma: ['korma', 'pilau'], beef_onion_mash: ['beef_onion', 'mash'], tiramisu: ['tiramisu'] }
  const W = 0.2, D = 0.136, H = 0.034, as = (piece, parts) => parts.flat(9).map(p => ({ ...p, piece }))
  const dish = ({ w = W, h = H, d = D, texture = 'plastic_black', split }) => as('tray', [
    box(texture, [w * 0.88, h, d * 0.84], [0, 0, 0], { taper: [1.09, 1.12], faces: { top: null }, double: true, tile: 0.2 }),
    each([-1, 1], side => [box(texture, [w, 0.003, 0.007], [0, h - 0.002, side * (d / 2 - 0.0035)], { tile: 0.2 }), box(texture, [0.008, 0.003, d], [side * (w / 2 - 0.004), h - 0.002, 0], { tile: 0.2 })]),
    ...(split ? [box(texture, [0.009, h - 0.001, d * 0.82], [split, 0.001, 0], { taper: [0.6, 1.1], tile: 0.2 })] : []),
  ])
  const tray = split => dish({ split })
  const SPLIT = 0.022, filled = ([main, side]) => {
    const at = side ? [[-W * 0.465, SPLIT], [SPLIT, W * 0.465]] : [[-W * 0.465, W * 0.465]]
    return as('food', at.map(([from, to], i) => box(`food_${i ? side : main}`, [to - from, H * 0.72, D * 0.9], [(from + to) / 2, 0.002, 0], { faces: { front: null, back: null, left: null, right: null, bottom: null }, crop: { top: [0, 0, i ? 0.62 : 1, side ? 1 : 0.66] } })))
  }
  const film = (w = W, h = H, d = D) => as('film', [panel('meal_film', [w - 0.004, d - 0.004], [0, h + 0.0015, (d - 0.004) / 2], { turn: [-90, 0, 0] })])
  const edge = [0, 0.5, 1, 0.625]
  const sleeve = name => as('sleeve', [box(`meal_${name}`, [0.19, H + 0.008, D + 0.006], [0, -0.002, 0], { double: true, faces: { left: null, right: null }, crop: { top: [0, 0, 1, 0.5], bottom: [0, 0.625, 1, 1], front: edge, back: edge } })])
  const meal = (name, { card = true, sealed = true } = {}) => [...tray(MEALS[name][1] && SPLIT), ...filled(MEALS[name]), ...(sealed ? film() : []), ...(card ? sleeve(name) : [])]
  // Laid flat things put on their edge, with the top facing the shopper
  const stood = parts => parts.map(p => ({ ...p, at: [p.at[0], D / 2 + 0.003 - p.at[2], p.at[1]], turn: [(p.turn?.[0] ?? 0) + 90, 0, 0] }))
  prop('meal_tray_single', tray())
  prop('meal_tray_double', tray(SPLIT))
  for (const name of Object.keys(MEALS)) {
    prop(`meal_${name}`, meal(name))
    prop(`meal_${name}_unsleeved`, meal(name, { card: false }))
    prop(`meal_${name}_open`, meal(name, { card: false, sealed: false }))
    prop(`meal_${name}_sleeve`, sleeve(name))
  }

  // A carton with a gable, from the top of the sheet, and a cap on its slope
  const juice = name => {
    const w = 0.0725, h = w * 3, side = [0.5, 0, 1, 1], front = [0, 0, 0.5, 1], plain = [0.01, 0.005, 0.45, 0.07]
    return [
      box(`juice_${name}`, [w, h, w], [0, 0, 0], { faces: { top: null }, crop: { front, back: front, left: side, right: side, bottom: plain } }),
      box(`juice_${name}`, [w, 0.032, w], [0, h, 0], { taper: [1, 0.04], crop: { front: plain, back: plain, left: plain, right: plain, top: plain } }),
      box(`juice_${name}`, [w, 0.016, 0.004], [0, h + 0.03, 0], { crop: { front: plain, back: plain, left: plain, right: plain, top: plain } }),
      tube('plastic_white', 0.0125, 0.014, [0, h + 0.012, 0.014], { turn: [48, 0, 0], sides: 10, tile: 0.1 }),
    ]
  }
  const JUICES = ['orange', 'apple', 'grapefruit']
  for (const name of JUICES) prop(`juice_${name}_1l`, juice(name))

  const halves = { crop: { front: [0, 0, 0.5, 1], back: [0.5, 0, 1, 1] } }, DRY = ['fusilli', 'penne', 'white_rice', 'brown_rice', 'couscous']
  const dry = (name, kilo) => [pillow(`dry_${name}`, (/rice|couscous/.test(name) ? [0.12, 0.16, 0.055] : [0.15, 0.2, 0.07]).map(v => v * (kilo ? 1.26 : 1)), [0, 0, 0], halves)]
  const spaghetti = kilo => [pillow('dry_spaghetti', kilo ? [0.085, 0.3, 0.05] : [0.07, 0.28, 0.034], [0, 0, 0], halves)]
  for (const name of DRY) for (const kilo of [false, true]) prop(`${name}_${kilo ? '1kg' : '500g'}`, dry(name, kilo))
  for (const kilo of [false, true]) prop(`spaghetti_${kilo ? '1kg' : '500g'}`, spaghetti(kilo))
  // 40 of the sheet is the front and 24 the side. The folded top is plain
  const paper = (name, k) => [
    box(`bag_${name}`, [0.0875 * k, 0.14 * k, 0.0525 * k], [0, 0, 0], { crop: { front: [0, 0, 0.625, 1], back: [0, 0, 0.625, 1], left: [0.64, 0, 1, 1], right: [0.64, 0, 1, 1], top: [0.02, 0, 0.6, 0.08], bottom: [0.02, 0, 0.6, 0.08] } }),
    box(`bag_${name}`, [0.06 * k, 0.005 * k, 0.03 * k], [0, 0.14 * k, 0], { crop: { front: [0.02, 0, 0.6, 0.05], back: [0.02, 0, 0.6, 0.05], left: [0.02, 0, 0.6, 0.05], right: [0.02, 0, 0.6, 0.05], top: [0.02, 0, 0.6, 0.08], bottom: null } }),
  ]
  const SIZES = { sugar: { '500g': 0.8, '1kg': 1, '2kg': 1.26 }, brown_sugar: { '500g': 0.8, '1kg': 1 }, salt: { '250g': 0.58, '500g': 0.73, '1kg': 0.92 }, flour: { '500g': 0.88, '1500g': 1.27 } }
  for (const [name, sizes] of Object.entries(SIZES)) for (const [size, k] of Object.entries(sizes)) prop(`${name}_${size}`, paper(name, k))

  const SPICES = ['salt', 'sea_salt', 'black_pepper', 'paprika', 'cinnamon', 'cumin', 'basil', 'garlic_powder', 'chilli_powder', 'red_pepper', 'ginger', 'poppy_seed', 'nutmeg', 'rosemary'], LARGE = ['mixed_herbs', 'curry_powder']
  const spice = (name, large) => glassware({ r: large ? 0.034 : 0.021, h: large ? 0.14 : 0.095, fill: `spice_fill_${name}`, wrap: `spice_${name}`, lid: 'plastic_green' })
  for (const name of SPICES) prop(`spice_${name}`, spice(name))
  for (const name of LARGE) prop(`spice_${name}`, spice(name, true))
  const plank = (w, y, z = 0.07) => box('wood_oak', [w, 0.012, z], [0, y, 0], { tile: 0.4 })
  prop('spice_rack', each([-0.262, 0.262], x => box('wood_oak', [0.014, 0.36, 0.085], [x, 0, 0], { tile: 0.4 })), each([0.01, 0.18], y => [plank(0.51, y), box('wood_oak', [0.51, 0.016, 0.006], [0, y + 0.024, 0.038], { tile: 0.4 })]), box('wood_oak', [0.51, 0.34, 0.006], [0, 0.01, -0.04], { tile: 0.4 }),
    each([0.022, 0.192], (y, row) => range(0, 7).flatMap(i => shift([-0.222 + i * 0.05, y, 0], about((i * 41 + row * 17) % 16 - 8, spice(SPICES[i + (row ? 0 : 7)]))))), each(LARGE, (name, i) => shift([0.174, [0.192, 0.022][i], -0.001], about(i * 8 - 4, spice(name, true)))))

  prop('shelf_melfood', bay, each(LEVELS, (y, row) => {
    const lay = (n, wide, make, deep = [0.02, 0.12]) => range(0, n).flatMap(i => deep.filter((z, k) => !k || !gap(i, row + 1)).flatMap((z, k) => shift([spread(n, wide, i), y, z], about((i * 23 + row * 11 + k * 7) % 12 - 6, make(i)))))
    if (row === 0) return lay(8, 1.2, i => paper(['flour', 'sugar', 'salt', 'brown_sugar'][i >> 1], [1.27, 1.26, 0.92, 1][i >> 1]), [0, 0.1])
    if (row === 1) return lay(7, 1.18, i => dry(i < 2 ? 'fusilli' : i < 4 ? 'penne' : i < 6 ? 'white_rice' : 'brown_rice', true))
    if (row === 2) return lay(9, 1.18, i => (i < 4 ? spaghetti(i % 2) : dry(DRY[[1, 0, 4, 3, 2][i - 4]])))
    return lay(12, 1.16, i => juice(JUICES[Math.floor(i / 4)]))
  }))
  prop('freezer_melfood', cooler('sign_frozen'), each([0.152, 0.512, 0.832, 1.112, 1.392], (y, row) => {
    if (row < 2) return range(0, 8).flatMap(i => shift([spread(2, 0.6, i % 2), y, 0.2 - Math.floor(i / 2) * 0.05], pizzaBox(PIZZAS[(i % 2) + row * 2])))
    return range(0, 8).filter(i => i < 4 || !gap(i, row)).flatMap(i => shift([spread(4, 0.83, i % 4), y, (i < 4 ? 0.12 : 0.03)], stood(meal(Object.keys(MEALS)[((i % 4) + row) % 4]))))
  }), door)

  kind('adverts')
  const ADVERTS = ['buzz_original', 'buzz_white', 'feros', 'vorps', 'melfood']
  for (const name of ADVERTS) prop(`sticker_${name}`, panel(`sticker_${name}`, [0.4, 0.4], [0, 0, 0], { double: true }))
  // Two metres by four, on posts, with a pair of lamps over the top
  for (const name of ADVERTS) prop(`billboard_${name}`,
    each([-0.7, 0.7], x => box('paint_white', [0.12, 2.2, 0.12], [x, 0, -0.14], { tile: 0.6 })),
    box('metal_brushed', [2.12, 4.12, 0.1], [0, 1.6, -0.06], { tile: 0.8 }), panel(`billboard_${name}`, [2, 4], [0, 1.66, 0]),
    each([-0.55, 0.55], x => [box('metal_brushed', [0.03, 0.03, 0.5], [x, 5.74, 0.14], { tile: 0.4, shadow: false }), box('light_tube', [0.5, 0.05, 0.08], [x, 5.7, 0.38], { along: 'x', shadow: false })]))
  prop('window_stickered', box('metal_brushed', [1.9, 0.08, 0.1], [0, 0, 0], { tile: 0.5 }), box('metal_brushed', [1.9, 0.08, 0.1], [0, 1.72, 0], { tile: 0.5 }), each([-0.94, 0, 0.94], x => box('metal_brushed', [0.05, 1.7, 0.1], [x, 0.04, 0], { tile: 0.5 })), panel('glass', [1.84, 1.66], [0, 0.07, 0], { double: true, tile: 0.9 }),
    each([['buzz_original', -0.7, 1.16], ['vorps', -0.26, 1.2], ['feros', -0.5, 0.72], ['buzz_white', 0.28, 1.18], ['melfood', 0.68, 0.98]], ([name, x, y], i) => panel(`sticker_${name}`, [0.4, 0.4], [x, y, 0.012], { double: true, turn: [0, 0, (i * 5) % 9 - 4] })))
  return { dish, film, as }
}
