// Furniture by the range: every piece is made once and comes in each finish of a range, so a room can be furnished to match.
// A range is how a thing is built (legs, board, handles), a finish is what it wears. Woods and cloth cover 25 cm a tile,
// so the grain of a leg and the weave of a cushion are the same size on a stool as on a wardrobe
import { writeFileSync } from 'node:fs'
import { widened } from '../../scripts/lib/concepts.js'
import { COVERS, PILLOWS, STATES } from '../../scripts/lib/bedding.js'
import { box, pillow, panel, tube, lathe, each, corners, shift, spun } from '../prop-lib.mjs'
import { roughened } from './joinery.mjs'
import { WARES, METALS, GLASS, SETTINGS, dish, cup, teapot, glass, cutlery, napkin, placemat, candle, candlestick, candelabra, tealight, fruitBowl, tankard, goblet, jug } from './tableware.mjs'

const TILE = 0.25, GAP = 0.004, METAL = 'metal_brushed'
// What a house with no glass, wire or springs in it does without
const MODERN = ['sofa_3', 'sofa_chaise', 'chaise', 'chair_tub', 'pouffe', 'bench_bed', 'footstool', 'tv_unit', 'shelves_cube', 'shoe_rack', 'lamp_floor', 'lamp_table', 'picture', 'cabinet', 'table_coffee', 'bed_bunk', 'mirror_standing']
const FANTASY = ['tavern', 'keep', 'wildwood']
const RANGES = {
  scandi: {
    lay: { runner: 'linen_grey', ware: 'white', metal: 'steel', napkin: 'linen_grey', setting: 'casual', light: 'tealight' },
    title: 'Scandi', leg: 'taper', t: 0.018, top: 0.022, over: 0, pull: 'peg', seat: 0.58, arm: 0.05, deep: 0.76,
    finishes: {
      birch: { title: 'birch', wood: 'wood_birch', board: 'laminate_white', cloth: 'linen_grey', accent: 'wool_mustard' },
      ash: { title: 'ash', wood: 'wood_ash', cloth: 'linen_oat', accent: 'wool_teal' },
      sage: { title: 'sage', wood: 'wood_beech', board: 'laminate_white', front: 'laminate_sage', cloth: 'linen_sage', accent: 'linen_white' },
      smoked: { title: 'smoked oak', wood: 'wood_oak_smoked', cloth: 'linen_navy', accent: 'wool_rust' },
    },
  },
  pine: {
    lay: { cloth: 'cotton_check_red', ware: 'blue', metal: 'steel', napkin: 'linen_oat', setting: 'casual', light: 'pillar' },
    title: 'Pine', leg: 'post', t: 0.022, top: 0.035, over: 0.025, pull: 'knob', seat: 0.58, arm: 0.06, deep: 0.8,
    finishes: {
      waxed: { title: 'waxed', wood: 'wood_pine_waxed', cloth: 'cotton_check_red', accent: 'linen_oat' },
      natural: { title: 'natural', wood: 'wood_pine', cloth: 'cotton_ticking', accent: 'cotton_check_blue' },
      white: { title: 'white', wood: 'wood_pine_white', crown: 'wood_pine_waxed', cloth: 'cotton_check_blue', accent: 'linen_white' },
    },
  },
  comfy: {
    lay: { runner: 'linen_oat', ware: 'celadon', metal: 'steel', napkin: 'linen_oat', setting: 'casual', light: 'candlestick' },
    title: 'Comfy', leg: 'slim', t: 0.02, top: 0.03, over: 0.01, pull: 'bar', seat: 0.68, arm: 0.2, deep: 0.94, frame: 'iron_wrought', plinth: 'laminate_black',
    finishes: {
      oatmeal: { title: 'oatmeal', wood: 'wood_oak', board: 'laminate_white', cloth: 'wool_oatmeal', accent: 'velvet_mustard' },
      teal: { title: 'teal', wood: 'wood_walnut', board: 'laminate_grey', cloth: 'velvet_teal', accent: 'linen_oat' },
      blush: { title: 'blush', wood: 'wood_beech', board: 'laminate_white', cloth: 'velvet_blush', accent: 'linen_grey' },
      charcoal: { title: 'charcoal', wood: 'wood_oak', board: 'laminate_black', cloth: 'wool_charcoal', accent: 'wool_mustard' },
      moss: { title: 'moss', wood: 'wood_walnut', board: 'laminate_sage', cloth: 'velvet_moss', accent: 'wool_oatmeal' },
    },
  },
  // ---- Three for a world with magic in it. Built as pine is: boards, posts and pegs, and nothing a smith or a joiner could not make
  tavern: {
    lay: { ware: 'wood', metal: 'pewter', setting: 'feast', light: 'candlestick' },
    title: 'Tavern', like: 'pine', leg: 'post', stout: 1.9, t: 0.036, top: 0.06, over: 0.05, pull: 'latch', rustic: { thick: 1.5, stout: 0.05 }, seat: 0.58, arm: 0.07, deep: 0.8, metal: 'iron_wrought', band: 'iron_wrought', skip: MODERN,
    finishes: {
      oak: { title: 'hewn oak and hide', wood: 'wood_oak_hewn', cloth: 'leather_brown', accent: 'pelt_deer' },
      bog: { title: 'bog oak and rust wool', wood: 'wood_oak_bog', cloth: 'wool_rust', accent: 'pelt_wolf' },
      weathered: { title: 'weathered elm and homespun', wood: 'wood_elm_weathered', cloth: 'wool_homespun_brown', accent: 'pelt_sheep' },
    },
  },
  keep: {
    lay: { runner: 'velvet_crimson', ware: 'clay', metal: 'pewter', setting: 'feast', light: 'candelabra' },
    title: 'Keep', like: 'pine', leg: 'turned', stout: 1.7, t: 0.034, top: 0.055, over: 0.04, pull: 'ring', rustic: { thick: 1.4, stout: 0.05, splits: 0.2 }, seat: 0.6, arm: 0.07, deep: 0.8, metal: 'metal_brass_satin', band: 'iron_wrought', carved: true, skip: MODERN,
    finishes: {
      cedar: { title: 'red cedar and crimson velvet', wood: 'wood_cedar_red', cloth: 'velvet_crimson', accent: 'pelt_bear' },
      bog: { title: 'bog oak and ink velvet', wood: 'wood_oak_bog', cloth: 'velvet_ink', accent: 'velvet_crimson' },
      walnut: { title: 'walnut and moss velvet', wood: 'wood_walnut_satin', cloth: 'velvet_moss', accent: 'wool_mustard' },
    },
  },
  wildwood: {
    lay: { runner: 'linen_sage', ware: 'celadon', metal: 'pewter', setting: 'feast', light: 'candlestick' },
    title: 'Wildwood', like: 'scandi', leg: 'taper', stout: 1.5, t: 0.028, top: 0.04, over: 0.03, pull: 'latch', rustic: { thick: 1.4, stout: 0.045, nails: null, splits: 0.25 }, seat: 0.58, arm: 0.05, deep: 0.76, metal: 'metal_pewter', skip: MODERN,
    finishes: {
      silver: { title: 'silverwood and sage linen', wood: 'wood_silverwood', cloth: 'linen_sage', accent: 'velvet_moss' },
      birch: { title: 'birch and green homespun', wood: 'wood_birch', cloth: 'wool_homespun_green', accent: 'pelt_deer' },
    },
  },
  // Built as comfy is, where a piece asks, but on turned legs, with tight buttoned backs, rolled arms and brass
  salon: {
    lay: { cloth: 'linen_damask_ivory', ware: 'white', metal: 'brass', napkin: 'linen_white', setting: 'formal', light: 'candelabra' },
    title: 'Salon', like: 'comfy', leg: 'turned', t: 0.022, top: 0.03, over: 0.02, pull: 'ring', seat: 0.62, arm: 0.22, deep: 0.92, foot: 0.12, back: 0.62, head: 1.35, tight: true, frame: 'metal_brass_satin', metal: 'metal_brass_satin',
    finishes: {
      walnut: { title: 'walnut and ivory damask', wood: 'wood_walnut_satin', cloth: 'linen_damask_ivory', accent: 'velvet_plum' },
      mahogany: { title: 'mahogany and plum velvet', wood: 'wood_mahogany', cloth: 'velvet_plum', accent: 'linen_damask_ivory' },
      ebony: { title: 'ebonised wood and ink velvet', wood: 'wood_ebonised', cloth: 'velvet_ink', accent: 'wool_boucle_ivory' },
      limed: { title: 'limed oak and taupe chenille', wood: 'wood_oak_limed', cloth: 'wool_chenille_taupe', accent: 'linen_damask_slate' },
    },
  },
  // Low and light: thin brass legs, slab arms, loose cushions, and stone on what has a top
  atelier: {
    lay: { mat: 'wool_herringbone_grey', ware: 'clay', metal: 'brass', napkin: 'linen_navy', setting: 'formal', light: 'candlestick' },
    title: 'Atelier', like: 'comfy', leg: 'pin', t: 0.018, top: 0.02, over: 0, pull: 'tab', seat: 0.72, arm: 0.1, deep: 0.98, foot: 0.17, back: 0.36, head: 0.8, wings: 0.5, rolled: false, frame: 'metal_brass_satin', metal: 'metal_brass_satin',
    finishes: {
      ivory: { title: 'ivory boucle', wood: 'wood_walnut_satin', crown: 'marble_honed', cloth: 'wool_boucle_ivory', accent: 'wool_herringbone_camel' },
      stone: { title: 'stone boucle', wood: 'wood_oak_limed', crown: 'marble_honed', cloth: 'wool_boucle_stone', accent: 'velvet_ink' },
      camel: { title: 'camel herringbone', wood: 'wood_ebonised', cloth: 'wool_herringbone_camel', accent: 'wool_boucle_ivory' },
      dusk: { title: 'dusk chenille', wood: 'wood_walnut_satin', cloth: 'wool_chenille_dusk', accent: 'wool_herringbone_grey' },
      cognac: { title: 'cognac leather', wood: 'wood_oak_limed', crown: 'marble_honed', cloth: 'leather_cognac', accent: 'wool_boucle_stone' },
    },
  },
}

