// What bodies are made of: skin and hide, faces, flesh, bone, hair, pelts and feathers
import { ramps, ink, g1, g2, g3, g4, g5, g6, white, b1, b2, b3, b4, gr1, gr2, gr3, gr4, a1, a2, a3, a4, r1, r2, r3, r4, p1, p2, p3, p4, n1, n2, n3, n4, n5, k1, k2, k3 } from '../lib.mjs'
import { range, mod, clamp, random } from '../pixels.mjs'
import { section, part, cells, cracks, field, tau } from '../texture-lib.mjs'
import { tone, fold, up, dome, lattice, center, grain, hexes, soft, rough, fine } from './common.mjs'

const [t1, t2] = ramps.teal, face = { fit: 'face' }, strip = { fit: 'strip' }
const pore = cells(5001, 16, 16, { jitter: 1 }), lump = cells(5003, 9, 9, { jitter: 0.8 }), vessel = cracks(5005, 2, 3, 0.09), crease = cracks(5007, 6, 6, 0.12), wide = cracks(5009, 4, 4, 0.1)
const split = cracks(5011, 3, 3, 0.07), ridge = field(5013, [14, 4], 3)
// Skin lies between two colours of the palette, mixed finely enough to read as one. The number says how far along
const people = {
  porcelain: [[r4, k3, n5, white], 0.5], fair: [[n4, k3], 0.5], rose: [[r4, k3], 0.5], golden: [[r4, n4], 0.55], tan: [[n3, r4], 0.45], olive: [[n2, n3], 0.5], brown: [[n1, a1], 0.6], umber: [[n1, a1], 0.28], deep: [[ink, n1], 0.78],
  green: [[gr1, gr2, gr2, gr3], 0.35], blue: [[b1, b2, b3, b4], 0.55], grey: [[g2, g3, g3, g4], 0.5], violet: [[p1, p2, p3, p3], 0.5], red: [[r1, r2, r2, r3], 0.3],
}
// Skin is blotchy up close and even from afar
const flush = (x, y, at = 0.55) => at + (soft(x, y) - 0.5) * 0.2 + (rough(x, y) - 0.5) * 0.14

section('skin')
{
  for (const [name, [ramp, at]] of Object.entries(people)) part(`skin_${name}`, [0.52, 0.3, { soft: 1 }], (x, y) => [ramp, flush(x, y, at) - (pore(x, y).d < 0.12 ? 0.03 : 0), 0.6 + soft(x, y) * 0.3 - (pore(x, y).d < 0.16 ? 0.2 : 0)])
  part('skin_freckled', [0.55, 0.3, { soft: 1 }], (x, y) => {
    const s = pore(x, y)
    return [s.d < 0.26 && s.id > 0.45 ? [n3, r4] : people.fair[0], s.d < 0.26 && s.id > 0.45 ? 0.5 : flush(x, y, people.fair[1]), 0.6 + soft(x, y) * 0.3]
  })
  part('skin_wrinkled', [0.6, 1, { soft: 1 }], (x, y) => {
    const fold = Math.sin((y + (soft(x, y) - 0.5) * 26) * tau * 8) * 0.5 + 0.5
    return [people.fair[0], 0.4 + fold * 0.12 + soft(x, y) * 0.1, fold]
  })
  part('skin_stitched', [0.55, 1, { soft: 1 }], (x, y) => {
    const seam = Math.abs(mod(y + Math.sin(x * tau) * 4, 64) - 32), stitch = mod(x, 10) < 2 && seam < 6
    return stitch ? [tone.black, 0.5, 1] : seam < 1.5 ? [[r1, r2], 0.5, 0] : [seam < 5 ? [k1, r4, k3] : people.fair[0], flush(x, y, people.fair[1]), 0.6]
  })
  part('skin_tattooed', [0.55, 0.3, { soft: 1 }], (x, y) => {
    const u = fold(x, 32), v = mod(y, 32), mark = Math.abs(v - 8 - u * 0.5) < 1.3 || Math.abs(v - 13 - u * 0.5) < 0.8 || lattice(x, y, 32, 32, 0, 27) < 3
    return [mark ? [b1, t1] : people.olive[0], mark ? 0.4 : flush(x, y, people.olive[1]), 0.6]
  })
  part('skin_undead', [0.6, 1, { soft: 1 }], (x, y) => [vessel(x, y) > 0.3 ? [p1, gr1] : [g2, gr2, g4, n4], 0.25 + soft(x, y) * 0.7 - crease(x, y) * 0.15, 0.5 + soft(x, y) * 0.4 - crease(x, y) * 0.3])
  part('skin_veined', [0.45, 0.5, { soft: 1 }], (x, y) => [vessel(x, y) > 0.25 ? [p3, k2] : [k2, k3, n5], flush(x, y), 0.4 + vessel(x, y) * 0.5])
  part('hide_elephant', [0.85, 2.5], (x, y) => [tone.stone, 0.62 + (soft(x, y) - 0.5) * 0.4 - crease(x, y) * 0.35, 0.8 - Math.max(crease(x, y), wide(x, y)) * 0.7])
  part('hide_pig', [0.6, 0.6], (x, y) => [[k1, r4, k3, k3], 0.65 + (soft(x, y) - 0.5) * 0.5 + (fine(x, y) > 0.72 ? 0.3 : 0), 0.5 + soft(x, y) * 0.3])
  part('hide_toad', [0.35, 3], (x, y) => {
    const c = lump(x, y), r = 0.2 + c.id * 0.25
    return [c.d < r ? [gr1, gr2, a3] : [ink, gr1, n1, gr2], c.d < r ? 0.45 + dome(c.d, r) * 0.3 : 0.4 + soft(x, y) * 0.4, c.d < r ? 0.3 + dome(c.d, r) * 0.7 : 0.2]
  })
  part('hide_crocodile', [0.5, 4], (x, y) => {
    const row = Math.floor(y / 16), d = Math.min(fold(x + (row % 2) * 8, 16), fold(y, 16))
    return d < 1 ? [tone.black, 0.2, 0] : [[ink, gr1, n1, n2], 0.3 + up(d, 5) * 0.35 + (rough(x, y) - 0.5) * 0.5, 0.2 + up(d, 6) * 0.8]
  })
  part('hide_snake', [0.3, 1.5], (x, y) => {
    const u = Math.abs(mod(x + (Math.floor(y / 4) % 2) * 4, 8) - 4) / 4, v = mod(y, 4) / 4, d = Math.abs(mod(x, 64) - 32) / 32 + Math.abs(mod(y, 32) - 16) / 16
    return [d < 0.55 ? [n1, a1, a2] : d < 0.75 ? tone.black : [n2, n3, n4], 0.75 - u * 0.4 - v * 0.25, 1 - u * 0.6 - v * 0.3]
  })
}

