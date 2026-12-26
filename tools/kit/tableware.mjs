// What is put on a table: crockery, glasses, cutlery, linen and candles. Each is made here once, in metres, standing on
// the origin, and a place that is laid is these put together, so a plate is the same plate wherever it turns up.
// Cutlery lies along z with its handle toward whoever sits at +z
import { box, tube, lathe, ball, each, shift as moved } from '../prop-lib.mjs'

const shift = (at, parts) => moved(at, [parts].flat(9).filter(Boolean))

export const WARES = { white: 'porcelain', celadon: 'ceramic_celadon', blue: 'ceramic_blue', clay: 'pot_clay', wood: 'wood_oak_hewn' }
export const METALS = { steel: 'steel_polished', brass: 'metal_brass_satin', pewter: 'metal_pewter' }
const DISHES = {
  plate_dinner: [[0.07, 0], [0.085, 0.005], [0.105, 0.01], [0.135, 0.019]], plate_side: [[0.05, 0], [0.06, 0.004], [0.075, 0.008], [0.095, 0.015]],
  bowl_soup: [[0.04, 0], [0.07, 0.02], [0.085, 0.048], [0.09, 0.058]], bowl_serving: [[0.06, 0], [0.11, 0.035], [0.14, 0.085], [0.148, 0.1]], saucer: [[0.03, 0], [0.05, 0.004], [0.072, 0.012]],
}
export const dish = (ware, kind, at = [0, 0, 0]) => lathe(ware, DISHES[kind], at, { sides: 16, open: 'top', double: true, tile: 0.3 })
export const cup = (ware, at = [0, 0, 0]) => shift(at, [dish(ware, 'saucer'), lathe(ware, [[0.022, 0], [0.036, 0.025], [0.041, 0.058]], [0, 0.004, 0], { sides: 12, open: 'top', double: true, tile: 0.3 }), box(ware, [0.02, 0.006, 0.008], [0.048, 0.045, 0]), box(ware, [0.006, 0.03, 0.008], [0.056, 0.02, 0]), box(ware, [0.02, 0.006, 0.008], [0.046, 0.016, 0])])
export const teapot = ware => [
  ball(ware, 0.075, [0, 0, 0], { squash: 0.8, rings: 6, sides: 14, tile: 0.3 }), tube(ware, 0.035, 0.008, [0, 0.118, 0], { sides: 12, tile: 0.3 }), ball(ware, 0.012, [0, 0.124, 0], { sides: 8 }),
  tube(ware, 0.014, 0.085, [0.055, 0.035, 0], { top: 0.008, sides: 8, turn: [0, 0, -48], tile: 0.3 }), box(ware, [0.012, 0.07, 0.016], [-0.105, 0.028, 0]), each([0.028, 0.088], y => box(ware, [0.04, 0.01, 0.016], [-0.085, y, 0])),
]
const GLASSES = {
  tumbler: () => [tube('glass', 0.029, 0.095, [0, 0, 0], { top: 0.036, sides: 12, open: 'top', double: true })],
  wine: () => [tube('glass', 0.033, 0.003, [0, 0, 0], { sides: 12 }), tube('glass', 0.004, 0.08, [0, 0.003, 0], { sides: 6 }), lathe('glass', [[0.004, 0], [0.034, 0.028], [0.041, 0.07], [0.032, 0.115]], [0, 0.083, 0], { sides: 12, open: 'top', double: true })],
  flute: () => [tube('glass', 0.03, 0.003, [0, 0, 0], { sides: 12 }), tube('glass', 0.004, 0.09, [0, 0.003, 0], { sides: 6 }), lathe('glass', [[0.004, 0], [0.022, 0.03], [0.026, 0.09], [0.022, 0.14]], [0, 0.093, 0], { sides: 10, open: 'top', double: true })],
  carafe: () => [lathe('glass', [[0.05, 0], [0.06, 0.08], [0.032, 0.17], [0.026, 0.23], [0.034, 0.25]], [0, 0, 0], { sides: 14, open: 'top', double: true })],
}
export const glass = (kind, at = [0, 0, 0]) => shift(at, GLASSES[kind]())
export const GLASS = Object.keys(GLASSES)
const CUTLERY = {
  knife: (m, k) => [box(m, [0.014 * k, 0.004, 0.095 * k], [0, 0, 0.058 * k]), box(m, [0.019 * k, 0.002, 0.118 * k], [0.002 * k, 0.001, -0.048 * k])],
  fork: (m, k) => [box(m, [0.012 * k, 0.004, 0.115 * k], [0, 0, 0.048 * k]), box(m, [0.006 * k, 0.003, 0.03 * k], [0, 0, -0.024 * k]), box(m, [0.024 * k, 0.003, 0.022 * k], [0, 0, -0.05 * k]), each([-0.009, 0, 0.009], x => box(m, [0.004 * k, 0.003, 0.04 * k], [x * k, 0, -0.08 * k]))],
  spoon: (m, k) => [box(m, [0.012 * k, 0.004, 0.115 * k], [0, 0, 0.048 * k]), box(m, [0.006 * k, 0.003, 0.03 * k], [0, 0, -0.024 * k]), lathe(m, [[0, 0], [0.013 * k, 0.002], [0.02 * k, 0.008]], [0, 0, -0.056 * k], { sides: 10, open: 'top', double: true })],
}
export const cutlery = (kind, metal, at = [0, 0, 0], k = 1) => shift(at, CUTLERY[kind](metal, k))
export const napkin = (cloth, at = [0, 0, 0]) => shift(at, [box(cloth, [0.11, 0.008, 0.17], [0, 0, 0]), box(cloth, [0.105, 0.007, 0.165], [0.002, 0.008, 0.002])])
export const placemat = (cloth, at = [0, 0, 0]) => [box(cloth, [0.42, 0.004, 0.3], at)]

