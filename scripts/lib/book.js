// Books that open, and pages that turn. Runs in any JS host.
// Every book is a Book, whatever it is bound in, so all of them stand, lie, open and turn in the same way. bindings.js says
// what covers they get. A book stands on its tail with the spine to +z and the front cover to +x, as it does on a shelf.
// rig is { kind: 'book', block: [thick, high, wide], board, groove, square, bulge, pad, foot, stiff, pages, page }. stiff is a back that keeps its
// shape, as a wire does, and foot how far studs on the covers hold it off a table. pages is how many leaves turn, and page the one it opens at. A stance is { open: { cover, page }, lying, over }:
// how far it is open from 0 to 1, how many leaves have been turned, with half a leaf being one in the air, whether it lies on a table, and
// how many leaves are in the air at once
import { add, blended, clamp, ease, inside, mix, through, times } from './bones.js'

// Eight loose leaves are enough for any number of pages. One that is covered goes round to the other side, and what is
// printed on them comes round every four. STRIPS is how many parts a leaf bends in
export const LEAVES = 8, STRIPS = 12
const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)), still = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], THIN = 0.0003, FINE = 5
const known = new WeakMap()

// How a cover is laid out on its texture: the back, the spine and the front side by side, as a jacket is, and three patches on the right
// that have its plain colour, what is under it, and the headband
export const SHEET = [256, 128]
export function layout([w, h, d]) {
  const [W, H] = SHEET, high = Math.min(H, Math.floor((248 / (w * 2 + d)) * h)), each = high / h, front = Math.floor(w * each), spine = Math.max(4, Math.floor(d * each)), inset = 0.04
  const area = (x, y, a, b) => [(x + inset) / W, (y + inset) / H, (x + a - inset) / W, (y + b - inset) / H]
  return { high, front, spine, back: area(0, 0, front, high), side: area(front, 0, spine, high), face: area(front + spine, 0, front, high), wrap: area(250, 2, 4, 38), lining: area(250, 46, 4, 36), band: area(250, 90, 4, 36) }
}
// A part of one of those areas, from 0 to 1 both ways
export const within = ([x0, y0, x1, y1], [a, b, c, d]) => [mix(x0, x1, a), mix(y0, y1, b), mix(x0, x1, c), mix(y0, y1, d)]

