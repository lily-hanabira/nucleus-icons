// What makes a thing look made by hand of wood that was split, not bought by the plank. It goes over parts that are
// already made and works on the boxes of wood among them:
// - every timber has its edges cut back, and is a little thicker or thinner than the one next to it
// - a wide flat piece becomes the boards it would be made of, of uneven width, with gaps, and ends that do not line up
// - a door gets the two ledges that hold its boards together
// - boards are nailed at their ends, posts are pegged where rails go into them, and some timbers have split from an end
// It is given a seed, so a piece is rough in the same way whenever it is made, and it keeps bones, so doors still open.
// The seed also picks the hand that made it, so two finishes of one piece are two builds and not one recoloured:
// - a door is ledged, ledged and braced, hung on iron straps, or studded along its ledges
// - rails come through their posts as tenons, or do not, and where there are no nails posts may be lashed with rope
// - a top may have cleats under its ends, and no two boards are alike: each has its own width, thickness and length, narrows toward one end, sits a
//   little off true and leaves a gap of its own beside it
import { random } from '../pixels.mjs'
import { box, tube } from '../prop-lib.mjs'

const WOOD = /^wood_/, AXES = ['x', 'y', 'z'], DARK = 'wood_oak_bog', SPLIT = 'laminate_black'
const most = 96, DOORS = ['ledged', 'braced', 'strapped', 'studded'], ROPE = 'rope_coil'

