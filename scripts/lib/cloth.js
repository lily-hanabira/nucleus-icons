// Cloth that hangs. Runs in any JS host.
// A skirt is a net of points with threads between them that hold their length. It is pinned at the waist, falls by its own weight, and is
// kept off the hips, the legs, the seat and the floor, so a knee that comes up takes the cloth with it.
// A piece is what gridOf in skirt.js gives: cols and rows of points, row by row from the waist down and once round in each, as it was cut,
// and what it lies on: legs, how thick they are from the hip to the knee and on to the ankle, and hips as [height, wide, front, back]
import { add, blended, clamp, cross, mix, on, sub, through, times, unit } from './bones.js'

const list = n => Array.from({ length: n }, (_, i) => i), CLEAR = 0.009, SUB = 1 / 200, FAST = 0.03, RUB = 0.03, GRAVITY = 9.8
const wired = new WeakMap()
// Threads down, across and on both slants, and looser ones over two points that keep it from creasing sharply
function threads(piece) {
  if (wired.has(piece)) return wired.get(piece)
  const { cols, rows, points, heavy = 0.8 } = piece, at = (r, c) => r * cols + (c + cols) % cols, out = []
  const tie = (a, b, hold) => out.push([a, b, Math.hypot(...sub(points[a], points[b])), hold])
  for (const r of list(rows)) for (const c of list(cols)) {
    tie(at(r, c), at(r, c + 1), 1)
    tie(at(r, c), at(r, c + 2), 0.12 * heavy)
    if (r < rows - 1) {
      tie(at(r, c), at(r + 1, c), 1)
      tie(at(r, c), at(r + 1, c + 1), 0.3)
      tie(at(r, c), at(r + 1, c - 1), 0.3)
    }
    if (r < rows - 2) tie(at(r, c), at(r + 2, c), 0.25 * heavy)
  }
  const made = { a: Int32Array.from(out, t => t[0]), b: Int32Array.from(out, t => t[1]), long: Float64Array.from(out, t => t[2]), hold: Float64Array.from(out, t => t[3]) }
  wired.set(piece, made)
  return made
}

