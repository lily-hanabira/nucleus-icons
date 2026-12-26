// Two seasons of the same grove. Pins use metres in the tangent plane, +Z out.
import { ball, limb } from './shapes.js'

const oak = { metal: 'gold_hammered', gem: 'gem_emerald', shell: 'leather', leaf: 'satin_emerald', cloth: 'velvet_green', hide: 'leather_black' }
const moon = { metal: 'silver_engraved', gem: 'gem_amethyst', shell: 'wool_navy', leaf: 'crepe_ivory', cloth: 'satin_violet', hide: 'leather_black' }
const pair = make => [-1, 1].flatMap(make)
const bead = (t, at, r) => ball(t, r, at, { sides: 8, rings: 5, tile: 0.06 })
const twig = (t, a, b, r, tip) => limb(t, a, b, r, tip, { sides: 6, tile: 0.12 })

// Taper at both ends, with a bright midrib. Angles run from the stem towards the tip.
function leaf(t, vein, base, angle, length, width) {
  const x = Math.sin(angle), y = Math.cos(angle)
  const point = (v, z = 0) => [base[0] + x * v, base[1] + y * v, base[2] + z]
  const mid = point(length * 0.43)
  return [
    twig(t, base, mid, 0.001, width),
    twig(t, mid, point(length), width, 0.0005),
    twig(vein, point(0, 0.001), point(length * 0.43, width), 0.0015, 0.001),
    twig(vein, point(length * 0.43, width), point(length, 0.001), 0.001, 0.0004),
  ]
}

function rack(s) {
  const p = (x, y, z) => [s * x, y, z]
  const a = p(0.06, 0.012, -0.01), b = p(0.128, 0.09, -0.038)
  const c = p(0.206, 0.122, -0.068), d = p(0.24, 0.19, -0.08)
  return [
    twig('bark_oak', p(0, 0, 0), a, 0.014, 0.019),
    twig('bark_oak', a, b, 0.019, 0.014),
    twig('bark_oak', b, c, 0.015, 0.01),
    twig('bark_oak', c, d, 0.011, 0.001),
    twig('bark_oak', b, p(0.11, 0.21, -0.045), 0.012, 0.001),
    twig('bark_oak', c, p(0.177, 0.227, -0.07), 0.008, 0.001),
    twig('bark_oak', a, p(0.186, 0.036, -0.07), 0.01, 0.001),
    leaf(oak.leaf, oak.metal, b, s * 1.04, 0.072, 0.014),
    leaf(oak.leaf, oak.metal, a, s * 0.15, 0.087, 0.016),
    bead('gem_ruby', p(0.125, 0.09, -0.022), 0.011),
    bead(oak.metal, p(0.207, 0.124, -0.066), 0.012),
  ]
}

// A crescent with an open centre and a suspended violet seed.
function crescent() {
  const point = a => [Math.sin(a) * 0.109, 0.133 - Math.cos(a) * 0.109, -0.023]
  const radius = a => 0.002 + 0.016 * (1 - a / 2.48)
  return [
    ...pair(s => Array.from({ length: 10 }, (_, i) => {
      const a = i * 0.248, b = a + 0.248
      return twig(moon.metal, point(s * a), point(s * b), radius(a), radius(b) + 0.001)
    })),
    twig(moon.metal, [0, 0, 0], [0, 0.115, -0.022], 0.007, 0.002),
    leaf(moon.gem, moon.metal, [0, 0.092, -0.022], 0, 0.09, 0.022),
    ...pair(s => [
      leaf(moon.leaf, moon.metal, [0, 0, 0], s * 1.19, 0.109, 0.013),
      leaf(moon.cloth, moon.metal, [s * 0.07, 0.026, -0.012], s * 0.87, 0.125, 0.015),
      bead(moon.gem, [s * 0.078, 0.029, 0], 0.012),
    ]),
  ]
}

function spray(p) {
  return [
    ...[-2, -1, 0, 1, 2].map(i => leaf(i % 2 ? p.cloth : p.leaf, p.metal, [0, 0, 0.006], i * 0.54, 0.082 - Math.abs(i) * 0.011, 0.012)),
    bead(p.metal, [0, 0, 0.01], 0.017),
    bead(p.gem, [0, 0, 0.022], 0.012),
  ]
}

// The oak carries a branching seedling, the moon a falling star.
function clasp(p) {
  const count = p === oak ? 7 : 8
  const rays = Array.from({ length: count }, (_, i) => {
    const a = i * Math.PI * 2 / count
    return leaf(i % 2 ? p.metal : p.leaf, p.metal, [0, 0, 0.008], a, i % 2 ? 0.039 : 0.053, 0.008)
  })
  return [...rays, bead(p.metal, [0, 0, 0.015], 0.025), bead(p.gem, [0, 0, 0.026], 0.021)]
}