section('face')
{
  // Heads that come whole. People are made of layers, see face.mjs
  part('face_skull', [0.75, 4, face], (x, y) => {
    const u = Math.abs(x - 31.5), d = Math.hypot((u - 14) / 9, (y - 29) / 8.5), nose = y > 37 && y < 46 && u < (y - 36) * 0.5 && !(u < 1 && y < 44), bite = y > 51 && y < 61 && u < 19
    if (d < 1 || nose) return [tone.black, d < 1 ? d * 0.4 : 0.1, 0]
    if (bite) return mod(x + 1, 5) < 1 || Math.abs(y - 56) < 1 ? [[ink, n1], 0.4, 0.2] : [[n4, n5, white], 0.6, 0.8]
    return [[n2, n3, n4, n5], 0.75 - (u > 24 && y > 34 ? 0.5 : 0) + (soft(x, y) - 0.5) * 0.5 - split(x, y) * 0.4, 0.9 - Math.max(0, 0.35 - (d - 1)) * 0.8]
  })
  const beast = (name, fur, muzzle, iris, at) => part(`face_${name}`, [0.7, 2, face], (x, y) => {
    const u = Math.abs(x - 31.5), cat = name.startsWith('cat'), wide = cat ? 5.6 : 4.4, dx = u - 15, eye = Math.hypot(dx / wide, (y - 25 + dx * 0.22) / (cat ? 4.4 : 3.5)), own = at(x, y, u)
    if (eye < 1) return x === (x < 32 ? 15 : 46) && y === 23 ? [[white], 0, 0.6, { rough: 0.05 }] : (cat ? Math.abs(dx) < 1.2 : Math.hypot(dx, y - 25) < 2) ? [[ink], 0, 0.6, { rough: 0.05 }] : [iris, 0.75 - (y - 21) * 0.06, 0.6, { rough: 0.05 }]
    if (eye < 1.32) return [tone.black, 0.2, 0.5]
    if (own) return own
    return [Math.hypot(u * 0.8, y - 48) < 14 ? muzzle : fur, 0.5 + (fine(x, y) - 0.5) * 0.7, 0.6 + fine(x, y) * 0.3]
  })
  const snout = (u, y, nose, size) => (Math.abs(y - 39) < size && u < size * 1.4 - (y - 39) * 0.8 ? [nose, 0.6, 1, { rough: 0.2 }] : (u < 1 && y > 39 && y < 50) || (u < 11 && Math.abs(y - 50 + Math.abs(u - 6) * 0.5) < 1.2) ? [tone.black, 0.2, 0.4] : null)
  const striped = (x, y, u) => snout(u, y, [k1, k2], 4) ?? ((y < 16 && mod(u + 3, 8) < 3.5) || (u > 23 && mod(y, 9) < 3.5) ? [[ink, n1], 0.5, 0.6] : null)
  beast('cat_tabby', [n1, n2, n3], [n4, n5, white], [gr3, gr4], striped)
  beast('cat_ginger', [a1, a2, a3], [n4, n5, white], [a3, a4], (x, y, u) => snout(u, y, [k1, k2], 4) ?? ((y < 16 && mod(u + 3, 8) < 3) ? [[a1], 0.5, 0.6] : null))
  beast('cat_black', [ink, ink, g1], [ink, g1, g1], [a3, a4], (x, y, u) => snout(u, y, [g2, g3], 4))
  beast('dog', [n1, n2, n3], [n4, n5, white], [n1, a1], (x, y, u) => snout(u, y, tone.black, 6) ?? (u < 5 && y < 38 ? [[n4, n5, white], 0.6, 0.7] : null))
  beast('dog_black', [ink, ink, g1], [a1, n3, n4], [n1, a1], (x, y, u) => snout(u, y, tone.black, 6) ?? (Math.hypot(u - 14, y - 14) < 3 ? [[a1, n3], 0.6, 0.7] : null))
  beast('husky', [g1, g2, g3], [g6, white], [b3, b4], (x, y, u) => snout(u, y, tone.black, 6) ?? (Math.hypot(u - 14, y - 15) < 5 || u > 20 + (40 - y) * 0.3 || (u < 3 && y < 34) ? [[g5, white], 0.6, 0.7] : null))
  beast('fox', [a1, a2, a2], [g6, white], [a3, a4], (x, y, u) => snout(u, y, tone.black, 5) ?? (u > 8 + (44 - y) * 0.9 && y > 30 ? [[g5, white], 0.6, 0.7] : null))
  // Grazers look sideways and have a broad soft muzzle
  const grazer = (name, fur, muzzle, mark) => part(`face_${name}`, [0.75, 2, face], (x, y) => {
    const u = Math.abs(x - 31.5), eye = Math.hypot((u - 21) / 4.2, (y - 24) / 3.2), wet = Math.hypot(u / 21, (y - 50) / 12)
    if (eye < 1) return Math.min(Math.abs(x - 10), Math.abs(x - 51)) < 1.6 && Math.abs(y - 22) < 1.6 ? [[white], 0, 0.6] : [[ink, n1], 0.2, 0.6, { rough: 0.05 }]
    if (wet < 1) return Math.hypot((u - 9) / 1.6, y - 47) < 2.4 || (Math.abs(y - 57 + u * 0.12) < 0.9 && u < 13) ? [tone.black, 0.2, 0.3] : [muzzle, 0.65 - wet * 0.2, 0.9, { rough: 0.4 }]
    return [mark?.(u, y) ?? fur, 0.5 + (fine(x, y) - 0.5) * 0.7, 0.6 + fine(x, y) * 0.3]
  })
  grazer('cow', [ink, ink, g1, g2], [k1, r4, k3], (u, y) => (u < 8 - Math.abs(y - 20) * 0.1 ? [g5, g6, white] : null))
  grazer('cow_brown', [n1, a1, n2], [r4, n4, n5], (u, y) => (u < 14 && y < 12 ? [n2, n3, n4] : null))
  grazer('pig', [k1, r4, k3, k3], [k1, k2, k3])
  grazer('sheep', [ink, g1, g2], [g1, g2, g3], (u, y) => (y < 13 + Math.cos(u * 0.6) * 2 ? [n4, n5, white] : null))
  // Wraps a ball with the pupil at its top
  const eyeball = (name, iris, slit) => part(name, [0.06, 0.3, face], (x, y) => {
    const d = center(x, y), vein = vessel(x, y) > 0.5 && d > 22
    if (slit ? Math.abs(x - 31.5) < 3.5 * dome(y - 31.5, 14) : d < 6) return [[ink], 0, 0.8]
    if (Math.hypot(x - 26, y - 25) < 2.5) return [[white], 0, 1]
    return d < 14 ? [iris, 0.2 + up(14 - d, 9) * 0.6 + (Math.sin(Math.atan2(y - 31.5, x - 31.5) * 18) * 0.2), 0.9] : d < 15.5 ? [tone.black, 0.2, 0.8] : [vein ? [r3, r4] : [g5, white], 0.75, 0.5]
  })
  // Animals show hardly any white. slit is how narrow the pupil is
  const animal = (name, ramp, slit = 1) => part(name, [0.12, 0.5, face], (x, y) => {
    const u = x - 31.5, v = y - 31.5, d = Math.hypot(u, v), hole = Math.hypot(u / slit, v)
    return Math.hypot(u + 9, v + 10) < 5 ? [[white], 1, 0.9] : hole < 13 || d > 27 ? [tone.black, 0.1, 0.8] : [ramp, 0.25 + (d - 10) * 0.04 + (fine(x, y) - 0.5) * 0.2 + v * 0.006, 0.8]
  })
  animal('eye_dark', [ink, n1, a1])
  animal('eye_gold', [n1, a1, a2, a3], 0.8)
  animal('eye_cat_green', [gr2, gr3, gr4, a4], 0.3)
  animal('eye_cat_gold', [a1, a2, a3, a4], 0.3)
  animal('eye_cat_blue', [b1, b2, b3, b4], 0.3)
  animal('eye_pale', [b1, b2, b3, b4], 0.8)
  eyeball('eye_blue', [b1, b2, b3, b4])
  eyeball('eye_brown', [ink, n1, a1, n2])
  eyeball('eye_green', [gr1, gr2, gr3, gr4])
  eyeball('eye_cat', [gr2, gr4, a3, a4], true)
  eyeball('eye_amber', [n1, a2, a3, a4])
  eyeball('eye_snake', [r1, r2, a2, a4], true)
  // Animal eyes are iris almost to the rim
  const beady = (name, iris, rim, pupil, extra = {}) => part(name, [0.06, 0.3, { ...face, ...extra }], (x, y) => {
    const d = center(x, y)
    if (Math.hypot(x - 25, y - 23) < 3) return [[white], 0, 1]
    return pupil(x - 31.5, y - 31.5, d) ? [[ink], 0, 0.8] : d < 25 ? [iris, 0.25 + up(25 - d, 14) * 0.6 + (rough(x, y) - 0.5) * 0.4, 0.9, extra.glow ? { glow: iris.at(-1) } : {}] : [rim, 0.4 + (soft(x, y) - 0.5) * 0.4, 0.4, { rough: 0.5 }]
  })
  beady('eye_fish', [a2, a3, a4, n5], [g2, g3, g4], (x, y, d) => d < 13)
  beady('eye_bird', [a1, a2, a3], [g1, g2], (x, y, d) => d < 11)
  beady('eye_goat', [n2, a3, a4], [ink, n1], (x, y) => Math.abs(x) < 15 && Math.abs(y) < 5)
  beady('eye_owl', [a3, a4, a4], tone.black, (x, y, d) => d < 15)
  beady('eye_blind', [g3, g4, g5], [r3, r4], (x, y, d) => d > 12 && d < 13)
  beady('eye_demon', [r1, r2, r3], [ink, r1], (x, y) => Math.abs(x) < 4 * dome(y, 20), { glow: 1 })
  part('eye_insect', [0.1, 2.5], (x, y) => {
    const { gap, id } = hexes(x, y)
    return gap < 1.4 ? [tone.black, 0.2, 0] : [[r1, p1, k1, gr3], 0.2 + up(gap, 8) * 0.5 + (id % 3) * 0.12, up(gap, 6)]
  })
}