// ---- Parts that every piece is made of
// A leg from the floor up. A tapered one leans in toward the middle, so its foot is given
const leg = (s, f, h, [x, z], k0 = 1) => (k => (s.leg === 'turned' ? lathe(f.wood, [[0.015 * k, 0], [0.019 * k, 0.03], [0.013 * k, 0.07], [0.027 * k, h * 0.5], [0.019 * k, h * 0.78], [0.03 * k, h - 0.07], [0.03 * k, h]], [x, 0, z], { sides: 8, along: 'y' }) : s.leg === 'pin' ? [tube(s.metal, 0.011 * k, h, [x, 0, z], { sides: 8 }), tube(s.metal, 0.018 * k, 0.006, [x, 0, z], { sides: 8 })] : s.leg === 'taper' ? tube(f.wood, 0.013 * k, h * 1.004, [x, 0, z], { top: 0.023 * k, sides: 8, turn: [-Math.sign(z) * 5, 0, Math.sign(x) * 5] }) : s.leg === 'post' ? box(f.wood, [0.05 * k, h, 0.05 * k], [x, 0, z]) : box(s.frame, [0.03 * k, h, 0.03 * k], [x, 0, z])))(k0 * (s.stout ?? 1))
// And the short one that a sofa or a bed stands on
const stub = (s, f, h, [x, z]) => (s.leg === 'turned' ? lathe(f.wood, [[0.02, 0], [0.032, h * 0.3], [0.022, h * 0.55], [0.036, h * 0.85], [0.03, h]], [x, 0, z], { sides: 8, along: 'y' }) : s.leg === 'pin' ? [tube(s.metal, 0.01, h, [x, 0, z], { sides: 8 }), tube(s.metal, 0.018, 0.006, [x, 0, z], { sides: 8 })] : tube(f.wood, 0.02, h, [x, 0, z], { top: 0.028, sides: 8 }))
// Buttons that hold a tight back down, in rows over a width and a height, on a face at z that leans
const tufts = (s, [w, h], [x, y, z], n, lean = 0) => each([0.3, 0.7], v => each([...Array(n).keys()], i => tube(s.metal, 0.011, 0.008, [x + ((i + 0.5) / n - 0.5) * w, y + h * v, z + Math.tan(lean / 57.2958) * h * v], { turn: [90, 0, 0], sides: 6 })))
const legs = (s, f, w, d, h, k) => each(corners(w / 2, d / 2), spot => leg(s, f, h, spot, k))
// A cushion that is sat on, and one that is leant on, which is a bag and has the weave at the size of the rest
const pad = (cloth, size, at, extra) => box(cloth, size, at, { taper: [0.95, 0.95], ...extra })
const plump = (cloth, [w, h, d], at, extra) => pillow(cloth, [w, h, d], at, { crop: { front: [0, 0, w / TILE, h / TILE], back: [0, 0, w / TILE, h / TILE] }, ...extra })
// What a drawer or a door is pulled by, on a front at z
const pull = (s, f, [x, y, z], upright) => (s.pull === 'latch' ? (upright ? [box(f.wood, [0.032, 0.12, 0.024], [x, y - 0.06, z + 0.012], { turn: [0, 0, 24], bevel: 0.006 }), tube(f.wood, 0.012, 0.034, [x, y, z], { turn: [90, 0, 0], sides: 6 })] : box(f.wood, [0.13, 0.034, 0.034], [x, y - 0.017, z + 0.017], { bevel: 0.008 })) : s.pull === 'peg' ? tube(f.wood, 0.012, 0.02, [x, y, z], { turn: [90, 0, 0], sides: 8 }) : s.pull === 'knob' ? lathe(f.wood, [[0.008, 0], [0.008, 0.012], [0.019, 0.02], [0.016, 0.03], [0, 0.033]], [x, y, z], { turn: [90, 0, 0], sides: 8, along: 'y' }) : s.pull === 'ring' ? lathe(s.metal, [[0.005, 0], [0.005, 0.01], [0.014, 0.014], [0.012, 0.022], [0, 0.024]], [x, y, z], { turn: [90, 0, 0], sides: 8 }) : s.pull === 'tab' ? box(s.metal, upright ? [0.012, 0.05, 0.014] : [0.05, 0.012, 0.014], [x, y - (upright ? 0.025 : 0.006), z + 0.007]) : box(METAL, upright ? [0.012, 0.14, 0.022] : [0.14, 0.012, 0.022], [x, y - (upright ? 0.07 : 0.006), z + 0.011]))

// What is measured while a piece is made: where people go, what turns and what slides
export const sit = (o, at, [wide, deep], facing = 0) => o.mounts.push({ id: `seat_${o.mounts.filter(m => m.use === 'sit').length + 1}`, use: 'sit', at, facing, bounds: [wide, deep], stand: [at[0] + Math.sin(facing / 57.2958) * (deep / 2 + 0.35), 0, at[2] + Math.cos(facing / 57.2958) * (deep / 2 + 0.35)] })
const lie = (o, at, [wide, long], head, entry, spans) => o.mounts.push({ id: `bed_${o.mounts.filter(m => m.use === 'lie').length + 1}`, use: 'lie', at, head, bounds: [wide, long], entry, ...(spans && { spans }) })
const drawer = (s, f, o, [w, h], [x, y, z], deep) => {
  o.slides.push({ id: `drawer_${o.slides.length + 1}`, at: [x, y + h / 2, z], axis: [0, 0, 1], travel: Math.round(deep * 0.7 * 100) / 100 })
  return [box(f.front, [w, h, s.t], [x, y, z + s.t / 2]), pull(s, f, [x, y + h / 2, z + s.t])]
}
// side is the edge it hangs on, -1 for the left. Doors are made shut and turn on a hinge of their own
const door = (s, f, o, [w, h], [x, y, z], side, glass) => {
  const name = `door_${Object.keys(o.hinges).length + 1}`, r = 0.045
  o.hinges[name] = { at: [x + side * w / 2, y, z], axis: 'yaw', turn: side * 105 }
  const leaf = glass ? [each([-1, 1], k => box(f.front, [r, h, s.t], [x + k * (w - r) / 2, y, z + s.t / 2])), each([0, h - r], up => box(f.front, [w - r * 2, r, s.t], [x, y + up, z + s.t / 2])), panel('glass', [w - r * 2, h - r * 2], [x, y + r, z + s.t / 2], { double: true, shadow: false })] : [box(f.front, [w, h, s.t], [x, y, z + s.t / 2])]
  if (s.band && !glass) leaf.push(each([0.14, 0.86], v => box(s.band, [w * 0.72, 0.04, 0.006], [x + side * w * 0.14, y + h * v - 0.02, z + s.t + 0.003])))
  return [...leaf, pull(s, f, [x - side * (w / 2 - 0.035), y + (h > 1 ? Math.min(h / 2, 1 - y) : h > 0.5 ? h / 2 : h - 0.06), z + s.t], true)].flat(9).map(p => ({ ...p, bone: name }))
}
// A case of boards that is open at the front, and what it stands on
const carcass = (s, f, [w, h, d], y) => [
  each([-1, 1], k => box(f.board, [s.t, h, d], [k * (w - s.t) / 2, y, 0])), each([0, h - s.t], up => box(f.board, [w - 2 * s.t, s.t, d], [0, y + up, 0])),
  box(f.board, [w - 2 * s.t, h - 2 * s.t, 0.006], [0, y + s.t, 0.003 - d / 2]),
]
const stand = (s, f, w, d) => (s.leg === 'turned' ? { h: 0.1, parts: each(corners(w / 2 - 0.05, d / 2 - 0.05), spot => stub(s, f, 0.1, spot)) } : s.leg === 'pin' ? { h: 0.2, parts: [legs(s, f, w - 0.06, d - 0.06, 0.2), each([-1, 1], k => box(s.metal, [w - 0.06, 0.012, 0.012], [0, 0.188, k * (d / 2 - 0.03)]))] } : s.leg === 'taper' ? { h: 0.15, parts: legs(s, f, w - 0.06, d - 0.06, 0.15) } : s.leg === 'post' ? { h: 0.08, parts: [each(corners(w / 2 - 0.035, d / 2 - 0.035), ([x, z]) => box(f.wood, [0.07, 0.08, 0.07], [x, 0, z])), box(f.wood, [w - 0.14, 0.05, 0.02], [0, 0.03, d / 2 - 0.03])] } : { h: 0.06, parts: [box(s.plinth, [w - 0.06, 0.06, d - 0.08], [0, 0, -0.01])] })

// A cabinet of columns, each a list of [what, share of the height] from the bottom up: a number is that many drawers,
// door and glass turn on the outer edge, open is a shelf to put things on. One of them alone needs no list
const cabinet = (s, f, o, [w, h, d], columns, { low } = {}) => {
  const base = low ? { h: 0, parts: [] } : stand(s, f, w, d), high = h - base.h - s.top, inner = w - 2 * s.t, cw = (inner - s.t * (columns.length - 1)) / columns.length, z = d / 2, out = [base.parts, carcass(s, f, [w, high, d], base.h), box(f.crown, [w + s.over * 2, s.top, d + s.over], [0, base.h + high, s.over / 2])]
  for (const [i, column] of columns.entries()) {
    const x = -inner / 2 + cw / 2 + i * (cw + s.t), cells = Array.isArray(column) ? column : [[column, 1]], side = i < columns.length / 2 ? -1 : 1
    if (i) out.push(box(f.board, [s.t, high - 2 * s.t, d - 0.02], [x - (cw + s.t) / 2, base.h + s.t, -0.005]))
    let y = base.h
    for (const [j, [what, share]] of cells.entries()) {
      const ch = high * share, fw = cw + s.t - GAP
      if (j) out.push(box(f.board, [cw, s.t, d - 0.02], [x, y - s.t / 2, -0.005]))
      if (typeof what === 'number') out.push(each([...Array(what).keys()], k => drawer(s, f, o, [fw, ch / what - GAP, 0], [x, y + GAP / 2 + (k * ch) / what, z], d)))
      else {
        // Shelves a third of a metre apart, or a rail to hang clothes on
        const hangs = what === 'door' && ch > 1.3, room = hangs ? 0.3 : ch, n = Math.max(0, Math.round(room / 0.34) - 1)
        out.push(each([...Array(n).keys()], k => box(f.board, [cw, s.t, d - 0.04], [x, y + ch - room + ((k + 1) * room) / (n + 1) - s.t / 2, -0.01])))
        if (hangs) out.push(box(f.board, [cw, s.t, d - 0.04], [x, y + ch - 0.3, -0.01]), tube(s.band ? f.wood : 'chrome', 0.012, cw, [x - cw / 2, y + ch - 0.38, 0], { turn: [0, 0, -90], sides: 8 }))
        if (what !== 'open') out.push(door(s, f, o, [fw, ch - GAP, 0], [x, y + GAP / 2, z], side, what === 'glass'))
      }
      y += ch
    }
  }
  return out
}

// A table: a top on four legs with a rail under it, and for a low one a shelf as well
const table = (s, f, [w, d, h], { shelf, round } = {}) => {
  const high = h - s.top, lean = s.leg === 'taper' ? high * 0.087 : 0, inset = round ? w * 0.16 : s.leg === 'taper' ? 0.05 : 0.06, [lw, ld] = [w - inset * 2, d - inset * 2], k = h > 0.6 ? 1.3 : 1, rail = s.leg === 'slim' || s.leg === 'pin' ? [0.03, 0.02] : [0.07, 0.02], railed = s.leg === 'turned' ? f.wood : s.frame ?? f.wood
  return [
    round ? tube(f.crown, w / 2, s.top, [0, high, 0], { sides: 24 }) : box(f.crown, [w, s.top, d], [0, high, 0]), legs(s, f, lw, ld, high, k),
    each([-1, 1], side => [box(railed, [lw - lean * 2 - 0.04, rail[0], rail[1]], [0, high - rail[0], side * (ld / 2 - lean)]), box(railed, [rail[1], rail[0], ld - lean * 2 - 0.04], [side * (lw / 2 - lean), high - rail[0], 0])]),
    shelf && box(f.wood, [lw - 0.1, 0.018, ld - 0.08], [0, h * 0.3, 0]),
  ]
}