// What ale and wine are drunk from where there is no glass, and what they are poured from
export const tankard = (stuff, at = [0, 0, 0]) => shift(at, [
  tube(stuff, 0.046, 0.13, [0, 0, 0], { top: 0.04, sides: 10, open: 'top', double: true }), /^wood_/.test(stuff) && each([0.015, 0.1], y => tube('iron_wrought', 0.047 - y * 0.045, 0.012, [0, y, 0], { sides: 10, open: 'both', double: true })),
  box(stuff, [0.03, 0.012, 0.014], [0.056, 0.095, 0]), box(stuff, [0.012, 0.08, 0.014], [0.072, 0.025, 0]), box(stuff, [0.03, 0.012, 0.014], [0.058, 0.02, 0]),
])
export const goblet = (stuff, at = [0, 0, 0]) => shift(at, [lathe(stuff, [[0.034, 0], [0.03, 0.006], [0.007, 0.015], [0.007, 0.06], [0.012, 0.068]], [0, 0, 0], { sides: 10 }), lathe(stuff, [[0.01, 0], [0.036, 0.025], [0.04, 0.075]], [0, 0.066, 0], { sides: 10, open: 'top', double: true })])
export const jug = (ware, at = [0, 0, 0]) => shift(at, [lathe(ware, [[0.055, 0], [0.085, 0.07], [0.075, 0.16], [0.045, 0.22], [0.055, 0.26]], [0, 0, 0], { sides: 12, open: 'top', double: true, tile: 0.3 }), box(ware, [0.045, 0.014, 0.02], [0.07, 0.2, 0]), box(ware, [0.014, 0.12, 0.02], [0.1, 0.09, 0]), box(ware, [0.03, 0.014, 0.02], [0.095, 0.08, 0])])