export class Book {
  constructor({ block: [thick, high, wide], board, groove, square, bulge = 0, pad = 0, foot = 0, stiff = false, pages = 160, page = Math.round(pages * 0.4) }) {
    Object.assign(this, { thick, high, wide, board, groove, square, bulge, pad, foot, stiff, pages, page })
    // The hinge of both covers is at this depth, and the middle of the book at 0
    this.hinge = (wide + square) / 2
  }
  // The same one for the same rig
  static of(rig) {
    return known.get(rig) ?? known.set(rig, new Book(rig)).get(rig)
  }
  // How far along a leaf each of its joints is
  get joints() { return range(STRIPS + 1, i => (i / STRIPS) * this.wide) }
  // As it is made: shut, with half the pages on either side
  get made() {
    const { thick, hinge, wide } = this, spot = (x, z = hinge) => ({ at: [x, 0, z], axes: still }), line = (name, x) => this.joints.map((v, k) => [`${name}_${k}`, spot(x, hinge - v)])
    return { body: spot(0, 0), spine: spot(0), front: spot(thick / 2), back: spot(-thick / 2), clasp: spot(-thick / 2 - this.board, hinge - wide - this.square), ...Object.fromEntries([...line('left', thick / 2), ...line('right', -thick / 2), ...range(LEAVES, i => line(`leaf_${i}`, 0)).flat()]) }
  }
  // Where a table is under it. The back cover stays flat on it while the front one opens
  lies(turn, lying) {
    const s = Math.sin(turn), c = Math.cos(turn), { thick, hinge, wide, high, square, board, pad, foot } = this, axes = [[-s, c, 0], [0, 0, -1], [-c, -s, 0]], shut = -(wide + square) / 2, down = { at: add([mix(shut, thick / 2, turn / (Math.PI / 2)), board + pad + foot, high / 2 + square], times(through(axes, [-thick / 2, 0, hinge]), -1)), axes }
    if (lying >= 1) return down
    return lying <= 0 ? { at: [0, 0, 0], axes: still } : { at: times(down.at, lying), axes: blended(still, axes, lying) }
  }
  // The bones of a stance. Leaves are sewn in side by side at the hinge, rise from there, and bend over the corner of
  // their cover, so that each one lies on the next
  bones({ open: { cover = 0, page = this.page } = {}, lying = 0, over = 1, as }) {
    if (as === 'made') return this.made
    const { thick, hinge, wide, board, square, bulge, pad, stiff, pages } = this, turn = clamp(cover, 0, 1) * (Math.PI / 2), now = clamp(page, 0, pages), split = thick * (0.5 - now / pages), joints = this.joints, root = this.lies(turn, lying), out = {}
    const s = Math.sin(turn), c = Math.cos(turn), set = (name, at, axes) => { out[name] = { at: add(root.at, through(root.axes, at)), axes: inside(root.axes, axes) } }
    // A cover turns round the corner of the pages. side is 1 for the front
    const hung = side => ({ at: [(side * thick) / 2, 0, hinge], axes: [[c, 0, side * s], still[1], [-side * s, 0, c]] }), front = hung(1), back = hung(-1)
    // A line that leaves the hinge at x and points further to the side the further it goes. lean gives that in radians
    const curve = (x, lean) => {
      const points = [[x, 0, hinge]]
      let [px, pz] = [x, hinge]
      for (const k of range(STRIPS * FINE, i => i)) {
        const a = lean(((k + 0.5) / (STRIPS * FINE)) * wide)
        px += (Math.sin(a) * wide) / (STRIPS * FINE)
        pz -= (Math.cos(a) * wide) / (STRIPS * FINE)
        if ((k + 1) % FINE === 0) points.push([px, 0, pz])
      }
      return points
    }
    const bend = (v, high) => Math.min(v / Math.max(high, 1e-5), turn)
    set('body', [0, 0, 0], still)
    set('front', front.at, front.axes)
    set('back', back.at, back.axes)
    // The spine goes flat under an open book, down to where its covers lie
    const flat = bulge && !stiff ? Math.min(1, (board * 0.4) / bulge) : 1, low = mix(1, flat, s)
    set('spine', [0, 0, hinge + (board + pad - bulge * flat) * s], [[1, 0, 0], still[1], [0, 0, low]])
    // A clasp lets go before the cover moves far, and lies out flat beyond it
    const free = ease(clamp(cover * 5, 0, 1)) * (Math.PI / 2), hook = [[Math.cos(free), 0, -Math.sin(free)], still[1], [Math.sin(free), 0, Math.cos(free)]]
    set('clasp', add(back.at, through(back.axes, [-board, 0, -wide - square])), inside(back.axes, hook))
    // Both stacks of pages, as thick as the number in them
    for (const [name, side] of [['left', 1], ['right', -1]]) {
      const high = Math.max(THIN, (thick / 2 - split * side)), low = curve((side * thick) / 2, () => side * turn), top = curve((side * thick) / 2 - side * high, v => side * bend(v, high))
      for (const k of joints.keys()) {
        const a = side * turn
        set(`${name}_${k}`, low[k], [times([0, 1, 2].map(i => low[k][i] - top[k][i]), (side * 2) / thick), still[1], [-Math.sin(a), 0, Math.cos(a)]])
      }
    }
    const first = Math.floor(now) - 4
    for (const i of range(LEAVES, v => v)) {
      const leaf = first + ((((i - first) % LEAVES) + LEAVES) % LEAVES), turned = clamp((now - leaf) / over, 0, 1), away = leaf < 0 || leaf >= pages
      // Those under the top one sink into the stack
      const deep = side => clamp(THIN - (side > 0 ? Math.max(0, (now - leaf) / over - 1) : Math.max(0, leaf - now)) * THIN * 0.6, -THIN, THIN), x = clamp(split + mix(deep(-1), -deep(1), turned), -thick / 2 + THIN, thick / 2 - THIN)
      // The edge that a finger lifts goes first, and the rest follows
      const lean = v => {
        const t = ease(clamp(turned * 1.45 - 0.45 * (1 - v / wide), 0, 1))
        return mix(-bend(v, x + thick / 2), bend(v, thick / 2 - x), t)
      }
      const line = away ? null : curve(x, lean)
      for (const k of joints.keys()) {
        const a = away ? 0 : lean(joints[k])
        set(`leaf_${i}_${k}`, away ? [x, 0, hinge] : line[k], [[Math.cos(a), 0, Math.sin(a)], still[1], [-Math.sin(a), 0, Math.cos(a)]])
      }
    }
    return out
  }
  // What it weighs, as paper and board
  get kilos() { return this.thick * this.high * this.wide * 780 + (this.thick + this.wide * 2) * this.high * this.board * 900 }
}