// ---- Seats
const chair = (s, f, o, key) => {
  if (key === 'scandi') {
    sit(o, [0, 0.475, 0.01], [0.4, 0.38])
    return [legs(s, f, 0.38, 0.36, 0.43), box(f.wood, [0.42, 0.03, 0.4], [0, 0.43, 0]), pad(f.cloth, [0.38, 0.015, 0.36], [0, 0.46, 0]), each([-0.17, 0.17], x => box(f.wood, [0.03, 0.4, 0.025], [x, 0.44, -0.185], { turn: [-10, 0, 0] })), box(f.wood, [0.4, 0.14, 0.018], [0, 0.69, -0.207], { turn: [-10, 0, 0] })]
  }
  if (key === 'pine') {
    sit(o, [0, 0.48, 0.01], [0.4, 0.38])
    return [
      each([-0.19, 0.19], x => [box(f.wood, [0.04, 0.42, 0.04], [x, 0, 0.18]), box(f.wood, [0.04, 0.95, 0.04], [x, 0, -0.18]), box(f.wood, [0.02, 0.025, 0.32], [x, 0.16, 0])]), each([-0.18, 0.18], z => box(f.wood, [0.34, 0.025, 0.02], [0, 0.22, z])),
      box(f.wood, [0.44, 0.03, 0.42], [0, 0.42, 0.01]), pad(f.cloth, [0.38, 0.03, 0.36], [0, 0.45, 0.02]), each([0.58, 0.7, 0.82], y => box(f.wood, [0.34, 0.07, 0.018], [0, y, -0.18])),
    ]
  }
  sit(o, [0, 0.45, 0.02], [0.46, 0.42])
  return [each(corners(0.2, 0.19), ([x, z]) => (s.leg === 'slim' ? tube(f.wood, 0.013, 0.3, [x, 0, z], { top: 0.022, sides: 8 }) : leg(s, f, 0.3, [x, z], 0.85))), pad(f.cloth, [0.48, 0.15, 0.46], [0, 0.3, 0]), box(f.cloth, [0.48, s.tight ? 0.6 : 0.5, 0.09], [0, 0.38, -0.215], { turn: [-7, 0, 0], taper: [0.96, 0.8] }), s.tight && tufts(s, [0.4, 0.5], [0, 0.42, -0.165], 2, -7)]
}
// An armchair or a sofa of so many places, and with chaise the last of them runs on to put the feet up
const lounge = (s, f, o, key, places, chaise) => {
  const sw = s.seat, aw = s.arm, d = s.deep, w = places * sw + aw * 2, soft = key === 'comfy', foot = soft ? s.foot ?? 0.06 : 0.22, high = s.back ?? 0.5, thick = d - (d - 0.3) - 0.16 + (s.tight ? 0.07 : 0), under = soft ? 0.22 : 0.05, cushion = soft ? 0.17 : 0.15, top = foot + under + cushion, sd = d - (soft ? 0.3 : 0.2), sz = d / 2 - sd / 2, long = 1.5
  const xs = [...Array(places).keys()].map(i => (i - (places - 1) / 2) * sw), out = []
  for (const [i, x] of xs.entries()) {
    const far = chaise && i === places - 1, deep = far ? long : sd, z = far ? -d / 2 + (d - sd) + long / 2 : sz
    out.push(pad(f.cloth, [sw - 0.01, cushion, deep], [x, foot + under, z]), !s.tight && plump(f.cloth, [sw - 0.03, soft ? 0.46 : 0.4, soft ? 0.22 : 0.15], [x, top - 0.02, -d / 2 + (d - sd) - 0.02], { turn: [-12, 0, 0] }))
    if (far) lie(o, [x, top, z], [sw, long], [0, 0, -1], ['left', 'front'])
    else sit(o, [x, top, sz + 0.02], [sw, sd])
  }
  if (places > 1) lie(o, [0, top, sz], [sd, places * sw], [-1, 0, 0], ['front'], o.mounts.filter(m => m.use === 'sit').map(m => m.id))
  const cx = xs.at(-1), cz = -d / 2 + (d - sd) + long / 2
  if (soft) {
    out.push(each(corners(w / 2 - 0.08, d / 2 - 0.08), spot => stub(s, f, foot, spot)), box(f.cloth, [w, under, d], [0, foot, 0]), box(f.cloth, [w - aw * 2, high, thick], [0, foot + under, -d / 2 + thick / 2 + 0.02], { taper: [1, 0.8] }), s.tight && tufts(s, [w - aw * 2 - 0.1, high - cushion - 0.06], [0, top + 0.04, -d / 2 + thick + 0.012], places * 3, -3))
    out.push(each([-1, 1], k => (chaise && k > 0 ? [] : [box(f.cloth, [aw, 0.3, d], [k * (w - aw) / 2, foot + under, 0]), s.rolled !== false && tube(f.cloth, aw / 2, d, [k * (w - aw) / 2, foot + under + 0.3, -d / 2], { turn: [90, 0, 0], sides: 10 })])))
    if (chaise) out.push(box(f.cloth, [sw + aw, under, long - sd], [cx + aw / 2, foot, d / 2 + (long - sd) / 2]), each([-1, 1], k => stub(s, f, foot, [cx + aw / 2 + k * (sw / 2 - 0.02), d / 2 + long - sd - 0.08])), box(f.cloth, [aw, 0.3, d - sd], [(w - aw) / 2, foot + under, -d / 2 + (d - sd) / 2]))
    if (places > 1) out.push(plump(f.accent, [0.42, 0.42, 0.14], [xs[0] - 0.08, top + 0.02, sz - 0.08], { turn: [-18, 16, 6] }))
  } else {
    const post = key === 'pine' ? 0.06 : 0.035, rise = 0.36
    out.push(legs(s, f, w - 0.06, d - 0.06, foot, 1.2), box(f.wood, [w, under, d], [0, foot, 0]), box(f.wood, [w - aw * 2, 0.34, 0.025], [0, foot + under + 0.04, -d / 2 + 0.06], { turn: [-12, 0, 0] }))
    out.push(each([-1, 1], k => (chaise && k > 0 ? [] : [each([-1, 1], e => box(f.wood, [post, rise, post], [k * (w - aw) / 2, foot + under, e * (d / 2 - post / 2 - 0.02)])), box(f.wood, [aw + 0.01, 0.025, d], [k * (w - aw) / 2, foot + under + rise, 0]), key === 'pine' && each([0.1, 0.22], y => box(f.wood, [0.02, 0.05, d - 0.16], [k * (w - aw) / 2, foot + under + y, 0]))])))
    if (chaise) out.push(box(f.wood, [sw + aw, under, long - sd], [cx + aw / 2, foot, d / 2 + (long - sd) / 2]), each([-1, 1], k => leg(s, f, foot, [cx + aw / 2 + k * (sw / 2 - 0.03), d / 2 + long - sd - 0.06], 1.2)))
    if (places > 1) out.push(plump(f.accent, [0.4, 0.4, 0.13], [xs[0] - 0.04, top + 0.02, sz - 0.06], { turn: [-18, 14, 6] }))
  }
  return out
}
const footstool = (s, f, o, key) => {
  const soft = key === 'comfy', foot = soft ? 0.06 : 0.24, w = soft ? 0.62 : 0.52
  sit(o, [0, 0.4, 0], [w, w - 0.1])
  return [soft ? [each(corners(w / 2 - 0.07, w / 2 - 0.12), spot => stub(s, f, s.foot ?? foot, spot)), pad(f.cloth, [w, 0.4 - (s.foot ?? foot), w - 0.1], [0, s.foot ?? foot, 0])] : [legs(s, f, w - 0.06, w - 0.16, foot), box(f.wood, [w, 0.04, w - 0.1], [0, foot, 0]), pad(f.cloth, [w - 0.02, 0.12, w - 0.12], [0, foot + 0.04, 0])]]
}
const stool = (s, f, o, key, h) => {
  const r = 0.16, reach = 0.13 + h * 0.06, round = { top: key === 'pine' ? 0.018 : 0.022, sides: 8 }
  sit(o, [0, h, 0], [r * 2, r * 2])
  return [
    key === 'comfy' ? [tube(s.frame, r - 0.01, 0.012, [0, h - 0.072, 0], { sides: 16 }), tube(f.cloth, r, 0.06, [0, h - 0.06, 0], { sides: 16, top: r - 0.012 })] : tube(f.wood, r, 0.035, [0, h - 0.035, 0], { sides: 16 }),
    each(corners(reach, reach), ([x, z]) => (key === 'comfy' ? box(s.frame, [0.022, h - 0.07, 0.022], [x, 0, z], { turn: [-Math.sign(z) * 4, 0, Math.sign(x) * 4] }) : tube(f.wood, key === 'pine' ? 0.018 : 0.012, (h - 0.03) * 1.006, [x, 0, z], { ...round, turn: [-Math.sign(z) * 6, 0, Math.sign(x) * 6] }))),
    h > 0.6 && each([-1, 1], k => { const at = reach - 0.03; return [box(s.frame ?? f.wood, [at * 2, 0.018, 0.018], [0, 0.24, k * at]), box(s.frame ?? f.wood, [0.018, 0.018, at * 2], [k * at, 0.24, 0])] }),
  ]
}
const bench = (s, f, o, key) => {
  const w = 1.2, d = 0.34, h = 0.45
  each([-0.3, 0.3], x => sit(o, [x, key === 'comfy' ? h + 0.02 : h, 0], [0.55, d]))
  if (key === 'pine') return [box(f.wood, [w, 0.035, d], [0, h - 0.035, 0]), each([-0.48, 0.48], x => box(f.wood, [0.035, h - 0.035, d - 0.04], [x, 0, 0])), box(f.wood, [0.96, 0.07, 0.025], [0, 0.2, 0])]
  if (key === 'comfy') return [legs(s, f, w - 0.08, d - 0.06, h - 0.08), each([-1, 1], k => box(s.frame, [w - 0.08, 0.02, 0.02], [0, h - 0.1, k * (d / 2 - 0.03)])), box(f.wood, [w, 0.02, d], [0, h - 0.08, 0]), pad(f.cloth, [w - 0.01, 0.08, d - 0.01], [0, h - 0.06, 0])]
  return [legs(s, f, w - 0.1, d - 0.05, h - 0.03), box(f.wood, [w, 0.03, d], [0, h - 0.03, 0])]
}

// ---- Dining. A table has a slot for a cloth, one for what stands in the middle, and a place for each of those who sit at it,
// which is where a setting goes and where its chair is pushed in. yaw turns a thing made for +z to face that place
// A chair at a table is pushed in by tucked, so it is drawn back that far to be sat on, and one stands behind it to do so
const DINING = { four: { size: [1.25, 0.78, 0.74], along: [-0.31, 0.31], ends: false }, six: { size: [1.85, 0.9, 0.74], along: [-0.6, 0, 0.6], ends: false } }
const around = ({ size: [w, d], along, ends }) => [...along.flatMap(x => [{ x, z: 1, yaw: 0 }, { x, z: -1, yaw: 180 }]).map(({ x, z, yaw }) => ({ chair: [x, z * (d / 2 + 0.13)], place: [x, z * (d / 2 - 0.2)], yaw })), ...(ends ? [1, -1].map(k => ({ chair: [k * (w / 2 + 0.13), 0], place: [k * (w / 2 - 0.2), 0], yaw: k * 90 })) : [])]
const places = (o, set) => {
  const [w, d, h] = set.size
  o.slots.push({ id: 'cloth_1', takes: 'tablecloth', at: [0, h, 0], size: [w, d] }, { id: 'centre_1', takes: 'centrepiece', at: [0, h, 0], size: [w - 0.8, d - 0.56] }, ...around(set).map(({ place: [x, z], chair, yaw }, i) => ({ id: `setting_${i + 1}`, takes: 'place_setting', at: [x, h, z], facing: yaw, chair: [chair[0], 0, chair[1]] })))
}
const turned = ([x, y, z], yaw, [dx, dz]) => [+(x * Math.cos(yaw / 57.2958) + z * Math.sin(yaw / 57.2958) + dx).toFixed(4), y, +(z * Math.cos(yaw / 57.2958) - x * Math.sin(yaw / 57.2958) + dz).toFixed(4)]
const diningSet = (s, f, o, key, set, fruit, laid) => {
  const [w, d, h] = set.size, lay = s.lay, out = [set.feast ? trestle(s, f) : table(s, f, set.size)], y = h + (laid && lay.cloth ? 0.005 : 0)
  places(o, set)
  if (set.feast) for (const side of [1, -1]) {
    const sub = { mounts: [], hinges: {}, slides: [], slots: [] }, turn = side > 0 ? 180 : 0, at = [0, side * (d / 2 + 0.24)]
    out.push(spun(longBench(s, f, sub), turn, [0, 0, at[1]]))
    for (const m of sub.mounts) o.mounts.push({ ...m, id: `seat_${o.mounts.length + 1}`, at: turned(m.at, turn, at), facing: turn, stand: turned([m.at[0], 0, -0.5], turn, at) })
  }
  for (const [i, { chair: at, place, yaw }] of around(set).entries()) {
    const sub = { mounts: [], hinges: {}, slides: [], slots: [] }
    if (!set.feast) out.push(spun(chair(s, f, sub, key), yaw + 180, [at[0], 0, at[1]]))
    for (const m of sub.mounts) o.mounts.push({ ...m, id: `seat_${i + 1}`, at: turned(m.at, yaw + 180, at), facing: (yaw + 180) % 360, stand: turned([0, 0, -0.55], yaw + 180, at), tucked: 0.25 })
    if (laid) out.push(spun([lay.mat && placemat(lay.mat, [0, 0, 0.02]), shift([0, lay.mat ? 0.004 : 0, 0], SETTINGS[lay.setting](WARES[lay.ware], METALS[lay.metal], lay.napkin).flat(9))], yaw, [place[0], y, place[1]]))
  }
  if (!laid) return out
  if (lay.cloth) out.push({ shape: 'cover', cover: 'tablecloth', size: [w, d], hang: 0.24, seed: w * 10, texture: lay.cloth, at: [0, h, 0] })
  if (lay.runner) out.push({ shape: 'cover', cover: 'tablecloth', size: [w, d], hang: 0.2, foot: (0.36 - d) / 2, seed: w * 7, texture: lay.runner, at: [0, h, 0] })
  const top = h + (lay.cloth || lay.runner ? 0.005 : 0), far = w > 2 ? 0.75 : w > 1.5 ? 0.3 : 0.2, stick = METALS[lay.metal]
  if (set.feast) out.push(each([-0.4, 0.42], x => jug(WARES.clay, [x, top, 0.05])))
  out.push(lay.light === 'candelabra' ? spun(candelabra(stick, true), 0, [0, top, 0]) : each([-far, far], x => (lay.light === 'tealight' ? shift([x, top, 0], tealight(true).flat(9)) : lay.light === 'pillar' ? [candle([0.035, 0.12], [x, top, 0.03], true), candle([0.03, 0.08], [x + 0.07, top, -0.03], true)] : candlestick(stick, 0.16, [x, top, 0], true))))
  if (lay.light !== 'candelabra') out.push(shift([0, top, 0], lay.light === 'tealight' ? [tealight(true), dish(WARES[lay.ware], 'bowl_serving', [0, 0, 0])].flat(9).slice(0, 3) : fruitBowl(WARES[lay.ware], fruit).flat(9)))
  else if (w > 1.5) out.push(each([-0.5, 0.5], x => shift([x, top, 0], fruitBowl(WARES[lay.ware], fruit).flat(9))))
  return out
}

