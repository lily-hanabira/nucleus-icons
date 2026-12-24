// What things and bodies can take before they give. Runs in any JS host.
// Strengths are in megapascals, which are newtons on a square millimetre, and psi turns them into pounds on a square inch. They are
// round figures for games and simulations, near what such a material or body does on average, and not for building or for medicine
import { dot, sub, times } from './bones.js'
import { blowOf, together } from './force.js'
import { measure } from './humanoid.js'
import { bodyWeighs, materialOf } from './mass.js'

export const psi = mpa => mpa * 145.038
// pulls is tensile strength, crushes compressive, shears sideways and bends when bent. marks is the pressure that leaves a mark, stiff is in
// gigapascals, and tough is the energy that a cut or a crack takes, in kilojoules for each square metre of it. What is brittle breaks with no warning
const of = (pulls, crushes, shears, bends, marks, stiff, tough, more) => ({ pulls, crushes, shears, bends, marks, stiff, tough, ...more })
const brittle = { brittle: true }
export const STRENGTH = {
  light: of(0, 0, 0, 0, 0, 0, 0), hair: of(200, 5, 50, 5, 5, 0.5, 12), food_light: of(0.1, 0.1, 0.05, 0.1, 0.05, 0.005, 0.2), flesh: of(0.5, 0.6, 0.3, 0.5, 0.5, 0.0005, 9), feathers: of(50, 1, 10, 2, 1, 0.05, 2),
  water: of(0, 0, 0, 0, 0, 0.001, 0.15), label: of(30, 5, 15, 20, 8, 2, 3), food: of(0.6, 0.8, 0.3, 0.5, 0.4, 0.004, 0.6), box: of(12, 1.5, 5, 8, 1, 0.8, 4), book: of(25, 20, 10, 20, 8, 1.5, 6),
  foliage: of(3, 0.5, 1, 1, 0.3, 0.02, 0.8), soil: of(0.02, 0.25, 0.05, 0.02, 0.2, 0.05, 0.6), cloth: of(45, 5, 20, 5, 15, 0.1, 18), leather: of(22, 12, 14, 10, 20, 0.15, 24), foam: of(0.15, 0.1, 0.1, 0.15, 0.05, 0.001, 0.3),
  rubber: of(17, 30, 12, 10, 12, 0.01, 22), glass: of(33, 900, 30, 45, 2500, 70, 0.01, brittle), gold: of(120, 205, 80, 150, 250, 78, 40), gem: of(60, 1000, 60, 100, 4000, 80, 0.02, brittle), anvil: of(700, 1500, 450, 900, 2200, 205, 60),
  cast: of(200, 750, 220, 280, 1900, 110, 4, brittle), copper: of(220, 220, 150, 250, 700, 115, 90), girder: of(400, 400, 240, 400, 1400, 205, 150), armour: of(900, 1100, 520, 900, 3200, 205, 110), hull: of(310, 310, 205, 310, 1050, 70, 30),
  steel: of(370, 370, 220, 370, 1250, 200, 120), stone: of(8, 130, 12, 12, 900, 45, 0.1, brittle), concrete: of(3, 30, 4, 4, 350, 28, 0.1, brittle), ceramic: of(35, 350, 30, 60, 2400, 60, 0.04, brittle), plaster: of(1.5, 8, 1, 3, 25, 3, 0.03, brittle),
  brick: of(3, 20, 4, 4, 300, 15, 0.08, brittle), wood: of(80, 45, 9, 75, 35, 11, 25), wax: of(1, 3, 0.8, 1.5, 2, 0.2, 0.5), plastic: of(40, 60, 28, 60, 100, 2.2, 4), skin: of(18, 20, 10, 10, 9, 0.02, 14), bone: of(125, 175, 65, 165, 330, 17, 3.2), hide: of(26, 30, 18, 16, 16, 0.06, 26),
}
export const strengthOf = texture => {
  const name = STRENGTH[texture] ? texture : materialOf(texture).name
  return { name, ...STRENGTH[name] }
}

