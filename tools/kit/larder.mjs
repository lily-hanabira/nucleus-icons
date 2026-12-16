// Sweets, and what a household runs out of: milk, bread, eggs, sauces, soap and the rest. See store.mjs for the artwork
import { range } from '../pixels.mjs'
import { box, panel, pillow, lathe, tube, ball, hull, each, shift } from '../prop-lib.mjs'

export function larder({ kind, prop, about, gap, bay, cooler, as, tub }) {
  const LEVELS = [0.145, 0.525, 0.905, 1.325], SHELVES = [0.152, 0.512, 0.832, 1.112, 1.392]
  // n things along a width, one or more deep, with a few gone from the front
  const fill = (n, wide, y, level, make, deep = [0.02, 0.13], wobble = 8) => range(0, n).flatMap(i => deep.filter((z, k) => !k || !gap(i, level)).flatMap((z, k) => shift([(i - (n - 1) / 2) * (wide / n), y, z], about(((i * 23 + level * 11 + k * 7) % wobble) - wobble / 2, make(i, k)))))
  const lay = (n, y, level, names, make, deep, wobble) => fill(n, 1.17, y, level, i => make(names[Math.floor((i * names.length) / n)]), deep, wobble)

  kind('sweets')
  const BARS = ['kronk', 'luno', 'hazlo', 'cocova', 'mintor', 'zigga', 'bublo', 'bisko'], SLABS = ['milk', 'dark', 'white', 'hazelnut'], GUMS = ['mint', 'berry', 'lemon'], LOLLIES = ['red', 'green', 'violet']
  const wrapper = (name, turn) => pillow(`bar_${name}`, [0.125, 0.04, 0.02], [0, 0, 0], { turn: [turn, 0, 0], crop: { front: [0, 0, 1, 0.656], back: [0, 0.656, 1, 1] } })
  // On its back, label up
  const bar = name => shift([0, 0.0105, 0.02], [wrapper(name, -90)])
  for (const name of BARS) prop(`chocolate_bar_${name}`, bar(name))
  // A tray of them stood in rows, its near wall low and printed with what is inside
  const plain = [0, 0.7, 0.04, 0.75]
  const outer = name => [
    box('cardboard', [0.142, 0.012, 0.17], [0, 0, 0], { tile: 0.3 }), each([-1, 1], s => box('cardboard', [0.004, 0.045, 0.17], [s * 0.069, 0, 0], { tile: 0.3 })), box('cardboard', [0.142, 0.085, 0.004], [0, 0, -0.083], { tile: 0.3 }),
    box(`bar_${name}`, [0.142, 0.036, 0.004], [0, 0, 0.085], { crop: { front: [0, 0, 1, 0.656], back: plain, left: plain, right: plain, top: plain, bottom: plain } }),
    range(0, 5).flatMap(i => shift([0, 0.022 - i * 0.002, 0.062 - i * 0.03], [wrapper(name, -12)])),
  ].flat(9)
  for (const name of BARS) prop(`chocolate_tray_${name}`, outer(name))
  const edge = [0, 0.36, 0.1, 0.48], half = { front: [0, 0, 1, 0.5], back: [0, 0.5, 1, 1], left: edge, right: edge, top: edge, bottom: edge }
  const slab = name => [box(`choc_${name}`, [0.16, 0.078, 0.01], [0, 0, 0], { crop: half })]
  for (const name of SLABS) prop(`chocolate_slab_${name}`, slab(name))
  prop('chocolate_slab_open', box('choc_milk', [0.1, 0.01, 0.078], [0.03, 0, 0], { crop: { ...half, top: [0.375, 0, 1, 0.5], front: edge, back: edge } }), box('metal_brushed', [0.012, 0.0104, 0.0784], [-0.026, 0, 0], { tile: 0.1 }), box('chocolate', [0.06, 0.008, 0.074], [-0.05, 0.001, 0], { tile: 0.04 }), box('chocolate', [0.019, 0.008, 0.019], [-0.11, 0, 0.03], { tile: 0.04, turn: [0, 24, 0] }))
  const gum = name => [box(`gum_${name}`, [0.074, 0.034, 0.013])]
  for (const name of GUMS) prop(`gum_${name}`, gum(name))
  const mints = [box('plastic_white', [0.09, 0.014, 0.05], [0, 0, 0], { tile: 0.1 }), box('plastic_blue', [0.092, 0.007, 0.052], [0, 0.0135, 0], { tile: 0.1, faces: { top: 'mints_lid' } })]
  prop('mints_tin', mints)
  const lolly = (name, tilt = 0) => [tube('plastic_white', 0.0022, 0.1, [0, 0, 0], { sides: 6, tile: 0.1, turn: [tilt, 0, 0] }), lathe(`lolly_${name}`, [[0.016, 0], [0.023, 0.004], [0.023, 0.009], [0.016, 0.013]], [0, 0.118 * Math.cos(tilt / 57.3), 0.118 * Math.sin(tilt / 57.3) - 0.0065], { turn: [90 + tilt, 0, 0], sides: 14, cap: `lolly_${name}`, fit: 'face' })]
  for (const name of LOLLIES) prop(`lollipop_${name}`, lolly(name))
  const lollies = [...[[0.08, 0], [0.06, 0.06], [0.04, 0.12]].map(([r, y]) => tube('plastic_yellow', r, 0.06, [0, y, 0], { sides: 14, tile: 0.2 })), ...[[11, 0.07, 0.05], [8, 0.05, 0.11], [5, 0.026, 0.17]].flatMap(([n, r, y], row) => range(0, n).flatMap(i => about((i / n) * 360 + row * 20, shift([0, y, r], lolly(LOLLIES[(i + row) % 3], 14)))))]
  prop('lollipop_stand', lollies)
  // Steps for the side of a till, with bars on the lower ones and gum along the top
  prop('rack_sweets', each([-0.36, 0.36], x => box('enamel_white', [0.016, 1.06, 0.36], [x, 0, 0], { tile: 0.5 })), box('enamel_white', [0.72, 1.06, 0.016], [0, 0, -0.172], { tile: 0.5 }), box('plastic_red', [0.72, 0.09, 0.34], [0, 0, 0.004], { tile: 0.5 }),
    range(0, 4).flatMap(i => [box('enamel_white', [0.704, 0.014, 0.3 - i * 0.035], [0, 0.14 + i * 0.23, -0.014 - i * 0.0175], { tile: 0.5 }), box('plastic_red', [0.704, 0.03, 0.008], [0, 0.136 + i * 0.23, 0.14 - i * 0.035], { faces: { front: 'price_strip' }, tile: 0.4, crop: { front: [0, 0, 0.6, 1] } })]),
    range(0, 3).flatMap(i => range(0, 4).flatMap(j => shift([(j - 1.5) * 0.168, 0.154 + i * 0.23, 0.02 - i * 0.02], outer(BARS[(j + i * 4) % 8])))), range(0, 18).flatMap(i => shift([((i % 9) - 4) * 0.077, 0.844 + (i > 8 ? 0.0345 : 0), -0.06], about((i * 7) % 5 - 2, gum(GUMS[Math.floor((i % 9) / 3)])))))
  prop('shelf_chocolate', bay, LEVELS.flatMap((y, row) => (row % 2 ? [0, 1].flatMap(k => fill(7, 1.18, y + k * 0.079, row, i => slab(SLABS[(Math.floor((i * 4) / 7) + row) % 4]), [0.03, 0.08, 0.13], 2)) : range(0, 7).flatMap(i => shift([(i - 3) * 0.168, y, 0.1], outer(BARS[(i + row * 2) % 8]))))))

  kind('bakery')
  // A loaf in a bag, twisted shut at one end
  const loaf = name => [
    box(name === 'white' ? 'plastic_red' : 'cardboard', [0.22, 0.112, 0.105], [0, 0, 0], { taper: [0.97, 0.94], tile: 0.2, faces: { front: `loaf_${name}`, back: `loaf_${name}`, top: `loaf_${name}` } }),
    lathe('plastic_clear', [[0.04, 0], [0.008, 0.022], [0.02, 0.05]], [0.107, 0.055, 0], { turn: [0, 0, -90], sides: 8, open: 'both', double: true, tile: 0.1 }), tube('plastic_red', 0.0095, 0.006, [0.126, 0.055, 0], { turn: [0, 0, -90], sides: 8, tile: 0.1 }),
  ]
  for (const name of ['white', 'wholemeal']) prop(`loaf_${name}`, loaf(name))
  const croissant = [hull('pastry', range(0, 9).map(i => {
    const t = i / 4 - 1, r = [0.012, 0.03, 0.042, 0.054, 0.056, 0.054, 0.042, 0.03, 0.012][i]
    return [t * 0.075, r, r * 0.86, t * t * -0.04, r * 0.43]
  }), { turn: [0, 90, 0], outline: 'round', tile: 0.07 })]
  const baguette = [lathe('crust', [[0, 0], [0.018, 0.012], [0.032, 0.07], [0.034, 0.27], [0.032, 0.47], [0.018, 0.528], [0, 0.54]], [-0.27, 0.026, 0], { turn: [0, 0, -90], stretch: [0.8, 1, 1], sides: 10, tile: 0.16 })]
  const roll = [lathe('crust', [[0.034, 0], [0.047, 0.012], [0.044, 0.032], [0.026, 0.048], [0, 0.052]], [0, 0, 0], { sides: 12, tile: 0.12 })]
  const ring = (texture, r, y, from, to) => lathe(texture, range(from, to + 1).map(i => [0.028 + Math.cos((i / 8) * 6.283) * r, y + Math.sin((i / 8) * 6.283) * r]), [0, 0, 0], { sides: 14, open: 'both', tile: 0.08 })
  const doughnut = icing => [ring('pastry', 0.017, 0.016, -4, 4), ring(`icing_${icing}`, 0.0185, 0.0165, 0, 4)]
  const crumpet = [tube('crust', 0.043, 0.02, [0, 0, 0], { sides: 14, tile: 0.12, cap: 'crumpet' })]
  // Buns are a soft side with the top laid on as one picture
  const bun = top => [lathe('pastry', [[0.04, 0], [0.05, 0.01], [0.048, 0.028], [0.04, 0.038]], [0, 0, 0], { sides: 14, tile: 0.16, cap: top })]
  prop('croissant', croissant)
  prop('baguette', baguette)
  prop('bread_roll', roll)
  prop('crumpet', crumpet)
  prop('bun_seeded', bun('bun_seeded'))
  prop('hot_cross_bun', bun('bun_crossed'))
  for (const name of ['pink', 'chocolate']) prop(`doughnut_${name}`, doughnut(name))
  // Packed flat in clear film, the label on the front and on top
  const bagged = (name, [w, h, d], inside) => [...as('food', inside), ...as('film', [box('meal_film', [w, h, d], [0, 0, 0], { taper: [0.96, 0.94] })]), ...as('label', [panel(`${name}`, [w * 0.56, w * 0.28], [0, h + 0.0015, w * 0.14], { turn: [-90, 0, 0] }), ...(h > 0.06 ? [panel(`${name}`, [(h - 0.016) * 2, h - 0.016], [0, 0.007, d / 2 + 0.0015])] : [])])]
  const two = (n, w, make) => range(0, n).flatMap(i => shift([((i % 2) - 0.5) * w, 0.002, ((i >> 1) - 0.5) * w], about((i * 40) % 90, make)))
  const PACKS = {
    crumpets: bagged('crumpets', [0.19, 0.07, 0.1], range(0, 6).flatMap(i => shift([((i % 2) - 0.5) * 0.09, 0.002 + (i >> 1) * 0.021, 0], crumpet))), burger_buns: bagged('burger_buns', [0.21, 0.046, 0.21], two(4, 0.102, bun('bun_seeded'))),
    hot_cross_buns: bagged('hot_cross_buns', [0.21, 0.046, 0.21], two(4, 0.102, bun('bun_crossed'))), croissants: bagged('croissants', [0.28, 0.064, 0.22], two(4, 0.13, croissant).map(p => ({ ...p, turn: [0, 90, 0] }))),
  }
  prop('crumpets_6_pack', PACKS.crumpets)
  for (const name of ['burger_buns', 'hot_cross_buns', 'croissants']) prop(`${name}_4_pack`, PACKS[name])
  const tray = (x, y, inside) => shift([x, y, 0.02], [box('straw_woven', [0.56, 0.07, 0.36], [0, 0, 0], { faces: { top: null }, double: true, taper: [1.05, 1.05], tile: 0.2 }), box('straw_woven', [0.55, 0.004, 0.35], [0, 0.02, 0], { tile: 0.2 }), ...inside])
  const spread = (nx, nz, w, d, make) => range(0, nx * nz).filter(i => i % 9 !== 7).flatMap(i => shift([((i % nx) - (nx - 1) / 2) * w, 0.026, (Math.floor(i / nx) - (nz - 1) / 2) * d], about(nx > 1 ? (i * 37) % 24 - 12 : (i * 5) % 7 - 3, make(i))))
  prop('stand_bakery', each([-0.64, 0.64], x => box('wood_oak', [0.04, 1.75, 0.46], [x, 0, 0], { tile: 0.6 })), box('wood_oak', [1.28, 1.75, 0.02], [0, 0, -0.22], { tile: 0.6 }), each([0.1, 0.5, 0.88, 1.2], y => box('wood_oak', [1.26, 0.025, 0.44], [0, y, 0], { tile: 0.6 })), box('wood_oak', [1.32, 0.32, 0.05], [0, 1.6, 0.2], { tile: 0.6 }), panel('sign_bakery', [0.9, 0.3], [0, 1.61, 0.227]),
    range(0, 8).flatMap(i => shift([((i % 4) - 1.5) * 0.3, 0.125 + (i > 3 ? 0.113 : 0), 0.08], loaf(i % 4 < 2 ? 'white' : 'wholemeal'))), tray(-0.31, 0.525, spread(1, 5, 1, 0.065, () => baguette)), tray(0.31, 0.525, spread(5, 3, 0.102, 0.108, i => (i % 5 < 3 ? roll : bun('bun_crossed')))), tray(-0.31, 0.905, spread(3, 3, 0.17, 0.112, () => croissant)), tray(0.31, 0.905, spread(6, 4, 0.088, 0.085, i => doughnut(i % 6 < 3 ? 'pink' : 'chocolate'))),
    range(0, 3).flatMap(i => range(0, 3).flatMap(k => shift([-0.5 + i * 0.205, 1.225 + k * 0.071, 0.1], PACKS.crumpets))), range(0, 3).flatMap(k => [...shift([0.14, 1.225 + k * 0.048, 0.08], PACKS.burger_buns), ...shift([0.38, 1.225 + k * 0.048, 0.08], PACKS.hot_cross_buns)]))

  kind('everyday')
  const top = (texture, y, r = 0.012) => [tube(texture, r, 0.022, [0, y, 0], { top: r * 0.8, sides: 10, tile: 0.1 })], foot = (texture, r, stretch, y = 0) => [tube(texture, r, 0.022, [0, y, 0], { sides: 12, tile: 0.1, stretch })]
  // A bottle of any outline, with a label round the straight part of it
  const bottled = (texture, label, profile, r, at, lid, stretch) => [lathe(texture, profile, [0, 0, 0], { sides: 14, tile: 0.2, stretch }), lathe(label, [[r + 0.0008, 0], [r + 0.0008, r * 2.1]], [0, at, 0], { sides: 14, open: 'both', fit: 'face', stretch }), ...lid]
  const MILKS = { whole: 'plastic_blue', semi: 'plastic_green', skimmed: 'plastic_red' }
  const milk = (name, k = 1) => [
    lathe('plastic_white', [[0.044, 0, 1], [0.05, 0.006, 1], [0.05, 0.15, 1], [0.042, 0.185, 0.8], [0.019, 0.222, 0], [0.018, 0.236, 0]].map(([r, y, q]) => [r * k, y * k, q]), [0, 0, 0], { sides: 16, tile: 0.2 }), lathe(`milk_${name}`, [[0.0508 * k, 0, 1], [0.0508 * k, 0.12 * k, 1]], [0, 0.02 * k, 0], { sides: 16, open: 'both', fit: 'face' }),
    tube(MILKS[name], 0.02 * k, 0.018 * k, [0, 0.232 * k, 0], { sides: 12, tile: 0.1 }), box('plastic_white', [0.012 * k, 0.085 * k, 0.014 * k], [0.04 * k, 0.15 * k, 0], { turn: [0, 0, 14], tile: 0.2 }),
  ]
  for (const name of Object.keys(MILKS)) {
    prop(`milk_${name}_1l`, milk(name))
    prop(`milk_${name}_2l`, milk(name, 1.24))
  }
  const butter = [box('butter', [0.1, 0.044, 0.066])], cheddar = [box('cheddar', [0.11, 0.05, 0.07])]
  prop('butter', butter)
  prop('cheddar', cheddar)
  prop('cheddar_unwrapped', box('cheese_cheddar', [0.07, 0.05, 0.07], [0.02, 0, 0], { tile: 0.08 }), box('cheese_cheddar', [0.048, 0.01, 0.068], [-0.045, 0, 0.004], { tile: 0.08, turn: [0, 9, 0] }))
  // Six eggs in moulded card, with or without the lid
  const eggs = (shut = true) => [
    ...as('box', [box('cardboard', [0.15, 0.036, 0.1], [0, 0, 0], { taper: [1.04, 1.05], tile: 0.3 })]),
    ...(shut ? as('lid', [box('cardboard', [0.156, 0.036, 0.105], [0, 0.036, 0], { taper: [0.9, 0.86], tile: 0.3 }), panel('eggs_label', [0.1, 0.05], [0, 0.0725, 0.025], { turn: [-90, 0, 0] })]) : as('eggs', range(0, 6).map(i => ball('egg_shell', 0.0215, [((i % 3) - 1) * 0.047, 0.016, i < 3 ? -0.024 : 0.024], { squash: 1.25, sides: 10, rings: 6, tile: 0.1, turn: [0, i * 40, 0] })))),
  ]
  prop('eggs_6_pack', eggs())
  prop('eggs_6_pack_open', eggs(false))
  const paper = (h, at = [0, 0, 0]) => tube('tissue_roll', 0.054, h, at, { sides: 14, tile: 0.14, cap: 'tissue_roll_end' })
  const wrapped = (label, h, rolls) => [...as('rolls', rolls), ...as('film', [box('meal_film', [0.222, h, 0.112])]), ...as('label', [panel(label, [0.19, 0.095], [0, (h - 0.095) / 2, 0.0575])])]
  const toilet = wrapped('toilet_roll', 0.204, range(0, 4).map(i => paper(0.099, [((i % 2) - 0.5) * 0.11, 0.001 + (i >> 1) * 0.101, 0]))), kitchen = wrapped('kitchen_roll', 0.236, range(0, 2).map(i => paper(0.232, [(i - 0.5) * 0.11, 0.001, 0])))
  prop('toilet_roll', paper(0.099))
  prop('toilet_rolls_4_pack', toilet)
  prop('kitchen_rolls_2_pack', kitchen)
  const CARTONS = { washing_powder: [0.2, 0.25, 0.09], tea: [0.14, 0.14, 0.075], tissues: [0.12, 0.13, 0.12], dishwasher_tablets: [0.16, 0.19, 0.07], nappies: [0.28, 0.3, 0.15] }
  const blank = [0.78, 0, 1, 0.14], carton = name => [box(name, CARTONS[name], [0, 0, 0], { crop: { front: [0, 0, 0.75, 1], back: [0, 0, 0.75, 1], left: [0.75, 0, 1, 1], right: [0.75, 0, 1, 1], top: blank, bottom: blank } })]
  for (const name of Object.keys(CARTONS)) prop(name, carton(name))
  const paste = [box('toothpaste', [0.18, 0.042, 0.036], [0, 0, 0], { crop: { front: [0, 0.03, 0.75, 0.37], back: [0, 0.03, 0.75, 0.37], left: blank, right: blank, top: blank, bottom: blank } })], soap = [box('soap', [0.1, 0.05, 0.06])], batteries = [box('batteries', [0.09, 0.045, 0.02])]
  const bags = [lathe('plastic_black', [[0.032, 0], [0.032, 0.2]], [-0.1, 0.032, 0], { turn: [0, 0, -90], sides: 12, tile: 0.1 }), panel('bin_bags', [0.12, 0.06], [0, 0.002, 0.0325])]
  for (const [name, parts] of Object.entries({ toothpaste: paste, soap, batteries, bin_bags: bags })) prop(name, parts)
  const flat = [1.12, 1, 0.74], squeezy = [[0.026, 0.02], [0.032, 0.04], [0.033, 0.15], [0.025, 0.165]], tall = [[0.026, 0], [0.028, 0.006], [0.028, 0.13], [0.013, 0.165], [0.011, 0.2]]
  // Sauces that stand on their lids are squeezed, and the rest are poured
  const BOTTLES = {
    ketchup: bottled('plastic_red', 'ketchup', squeezy, 0.033, 0.055, foot('plastic_white', 0.026, flat), flat), mayonnaise: bottled('plastic_white', 'mayonnaise', squeezy, 0.033, 0.055, foot('plastic_blue', 0.026, flat), flat), mustard: bottled('plastic_yellow', 'mustard', squeezy, 0.033, 0.055, foot('plastic_red', 0.026, flat), flat),
    brown_sauce: bottled('plastic_black', 'brown_sauce', squeezy, 0.033, 0.055, foot('plastic_red', 0.026, flat), flat), barbecue_sauce: bottled('plastic_black', 'barbecue_sauce', squeezy, 0.033, 0.055, foot('plastic_yellow', 0.026, flat), flat), salad_cream: bottled('plastic_white', 'salad_cream', squeezy, 0.033, 0.055, foot('plastic_green', 0.026, flat), flat),
    soy_sauce: bottled('plastic_black', 'soy_sauce', tall, 0.028, 0.035, top('plastic_red', 0.198)), vinegar: bottled('resin_amber', 'vinegar', tall, 0.028, 0.035, top('plastic_white', 0.198)), oil_sunflower: bottled('resin_amber', 'oil_sunflower', [[0.034, 0], [0.037, 0.008], [0.037, 0.2], [0.016, 0.25], [0.014, 0.262]], 0.037, 0.07, top('plastic_yellow', 0.26, 0.017)), coffee: bottled('plastic_black', 'coffee', [[0.036, 0], [0.04, 0.006], [0.04, 0.12], [0.034, 0.132]], 0.04, 0.02, foot('plastic_red', 0.037, undefined, 0.131)),
    washing_up_liquid: bottled('plastic_green', 'washing_up_liquid', [[0.034, 0], [0.037, 0.008], [0.037, 0.13], [0.026, 0.168], [0.012, 0.184]], 0.037, 0.035, top('plastic_white', 0.182), flat), bleach: bottled('plastic_yellow', 'bleach', [[0.036, 0], [0.04, 0.008], [0.04, 0.15], [0.02, 0.2], [0.016, 0.215]], 0.04, 0.04, top('plastic_red', 0.212, 0.019), flat),
    shampoo: bottled('plastic_white', 'shampoo', [[0.03, 0], [0.032, 0.008], [0.032, 0.14], [0.022, 0.155]], 0.032, 0.04, foot('plastic_blue', 0.022, flat, 0.154), flat), shower_gel: bottled('plastic_blue', 'shower_gel', squeezy, 0.033, 0.055, foot('plastic_white', 0.022, flat), flat),
  }
  for (const [name, parts] of Object.entries(BOTTLES)) prop(name, parts)
  const stood = name => BOTTLES[name]
  const biscuits = name => [tube(name === 'oat' ? 'plastic_red' : 'plastic_black', 0.0328, 0.19, [0, 0, 0], { sides: 14, tile: 0.1 }), tube(`biscuits_${name}`, 0.0334, 0.07, [0, 0.06, 0], { sides: 14, fit: 'face', open: 'both' })]
  for (const name of ['oat', 'chocolate']) prop(`biscuits_${name}`, biscuits(name))
  const ICES = ['vanilla', 'chocolate', 'strawberry'], ice = name => [tube(`ice_cream_${name}`, 0.05, 0.09, [0, 0, 0], { top: 0.057, sides: 16, fit: 'face', open: 'top' }), ...as('lid', [tube('plastic_white', 0.0595, 0.009, [0, 0.088, 0], { sides: 16, tile: 0.1, cap: `ice_cream_lid_${name}` })])]
  for (const name of ICES) prop(`ice_cream_${name}`, ice(name))
  const kibble = (name, k = 1) => [pillow(`kibble_${name}`, [0.26, 0.38 * k, 0.12], [0, 0, 0], { crop: { front: [0, 0, 0.5, 1], back: [0.5, 0, 1, 1] } })]
  for (const name of ['dog', 'cat']) prop(`kibble_${name}`, kibble(name))

  prop('shelf_household', bay, lay(4, 0.145, 0, ['nappies', 'nappies', 'washing_powder', 'washing_powder'], carton, [0.05], 4), lay(13, 0.525, 1, ['washing_up_liquid', 'bleach'], stood), range(0, 5).flatMap(i => shift([(i - 2) * 0.238, 0.905, 0.06], i < 3 ? toilet : kitchen)), lay(6, 1.325, 3, ['washing_powder', 'dishwasher_tablets'], carton, [0.02, 0.12], 4))
  prop('shelf_toiletries', bay, lay(8, 0.145, 0, ['tissues'], carton, [0.06]), lay(12, 0.525, 1, ['shampoo', 'shower_gel'], stood), range(0, 18).filter(i => i < 12 || !gap(i, 1)).flatMap(i => shift([((i % 6) - 2.5) * 0.194, 0.905 + Math.floor(i / 6) * 0.0425, 0.12], paste)), range(0, 22).filter(i => i < 11 || !gap(i, 2)).flatMap(i => shift([((i % 11) - 5) * 0.106, 1.325 + (i > 10 ? (i % 11 < 6 ? 0.051 : 0.046) : 0), 0.1], i % 11 < 6 ? soap : batteries)))
  prop('shelf_pantry', bay, lay(12, 0.145, 0, ['oil_sunflower'], stood), lay(16, 0.525, 1, ['vinegar', 'soy_sauce'], stood), lay(14, 0.905, 2, ['oat', 'chocolate'], biscuits), range(0, 6).flatMap(i => shift([-0.54 + i * 0.094, 1.325, 0.1], stood('coffee'))), range(0, 8).flatMap(i => shift([0.09 + (i % 4) * 0.147, 1.325 + (i > 3 ? 0.141 : 0), 0.1], carton('tea'))))
  prop('shelf_condiments', bay, lay(12, 0.145, 0, ['ketchup'], stood), lay(12, 0.525, 1, ['mayonnaise', 'salad_cream'], stood), lay(12, 0.905, 2, ['brown_sauce', 'barbecue_sauce'], stood), lay(12, 1.325, 3, ['mustard', 'ketchup'], stood))
  prop('shelf_pets', bay, lay(4, 0.145, 0, ['dog'], name => kibble(name, 0.88), [0.04], 6), lay(4, 0.525, 1, ['cat'], name => kibble(name, 0.88), [0.04], 6), lay(4, 0.905, 2, ['cat', 'dog'], kibble, [0.04], 6), range(0, 8).flatMap(i => shift([((i % 4) - 1.5) * 0.29, 1.325 + (i > 3 ? 0.064 : 0), 0.1], bags)))
  prop('fridge_dairy', cooler('sign_dairy'), fill(6, 0.8, SHELVES[0], 0, i => milk(['whole', 'semi', 'skimmed'][i >> 1], 1.24), [0.08], 6), fill(7, 0.8, SHELVES[1], 1, i => milk(i < 4 ? 'semi' : 'whole'), [0.02, 0.13], 6),
    range(0, 14).filter(i => i < 7 || !gap(i, 1)).flatMap(i => shift([((i % 7) - 3) * 0.117, SHELVES[2] + (i > 6 ? (i % 7 < 4 ? 0.0445 : 0.0505) : 0), 0.12], i % 7 < 4 ? butter : cheddar)), [0, 1].flatMap(k => fill(5, 0.82, SHELVES[3] + k * 0.0735, k, () => eggs(), [0.1], 4)), fill(6, 0.82, SHELVES[4], 4, i => tub(i < 3 ? 'plain' : 'vanilla'), [0.1]))

  return { BARS, SLABS, GUMS, ICES, fill, bar, outer, slab, gum, mints, lollies, milk, eggs, loaf, toilet, carton, biscuits, ice, croissant, roll }
}