// ---- What a hall or an inn is furnished with. The same joinery as the rest, only heavier
const FEAST = { size: [2.4, 0.85, 0.76], along: [-0.9, -0.3, 0.3, 0.9], ends: false, feast: true }
const finial = (s, f, [x, y, z]) => (s.carved ? lathe(f.wood, [[0.03, 0], [0.018, 0.02], [0.04, 0.06], [0.03, 0.1], [0, 0.13]], [x, y, z], { sides: 8, along: 'y' }) : box(f.wood, [0.07, 0.05, 0.07], [x, y, z], { taper: [0.5, 0.5] }))
const trestle = (s, f) => {
  const [w, d, h] = FEAST.size, t = 0.06
  return [
    each([-1, 0, 1], k => box(f.wood, [w, t, d / 3 - 0.008], [0, h - t, (k * d) / 3])),
    each([-0.85, 0.85], x => [each([-1, 1], k => box(f.wood, [0.09, (h - t) * 1.012, 0.09], [x, 0, k * 0.33], { turn: [-k * 9, 0, 0] })), box(f.wood, [0.09, 0.08, d - 0.12], [x, h - t - 0.08, 0]), box(f.wood, [0.07, 0.07, 0.5], [x, 0.26, 0])]),
    box(f.wood, [1.86, 0.1, 0.05], [0, 0.245, 0]), s.band && each([-0.85, 0.85], x => each([-1, 1], k => box(s.band, [0.1, 0.03, 0.1], [x, 0.5, k * 0.255]))),
  ]
}
const longBench = (s, f, o) => {
  each(FEAST.along, x => sit(o, [x, 0.46, 0], [0.55, 0.32]))
  return [box(f.wood, [2.3, 0.05, 0.32], [0, 0.41, 0]), each([-0.9, 0.9], x => [box(f.wood, [0.05, 0.41, 0.28], [x, 0, 0]), box(f.wood, [0.05, 0.06, 0.05], [x + Math.sign(x) * 0.05, 0.41 - 0.11, 0])]), box(f.wood, [1.8, 0.08, 0.04], [0, 0.2, 0])]
}
const highSeat = (s, f, o) => {
  sit(o, [0, 0.52, 0.03], [0.5, 0.46])
  return [
    each([-1, 1], k => [box(f.wood, [0.08, 1.5, 0.08], [k * 0.3, 0, -0.24]), finial(s, f, [k * 0.3, 1.5, -0.24]), box(f.wood, [0.08, 0.7, 0.08], [k * 0.3, 0, 0.24]), box(f.wood, [0.09, 0.05, 0.6], [k * 0.3, 0.7, 0]), box(f.wood, [0.04, 0.08, 0.42], [k * 0.3, 0.16, 0])]),
    box(f.wood, [0.62, 0.06, 0.52], [0, 0.42, 0]), pad(f.cloth, [0.5, 0.05, 0.44], [0, 0.48, 0.01]), box(f.wood, [0.52, 0.94, 0.03], [0, 0.48, -0.24]), box(f.wood, [0.62, 0.12, 0.06], [0, 1.38, -0.24]),
    s.carved ? [pad(f.cloth, [0.42, 0.6, 0.03], [0, 0.6, -0.22]), box(f.wood, [0.2, 0.14, 0.05], [0, 1.47, -0.24], { taper: [0.2, 1] })] : s.band && each([0.7, 1.15], y => box(s.band, [0.52, 0.035, 0.006], [0, y, -0.222])),
  ]
}
const settle = (s, f, o) => {
  const w = 1.5
  each([-0.36, 0.36], x => sit(o, [x, 0.5, 0.03], [0.66, 0.42]))
  return [
    each([-1, 1], k => [box(f.wood, [0.04, 1.35, 0.52], [k * (w / 2 - 0.02), 0, 0], { taper: [1, 0.45] }), s.carved && finial(s, f, [k * (w / 2 - 0.02), 1.35, 0])]), box(f.wood, [w - 0.08, 0.05, 0.48], [0, 0.4, 0.01]), box(f.wood, [w - 0.08, 0.38, 0.03], [0, 0.02, 0.2]),
    each([...Array(6).keys()], i => box(f.wood, [(w - 0.08) / 6 - 0.006, 0.92, 0.03], [((i + 0.5) / 6 - 0.5) * (w - 0.08), 0.45, -0.235])), box(f.wood, [w - 0.08, 0.07, 0.05], [0, 1.32, -0.235]),
    pad(f.cloth, [w - 0.1, 0.05, 0.44], [0, 0.45, 0.02]), plump(f.accent, [0.44, 0.44, 0.13], [-0.4, 0.5, -0.13], { turn: [-16, 10, 0] }),
  ]
}
const milkStool = (s, f, o) => {
  sit(o, [0, 0.42, 0], [0.34, 0.34])
  return [tube(f.wood, 0.17, 0.05, [0, 0.37, 0], { sides: 12 }), each([0, 120, 240], a => tube(f.wood, 0.018, 0.385, [Math.sin(a / 57.2958) * 0.15, 0, Math.cos(a / 57.2958) * 0.15], { top: 0.024, sides: 6, turn: [-Math.cos(a / 57.2958) * 12, 0, Math.sin(a / 57.2958) * 12] }))]
}
// A cask of staves in hoops, standing at a spot. One on a rack lies with its tap to the front
const STAVES = [[0.74, 0], [0.9, 0.2], [1, 0.5], [0.9, 0.8], [0.74, 1]]
const cask = (s, f, r, h, at, turn) => [lathe(f.wood, STAVES.map(([k, v]) => [r * k, h * v]), at, { sides: 14, along: 'y', ...(turn && { turn }) }), each([0.08, 0.3, 0.7, 0.92], v => { const k = 0.74 + 0.26 * Math.sin(v * Math.PI) ** 0.8 + 0.012, way = turn ? [0, Math.cos(turn[0] / 57.2958) * h * v, Math.sin(turn[0] / 57.2958) * h * v] : [0, h * v, 0]; return tube(s.band ?? 'iron_wrought', r * k, 0.035, [at[0] + way[0], at[1] + way[1] - (turn ? 0 : 0.017), at[2] + way[2] - (turn ? 0.017 : 0)], { sides: 14, open: 'both', double: true, ...(turn && { turn }) }) })]
const caskRack = (s, f) => [
  cask(s, f, 0.3, 0.8, [0, 0.62, -0.4], [90, 0, 0]), tube('metal_brass_satin', 0.012, 0.07, [0, 0.44, 0.4], { turn: [90, 0, 0], sides: 6 }), box('metal_brass_satin', [0.012, 0.04, 0.03], [0, 0.45, 0.45]),
  each([-0.24, 0.24], z => [box(f.wood, [0.7, 0.07, 0.07], [0, 0.26, z]), each([-1, 1], k => [box(f.wood, [0.07, 0.3, 0.07], [k * 0.3, 0, z]), box(f.wood, [0.07, 0.14, 0.07], [k * 0.24, 0.33, z], { turn: [0, 0, k * 35] })])]), each([-1, 1], k => box(f.wood, [0.05, 0.05, 0.48], [k * 0.3, 0.12, 0])),
]
const bar = (s, f, o) => {
  const w = 2.4, d = 0.6, h = 1.08
  return [
    box(f.wood, [w + 0.12, 0.06, d + 0.14], [0, h - 0.06, 0.03]), each([...Array(12).keys()], i => box(f.board, [w / 12 - 0.006, h - 0.06, 0.035], [((i + 0.5) / 12 - 0.5) * w, 0, d / 2 - 0.018])), each([-1, 1], k => box(f.board, [0.035, h - 0.06, d - 0.035], [k * (w / 2 - 0.018), 0, -0.018])),
    each([0.3, 0.78], y => box(s.band ?? f.wood, [w + 0.01, 0.05, 0.008], [0, y, d / 2 + 0.004])), each([0.36, 0.72], y => box(f.board, [w - 0.07, 0.03, d - 0.06], [0, y, -0.03])),
    tube(s.metal, 0.016, w - 0.2, [-(w - 0.2) / 2, 0.17, d / 2 + 0.11], { turn: [0, 0, -90], sides: 8 }), each([-1, 0, 1], k => box(s.metal, [0.02, 0.02, 0.11], [k * (w / 2 - 0.2), 0.16, d / 2 + 0.055])),
  ]
}
const boundChest = (s, f, o) => {
  const w = 0.9, d = 0.5, h = 0.42, band = s.band ?? s.metal
  o.hinges.lid = { at: [0, h, -d / 2], axis: 'pitch', turn: -95 }
  const lid = [box(f.wood, [w, 0.15, d], [0, h, 0], { taper: [1, 0.5] }), each([-0.3, 0.3], x => box(band, [0.055, 0.154, d + 0.012], [x, h, 0], { taper: [1, 0.5] })), box(band, [0.07, 0.06, 0.012], [0, h, d / 2 + 0.003])].flat(9).map(p => ({ ...p, bone: 'lid' }))
  return [each(corners(w / 2 - 0.05, d / 2 - 0.05), ([x, z]) => box(f.wood, [0.09, 0.04, 0.09], [x, 0, z])), box(f.wood, [w, h - 0.04, d], [0, 0.04, 0]), each([-0.3, 0.3], x => box(band, [0.055, h - 0.036, d + 0.012], [x, 0.04, 0])), box(band, [0.09, 0.1, 0.012], [0, h - 0.11, d / 2 + 0.004]), each([-1, 1], k => box(band, [0.012, 0.03, 0.14], [k * (w / 2 + 0.006), h - 0.16, 0])), lid]
}
const lectern = (s, f, o) => {
  o.slots.push({ id: 'book_1', takes: 'book', at: [0, 1.13, 0.02], tilt: 28, size: [0.5, 0.36] })
  return [box(f.wood, [0.46, 0.05, 0.4], [0, 0, 0]), s.leg === 'turned' ? lathe(f.wood, [[0.05, 0], [0.035, 0.1], [0.06, 0.4], [0.03, 0.7], [0.05, 0.95]], [0, 0.05, 0], { sides: 8, along: 'y' }) : box(f.wood, [0.1, 0.95, 0.1], [0, 0.05, 0]), box(f.wood, [0.56, 0.03, 0.42], [0, 1.02, 0.02], { turn: [28, 0, 0] }), box(f.wood, [0.56, 0.035, 0.03], [0, 0.93, 0.2], { turn: [28, 0, 0] })]
}
const fourPoster = (s, f, o) => {
  const w = 1.4, l = 2, x = w / 2 + 0.035, top = 2.05, z0 = -l / 2 - 0.035, z1 = l / 2 + 0.035
  return [
    bed(s, f, o, 'pine', w), each([-1, 1], k => [box(f.wood, [0.07, top - 1.05, 0.07], [k * x, 1.05, z0]), box(f.wood, [0.07, top - 0.65, 0.07], [k * x, 0.65, z1]), box(f.wood, [0.05, 0.07, l + 0.14], [k * x, top - 0.07, 0]), each([z0, z1], z => finial(s, f, [k * x, top, z]))]),
    each([z0, z1], z => box(f.wood, [w + 0.14, 0.07, 0.05], [0, top - 0.07, z])), box(f.cloth, [w + 0.16, 0.012, l + 0.16], [0, top, 0]),
    each([-1, 1], k => box(f.cloth, [0.012, 0.22, l + 0.16], [k * (x + 0.04), top - 0.21, 0])), each([z0 - 0.04, z1 + 0.04], z => box(f.cloth, [w + 0.16, 0.22, 0.012], [0, top - 0.21, z])),
    s.carved && each([-1, 1], k => each([z0, z1], z => box(f.cloth, [0.2, top - 0.4, 0.06], [k * (x + 0.02), 0.2, z + Math.sign(-z) * 0.1], { taper: [0.9, 1] }))),
  ]
}
const wheel = (s, f) => [
  lathe(f.wood, [[0.5, 0], [0.57, 0], [0.57, 0.06], [0.5, 0.06], [0.5, 0]], [0, 0, 0], { sides: 18, along: 'y', double: true }), each([0, 60, 120], a => box(f.wood, [1.02, 0.04, 0.05], [0, 0.01, 0], { turn: [0, a, 0] })), tube(f.wood, 0.07, 0.1, [0, -0.02, 0], { sides: 8 }),
  each([...Array(6).keys()], i => { const a = (i + 0.5) * 60 / 57.2958, at = [Math.sin(a) * 0.535, 0.06, Math.cos(a) * 0.535]; return [tube(s.band ?? s.metal, 0.03, 0.012, at, { sides: 8 }), candle([0.016, 0.11], [at[0], 0.07, at[2]], true)] }),
  tube(s.band ?? s.metal, 0.008, 0.8, [0, 0.08, 0], { sides: 5 }), each([0, 120, 240], a => tube(s.band ?? s.metal, 0.006, 0.66, [Math.sin(a / 57.2958) * 0.48, 0.06, Math.cos(a / 57.2958) * 0.48], { sides: 4, turn: [-Math.cos(a / 57.2958) * 47, 0, Math.sin(a / 57.2958) * 47] })),
]

