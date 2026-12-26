// One model for each item of armour, and how it goes onto anyone. Runs in any JS host.
// The tailor lays an item once, on a person of 1.71. Each corner of that model then knows its place on a body as tailor.js has them:
// the angle u round a limb, the height v along it, and its lift, which is how far it stands off the clothes there. To wear it, a
// corner goes to the same u and v of the wearer, as far above their clothes. So the triangles, the texture and the bones of an
// item are the same on everyone, and only its corners move. What is worn already counts as clothes for what comes next
import { add, cross, dot, sub, times, unit } from './bones.js'
import { ARMOUR, ORDER, dress } from './equipment.js'
import { rayAt, spotAt, tailor, transferPanel } from './tailor.js'

const SIDED = /^(arm|shoulder|hand|leg|foot|index_.|middle_.|ring_.|little_.)$/, BUILT = [0.31, 0.5], STEP = 10
// Who the models are made on
export const MODEL = { build: 'average', face: 'masculine' }
// The place and the pattern of each piece of an item, by the id that the tailor gives it
const piecesOf = name => {
  const out = new Map(), base = new Map()
  for (const [i, piece] of ARMOUR[name].on.entries()) for (const n of SIDED.test(piece.at ?? '') ? ['r', 'l'].filter(n => !piece.only || piece.only === n) : ['']) {
    const place = piece.onto ? base.get(piece.onto + n) : piece.at + (n && `_${n}`)
    if (piece.id) base.set(piece.id + n, place)
    out.set(`${name}/${i}${n}`, { place, piece })
  }
  return out
}
// Heights of the trunk are moved to where the arms and the neck of a body are. This is that, and the way back
const tuned = (name, v, { pit, neck }) => (name !== 'trunk' && name !== 'mantle' ? v : v <= 0 ? v : v < BUILT[0] ? (v / BUILT[0]) * pit : v < BUILT[1] ? pit + ((neck - pit) * (v - BUILT[0])) / (BUILT[1] - BUILT[0]) : neck + v - BUILT[1])
const untuned = (name, w, { pit, neck }) => (name !== 'trunk' && name !== 'mantle' ? w : w <= 0 ? w : w < pit ? (w / pit) * BUILT[0] : w < neck ? BUILT[0] + ((w - pit) / (neck - pit)) * (BUILT[1] - BUILT[0]) : BUILT[1] + w - neck)

// ---- The ground: how far out the clothes of someone are at a spot, from the middle of the limb. It is measured every 10 degrees
// and every 2 cm and is even between those, so that folds below do not show in what lies on them
function groundOf(who) {
  const nodes = new Map(), steps = name => {
    const f = who.places[name], long = Math.abs(f.marks.at(1) - f.marks[0]) || 1
    return (0.02 * f.size) / long
  }
  const raw = (name, i, j) => {
    const key = `${name}/${i}/${j}`
    if (!nodes.has(key)) {
      // The most of what is there and half a step to each side, so that nothing between two measures stands out above them
      const f = who.places[name], dv = steps(name), far = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].flatMap(([a, b]) => {
        const u = (i + a) * STEP, v = (j + b) * dv, spot = who.spotOn(name, u, v)
        return spot ? [Math.hypot(...sub(spot.at, rayAt(f, u, tuned(name, v, who.trunk)).from))] : []
      })
      nodes.set(key, far.length ? Math.max(...far) : null)
    }
    return nodes.get(key)
  }
  // A ray that slips between two limbs finds nothing. Then what is beside it counts
  const node = (name, i, j) => {
    for (const far of [0, 1, 2, 3]) {
      const near = far ? [[far, 0], [-far, 0], [0, far], [0, -far]].map(([a, b]) => raw(name, i + a, j + b)).filter(r => r !== null) : [raw(name, i, j)].filter(r => r !== null)
      if (near.length) return near.reduce((s, r) => s + r, 0) / near.length
    }
    return 0.05 * who.places[name].size
  }
  return (name, u, v) => {
    const x = u / STEP, y = v / steps(name), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j
    return (node(name, i, j) * (1 - a) + node(name, i + 1, j) * a) * (1 - b) + (node(name, i, j + 1) * (1 - a) + node(name, i + 1, j + 1) * a) * b
  }
}
// Where a point is on someone, and where a spot is in space
const spotOf = (who, ground, name, p) => {
  const f = who.places[name], { u, v, r } = spotAt(f, p), w = untuned(name, v, who.trunk)
  return { u, v: w, lift: (r - ground(name, u, w)) / f.size }
}
const pointOf = (who, ground, name, { u, v, lift }) => {
  const f = who.places[name], { from, way } = rayAt(f, u, tuned(name, v, who.trunk))
  return add(from, times(way, ground(name, u, v) + lift * f.size))
}