section('flesh')
{
  const raw = [r1, r1, r2, r3, r4], wet = 0.22, fibre = grain(5101, 8, 5), lobes = cells(5103, 7, 7, { jitter: 0.9 })
  part('flesh_raw', [wet, 1.2], (x, y) => {
    const v = fibre(x, y), sinew = Math.abs(rough(x, y * 2) - 0.5) < 0.025
    return [sinew ? [r4, k3, white] : raw, sinew ? 0.6 : 0.15 + v * 0.55, sinew ? 0.9 : v]
  })
  part('flesh_muscle', [wet + 0.06, 3], (x, y) => {
    const v = mod(y + (soft(x, y) - 0.5) * 14, 16), d = Math.min(v, 16 - v)
    return d < 1 ? [[r4, k3, n5], 0.6, 0.1] : [raw, 0.2 + dome(v - 8, 8.5) * 0.4 + (Math.sin(v * 3) * 0.12), 0.2 + dome(v - 8, 8.5) * 0.8]
  })
  part('flesh_marbled', [wet, 0.8], (x, y) => {
    const fat = Math.max(wide(x, y), crease(x, y) * 0.7)
    return fat > 0.35 ? [[r4, k3, white], 0.3 + fat * 0.6, 0.8] : [[r1, r2, r2, r3], 0.35 + fibre(x, y) * 0.5, 0.4 + fibre(x, y) * 0.3]
  })
  part('flesh_fat', [0.3, 1.5], (x, y) => {
    const c = lobes(x, y)
    return [[n3, n4, n5, white], 0.35 + up(c.gap, 0.3) * 0.35 + (c.id - 0.5) * 0.2, up(c.gap, 0.5)]
  })
  part('flesh_poultry', [0.35, 1.2], (x, y) => {
    const d = lattice(x, y, 8, 8, (Math.floor(y / 8) % 2) * 4, 0)
    return [[r4, n4, n5, white], 0.5 + (soft(x, y) - 0.5) * 0.5 + (d < 1.5 ? 0.2 : 0), d < 2 ? 1 : 0.4]
  })
  part('flesh_roasted', [0.3, 1], (x, y) => [[ink, n1, a1, a2, a3], 0.3 + soft(x, y) * 0.65 - crease(x, y) * 0.12, soft(x, y) * 0.8 - crease(x, y) * 0.2])
  part('flesh_grilled', [0.4, 1.2], (x, y) => {
    const bar = mod(x + y, 16) < 4.5
    return [bar ? [ink, ink, n1] : [n1, n1, a1, n2], bar ? 0.3 + fine(x, y) * 0.5 : 0.25 + fibre(x, y) * 0.65, bar ? 0.15 : 0.7 + (fine(x, y) - 0.5) * 0.4]
  })
  part('flesh_rotten', [0.35, 2.5], (x, y) => {
    const c = lump(x, y), mould = soft(x, y) > 0.58
    return [mould ? [gr1, gr2, g3, gr4] : [ink, r1, n1, n2], 0.25 + rough(x, y) * 0.6 - (c.d < 0.2 ? 0.3 : 0), c.d < 0.2 ? 0 : 0.4 + rough(x, y) * 0.5]
  })
  part('flesh_fish', [0.25, 1], (x, y) => {
    const v = mod(y + fold(x, 32) * 0.7, 10.6667)
    return [v < 1.6 ? [a4, n5, white] : [a1, r3, a2, r4], v < 1.6 ? 0.6 : 0.35 + v * 0.05, v < 1.6 ? 0.2 : 0.8]
  })
  part('flesh_bacon', [0.3, 1.2], (x, y) => {
    const v = mod(y + Math.sin(x * tau * 2) * 3 + (soft(x, y) - 0.5) * 8, 32)
    return [v < 5 || Math.abs(v - 16) < 2.5 ? [r4, n4, n5, white] : [r1, r2, r3], v < 5 || Math.abs(v - 16) < 2.5 ? 0.6 : 0.4 + fibre(x, y) * 0.4, v < 5 ? 0.8 : 0.5]
  })
  part('flesh_sausage', [0.25, 0.6], (x, y) => {
    const s = pore(x, y)
    return [s.d < 0.28 && s.id > 0.5 ? [r4, k3] : [r1, r1, a1, r2], s.d < 0.28 && s.id > 0.5 ? 0.4 : 0.3 + soft(x, y) * 0.5, 0.5]
  })
  part('flesh_organ', [0.12, 1], (x, y) => [vessel(x, y) > 0.35 ? [p1, p2] : [ink, r1, r1, r2, k1], 0.3 + soft(x, y) * 0.55, 0.3 + soft(x, y) * 0.4 + vessel(x, y) * 0.3])
  part('flesh_brain', [0.2, 4], (x, y) => {
    const v = Math.abs(Math.sin((soft(x, y) * 3.2 + rough(x, y) * 0.5) * Math.PI * 1.6))
    return [[r1, k1, k2, k3], 0.1 + v ** 0.6 * 0.75, v ** 0.6]
  })
  part('flesh_guts', [0.12, 5], (x, y) => {
    const v = mod(y + Math.sin(x * tau * 2) * 5, 16), ring = dome(mod(x + Math.floor((y + Math.sin(x * tau * 2) * 5) / 16) * 5, 10.6667) - 5.33, 7), d = dome(v - 7.5, 8.2)
    return [[r1, k1, r4, k3], 0.1 + d * 0.4 + ring * 0.2, d * 0.8 + ring * 0.2 * d]
  })
  part('flesh_gum', [0.3, 0.6, { soft: 1 }], (x, y) => [[ink, r1, r1, r2], 0.5 - (y / 64) * 0.2 + (soft(x, y) - 0.5) * 0.35, soft(x, y)])
  part('flesh_nostril', [0.7, 0.3, { fit: 'face', alpha: 'blend', lift: 0 }], (x, y) => [[ink, ink, n1], 0.2 + (soft(x, y) - 0.5) * 0.3, 0.5, { alpha: Math.min(1, Math.max(0, 1.75 - center(x, y) / 17)) }])
  part('flesh_tongue', [0.25, 1], (x, y) => [[r2, k1, r4, k2, k3], 0.35 + (pore(x, y).d < 0.35 ? 0.25 : 0) + (soft(x, y) - 0.5) * 0.3, 1 - Math.min(1, pore(x, y).d * 1.6)])
  // The ends of a cut, to cap a round joint: red meat in a rim of fat, a ham with its bone
  part('cut_raw', [wet, 1, face], (x, y) => {
    const d = center(x, y) + (soft(x, y) - 0.5) * 6
    return d > 26 ? [[n4, n5, white], 0.6, 0.9] : Math.abs(d - 15 - Math.sin(Math.atan2(y - 31, x - 31) * 3) * 5) < 1 || crease(x, y) > 0.75 ? [[r4, k3, white], 0.6, 0.7] : [[r1, r2, r2, r3], 0.4 + fibre(x, y) * 0.5, 0.5]
  })
  part('cut_roasted', [0.35, 1, face], (x, y) => {
    const d = center(x, y) + (soft(x, y) - 0.5) * 5
    return d > 28 ? [[ink, n1, a1], 0.5, 0.9] : d > 23 ? [[n2, n3, n4], 0.5, 0.8] : crease(x, y) > 0.8 ? [[r4, k3], 0.5, 0.6] : [d < 14 ? [r1, r2, r3, r4] : [n1, a1, r3, n3], 0.45 + fibre(x, y) * 0.45, 0.5]
  })
  part('cut_ham', [0.3, 1, face], (x, y) => {
    const d = center(x, y) + (soft(x, y) - 0.5) * 4, b = Math.hypot(x - 35, y - 28)
    return b < 4 ? [[r1, r2], 0.5, 0.2] : b < 7 ? [[n5, white], 0.7, 1] : d > 29 ? [[n1, a1, n2], 0.5, 0.9] : d > 25 ? [[n5, white], 0.6, 0.8] : [[k1, r4, k2, k3], 0.35 + fibre(x, y) * 0.5, 0.5]
  })
}

