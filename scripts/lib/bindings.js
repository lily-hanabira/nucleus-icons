// What a book is bound in. Runs in any JS host. Every one of these is a Binding, which makes the pages, two covers and a spine, so
// all of them open and turn as book.js says. A kind of binding only says how thick and how round it is, and what is added to it.
// A book is kept as one part, { shape: 'book', binding, size: [wide, high, thick], texture, faces: { pages, edge, lining } }, and mesh.js
// asks for its shapes here. texture is the cover, and faces has the other textures, with metal, stones and straps among them.
// bind(recipe) gives { parts, rig, kilos } for a prop, and shut: true in a part leaves out the pages and bones, for a shelf of many
import { add, axes, inside, angles, through } from './bones.js'
import { Book, LEAVES, STRIPS, layout, within } from './book.js'

const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)), sheet = (texture, rows, extra) => ({ shape: 'sheet', texture, rows, at: [0, 0, 0], ...extra })
const lathe = (texture, profile, at, extra) => ({ shape: 'lathe', texture, profile, at, ...extra }), quiet = { shadow: false }
const turned = (parts, at, turn) => [parts].flat(9).map(p => ({ ...p, at: add(at, through(axes(...turn), p.at)), turn: angles(inside(axes(...turn), axes(...(p.turn ?? [0, 0, 0])))) }))