// ---- The model of an item: its triangles as they are on MODEL, and for each corner where that is on a body
const models = new Map()
export function modelOf(name, fits = {}) {
  if (models.has(name)) return models.get(name)
  const { slot } = ARMOUR[name], made = dress(MODEL, { [slot]: name }, fits), { who } = made, bare = tailor(made.rig, who.all.skin), ground = groundOf(bare), pieces = piecesOf(name), eps = 0.004
  const bound = (place, p) => spotOf(bare, ground, place, p), triangles = who.all.worn.filter(t => pieces.has(t.piece)).map(t => {
    const { place } = pieces.get(t.piece), rigid = t.loose && t.bone
    return { ...t, hid: undefined, place, ...(!rigid && { spots: t.p.map(p => bound(place, p)), leans: t.p.map((p, i) => bound(place, add(p, times(t.n[i], eps)))) }) }
  })
  // A plate is a bone, and what is pinned on rides on one. Its middle is bound as a corner is, with a spot above and one beside it to turn by
  const plates = Object.fromEntries(Object.entries(made.rig.plates).map(([id, plate]) => {
    const { place } = pieces.get(id), f = bare.places[place]
    return [id, { ...plate, place, axes: basis(f.way, f.side), spots: [plate.at, add(plate.at, times(f.way, eps)), add(plate.at, times(f.side, eps))].map(p => bound(place, p)) }]
  }))
  const panels = (made.rig.panels ?? []).map(({ points, ...sheet }) => ({
    ...sheet, spots: Array.from(sheet.free, (_,i) => bound(sheet.place,Array.from(points.subarray(3*i,3*i+3)))),
  }))
  models.set(name, { name, slot, triangles, plates, pieces, panels, size: Object.fromEntries(Object.entries(bare.places).map(([place, f]) => [place, f.size])) })
  return models.get(name)
}