section('bone')
{
  const bone = [n2, n3, n4, n5, white], pit = (x, y) => (pore(x, y).d < 0.14 && pore(x, y).id > 0.5 ? 1 : 0)
  part('bone', [0.6, 0.8], (x, y) => [bone, 0.62 + (soft(x, y) - 0.5) * 0.45 - pit(x, y) * 0.35, 0.7 + (soft(x, y) - 0.5) * 0.4 - pit(x, y) * 0.5])
  part('bone_aged', [0.85, 1.2], (x, y) => [[n1, n2, n2, n3, n4], 0.2 + soft(x, y) * 0.75 - pit(x, y) * 0.3 - split(x, y) * 0.3, 0.7 + (rough(x, y) - 0.5) * 0.4 - split(x, y) * 0.5])
  part('bone_cracked', [0.75, 1.5], (x, y) => (wide(x, y) > 0.55 ? [[n1, n2], 0.3, 0] : [bone, 0.6 + (soft(x, y) - 0.5) * 0.4, 0.8]))
  part('bone_spongy', [0.85, 3], (x, y) => {
    const c = lump(x, y)
    return c.gap > 0.28 ? [[r1, n1, n2], 0.5 - c.gap * 0.4, 0.2 - c.gap * 0.1] : [bone, 0.75, 1 - c.gap]
  })
  part('bone_marrow', [0.5, 1.5, face], (x, y) => {
    const d = center(x, y) + (soft(x, y) - 0.5) * 4
    return d < 15 ? [[r1, r2, r3, r4], 0.3 + rough(x, y) * 0.6, 0.2] : d < 19 ? [[n2, r4, n4], 0.4, 0.6] : [bone, 0.75 - up(d - 26, 6) * 0.3, 1 - pit(x, y) * 0.3]
  })
  part('ivory', [0.25, 0.3], (x, y) => [[n4, n5, n5, white], 0.5 + (Math.sin((y + soft(x, y) * 10) * tau * 5) * 0.2), 0.6 + soft(x, y) * 0.3])
  part('horn', [0.4, 1.5], (x, y) => {
    const v = mod(y + (soft(x, y) - 0.5) * 4, 8)
    return [[ink, n1, n1, n2, n3], 0.2 + v * 0.06 + soft(x, y) * 0.35, v / 8]
  })
  part('antler', [0.75, 1.5], (x, y) => [[n1, n1, n2, n3, n4], 0.2 + ridge(x, y) * 0.7, ridge(x, y)])
  part('teeth', [0.2, 3, strip], (x, y) => {
    const u = mod(x, 16) - 7.5, gum = 20 - Math.abs(u) * Math.abs(u) * 0.12, lower = 44 + Math.abs(u) * Math.abs(u) * 0.12
    if (y < gum || y > lower) return [[r1, r2, k1, r4], 0.35 + dome(u, 9) * 0.4, 0.7 + dome(u, 9) * 0.2]
    return Math.abs(u) > 7 || Math.abs(y - 32) < 1 ? [tone.black, 0.1, 0] : [[g4, n5, white, white], 0.35 + dome(u, 8) * 0.5, 0.3 + dome(u, 8) * 0.6]
  })
  part('teeth_sharp', [0.2, 4, strip], (x, y) => {
    const u = Math.abs(mod(x, 16) - 7.5), l = Math.abs(mod(x + 8, 16) - 7.5), upper = y > 12 && u < 7.5 - (y - 12) * 0.22, lower = y < 52 && l < 7.5 - (52 - y) * 0.22
    return upper || lower ? [[n3, n5, white], 0.75 - (upper ? u : l) * 0.07, 1 - (upper ? u : l) / 12] : y < 14 || y > 50 ? [[r1, r1, r2, k1], 0.6, 0.5] : [[ink, r1], 0.15, 0]
  })
  part('bone_wall', [0.85, 6], (x, y) => {
    // Catacombs: two courses of skulls, two of the ends of long bones
    const band = Math.floor(y / 16) % 2
    if (band) {
      const d = lattice(x, y, 8, 8, (Math.floor(y / 8) % 2) * 4, 4)
      return d > 3.8 ? [tone.dark, 0.1, 0] : [bone, d < 1.2 ? 0.15 : 0.6 - d * 0.05 + (random(Math.floor(x / 8) * 3 + Math.floor(y / 8))() - 0.5) * 0.3, d < 1.2 ? 0.4 : 0.75]
    }
    const u = Math.abs(mod(x + (y > 31 ? 8 : 0), 16) - 7.5), v = mod(y, 16), d = Math.hypot(u, (v - 6) * 1.05)
    if (Math.hypot(u - 3, v - 7.5) < 2 || (u < 1 && v > 9 && v < 12)) return [tone.black, 0, 0.1]
    return d < 7 || (u < 4.5 && v < 15 && v > 5) ? [bone, v > 12 && mod(x, 2) === 0 ? 0.2 : 0.75 - d * 0.04, v > 12 ? 0.7 : 1 - d * 0.04] : [tone.dark, 0.1, 0]
  })
  part('fossil', [0.85, 2.5], (x, y) => {
    const dx = mod(x, 64) - 31.5, dy = mod(y, 64) - 31.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), whorl = mod(Math.log(Math.max(d, 1)) * 3.2 - a / (Math.PI * 2) * 1, 1), rib = Math.sin(a * 22) * 0.5 + 0.5
    if (d < 25 && d > 1.5) return whorl < 0.14 ? [[n1, n2], 0.3, 0.2] : [[n2, n3, n4, n5], 0.35 + dome(whorl - 0.57, 0.5) * 0.3 + rib * 0.2, 0.5 + dome(whorl - 0.57, 0.5) * 0.4 + rib * 0.1]
    return [[g2, n2, g3, g4], 0.35 + soft(x, y) * 0.6 + (rough(x, y) - 0.5) * 0.3, 0.25 + rough(x, y) * 0.25]
  })
}