// thick makes thin boards that much thicker, up to stout. nails is what they are of, or nothing for none
export function roughened(parts, seed, { thick = 1, stout = 0.06, boards = true, nails = 'iron_wrought', pegs = true, splits = 0.35, door, tenons, cleats, lashed } = {}) {
  const next = random(seed), out = [], extra = [], keep = p => ({ ...(p.bone && { bone: p.bone }) })
  const picked = DOORS[Math.floor(next() * 4)], hand = { door: door ?? (picked === 'strapped' && !nails ? 'braced' : picked), tenons: tenons ?? next() < 0.55, cleats: cleats ?? next() < 0.6, lashed: lashed ?? (!nails && next() < 0.8) }
  const tilt = (off, length) => +(((next() - 0.5) * 2 * Math.atan(off / length) * 180) / Math.PI).toFixed(2)
  const timber = (p, size, at, along) => {
    const bevel = +Math.min(0.018, Math.min(...size) * 0.25).toFixed(4)
    return { ...p, size: size.map(v => +v.toFixed(4)), at: at.map(v => +v.toFixed(4)), bevel, ...(along && { along }) }
  }
  // Which way a face of a part looks out from the piece: up, toward the front, or away from the middle
  const outward = (p, axis, at = p.at) => (axis === 1 ? 1 : axis === 2 ? (p.bone || at[2] >= -0.01 ? 1 : -1) : at[0] >= 0 ? 1 : -1)
  const detail = (p, size, at) => {
    if (extra.length >= most) return
    const thin = size.indexOf(Math.min(...size)), long = size.indexOf(Math.max(...size)), wide = 3 - thin - long, way = outward(p, thin, at), mid = [at[0], at[1] + size[1] / 2, at[2]]
    const face = mid[thin] + (way * size[thin]) / 2, spot = (a, b, lift = 0) => { const q = [...mid]; q[long] += a; q[wide] += b; q[thin] = face + way * lift; return q }
    const flat = (stuff, across, run, high, q) => { const s = [0, 0, 0]; s[long] = run; s[wide] = across; s[thin] = high; return box(stuff, s.map(v => +v.toFixed(4)), [q[0], q[1] - s[1] / 2, q[2]].map(v => +v.toFixed(4)), { ...keep(p), shadow: false }) }
    // Boards are nailed near each end
    if (nails && size[thin] <= 0.07 && size[long] >= 0.3 && size[wide] >= 0.06) for (const end of [-1, 1]) extra.push(flat(nails, 0.014, 0.014, 0.006, spot(end * (size[long] / 2 - 0.035 - next() * 0.02), (next() - 0.5) * size[wide] * 0.4, 0.002)))
    // Posts are pegged through, near the top and lower down, where a rail would go into them
    if (pegs && long === 1 && size[1] >= 0.35 && size[0] <= 0.16 && size[2] <= 0.16 && size[0] >= 0.05) {
      const front = at[2] >= -0.01 ? 1 : -1, peg = p.texture === DARK ? 'wood_oak_hewn' : DARK
      const side = at[0] >= 0 ? 1 : -1
      for (const up of size[1] > 0.7 ? [size[1] - 0.07, size[1] * 0.3] : [size[1] - 0.07]) {
        if (hand.lashed) extra.push(tube(ROPE, Math.max(size[0], size[2]) * 0.73, 0.04, [at[0], at[1] + up - 0.06, at[2]], { sides: 8, open: 'both', double: true, ...keep(p) }))
        else if (hand.tenons) extra.push(box(peg, [0.034, 0.05, +Math.min(0.034, size[2] * 0.5).toFixed(3)], [+(at[0] + side * (size[0] / 2 + 0.012)).toFixed(4), +(at[1] + up - 0.025).toFixed(4), at[2]], { bevel: 0.006, ...keep(p) }))
        extra.push(tube(peg, 0.011, 0.014, [at[0] + (next() - 0.5) * 0.01, at[1] + up, at[2] + (front * size[2]) / 2 - front * 0.004], { sides: 6, turn: [front * 90, 0, 0], ...keep(p) }))
      }
    }
    // And some have split along the grain from an end
    if (size[long] >= 0.45 && size[wide] >= 0.05 && next() < splits) {
      const end = next() > 0.5 ? 1 : -1, run = 0.1 + next() * Math.min(0.3, size[long] * 0.3)
      extra.push(flat(SPLIT, 0.005, run, 0.002, spot(end * (size[long] / 2 - run / 2), (next() - 0.5) * size[wide] * 0.5, 0.0012)))
    }
  }
  for (const p of parts) {
    if (p.shape !== 'box' || !WOOD.test(p.texture ?? '') || p.faces || p.crop || Math.max(...p.size) < 0.16) { out.push(p); continue }
    const size = [...p.size], thin = size.indexOf(Math.min(...size)), plain = !p.turn && !p.taper
    if (thick > 1 && size[thin] >= 0.012 && size[thin] < stout) size[thin] = Math.min(stout, size[thin] * thick)
    const others = [0, 1, 2].filter(i => i !== thin), panel = plain && boards && size[thin] >= 0.012 && size[thin] <= 0.08 && others.every(i => size[i] >= 0.3)
    if (!panel) {
      const long = size.indexOf(Math.max(...size)), k = 1 + (next() - 0.5) * 0.1, sized = plain ? size.map((v, i) => (i === long ? v : v * k)) : size, free = plain && !p.bone
      // Nothing is quite straight: a rail sits a little off level and off square, and a post is not the same at both ends
      const bent = !free ? {} : long === 1 ? { taper: [+(0.93 + next() * 0.1).toFixed(3), +(0.93 + next() * 0.1).toFixed(3)] } : { turn: long === 0 ? [0, tilt(0.004, size[0] / 2), tilt(0.003, size[0] / 2)] : [tilt(0.003, size[2] / 2), tilt(0.004, size[2] / 2), 0] }
      out.push({ ...timber(p, sized, p.at), ...bent })
      if (plain) detail(p, sized, p.at)
      continue
    }
    // Boards run up a thing that stands and along one that lies, and are cut across the other way
    const run = thin === 1 ? (size[0] >= size[2] ? 0 : 2) : 1, cut = 3 - thin - run, n = Math.max(2, Math.min(8, Math.round(size[cut] / 0.17))), shares = [...Array(n)].map(() => 0.75 + next() * 0.5), whole = shares.reduce((a, b) => a + b, 0)
    let from = -size[cut] / 2
    for (const share of shares) {
      const w = (size[cut] * share) / whole, own = [0, 0, 0], at = [...p.at], short = next() * Math.min(0.03, size[run] * 0.025), gap = next() < 0.2 ? 0.008 + next() * 0.006 : 0.002 + next() * 0.004, k = +(0.88 + next() * 0.2).toFixed(3)
      own[run] = size[run] - short
      own[cut] = (w - gap) * Math.min(1, 1 / k)
      own[thin] = size[thin] * (0.82 + next() * 0.36)
      at[cut] += from + w / 2
      if (run === 1) at[1] += next() * short * 0.5
      else at[run] += (next() - 0.5) * short
      // The top of a top is nearly level, so what stands on it stands, and the boards differ underneath
      if (thin === 1) at[1] = p.at[1] + size[1] - own[1] + (next() - 0.5) * 0.006
      from += w
      const lean = tilt(0.005, own[run]), bow = tilt(0.004, own[run]), roll = +((next() - 0.5) * 1.6).toFixed(2)
      // A board is made standing and laid down, so it can narrow toward one end whichever way it runs
      if (run === 1) out.push({ ...timber(p, own, at), taper: thin === 2 ? [k, 1] : [1, k], turn: thin === 2 ? [bow, 0, lean] : [lean, 0, bow] })
      else if (run === 0) out.push({ ...timber(p, [own[1], own[0], own[2]], [at[0] - own[0] / 2, at[1] + own[1] / 2, at[2]]), taper: [1, k], turn: [roll, lean, +(-90 + bow).toFixed(2)] })
      else out.push({ ...timber(p, [own[0], own[2], own[1]], [at[0], at[1] + own[1] / 2, at[2] - own[2] / 2]), taper: [k, 1], turn: [+(90 + bow).toFixed(2), lean, 0] })
      detail(p, own, at)
    }
    // Cleats under the ends of a top hold its boards flat
    if (hand.cleats && thin === 1 && !p.bone && p.at[1] > 0.3 && size[run] >= 0.6) for (const end of [-1, 1]) {
      const own = [0, 0.032, 0], at = [p.at[0], p.at[1] - 0.032, p.at[2]]
      own[run] = 0.07
      own[cut] = size[cut] * 0.9
      at[run] += end * (size[run] / 2 - 0.13)
      out.push(timber(p, own, at, AXES[cut]))
    }
    // What holds the boards of a door together
    if (p.bone && thin === 2 && size[1] > 0.5) {
      const z = p.at[2] + size[2] / 2, stud = nails ?? DARK
      for (const up of [0.24, 0.7]) {
        const y = p.at[1] + size[1] * up
        if (hand.door === 'strapped') out.push(box(nails, [+(size[0] * 0.82).toFixed(3), 0.045, 0.01], [p.at[0], +y.toFixed(4), +(z + 0.005).toFixed(4)], { ...keep(p), bevel: 0.003 }))
        else out.push(timber(p, [size[0] * 0.92, 0.075, 0.02], [p.at[0], y, z + 0.01], 'x'))
        if (hand.door === 'studded') for (let x = -size[0] * 0.4; x <= size[0] * 0.4 + 0.001; x += 0.09) out.push(box(stud, [0.02, 0.02, 0.01], [+(p.at[0] + x).toFixed(4), +(y + 0.027).toFixed(4), +(z + 0.024).toFixed(4)], { ...keep(p), shadow: false }))
      }
      if (hand.door === 'braced') {
        const rise = size[1] * 0.46 - 0.075, across = size[0] * 0.8
        out.push({ ...timber(p, [Math.hypot(across, rise), 0.07, 0.018], [p.at[0], p.at[1] + size[1] * 0.47, z + 0.009], 'x'), turn: [0, 0, +((Math.atan2(rise, across) * 180) / Math.PI).toFixed(1)] })
      }
    }
  }
  return [...out, ...extra]
}