// ---- Wearing. Gives what dress in equipment.js gives
const basis = (up, side) => {
  const y = unit(up), z = unit(cross(y, side))
  return [cross(z, y), y, z]
}
export function wear(look, loadout = {}, fits = {}) {
  const base = dress(look, loadout, fits, false), { rig, who } = base, skin = who.all.skin, worn = [], seen = [], plates = {}, robe = Object.values(loadout).some(name => ARMOUR[name]?.wear?.robe), eps = 0.004
  loadout = base.loadout
  // A plate counts as the bones that it rides on, for what is laid on it
  const bones = weights => (plates[weights[0][0]] ? bones(plates[weights[0][0]].weights) : weights)
  for (const slot of ORDER.filter(slot => loadout[slot])) {
    const model = modelOf(loadout[slot], fits), below = seen.length ? tailor(rig, [...skin, ...seen]) : who, ground = groundOf(below), put = (place, spot) => pointOf(below, ground, place, spot), turns = {}
    const gone = id => {
      const { piece } = model.pieces.get(id)
      return (piece.needs === 'neck' && who.places.neck.short) || (robe && piece.at === 'leg')
    }
    for (const [id, plate] of Object.entries(model.plates)) if (!gone(id)) {
      const [at, up, side] = plate.spots.map(spot => put(plate.place, spot)), now = basis(sub(up, at), sub(side, at)), size = who.places[plate.place].size / model.size[plate.place]
      plates[id] = { at, weights: plate.weights }
      turns[id] = { carry: p => add(at, times(turn(p, plate.at), size)), turn: (p, from = [0, 0, 0]) => now.reduce((sum, axis, k) => add(sum, times(axis, dot(plate.axes[k], sub(p, from)))), [0, 0, 0]) }
      function turn(p, from) { return turns[id].turn(p, from) }
    }
    // Retarget each sheet once alongside its render mesh. Node numbers
    // are local to the cached item until it joins the wearer's outfit.
    const offset = (rig.panels ?? []).reduce((n,s) => n+s.free.length,0)
    const shared = new Map()
    for (const { spots, ...sheet } of model.panels) {
      const points=Float32Array.from(spots.flatMap(spot=>put(sheet.place,spot)))
      rig.panels ??= []
      rig.panels.push({...sheet,points,start:sheet.start+offset,scale:who.places[sheet.place].size})
    }
    const laid = model.triangles.filter(t => !gone(t.piece)).map(t => {
      // What is pinned on keeps its shape, and is as large as its wearer
      if (!t.spots) return { ...t, p: t.p.map(turns[t.bone].carry), n: t.n.map(n => turns[t.bone].turn(n)) }
      const p = t.spots.map(spot => put(t.place, spot))
      if (model.panels.length) for(let j=0;j<3;j++) transferPanel(t.p[j],p[j],offset,shared)
      return { ...t, p, n: t.leans.map((spot, i) => unit(sub(put(t.place, spot), p[i]))) }
    })
    const outer = laid.filter(t => !t.under && !t.loose && !t.seam).map(t => ({ ...t, weights: t.weights.map(bones), of: t }))
    covered(who, model, outer, [...skin, ...seen])
    worn.push(...laid)
    seen.push(...outer)
  }
  return { ...base, rig: { ...rig, plates }, triangles: [...skin.filter(t => !t.hid), ...worn.filter(t => !t.hid), ...base.triangles.filter(t => t.piece?.endsWith('/drape'))] }
}
// Skin well inside a piece never shows, so it goes. A piece is seen as cells of 12 degrees by 3 cm, and what is under one with
// a piece all round it is inside
function covered(who, model, made, rest) {
  const U = 12
  for (const name of new Set(made.map(t => t.place))) {
    const f = who.places[name], long = Math.abs(f.marks.at(1) - f.marks[0]) || 1, V = (0.03 * f.size) / long, key = (i, j) => `${((i % 30) + 30) % 30}/${j}`, mine = new Map()
    for (const t of made) {
      const { hide, hold } = model.pieces.get(t.piece).piece
      if (t.place !== name || hide === false || hold === 'cape' || hold === 'skirt') continue
      const [a, b, c] = t.p, mid = (p, q) => times(add(p, q), 0.5)
      for (const p of [a, b, c, mid(a, b), mid(b, c), mid(c, a), times(add(add(a, b), c), 1 / 3)]) {
        const { u, v, r } = spotAt(f, p), k = key(Math.round(u / U), Math.round(v / V))
        mine.set(k, Math.max(mine.get(k) ?? 0, r))
      }
    }
    if (!mine.size) continue
    const inside = hair => p => {
      const { u, v, r } = spotAt(f, p), i = Math.round(u / U), j = Math.round(v / V), top = mine.get(key(i, j))
      return top !== undefined && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => mine.has(key(i + a, j + b))) && (hair || r < top + 0.004 * f.size)
    }
    for (const t of rest) if (!(t.of ?? t).hid && !t.loose && who.belongs(f, t) && t.p.every(inside(t.hair))) (t.of ?? t).hid = true
  }
}