// The grip is at the origin. Both heads face out along +Z on the upright hand mount.
function staff(p) {
  const night = p === moon, timber = night ? 'bark_birch' : 'bark_oak'
  const ring = (y, r = 0.023, h = 0.016) => twig(p.metal, [0, y - h / 2, 0], [0, y + h / 2, 0], r, r)
  const head = night ? [
    ...pair(s => Array.from({ length: 12 }, (_, i) => {
      const arc = j => [s * 0.138 * Math.sin(j * 0.21), 0.79 - 0.147 * Math.cos(j * 0.21), 0]
      return twig(p.metal, arc(i), arc(i + 1), 0.022 - i * 0.0016, 0.022 - (i + 1) * 0.0016)
    })),
    ...pair(s => [
      leaf(p.leaf, p.metal, [0, 0.608, 0], s * 1.05, 0.145, 0.019),
      leaf(p.cloth, p.metal, [0, 0.58, 0], s * 1.41, 0.094, 0.013),
      twig(p.metal, [s * 0.114, 0.662, 0], [s * 0.114, 0.54, 0], 0.002, 0.002),
      leaf(p.gem, p.metal, [s * 0.114, 0.502, 0], 0, 0.056, 0.013),
    ]),
    twig(p.metal, [0, 0.65, 0], [0, 0.77, 0], 0.006, 0.002),
    leaf(p.gem, p.metal, [0, 0.704, 0], 0, 0.188, 0.052),
    ...pair(s => [twig(p.metal, [0, 0.785, 0], [s * 0.081, 0.785, 0], 0.013, 0.001)]),
  ] : [
    ...pair(s => {
      const a = [s * 0.094, 0.729, 0], b = [s * 0.143, 0.795, -0.02]
      return [
        twig(timber, [0, 0.59, 0], a, 0.027, 0.019),
        twig(timber, a, b, 0.02, 0.014),
        twig(timber, b, [s * 0.182, 0.895, 0], 0.015, 0.001),
        twig(timber, a, [s * 0.07, 0.925, -0.014], 0.015, 0.001),
        twig(p.metal, b, [s * 0.12, 0.86, 0], 0.009, 0.001),
        leaf(p.leaf, p.metal, [0, 0.565, 0], s * 1.2, 0.136, 0.024),
        leaf(p.cloth, p.metal, a, s * 1.56, 0.088, 0.017),
        bead('gem_ruby', [s * 0.09, 0.726, 0.021], 0.014),
        bead(p.metal, b, 0.019),
      ]
    }),
    twig(p.metal, [0, 0.62, 0], [0, 0.78, 0], 0.013, 0.005),
    leaf(p.gem, p.metal, [0, 0.667, 0], 0, 0.195, 0.06),
  ]
  return [
    twig(timber, [0, -0.96, 0], [0, 0.646, 0], 0.013, 0.021),
    twig(p.hide, [0, -0.13, 0], [0, 0.13, 0], 0.019, 0.019),
    twig(p.metal, [0, -1.02, 0], [0, -0.935, 0], 0.005, 0.019),
    ...[-0.915, -0.13, 0.13, 0.46, 0.54].map(y => ring(y)),
    ...[-0.86, -0.18, 0.18, 0.415].map(y => ring(y, 0.02, 0.009)),
    ...[-0.83, 0.21].map(y => twig(p.cloth, [0, y, 0], [0, y + 0.17, 0], 0.02, 0.02)),
    ...[-0.83, -0.66, 0.21, 0.38].map(y => ring(y, 0.022, 0.012)),
    ...pair(s => [
      leaf(p.leaf, p.metal, [0, 0.46, 0.015], s * 0.42, 0.084, 0.011),
      leaf(p.metal, p.metal, [0, -0.915, 0], s * 0.36, 0.065, 0.008),
    ]),
    ring(0.584, 0.033, 0.045), bead(p.gem, [0, 0.582, 0.025], 0.019),
    ...head,
  ]
}

export const druidStaves = {
  staff_oakwarden: { mount: 'upright_r', hits: [{ from: [0, 0.62, 0], to: [0, 0.85, 0], r: 0.065, way: 'blunt', area: 600 }], hold: { kind: 'power', r: 0.019 }, parts: () => staff(oak) },
  staff_moonbloom: { mount: 'upright_r', hits: [{ from: [0, 0.62, 0], to: [0, 0.85, 0], r: 0.065, way: 'blunt', area: 600 }], hold: { kind: 'power', r: 0.019 }, parts: () => staff(moon) },
}

export const druidPins = {
  oak_clasp: () => clasp(oak),
  moon_clasp: () => clasp(moon),
  stag_crown: () => pair(rack),
  moon_crown: crescent,
  oak_spray: () => spray(oak),
  moon_spray: () => spray(moon),
}