export class Binding {
  // In metres: how thick the covers are, how wide the groove beside the spine, how far they stand out past the pages, how far the spine
  // is padded out as a share of the thickness, and how square that is from 1 for round to 6 for flat
  static trim = { board: 0.0028, groove: 0.006, square: 0.003, puff: 0.16, flat: 2.4 }
  constructor({ size: [w, h, d], texture, faces: { pages = 'book_pages_novel', edge = 'book_edge_cream', lining = 'book_lining_plain', ...trim } = {}, leaves = Math.round(d * 5200), page, ...own }) {
    Object.assign(this, { w, h, d, cover: texture, pages, edge, lining }, this.constructor.trim, trim, own)
    this.map = layout([w, h, d])
    this.rig = { kind: 'book', block: [d - this.board * 2, h - this.square * 2, w - this.square], board: this.board, groove: this.groove, square: this.square, bulge: this.puff * d, ...(this.pad && { pad: this.pad }), pages: leaves, ...(page !== undefined && { page }) }
    this.book = Book.of(this.rig)
  }
  // Points round the back of the spine, from the back cover to the front one, evenly apart
  arc(out = 0, n = this.flat > 3 ? 4 : 6) {
    const { d, book: { hinge, bulge } } = this, fine = range(65, i => {
      const a = (i / 64) * Math.PI, x = -Math.cos(a), k = 2 / this.flat
      return [Math.sign(x) * Math.abs(x) ** k * (d / 2), hinge + Math.sin(a) ** k * bulge]
    }), far = [0]
    for (const [i, p] of fine.entries()) if (i) far.push(far[i - 1] + Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]))
    return range(n + 1, i => {
      const goal = (far.at(-1) * i) / n, j = Math.min(63, Math.max(0, far.findIndex(v => v >= goal) - 1)), t = (goal - far[j]) / (far[j + 1] - far[j] || 1)
      const x = fine[j][0] + (fine[j + 1][0] - fine[j][0]) * t, z = fine[j][1] + (fine[j + 1][1] - fine[j][1]) * t, r = Math.hypot(x / (d / 2), 1) || 1
      return [x * (1 + (out / (d / 2)) * 0.6), z + out / r]
    })
  }
  // Pads on the spine over the cords that it is sewn to, as shares of the height
  get bands() { return [] }
  spine() {
    const { h, cover, map, bands } = this, side = (y0, y1, steps) => sheet(cover, steps.map(([t, out]) => this.arc(out).map(([x, z]) => [x, h * (1 - (y0 + (y1 - y0) * t)), z])), { crop: within(map.side, [0, y0, 1, y1]), bone: 'spine', double: true }), half = 0.0034 / h
    const stops = [0, ...bands.flatMap(y => [y - half, y + half]), 1]
    return stops.slice(1).map((y1, i) => side(stops[i], y1, i % 2 ? [[0, 0], [0.33, 0.0022], [0.67, 0.0022], [1, 0]] : [[0, 0], [1, 0]]))
  }
  boards() {
    const { h, cover, map, board, groove, pad = 0, book: { thick, hinge, wide, square } } = this, long = wide + square - groove, share = groove / (wide + square)
    return [1, -1].flatMap(side => {
      const bone = side > 0 ? 'front' : 'back', area = side > 0 ? within(map.face, [share, 0, 1, 1]) : within(map.back, [0, 0, 1 - share, 1]), out = side * (thick / 2 + board), name = side > 0 ? 'right' : 'left', inner = side > 0 ? 'left' : 'right', z0 = hinge - groove
      const crop = { [name]: pad ? map.wrap : area, [inner]: map.lining, top: map.wrap, bottom: map.wrap, front: map.wrap, back: map.wrap }
      // Wadding under the cloth, highest in the middle
      const puffed = pad && sheet(cover, range(6, i => range(8, j => [out + side * (0.0002 + pad * (Math.sin((Math.PI * i) / 5) * Math.sin((Math.PI * j) / 7)) ** 0.4), h * (1 - i / 5), side > 0 ? z0 - (long * j) / 7 : z0 - long + (long * j) / 7])), { crop: area, bone })
      return [{ shape: 'box', texture: cover, size: [board, h, long], at: [side * (thick / 2 + board / 2), 0, z0 - long / 2], crop, bone }, puffed]
    })
  }
  // The cloth between a cover and the spine, pressed into a groove
  joints() {
    const { h, d, cover, map, groove, book: { thick, hinge, wide, square, board } } = this, share = groove / (wide + square), dip = Math.min(board * 0.7, 0.0018)
    return groove > 0.002 ? [1, -1].map(side => {
      const line = [[side * (d / 2), hinge], [side * (thick / 2 + board - dip), hinge - groove / 2], [side * (d / 2), hinge - groove]], put = side > 0 ? line : line.reverse()
      return sheet(cover, [h, 0].map(y => put.map(([x, z]) => [x, y, z])), { crop: side > 0 ? within(map.face, [0, 0, share, 1]) : within(map.back, [1 - share, 0, 1, 1]), double: true, ...quiet, follow: { axis: 'z', stops: [[side > 0 ? 'front' : 'back', hinge - groove], ['spine', hinge]] } })
    }) : []
  }
  // Paper, seen from the outside: head, tail and fore edge, the page stuck to the cover, and what shows between the pages and the spine
  block() {
    const { edge, lining, cover, map, book } = this, { thick, high, hinge, square, joints } = book, low = square, top = square + high, zs = joints.map(v => hinge - v).reverse(), tile = { tile: 0.035 }
    const halves = [1, -1].flatMap(side => {
      const name = side > 0 ? 'left' : 'right', [a, b] = side > 0 ? [0, thick / 2] : [-thick / 2, 0], follow = { axis: 'z', stops: zs.map((z, i) => [`${name}_${STRIPS - i}`, z]) }, face = side > 0 ? zs : [...zs].reverse()
      return [
        sheet(edge, zs.map(z => [[a, top, z], [b, top, z]]), { ...tile, follow }), sheet(edge, zs.map(z => [[b, low, z], [a, low, z]]), { ...tile, follow }), sheet(edge, [top, low].map(y => [[b, y, zs[0]], [a, y, zs[0]]]), { ...tile, bone: `${name}_${STRIPS}` }),
        sheet(lining, [top, low].map(y => face.map(z => [0, y, z])), { tile: 0.16, follow, ...quiet }),
      ]
    })
    const line = this.arc(0, 8).map(([x, z]) => [(x * thick) / this.d, hinge + (z - hinge) * 0.86]), flat = line.map(([x]) => [x, hinge])
    const caps = book.bulge > 0.001 && !book.stiff ? [[top, [flat, line]], [low, [[...flat].reverse(), [...line].reverse()]]].map(([y, rows]) => sheet(edge, rows.map(row => row.map(([x, z]) => [x, y, z])), { ...tile, bone: 'spine', ...quiet })) : []
    // A headband, sewn over the ends of the pages
    const band = this.headband ? [[top, 0.0016], [low, -0.0016]].map(([y, up]) => sheet(cover, [y + up, y].map(v => line.map(([x, z]) => [x * 0.96, v, z])), { crop: map.band, bone: 'spine', double: true, ...quiet })) : []
    return [halves, sheet(edge, [top, low].map(y => [[-thick / 2, y, hinge], [thick / 2, y, hinge]]), { ...tile, bone: 'body', double: true, ...quiet }), caps, band]
  }
  // Eight leaves with print on both sides
  leaves() {
    const { pages, book: { high, square, joints, hinge } } = this, zs = joints.map(v => hinge - v)
    return range(LEAVES, i => {
      const follow = { axis: 'z', stops: [...zs].reverse().map((z, k) => [`leaf_${i}_${STRIPS - k}`, z]) }, spot = n => [(n % 4) / 4, n > 3 ? 0.5 : 0, (n % 4) / 4 + 0.25, n > 3 ? 1 : 0.5], side = (list, n) => sheet(pages, [square + high, square].map(y => list.map(z => [0, y, z])), { crop: spot(n), follow, ...quiet })
      return [side(zs, (i % 4) * 2), side([...zs].reverse(), (i % 4) * 2 + 1)]
    })
  }
  extras() { return [] }
  get parts() { return [this.boards(), this.spine(), this.joints(), this.block(), this.leaves(), this.extras()].flat(9).filter(Boolean) }
  // Only what shows while it is shut, without bones, for a shelf of many. There the wadding and the grooves are too small to see
  get shut() {
    const { edge, book: { thick, high, wide, square, hinge } } = this
    Object.assign(this, { pad: 0, plain: true })
    const outside = [this.boards(), this.spine(), this.extras()].flat(9).filter(Boolean)
    return [...outside, ...this.block()[2], { shape: 'box', texture: edge, size: [thick, high, wide], at: [0, square, hinge - wide / 2], tile: 0.035, faces: { left: null, right: null, front: null } }].map(({ bone, follow, double, ...p }) => p)
  }
  get kilos() { return +this.book.kilos.toPrecision(3) }
}