// Seats that are all cloth: a chair with a back that goes round, a drum to put the feet on, and a long bench for the foot of a bed
const tub = (s, f, o) => {
  sit(o, [0, 0.44, 0.03], [0.5, 0.5])
  return [each(corners(0.2, 0.2), spot => leg(s, f, 0.22, spot, 0.9)), tube(f.cloth, 0.32, 0.08, [0, 0.22, 0], { sides: 18 }), tube(f.cloth, 0.28, 0.15, [0, 0.29, 0.02], { sides: 18, top: 0.27 }), lathe(f.cloth, [[0.34, 0], [0.37, 0.22], [0.36, 0.42], [0.32, 0.46], [0.285, 0.42], [0.285, 0]], [0, 0.3, 0], { sides: 18, arc: 230, turn: [0, 155, 0] })]
}
const pouffe = (s, f, o) => {
  sit(o, [0, 0.42, 0], [0.5, 0.5])
  return [tube(f.cloth, 0.25, 0.04, [0, 0, 0], { sides: 18, top: 0.28 }), tube(f.cloth, 0.28, 0.33, [0, 0.04, 0], { sides: 18 }), tube(f.cloth, 0.28, 0.05, [0, 0.37, 0], { sides: 18, top: 0.24 }), tube(f.accent, 0.283, 0.03, [0, 0.19, 0], { sides: 18, open: 'both' })]
}
const endBench = (s, f, o) => {
  const w = 1.25, d = 0.42
  each([-0.3, 0.3], x => sit(o, [x, 0.46, 0], [0.6, d]))
  return [legs(s, f, w - 0.1, d - 0.08, 0.3, 0.9), box(f.wood, [w, 0.05, d], [0, 0.3, 0]), pad(f.cloth, [w + 0.01, 0.11, d + 0.01], [0, 0.35, 0]), s.tight && each([-1, 1], k => each([...Array(5).keys()], i => tube(s.metal, 0.011, 0.006, [(i - 2) * 0.24, 0.458, k * 0.09], { sides: 6 })))]
}

// ---- Beds. The head is at the back, and the bedding is linen with a throw of the range across the foot
// What a bed can have on it, measured from the top of its mattress: a cover, a pillow for each sleeper and the sleepers themselves
// boards are what stands round the mattress as boxes, from the middle of its top, and tucked says there is one at the foot
const bedded = (o, [w, l], top, n, entries, boards = [], tucked) => {
  o.slots.push({ id: `cover_${o.slots.filter(m => m.takes === 'cover').length + 1}`, takes: 'cover', at: [0, top, 0], size: [w, l], head: [0, 0, -1], floor: top, ...(tucked && { foot: 0 }), ...(boards.length && { boxes: boards }) })
  for (const i of Array(n).keys()) {
    const x = (i - (n - 1) / 2) * w / 2
    o.slots.push({ id: `pillow_${o.slots.filter(m => m.takes === 'pillow').length + 1}`, takes: 'pillow', at: [x, top, -l / 2 + 0.24], size: [Math.min(0.7, w / n - 0.06), 0.4] })
    lie(o, [x, top, -0.2], [w / n, l - 0.1], [0, 0, -1], entries ?? (n === 1 ? ['left', 'right'] : [i ? 'right' : 'left']))
  }
}
const bed = (s, f, o, key, w) => {
  const l = 2, top = 0.5, soft = key === 'comfy', z0 = -l / 2, out = [box('mattress_ticking', [w, 0.2, l - 0.02], [0, top - 0.2, 0])]
  const bf = s.foot ?? 0.05, wide = w + 0.1 + (s.wings ?? 0), head = s.head ?? 1.05
  if (soft) out.push(each(corners(w / 2 - 0.02, l / 2 - 0.02), spot => stub(s, f, bf, spot)), box(f.cloth, [w + 0.1, 0.32 - bf, l + 0.08], [0, bf, 0]), box(f.cloth, [wide, head - bf, 0.1], [0, bf, z0 - 0.09]), s.tight ? each([0, 1], r => tufts(s, [wide - 0.16, 0.36], [0, 0.56 + r * 0.36, z0 - 0.036], Math.round(wide / 0.24) - r)) : each([...Array(w > 1.2 ? 3 : 2).keys()], i => plump(f.cloth, [(wide - 0.04) / (w > 1.2 ? 3 : 2), Math.min(0.66, head - 0.5), 0.12], [((i + 0.5) / (w > 1.2 ? 3 : 2) - 0.5) * (wide - 0.04), 0.42, z0 - 0.03])))
  else if (key === 'pine') out.push(each([-1, 1], k => [box(f.wood, [0.07, 1.05, 0.07], [k * (w / 2 + 0.035), 0, z0 - 0.035]), box(f.wood, [0.07, 0.65, 0.07], [k * (w / 2 + 0.035), 0, -z0 + 0.035]), box(f.wood, [0.03, 0.16, l], [k * (w / 2 + 0.015), 0.2, 0])]), each([[z0 - 0.035, 0.95], [-z0 + 0.035, 0.55]], ([z, high]) => [box(f.wood, [w, 0.08, 0.035], [0, high - 0.02, z]), box(f.wood, [w, 0.14, 0.03], [0, 0.22, z]), each([...Array(Math.round(w / 0.16)).keys()], i => box(f.wood, [0.07, high - 0.38, 0.018], [((i + 0.5) / Math.round(w / 0.16) - 0.5) * w, 0.36, z]))]), box(f.wood, [w, 0.02, l - 0.04], [0, 0.28, 0]))
  else out.push(legs(s, f, w, l, 0.2, 1.3), box(f.wood, [w + 0.05, 0.12, l + 0.05], [0, 0.2, 0]), box(f.wood, [w + 0.05, 0.62, 0.022], [0, 0.3, z0 - 0.04], { turn: [-6, 0, 0] }))
  const n = w > 1.2 ? 2 : 1
  out.push(box('linen_white', [w + 0.006, 0.15, l - 0.014], [0, top - 0.147, 0]))
  const x = w / 2 + 0.05, boards = soft ? [[-x - (s.wings ?? 0) / 2, -0.2, z0 - 0.14, x + (s.wings ?? 0) / 2, head - 0.5, z0 - 0.02]] : key === 'pine' ? [[-x, -0.3, z0 - 0.07, x, 0.5, z0], [-x, -0.3, -z0, x, 0.1, -z0 + 0.07]] : [[-x, -0.2, z0 - 0.09, x, 0.42, z0 - 0.02]]
  bedded(o, [w, l], top, n, undefined, boards, key === 'pine')
  return out
}
// Two beds on four posts, with a ladder at the foot of the right side
const bunk = (s, f, o) => {
  const w = 0.9, l = 2, p = 0.07, x = w / 2 + p / 2, z = l / 2 + p / 2, out = [each(corners(x, z), ([a, b]) => box(f.wood, [p, 1.7, p], [a, 0, b]))]
  for (const [i, y] of [0.28, 1.2].entries()) {
    out.push(each([-1, 1], k => [box(f.wood, [0.03, 0.14, l], [k * (x - 0.02), y, 0]), box(f.wood, [w, 0.14, 0.03], [0, y, k * (z - 0.02)]), box(f.wood, [w, 0.28, 0.022], [0, y + 0.2, k * z])]), box(f.wood, [w, 0.02, l], [0, y + 0.06, 0]), box('mattress_ticking', [w - 0.02, 0.14, l - 0.02], [0, y + 0.08, 0]))
    out.push(box('linen_white', [w - 0.014, 0.1, l - 0.014], [0, y + 0.123, 0]))
    bedded(o, [w - 0.02, l - 0.02], y + 0.22, 1, i ? ['ladder'] : ['left', 'right'], each([-1, 1], k => [[-w / 2, -0.1, k * z - 0.012, w / 2, 0.26, k * z + 0.012]]), true)
  }
  out.push(each([-1, 1], k => box(f.wood, [0.03, 0.09, l * 0.62], [k * (x - 0.02), 1.5, -l * 0.19])), each([0.36, 0.66], at => box(f.wood, [0.035, 1.5, 0.05], [x + 0.04, 0, at])), each([0.3, 0.6, 0.9, 1.2], y => box(f.wood, [0.03, 0.035, 0.3], [x + 0.04, y, 0.51])))
  return out
}

