// Animals on four legs. Each is one skin over its bones, from flesh in mesh.js, with eyes, ears and hair set into it
import { range } from '../pixels.mjs'
import { ball, box, lathe } from '../prop-lib.mjs'
import { onSkin } from '../../scripts/lib/flesh.js'
import { restOf } from '../../scripts/lib/rig.js'
import { add, mix, sub, times, unit } from '../../scripts/lib/bones.js'
import { tail } from '../../scripts/lib/hair.js'
import { limb } from '../../scripts/lib/shapes.js'

const LEGS = ['fr', 'fl', 'br', 'bl'], both = fn => [-1, 1].map(fn)
export const blob = (bone, from, to, r0, r1 = r0, extra) => ({ from, to, r: [r0, r1], ...(bone && { bone }), ...extra })
// The same on both sides
export const paired = (bone, [x, y, z], [x1, y1, z1], r0, r1, extra) => both(s => blob(bone, [s * x, y, z], [s * x1, y1, z1], r0, r1, extra))
const round = { fit: 'face' }, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const tipped = (v, [ax, ay, az]) => {
  const spun = (a, b, t) => [a * Math.cos(t / 57.3) - b * Math.sin(t / 57.3), a * Math.sin(t / 57.3) + b * Math.cos(t / 57.3)], [x1, y1] = spun(v[0], v[1], az), [y, z1] = spun(y1, v[2], ax), [z, x] = spun(z1, x1, ay)
  return [x, y, z]
}
// A pair of eyes, each in a socket of its own. The socket is cut out of the skin, the eyeball sits in it, and two lids
// close over the eyeball from above and below, with their dark edges showing. front is the spot as [x, y] seen from ahead
// and side as [y, z] seen from the side, yaw how far it looks outward, over and under how far the lids are open, and
// slant how much higher the outer corner is. bare leaves the lids out, as on a fish
export const eyed = (skin, { texture, bare, lid = skin.texture, r, front, side, yaw = 25, pitch = 0, over = 30, under = 26, slant = 8, deep = 0.75, dig = 0.6, wide = 1.7, edge = 'leather_black', bone = 'head' }) => {
  const hollows = [], parts = both(s => {
    const spot = front ? onSkin(skin, [s * front[0], front[1], 9], [0, 0, -1]).at : onSkin(skin, [s * 9, ...side], [-s, 0, 0]).at, look = tipped([0, 0, 1], [pitch, s * yaw, 0]), middle = sub(spot, times(look, r * deep)), pit = add(spot, times(look, r * (wide - dig)))
    hollows.push(blob(bone, pit, pit, r * wide, r * wide, { hollow: true, soft: r * 0.9 }))
    const shell = (texture, k, open, part, extra) => {
      const turn = [pitch + open, s * yaw, s * slant], R = r * k
      return { ...ball(texture, R, [0, 0, 0], { sides: 12, rings: part ? 5 : 8, tile: r * 8, ...part, ...extra }), at: sub(middle, tipped([0, R, 0], turn)), turn, ...(bone && { bone }) }
    }
    const up = { from: 0.5, to: 1 }, down = { from: 0, to: 0.5 }
    const eyeball = shell(texture, 1, 0, null, { ...round, arc: 180 })
    return bare ? [eyeball] : [eyeball, shell(edge, 1.05, -over + 7, up, { shadow: false }), shell(edge, 1.05, under - 5, down, { shadow: false }), shell(lid, 1.12, -over, up), shell(lid, 1.1, under, down)]
  }).flat()
  return { skin: { ...skin, blobs: [...skin.blobs, ...hollows] }, parts }
}
export const nose = (skin, texture, r, y, stretch = [1.2, 0.85, 0.8], x = 0) => ball(texture, r, sub(onSkin(skin, [x, y, 9], [0, 0, -1]).at, [0, 0, r * 0.25]), { bone: 'head', sides: 8, stretch, tile: 0.6 })
// The same thing at another size
const sized = (part, k) => (k === 1 ? part : part.shape === 'flesh' ? { ...part, cell: part.cell * k, soft: part.soft * k, ...(part.fine && { fine: Object.fromEntries(Object.entries(part.fine).map(([a, [x, y, n]]) => [a, [x * k, y * k, n]])) }), blobs: part.blobs.map(b => ({ ...b, from: times(b.from, k), to: times(b.to, k), r: b.r.map(v => v * k), ...(b.soft && { soft: b.soft * k }) })), lines: part.lines.map(l => ({ ...l, path: l.path.map(p => times(p, k)), tile: (l.tile ?? 0.4) * k })), ...(part.patches && { patches: part.patches.map(p => ({ ...p, at: times(p.at, k), size: p.size.map(v => v * k), ...(p.deep && { deep: p.deep.map(v => v * k) }), ...(p.within && { within: p.within.map(v => times(v, k)) }) })) }) } : { ...part, at: times(part.at, k), scale: k })
const shrunk = (rig, k) => Object.fromEntries(Object.entries(rig).map(([name, v]) => [name, ['hock', 'graze', 'kind', 'pose'].includes(name) ? v : Array.isArray(v) ? v.map(n => n * k) : v * k]))
// An ear is a small skin of its own, rooted in the head
const ear = (texture, cell, blobs, tile = 0.2) => both(s => ({ shape: 'flesh', texture, cell, soft: cell * 2, bone: 'head', blobs: blobs(s), lines: [{ path: [blobs(s)[0].from, blobs(s).at(-1).to], round: 1, tile }] }))
const pointed = (texture, inner, [x, y, z], [w, h, deep], { out = 0.25, back = 0.1 } = {}) => both(s => [
  lathe(texture, [[w, 0], [w * 0.86, h * 0.35], [w * 0.45, h * 0.75], [0, h]], [s * x, y, z], { sides: 8, tile: 0.2, stretch: [1, 1, deep], turn: [-back * 57, s * 18, -s * out * 57], bone: 'head' }),
  inner && lathe(inner, [[w * 0.66, 0], [w * 0.5, h * 0.35], [0, h * 0.82]], [s * x, y, z + w * deep * 0.5], { sides: 8, tile: 0.2, stretch: [1, 1, deep * 0.7], turn: [-back * 57, s * 18, -s * out * 57], bone: 'head' }),
])