// ---- What a straight piece can bear, from its material and how wide, deep and long it is in metres: newtons when it is pulled, pushed
// from its ends, cut across, and bent in the middle or at the end. stands is how many kilos can lie on its middle for good, with half to spare
export function beamOf(texture, { wide, deep = wide, long }) {
  const s = strengthOf(texture), a = wide * deep * 1e6, w = wide * 1000, d = deep * 1000, l = long * 1000, thin = Math.min(w, d), sag = (Math.PI ** 2 * s.stiff * 1000 * (Math.max(w, d) * thin ** 3)) / 12 / l ** 2, bent = (s.bends * w * d * d) / 6
  return { pull: s.pulls * a, push: Math.min(s.crushes * a, sag), shear: s.shears * a, bend: (bent * 4) / l, end: bent / l, stands: (bent * 4) / l / 9.81 / 2 }
}

// ---- Bodies. For a grown person: the newtons of a blunt blow that break the part, of a pull and of a push along it that it cannot take, how much
// it gives, its share of the weight that a blow moves, and how thick skin, flesh and bone are there in millimetres. harm is what happens when it breaks
const part = (bone, blunt, pull, push, stiff, share, [skin, flesh, hard, wide], harm) => ({ bone, blunt, pull, push, stiff, share, layers: { skin, flesh, bone: hard }, wide, harm })
const BODY = {
  head: part('head', 5200, 3300, 9000, 7e5, 0.07, [3, 4, 7, 150], 'skull'), jaw: part('jaw', 2900, 1500, 3500, 4e5, 0.07, [2, 6, 11, 90], 'jaw'), nose: part('head', 550, 300, 800, 1.5e5, 0.07, [2, 4, 3, 30], 'nose'),
  neck: part('head', 3900, 3300, 4000, 1.2e5, 0.08, [2, 35, 25, 110], 'neck'), chest: part('chest', 3500, 9000, 8800, 1.1e5, 0.35, [3, 22, 8, 300], 'ribs'), belly: part('hips', 4200, 6000, 6500, 3e4, 0.35, [3, 110, 30, 290], 'organs'), hips: part('hips', 6200, 9000, 9500, 2e5, 0.4, [3, 35, 18, 310], 'pelvis'),
  shoulder: part('upper', 3000, 2400, 5000, 1.8e5, 0.1, [2, 14, 12, 120], 'collarbone'), upper_arm: part('upper', 3400, 3500, 5200, 1.6e5, 0.05, [2, 28, 22, 90], 'humerus'), forearm: part('fore', 2600, 2500, 3600, 1.6e5, 0.035, [2, 16, 13, 70], 'forearm'), hand: part('hand', 1500, 900, 2000, 2.5e5, 0.012, [2, 4, 8, 85], 'hand'),
  thigh: part('thigh', 4300, 7000, 8200, 1.2e5, 0.16, [2, 55, 28, 150], 'femur'), knee: part('shin', 4000, 3500, 7000, 3e5, 0.12, [2, 5, 30, 110], 'kneecap'), shin: part('shin', 3400, 4500, 6000, 3e5, 0.08, [2, 5, 24, 100], 'shinbone'), foot: part('foot', 1900, 1800, 4500, 3e5, 0.02, [3, 8, 14, 95], 'foot'),
}
export const PARTS = Object.keys(BODY)
// How all of that is for one body. A bone bears by how thick it is, so a head that is twice as wide takes four times as much. The bones of
// ogres and their kin are denser and their hide is thicker, and fat and muscle take some of a blow
export function bodyOf(rig, { kilos = bodyWeighs(rig) } = {}) {
  const m = measure(rig), { weight = 0, muscle = 0, masculine = 0 } = rig, brute = Math.max(0, rig.brute ?? 0), fat = Math.max(0, weight), { limbs, girth, hips, shoulders } = m.wide, dense = (1 + brute * 0.45) * (1 + masculine * 0.08) * (1 + muscle * 0.12)
  const sizes = { head: m.head, jaw: m.head, nose: m.head, neck: (girth + shoulders) / 2, chest: (girth + shoulders) / 2, belly: girth, hips: (girth + hips) / 2, shoulder: shoulders, hand: m.hands, foot: m.feet }
  const trunk = new Set(['neck', 'chest', 'belly', 'hips'])
  return Object.fromEntries(PARTS.map(name => {
    const own = BODY[name], size = sizes[name] ?? limbs, bears = size * size * dense, soft = trunk.has(name) ? 1 + fat * 0.9 + muscle * 0.25 : 1 + fat * 0.35 + muscle * 0.45, { skin, flesh, bone } = own.layers
    const layers = { skin: skin * size * (1 + brute * 1.2), flesh: flesh * size * (name === 'head' || name === 'nose' ? 1 : soft), bone: bone * size * (1 + brute * 0.2) }, kept = name === 'head' ? own.share * 75 * size ** 3 * (1 + brute * 0.1) : own.share * kilos
    const across = (own.wide * size) / 1000, solid = layers.bone * across * 1000 * 0.35
    return [name, {
      name, bone: own.bone, harm: own.harm, kilos: kept, size, layers, hide: brute > 0.4 ? 'hide' : 'skin', stiff: own.stiff * size * dense / (trunk.has(name) ? 1 + fat * 0.5 : 1),
      newtons: { blunt: own.blunt * bears * (trunk.has(name) ? 1 + fat * 0.35 + muscle * 0.15 : 1), pull: own.pull * bears, push: own.push * bears }, across,
      // The same as pressures. stands is how many kilos can rest on it for good, which is far less than a short blow
      mpa: { skin: STRENGTH[brute > 0.4 ? 'hide' : 'skin'].pulls, flesh: STRENGTH.flesh.crushes, bone: STRENGTH.bone.crushes * dense, bends: STRENGTH.bone.bends * dense }, area: solid, stands: (own.push * bears * 0.25) / 9.81,
    }]
  }))
}