// ---- Cloth or printed boards over card, with a round back
export class Hardback extends Binding {
  headband = true
}
// A printed sheet folded round it, which is straight at the back
export class Jacketed extends Hardback {
  static trim = { ...Binding.trim, puff: 0.07, flat: 4, groove: 0.005 }
}
// A padded cover, as on albums and gift books
export class Padded extends Hardback {
  static trim = { ...Binding.trim, board: 0.003, puff: 0.22, flat: 2.1, pad: 0.0026 }
}
// Card, cut flush with the pages and all but flat at the back
export class Paperback extends Binding {
  static trim = { board: 0.0005, groove: 0.0006, square: 0, puff: 0.03, flat: 6 }
}
// Leather over thick boards and raised cords. corners, boss, gem and clasps are textures of the metal and stones on it
export class Tome extends Hardback {
  static trim = { board: 0.0055, groove: 0.008, square: 0.0045, puff: 0.3, flat: 2, cords: 4, pad: 0.0012, strap: 'leather_brown' }
  constructor(how) {
    super(how)
    // Studs are feet when it lies down
    const rise = this.boss ? 0.00595 : this.corners ? 0.0036 : 0
    if (rise) this.rig = { ...this.rig, foot: +(rise - (this.pad ?? 0) * 0.3).toFixed(5) }
    this.book = Book.of(this.rig)
  }
  get bands() { return this.cords ? range(this.cords, i => 0.16 + (0.68 * i) / Math.max(1, this.cords - 1)) : [] }
  extras() {
    const { h, d, corners, boss, gem, clasps, strap, clasp = 2, pad, book: { thick, hinge, wide, square, board, groove } } = this, far = hinge - wide - square, near = hinge - groove, mid = (far + near) / 2, out = thick / 2 + board, fine = { tile: 0.06, ...quiet }, c = Math.min(0.034, h * 0.14)
    const each = make => [1, -1].flatMap(side => make(side, side > 0 ? 'front' : 'back'))
    // A round stud that lies on a cover
    const stud = (texture, r, y, z, side, bone, rise = 0.45, extra) => turned(lathe(texture, [[r, 0], [r * 0.92, r * rise * 0.5], [r * 0.6, r * rise * 0.88], [0, r * rise]], [0, 0, 0], { sides: 8, ...fine, ...extra }), [side * (out + pad * 0.7), y, z], [0, 0, side * -90]).map(p => ({ ...p, bone }))
    return [
      corners && each((side, bone) => [0, 1].map(up => ({ shape: 'box', texture: corners, size: [board + 0.0016, c, c], at: [side * (thick / 2 + board / 2), up ? h - c + 0.0008 : -0.0000, far + c / 2 - 0.0008], bone, ...fine }))),
      corners && each((side, bone) => [0, 1].map(up => stud(corners, 0.006, up ? h - c * 0.5 : c * 0.5, far + c * 0.5, side, bone, 0.6))),
      boss && each((side, bone) => [0.3, 0.7].flatMap(y => [0.28, 0.72].map(z => stud(boss, 0.0085, h * y, far + (near - far) * z, side, bone, 0.7)))),
      gem && [stud(corners ?? boss ?? gem, 0.0165, h / 2, mid, 1, 'front', 0.3), stud(gem, 0.012, h / 2, mid, 1, 'front', 0.95, { sides: 10, tile: 0.1 })],
      // A strap from the back cover round to a pin on the front one
      clasps && range(clasp, i => {
        const y = clasp === 1 ? h / 2 : h * (0.26 + (0.48 * i) / (clasp - 1)), tall = 0.014, bone = 'clasp'
        return [{ shape: 'box', texture: strap, size: [d + 0.003, tall, 0.0018], at: [0, y - tall / 2, far - 0.0012], bone, ...fine }, { shape: 'box', texture: clasps, size: [0.0018, tall + 0.003, 0.02], at: [out + 0.0022 + pad, y - tall / 2 - 0.0015, far + 0.009], bone, ...fine }, { shape: 'box', texture: clasps, size: [0.0014, tall + 0.004, 0.018], at: [-out - 0.0009 - pad, y - tall / 2 - 0.002, far + 0.009], bone: 'back', ...fine }]
      }),
    ]
  }
}
// Boards laced to an open back, where the folds of the pages and the thread show. With a strap it is a journal to travel with
export class Stitched extends Tome {
  static trim = { board: 0.0045, groove: 0.0006, square: 0.001, puff: 0.02, flat: 6, cords: 0, pad: 0 }
  headband = false
}
// Pages and card on a wire
export class Wirebound extends Binding {
  static trim = { board: 0.0007, groove: 0.0006, square: 0.0005, puff: 0, flat: 6, wire: 'metal_plate' }
  constructor(how) {
    super(how)
    this.rig = { ...this.rig, bulge: this.d / 2 + 0.0045, stiff: true }
    this.book = Book.of(this.rig)
  }
  spine() { return [] }
  extras() {
    const { h, d, wire, book: { hinge } } = this, r = d / 2 + 0.0032, n = Math.round(h / (this.plain ? 0.025 : 0.0125)), t = 0.0007
    return range(n, i => lathe(wire, range(4, k => [r + Math.cos((-k / 3) * Math.PI * 2) * t, Math.sin((-k / 3) * Math.PI * 2) * t]), [0, (h * (i + 0.5)) / n, hinge + 0.0006], { sides: this.plain ? 6 : 10, open: 'both', tile: 0.05, bone: 'spine', ...quiet }))
  }
}

export const BINDINGS = { hardback: Hardback, jacketed: Jacketed, padded: Padded, paperback: Paperback, tome: Tome, stitched: Stitched, wirebound: Wirebound }
export const bound = ({ binding = 'hardback', shape, at, turn, shut, bone, ...how }) => new BINDINGS[binding](how)
// The shapes that a part stands for
export const pressed = part => (part.shut ? bound(part).shut : bound(part).parts)
// All textures that it wears go in faces, those it did not choose as well, so that they can be found without building it
const WORN = ['pages', 'edge', 'lining', 'corners', 'boss', 'gem', 'clasps', 'strap', 'wire']
export const bind = how => {
  const made = bound(how), { rig, kilos } = made, faces = Object.fromEntries(WORN.filter(k => made[k] && (k !== 'strap' || made.clasps)).map(k => [k, made[k]]))
  return { parts: [{ shape: 'book', binding: 'hardback', at: [0, 0, 0], ...how, faces }], rig, kilos }
}