// Reuse the armoury's fitted foundations, including its body-specific belt and hand patterns.
export function druidSets({ ranger, mage, belt, bound, lames, VEST }) {
  function make(p) {
    const night = p === moon, trim = bound(p.metal, 0.0055, 0.0012)
    const sprayPin = night ? 'moon_spray' : 'oak_spray'
    const pin = (at, where, size = 1) => ({ pin: sprayPin, at, where, size })
    const braid = cord => ({ at: 'trunk', cord, texture: p.metal, r: 0.003, steps: 18 })
    const drape = { panel: p.leaf, border: p.metal, lobes: night ? 2 : 8, scallop: night ? 0.31 : 0.21 }
    return {
      crown: { ...mage.circlet, on: [
        { ...mage.circlet.on[0], texture: p.metal },
        { pin: night ? 'moon_crown' : 'stag_crown', at: 'head', where: [0, 0.174] },
        pin('head', [0, 0.168], 0.77),
      ] },
      pendant: { slot: 'neck', kind: 'jewel', on: [
        { ...ranger.amulet.on[0], texture: p.metal }, { pin: night ? 'moon_clasp' : 'oak_clasp', at: 'trunk', where: [0, 0.331], size: 1.05 },
      ] },
      mantle: { slot: 'shoulders', kind: 'leather', on: [
        // Lay the textile before the articulated plates so the arm can swing over it.
        { ...mage.mantle.on[0], at: 'trunk', texture: night ? p.shell : 'felt_green', clear: 0.006, thick: 0.003, taut: 13,
          low: [[0, 0.36], [27, 0.397], [55, 0.376], [95, 0.391], [145, 0.293], [180, 0.254]],
          high: [[0, 0.453], [40, 0.481], [85, 0.484], [180, 0.5]],
          // Paired folds grow out from the collar and flare over the shoulder blades.
          swell: [[23, 0.48, 12, 0.68, 0.006], [54, 0.34, 15, 0.65, 0.008],
            [121, 0.24, 17, 0.68, 0.009], [158, 0.33, 12, 0.68, 0.007]],
          flare: [[0, 0.005], [0.42, 0], [1, 0]], lip: trim },
        ...pair(s => [pin('trunk', [s * 26, 0.416], 0.88), pin('trunk', [s * 55, 0.386], 0.71)]),
        ...lames(3, { at: 'shoulder', texture: night ? p.cloth : 'bark_oak', low: 0.055, high: [[0, 0.56], [45, 0.4], [95, 0.28]], arc: 186, cols: 20, clear: 0.004, step: 0.0025, over: 0.42, open: 0.0016, tile: 0.18, lip: trim }),
        { ...ranger.spaulders.on[2], at: 'shoulder', taut: 28, texture: p.leaf, lip: trim, low: [[0, -0.16], [95, -0.05]], high: [[0, 0.19], [95, 0.105]], arc: 182, clear: 0.004, off: 0.008, give: 0.012 },
        pin('shoulder', [0, 0.02], 0.88),
      ] },
      cuirass: { slot: 'chest', kind: 'leather', drape, wear: {
        top: p.cloth, sleeve: p.cloth, sleeves: 'long', skirt: (night ? 'midi:' : 'a_line:') + p.cloth,
        hem: night ? 0.6 : 0.41, shorts: 'long',
      }, on: [
        { ...ranger.jerkin.on[1], high: VEST, texture: p.shell, lip: trim, taut: 16,
          // Ease across the rib cage while leaving room for the articulated belt.
          clear: 0.006, swell: [[24, 0.64, 29, 0.32, 0.006], [63, 0.25, 18, 0.18, 0.003]],
          flare: [[0, 0.004], [0.23, 0], [1, 0]] },
        braid([[0, 0.11], [0, 0.22], [0, 0.35]]),
        ...pair(s => [0.14, 0.21, 0.28].map(v => braid([[0, v], [s * 20, v + 0.032], [s * 37, v + 0.09]]))),
      ] },
      bracers: { slot: 'wrists', kind: 'leather', on: [
        { ...ranger.bracers.on[0], texture: night ? p.shell : 'bark_oak', lip: trim },
        pin('arm', [0, 1.61], 0.81),
      ] },
      gloves: { ...ranger.gloves, wear: { gloves: p.hide }, on: [
        { ...ranger.gloves.on[0], texture: p.leaf, lip: trim },
        { ...ranger.gloves.on[1], texture: p.hide },
      ] },
      girdle: { slot: 'waist', kind: 'leather', on: [
        belt(p.hide, { lip: trim }),
        { pin: night ? 'moon_clasp' : 'oak_clasp', onto: 'belt', where: [0, 0.5], size: 0.89 },
        ...pair(s => [{ pin: 'gem', tint: p.gem, onto: 'belt', where: [s * 37, 0.5], size: 0.72 }]),
      ] },
      leggings: { slot: 'legs', kind: 'leather', kneeClearance: 0.034, thighClearance: 0.021, wear: { legs: p.hide, shorts: 'long' }, on: [
        { ...ranger.leggings.on[1], texture: night ? p.shell : 'bark_oak', lip: trim },
        pin('leg', [0, 1.02], 0.86),
      ] },
      boots: { slot: 'feet', kind: 'leather', wear: { feet: p.hide }, on: [
        { ...ranger.boots.on[0], texture: p.hide, lip: trim },
        { ...ranger.boots.on[1], texture: p.leaf, lip: trim },
        { pin: 'stud', tint: p.metal, at: 'leg', where: [0, 1.36], size: 1.45 },
      ] },
    }
  }
  return { oakwarden: make(oak), moonbloom: make(moon) }
}