// ---- What a blow does. blow says { way, kilos, speed, area, long, stiff }, with area in square millimetres, hard the pressure at which it gets blunt itself, and long how much of an edge meets
// it in metres. target is a part from bodyOf, or { texture, size, kilos } for a thing, where size is in metres. covers is what is over it, from the
// outside in, as [{ texture, thick }] in millimetres. Gives the physics of it with { result, depth, harm, share }, where share is the part of
// what it can take, so 1 and more means that it broke
export function effectOf(blow, target, covers = []) {
  const living = Boolean(target.layers), { way = 'blunt', hard = 2000, area = 400, long = way === 'edge' ? 0.08 : 0.02 } = blow, made = living ? null : strengthOf(target.texture ?? 'plastic')
  const pads = covers.map(c => ({ ...strengthOf(c.texture), thick: c.thick ?? 1.5 })), press = Math.max(area, living ? 150 : 30), wideAs = Math.sqrt(press) / 1000
  const soft = pads.map(p => (p.stiff * 1e9 * press * 1e-6 * 8) / (p.thick / 1000)), own = living ? target.stiff : 2 * made.stiff * 1e9 * wideAs, stiff = together(blow.stiff ?? 8e6, own, ...soft)
  const hit = blowOf({ kilos: blow.kilos, speed: blow.speed, onto: target.kilos ?? Infinity, stiff, area, bounce: living ? 0.05 : made.brittle ? 0.1 : 0.3 })
  const out = { ...hit, way, stiff, depth: 0, cuts: [] }
  // Sharp things go in as long as they press harder than each layer can take, and every millimetre costs energy
  let left = hit.joules, through = true
  if (way !== 'blunt') {
    const layers = [...pads, ...(living ? [{ ...STRENGTH[target.hide], name: 'skin', thick: target.layers.skin }, { ...STRENGTH.flesh, name: 'flesh', thick: target.layers.flesh }, { ...STRENGTH.bone, name: 'bone', thick: target.layers.bone }] : [{ ...made, thick: Math.min(...(target.size ?? [0.1])) * 1000 }])]
    for (const layer of layers) {
      // What is hard is met by all of the force at once
      const pushed = blow.speed * Math.sqrt(together(blow.stiff ?? 8e6, 2 * Math.max(layer.stiff, 0.05) * 1e9 * Math.sqrt(area) / 1000) * (hit.joules * 2 / blow.speed ** 2)) * Math.sqrt(left / hit.joules), cost = Math.max(layer.tough * 1000 * long * (way === 'point' ? 3 : 2.2), layer.marks * area)
      if (pushed / area < layer.marks || layer.marks > hard * 0.95 || left <= 0.01) {
        through = false
        break
      }
      const deep = Math.min(layer.thick / 1000, left / cost)
      left -= deep * cost
      out.depth += deep
      out.cuts.push({ layer: layer.name, mm: deep * 1000, all: deep * 1000 >= layer.thick - 1e-6 })
      if (deep * 1000 < layer.thick - 1e-6) {
        through = false
        break
      }
    }
    out.through = through
  }
  // Whatever did not go into cutting still pushes
  const pushed = hit.newtons * Math.sqrt(Math.max(0, left) / (hit.joules || 1))
  if (living) {
    const bones = out.cuts.find(c => c.layer === 'bone'), share = Math.max(pushed / target.newtons.blunt, bones ? bones.mm / target.layers.bone : 0), g = pushed / (target.kilos * 9.81)
    out.share = share
    out.g = g
    out.harm = share >= 1 ? target.harm : null
    out.result = bones?.all && way === 'edge' && /neck|arm|hand|thigh|shin|foot/.test(target.name) ? 'severed' : bones?.all ? 'pierced' : share >= 1.8 ? 'crushed' : share >= 1 ? 'broken' : out.cuts.some(c => c.layer === 'flesh' && c.mm > 1) ? 'cut' : out.cuts.some(c => c.layer === 'skin') ? 'grazed' : pushed / Math.max(area, 300) > 1.2 || share > 0.35 ? 'bruised' : 'unhurt'
    // A head that is stopped too fast, whether or not anything breaks
    if (/head|jaw|nose/.test(target.name)) out.stunned = g > 90 * target.size
    return out
  }
  const [thin, wide, span] = [...(target.size ?? [0.1, 0.1, 0.1])].sort((a, b) => a - b).map(v => v * 1000), held = target.held ?? true
  // Something thin breaks by bending, and something thick by being crushed where it is hit
  const bending = held ? Math.max((2 / 3) * made.bends * wide * thin * thin / span, 0) : Infinity, plate = made.bends * thin * thin * 1.2, crushing = made.crushes * Math.max(area, 30) * (thin > 60 ? 12 : 3), most = Math.min(Math.max(bending, plate * 0.3), Math.max(plate, 1), crushing)
  out.share = pushed / most
  out.bears = most
  out.result = through && way !== 'blunt' ? 'cut_through' : out.share >= 1 ? 'broken' : made.brittle && out.share > 0.6 ? 'cracked' : out.depth > 0.0005 ? 'cut' : pushed / area > made.marks ? 'dented' : 'holds'
  return out
}