// ---- Small things for a wall, a corner or a table
const SHADE = { fit: 'face', open: 'both', double: true }
const lamp = (s, f, key, tall) => {
  const h = tall ? 1.5 : 0.48, r = tall ? 0.2 : 0.14, sh = tall ? 0.26 : 0.18
  const shade = tube(key === 'scandi' ? 'lamp_paper' : 'lamp_shade', r, sh, [0, h - sh, 0], { ...SHADE, top: key === 'pine' ? r * 0.6 : r * 0.9 })
  if (key === 'scandi') return [each([0, 120, 240], a => tube(f.wood, 0.011, (h - sh) * 1.04, [Math.sin(a / 57.2958) * (h - sh) * 0.26, 0, Math.cos(a / 57.2958) * (h - sh) * 0.26], { top: 0.014, sides: 6, turn: [-Math.cos(a / 57.2958) * 14, 0, Math.sin(a / 57.2958) * 14] })), tube(f.wood, 0.03, 0.03, [0, h - sh - 0.03, 0], { sides: 8 }), shade]
  if (key === 'pine') return [tube(f.wood, tall ? 0.15 : 0.09, 0.03, [0, 0, 0], { sides: 12 }), lathe(f.wood, tall ? [[0.03, 0], [0.045, 0.1], [0.022, 0.2], [0.03, 0.6], [0.02, 1], [0.028, 1.1], [0.015, h - sh]] : [[0.035, 0], [0.06, 0.08], [0.03, 0.16], [0.045, 0.22], [0.015, h - sh - 0.03]], [0, 0.03, 0], { sides: 10, along: 'y' }), shade]
  return [tube(s.frame, tall ? 0.14 : 0.08, 0.015, [0, 0, 0], { sides: 16 }), tube(s.metal ?? METAL, 0.009, h - sh, [0, 0.015, 0], { sides: 6 }), shade]
}
// Hung things have the wall at z = 0 and their foot at y = 0
const mirror = (s, f, key, standing) => {
  const [w, h] = standing ? [0.5, 1.6] : [0.6, 0.8], t = key === 'pine' ? 0.06 : 0.025, lean = standing ? { turn: [-9, 0, 0] } : {}, z = standing ? 0.3 : 0
  if (key === 'scandi' && !standing) return [tube(f.wood, 0.32, 0.025, [0, 0.32, 0], { turn: [90, 0, 0], sides: 24 }), tube('mirror', 0.295, 0.004, [0, 0.32, 0.025], { turn: [90, 0, 0], sides: 24 })]
  return [box(key === 'comfy' ? s.metal ?? METAL : f.wood, [w, h, 0.025], [0, 0, z + 0.0125], lean), box('mirror', [w - t * 2, h - t * 2, 0.004], [0, t, z + 0.027], { ...lean, crop: { front: [0.14, 0.14, 0.86, 0.86] } }), standing && box(key === 'comfy' ? s.metal ?? METAL : f.wood, [0.03, h * 0.76, 0.02], [0, 0, z - 0.52], { turn: [14, 0, 0] })]
}
const picture = (s, f, key) => {
  const [art, w, h] = { scandi: ['poster_abstract', 0.4, 0.6], pine: ['painting_landscape', 0.6, 0.45], comfy: ['painting_portrait', 0.5, 0.66] }[key], t = key === 'pine' ? 0.045 : 0.02
  return [box(key === 'comfy' ? 'laminate_black' : f.wood, [w + t * 2, h + t * 2, 0.02], [0, 0, 0.01]), box(art, [w, h, 0.004], [0, t, 0.02], { fit: 'face' })]
}
const wallShelf = (s, f, key) => [box(f.wood, [0.8, key === 'pine' ? 0.03 : 0.022, 0.2], [0, 0.14, 0.1]), key === 'scandi' ? box(f.wood, [0.76, 0.05, 0.018], [0, 0.09, 0.009]) : each([-0.3, 0.3], x => (key === 'pine' ? box(f.wood, [0.025, 0.14, 0.16], [x, 0, 0.08], { taper: [1, 1] }) : [box(s.frame, [0.02, 0.14, 0.006], [x, 0, 0.003]), box(s.frame, [0.02, 0.006, 0.18], [x, 0.134, 0.09])]))]
const coatStand = (s, f, key) => [
  key === 'scandi' ? each([0, 120, 240], a => tube(f.wood, 0.014, 0.5, [Math.sin(a / 57.2958) * 0.24, 0, Math.cos(a / 57.2958) * 0.24], { sides: 6, turn: [-Math.cos(a / 57.2958) * 28, 0, Math.sin(a / 57.2958) * 28] })) : tube(key === 'pine' ? f.wood : s.frame, 0.19, 0.03, [0, 0, 0], { sides: 16 }),
  tube(key === 'comfy' ? s.metal ?? METAL : f.wood, key === 'pine' ? 0.025 : 0.016, 1.72, [0, 0.02, 0], { sides: 8 }),
  each([0, 90, 180, 270], (a, i) => tube(key === 'comfy' ? s.metal ?? METAL : f.wood, 0.009, 0.14, [0, 1.52 + (i % 2) * 0.1, 0], { sides: 6, turn: [Math.cos(a / 57.2958) * 55, 0, -Math.sin(a / 57.2958) * 55] })),
]
const shoeRack = (s, f, key) => [each([-0.38, 0.38], x => box(key === 'comfy' ? s.frame : f.wood, key === 'comfy' ? [0.02, 0.5, 0.3] : [s.t, 0.5, 0.3], [x, 0, 0])), each([0.08, 0.27, 0.46], y => (key === 'comfy' ? box(f.wood, [0.74, 0.018, 0.3], [0, y, 0]) : each([-0.1, 0, 0.1], z => box(f.wood, [0.74, 0.018, 0.07], [0, y, z]))))]
// A box with a lid on a hinge along the back. The soft one is sat on
const blanketBox = (s, f, o, key) => {
  const w = 0.95, d = 0.42, soft = key === 'comfy', skin = soft ? f.cloth : f.wood, base = soft ? { h: 0.05, parts: each(corners(w / 2 - 0.05, d / 2 - 0.05), ([x, z]) => tube(f.wood, 0.02, 0.05, [x, 0, z], { sides: 8 })) } : stand(s, f, w, d), high = 0.46 - base.h - 0.03, t = s.t
  o.hinges.lid = { at: [0, base.h + high, -d / 2], axis: 'pitch', turn: -95 }
  if (soft) sit(o, [0, 0.5, 0], [w, d])
  const lid = [box(skin, [w + s.over * 2, 0.03, d + s.over], [0, base.h + high, s.over / 2]), soft && pad(f.cloth, [w - 0.01, 0.05, d - 0.01], [0, base.h + high + 0.03, 0])].filter(Boolean).map(p => ({ ...p, bone: 'lid' }))
  return [base.parts, each([-1, 1], k => [box(skin, [t, high, d], [k * (w - t) / 2, base.h, 0]), box(skin, [w - t * 2, high, t], [0, base.h, k * (d - t) / 2])]), box(f.board, [w - t * 2, t, d - t * 2], [0, base.h, 0]), lid]
}