// A candle with its wick, and its flame when it is lit. The flame is the texture that glows, as a lamp's bulb is
const flame = y => [tube('laminate_black', 0.0015, 0.008, [0, y, 0], { sides: 4 }), lathe('light_bulb', [[0, 0], [0.006, 0.004], [0.008, 0.014], [0.005, 0.026], [0, 0.032]], [0, y + 0.006, 0], { sides: 6 })]
export const candle = ([r, h], at = [0, 0, 0], lit) => shift(at, [tube('wax', r, h, [0, 0, 0], { top: r * (h > 0.15 ? 0.75 : 1), sides: 10, tile: 0.2 }), lit ? flame(h) : tube('laminate_black', 0.0015, 0.008, [0, h, 0], { sides: 4 })])
export const candlestick = (stuff, h, at = [0, 0, 0], lit) => shift(at, [
  lathe(stuff, [[0.045, 0], [0.045, 0.006], [0.02, 0.018], [0.009, 0.035], [0.015, h * 0.45], [0.008, h * 0.6], [0.011, h - 0.025], [0.024, h - 0.014], [0.024, h]], [0, 0, 0], { sides: 10, along: 'y' }),
  candle([0.011, 0.2], [0, h - 0.006, 0], lit),
])
export const candelabra = (stuff, lit) => [
  lathe(stuff, [[0.065, 0], [0.065, 0.008], [0.025, 0.025], [0.011, 0.05], [0.018, 0.14], [0.009, 0.2], [0.013, 0.31], [0.024, 0.32], [0.024, 0.33]], [0, 0, 0], { sides: 10, along: 'y' }), candle([0.011, 0.2], [0, 0.324, 0], lit),
  box(stuff, [0.27, 0.01, 0.01], [0, 0.225, 0]), each([-0.13, 0.13], x => [tube(stuff, 0.009, 0.045, [x, 0.225, 0], { top: 0.022, sides: 8 }), candle([0.011, 0.2], [x, 0.264, 0], lit)]),
]
export const tealight = lit => [tube('glass', 0.028, 0.05, [0, 0, 0], { top: 0.032, sides: 10, open: 'top', double: true }), candle([0.019, 0.016], [0, 0.003, 0], lit)]

// One place at a table, for whoever sits at +z of it: the plate is at the origin
export const SETTINGS = {
  casual: (ware, metal, cloth) => [dish(ware, 'plate_dinner'), cutlery('fork', metal, [-0.175, 0, 0]), cutlery('knife', metal, [0.175, 0, 0]), glass('tumbler', [0.16, 0, -0.17]), napkin(cloth, [-0.26, 0, 0])],
  formal: (ware, metal, cloth) => [
    dish(ware, 'plate_dinner'), dish(ware, 'bowl_soup', [0, 0.006, 0]), dish(ware, 'plate_side', [-0.23, 0, -0.17]), cutlery('fork', metal, [-0.17, 0, 0]), cutlery('fork', metal, [-0.2, 0, 0.01], 0.86),
    cutlery('knife', metal, [0.17, 0, 0]), cutlery('spoon', metal, [0.2, 0, 0]), cutlery('spoon', metal, [0, 0, -0.165], 0.8).map(p => ({ ...p, at: [p.at[2] + 0.165, p.at[1], -0.165 + p.at[0]], ...(p.size && { size: [p.size[2], p.size[1], p.size[0]] }) })),
    glass('wine', [0.13, 0, -0.2]), glass('tumbler', [0.215, 0, -0.15]), napkin(cloth, [-0.275, 0, 0.02]),
  ],
  feast: (ware, metal) => [dish(ware, 'plate_dinner'), dish(ware, 'bowl_soup', [-0.2, 0, -0.13]), cutlery('knife', metal, [0.17, 0, 0.01]), cutlery('spoon', metal, [0.2, 0, 0]), ware === WARES.wood ? tankard(ware, [0.15, 0, -0.19]) : goblet(metal, [0.15, 0, -0.19])],
  breakfast: (ware, metal, cloth) => [dish(ware, 'bowl_soup'), cutlery('spoon', metal, [0.14, 0, 0]), dish(ware, 'plate_side', [-0.2, 0, -0.03]), cutlery('knife', metal, [-0.2, 0.016, -0.03], 0.86), cup(ware, [0.17, 0, -0.17]), napkin(cloth, [-0.2, 0, 0.16]).map(p => ({ ...p, size: [p.size[2], p.size[1], p.size[0]] }))],
}
// Fruit heaped in a bowl. fruit is the parts of what is already in the kit
export const fruitBowl = (ware, fruit) => [
  dish(ware, 'bowl_serving'), shift([0.045, 0.035, 0.04], fruit.apple), shift([-0.06, 0.04, 0.02], fruit.orange), shift([0.0, 0.04, -0.07], fruit.green), shift([-0.01, 0.085, 0], fruit.lemon),
  shift([0.07, 0.05, -0.04], fruit.pear ?? fruit.apple), shift([0, 0.1, -0.03], fruit.banana),
]