section('hair')
{
  // Strands fall down the tile. The shine across them comes from the light
  const strand = field(5301, [32, 2], 2), lock = field(5303, [9, 2], 2), fall = (x, y) => clamp(strand(x + Math.sin(y * tau) * 2, y) * 0.8 + lock(x, y) * 0.35 - 0.03, 0, 1)
  const colours = { black: [ink, ink, g1, g2], brown: [ink, n1, n2], auburn: [r1, n1, a1, a2], blonde: [n2, n3, a3, n4], grey: [g2, g3, g4, g5], white: [g4, g5, g6, white], blue: [b1, b2, b3, b4], pink: [p1, k1, k2, k3] }
  for (const [name, ramp] of Object.entries(colours)) part(`hair_${name}`, [0.5, 1.5, { strand: 1 }], (x, y) => [ramp, fall(x, y), strand(x + Math.sin(y * tau) * 2, y)])
  const curl = cells(5305, 8, 8, { jitter: 0.7 })
  const curly = (name, ramp) => part(name, [0.7, 4], (x, y) => {
    const c = curl(x, y), turn = Math.sin(c.d * 16 + Math.atan2(c.v, c.u) + c.id * 6) * 0.5 + 0.5
    return [ramp, 0.15 + turn * 0.6 - c.d * 0.2, turn * 0.6 + (1 - c.d) * 0.4]
  })
  curly('hair_curly_black', colours.black)
  curly('hair_curly_brown', [ink, n1, n2, n3])
  part('hair_braided', [0.5, 4], (x, y) => {
    const col = Math.floor(x / 16), u = mod(x, 16) - 7.5, v = mod(y + Math.abs(u) * 0.9 + (u > 0 ? 4 : 0) + col * 2, 8)
    return Math.abs(u) > 6.6 ? [[ink], 0, 0] : [[ink, n1, n2, n3], 0.15 + dome(v - 4, 4.4) * 0.55 + (fine(x * 2, y) - 0.5) * 0.3, dome(v - 4, 4.4) * 0.7 + dome(u, 7) * 0.3]
  })
  // Loose hair to hang over the edge of a head, a beard or the rim of a pelt
  part('hair_strands', [0.5, 1, { ...face, alpha: 'cutout' }], (x, y) => {
    const end = 30 + strand(x, 5) * 46
    return [[ink, n1, n2, n3], fall(x, y), strand(x, y), { alpha: y < 10 || (y < end && strand(x, y * 0.5) > 0.34 + y * 0.003) ? 1 : 0 }]
  })
}