// ---- The catalogue. make gets the range, the finish, what is measured and the key of the range
const PIECES = {
  chair: { title: 'dining chair', group: 'seating', tags: ['chair', 'dining_room'], make: chair },
  armchair: { title: 'armchair', group: 'seating', tags: ['armchair', 'living_room'], make: (s, f, o, k) => lounge(s, f, o, k, 1) },
  sofa_2: { title: 'two seat sofa', group: 'seating', tags: ['sofa', 'living_room'], make: (s, f, o, k) => lounge(s, f, o, k, 2) },
  sofa_3: { title: 'three seat sofa', group: 'seating', tags: ['sofa', 'living_room'], make: (s, f, o, k) => lounge(s, f, o, k, 3) },
  sofa_chaise: { title: 'sofa with a chaise', group: 'seating', tags: ['sofa', 'living_room'], make: (s, f, o, k) => lounge(s, f, o, k, 3, true) },
  footstool: { title: 'footstool', group: 'seating', tags: ['footstool', 'living_room'], make: footstool },
  stool: { title: 'stool', group: 'seating', tags: ['stool'], make: (s, f, o, k) => stool(s, f, o, k, 0.45) },
  stool_bar: { title: 'bar stool', group: 'seating', tags: ['stool', 'kitchen'], make: (s, f, o, k) => stool(s, f, o, k, 0.72) },
  bench: { title: 'bench', group: 'seating', tags: ['bench', 'dining_room'], make: bench },
  chair_tub: { title: 'tub chair', group: 'seating', tags: ['armchair'], make: tub },
  chaise: { title: 'chaise longue', group: 'seating', tags: ['chaise', 'living_room'], make: (s, f, o, k) => lounge(s, f, o, k, 1, true) },
  pouffe: { title: 'pouffe', group: 'seating', tags: ['footstool'], make: pouffe },
  bench_bed: { title: 'upholstered bench', group: 'seating', tags: ['bench', 'bedroom'], make: endBench },
  throne: { title: 'high seat', group: 'seating', tags: ['throne'], only: FANTASY, make: highSeat },
  settle: { title: 'settle', group: 'seating', tags: ['settle'], only: FANTASY, make: settle },
  stool_three: { title: 'three legged stool', group: 'seating', tags: ['stool'], only: FANTASY, make: milkStool },
  bench_long: { title: 'long bench', group: 'seating', tags: ['bench', 'dining_room'], only: FANTASY, make: longBench },
  table_trestle: { title: 'trestle table for eight', group: 'table', tags: ['dining_table'], only: FANTASY, make: (s, f, o) => (places(o, FEAST), trestle(s, f)) },
  table_cask: { title: 'cask table', group: 'table', tags: ['side_table', 'cask'], only: FANTASY, make: (s, f) => [cask(s, f, 0.3, 0.86, [0, 0, 0]), tube(f.wood, 0.42, 0.05, [0, 0.86, 0], { sides: 16 })] },
  cask_rack: { title: 'cask on a stand', group: 'storage', tags: ['cask'], only: FANTASY, make: caskRack },
  bar: { title: 'bar', group: 'storage', tags: ['bar_counter'], only: FANTASY, make: bar },
  chest_bound: { title: 'bound chest', group: 'storage', tags: ['chest'], only: FANTASY, kilos: 31, make: boundChest },
  dresser: { title: 'dresser', group: 'storage', tags: ['cabinet', 'kitchen'], only: FANTASY, make: (s, f, o) => cabinet(s, f, o, [1.2, 1.8, 0.42], [[['door', 0.45], ['open', 0.55]], [['door', 0.45], ['open', 0.55]]]) },
  lectern: { title: 'lectern', group: 'storage', tags: ['lectern'], only: FANTASY, make: lectern },
  bed_four_poster: { title: 'four poster bed', group: 'bed', tags: ['four_poster'], only: FANTASY, make: fourPoster },
  candle_stand: { title: 'standing candles', group: 'furnishing', tags: ['candle', 'lit'], only: FANTASY, make: (s, f) => [each([0, 120, 240], a => box(s.metal, [0.02, 0.02, 0.3], [Math.sin(a / 57.2958) * 0.13, 0, Math.cos(a / 57.2958) * 0.13], { turn: [0, a, 0] })), tube(s.metal, 0.012, 1.25, [0, 0.02, 0], { sides: 6 }), box(s.metal, [0.36, 0.012, 0.02], [0, 1.15, 0]), each([-0.17, 0, 0.17], x => [tube(s.metal, 0.012, 0.02, [x, x ? 1.16 : 1.27, 0], { top: 0.028, sides: 8 }), candle([0.013, 0.16], [x, x ? 1.18 : 1.29, 0], true)])] },
  chandelier: { title: 'wheel of candles, hung by its chain', group: 'furnishing', tags: ['chandelier', 'candle', 'lit'], only: FANTASY, make: wheel },
  torch: { title: 'wall torch', group: 'furnishing', tags: ['torch', 'wall_hung', 'lit'], only: FANTASY, make: (s, f) => [box(s.band ?? s.metal, [0.07, 0.16, 0.012], [0, 0.1, 0.006]), box(s.band ?? s.metal, [0.025, 0.02, 0.11], [0, 0.17, 0.06]), tube(s.band ?? s.metal, 0.03, 0.035, [0, 0.165, 0.11], { sides: 8, open: 'both', double: true }), tube(f.wood, 0.016, 0.42, [0, 0, 0.065], { top: 0.024, sides: 6, turn: [14, 0, 0] }), lathe('burlap', [[0.024, 0], [0.036, 0.03], [0.03, 0.08], [0.012, 0.1]], [0, 0.4, 0.165], { sides: 8, turn: [14, 0, 0] }), lathe('light_bulb', [[0, 0], [0.03, 0.02], [0.04, 0.07], [0.022, 0.14], [0, 0.2]], [0, 0.48, 0.185], { sides: 8 })] },
  wall_hanging: { title: 'wall hanging', group: 'furnishing', tags: ['wall_hanging', 'wall_hung'], only: FANTASY, make: (s, f) => [tube(f.wood, 0.014, 0.96, [-0.48, 1.33, 0.03], { turn: [0, 0, -90], sides: 6 }), box(f.cloth, [0.84, 1.3, 0.008], [0, 0.03, 0.02]), each([0.03, 1.26], y => box(f.accent, [0.84, 0.07, 0.01], [0, y, 0.021])), each([-0.28, 0, 0.28], x => box(f.accent, [0.14, 0.14, 0.01], [x, 0.62 + Math.abs(x) * 0.6, 0.021], { turn: [0, 0, 45] }))] },
  table_dining: { title: 'dining table for four', group: 'table', tags: ['dining_table'], make: (s, f, o) => (places(o, DINING.four), table(s, f, DINING.four.size)) },
  table_dining_long: { title: 'dining table for six', group: 'table', tags: ['dining_table'], make: (s, f, o) => (places(o, DINING.six), table(s, f, DINING.six.size)) },
  table_round: { title: 'round table', group: 'table', tags: ['dining_table'], make: (s, f) => table(s, f, [1.05, 1.05, 0.74], { round: true }) },
  table_coffee: { title: 'coffee table', group: 'table', tags: ['coffee_table'], make: (s, f) => table(s, f, [1.1, 0.56, 0.42], { shelf: true }) },
  table_side: { title: 'side table', group: 'table', tags: ['side_table', 'living_room'], make: (s, f, o, k) => table(s, f, [0.46, 0.46, 0.52], { round: k !== 'pine' }) },
  table_console: { title: 'console table', group: 'table', tags: ['side_table', 'hallway'], make: (s, f) => table(s, f, [1.1, 0.32, 0.78], { shelf: true }) },
  desk: { title: 'desk', group: 'table', tags: ['desk'], make: (s, f, o) => [table(s, f, [1.2, 0.6, 0.74]), shift([0.33, 0.74 - s.top - 0.13, 0.02], [box(f.board, [0.42, 0.13, 0.5], [0, 0, -0.02]), drawer(s, f, o, [0.42, 0.124, 0], [0, 0.003, 0.23], 0.5)].flat(9))] },
  bedside: { title: 'bedside table', group: 'storage', tags: ['bedside'], make: (s, f, o) => cabinet(s, f, o, [0.44, 0.54, 0.38], [[['open', 0.56], [1, 0.44]]]) },
  drawers: { title: 'chest of three drawers', group: 'storage', tags: ['drawers', 'bedroom'], make: (s, f, o) => cabinet(s, f, o, [0.82, 0.8, 0.44], [3]) },
  drawers_tall: { title: 'tall chest of five drawers', group: 'storage', tags: ['drawers', 'bedroom'], make: (s, f, o) => cabinet(s, f, o, [0.52, 1.14, 0.44], [5]) },
  drawers_wide: { title: 'wide chest of six drawers', group: 'storage', tags: ['drawers', 'bedroom'], make: (s, f, o) => cabinet(s, f, o, [1.4, 0.8, 0.46], [3, 3]) },
  wardrobe: { title: 'wardrobe', group: 'storage', tags: ['wardrobe'], make: (s, f, o, k) => cabinet(s, f, o, [1, 1.92, 0.58], k === 'pine' ? [[[1, 0.14], ['door', 0.86]], [[1, 0.14], ['door', 0.86]]] : ['door', 'door']) },
  wardrobe_wide: { title: 'wardrobe with three doors', group: 'storage', tags: ['wardrobe'], make: (s, f, o) => cabinet(s, f, o, [1.5, 1.92, 0.58], ['door', [[2, 0.26], ['door', 0.74]], 'door']) },
  sideboard: { title: 'sideboard', group: 'storage', tags: ['sideboard'], make: (s, f, o) => cabinet(s, f, o, [1.5, 0.76, 0.42], ['door', 3, 'door']) },
  tv_unit: { title: 'television bench', group: 'storage', tags: ['tv_unit'], make: (s, f, o) => cabinet(s, f, o, [1.5, 0.46, 0.4], [1, 'open', 1]) },
  cabinet: { title: 'glass cabinet', group: 'storage', tags: ['cabinet', 'dining_room'], make: (s, f, o) => cabinet(s, f, o, [0.9, 1.8, 0.38], [[['door', 0.36], ['glass', 0.64]], [['door', 0.36], ['glass', 0.64]]]) },
  shelves: { title: 'open shelves', group: 'storage', tags: ['shelf'], make: (s, f, o) => cabinet(s, f, o, [0.8, 1.8, 0.3], ['open']) },
  shelves_low: { title: 'low shelves', group: 'storage', tags: ['shelf'], make: (s, f, o) => cabinet(s, f, o, [0.8, 0.9, 0.3], ['open']) },
  shelves_cube: { title: 'cube shelves', group: 'storage', tags: ['shelf', 'living_room'], make: (s, f, o) => cabinet(s, f, o, [1.46, 0.78, 0.38], [[['open', 0.5], ['open', 0.5]], [['open', 0.5], ['open', 0.5]], [['open', 0.5], ['open', 0.5]], [['door', 0.5], ['open', 0.5]]], { low: true }) },
  blanket_box: { title: 'blanket box', group: 'storage', tags: ['chest', 'bedroom'], make: blanketBox },
  shoe_rack: { title: 'shoe rack', group: 'storage', tags: ['shelf', 'hallway'], make: (s, f, o, k) => shoeRack(s, f, k) },
  coat_stand: { title: 'coat stand', group: 'storage', tags: ['coat_stand'], make: (s, f, o, k) => coatStand(s, f, k) },
  shelf_wall: { title: 'wall shelf', group: 'storage', tags: ['shelf', 'wall_hung'], make: (s, f, o, k) => wallShelf(s, f, k) },
  bed_single: { title: 'single bed', group: 'bed', tags: ['bed'], make: (s, f, o, k) => bed(s, f, o, k, 0.9) },
  bed_double: { title: 'double bed', group: 'bed', tags: ['bed'], make: (s, f, o, k) => bed(s, f, o, k, 1.4) },
  bed_king: { title: 'king size bed', group: 'bed', tags: ['bed'], make: (s, f, o, k) => bed(s, f, o, k, 1.6) },
  bed_bunk: { title: 'bunk bed', group: 'bed', tags: ['bunk_bed', 'childrens'], only: ['scandi', 'pine'], make: bunk },
  lamp_floor: { title: 'floor lamp', group: 'furnishing', tags: ['lamp', 'living_room'], make: (s, f, o, k) => lamp(s, f, k, true) },
  lamp_table: { title: 'table lamp', group: 'furnishing', tags: ['lamp'], make: (s, f, o, k) => lamp(s, f, k) },
  mirror_wall: { title: 'wall mirror', group: 'furnishing', tags: ['mirror', 'wall_hung'], make: (s, f, o, k) => mirror(s, f, k) },
  mirror_standing: { title: 'standing mirror', group: 'furnishing', tags: ['mirror', 'bedroom'], make: (s, f, o, k) => mirror(s, f, k, true) },
  picture: { title: 'framed picture', group: 'furnishing', tags: ['picture', 'wall_hung'], make: (s, f, o, k) => picture(s, f, k) },
}

// ---- Soft furnishings and bits that go with any range
const CLOTHS = ['wool_boucle_ivory', 'wool_boucle_stone', 'wool_chenille_taupe', 'wool_chenille_dusk', 'wool_herringbone_grey', 'wool_herringbone_camel', 'linen_damask_ivory', 'linen_damask_slate', 'velvet_plum', 'velvet_ink', 'leather_cognac', 'linen_grey', 'linen_oat', 'linen_sage', 'linen_blush', 'linen_navy', 'linen_white', 'wool_mustard', 'wool_charcoal', 'wool_teal', 'wool_rust', 'wool_sage', 'wool_oatmeal', 'velvet_teal', 'velvet_blush', 'velvet_mustard', 'velvet_moss', 'cotton_check_red', 'cotton_check_blue', 'cotton_ticking']
const RUGS = { stripe: 'striped', diamond: 'diamond', shag: 'shaggy', check: 'checked', border: 'tiled' }, SIZES = { small: [1.2, 1.7], medium: [1.6, 2.3], large: [2, 3] }
const VASES = { tall: [[0.04, 0], [0.055, 0.02], [0.07, 0.14], [0.035, 0.26], [0.03, 0.32], [0.04, 0.34]], round: [[0.04, 0], [0.09, 0.05], [0.1, 0.11], [0.06, 0.17], [0.04, 0.19], [0.05, 0.2]], jug: [[0.05, 0], [0.075, 0.06], [0.06, 0.16], [0.045, 0.22], [0.055, 0.25]] }
const said = name => name.replace(/^(linen|wool|velvet|cotton|leather)_(.*)$/, (_, kind, colour) => `${colour.replace('_', ' ')} ${kind}`)

// Only what does not follow from the others, as concepts.js asks
export const tagged = list => {
  const all = [...new Set(list.filter(Boolean))]
  return all.filter(t => !all.some(o => o !== t && widened([o]).includes(t)))
}

// The handoff is kept beside this file. Nothing reads the mounts or the slides yet, so they are not on the props
const near = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(near) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, n]) => [k, near(n)])) : v)
export const handedOff = handoff => writeFileSync(new URL('./furniture.handoff.json', import.meta.url), `{\n${Object.entries(near(handoff)).map(([name, it]) => `  ${JSON.stringify(name)}: ${JSON.stringify(it)}`).join(',\n')}\n}\n`)