export function beasts({ kind, prop, rigged }) {
  kind('animal')
  // body gets the rig at rest and gives the blobs from chest to tail. leg is how thick each bone starts, from the top down
  const beast = (name, { rig, coat, body, leg, hindleg = leg, paw, hoof, cell, soft, fine, spine, blade, tile = 0.4, round: turns = 3, patches = [], lines = {}, more = () => [], look, pose, size = 1 }) => {
    const own = { kind: 'beast', ...rig, ...(pose && { pose }) }, b = restOf(own), end = [own.tail, own.tip, own.end].map(([y, z]) => [0, y, z])
    const legs = LEGS.flatMap((n, i) => {
      const s = i % 2 ? 1 : -1, line = i + 1, t = i < 2 ? leg : hindleg, [hip, knee, hock, ankle] = ['thigh', 'shin', 'hock', 'paw'].map(k => b[`${k}_${n}`].at)
      return [
        // The shoulder blade, or the ham behind the thigh, gives a leg its breadth where it leaves the body
        ...(i < 2 ? [blob('body', [s * Math.abs(hip[0]) * 0.75, blade[0], blade[1]], [hip[0] * 0.8, hip[1] + t[0] * 0.35, hip[2] - t[0] * 0.55], blade[2], t[0] * 0.75, { flat: [0.5, 1, 1] }), blob(`thigh_${n}`, [hip[0] * 0.9, hip[1] + t[0] * 0.1, hip[2] - t[0] * 0.5], knee, t[0] * 0.66, t[1] * 1.1, { line, flat: [0.75, 1, 1] })]
          : [blob(`thigh_${n}`, [hip[0] * 0.85, hip[1], hip[2]], knee, t[0], t[1], { line, flat: [0.62, 1, 1] }), blob(`thigh_${n}`, [hip[0] * 0.85, hip[1] - t[0] * 0.1, hip[2] - t[0] * 0.75], mix3(knee, hock, 0.42), t[0] * 0.72, t[2] * 1.25, { line, flat: [0.62, 1, 1] })]),
        blob(`shin_${n}`, knee, hock, t[1] * 0.9, t[2], { line }), blob(`hock_${n}`, hock, ankle, t[2] * 0.95, t[3], { line }), ...(i > 1 ? [blob(`hock_${n}`, [hock[0], hock[1] + t[2] * 0.5, hock[2] - t[2] * 0.75], hock, t[2] * 0.5, t[2] * 0.5, { line, soft: soft * 0.5 })] : []),
        ...(hoof ? [blob(`paw_${n}`, ankle, [ankle[0], paw * 0.75, ankle[2] + paw * 0.35], t[3], paw, { line: 6, soft: soft * 0.3 })] : [-1, 0, 1].map(k => blob(`paw_${n}`, [ankle[0] + k * paw * 0.3, ankle[1] * 0.8, ankle[2]], [ankle[0] + k * paw * 0.62, paw * 0.55, ankle[2] + paw * (k ? 1.1 : 1.4)], t[3] * 0.8, paw * 0.55, { line, soft: soft * 0.35 }))),
      ]
    })
    const { skin, parts } = eyed({ shape: 'flesh', texture: coat, cell, soft, ...(fine && { fine }), blobs: [...body(own, b), ...legs].flat(9), lines: [
      { path: spine, tile, round: turns, ...lines.spine }, ...LEGS.map((n, i) => ({ path: ['thigh', 'shin', 'hock', 'paw'].map(k => b[`${k}_${n}`].at), tile, round: 1, ...lines.legs, ...(i > 1 && lines.hind) })),
      { path: end, tile, round: 1, ...lines.tail }, { path: [[0, own.foot, 0], [0, 0, 0]], tile: 0.2, round: 1, texture: hoof }, ...(lines.more ?? []),
    ], ...(patches.length && { patches }) }, look)
    rigged(name, shrunk(own, size), [skin, parts, more(skin, own)].flat(9).filter(Boolean).map(p => sized({ at: [0, 0, 0], ...p }, size)))
  }

  // ---- Dogs and foxes
  const dog = (name, { coat, size = 1, ears = 'flop', mark, patches = [], eye = 'dark', bushy = 1, build = 1, long = 1, thin = 1, collar = 'belt_leather', earCoat = coat, end = [0.4, -0.57], lines, pose, asleep, lid }) => {
    const rig = { w: 0.06, front: 0.128, back: -0.315, high: 0.385, hip: 0.43, set: [0.056, 0.075], foot: 0.045, hock: [0.17, 0.29], belly: 0.29, neck: [0.5, 0.2], head: [0.64, 0.325], jaw: [0.635, 0.375], tail: [0.485, -0.345], tip: [0.45, -0.46], end, graze: 62 }, snout = 0.4 + 0.066 * long
    beast(name, {
      rig, coat, size, pose, cell: 0.0165, soft: 0.055, fine: { z: [0.34, 0.6, 0.62], y: [0.59, 0.8, 0.75] }, tile: 0.34, blade: [0.49, 0.09, 0.05 * build], leg: [0.06 * build, 0.033 * build, 0.0235, 0.0205], hindleg: [0.092 * build, 0.046 * build, 0.0215, 0.0195], paw: 0.031, lines,
      spine: [[0, 0.63, 0.54], [0, 0.66, 0.36], [0, 0.48, 0.12], [0, 0.46, -0.36]],
      body: () => [
        blob('body', [0, 0.425, 0.085], [0, 0.42, -0.02], 0.112 * build, 0.12 * build, { flat: [0.8, 1, 1] }), blob('body', [0, 0.42, -0.02], [0, 0.452, -0.16], 0.118 * build, 0.08 * build, { flat: [0.82, 1, 1] }), blob('hind', [0, 0.452, -0.16], [0, 0.447, -0.29], 0.08 * build, 0.078 * build, { flat: [0.95, 1, 1] }), blob('body', [0, 0.5, 0.1], [0, 0.49, -0.1], 0.045, 0.045),
        blob('body', [0, 0.5, 0.135], [0, 0.375, 0.1], 0.066 * build, 0.066 * build), blob('neck', [0, 0.48, 0.115], [0, 0.6, 0.28], 0.088 * build, 0.069 * build, { flat: [0.78, 1, 1] }), blob('head', [0, 0.654, 0.312], [0, 0.666, 0.35], 0.069, 0.066, { soft: 0.04, flat: [1.02, 1, 1] }), paired('head', [0.034, 0.636, 0.335], [0.02, 0.625, 0.385], 0.041, 0.03 * thin, { soft: 0.03 }),
        blob('head', [0, 0.634, 0.385], [0, 0.629, snout], 0.0375 * thin, 0.031 * thin, { soft: 0.016, flat: [1.05, 0.92, 1] }), paired('head', [0.013, 0.617, 0.4], [0.013, 0.612, snout - 0.006], 0.0215 * thin, 0.0195 * thin, { soft: 0.012 }), paired('head', [0.023, 0.698, 0.38], [0.034, 0.693, 0.37], 0.0135, 0.0125, { soft: 0.02 }),
        blob('hind', [0, 0.475, -0.28], [0, ...rig.tail], 0.055, 0.03), blob('tail', [0, ...rig.tail], [0, ...rig.tip], 0.027, 0.0235 * bushy, { line: 5 }), blob('tip', [0, ...rig.tip], [0, mix(rig.tip[0], end[0], 0.5) - 0.01, mix(rig.tip[1], end[1], 0.5)], 0.0235 * bushy, 0.02 * bushy, { line: 5 }), blob('tip', [0, mix(rig.tip[0], end[0], 0.5) - 0.01, mix(rig.tip[1], end[1], 0.5)], [0, ...end], 0.02 * bushy, 0.0085, { line: 5 }),
      ],
      patches, look: { texture: `eye_${eye}`, lid, r: 0.0118, front: [0.031, 0.672], yaw: 27, over: 33, under: 27, slant: 6, ...(asleep && { over: -9, under: 24 }) },
      more: skin => [
        nose(skin, 'leather_black', 0.0145 * thin, 0.632, [1.2, 0.85, 0.55]),
        { shape: 'flesh', texture: mark ?? coat, cell: 0.011, soft: 0.02, bone: 'jaw', blobs: [blob(null, [0, 0.612, 0.345], [0, 0.594, snout - 0.014], 0.03 * thin, 0.0175 * thin, { flat: [1.1, 0.85, 1] })], lines: [{ path: [[0, 0.6, 0.5], [0, 0.6, 0.3]], round: 1, tile: 0.2 }] },
        ball('flesh_tongue', 0.015 * thin, [0, 0.606, snout - 0.05], { bone: 'jaw', sides: 8, tile: 0.2, stretch: [0.9, 0.35, 2.2] }),
        ears === 'flop' ? ear(earCoat, 0.0125, s => [blob(null, [s * 0.054, 0.705, 0.318], [s * 0.079, 0.676, 0.326], 0.02, 0.034, { flat: [0.4, 0.9, 1] }), blob(null, [s * 0.079, 0.676, 0.326], [s * 0.086, 0.612, 0.342], 0.036, 0.019, { flat: [0.32, 0.9, 1] })]) : pointed(earCoat, 'skin_rose', [0.044, 0.7, 0.315], [0.035, 0.092 * (ears === 'tall' ? 1.35 : 1), 0.5]),
        collar && { ...lathe(collar, [[0.063, 0], [0.072, 0.004], [0.072, 0.024], [0.063, 0.028]], [0, 0.563, 0.243], { turn: [42, 0, 0], stretch: [0.94 * build, 1, 1.02 * build], open: 'both', sides: 14, repeat: [3, 1] }), cling: true },
      ],
    })
  }
  // Markings. A bib covers the chest and throat, and socks the feet
  const sock = (coat, up, only = [1, 2, 3, 4]) => ({ texture: `${coat}@patch_low`, at: [0, up * 0.35, 0], size: [2, up * 1.9], lines: only }), under = (coat, y, tall, lines = [0]) => ({ texture: `${coat}@patch_low`, at: [0, y, 0], size: [2.4, tall], lines }), back = (coat, y, tall) => ({ texture: `${coat}@patch_high`, at: [0, y, 0], size: [2.4, tall], lines: [0] })
  const bib = coat => ({ texture: `${coat}@patch_round`, at: [0, 0.46, 0.3], size: [0.17, 0.32], way: 'z', deep: [0.16, 0.36] }), cheeks = coat => ({ texture: `${coat}@patch_round`, at: [0, 0.612, 0.4], size: [0.19, 0.105], way: 'z', deep: [0.365, 1] }), blaze = (coat, w = 0.06) => ({ texture: `${coat}@patch_stripe`, at: [0, 0.69, 0.4], size: [w, 0.14], way: 'z', deep: [0.3, 1] })
  dog('dog', { coat: 'pelt_golden', bushy: 1.15 })
  dog('dog_black', { coat: 'pelt_black', mark: 'pelt_golden', patches: [cheeks('pelt_golden'), sock('pelt_golden', 0.13), bib('pelt_golden')] })
  dog('dog_dalmatian', { coat: 'pelt_dalmatian', build: 0.94, collar: 'cotton_red', thin: 0.95 })
  dog('dog_collie', { coat: 'pelt_black', mark: 'pelt_white', ears: 'point', bushy: 1.6, end: [0.36, -0.58], patches: [cheeks('pelt_white'), blaze('pelt_white', 0.075), sock('pelt_white', 0.16), bib('pelt_white')] })
  dog('husky', { coat: 'pelt_wolf', mark: 'pelt_white', ears: 'point', eye: 'pale', build: 1.08, bushy: 2, end: [0.4, -0.62], earCoat: 'pelt_grey', patches: [under('pelt_white', 0.36, 0.2), cheeks('pelt_white'), sock('pelt_white', 0.26), bib('pelt_white')], pose: { move: 'sit_idle' } })
  dog('fox', { coat: 'pelt_fox', size: 0.74, mark: 'pelt_white', ears: 'tall', eye: 'gold', build: 0.82, bushy: 2.5, long: 1.15, thin: 0.78, collar: null, end: [0.33, -0.75], patches: [cheeks('pelt_white'), bib('pelt_white'), sock('pelt_black', 0.18)] })

  // ---- Cats
  const cat = (name, { coat, eye = 'cat_green', patches = [], earCoat = coat, nosy = 'skin_rose', asleep, lid }) => {
    const rig = { w: 0.032, front: 0.072, back: -0.2, high: 0.165, hip: 0.192, set: [0.03, 0.042], foot: 0.019, hock: [0.15, 0.31], belly: 0.118, neck: [0.215, 0.11], head: [0.268, 0.158], jaw: [0.262, 0.18], tail: [0.214, -0.216], tip: [0.2, -0.31], end: [0.265, -0.43], graze: 70 }, curl = [0, 0.208, -0.385]
    beast(`cat_${name}`, {
      rig, coat, patches, look: { texture: `eye_${eye}`, lid, r: 0.0097, deep: 0.85, front: [0.0195, 0.2785], yaw: 24, over: 46, under: 36, slant: 1, ...(asleep && { over: -9, under: 24 }) }, pose: { move: asleep ? 'sleep' : 'sit_idle' }, cell: 0.0088, soft: 0.03, fine: { z: [0.14, 0.3, 0.6], y: [0.24, 0.4, 0.65] }, tile: 0.17, blade: [0.212, 0.055, 0.023], leg: [0.029, 0.0165, 0.0128, 0.0115], hindleg: [0.046, 0.023, 0.0118, 0.0112], paw: 0.0165,
      spine: [[0, 0.268, 0.24], [0, 0.275, 0.16], [0, 0.205, 0.06], [0, 0.2, -0.22]],
      body: () => [
        blob('body', [0, 0.18, 0.052], [0, 0.178, -0.03], 0.052, 0.0585, { flat: [0.82, 1, 1] }), blob('body', [0, 0.178, -0.03], [0, 0.186, -0.11], 0.0585, 0.052, { flat: [0.86, 1, 1] }), blob('hind', [0, 0.186, -0.11], [0, 0.192, -0.185], 0.052, 0.044, { flat: [0.92, 1, 1] }),
        blob('body', [0, 0.205, 0.078], [0, 0.163, 0.066], 0.03, 0.032), blob('neck', [0, 0.202, 0.062], [0, 0.256, 0.138], 0.045, 0.035, { flat: [0.9, 1, 1] }),
        // A wedge: a low flat skull, cheekbones, a straight bridge down to the nose, and a small muzzle in front of the eyes
        blob('head', [0, 0.277, 0.148], [0, 0.278, 0.17], 0.037, 0.033, { flat: [1.12, 0.9, 1], soft: 0.02 }), paired('head', [0.023, 0.264, 0.16], [0.016, 0.26, 0.182], 0.0205, 0.0165, { soft: 0.016 }), blob('head', [0, 0.289, 0.182], [0, 0.266, 0.2125], 0.0135, 0.0075, { soft: 0.014 }),
        paired('head', [0.0065, 0.2575, 0.198], [0.0062, 0.2565, 0.2075], 0.0115, 0.0092, { soft: 0.009 }), paired('head', [0.013, 0.297, 0.186], [0.029, 0.294, 0.174], 0.0065, 0.005, { soft: 0.01 }),
        blob('hind', [0, 0.2, -0.19], [0, ...rig.tail], 0.032, 0.0165), blob('tail', [0, ...rig.tail], [0, ...rig.tip], 0.0155, 0.0125, { line: 5 }), blob('tip', [0, ...rig.tip], curl, 0.0125, 0.012, { line: 5 }), blob('tip', curl, [0, ...rig.end], 0.012, 0.0085, { line: 5 }),
      ],
      more: skin => [
        nose(skin, nosy, 0.0038, 0.2655, [1.25, 0.75, 0.55]), both(s => [[0, 0.2625], [0, 0.2575], [0.0035, 0.2545], [0.0085, 0.2535], [0.013, 0.2555]].map(([x, y]) => onSkin(skin, [s * x, y, 9], [0, 0, -1]).at).flatMap((p, i, all) => (i ? limb('leather_black', all[i - 1], p, 0.0007, 0.0007, { sides: 3, bone: 'head', shadow: false }) : []))), { shape: 'flesh', texture: patches[0]?.texture.split('@')[0] ?? coat, cell: 0.0055, soft: 0.01, bone: 'jaw', blobs: [blob(null, [0, 0.2475, 0.172], [0, 0.2465, 0.2], 0.0125, 0.0072)], lines: [{ path: [[0, 0.247, 0.22], [0, 0.247, 0.16]], round: 1, tile: 0.1 }] },
        pointed(earCoat, 'skin_rose', [0.0255, 0.289, 0.15], [0.0215, 0.053, 0.45], { out: 0.3 }), both(s => range(0, 3).map(i => limb('bone', [s * 0.013, 0.2585 - i * 0.002, 0.21], [s * 0.055, 0.265 - i * 0.008, 0.196], 0.0005, 0.0002, { sides: 3, bone: 'head', shadow: false }))),
      ],
    })
  }
  const bibbed = coat => [{ texture: `${coat}@patch_round`, at: [0, 0.2535, 0.21], size: [0.06, 0.038], way: 'z', deep: [0.185, 1] }, { texture: `${coat}@patch_round`, at: [0, 0.19, 0.12], size: [0.07, 0.14], way: 'z', deep: [0.08, 0.2] }, sock(coat, 0.05)]
  const CATS = {
    tabby: { coat: 'pelt_tabby', patches: bibbed('pelt_white').slice(0, 2) },
    ginger: { coat: 'pelt_ginger', eye: 'cat_gold', patches: bibbed('pelt_white') },
    black: { coat: 'pelt_black', eye: 'cat_gold', nosy: 'leather_black' },
  }
  for (const [name, o] of Object.entries(CATS)) cat(name, o)
  cat('calico', { coat: 'pelt_calico', patches: bibbed('pelt_white') })
  cat('siamese', { coat: 'pelt_siamese', eye: 'cat_blue', lid: 'pelt_brown', earCoat: 'pelt_brown', nosy: 'leather_black', patches: [{ texture: 'pelt_brown@patch_round', at: [0, 0.266, 0.2], size: [0.1, 0.09], way: 'z', deep: [0.17, 0.3] }, sock('pelt_brown', 0.07)] })

  // Asleep in a ring, the same skins with their eyes shut
  for (const name of ['tabby', 'ginger', 'black']) cat(`${name}_asleep`, { ...CATS[name], asleep: true })
  dog('dog_asleep', { coat: 'pelt_golden', bushy: 1.15, pose: { move: 'sleep' }, asleep: true })

  // ---- Cattle
  const cow = (name, { coat, horns = 1, face = 'skin_rose', patches = [], tuft = 'hair_black', fringe, shaggy }) => {
    const rig = { w: 0.15, front: 0.41, back: -0.7, high: 0.86, hip: 1.0, set: [0.11, 0.2], foot: 0.12, hock: [0.27, 0.4], belly: 0.56, neck: [1.0, 0.46], head: [1.27, 0.86], jaw: [1.2, 0.95], tail: [1.24, -0.82], tip: [0.95, -0.88], end: [0.6, -0.87], graze: 92 }
    beast(name, {
      rig, coat, patches, hoof: 'horn', cell: 0.044, soft: 0.14, fine: { z: [0.82, 1.5, 0.6], y: [1.12, 1.7, 0.75], x: [-0.2, 0.2, 0.75] }, tile: 1, round: 2, blade: [1.2, 0.36, 0.1], leg: [0.14, 0.082, 0.056, 0.048], hindleg: [0.2, 0.1, 0.056, 0.048], paw: 0.064,
      spine: [[0, 1.18, 1.25], [0, 1.32, 0.9], [0, 1.0, 0.4], [0, 1.0, -0.8]],
      body: () => [
        blob('body', [0, 0.95, 0.36], [0, 0.94, 0.0], 0.265, 0.335, { flat: [0.8, 1, 1] }), blob('body', [0, 0.94, 0.0], [0, 0.95, -0.28], 0.335, 0.31, { flat: [0.86, 1, 1] }), blob('hind', [0, 0.95, -0.28], [0, 1.02, -0.62], 0.31, 0.22, { flat: [0.9, 1, 1] }), paired('hind', [0.16, 1.17, -0.46], [0.08, 1.18, -0.74], 0.05, 0.055), blob('body', [0, 1.19, 0.36], [0, 1.185, -0.3], 0.09, 0.085), blob('hind', [0, 1.19, -0.3], [0, 1.2, -0.7], 0.085, 0.08),
        blob('neck', [0, 1.06, 0.4], [0, 1.2, 0.78], 0.2, 0.14, { flat: [0.62, 1, 1] }), blob('neck', [0, 0.86, 0.56], [0, 1.02, 0.76], 0.05, 0.045, { flat: [0.5, 1, 1] }), blob('head', [0, 1.33, 0.88], [0, 1.27, 0.99], 0.115, 0.098, { soft: 0.08, flat: [1, 1, 1] }), blob('head', [0, 1.25, 1.02], [0, 1.15, 1.2], 0.085, 0.07, { soft: 0.08 }), blob('head', [-0.018, 1.135, 1.215], [0.018, 1.135, 1.215], 0.072, 0.072, { soft: 0.05, flat: [1.12, 0.85, 0.85], line: 7 }),
        blob('hind', [0, 1.14, -0.72], [0, ...rig.tail], 0.1, 0.045), blob('tail', [0, ...rig.tail], [0, ...rig.tip], 0.04, 0.024, { line: 5 }), blob('tip', [0, ...rig.tip], [0, ...rig.end], 0.024, 0.02, { line: 5 }),
        blob('hind', [0, 0.7, -0.42], [0, 0.67, -0.5], 0.115, 0.11, { line: 8 }), ...(name === 'cow' ? both(s => [-0.4, -0.52].map(z => blob('hind', [s * 0.05, 0.59, z], [s * 0.055, 0.53, z], 0.022, 0.017, { line: 8, soft: 0.03 }))) : []),
      ],
      lines: { more: [{ path: [[0, 1.14, 1.3], [0, 1.14, 1.1]], round: 1, tile: 0.4, texture: face }, { path: [[0, 0.5, -0.4], [0, 0.8, -0.4]], round: 1, tile: 0.4, texture: 'hide_pig' }] },
      look: { texture: 'eye_dark', r: 0.027, side: [1.31, 0.985], yaw: 66, over: 30, under: 32, slant: -4, lid: name === 'cow' ? 'pelt_white' : coat },
      more: skin => [
        both(s => ball('leather_black', 0.014, onSkin(skin, [s * 0.04, 1.15, 2], [0, 0, -1]).at, { bone: 'head', sides: 6, rings: 4, stretch: [1, 1.3, 0.6] })),
        { shape: 'flesh', texture: coat, cell: 0.03, soft: 0.05, bone: 'jaw', blobs: [blob(null, [0, 1.18, 0.95], [0, 1.085, 1.17], 0.07, 0.045)], lines: [{ path: [[0, 1.1, 1.2], [0, 1.2, 0.9]], round: 1, tile: 0.6 }] },
        ear(coat, 0.028, s => [blob(null, [s * 0.09, 1.38, 0.86], [s * 0.2, 1.375, 0.83], 0.03, 0.052, { flat: [1, 0.85, 0.4] }), blob(null, [s * 0.2, 1.375, 0.83], [s * 0.27, 1.35, 0.83], 0.05, 0.016, { flat: [1, 0.85, 0.4] })], 0.6),
        both(s => range(0, 5).map(i => {
          const p = t => [s * (0.06 + Math.sin(t * 1.7) * 0.13 * horns), 1.43 + t * t * 0.14 * horns + (horns > 1 ? t * 0.02 : 0), 0.875 + t * 0.07 * horns], a = i / 5, b = (i + 1) / 5
          return limb('horn', p(a), p(b), mix(0.028, 0.005, a) * Math.sqrt(horns), mix(0.028, 0.005, b) * Math.sqrt(horns), { sides: 8, tile: 0.2, bone: 'head' })
        })),
        tail(tuft, [[0, rig.end[0] + 0.06, rig.end[1]], [0, rig.end[0] - 0.02, rig.end[1] - 0.005], [0, rig.end[0] - 0.15, rig.end[1]]], 0.03, { count: 6, width: 0.05, extra: { bone: 'tip', tile: 0.3 } }),
        // A long coat, hung in rows from the back down to the belly
        shaggy && both(s => range(0, 6).flatMap(row => range(0, 17).map(i => {
          const n = ((i * 7 + row * 3) % 10) / 10, z = 0.66 - (i + (row % 2) * 0.5) * 0.085 - n * 0.02, high = 1.28 - row * 0.1 + Math.max(0, z - 0.35) * 0.35 * (1 - row / 6), long = 0.2 + n * 0.07, spot = (y, dz) => [onSkin(skin, [s * 2, y, z + dz], [-s, 0, 0]).at].find(p => Math.abs(p[0]) < 0.6 && p[0] * s > 0.02)
          const path = [0, 0.45, 1].map(k => spot(high - long * k, -0.03 * k)), last = path.findLastIndex(Boolean)
          if (!path[0] || last < 1) return []
          const full = path.map((p, k) => p ?? [path[last][0], high - long * [0, 0.45, 1][k], z])
          return { shape: 'lock', texture: shaggy, tile: 0.35, middle: [0, high - 0.1, z], cling: true, out: [s, 0.2, 0], thick: 0.16, lay: [(i * 0.37) % 1, (row * 0.29) % 1], path: full.map(([x, y, pz], k) => [x + s * [0, 0.022, 0.03][k], y, pz, [0.07, 0.075, 0.014][k]]) }
        })).flat()),
        fringe && range(0, 26).map(i => {
          const a = (i / 25 - 0.5) * 2.2, n = (i * 7 % 10) / 10
          return { shape: 'lock', texture: shaggy, tile: 0.3, middle: [0, 1.3, 0.9], bone: 'head', path: [[Math.sin(a) * 0.05, 1.445, 0.88], [Math.sin(a) * 0.11, 1.42, 0.95 + Math.cos(a) * 0.02], [Math.sin(a) * 0.12, 1.33 - n * 0.03, 0.97 + Math.cos(a) * 0.05], [Math.sin(a) * 0.11, 1.24 - n * 0.05, 1.0 + Math.cos(a) * 0.06]].map((p, k) => [...p, [0.04, 0.05, 0.04, 0.01][k]]) }
        }),
      ],
    })
  }
  cow('cow', { coat: 'pelt_cow', patches: [{ texture: 'pelt_white@patch_stripe', at: [0, 1.28, 1.0], size: [0.22, 0.4], way: 'z', deep: [0.9, 2] }, sock('pelt_white', 0.5)] })
  cow('cow_brown', { coat: 'pelt_horse_chestnut', horns: 0.8, patches: [{ texture: 'pelt_white@patch_round', at: [0, 1.28, 1.0], size: [0.34, 0.46], way: 'z', deep: [0.9, 2] }, sock('pelt_white', 0.42)], tuft: 'hair_white' })
  cow('cow_highland', { coat: 'pelt_horse_chestnut', shaggy: 'pelt_highland', horns: 2, tuft: 'hair_auburn', fringe: true })

  // ---- Horses
  const horse = (name, { coat, hair = 'hair_black', patches = [], saddle, legs, muzzle = 'pelt_horse_black', feather }) => {
    const rig = { w: 0.125, front: 0.385, back: -0.74, high: 1.06, hip: 1.2, set: [0.125, 0.22], foot: 0.15, hock: [0.31, 0.42], belly: 0.86, neck: [1.32, 0.42], head: [1.8, 0.92], jaw: [1.7, 1.02], tail: [1.4, -0.84], tip: [1.12, -0.97], end: [0.6, -0.95], graze: 118, saddle: [1.5, 0.0], mouth: [1.44, 1.26] }, crest = t => [0, mix(1.92, 1.52, t), mix(0.84, 0.22, t ** 0.85)]
    beast(name, {
      rig, coat, hoof: 'horn', cell: 0.042, soft: 0.14, fine: { z: [0.82, 1.6, 0.62], y: [1.36, 2.2, 0.75], x: [-0.16, 0.16, 0.7] }, tile: 0.9, round: 3, blade: [1.42, 0.2, 0.1], leg: [0.145, 0.085, 0.052, 0.042], hindleg: [0.23, 0.115, 0.058, 0.043], paw: 0.058, lines: { legs: { texture: legs } },
      spine: [[0, 1.4, 1.36], [0, 1.8, 0.96], [0, 1.3, 0.35], [0, 1.22, -0.85]],
      patches: [{ texture: `${muzzle}@patch_round`, at: [0, 1.4, 1.3], size: [0.4, 0.28], way: 'z', deep: [1.12, 3] }, ...patches, ...(saddle ? [{ texture: `${saddle}@patch_cloth`, at: [0, 1.3, -0.04], size: [0.7, 0.56], lines: [0], within: [[-1, 1.0, -1], [1, 2, 1]] }, { texture: 'belt_leather@patch_round', at: [0, 1.22, 0.04], size: [0.36, 0.56], lines: [0] }] : [])],
      body: () => [
        blob('body', [0, 1.15, 0.27], [0, 1.135, 0.02], 0.245, 0.268, { flat: [0.82, 1, 1] }), blob('body', [0, 1.135, 0.02], [0, 1.18, -0.36], 0.268, 0.232, { flat: [0.86, 1, 1] }), blob('hind', [0, 1.18, -0.36], [0, 1.22, -0.6], 0.232, 0.22, { flat: [0.96, 1, 1] }), blob('hind', [0, 1.3, -0.5], [0, 1.27, -0.68], 0.17, 0.15), blob('body', [0, 1.44, 0.24], [0, 1.36, -0.02], 0.085, 0.07),
        blob('body', [0, 1.34, 0.4], [0, 1.08, 0.34], 0.15, 0.16), blob('neck', [0, 1.26, 0.31], [0, 1.5, 0.64], 0.22, 0.18, { flat: [0.52, 1, 1] }), blob('neck', [0, 1.5, 0.64], [0, 1.745, 0.84], 0.185, 0.125, { flat: [0.54, 1, 1] }),
        blob('head', [0, 1.775, 0.91], [0, 1.69, 1.01], 0.094, 0.1, { flat: [0.86, 1, 1], soft: 0.07 }), paired('head', [0.034, 1.67, 0.93], [0.034, 1.62, 0.99], 0.088, 0.07, { soft: 0.06, flat: [0.55, 1, 1] }), blob('head', [0, 1.665, 1.05], [0, 1.49, 1.215], 0.082, 0.06, { flat: [0.76, 1, 1], soft: 0.07 }), blob('head', [0, 1.445, 1.245], [0, 1.42, 1.262], 0.0585, 0.054, { soft: 0.05, flat: [0.95, 1, 1] }), paired('head', [0.06, 1.745, 0.995], [0.062, 1.715, 1.015], 0.03, 0.026, { soft: 0.045 }),
        blob('hind', [0, 1.34, -0.7], [0, ...rig.tail], 0.1, 0.05), blob('tail', [0, ...rig.tail], [0, 1.27, -0.93], 0.046, 0.034, { line: 5 }),
      ],
      look: { texture: 'eye_dark', r: 0.026, side: [1.715, 1.02], yaw: 70, over: 32, under: 30, slant: -8 },
      more: skin => {
        // Hair lies to the right of the neck, from the crest down
        const falls = (i, n, s) => {
          const t = (i + 0.5) / n, [, y, z] = crest(t), root = onSkin(skin, [0, y + 0.3, z - 0.1], unit([0, -1, 0.4])).at, long = 0.2 + Math.sin(t * 3.1) * 0.12 + ((i * 7) % 5) * 0.012 - (s > 0 ? 0.1 : 0), down = [0.25, 0.6, 1].map(k => {
            const way = [0, -long * k, 0.02 - k * 0.05 + 0.02 * k * k], p = add(root, way), side = onSkin(skin, [s * 0.5, p[1], p[2]], [-s, 0, 0]).at
            return [side[0] + s * (0.02 + 0.014 * k + (i % 3) * 0.004), p[1], p[2], 0.085 * (1.15 - k * 0.8)]
          })
          return { shape: 'lock', texture: hair, tile: 0.3, middle: [0, root[1] - 0.2, root[2] + 0.1], cling: true, out: [s, 0.35, 0], thick: 0.12, lay: [(i * 0.37) % 1, (i * 0.21) % 1], path: [[-s * 0.012, root[1] - 0.012, root[2], 0.06], [s * 0.014, root[1] + 0.014, root[2], 0.07], ...down] }
        }
        return [
          both(s => ball('leather_black', 0.013, onSkin(skin, [s * 0.03, 1.445, 2.2], [0, 0, -1]).at, { bone: 'head', sides: 6, rings: 4, stretch: [0.8, 1.4, 0.6] })),
          { shape: 'flesh', texture: muzzle, cell: 0.026, soft: 0.04, bone: 'jaw', blobs: [blob(null, [0, 1.585, 1.005], [0, 1.41, 1.19], 0.056, 0.037, { flat: [0.85, 1, 1] })], lines: [{ path: [[0, 1.33, 1.28], [0, 1.63, 0.97]], round: 1, tile: 0.4 }] },
          pointed(coat, null, [0.046, 1.845, 0.885], [0.032, 0.14, 0.6], { out: 0.12, back: -0.15 }), range(0, 76).map(i => falls(i, 76, i % 2 ? 1 : -1)),
          range(0, 7).map(i => ({ shape: 'lock', texture: hair, tile: 0.3, middle: [0, 1.75, 0.88], bone: 'head', lay: [i * 0.3, 0], path: [[(i - 3) * 0.008, 1.868, 0.885, 0.03], [(i - 3) * 0.014, 1.855, 0.965, 0.036], [(i - 3) * 0.017, 1.78, 1.04, 0.032], [(i - 3) * 0.013, 1.68 - (i % 3) * 0.02, 1.115, 0.008]] })),
          tail(hair, [[0, 1.4, -0.82], [0, 1.34, -0.93], [0, 1.08, -1.0], [0, 0.8, -0.99], [0, rig.end[0], -0.94]], 0.05, { count: 14, width: 0.075, swell: [0.75, 1, 1.15, 1, 0.5], extra: { tile: 0.4, follow: { axis: 'y', stops: [['tip', 0.95], ['tail', 1.25]] } } }),
          feather && LEGS.flatMap((n, i) => range(0, 9).map(k => {
            const a = k * 0.7, p = [(i % 2 ? 1 : -1) * rig.w, 0, i < 2 ? rig.front : rig.back]
            return { shape: 'lock', texture: feather, tile: 0.3, middle: [p[0], 0.1, p[2]], bone: `paw_${n}`, path: [[p[0] + Math.sin(a) * 0.035, 0.17, p[2] + Math.cos(a) * 0.035, 0.04], [p[0] + Math.sin(a) * 0.066, 0.1, p[2] + Math.cos(a) * 0.066, 0.05], [p[0] + Math.sin(a) * 0.09, 0.02, p[2] + Math.cos(a) * 0.09, 0.02]] }
          })),
          saddle && [
            { shape: 'flesh', texture: 'leather_brown', cell: 0.026, soft: 0.06, bone: 'body', blobs: [blob(null, [0, 1.455, 0.16], [0, 1.45, -0.16], 0.055, 0.06, { flat: [2.4, 0.75, 1] }), blob(null, [0, 1.5, 0.19], [0, 1.55, 0.21], 0.04, 0.022), blob(null, [-0.07, 1.52, -0.2], [0.07, 1.52, -0.2], 0.035, 0.035, { flat: [1, 1.2, 0.6] })], lines: [{ path: [[0, 1.4, 0.3], [0, 1.4, -0.3]], round: 2, tile: 0.3 }] },
            both(s => [{ ...limb('leather_black', [s * 0.23, 1.36, 0.05], [s * 0.275, 0.94, 0.07], 0.011, 0.011, { sides: 4 }), bone: 'body' }, box('iron_wrought', [0.1, 0.012, 0.1], [s * 0.275, 0.92, 0.07], { bone: 'body' }), limb('leather_black', [s * 0.08, 1.8, 0.89], [s * 0.066, 1.47, 1.19], 0.007, 0.007, { sides: 4, bone: 'head' }), { ...limb('leather_black', [s * 0.066, 1.47, 1.19], [s * 0.14, 1.48, 0.6], 0.006, 0.006, { sides: 4 }), follow: { axis: 'y', stops: [['head', 0.12], ['neck', 0.5]] } }, { ...limb('leather_black', [s * 0.14, 1.48, 0.6], [s * 0.05, 1.57, 0.2], 0.006, 0.006, { sides: 4 }), follow: { axis: 'y', stops: [['neck', 0.08], ['body', 0.34]] } }]),
          ],
        ]
      },
    })
  }
  const star = { texture: 'pelt_white@patch_round', at: [0, 1.73, 1.1], size: [0.08, 0.1], way: 'z', deep: [0.95, 2] }, stripe = w => ({ texture: 'pelt_white@patch_stripe', at: [0, 1.6, 1.2], size: [w, 0.4], way: 'z', deep: [0.98, 2] })
  horse('horse', { coat: 'pelt_horse_bay', saddle: 'wool_navy', patches: [star, sock('pelt_horse_black', 0.6)] })
  horse('horse_chestnut', { coat: 'pelt_horse_chestnut', hair: 'hair_auburn', muzzle: 'pelt_horse_chestnut', patches: [stripe(0.17), sock('pelt_white', 0.44, [1, 3, 4])] })
  horse('horse_black', { coat: 'pelt_horse_black', saddle: 'cotton_red', patches: [star] })
  horse('horse_palomino', { coat: 'pelt_horse_palomino', hair: 'hair_white', muzzle: 'pelt_horse_palomino', patches: [stripe(0.12), sock('pelt_white', 0.5)] })
  horse('horse_dapple', { coat: 'pelt_horse_dapple', hair: 'hair_grey', patches: [sock('pelt_horse_black', 0.5)] })
  horse('horse_pinto', { coat: 'pelt_horse_pinto', hair: 'hair_brown', muzzle: 'skin_rose', patches: [stripe(0.2), sock('pelt_white', 0.5)] })
  horse('horse_white', { coat: 'pelt_horse_white', hair: 'hair_white', muzzle: 'pelt_grey', saddle: 'cotton_red' })
  horse('horse_draught', { coat: 'pelt_horse_bay', feather: 'hair_white', patches: [stripe(0.24), sock('pelt_white', 0.75)] })

  // ---- Pigs, sheep and rats
  const hog = { w: 0.1, front: 0.215, back: -0.33, high: 0.33, hip: 0.38, set: [0.045, 0.07], foot: 0.055, hock: [0.18, 0.3], belly: 0.2, neck: [0.46, 0.3], head: [0.47, 0.42], jaw: [0.42, 0.48], tail: [0.5, -0.43], tip: [0.53, -0.46], end: [0.56, -0.5], graze: 34 }
  beast('pig', {
    rig: hog, coat: 'hide_pig', hoof: 'horn', cell: 0.024, soft: 0.08, fine: { z: [0.4, 0.8, 0.65] }, tile: 0.5, round: 3, blade: [0.46, 0.18, 0.08], leg: [0.085, 0.052, 0.036, 0.03], hindleg: [0.13, 0.062, 0.035, 0.03], paw: 0.032, spine: [[0, 0.4, 0.65], [0, 0.44, 0.3], [0, 0.42, -0.45]],
    body: () => [
      blob('body', [0, 0.41, 0.2], [0, 0.395, -0.05], 0.175, 0.2, { flat: [0.88, 1, 1] }), blob('hind', [0, 0.395, -0.08], [0, 0.42, -0.28], 0.198, 0.168, { flat: [0.9, 1, 1] }), blob('neck', [0, 0.42, 0.26], [0, 0.43, 0.4], 0.155, 0.125), blob('head', [0, 0.45, 0.42], [0, 0.42, 0.5], 0.115, 0.085, { soft: 0.06 }), blob('head', [0, 0.41, 0.52], [0, 0.39, 0.62], 0.06, 0.047, { soft: 0.05 }), blob('head', [0, 0.388, 0.625], [0, 0.386, 0.632], 0.048, 0.047, { soft: 0.015, flat: [1.1, 1, 0.5], line: 7 }), paired('head', [0.065, 0.4, 0.43], [0.05, 0.38, 0.5], 0.055, 0.04, { soft: 0.05 }),
    ],
    lines: { more: [{ path: [[0, 0.39, 0.7], [0, 0.39, 0.5]], round: 1, tile: 0.3, texture: 'skin_rose' }] },
    look: { texture: 'eye_dark', r: 0.0125, side: [0.475, 0.52], yaw: 55, over: 26, under: 24, slant: 4 },
    more: skin => [
      range(0, 9).map(i => {
        const p = k => [Math.sin(k * 1.1) * 0.02 * Math.min(1, k / 2), 0.475 + Math.cos(k * 1.1) * 0.02 * Math.min(1, k / 2) + k * 0.003, -0.41 - k * 0.012]
        return limb('hide_pig', p(i), p(i + 1), 0.0125 - i * 0.0008, 0.0117 - i * 0.0008, { sides: 6, tile: 0.2, bone: i < 4 ? 'tail' : 'tip' })
      }),
      both(s => ball('leather_black', 0.0095, onSkin(skin, [s * 0.019, 0.39, 2], [0, 0, -1]).at, { bone: 'head', sides: 6, rings: 4, stretch: [0.9, 1.4, 0.5] })),
      { shape: 'flesh', texture: 'hide_pig', cell: 0.018, soft: 0.03, bone: 'jaw', blobs: [blob(null, [0, 0.365, 0.48], [0, 0.342, 0.585], 0.042, 0.024)], lines: [{ path: [[0, 0.35, 0.6], [0, 0.35, 0.4]], round: 1, tile: 0.4 }] },
      ear('hide_pig', 0.018, s => [blob(null, [s * 0.065, 0.54, 0.43], [s * 0.092, 0.575, 0.47], 0.03, 0.048, { flat: [0.8, 1, 0.35] }), blob(null, [s * 0.092, 0.575, 0.47], [s * 0.1, 0.53, 0.54], 0.048, 0.012, { flat: [0.8, 0.5, 0.8] })]),
    ],
  })
  const sheep = (name, wool, dark) => beast(name, {
    rig: { w: 0.085, front: 0.18, back: -0.3, high: 0.4, hip: 0.45, set: [0.05, 0.075], foot: 0.05, hock: [0.22, 0.34], belly: 0.29, neck: [0.6, 0.29], head: [0.73, 0.4], jaw: [0.69, 0.44], tail: [0.58, -0.41], tip: [0.52, -0.45], end: [0.42, -0.45], graze: 88 }, coat: wool, hoof: 'leather_black', cell: 0.025, soft: 0.06, fine: { z: [0.36, 0.7, 0.6], y: [0.62, 0.9, 0.75] }, tile: 0.42, round: 4, blade: [0.5, 0.14, 0.06], leg: [0.055, 0.034, 0.0235, 0.0205], hindleg: [0.085, 0.042, 0.024, 0.0205], paw: 0.026, lines: { legs: { texture: dark } }, spine: [[0, 0.76, 0.52], [0, 0.68, 0.34], [0, 0.55, 0.12], [0, 0.54, -0.42]],
    // Fleece grows in clumps
    body: () => [
      blob('body', [0, 0.52, 0.17], [0, 0.51, -0.06], 0.17, 0.185, { flat: [0.9, 1, 1] }), blob('hind', [0, 0.51, -0.06], [0, 0.53, -0.26], 0.185, 0.17, { flat: [0.92, 1, 1] }), range(0, 46).map(i => {
        const z = 0.26 - (i / 45) * 0.6, a = i * 2.4, up = 0.52 + Math.cos(a) * 0.16, p = [Math.sin(a) * 0.145, up, z]
        return up < 0.38 ? [] : blob(z > -0.06 ? 'body' : 'hind', p, p, 0.052, 0.052, { soft: 0.035 })
      }), blob('neck', [0, 0.57, 0.27], [0, 0.69, 0.35], 0.115, 0.085), blob('head', [0, 0.785, 0.36], [0, 0.78, 0.38], 0.052, 0.05, { soft: 0.02 }),
      blob('head', [0, 0.74, 0.4], [0, 0.71, 0.47], 0.056, 0.046, { flat: [0.85, 1, 1], soft: 0.03, line: 7 }), blob('head', [0, 0.7, 0.48], [0, 0.665, 0.545], 0.04, 0.031, { flat: [0.88, 1, 1], soft: 0.03, line: 7 }), blob('tail', [0, 0.57, -0.4], [0, 0.5, -0.45], 0.05, 0.04), blob('tip', [0, 0.5, -0.45], [0, 0.42, -0.455], 0.04, 0.024),
    ],
    lines: { legs: { texture: dark }, more: [{ path: [[0, 0.64, 0.6], [0, 0.76, 0.36]], round: 1, tile: 0.3, texture: dark }] },
    look: { texture: 'eye_gold', lid: dark, r: 0.0125, side: [0.74, 0.455], yaw: 62, over: 30, under: 28, slant: -4 },
    more: skin => [
      nose(skin, 'leather_black', 0.011, 0.67, [1.3, 0.8, 0.6]), { shape: 'flesh', texture: dark, cell: 0.016, soft: 0.02, bone: 'jaw', blobs: [blob(null, [0, 0.685, 0.44], [0, 0.645, 0.52], 0.03, 0.018)], lines: [{ path: [[0, 0.64, 0.55], [0, 0.7, 0.4]], round: 1, tile: 0.3 }] },
      ear(dark, 0.016, s => [blob(null, [s * 0.04, 0.765, 0.385], [s * 0.095, 0.75, 0.375], 0.014, 0.026, { flat: [1, 0.8, 0.45] }), blob(null, [s * 0.095, 0.75, 0.375], [s * 0.13, 0.725, 0.375], 0.025, 0.009, { flat: [1, 0.8, 0.45] })]),
    ],
  })
  sheep('sheep', 'pelt_sheep', 'pelt_black')
  sheep('sheep_white', 'pelt_sheep', 'pelt_horse_white')
  beast('rat', {
    rig: { w: 0.02, front: 0.035, back: -0.06, high: 0.036, hip: 0.038, set: [0.008, 0.012], foot: 0.007, hock: [0.16, 0.32], belly: 0.02, neck: [0.052, 0.06], head: [0.056, 0.088], jaw: [0.048, 0.1], tail: [0.036, -0.088], tip: [0.012, -0.15], end: [0.007, -0.235], graze: 30 }, coat: 'pelt_grey', cell: 0.0062, soft: 0.02, fine: { z: [0.08, 0.2, 0.7] }, tile: 0.12, round: 3, blade: [0.048, 0.03, 0.01], leg: [0.013, 0.0075, 0.005, 0.0045], hindleg: [0.022, 0.011, 0.005, 0.0045], paw: 0.0065, spine: [[0, 0.045, 0.14], [0, 0.048, -0.08]], lines: { tail: { texture: 'hide_pig', tile: 0.08 } },
    body: () => [blob('body', [0, 0.044, 0.04], [0, 0.044, 0.0], 0.026, 0.031), blob('hind', [0, 0.044, 0.0], [0, 0.04, -0.05], 0.031, 0.033), blob('neck', [0, 0.047, 0.05], [0, 0.052, 0.08], 0.025, 0.021), blob('head', [0, 0.055, 0.088], [0, 0.053, 0.098], 0.021, 0.018, { soft: 0.012 }), blob('head', [0, 0.05, 0.105], [0, 0.045, 0.126], 0.0135, 0.0065, { soft: 0.012 }), blob('hind', [0, 0.038, -0.07], [0, 0.036, -0.09], 0.018, 0.0085), blob('tail', [0, 0.036, -0.088], [0.004, 0.012, -0.15], 0.0068, 0.0055, { line: 5, soft: 0.008 }), blob('tip', [0.004, 0.012, -0.15], [-0.006, 0.006, -0.235], 0.0055, 0.0045, { line: 5, soft: 0.008 })],
    look: { texture: 'eye_dark', r: 0.0036, side: [0.058, 0.105], yaw: 55, over: 48, under: 44, slant: 0 },
    more: skin => [nose(skin, 'skin_rose', 0.0032, 0.0455), ear('hide_pig', 0.005, s => [blob(null, [s * 0.015, 0.07, 0.083], [s * 0.021, 0.08, 0.081], 0.006, 0.012, { flat: [1, 1, 0.4] })])],
  })

  // ---- Birds. r is the breadth of the body, high its middle, long its length and lean how far the front is up.
  // neck and head are where they begin, as [y, z], and tail where it ends
  const bird = (name, { coat, throat = coat, wing = coat, r, high, long, lean = 0.2, neck, head, skull, beak, beakCoat = 'horn', gape = 0.36, shank = r * 0.08, tail: [tall, back, broad], patches = [], plain, pose, eye, more = () => [] }) => {
    const way = [0, Math.sin(lean), Math.cos(lean)], mid = [0, high, 0], along = t => add(mid, times(way, long * t)), root = along(-0.5), rig = { kind: 'bird', r, high, neck, wing: [high + r * 0.55, long * 0.2], tail: [root[1], root[2]], ...(pose && { pose }) }, cell = r * 0.15
    const { skin, parts } = eyed({ shape: 'flesh', texture: coat, cell, soft: r * 0.5, fine: { z: [neck[1], 9, 0.7], y: [mix(neck[0], head[0], 0.4), 9, 0.7] }, patches, blobs: [
      blob('body', along(0.28), along(-0.12), r * 0.88, r * 0.94), blob('body', along(-0.12), along(-0.42), r * 0.94, r * 0.5), blob('body', add(along(0.22), [0, -r * 0.2, 0]), add(along(0), [0, -r * 0.16, 0]), r * 0.78, r * 0.85),
      blob('head', [0, ...neck], [0, ...head], r * 0.62, skull * 0.92, { line: 1 }), blob('head', [0, ...head], [0, head[0] - skull * 0.06, head[1] + skull * 0.32], skull, skull * 0.86, { line: 1, soft: skull * 0.6 }),
      blob('tail', along(-0.4), [0, ...[0, 1].map(k => mix(root[k + 1], [tall, back][k], 0.35))], r * 0.4, broad * 0.8, { flat: [1, 0.42, 1] }), blob('tail', [0, ...[0, 1].map(k => mix(root[k + 1], [tall, back][k], 0.35))], [0, tall, back], broad * 0.8, broad, { flat: [1, plain ? 0.8 : 0.2, 1] }),
      both(s => blob(`leg_${s < 0 ? 'r' : 'l'}`, [s * r * 0.42, high - r * 0.5, 0], [s * r * 0.42, high - r * 1.2, -r * 0.05], r * 0.4, shank * 1.5, { line: 2 })),
    ].flat(), lines: [{ path: [along(0.6), along(-0.5), [0, tall, back]], tile: r * 3, round: 3 }, { path: [[0, head[0], head[1] + skull * 1.5], [0, ...head], [0, ...neck]], tile: r * 3, round: 2, texture: throat }, { path: [[0, high, 0], [0, 0, 0]], tile: r * 3, round: 2 }] }, eye ?? { texture: 'eye_bird', lid: throat, r: skull * 0.2, side: [head[0] + skull * 0.18, head[1] + skull * 0.42], yaw: 68, over: 52, under: 48, slant: 0, deep: 0.8, dig: 0.4 })
    const tip = onSkin(skin, [0, head[0] - skull * 0.12, 9], [0, 0, -1]).at
    rigged(name, rig, [
      skin, parts, more(skin, rig),
      { ...limb(beakCoat, add(tip, [0, 0, -skull * 0.35]), add(tip, [0, -beak * 0.22, beak]), skull * gape, skull * 0.05, { sides: 8, tile: 0.1, bone: 'head' }) },
      both(s => {
        const bone = `leg_${s < 0 ? 'r' : 'l'}`, x = s * r * 0.42, toe = shank * 7, foot = [x, shank, r * 0.06]
        return [limb('claw_scutes', [x, high - r * 1.05, -r * 0.04], foot, shank, shank * 0.9, { sides: 6, tile: 0.1, bone }), [-0.5, 0, 0.5, Math.PI].map(a => limb('claw_scutes', foot, add(foot, [Math.sin(a) * toe, -shank * 0.5, Math.cos(a) * toe * (a > 3 ? 0.6 : 1)]), shank * 0.85, shank * 0.35, { sides: 5, tile: 0.1, bone }))]
      }),
      // A folded wing lies on the side, its long feathers crossing over the rump
      both(s => {
        const bone = `wing_${s < 0 ? 'r' : 'l'}`, a = along(0.24), b = along(-0.2), c = plain ? along(-0.4) : add(along(-0.72), [0, r * 0.1, 0])
        return { shape: 'flesh', texture: wing, cell, soft: r * 0.4, bone, blobs: [blob(null, [s * r * 0.8, a[1] + r * 0.12, a[2]], [s * r * 0.86, b[1] + r * 0.14, b[2]], r * 0.46, r * 0.5, { flat: [0.4, 1, 1] }), blob(null, [s * r * 0.86, b[1] + r * 0.14, b[2]], [s * r * 0.42, c[1] + r * 0.2, c[2]], r * 0.5, r * 0.16, { flat: [0.4, 1, 1] })], lines: [{ path: [[s * r * 0.8, a[1], a[2] + r * 0.5], [s * r * 0.8, b[1], b[2]], [s * r * 0.42, c[1], c[2]]], tile: r * 3, round: 2 }] }
      }),
    ].flat(9).filter(Boolean).map(p => ({ at: [0, 0, 0], ...p })))
  }
  const comb = (size, [y, z], n, skull) => (skin) => [
    range(0, n).map(i => limb('comb_red', [0, y + skull * 0.6, z + (i - (n - 1) / 2) * size * 0.8], [0, y + skull * 0.8 + size * (1.5 - Math.abs(i - 1) * 0.35), z + (i - (n - 1) / 2) * size * 1.15 - size * 0.3], size * 0.6, size * 0.2, { sides: 6, tile: 0.2, bone: 'head', stretch: [0.4, 1, 1] })),
    both(s => {
      const at = onSkin(skin, [s * size * 0.3, y - skull * 0.5, 9], [0, 0, -1]).at
      return limb('comb_red', at, add(at, [0, -size * 1.5, size * 0.1]), size * 0.3, size * 0.5, { sides: 6, tile: 0.2, bone: 'head' })
    }),
  ]
  bird('hen', { coat: 'feathers_hen', r: 0.088, high: 0.205, long: 0.25, lean: 0.06, neck: [0.25, 0.085], head: [0.345, 0.128], skull: 0.029, beak: 0.024, tail: [0.335, -0.2, 0.034], more: comb(0.014, [0.345, 0.135], 3, 0.029) })
  bird('rooster', { coat: 'feathers_rooster', throat: 'feathers_hen', r: 0.095, high: 0.27, long: 0.27, lean: 0.3, neck: [0.35, 0.095], head: [0.475, 0.135], skull: 0.031, beak: 0.027, tail: [0.38, -0.2, 0.03], more: (skin, rig) => [comb(0.022, [0.475, 0.142], 4, 0.031)(skin), range(0, 9).map(i => {
    const x = (i % 3 - 1) * 0.022, far = 0.12 + i * 0.018, p = t => [x * (1 + t), rig.tail[0] + 0.02 + Math.sin(t * 2.3) * (0.2 - i * 0.006), rig.tail[1] + 0.03 - t * far * 1.25]
    return range(0, 5).map(k => limb('feathers_black', p(k / 5), p((k + 1) / 5), 0.015 * Math.sin(0.5 + k * 0.45), k === 4 ? 0.003 : 0.015 * Math.sin(0.95 + k * 0.45), { sides: 5, tile: 0.2, bone: 'tail' }))
  })] })
  bird('chick', { coat: 'down', r: 0.034, high: 0.056, long: 0.07, lean: 0.25, neck: [0.074, 0.016], head: [0.1, 0.026], skull: 0.0205, beak: 0.011, shank: 0.0024, tail: [0.066, -0.043, 0.007], plain: true })
  bird('pigeon', { coat: 'feathers_pigeon', throat: 'feathers_peacock', r: 0.052, high: 0.105, long: 0.19, lean: 0.35, neck: [0.145, 0.055], head: [0.197, 0.085], skull: 0.0185, beak: 0.017, gape: 0.24, beakCoat: 'leather_black', tail: [0.06, -0.185, 0.026] })
  bird('crow', { coat: 'feathers_black', r: 0.058, high: 0.135, long: 0.24, lean: 0.4, neck: [0.185, 0.07], head: [0.236, 0.108], skull: 0.0255, beak: 0.046, gape: 0.42, beakCoat: 'leather_black', tail: [0.06, -0.25, 0.028] })
  bird('gull', { coat: 'feathers_white', wing: 'feathers_pigeon', r: 0.062, high: 0.155, long: 0.27, lean: 0.22, neck: [0.2, 0.085], head: [0.262, 0.125], skull: 0.0265, beak: 0.042, gape: 0.3, beakCoat: 'plastic_yellow', tail: [0.125, -0.24, 0.028] })
  bird('owl', { coat: 'feathers_owl', r: 0.088, high: 0.14, long: 0.24, lean: 1.05, neck: [0.235, 0.05], head: [0.295, 0.06], skull: 0.07, beak: 0.02, gape: 0.14, shank: 0.008, tail: [0.02, -0.13, 0.034], eye: { texture: 'eye_gold', lid: 'feathers_owl', r: 0.0185, front: [0.026, 0.302], yaw: 14, over: 48, under: 52, slant: 10 }, patches: [{ texture: 'feathers_white@patch_round', at: [0, 0.29, 0.1], size: [0.15, 0.125], way: 'z', deep: [0.05, 1] }], more: skin => both(s => {
    const at = onSkin(skin, [s * 0.042, 1, 0.065], [0, -1, 0]).at
    return limb('feathers_owl', add(at, [0, -0.012, 0]), add(at, [s * 0.014, 0.034, -0.008]), 0.016, 0.002, { sides: 6, tile: 0.2, bone: 'head' })
  }) })

  const { skin: toad, parts: goggles } = eyed({
    at: [0, 0, 0], shape: 'flesh', texture: 'hide_toad', cell: 0.0085, soft: 0.02, blobs: [
      blob(null, [0, 0.048, -0.03], [0, 0.058, 0.025], 0.045, 0.04, { flat: [1.2, 0.85, 1] }), blob(null, [0, 0.062, 0.035], [0, 0.058, 0.055], 0.034, 0.026, { flat: [1.3, 0.75, 1] }), paired(null, [0.025, 0.083, 0.032], [0.025, 0.083, 0.033], 0.0135, 0.0135),
      both(s => [[[0.04, 0.035, -0.045], [0.072, 0.03, 0.0], 0.022, 0.015], [[0.072, 0.03, 0.0], [0.07, 0.01, -0.042], 0.014, 0.0085], [[0.07, 0.01, -0.042], [0.088, 0.006, 0.0], 0.0075, 0.0065], [[0.038, 0.045, 0.028], [0.058, 0.026, 0.026], 0.014, 0.0095], [[0.058, 0.026, 0.026], [0.054, 0.006, 0.05], 0.009, 0.0065]].map(([a, b, r0, r1]) => blob(null, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r0, r1, { soft: 0.012 }))),
    ].flat(9), lines: [{ path: [[0, 0.06, 0.09], [0, 0.055, -0.08]], tile: 0.2, round: 3 }],
  }, { texture: 'eye_goat', r: 0.0105, side: [0.088, 0.04], yaw: 60, over: 34, under: 40, slant: 0, bone: null })
  prop('toad', toad, goggles)
}