// ---- Which part of a body a point belongs to, from its bones. limb says that it is on an arm or a leg, and not on the trunk beside it
export function partAt(b, p, size = 1, limb = false) {
  const near = (from, to) => {
    const d = sub(b[to].at, b[from].at), k = Math.max(0, Math.min(1, dot(sub(p, b[from].at), d) / (dot(d, d) || 1)))
    return [Math.hypot(...sub(sub(p, b[from].at), times(d, k))), k]
  }
  const y = dot(sub(p, b.head.at), b.head.axes[1]) / size, z = dot(sub(p, b.head.at), b.head.axes[2]) / size, up = dot(sub(p, b.hips.at), b.hips.axes[1]), trunk = dot(sub(b.head.at, b.hips.at), b.hips.axes[1])
  if (y > 0.0) return y < 0.045 && z > 0.02 ? 'jaw' : z > 0.085 && y < 0.1 && Math.abs(dot(sub(p, b.head.at), b.head.axes[0])) < 0.025 * size ? 'nose' : 'head'
  const limbs = ['r', 'l'].flatMap(n => [[...near(`upper_${n}`, `fore_${n}`), k => (k < 0.2 ? 'shoulder' : 'upper_arm')], [...near(`fore_${n}`, `hand_${n}`), () => 'forearm'], [Math.hypot(...sub(p, b[`upright_${n}`].at)), 0, () => 'hand'], [...near(`thigh_${n}`, `shin_${n}`), k => (k > 0.88 ? 'knee' : k < 0.12 ? 'hips' : 'thigh')], [...near(`shin_${n}`, `foot_${n}`), k => (k < 0.1 ? 'knee' : k > 0.95 ? 'foot' : 'shin')]])
  const [far, k, name] = limbs.sort((a, c) => a[0] - c[0])[0], share = up / trunk
  if (limb || far < 0.06 * size || share < -0.05) return name(k)
  return share > 0.9 ? 'neck' : share > 0.45 ? 'chest' : share > 0.12 ? 'belly' : 'hips'
}