// Makes the props, and gives back what was measured on them for the handoff: mounts, hinges and drawers by prop
export function furniture({ props }) {
  const handoff = {}
  const add = (name, group, title, tags, parts, o, kilos, rough) => {
    if (props[name]) throw new Error(`there is a prop called ${name} already`)
    const made = [parts].flat(9).filter(Boolean), list = rough ? roughened(made, [...name.replace(/_laid$/, '')].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) | 0, 7), rough) : made, hinged = o && Object.keys(o.hinges).length > 0
    props[name] = { group, title, tags: tagged([...tags, hinged && 'openable']), ...(hinged && { rig: { kind: 'hinged', hinges: o.hinges } }), ...(kilos && { kilos }), parts: list }
    if (o && (o.mounts.length || hinged || o.slides.length || o.slots.length)) handoff[name] = { ...(o.mounts.length && { mounts: o.mounts }), ...(o.slots.length && { slots: o.slots }), ...(hinged && { hinges: o.hinges }), ...(o.slides.length && { slides: o.slides }) }
  }
  for (const [key, { finishes, title: range, ...s }] of Object.entries(RANGES)) for (const [finish, look] of Object.entries(finishes)) {
    const f = { board: look.wood, crown: look.wood, ...look }
    f.front ??= f.board
    for (const [piece, { title, group, tags, only, make, kilos }] of Object.entries(PIECES)) {
      if ((only && !only.includes(key)) || s.skip?.includes(piece)) continue
      const o = { mounts: [], hinges: {}, slides: [], slots: [] }
      add(`${piece}_${key}_${finish}`, group, `${range} ${title} in ${look.title}`, [...tags, key], make(s, f, o, s.like ?? key), o, kilos, s.rustic)
    }
  }
  const named = t => `${t[0].toUpperCase()}${t.slice(1)}`
  // The table with its chairs pushed in, bare and laid for a meal
  const fruit = { apple: props.apple_red.parts, green: props.apple_green.parts, orange: props.orange.parts, lemon: props.lemon.parts, banana: props.banana.parts }
  for (const [key, { finishes, title: range, ...s }] of Object.entries(RANGES)) for (const [finish, look] of Object.entries(finishes)) for (const [seats, set] of Object.entries({ ...DINING, feast: FEAST })) for (const laid of [false, true]) {
    if (set.feast && !FANTASY.includes(key)) continue
    const f = { board: look.wood, crown: look.wood, ...look }, o = { mounts: [], hinges: {}, slides: [], slots: [] }
    add(`dining_set_${seats}_${key}_${finish}${laid ? '_laid' : ''}`, 'dining', `${range} ${set.feast ? 'trestle table and two long benches' : `dining table and ${seats} chairs`} in ${look.title}${laid ? ', laid' : ''}`, ['dining_set', 'dining_room', key, laid && 'laid'], diningSet(s, f, o, s.like ?? key, set, fruit, laid), o, undefined, s.rustic)
  }
  for (const [colour, ware] of Object.entries(WARES)) {
    for (const [kind, title, tag] of [['plate_dinner', 'dinner plate', 'dinner_plate'], ['plate_side', 'side plate', 'dinner_plate'], ['bowl_soup', 'soup bowl', 'bowl'], ['bowl_serving', 'serving bowl', 'bowl']]) add(`${kind}_${colour}`, 'tableware', `${named(title)} in ${colour}`, [tag], dish(ware, kind))
    if (colour !== 'wood') add(`cup_saucer_${colour}`, 'tableware', `Cup and saucer in ${colour}`, ['cup'], cup(ware)), add(`teapot_${colour}`, 'tableware', `Teapot in ${colour}`, ['teapot'], teapot(ware)), add(`jug_${colour}`, 'tableware', `Jug in ${colour}`, ['tankard'], jug(ware))
    add(`fruit_bowl_${colour}`, 'tableware', `Bowl of fruit in ${colour}`, ['centrepiece', 'bowl'], fruitBowl(ware, fruit))
    for (const [style, laid] of Object.entries(SETTINGS)) if ((colour === 'wood') === (style === 'feast') || (style === 'feast' && colour === 'clay')) add(`place_setting_${style}_${colour}`, 'tableware', `${named(style)} place setting in ${colour}`, ['place_setting'], laid(ware, style === 'feast' ? METALS.pewter : METALS.steel, 'linen_white'))
  }
  for (const colour of ['white', 'blue']) add(`place_setting_formal_${colour}_brass`, 'tableware', `Formal place setting in ${colour} with brass`, ['place_setting'], SETTINGS.formal(WARES[colour], METALS.brass, 'linen_damask_ivory'))
  for (const [stuff, texture] of Object.entries({ wood: WARES.wood, pewter: METALS.pewter })) add(`tankard_${stuff}`, 'tableware', `Tankard in ${stuff}`, ['tankard'], tankard(texture))
  for (const [stuff, texture] of Object.entries({ pewter: METALS.pewter, brass: METALS.brass })) add(`goblet_${stuff}`, 'tableware', `Goblet in ${stuff}`, ['tankard'], goblet(texture))
  for (const pelt of ['bear', 'wolf', 'deer', 'sheep']) add(`rug_pelt_${pelt}`, 'furnishing', `${named(pelt)} pelt as a rug`, ['hide_rug'], [box(`pelt_${pelt}`, [0.8, 0.025, 1.3], [0, 0, 0], { taper: [0.8, 0.9] }), each(corners(0.42, 0.5), ([x, z]) => box(`pelt_${pelt}`, [0.3, 0.02, 0.22], [x, 0, z], { turn: [0, Math.sign(x * z) * 35, 0] })), box(`pelt_${pelt}`, [0.26, 0.03, 0.3], [0, 0, -0.74], { taper: [0.7, 0.7] })])
  for (const kind of GLASS) add(`glass_${kind}`, 'tableware', kind === 'carafe' ? 'Glass carafe' : `${named(kind)} glass`, ['drinking_glass'], glass(kind))
  for (const [metal, stuff] of Object.entries(METALS)) {
    for (const kind of ['knife', 'fork', 'spoon']) add(`table_${kind}_${metal}`, 'tableware', `Table ${kind} in ${metal}`, ['cutlery'], cutlery(kind, stuff))
    add(`tea_spoon_${metal}`, 'tableware', `Teaspoon in ${metal}`, ['cutlery'], cutlery('spoon', stuff, [0, 0, 0], 0.7))
  }
  for (const cloth of ['linen_white', 'linen_oat', 'linen_grey', 'linen_sage', 'linen_navy', 'linen_damask_ivory']) add(`napkin_${cloth.slice(6)}`, 'tableware', `Napkin in ${said(cloth)}`, ['napkin'], napkin(cloth))
  for (const cloth of ['cane_weave', 'linen_grey', 'linen_navy', 'wool_herringbone_grey']) add(`placemat_${cloth.replace(/^(linen|wool)_/, '')}`, 'tableware', `Placemat in ${said(cloth).replace('_', ' ')}`, ['placemat'], placemat(cloth))
  for (const lit of [false, true]) {
    const end = lit ? '_lit' : '', say = lit ? ', lit' : '', tags = ['candle', lit && 'lit']
    for (const [size, shape] of Object.entries({ small: [0.03, 0.08], tall: [0.035, 0.16] })) add(`candle_pillar_${size}${end}`, 'tableware', `${named(size)} pillar candle${say}`, tags, candle(shape, [0, 0, 0], lit))
    for (const [stuff, texture] of Object.entries({ ...METALS, iron: 'iron_wrought', walnut: 'wood_walnut_satin' })) add(`candlestick_${stuff}${end}`, 'tableware', `Candlestick in ${stuff}${say}`, tags, candlestick(texture, 0.16, [0, 0, 0], lit))
    for (const [stuff, texture] of Object.entries(METALS)) add(`candelabra_${stuff}${end}`, 'tableware', `Candelabra in ${stuff}${say}`, tags, candelabra(texture, lit))
    add(`tealight${end}`, 'tableware', `Tealight in a glass${say}`, tags, tealight(lit))
  }
  // Cloths lie from the top of the table they are for, and hang as cloth does: scripts/lib/bedding.js drapes them
  for (const [seats, { size: [w, d] }] of Object.entries(DINING)) {
    for (const cloth of ['linen_white', 'linen_oat', 'linen_sage', 'linen_damask_ivory', 'linen_damask_slate', 'cotton_check_red', 'cotton_check_blue']) props[`tablecloth_${cloth.replace(/^(linen|cotton)_/, '')}_${seats}`] = { group: 'tableware', title: `Tablecloth in ${said(cloth)} for a table of ${seats}`, tags: ['tablecloth'], kilos: +((w + 0.48) * (d + 0.48) * 0.22).toPrecision(2), parts: [{ shape: 'cover', cover: 'tablecloth', size: [w, d], hang: 0.24, seed: w * 10, texture: cloth, at: [0, 0, 0] }] }
    for (const cloth of ['linen_grey', 'linen_navy', 'linen_sage', 'wool_herringbone_camel', 'velvet_plum']) props[`table_runner_${cloth.replace(/^(linen|wool|velvet)_/, '')}_${seats}`] = { group: 'tableware', title: `Table runner in ${said(cloth)} for a table of ${seats}`, tags: ['table_runner'], kilos: +((w + 0.4) * 0.36 * 0.3).toPrecision(2), parts: [{ shape: 'cover', cover: 'tablecloth', size: [w, d], hang: 0.2, foot: (0.36 - d) / 2, seed: w * 7, texture: cloth, at: [0, 0, 0] }] }
  }
  for (const cloth of CLOTHS) add(`cushion_${cloth}`, 'furnishing', `Cushion in ${said(cloth)}`, ['cushion'], plump(cloth, [0.45, 0.45, 0.15], [0, 0, 0]))
  for (const cloth of CLOTHS.filter(c => c.startsWith('wool'))) add(`throw_${cloth.slice(5)}`, 'furnishing', `Folded throw in ${said(cloth)}`, ['throw'], [pad(cloth, [0.42, 0.035, 0.3], [0, 0, 0]), pad(cloth, [0.41, 0.03, 0.29], [0, 0.035, 0.004]), pad(cloth, [0.4, 0.025, 0.28], [0, 0.065, 0])])
  for (const [rug, how] of Object.entries(RUGS)) for (const [size, [w, d]] of Object.entries(SIZES)) add(`rug_${rug}_${size}`, 'furnishing', `${size[0].toUpperCase()}${size.slice(1)} ${how} rug`, ['rug'], box(`wool_rug_${rug}`, [w, rug === 'shag' ? 0.03 : 0.012, d], [0, 0, 0]))
  for (const [shape, profile] of Object.entries(VASES)) for (const glaze of ['enamel_white', 'ceramic_celadon', 'ceramic_blue', 'pot_clay']) add(`vase_${shape}_${glaze.split('_')[1]}`, 'furnishing', `${shape[0].toUpperCase()}${shape.slice(1)} vase in ${glaze.split('_')[1]}`, ['vase'], lathe(glaze, profile, [0, 0, 0], { sides: 14, double: true }))
  for (const [size, [r, h]] of Object.entries({ small: [0.15, 0.2], large: [0.22, 0.34] })) add(`basket_${size}`, 'furnishing', `${size[0].toUpperCase()}${size.slice(1)} wicker basket`, ['basket'], [tube('wicker', r * 0.85, h, [0, 0, 0], { top: r, open: 'top', double: true, sides: 14, tile: TILE })])
  // Bedding goes in the slots of a bed, which are measured from the top of its mattress, and each piece comes in every state.
  // A cover is laid by scripts/lib/bedding.js over whoever is under it, so these are how it lies on an empty bed
  const BEDS = { single: 0.9, double: 1.4, king: 1.6 }, FILL = { duvet: ['linen_white', 'linen_grey', 'linen_sage', 'linen_blush', 'cotton_check_blue'], quilt: ['linen_navy', 'linen_oat', 'cotton_check_red'], blanket: ['wool_charcoal', 'wool_mustard', 'wool_sage'] }, GSM = { duvet: 1.1, quilt: 0.7, blanket: 0.55 }
  for (const [cover, cloths] of Object.entries(FILL)) for (const [bed, w] of Object.entries(BEDS)) for (const cloth of cloths) for (const [i, state] of STATES.entries()) {
    props[`${cover}_${bed}_${cloth}_${state}`] = { group: 'bedding', title: `${bed[0].toUpperCase()}${bed.slice(1)} ${cover} in ${said(cloth)}, ${state}`, tags: tagged([cover, state === 'made' ? 'tidy' : 'slept_in']), kilos: +((w + 0.44) * 2 * GSM[cover]).toPrecision(2), parts: [{ shape: 'cover', cover, size: [w, 2], state, seed: i * 7 + w * 10, texture: cloth, at: [0, 0, 0] }] }
  }
  for (const cloth of ['linen_white', 'linen_grey', 'linen_sage', 'linen_blush', 'linen_navy', 'cotton_ticking']) for (const kind of Object.keys(PILLOWS)) props[`pillow_${cloth}_${kind}`] = { group: 'bedding', title: `Pillow in ${said(cloth)}, ${kind}`, tags: tagged(['pillow', kind === 'plump' ? 'tidy' : kind === 'dented' ? 'slept_in' : null]), kilos: 0.9, parts: [{ shape: 'cover', pillow: kind, size: [0.66, 0.42], texture: cloth, at: [0, 0, 0] }] }
  return handoff
}