section('pelt')
{
  // Short fur lying down the tile
  const tuft = field(5401, [18, 8], 3), under = field(5403, [8, 5], 2), nap = (x, y) => tuft(x + Math.sin(y * tau * 3) * 1.5, y) * 0.75 + under(x, y) * 0.25
  const pelt = (name, at, depth = 2) => part(`pelt_${name}`, [0.9, depth], (x, y) => [at(x + (tuft(x, y) - 0.5) * 5, y + (under(y, x) - 0.5) * 5, x, y), 0.15 + nap(x, y) * 0.8, nap(x, y)])
  const bars = (x, y, n, w) => mod(y + Math.sin(x * tau * 2) * 4 + Math.sin(x * tau) * 3, n) < w
  pelt('tabby', (x, y) => (bars(x, y, 16, 6) ? [ink, n1, n1, n2] : [n1, n2, n3, n4]))
  pelt('ginger', (x, y) => (bars(x, y, 16, 6) ? [n1, a1, a1, a2] : [a1, a2, a3, n4]))
  pelt('black', () => [ink, ink, g1, g2])
  pelt('white', () => [g4, g5, g6, white])
  pelt('brown', () => [ink, n1, n2, n3])
  pelt('grey', (x, y) => (soft(x, y) > 0.6 ? [g1, g2, g3] : [g2, g3, g4, g5]))
  pelt('cow', (x, y) => (soft(x, y) > 0.52 ? [ink, ink, g1, g2] : [g4, g6, white, white]), 1)
  pelt('tiger', (x, y) => (bars(x, y, 16, 5 * (0.4 + soft(y, x))) ? tone.black : [a1, a2, a2, a3]))
  pelt('zebra', (x, y) => (bars(x, y, 16, 8) ? [ink, ink, g1, g2] : [g4, g6, white, white]), 1)
  pelt('deer', (x, y) => (lattice(x, y, 16, 16, 0, 0) < 2.6 || lattice(x, y, 16, 16, 8, 8) < 2.2 ? [n5, white] : [n1, a1, n2, n3]))
  const other = (x, y) => soft(y + 20, x + 9)
  pelt('tabby_grey', (x, y) => (bars(x, y, 16, 6) ? [ink, g1, g1, g2] : [g2, g3, g4, g5]))
  pelt('calico', (x, y) => (soft(x, y) > 0.56 ? [ink, ink, g1] : other(x, y) > 0.52 ? [a1, a2, a3] : [g5, white, white]))
  pelt('tortoiseshell', (x, y) => (rough(x, y) + soft(x, y) > 1.02 ? [a1, a2, n3] : [ink, ink, n1]))
  pelt('siamese', () => [n3, n4, n5, white])
  pelt('golden', () => [n2, n3, n3, n4], 1.5)
  pelt('brindle', (x, y) => (bars(x, y, 10.6667, 4) ? [ink, ink, n1] : [n1, a1, n2]))
  pelt('husky', (x, y) => (soft(x, y) > 0.5 ? [g1, g2, g3] : [g4, g5, white]), 3)
  pelt('fox', () => [n1, a1, a1, a2], 2)
  pelt('rabbit', (x, y) => (rough(x, y) > 0.6 ? [n1, n2, g3] : [n2, g3, n4, g5]))
  // Short coats are nearly one colour, with a sheen
  const sleek = (name, at) => part(`pelt_${name}`, [0.62, 0.6], (x, y) => [at(x, y), 0.3 + nap(x, y) * 0.25 + soft(x, y) * 0.3, nap(x, y)])
  const ring = cells(5413, 5, 5, { jitter: 0.8 })
  sleek('horse_bay', () => [n1, a1, n2])
  sleek('horse_chestnut', () => [n1, a1, a1, a2])
  sleek('horse_black', () => [ink, ink, g1])
  sleek('horse_palomino', () => [n2, n3, a3, n4])
  sleek('horse_buckskin', () => [n2, n3, n4])
  sleek('horse_dapple', (x, y) => (ring(x, y).d < 0.3 ? [g4, g5] : [g2, g3, g4]))
  sleek('horse_pinto', (x, y) => (soft(x + (tuft(x, y) - 0.5) * 4, y) > 0.52 ? [n1, a1, n2] : [g5, white, white]))
  sleek('horse_white', () => [g4, g5, g6, white])
  // Shapes to cut markings from another coat, ragged as fur is
  const marking = (name, inside) => part(`patch_${name}`, [0.9, 0.6, { ...face, alpha: 'cutout' }], (x, y) => [[g5], 0.5, 0.5, { alpha: inside(Math.abs(x - 31.5 + (under(x, y) - 0.5) * 6), y + (tuft(x * 2, y) - 0.5) * 9) ? 1 : 0 }])
  marking('round', (u, y) => Math.hypot(u, y - 31.5) < 23)
  marking('stripe', (u, y) => u < 7 + Math.max(0, y - 38) * 0.3 && y > 6 && y < 58)
  marking('low', (u, y) => y > 24)
  marking('high', (u, y) => y < 38)
  part('patch_cloth', [0.9, 0.6, { ...face, alpha: 'cutout' }], (x, y) => [[g5], 0.5, 0.5, { alpha: x > 5 && x < 58 && y > 5 && y < 58 ? 1 : 0 }])
  pelt('cow_brown', (x, y) => (soft(x, y) > 0.55 ? [n1, a1, a1, n2] : [g5, n5, white, white]), 1)
  const blot = cells(5407, 5, 5, { jitter: 0.9 })
  pelt('dalmatian', (x, y) => (blot(x, y).d < 0.16 + blot(x, y).id * 0.16 ? [ink, ink, g1] : [g5, white, white]), 1)
  // Long coats hang in locks
  const shaggy = field(5411, [12, 3], 3), lank = (x, y) => shaggy(x + Math.sin(y * tau * 2 + x * tau) * 3, y)
  const coat = (name, ramp) => part(`pelt_${name}`, [0.9, 5], (x, y) => [ramp, 0.1 + lank(x, y) * 0.75 + (tuft(x, y) - 0.5) * 0.25, lank(x, y)])
  coat('highland', [n1, a1, a2, n3])
  coat('wolf', [ink, g1, g3, g4])
  coat('bear', [ink, ink, n1, n2])
  coat('yak', [ink, ink, ink, g1, g2])
  const rosette = cells(5405, 5, 5, { jitter: 0.6 })
  pelt('leopard', (x, y) => {
    const c = rosette(x, y)
    return c.d > 0.22 && c.d < 0.42 && Math.sin(Math.atan2(c.v, c.u) * 3 + c.id * 9) > -0.6 ? tone.black : c.d < 0.22 ? [a1, a2, n3] : [n2, a3, n4, n5]
  })
  part('pelt_sheep', [0.95, 5], (x, y) => {
    const c = lump(x, y), turn = Math.sin(c.d * 15 + Math.atan2(c.v, c.u)) * 0.5 + 0.5
    return [[n3, n4, n5, white, white], 0.35 + turn * 0.35 + (0.6 - c.d) * 0.4, 1 - c.d * 0.8 + turn * 0.2]
  })
  // Rows of vanes, each tip lying over the next row down
  const plume = (name, ramp, edge = ramp, r = 0.6) => part(`feathers_${name}`, [r, 2.5], (x, y) => {
    const row = Math.floor(y / 16), vane = (j, v) => {
      const u = mod(x + (j % 2) * 8, 16) - 7.5, d = Math.hypot(u / 8, Math.max(0, v - 14) / 8)
      return d <= 1 ? { u, v, d } : null
    }
    const p = vane(row - 1 + 4, mod(y, 16) + 16) ?? vane(row + 4, mod(y, 16)) ?? { u: 8, v: 0, d: 1 }
    const tip = p.d > 0.72 && p.v > 12, quill = Math.abs(p.u) < 0.8
    return [tip ? edge : ramp, quill ? 0.85 : 0.3 + p.v * 0.014 + (mod(p.v + Math.abs(p.u) * 1.2, 4) < 1.2 ? -0.12 : 0.06), 0.3 + p.v * 0.02 + (quill ? 0.15 : 0)]
  })
  plume('white', [g3, g5, g6, white], [g5, white])
  plume('brown', [ink, n1, n2, n3], [n3, n4])
  plume('black', [ink, ink, g1, b1], [g1, g2], 0.35)
  plume('pigeon', [g2, g3, g4, g5], [g1, g2], 0.5)
  plume('green', [gr1, gr2, gr3, gr4], [a3, a4], 0.45)
  plume('peacock', [t1, b1, b2, t2], [a3, gr3], 0.3)
  plume('hen', [n1, a1, n2, n3], [n5, white], 0.7)
  plume('rooster', [r1, r2, a2, a3], [t1, t2], 0.4)
  plume('barred', [ink, g1, g2], [g5, white], 0.7)
  plume('owl', [n1, n2, n4, n5], [n1, ink], 0.8)
  plume('flamingo', [k1, k2, k3, white], [k2, k3], 0.6)
  part('down', [1, 3], (x, y) => [[a3, a4, n5, white], 0.3 + nap(x, y) * 0.6 + (fine(x, y) - 0.5) * 0.2, nap(x, y)])
  // A cock's comb, and the plates down the front of a bird's leg
  part('comb_red', [0.6, 1.5], (x, y) => [[r1, r2, r2, r3], 0.35 + pore(x, y).d * 0.5, 1 - pore(x, y).d])
  part('claw_scutes', [0.5, 2], (x, y) => [[a1, a2, a3, a4], mod(y, 8) < 1 ? 0 : 0.8 - mod(y, 8) * 0.06, mod(y, 8) < 1 ? 0 : 1 - mod(y, 8) / 12])
  part('scales_fish', [0.2, 2, { metal: 0.3 }], (x, y) => {
    const row = Math.floor(y / 8), u = mod(x + (row % 2) * 4, 8) - 3.5, v = mod(y, 8), d = Math.hypot(u, v - 3)
    return d > 4.6 ? [[g1, b1], 0.4, 0] : [[g2, b3, g4, white], 0.8 - v * 0.08 + (soft(x, y) - 0.5) * 0.4, 1 - d * 0.12]
  })
}