// What is in the way: round limbs, as a list of numbers each, with the way a leg faces, the hips in a frame of their own, and a seat
const solids = (piece, bones, seat) => {
  const limbs = ['r', 'l'].flatMap(n => {
    const [thigh, shin] = ['thigh', 'shin'].map((name, i) => piece.legs[n][i].map(([x, y, z, r]) => [...on(bones[`${name}_${n}`], [x, y, z]), r + CLEAR]))
    return [[thigh, 'thigh'], [shin, 'shin'], [[thigh.at(-1), shin[0]]]].flatMap(([line, name]) => {
      // A shin that is folded up faces the floor, but cloth hangs from the knee. So below that the front is halfway between the two
      const [x, , z] = name === 'thigh' ? bones[`thigh_${n}`].axes : blended(bones[`thigh_${n}`].axes, bones[`shin_${n}`].axes, 0.5)
      return line.slice(1).map((q, i) => [...line[i].slice(0, 3), ...q.slice(0, 3), line[i][3], q[3], ...(x[0] < 0 ? times(x, -1) : x), ...z])
    })
  })
  // Hands and wrists push it too, from outside
  const hands = ['r', 'l'].flatMap(n => {
    const { at, axes } = bones[`hand_${n}`], wide = 0.041 * piece.size + CLEAR, tip = add(at, times(axes[1], 0.13 * piece.size)), up = mix3(bones[`fore_${n}`].at, at, 0.5)
    return [[...up, ...at, wide, wide, 0, 0, 0, 0, 0, 0], [...at, ...tip, wide, wide * 0.8, 0, 0, 0, 0, 0, 0]]
  })
  const shoes = ['r', 'l'].map(n => {
    const { at, axes } = bones[`foot_${n}`], wide = 0.042 * piece.size + CLEAR
    return [...at, ...add(at, through(axes, [0, -0.045 * piece.size, 0.15 * piece.size])), wide, wide, 0, 0, 0, 0, 0, 0]
  })
  return { limbs: [...hands, ...shoes, ...limbs], hips: bones.hips, seat }
}
// The same as one row of numbers: where it starts, how it goes on, one over its length squared, how thick and by how much more, and its axes
const WIDE = 15, LEGS = 6 * WIDE, KNEE_R = LEGS + 6 * WIDE, KNEE_L = LEGS + 13 * WIDE
const packed = ({ limbs, ...rest }) => ({ ...rest, limbs: Float64Array.from(limbs.flatMap(([ax, ay, az, bx, by, bz, r0, r1, ...faces]) => [ax, ay, az, bx - ax, by - ay, bz - az, 1 / ((bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2 || 1), r0, r1 - r0, ...faces])) })
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const halfway = (a, b, t) => ({ limbs: b.limbs.map((l, i) => mix3(a.limbs[i], l, t)), hips: { at: mix3(a.hips.at, b.hips.at, t), axes: t < 1 ? blended(a.hips.axes, b.hips.axes, t) : b.hips.axes }, seat: b.seat && { ...b.seat, front: mix(a.seat?.front ?? b.seat.front, b.seat.front, t) } })

// Goes on from step to step. where gives { bones, seat }, seat being { high, front, back, wide } while there is one
export function hanging(piece, { bones, seat }) {
  const { cols, rows, points, stiff = 0 } = piece, n = cols * rows, now = new Float64Array(n * 3), was = new Float64Array(n * 3), { a, b, long, hold } = threads(piece), local = points.map(p => sub(p, piece.at))
  let last = solids(piece, bones, seat), left = 0
  const sides = Array.from({ length: cols }, (_, c) => Math.sin((c / cols) * Math.PI * 2)), fronts = Array.from({ length: cols }, (_, c) => Math.cos((c / cols) * Math.PI * 2))
  const reach = new Float64Array(n)
  for (let i = cols; i < n; i++) reach[i] = reach[i - cols] + Math.hypot(...sub(points[i], points[i - cols])) * 1.02
  const placed = (i, { at, axes }) => add(at, through(axes, local[i]))
  for (const i of list(n)) for (const [k, v] of placed(i, bones.hips).entries()) now[i * 3 + k] = was[i * 3 + k] = v
  // It rubs on what it lies on, so it goes along with that for a part
  const push = (o, x, y, z) => {
    now[o] += x
    now[o + 1] += y
    now[o + 2] += z
    was[o] += x * 0.8 + (now[o] - was[o]) * RUB
    was[o + 1] += y * 0.8 + (now[o + 1] - was[o + 1]) * RUB
    was[o + 2] += z * 0.8 + (now[o + 2] - was[o + 2]) * RUB
  }
  // How a point gets out of the limbs, into move. s and c say which side of the body it was cut for
  const move = new Float64Array(3)
  const off = (x, y, z, s, c, limbs, turns, first = 0) => {
    let hit = false
    move[0] = move[1] = move[2] = 0
    for (let l = first; l < limbs.length; l += WIDE) {
      const dx = limbs[l + 3], dy = limbs[l + 4], dz = limbs[l + 5], px = x + move[0] - limbs[l], py = y + move[1] - limbs[l + 1], pz = z + move[2] - limbs[l + 2], t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) * limbs[l + 6])), ux = px - dx * t, uy = py - dy * t, uz = pz - dz * t, dd = ux * ux + uy * uy + uz * uz, r = limbs[l + 7] + limbs[l + 8] * t
      if (dd >= r * r || dd < 1e-12) continue
      // The shortest way out, but leaning to the side it was cut for. So the front goes ahead of a knee that comes up and does not part round it
      const d = Math.sqrt(dd), k = turns && (l === KNEE_R || l === KNEE_L || (t > 0 && t < 1)) ? 4 : 0
      const ox = limbs[l + 9] * s + limbs[l + 12] * c, oy = limbs[l + 10] * s + limbs[l + 13] * c, oz = limbs[l + 11] * s + limbs[l + 14] * c, ex = ux / d + ox * k, ey = uy / d + oy * k, ez = uz / d + oz * k, e = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1, along = (ux * ex + uy * ey + uz * ez) / e, far = Math.sqrt(along * along + r * r - dd) - along
      hit = true
      move[0] += (ex / e) * far
      move[1] += (ey / e) * far
      move[2] += (ez / e) * far
    }
    return hit
  }
  // The middle of a long thread keeps off too, along a row, down a column and along the seam between two triangles, or a knee would come through between two points
  const between = limbs => {
    for (let i = cols; i < n; i++) for (let way = 0; way < 3; way++) {
      const c = i % cols, j = way === 1 ? i + cols : way ? i - c + cols + ((c + cols - 1) % cols) : i - c + ((c + 1) % cols)
      if (j >= n) continue
      const o = i * 3, q = j * 3, x = now[q] - now[o], y = now[q + 1] - now[o + 1], z = now[q + 2] - now[o + 2]
      if (x * x + y * y + z * z < 0.0012 || !off(now[o] + x / 2, now[o + 1] + y / 2, now[o + 2] + z / 2, sides[c], fronts[c], limbs, true)) continue
      const [mx, my, mz] = move
      push(o, mx, my, mz)
      push(q, mx, my, mz)
    }
  }
  const { hips: table } = piece, low = table[0][0], high = table.at(-1)[0]
  const apart = ({ limbs, hips: { at, axes }, seat }) => {
    const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = axes
    for (let i = cols; i < n; i++) {
      const o = i * 3, qx = now[o] - at[0], qy = now[o + 1] - at[1], qz = now[o + 2] - at[2], y = qx * yx + qy * yy + qz * yz
      if (y > low && y < high) {
        let j = 1
        while (table[j][0] <= y) j++
        const x = qx * xx + qy * xy + qz * xz, z = qx * zx + qy * zy + qz * zz, f = (y - table[j - 1][0]) / (table[j][0] - table[j - 1][0]), side = z > 0 ? 2 : 3, wide = mix(table[j - 1][1], table[j][1], f) + CLEAR, deep = mix(table[j - 1][side], table[j][side], f) + CLEAR, d = Math.sqrt((x / wide) ** 2 + (z / deep) ** 2)
        if (d < 1) {
          // What has got to the wrong side of the body goes back to the side it was cut for
          const sx = sides[i % cols], sz = fronts[i % cols], lost = d < 0.2 || x * sx + z * sz < 0, ex = lost ? sx * wide - x : x / d - x, ez = lost ? sz * deep - z : z / d - z
          push(o, xx * ex + zx * ez, xy * ex + zy * ez, xz * ex + zz * ez)
        }
      }
      if (off(now[o], now[o + 1], now[o + 2], sides[i % cols], fronts[i % cols], limbs, true)) push(o, move[0], move[1], move[2])
      if (seat && now[o + 1] < seat.high && now[o + 2] < seat.front && now[o + 2] > seat.back && Math.abs(now[o]) < seat.wide) {
        // Out of a seat by the shortest way: up, forward or to a side
        const up = seat.high - now[o + 1], ahead = seat.front - now[o + 2], side = seat.wide - Math.abs(now[o])
        if (up <= ahead && up <= side) push(o, 0, up, 0)
        else if (ahead <= side) push(o, 0, 0, ahead)
        else push(o, Math.sign(now[o]) * side, 0, 0)
      }
      if (now[o + 1] < 0.006) push(o, 0, 0.006 - now[o + 1], 0)
    }
  }
  const once = (solid, pull, drag) => {
    for (let i = 0; i < n; i++) {
      const o = i * 3, row = Math.floor(i / cols)
      if (!row) {
        // The waist stays on the hips, but for a thigh that comes up as high as that
        const p = placed(i, solid.hips)
        off(p[0], p[1], p[2], sides[i], fronts[i], solid.limbs, true, LEGS)
        for (const k of [0, 1, 2]) {
          was[o + k] = now[o + k]
          now[o + k] = p[k] + move[k]
        }
        continue
      }
      const want = stiff ? placed(i, solid.hips) : null
      for (const k of [0, 1, 2]) {
        const v = Math.max(-FAST, Math.min(FAST, now[o + k] - was[o + k])) * drag
        was[o + k] = now[o + k]
        now[o + k] += v + pull[k] * SUB * SUB + (want ? (want[k] - now[o + k]) * stiff * 0.02 : 0)
      }
    }
    for (let round = 0; round < 3; round++) {
      for (let j = 0; j < a.length; j++) {
        const p = a[j] * 3, q = b[j] * 3, x = now[q] - now[p], y = now[q + 1] - now[p + 1], z = now[q + 2] - now[p + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9, firstUp = a[j] < cols, firstDown = b[j] < cols
        if (firstUp && firstDown) continue
        // A thread gives a little when it is pushed together, and nothing when it is pulled
        const e = ((d - long[j]) / d) * (d > long[j] * 1.4 ? Math.max(hold[j], 1) : hold[j]) * (d < long[j] ? 0.5 : 1), wa = firstUp ? 0 : firstDown ? 1 : 0.5, wb = 1 - wa
        now[p] += x * e * wa
        now[p + 1] += y * e * wa
        now[p + 2] += z * e * wa
        now[q] -= x * e * wb
        now[q + 1] -= y * e * wb
        now[q + 2] -= z * e * wb
      }
      // No point gets further from the waist than its cloth is long, or a fast knee would draw it out like rubber
      for (let i = cols; i < n; i++) {
        const o = i * 3, w = (i % cols) * 3, x = now[o] - now[w], y = now[o + 1] - now[w + 1], z = now[o + 2] - now[w + 2], d = Math.sqrt(x * x + y * y + z * z)
        if (d <= reach[i]) continue
        const e = reach[i] / d - 1
        now[o] += x * e
        now[o + 1] += y * e
        now[o + 2] += z * e
      }
      if (round) apart(solid)
      if (round === 2) {
        between(solid.limbs)
        // Midpoint correction can drive an endpoint back into a bent knee.
        if (piece.layered) apart(solid)
      }
    }
  }
  return {
    get points() { return now },
    get previous() { return was },
    // wind pushes it, as metres a second on each axis. drag is how much of its pace it keeps
    step(where, dt, { wind = [0, 0, 0], drag = 0.988 } = {}) {
      const next = solids(piece, where.bones, where.seat), steps = Math.min(48, Math.max(1, Math.round((dt + left) / SUB))), pull = [wind[0] * 1.6, wind[1] * 1.6 - GRAVITY, wind[2] * 1.6]
      left = clamp(dt + left - steps * SUB, -SUB, SUB)
      for (const i of list(steps)) once(packed(halfway(last, next, (i + 1) / steps)), pull, drag)
      last = next
      return this
    },
  }
}
// How it comes to lie for someone who is just there: they get into their pose from standing up, and it settles
export function settled(piece, from, to, wind) {
  const made = hanging(piece, { bones: from.bones }), names = Object.keys(from.bones).filter(b => /^(hips|thigh|shin|foot|hand|fore)_?[rl]?$/.test(b)), frames = 24
  for (const i of list(frames + 30)) {
    const t = Math.min(1, (i + 1) / frames), s = t * t * (3 - 2 * t)
    made.step({ bones: t === 1 ? to.bones : Object.fromEntries(names.map(b => [b, { at: from.bones[b].at.map((v, k) => mix(v, to.bones[b].at[k], s)), axes: blended(from.bones[b].axes, to.bones[b].axes, s) }])), seat: to.seat && { ...to.seat, front: mix(to.bones.hips.at[2] - 0.3, to.seat.front, s) } }, 1 / 48, { wind, drag: t < 1 ? 0.97 : 0.985 })
  }
  return made
}

