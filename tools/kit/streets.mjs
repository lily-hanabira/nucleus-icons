// What stands along a street, besides what is in the city group already: trees, planters, cafe tables and signs
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each, corners } from '../prop-lib.mjs'

export function streets({ kind, prop, props }) {
  kind('city')
  const tree = (name, leaves, bark, open) => prop(name,
    box('iron_cast', [1.1, 0.02, 1.1], [0, 0, 0], { faces: { top: 'gutter_grate' } }), tube(bark, 0.11, 2.4, [0, 0, 0], { top: 0.07, sides: 8, tile: 0.8 }), each([[0.5, 2.9, 0.1], [-0.4, 3, 0.35], [-0.1, 3.1, -0.5]], ([x, y, z]) => {
      const a = Math.atan2(x, z) * 57.3, long = Math.hypot(x, y - 2, z)
      return tube(bark, 0.05, long, [0, 2, 0], { top: 0.025, turn: [Math.acos((y - 2) / long) * 57.3, a, 0], sides: 6, tile: 0.8 })
    }),
    each([[0, 2.75, 0, 0.95], [0.62, 2.5, 0.2, 0.72], [-0.55, 2.6, 0.4, 0.74], [-0.15, 2.5, -0.6, 0.76], [0.15, 3.5, 0.05, 0.66]], ([x, y, z, r]) => [ball(leaves, r * 0.9, [x, y, z], { sides: 8, rings: 5, tile: 1 }), ball(open, r, [x, y - r * 0.1, z], { sides: 8, rings: 5, tile: 1, double: true })]))
  tree('tree_street', 'leaves', 'bark_oak', 'leaves_open')
  tree('tree_blossom', 'leaves_blossom', 'bark_birch', 'leaves_open_blossom')
  tree('tree_autumn', 'leaves_autumn', 'bark_oak', 'leaves_open_autumn')
  prop('hedge', box('leaves_dark', [1.9, 0.82, 0.42], [0, 0, 0], { tile: 0.8 }), box('leaves_open', [2, 0.9, 0.52], [0, 0, 0], { tile: 0.8, double: true }))
  prop('planter', box('concrete', [1.2, 0.5, 0.5], [0, 0, 0], { tile: 0.8 }), box('dirt', [1.08, 0.02, 0.38], [0, 0.49, 0], { tile: 0.4 }), each(range(0, 7), i => {
    const x = -0.45 + i * 0.15, z = i % 2 ? 0.08 : -0.08, h = 0.12 + (i * 5 % 3) * 0.04
    return [ball('leaves', 0.11, [x, 0.48, z], { sides: 6, rings: 4, tile: 0.3 }), ball(['plastic_red', 'plastic_yellow', 'plastic_white'][i % 3], 0.045, [x, 0.55 + h, z], { sides: 6, rings: 3 }), ball(['plastic_yellow', 'plastic_white', 'plastic_red'][i % 3], 0.035, [x + 0.07, 0.53 + h, z + 0.05], { sides: 6, rings: 3 })]
  }))
  const table = [tube('iron_cast', 0.2, 0.02, [0, 0, 0], { sides: 12 }), tube('iron_cast', 0.025, 0.72, [0, 0, 0], { sides: 6 }), tube('marble', 0.34, 0.025, [0, 0.72, 0], { sides: 16, tile: 0.6 })]
  const chair = [each(corners(0.17, 0.17), ([x, z]) => tube('iron_cast', 0.011, 0.45, [x, 0, z], { sides: 5 })), tube('wood_oak', 0.21, 0.025, [0, 0.45, 0], { sides: 12, tile: 0.4 }), each([-0.17, 0, 0.17], x => tube('iron_cast', 0.01, 0.4, [x, 0.46, -0.18], { turn: [-8, 0, 0], sides: 5 })), box('iron_cast', [0.38, 0.03, 0.02], [0, 0.84, -0.235])]
  prop('cafe_table', table)
  prop('cafe_chair', chair)
  prop('cafe_parasol', table, tube('wood_oak', 0.022, 2.3, [0, 0, 0], { sides: 6 }), lathe('awning', [[1.3, 0], [0.05, 0.45]], [0, 1.95, 0], { sides: 8, facet: true, open: 'both', double: true, repeat: [4, 1] }), ball('wood_oak', 0.04, [0, 2.38, 0], { sides: 6, rings: 3 }))
  prop('bollard', tube('iron_cast', 0.07, 0.9, [0, 0, 0], { top: 0.055, sides: 10 }), tube('reflective_tape', 0.066, 0.07, [0, 0.7, 0], { sides: 10, open: 'both' }), ball('iron_cast', 0.065, [0, 0.87, 0], { sides: 8, rings: 4 }))
  prop('post_box', tube('iron_cast', 0.23, 0.12, [0, 0, 0], { sides: 14 }), tube('car_paint_red', 0.2, 1.3, [0, 0.12, 0], { sides: 14, tile: 1.3 }), lathe('car_paint_red', [[0.23, 0], [0.23, 0.06], [0.12, 0.13], [0, 0.15]], [0, 1.4, 0], { sides: 14 }), box('rubber', [0.18, 0.03, 0.02], [0, 1.24, 0.19]), box('paper', [0.12, 0.16, 0.012], [0, 0.95, 0.196]))
  prop('parking_meter', tube('metal_brushed', 0.03, 1.05, [0, 0, 0], { sides: 8 }), box('plastic_black', [0.2, 0.36, 0.14], [0, 1.05, 0], { taper: [0.9, 0.8] }), panel('keypad', [0.13, 0.2], [0, 1.12, 0.071], { turn: [-4, 0, 0] }))
  prop('street_sign', tube('metal_brushed', 0.03, 2.5, [0, 0, 0], { sides: 8 }), each([[2.28, 0], [2.06, 90]], ([y, a]) => box('enamel_white', [0.9, 0.17, 0.02], [0, y, 0], { turn: [0, a, 0], faces: { front: 'street_name', back: 'street_name' } })))
  prop('speed_bump', box('asphalt', [3, 0.07, 0.9], [0, 0, 0], { taper: [0.96, 0.4], tile: 1 }), each([-1.1, -0.36, 0.36, 1.1], x => box('paint_white', [0.36, 0.072, 0.92], [x, 0, 0], { taper: [0.9, 0.4] })))
  prop('news_stand', box('plastic_green', [1.6, 0.9, 0.7], [0, 0, 0], { tile: 0.8 }), box('plastic_green', [1.7, 0.06, 1], [0, 2.1, 0.1], { tile: 0.8 }), each(corners(0.76, 0.3), ([x, z]) => box('plastic_green', [0.05, 1.3, 0.05], [x, 0.85, z])), each([-0.5, 0, 0.5], x => [box('book_pages', [0.4, 0.06, 0.3], [x, 0.9, 0.15], { turn: [8, 0, 0] }), panel('magazine_covers', [0.45, 0.7], [x, 1.2, -0.28])]), panel('poster', [0.6, 0.7], [-0.4, 0.12, 0.352]))

  // Fronts for the ground floor of any building, six metres wide and facing +z. What is on show stands behind the glass, and the room behind that is one of
  // the shops in buildings.mjs
  const show = {
    cafe: [box('wood_walnut', [2.6, 0.06, 0.3], [-0.9, 0.9, -0.5], { tile: 0.8 }), each([-1.7, -1.1, -0.5, 0.1], x => lathe('porcelain', [[0.05, 0], [0.07, 0.12]], [x, 0.96, -0.45], { open: 'top', double: true, sides: 8 }))],
    bakery: each([0.6, 1.15], y => [box('wood_oak', [3.4, 0.04, 0.4], [-0.9, y, -0.45], { tile: 0.8 }), each(range(0, 7), i => ball(i % 3 ? 'bread_crust' : 'bread_crumb', 0.12, [-2.3 + i * 0.46, y + 0.02, -0.45], { squash: 0.7, sides: 8, rings: 4, tile: 0.4 }))]),
    books: each(range(0, 6), i => box(['leather_brown', 'book_spells', 'leather_tan', 'book_holy'][i % 4], [0.28, 0.4, 0.05], [-2.2 + i * 0.52, 0.56, -0.4], { turn: [-12, i * 7 - 18, 0], fit: 'face' })),
    arcade: each([-2, -0.9, 0.2], (x, i) => [box(['plastic_red', 'plastic_blue', 'plastic_green'][i], [0.66, 1.7, 0.5], [x, 0.5, -0.6], { tile: 0.8 }), panel(['screen_terminal', 'screen_chart', 'screen_terminal'][i], [0.5, 0.42], [x, 1.45, -0.345])]),
    flowers: each(range(0, 8), i => [tube('metal_corrugated', 0.11, 0.26, [-2.3 + i * 0.4, 0.5, -0.4 - (i % 2) * 0.14], { top: 0.14, sides: 8, tile: 0.3 }), ball('leaves', 0.17, [-2.3 + i * 0.4, 0.74, -0.4 - (i % 2) * 0.14], { sides: 7, rings: 4, tile: 0.4 }), each([[-0.07, 0.2], [0.07, 0.24], [0, 0.3]], ([x, y], k) => ball(['plastic_red', 'plastic_yellow', 'plastic_white'][(i + k) % 3], 0.05, [-2.3 + i * 0.4 + x, 0.8 + y * 0.6, -0.3 - (i % 2) * 0.14], { sides: 6, rings: 3 }))]),
  }
  for (const [name, inside] of Object.entries(show)) {
    const trim = { cafe: 'wood_walnut', bakery: 'enamel_white', books: 'plastic_black', arcade: 'metal_brushed', flowers: 'plastic_green' }[name]
    prop(`shop_front_${name}`, each([-2.97, 2.97], x => box(trim, [0.06, 3.4, 0.9], [x, 0, -0.42], { tile: 1 })), box(trim, [6, 0.08, 0.95], [0, 3.4, -0.36], { tile: 1 }), box(trim, [3.7, 0.5, 0.16], [-0.95, 0, 0], { tile: 1 }), box(trim, [3.6, 0.04, 0.8], [-0.95, 0.48, -0.4], { tile: 1 }), inside,
      panel('window_clear', [3.6, 2.1], [-0.95, 0.5, 0.02], { double: true, shadow: false }), each([-2.78, -0.95, 0.88], x => box(trim, [0.09, 2.1, 0.12], [x, 0.5, 0], { tile: 0.6 })), box('concrete', [1.5, 0.06, 0.4], [1.75, 0, 0.1], { tile: 0.8 }), panel('window_clear', [1, 2.2], [1.75, 0.08, 0], { double: true, shadow: false }), each([0.05, 1, 2.26], y => box(trim, [1.12, 0.1, 0.06], [1.75, y, 0], { tile: 0.6 })), each([1.24, 2.26], x => box(trim, [0.08, 2.3, 0.06], [x, 0.05, 0], { tile: 0.6 })), box('metal_brushed', [0.03, 0.5, 0.06], [1.4, 0.85, 0.05]), panel('sign_open', [0.3, 0.18], [1.75, 1.5, 0.02], { double: true }), each([1.1, 2.4], x => box(trim, [0.14, 2.6, 0.16], [x, 0, 0], { tile: 0.8 })), box(trim, [0.5, 2.6, 0.2], [2.72, 0, 0], { tile: 0.8 }),
      box(trim, [6, 0.1, 0.34], [0, 2.56, 0.1], { tile: 1 }), box(trim, [6, 0.75, 0.2], [0, 2.66, 0.1], { faces: { front: `fascia_${name}` }, tile: 1 }), ['cafe', 'flowers', 'bakery'].includes(name) && box('awning', [4, 0.05, 1.1], [-0.95, 2.2, 0.68], { turn: [20, 0, 0], fit: 'face', repeat: [4, 1] }))
  }
  const post = x => box('metal_brushed', [0.08, 3.1, 0.1], [x, 0, 0], { tile: 0.6 })
  prop('shop_front_melfood', each([[-3.8, 3.4], [3.2, 4.6]], ([x, w]) => [box('plastic_green', [w, 0.3, 0.12], [x, 0, 0], { tile: 1 }), panel('window_clear', [w, 2.8], [x, 0.3, 0], { double: true, shadow: false }), box('metal_brushed', [w, 0.06, 0.1], [x, 2.1, 0], { tile: 0.6 })]), each([-5.46, -3.8, -2.1, 0.9, 3.2, 5.46], post), props.door_automatic.parts.map(p => ({ ...p, at: [p.at[0] - 0.6, p.at[1], p.at[2]] })), box('metal_brushed', [3, 0.5, 0.1], [-0.6, 2.6, 0], { tile: 0.8 }),
    box('plastic_green', [11.2, 0.1, 0.7], [0, 3.1, 0.3], { tile: 1 }), box('plastic_green', [11.2, 1.38, 0.3], [0, 3.2, 0.16], { faces: { front: 'fascia_melfood' }, tile: 1 }), each([-4.6, 4.3], x => panel('poster_sale', [0.6, 0.85], [x, 0.9, 0.02], { double: true })))
}
