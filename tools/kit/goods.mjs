// Everything on the shelves of a shop: tins, cartons, crisps, jars, cans and bottles, and the shelves themselves
import { range } from '../pixels.mjs'
import { box, panel, pillow, lathe, tube, ball, each, shift } from '../prop-lib.mjs'

export function groceries({ kind, prop, props }) {
  kind('grocery')
  const TINS = ['baked_beans', 'tomatoes', 'chilli', 'hot_dogs', 'tomato_soup', 'chicken_soup', 'mushroom_soup', 'chickpeas', 'lentils', 'kidney_beans', 'sweetcorn', 'peaches', 'coconut_milk', 'condensed_milk', 'rice_pudding', 'fruit_cocktail']
  const CEREALS = { malted_wheats: [1, 0.95, 1.1], sugary_puffs: [0.95, 1.05, 1], wheat_biscuits: [1.1, 0.8, 1.5], frosted_flakes: [1, 1.1, 1], rainbow_mix: [0.9, 1, 1], bran_flakes: [1.05, 1.1, 1.1], strawberry_rice_flakes: [0.95, 1.05, 0.9], chocolate_puffs: [1, 1, 1], muesli: [1, 0.9, 1.15], granola: [0.95, 1, 1.1] }
  const rim = (y, cap) => tube('metal_brushed', 0.0385, 0.006, [0, y, 0], { sides: 16, tile: 0.1, cap })
  const tin = (label, lid = 'tin_lid_pull') => [rim(0, 'tin_lid'), tube(label, 0.037, 0.1, [0, 0.005, 0], { sides: 16, open: 'both', ...(label === 'tin_side' && { repeat: [4, 1] }) }), rim(0.104, lid)]
  // Front and back are the left three quarters of the sheet, the sides the rest, and the flaps its plain corner
  const sides = { front: [0, 0, 0.75, 1], back: [0, 0, 0.75, 1], left: [0.75, 0, 1, 1], right: [0.75, 0, 1, 1], top: [0.78, 0, 1, 0.14], bottom: [0.78, 0, 1, 0.14] }
  const cereal = (name, k = 1) => [box(`cereal_${name}`, [0.2, 0.28, 0.065].map((v, i) => v * CEREALS[name][i] * k), [0, 0, 0], { crop: sides })]
  const about = (a, parts) => parts.map(p => {
    const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3), [x, y, z] = p.at, [tx, ty, tz] = p.turn ?? [0, 0, 0]
    return { ...p, at: [x * c + z * s, y, z * c - x * s], turn: [tx, ty + a, tz] }
  })
  for (const name of TINS) prop(`tin_${name}`, tin(`tin_${name}`))
  const flat = [tube('metal_brushed', 0.0435, 0.004, [0, 0, 0], { sides: 16, tile: 0.1, cap: 'tin_lid' }), tube('tin_tuna', 0.0425, 0.036, [0, 0.003, 0], { sides: 16, open: 'both' }), tube('metal_brushed', 0.0435, 0.004, [0, 0.038, 0], { sides: 16, tile: 0.1, cap: 'tin_lid_tuna' })]
  prop('tin_tuna', flat)
  prop('tin_plain', tin('tin_side', 'tin_lid'))
  prop('tin_open', rim(0, 'tin_lid'), tube('tin_baked_beans', 0.037, 0.1, [0, 0.005, 0], { sides: 16, open: 'both', double: true }), tube('tin_side', 0.0355, 0.1, [0, 0.005, 0], { sides: 16, open: 'both', inside: true, repeat: [4, 1] }),
    tube('cut_roasted', 0.0355, 0.004, [0, 0.085, 0], { sides: 16, tile: 0.1 }), range(0, 14).map(i => ball('orange', 0.006, [Math.sin(i * 2.4) * Math.sqrt(i / 14) * 0.031, 0.085, Math.cos(i * 2.4) * Math.sqrt(i / 14) * 0.031], { sides: 6, rings: 4 })),
    tube('metal_brushed', 0.0365, 0.002, [0, 0.107, -0.036], { sides: 16, tile: 0.1, cap: 'tin_lid_pull', turn: [-68, 0, 0] }))
  prop('tin_pyramid', each([[0, 4], [1, 3], [2, 2], [3, 1]], ([row, n]) => range(0, n).flatMap(i => shift([(i - (n - 1) / 2) * 0.079, row * 0.11, 0], about((i * 47 + row * 31) % 24 - 12, tin('tin_tomato_soup', 'tin_lid'))))))
  prop('tin_tray', box('cardboard', [0.33, 0.05, 0.25], [0, 0, 0], { tile: 0.3, faces: { top: null } }), box('cardboard', [0.326, 0.002, 0.246], [0, 0.002, 0], { tile: 0.3 }), each(range(0, 12), i => shift([((i % 4) - 1.5) * 0.079, 0.004, (Math.floor(i / 4) - 1) * 0.079], about((i * 37) % 30 - 15, tin('tin_chickpeas')))))
  for (const name of Object.keys(CEREALS)) {
    prop(`cereal_${name}`, cereal(name))
    prop(`cereal_${name}_family`, cereal(name, 1.3))
    prop(`cereal_${name}_mini`, cereal(name, 0.42))
  }
  prop('cereal_variety_pack', Object.keys(CEREALS).slice(0, 8).map((name, i) => shift([((i % 4) - 1.5) * 0.096, Math.floor(i / 4) * 0.136, 0], cereal(name, 0.42))), box('cardboard', [0.4, 0.004, 0.06], [0, 0.13, 0], { tile: 0.3 }), box('cardboard', [0.4, 0.004, 0.06], [0, -0.004, 0], { tile: 0.3 }))
  prop('cereal_bowl', props.bowl.parts, tube('porcelain', 0.142, 0.004, [0, 0.078, 0], { sides: 12, tile: 0.4 }),
    range(0, 30).map(i => ball(['plastic_red', 'plastic_yellow', 'plastic_blue', 'plastic_green'][i % 4], 0.011, [Math.sin(i * 2.4) * Math.sqrt(i / 30) * 0.12, 0.076 + (i % 3) * 0.003, Math.cos(i * 2.4) * Math.sqrt(i / 30) * 0.12], { sides: 6, rings: 4, squash: 0.6, tile: 0.3 })), box('sword_blade', [0.012, 0.004, 0.2], [0.08, 0.1, 0.07], { turn: [28, 40, 0] }))
  const bay = [box('enamel_white', [1.24, 1.76, 0.04], [0, 0, -0.2]), each([-0.62, 0.62], x => box('enamel_white', [0.03, 1.8, 0.44], [x, 0, 0])), each([0.12, 0.5, 0.88, 1.3], y => [box('enamel_white', [1.22, 0.025, 0.4], [0, y, 0]), box('plastic_red', [1.22, 0.035, 0.012], [0, y - 0.006, 0.205], { tile: 0.4, faces: { front: 'price_strip' } })]), box('enamel_white', [1.22, 0.12, 0.38])]
  // Shoppers leave gaps, and nothing stands quite straight
  const gap = (i, row) => (i * 7 + row * 5) % 13 === 4 || (i * 5 + row * 8) % 17 === 6
  prop('shelf_tins', bay, each([0.145, 0.525, 0.905, 1.325], (y, row) => range(0, 12).flatMap(i => [[0, 0], [0, 1], [1, 0], [1, 1]].filter(([near, up]) => !near || !gap(i, row + up)).flatMap(([near, up]) => shift([(i - 5.5) * 0.098, y + up * 0.11, near ? 0.14 : 0.04], about((i * 41 + row * 17 + near * 9 + up * 14) % 26 - 13, tin(`tin_${TINS[(Math.floor(i / 2) + row * 6) % 12]}`)))))))
  prop('shelf_cereal', bay, each([0.145, 0.525, 0.905, 1.325], (y, row) => range(0, 5).filter(i => !gap(i, row + 1)).flatMap(i => shift([(i - 2) * 0.235, y, 0.1 - ((i * 3 + row) % 3) * 0.02], about((i * 23 + row * 11) % 10 - 5, cereal(Object.keys(CEREALS)[(i + row * 5) % 10]))))))
  // Two high along each shelf, the flat tins three high, and one kind to every third of a row
  const along = (name, x, y, seed) => (name === 'tuna' ? range(0, 4).flatMap(up => shift([x, y + up * 0.043, 0.1], about((seed * 31 + up * 17) % 30 - 15, flat))) : [0, 1].flatMap(up => shift([x, y + up * 0.11, 0.1], about((seed * 31 + up * 17) % 26 - 13, tin(`tin_${name}`)))))
  prop('shelf_tins_imported', bay, each([0.145, 0.525, 0.905, 1.325], (y, row) => range(0, 12).filter(i => !gap(i, row)).flatMap(i => along(['coconut_milk', 'tuna', 'fruit_cocktail', 'rice_pudding', 'condensed_milk'][(Math.floor(i / 4) + row * 3) % 5], (i - 5.5) * 0.098, y, i + row * 5))))

  kind('crisps')
  const CRISPS = ['ready_salted', 'salt_vinegar', 'cheese_onion', 'prawn_cocktail', 'sweet_chilli', 'smoky_bacon', 'nacho_cheese', 'seaweed']
  const bag = (name, k = 1, texture = `crisps_${name}`) => [pillow(texture, [0.135 * k, 0.18 * k, 0.05 * k], [0, 0, 0], { crop: { front: [0, 0, 0.5, 1], back: [0.5, 0, 1, 1] } })]
  for (const name of CRISPS) {
    prop(`crisps_${name}`, bag(name))
    prop(`crisps_${name}_sharing`, bag(name, 1.6))
  }
  prop('shelf_crisps', bay, each([0.145, 0.525], (y, row) => range(0, 5).flatMap(i => [0.02, 0.12].filter((z, k) => !k || !gap(i, row + 2)).flatMap((z, k) => shift([(i - 2) * 0.235, y, z], about((i * 23 + row * 11 + k * 7) % 12 - 6, bag(CRISPS[(i + row * 5) % 8], 1.6)))))),
    each([0.905, 1.325], (y, row) => range(0, 8).flatMap(i => [0, 0.07, 0.14].filter((z, k) => !k || !gap(i + k, row)).flatMap((z, k) => shift([(i - 3.5) * 0.148, y, z], about((i * 23 + row * 11 + k * 7) % 14 - 7, bag(CRISPS[(i + row * 3) % 8])))))))

  kind('jars')
  const SMALL = { strawberry_jam: 'plastic_red', marmalade: 'plastic_yellow', honey: 'metal_brushed', peanut_butter: 'plastic_red', chocolate_spread: 'plastic_white', pesto: 'plastic_green' }
  const LARGE = { tomato_sauce: 'plastic_green', creamy_sauce: 'plastic_blue', curry_sauce: 'metal_brushed', sweet_sour: 'plastic_red', salsa: 'plastic_black', gherkins: 'metal_brushed' }
  // Glass round the outside, the contents just within it, and a lid that overhangs the neck
  const glassware = ({ r, h, fill, wrap, lid, tall = (r * 2 * Math.PI) / 3, base = h * 0.1 }) => {
    const outline = (d, top) => [[r * 0.86 - d, d], [r - d, h * 0.05], [r - d, h * 0.8], [r * 0.84 - d, h * 0.89], [r * 0.82 - d, top]]
    return [
      lathe(fill, outline(r * 0.05, h * 0.91), [0, 0, 0], { sides: 16, tile: r * 2 }),
      lathe('jar_glass', outline(0, h * 0.96), [0, 0, 0], { sides: 16, repeat: [2, 1], open: 'both' }),
      tube(wrap, r + 0.001, tall, [0, base, 0], { sides: 16, open: 'both', fit: 'face' }),
      lathe(lid, [[r * 0.9, 0], [r * 0.9, h * 0.1], [r * 0.84, h * 0.12]], [0, h * 0.93, 0], { sides: 16, tile: 0.1, ...(lid === 'metal_brushed' && { cap: 'tin_lid' }) }),
    ]
  }
  const jar = (name, lid, large) => glassware({ r: large ? 0.042 : 0.032, h: large ? 0.165 : 0.112, fill: `jar_fill_${name}`, wrap: `jar_${name}`, lid })
  for (const [name, lid] of Object.entries(SMALL)) prop(`jar_${name}`, jar(name, lid))
  for (const [name, lid] of Object.entries(LARGE)) prop(`jar_${name}`, jar(name, lid, true))
  const JARS = [...Object.entries(SMALL).map(([name, lid]) => jar(name, lid)), ...Object.entries(LARGE).map(([name, lid]) => jar(name, lid, true))]
  prop('shelf_jars', bay, each([0.145, 0.525, 0.905, 1.325], (y, row) => {
    const large = row < 2, n = large ? 11 : 14
    return range(0, n).flatMap(i => [0.02, 0.13].filter((z, k) => !k || !gap(i, row)).flatMap((z, k) => shift([(i - (n - 1) / 2) * (large ? 0.106 : 0.083), y, z], about((i * 41 + row * 17 + k * 9) % 22 - 11, JARS[(large ? 6 : 0) + (Math.floor((i * 4) / n) + (row % 2) * 3) % 6]))))
  }))

  kind('cans')
  const DRINKS = ['cola', 'orange', 'lemon_lime', 'cherry', 'ginger_beer', 'grape', 'energy', 'iced_tea', 'water', 'apple_juice']
  // Radius, height of the printed part, and how much of the sheet it shows: the short can leaves out the top and bottom
  const CANS = { 250: [0.0265, 0.111, [0, 0, 1, 1]], 330: [0.033, 0.0985, [0, 0.11, 1, 0.87]], 500: [0.033, 0.138, [0, 0, 1, 1]] }
  const can = (name, size) => {
    const [r, h, crop] = CANS[size], low = 0.008
    return [
      lathe('metal_brushed', [[r * 0.76, 0], [r, low]], [0, 0, 0], { sides: 16, tile: 0.1, open: 'top' }),
      tube(`can_${name}`, r, h, [0, low, 0], { sides: 16, open: 'both', crop }),
      lathe('metal_brushed', [[r, 0], [r * 0.84, 0.009], [r * 0.87, 0.011], [r * 0.85, 0.013]], [0, low + h, 0], { sides: 16, tile: 0.1, cap: 'can_lid' }),
    ]
  }
  for (const name of DRINKS) for (const size of [250, 330, 500]) prop(`can_${name}_${size}ml`, can(name, size))
  prop('can_six_pack', each(range(0, 6), i => shift([((i % 3) - 1) * 0.067, 0, (Math.floor(i / 3) - 0.5) * 0.067], about((i * 37) % 30 - 15, can('cola', 330)))), each(range(0, 6), i => tube('plastic_clear', 0.0335, 0.012, [((i % 3) - 1) * 0.067, 0.085, (Math.floor(i / 3) - 0.5) * 0.067], { sides: 16, open: 'both', tile: 0.1 })))

  kind('bottles')
  const FIZZY = { cola: 'plastic_red', orange: 'plastic_yellow', lemon_lime: 'plastic_green', cherry: 'plastic_red', ginger_beer: 'plastic_green', grape: 'plastic_black', energy: 'plastic_black' }
  const SPORT = { buzz_original: 'plastic_black', buzz_white: 'plastic_white' }
  const STILL = { iced_tea: 'plastic_yellow', water: 'plastic_blue', apple_juice: 'plastic_red' }
  // Each size: radius, where the label starts, how far up the drink comes, and the outline to the neck. A 1 squares it off
  const cap = 0.0145, neck = (y, q = 0) => [[0.0125, y, q], [0.0125, y + 0.012]]
  const BOTTLES = {
    '500ml': { r: 0.0325, label: 0.085, full: 0.172, outline: [[0.022, 0], [0.031, 0.008], [0.0325, 0.03], [0.029, 0.052], [0.0325, 0.078], [0.0325, 0.155], [0.027, 0.178], [0.015, 0.2], ...neck(0.208)] },
    '750ml': { r: 0.0365, label: 0.1, full: 0.2, sport: true, outline: [[0.03, 0], [0.0365, 0.008], ...range(0, 4).flatMap(i => [[0.0365, 0.014 + i * 0.02], [0.0335, 0.024 + i * 0.02]]), [0.0365, 0.094], [0.0365, 0.182], [0.031, 0.208], [0.0165, 0.228], ...neck(0.234)] },
    '1l': { r: 0.041, label: 0.09, full: 0.222, outline: [[0.028, 0], [0.039, 0.01], [0.041, 0.04], [0.041, 0.182], [0.036, 0.212], [0.018, 0.256], ...neck(0.266)] },
    '1500ml': { r: 0.041, label: 0.095, full: 0.232, stretch: [1.16, 1, 0.92], outline: [[0.036, 0, 1], [0.041, 0.006, 1], [0.041, 0.045, 1], [0.0385, 0.055, 1], [0.0385, 0.075, 1], [0.041, 0.085, 1], [0.041, 0.21, 1], [0.034, 0.24, 0.8], [0.016, 0.262, 0.1], ...neck(0.27)] },
    '2l': { r: 0.0525, label: 0.112, full: 0.268, feet: true, outline: [[0.03, 0.004], [0.047, 0.016], [0.0525, 0.05], [0.0525, 0.23], [0.047, 0.262], [0.02, 0.31], ...neck(0.322)] },
  }
  // The outline up to or from a height, cut where it falls between two points
  const cut = (outline, y) => {
    const i = outline.findIndex(point => point[1] >= y), [a, b] = [outline[i - 1], outline[i]], t = (y - a[1]) / (b[1] - a[1]), middle = [0, 1, 2].map(k => (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * t)
    return [[...outline.slice(0, i), middle], [middle, ...outline.slice(i)]]
  }
  const bottle = (name, size) => {
    const { r, label, full, stretch, sport, feet, outline } = BOTTLES[size], lid = FIZZY[name] ?? STILL[name] ?? SPORT[name], [below, above] = cut(outline, full), top = outline.at(-1)[1], squared = outline.some(([, , q]) => q === 1), around = squared ? r * 8 * 0.97 : r * 2 * Math.PI, tall = around / 3, extra = { sides: 16, tile: 0.1, stretch }
    return [
      lathe(`drink_${name}`, below, [0, 0, 0], extra),
      lathe('plastic_clear', above, [0, 0, 0], { ...extra, open: 'both' }),
      lathe(`drink_label_${name}`, [[r + 0.001, 0, squared ? 1 : 0], [r + 0.001, tall, squared ? 1 : 0]], [0, label, 0], { sides: 16, open: 'both', fit: 'face', stretch }),
      ...(sport ? [lathe(lid, [[0.017, 0], [0.017, 0.014], [0.008, 0.02], [0.007, 0.03], [0.0095, 0.033], [0.0085, 0.042]], [0, top - 0.008, 0], { sides: 12, tile: 0.1 })] : [tube(lid, cap, 0.016, [0, top - 0.006, 0], { sides: 12, tile: 0.1 }), tube(lid, cap + 0.001, 0.003, [0, top - 0.011, 0], { sides: 12, tile: 0.1 })]),
      ...(feet ? range(0, 5).map(i => ball(`drink_${name}`, 0.014, [Math.sin(i * 1.257) * 0.032, 0, Math.cos(i * 1.257) * 0.032], { sides: 8, rings: 4, tile: 0.1 })) : []),
    ]
  }
  for (const name of Object.keys(FIZZY)) for (const size of name === 'energy' ? ['500ml', '750ml'] : ['500ml', '1l', '2l']) prop(`bottle_${name}_${size}`, bottle(name, size))
  for (const name of Object.keys(STILL)) for (const size of ['500ml', '750ml', '1l', '1500ml']) prop(`bottle_${name}_${size}`, bottle(name, size))
  prop('shelf_drinks', bay, each([0.145, 0.525, 0.905, 1.325], (y, row) => {
    const [size, list, n] = [['2l', ['cola', 'orange', 'lemon_lime', 'cherry'], 10], ['1500ml', ['water', 'iced_tea', 'apple_juice'], 10], ['1l', ['ginger_beer', 'grape', 'cola', 'orange'], 12], ['750ml', ['water', 'energy', 'apple_juice', 'iced_tea'], 13]][row]
    return range(0, n).flatMap(i => [0, 0.12].filter((z, k) => !k || !gap(i, row)).flatMap((z, k) => shift([(i - (n - 1) / 2) * (1.16 / n), y, z], size === '1500ml' ? bottle(list[Math.floor((i * list.length) / n)], size) : about((i * 41 + row * 17 + k * 9) % 22 - 11, bottle(list[Math.floor((i * list.length) / n)], size)))))
  }))
  // Lit from inside, behind a glass door
  const cooler = sign => [
    box('plastic_black', [0.9, 0.14, 0.6]), box('plastic_black', [0.9, 0.03, 0.6], [0, 1.97, 0]), box('enamel_white', [0.9, 1.85, 0.03], [0, 0.14, -0.285]), each([-0.435, 0.435], x => box('plastic_black', [0.03, 1.85, 0.6], [x, 0.14, 0])),
    box('plastic_black', [0.9, 0.3, 0.04], [0, 1.68, 0.28], { faces: { front: sign } }), each([-0.405, 0.405], x => box('light_panel', [0.02, 1.5, 0.02], [x, 0.16, 0.26], { tile: 0.3 })),
    each([0.14, 0.5, 0.82, 1.1, 1.38], y => box('metal_brushed', [0.84, 0.012, 0.5], [0, y, 0], { tile: 0.3 })),
  ]
  const door = [panel('glass', [0.84, 1.52], [0, 0.15, 0.295], { tile: 0.8 }), box('metal_brushed', [0.02, 0.5, 0.03], [0.38, 0.75, 0.315], { tile: 0.3 })]
  const FRIDGE = [['1l', ['cola', 'lemon_lime', 'orange']], ['500ml', ['water', 'iced_tea', 'apple_juice', 'ginger_beer']], [500, ['energy', 'grape', 'cola']], [330, ['cola', 'cherry', 'orange', 'lemon_lime']], [250, ['energy', 'water', 'iced_tea', 'ginger_beer']]]
  prop('fridge_drinks', cooler('sign_cold_drinks'), each([0.152, 0.512, 0.832, 1.112, 1.392], (y, row) => {
    const [size, list] = FRIDGE[row], n = row ? 10 : 8
    return range(0, n).flatMap(i => [0.02, 0.13].filter((z, k) => !k || !gap(i, row)).flatMap((z, k) => shift([(i - (n - 1) / 2) * (0.78 / n), y, z], about((i * 41 + row * 17 + k * 9) % 22 - 11, (typeof size === 'number' ? can : bottle)(list[Math.floor((i * list.length) / n)], size)))))
  }), door)
  return { about, gap, bay, bag, can, bottle, glassware, cooler, door }
}