// How deep a leg is through the cloth at the worst spot, in metres. It looks at every point and halfway to the next ones. Cloth that
// is caught in the fold of a knee, between two legs or on a seat has nowhere to go and cannot be seen, so that does not count
export function pierced(piece, { bones, seat }, points) {
  const { cols, rows } = piece, { limbs } = packed(solids(piece, bones)), at = i => [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]], each = list(limbs.length / WIDE).slice(LEGS / WIDE).map(i => limbs.subarray(i * WIDE, i * WIDE + 9))
  const depth = (p, [ax, ay, az, dx, dy, dz, per, r0, more]) => {
    const q = sub(p, [ax, ay, az]), t = clamp((q[0] * dx + q[1] * dy + q[2] * dz) * per, 0, 1), out = sub(q, [dx * t, dy * t, dz * t]), far = Math.hypot(...out)
    return { deep: r0 + more * t - CLEAR - far, out: times(out, 1 / (far || 1)) }
  }
  let worst = 0
  for (const i of list(cols * rows).slice(cols * 2)) for (const p of [at(i), ...[i - (i % cols) + ((i + 1) % cols), i - cols, i - (i % cols) - cols + ((i + 1) % cols)].map(j => mix3(at(i), at(j), 0.5))]) {
    const hit = each.map(limb => depth(p, limb)).reduce((a, b) => (b.deep > a.deep ? b : a))
    if (hit.deep <= worst) continue
    const free = add(p, times(hit.out, hit.deep + 0.002))
    if (free[1] > 0.004 && !(seat && free[1] < seat.high + 0.01 && free[2] < seat.front) && !each.some(limb => depth(free, limb).deep > 0.004)) worst = hit.deep
  }
  return worst
}

// Puts the triangles of a piece where its points are. A triangle has the numbers of its points in ids
export function draped(triangles, { cols, rows }, points) {
  const all = list(cols * rows).map(i => [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]]), at = (r, c) => all[clamp(r, 0, rows - 1) * cols + (c + cols) % cols]
  const faces = all.map((_, i) => {
    const r = Math.floor(i / cols), c = i % cols
    return unit(cross(sub(at(r + 1, c), at(r - 1, c)), sub(at(r, c + 1), at(r, c - 1))))
  })
  return triangles.map(t => ({ ...t, p: t.ids.map(i => all[i]), n: t.ids.map(i => faces[i]) }))
}