// ---- How rig.js plays them. stand is on a shelf, lie shut on a table, read open on one, and hold half open in the hands
const held = (cover, lying) => ({ seconds: 4, at: (_, rig) => ({ open: { cover, page: Book.of(rig).page }, lying, over: 1 }) })
const swing = (from, to) => ({ seconds: 1.1, once: true, at: p => ({ open: { cover: mix(from, to, ease(clamp(p, 0, 1))) } }), leaves: () => ({ open: { cover: to } }) })
// Leaves that go over, from wherever it is open. It stays at the page that this comes to, which is never past either end
const flick = (seconds, by, most = 1) => ({ seconds, once: true, at: p => ({ by: by * (most > 1 ? ease(clamp(p, 0, 1)) : clamp(p * 1.04, 0, 1)), over: 1 + (most - 1) * Math.sin(Math.PI * clamp(p, 0, 1)) }), leaves: (rig, last) => ({ open: { page: clamp(Math.round(last?.open.page ?? 0), 0, Book.of(rig).pages) } }) })
export const BOOKS = {
  far: () => 1, rest: () => ({ as: 'made' }), starts: rig => ({ open: { page: Book.of(rig).page } }),
  bones: (rig, stance) => Book.of(rig).bones(stance),
  moves: { stand: held(0, 0), lie: held(0, 1), read: held(1, 1), hold: held(0.72, 0) },
  actions: { open: swing(0, 1), close: swing(1, 0), turn: flick(0.9, 1), turn_back: flick(0.9, -1), riffle: flick(1.8, 24, 3), riffle_back: flick(1.8, -24, 3) },
  layered: (stance, { open = {}, by = 0, over }, weight = 1) => ({
    ...stance, over: over === undefined ? stance.over : mix(stance.over, over, weight),
    open: { cover: mix(stance.open.cover, open.cover ?? stance.open.cover, weight), page: mix(stance.open.page, open.page ?? stance.open.page, weight) + by * weight },
  }),
}

// ---- Filling a shelf. stock is a list of [name, [wide, high, thick]], taken in another order each time round until the shelf is full. A
// list of those among them is a set, which stays together in its own order and comes
// once. used is a Map that shelves of the same bookcase share, so that the next one starts with what is not there yet.
// Gives { name, at, turn } for each, from 0 to wide along x and with their spines at z = 0. Now and then some lean, lie in a pile or
// leave a gap. tidy from 0 to 1 says how seldom, and high is the room above the shelf
export function shelve(stock, wide, { high = 0.32, seed = 1, tidy = 0.5, full = 1, used = new Map() } = {}) {
  let s = seed
  const rnd = () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296
  }
  const out = [], end = wide * full, fits = stock.map(s => (Array.isArray(s[0]) ? s : [s])).filter(set => set.every(([, [, h]]) => h < high))
  let x = 0, last = 0, since = 0, queue = []
  const next = () => {
    if (!queue.length) queue = fits.filter(set => set.length < 2 || !used.has(set[0][0])).map(set => [(used.get(set[0][0]) ?? 0) + rnd(), set]).sort((a, b) => a[0] - b[0]).flatMap(([, set]) => set)
    const book = queue.shift()
    used.set(book[0], (used.get(book[0]) ?? 0) + 1)
    return book
  }, back = w => -w / 2 - 0.004 - rnd() * 0.012 * (1.2 - tidy)
  for (let tries = 0; fits.length && x < end && tries < 600; tries++) {
    const odd = since > 4 && rnd() > 0.82 + tidy * 0.15 ? rnd() : 1, [name, [w, h, d]] = next()
    since += 1
    if (odd < 0.45) {
      // A pile, the largest at the bottom
      const pile = [[name, [w, h, d]], ...Array.from({ length: 1 + Math.floor(rnd() * 4) }, next)].sort((a, b) => b[1][1] * b[1][0] - a[1][1] * a[1][0]), long = pile[0][1][1]
      if (x + long > end) continue
      let y = 0
      for (const [own, [a, b, c]] of pile) {
        if (y + c > high) break
        out.push({ name: own, at: [x + long / 2 + b / 2 + (rnd() - 0.5) * 0.012, y + c / 2, back(a)], turn: [0, 0, 90] })
        y += c
      }
      x += long + 0.004
      last = y
      since = 0
    } else if (odd < 0.8 && last > 0.1 && h > 0.12) {
      // It leans on the one before it
      const lean = 7 + rnd() * 9, a = (lean * Math.PI) / 180, gap = Math.min(last * Math.tan(a), h * Math.sin(a)), ends = x + gap + d * Math.cos(a)
      if (ends > end) continue
      out.push({ name, at: [x + gap + (d / 2) * Math.cos(a), (d / 2) * Math.sin(a), back(w)], turn: [0, 0, lean] })
      x = ends + 0.002
      last = h * Math.cos(a) * 0.7
      since = 0
    } else if (odd < 1) {
      x += 0.03 + rnd() * 0.05
      since = 0
      last = 0
    } else {
      if (x + d > end) continue
      out.push({ name, at: [x + d / 2, 0, back(w)], turn: [0, 0, 0] })
      x += d + 0.0012
      last = h
    }
  }
  return out
}
