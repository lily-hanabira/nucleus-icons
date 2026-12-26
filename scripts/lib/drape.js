// Cloth that lies, hangs and can be pulled about: a cover on a bed, a cloth on a table, a towel on the floor. Runs in any JS host.
// It is a net of points with threads between them that hold their length when pulled and give way when pushed together, as cloth
// buckles. It falls by its own weight, rubs on what it lies on and is carried along by a limb that moves under it, keeps off
// itself by its own depth, and goes with whatever has hold of it. cloth.js is the same for what is cut round a body and worn.
// What is in the way: limbs, each [from, to, radius] with points as [x, y, z], boxes as [x0, y0, z0, x1, y1, z1] and a floor
const SUB = 1 / 120, FAST = 0.035, GRAVITY = 9.8, ROUNDS = 4, CARRY = 0.7, STICK = 0.0004

// wide and long are the cloth laid flat, thick is half its depth, bend how much it minds being folded, grip how much it rubs,
// and start where its points are to begin with, row by row, where that is not flat on y = 0
export function cloth({ cols, rows, wide, long, thick = 0.01, bend = 0.15, grip = 0.5, drag = 0.986, start }) {
  const n = cols * rows, now = new Float64Array(n * 3), was = new Float64Array(n * 3), free = new Float64Array(n).fill(1), du = wide / (cols - 1), dv = long / (rows - 1)
  for (let i = 0; i < n; i++) {
    const p = start?.[i] ?? [((i % cols) / (cols - 1) - 0.5) * wide, 0, (Math.floor(i / cols) / (rows - 1) - 0.5) * long]
    for (let k = 0; k < 3; k++) now[i * 3 + k] = was[i * 3 + k] = p[k]
  }
  // Threads along and across, on both slants, and over two points, which is what keeps a fold round
  const ties = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const [dr, dc, pulled, pushed] of [[0, 1, 1, 0.06], [1, 0, 1, 0.06], [1, 1, 0.4, 0.03], [1, -1, 0.4, 0.03], [0, 2, bend, bend], [2, 0, bend, bend]]) {
    if (r + dr < rows && c + dc >= 0 && c + dc < cols) ties.push([r * cols + c, (r + dr) * cols + c + dc, Math.hypot(dc * du, dr * dv), pulled, pushed])
  }
  const a = Int32Array.from(ties, t => t[0]), b = Int32Array.from(ties, t => t[1]), len = Float64Array.from(ties, t => t[2]), pulled = Float64Array.from(ties, t => t[3]), pushed = Float64Array.from(ties, t => t[4])
  const apart = Math.max(thick * 2, Math.min(du, dv) * 0.45), held = new Set()
  let before = null, quiet = 0, left = 0, since = 0
  const seen = Float64Array.from(now)
  // Every quarter of a second: has any point gone more than two millimetres and a half
  const rested = () => {
    if (++since < 30) return
    let far = 0
    for (let k = 0; k < n * 3; k++) {
      far = Math.max(far, Math.abs(now[k] - seen[k]))
      seen[k] = now[k]
    }
    since = 0
    quiet = far < 0.0025 ? quiet + 1 : 0
  }

  // Out along a way that is one long, by so much. The harder it is pressed there, the more of what it went across is taken back,
  // so cloth that lies on something stays there until it is pulled harder than it rubs
  const out = (o, nx, ny, nz, far) => {
    now[o] += nx * far
    now[o + 1] += ny * far
    now[o + 2] += nz * far
    const vx = now[o] - was[o], vy = now[o + 1] - was[o + 1], vz = now[o + 2] - was[o + 2], along = vx * nx + vy * ny + vz * nz
    // Slow enough, and it stays where it is
    const tx = vx - nx * along, ty = vy - ny * along, tz = vz - nz * along, pace = Math.sqrt(tx * tx + ty * ty + tz * tz), hold = Math.min(0.0012, Math.max(STICK, far * grip * 2.4)), rub = pace <= hold ? 1 : hold / pace
    now[o] -= tx * rub
    now[o + 1] -= ty * rub
    now[o + 2] -= tz * rub
  }
  const collide = (limbs, moved, boxes, floor, first) => {
    for (let i = 0; i < n; i++) {
      if (!free[i]) continue
      const o = i * 3
      // Out of the limb it is deepest in. Where two limbs meet it would otherwise be passed from one to the other for ever
      let deep = 0, hx = 0, hy = 1, hz = 0, hit = -1
      for (let l = 0; l < limbs.length; l += 8) {
        const px = now[o] - limbs[l], py = now[o + 1] - limbs[l + 1], pz = now[o + 2] - limbs[l + 2], dx = limbs[l + 3], dy = limbs[l + 4], dz = limbs[l + 5], t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) * limbs[l + 6]))
        const ux = px - dx * t, uy = py - dy * t, uz = pz - dz * t, dd = ux * ux + uy * uy + uz * uz, r = limbs[l + 7] + thick
        if (dd >= r * r) continue
        const d = Math.sqrt(dd)
        if (r - d <= deep) continue
        deep = r - d
        hit = l
        if (d > 1e-6) [hx, hy, hz] = [ux / d, uy / d, uz / d]
        else [hx, hy, hz] = [0, 1, 0]
      }
      if (hit >= 0) {
        out(o, hx, hy, hz, deep)
        // What moves under it takes it along
        if (first && moved) for (let k = 0; k < 3; k++) now[o + k] += moved[(hit / 8) * 3 + k] * CARRY
      }
      for (const [x0, y0, z0, x1, y1, z1] of boxes) {
        const x = now[o], y = now[o + 1], z = now[o + 2]
        if (x <= x0 - thick || x >= x1 + thick || y <= y0 - thick || y >= y1 + thick || z <= z0 - thick || z >= z1 + thick) continue
        const ways = [x - x0 + thick, x1 + thick - x, y - y0 + thick, y1 + thick - y, z - z0 + thick, z1 + thick - z]
        let w = 3
        for (let k = 0; k < 6; k++) if (ways[k] < ways[w]) w = k
        out(o, w === 0 ? -1 : w === 1 ? 1 : 0, w === 2 ? -1 : w === 3 ? 1 : 0, w === 4 ? -1 : w === 5 ? 1 : 0, ways[w])
      }
      if (now[o + 1] < floor + thick) out(o, 0, 1, 0, floor + thick - now[o + 1])
    }
  }
  // Points that are not next to each other in the cloth keep as far apart as it is deep, so a fold has something in it
  const cells = new Map()
  const itself = () => {
    cells.clear()
    const key = (x, y, z) => (x * 73856093) ^ (y * 19349663) ^ (z * 83492791)
    for (let i = 0; i < n; i++) {
      const k = key(Math.floor(now[i * 3] / apart), Math.floor(now[i * 3 + 1] / apart), Math.floor(now[i * 3 + 2] / apart))
      cells.get(k)?.push(i) ?? cells.set(k, [i])
    }
    for (let i = 0; i < n; i++) {
      const o = i * 3, cx = Math.floor(now[o] / apart), cy = Math.floor(now[o + 1] / apart), cz = Math.floor(now[o + 2] / apart), ri = Math.floor(i / cols), ci = i % cols
      for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const j of cells.get(key(cx + x, cy + y, cz + z)) ?? []) {
        if (j <= i || (Math.abs(Math.floor(j / cols) - ri) < 3 && Math.abs((j % cols) - ci) < 3)) continue
        const q = j * 3, ex = now[q] - now[o], ey = now[q + 1] - now[o + 1], ez = now[q + 2] - now[o + 2], dd = ex * ex + ey * ey + ez * ez
        if (dd >= apart * apart || dd < 1e-12) continue
        const d = Math.sqrt(dd), e = ((apart - d) / d) * 0.5, wi = free[i] / (free[i] + free[j] || 1), wj = 1 - wi
        now[o] -= ex * e * wi
        now[o + 1] -= ey * e * wi
        now[o + 2] -= ez * e * wi
        now[q] += ex * e * wj
        now[q + 1] += ey * e * wj
        now[q + 2] += ez * e * wj
      }
    }
  }
  const once = (limbs, moved, boxes, floor, pull, t) => {
    for (let i = 0; i < n; i++) {
      if (!free[i]) continue
      const o = i * 3
      for (let k = 0; k < 3; k++) {
        const v = Math.max(-FAST, Math.min(FAST, now[o + k] - was[o + k])) * drag
        was[o + k] = now[o + k]
        now[o + k] += v + pull[k] * SUB * SUB
      }
    }
    for (const hold of held) for (const [i, off] of hold.points) for (let k = 0; k < 3; k++) was[i * 3 + k] = now[i * 3 + k] = hold.from[k] + (hold.to[k] - hold.from[k]) * t + off[k]
    for (let round = 0; round < ROUNDS; round++) {
      for (let j = 0; j < a.length; j++) {
        const p = a[j] * 3, q = b[j] * 3, wp = free[a[j]], wq = free[b[j]]
        if (!wp && !wq) continue
        const x = now[q] - now[p], y = now[q + 1] - now[p + 1], z = now[q + 2] - now[p + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9, e = ((d - len[j]) / d) * (d > len[j] ? pulled[j] : pushed[j]), sp = wp / (wp + wq), sq = 1 - sp
        now[p] += x * e * sp
        now[p + 1] += y * e * sp
        now[p + 2] += z * e * sp
        now[q] -= x * e * sq
        now[q + 1] -= y * e * sq
        now[q + 2] -= z * e * sq
      }
      collide(limbs, moved, boxes, floor, !round)
    }
    itself()
  }
  // Limbs as rows of numbers: where each starts, how it goes on, one over its length squared and how thick it is
  const packed = limbs => Float64Array.from(limbs.flatMap(([[ax, ay, az], [bx, by, bz], r]) => [ax, ay, az, bx - ax, by - ay, bz - az, 1 / ((bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2 || 1), r]))
  return {
    cols, rows, thick, wide, long,
    get points() { return now },
    at: i => [now[i * 3], now[i * 3 + 1], now[i * 3 + 2]],
    // Has it come to rest: then there is no need to go on until something moves
    get still() { return quiet > 1 && !held.size },
    // Takes hold of the cloth within reach of a spot, or of the nearest point. move it, and let go with release
    grab(spot, reach = 0.1) {
      const far = i => Math.hypot(now[i * 3] - spot[0], now[i * 3 + 1] - spot[1], now[i * 3 + 2] - spot[2]), all = Array.from({ length: n }, (_, i) => i).filter(i => free[i]), near = all.reduce((m, i) => (far(i) < far(m) ? i : m), all[0])
      const hold = { from: [...spot], to: [...spot], points: all.filter(i => i === near || far(i) < reach).map(i => [i, [now[i * 3] - spot[0], now[i * 3 + 1] - spot[1], now[i * 3 + 2] - spot[2]]]) }
      for (const [i] of hold.points) free[i] = 0
      held.add(hold)
      return { move: to => { hold.to = [...to] }, release: () => { for (const [i] of hold.points) free[i] = 1; held.delete(hold); quiet = 0 }, get at() { return hold.to } }
    },
    // limbs, boxes and floor are what is in the way now, wind pushes it as metres a second on each axis
    step(dt, { limbs = [], boxes = [], floor = -Infinity, wind = [0, 0, 0] } = {}) {
      const next = packed(limbs), last = before?.length === next.length ? before : next, steps = Math.min(24, Math.max(1, Math.round((dt + left) / SUB))), pull = [wind[0] * 1.6, wind[1] * 1.6 - GRAVITY, wind[2] * 1.6], moved = new Float64Array((next.length / 8) * 3)
      left = Math.max(-SUB, Math.min(SUB, dt + left - steps * SUB))
      for (let l = 0; l < next.length; l += 8) for (let k = 0; k < 3; k++) moved[(l / 8) * 3 + k] = (next[l + k] + next[l + 3 + k] / 2 - last[l + k] - last[l + 3 + k] / 2) / steps
      const between = new Float64Array(next.length)
      for (let s = 0; s < steps; s++) {
        const t = (s + 1) / steps
        for (let k = 0; k < next.length; k++) between[k] = last[k] + (next[k] - last[k]) * t
        for (let l = 0; l < next.length; l += 8) between[l + 6] = 1 / (between[l + 3] ** 2 + between[l + 4] ** 2 + between[l + 5] ** 2 || 1)
        once(between, moved, boxes, floor, pull, t)
        rested()
      }
      for (const hold of held) hold.from = [...hold.to]
      before = next
      return this
    },
  }
}
// How far the worst point is inside a limb or a box, in metres, to check a cloth by
export function sunk(made, { limbs = [], boxes = [] }) {
  let worst = 0
  for (let i = 0; i < made.cols * made.rows; i++) {
    const [x, y, z] = made.at(i)
    for (const [[ax, ay, az], [bx, by, bz], r] of limbs) {
      const d = [bx - ax, by - ay, bz - az], t = Math.max(0, Math.min(1, ((x - ax) * d[0] + (y - ay) * d[1] + (z - az) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1)))
      worst = Math.max(worst, r - Math.hypot(x - ax - d[0] * t, y - ay - d[1] * t, z - az - d[2] * t))
    }
    for (const [x0, y0, z0, x1, y1, z1] of boxes) worst = Math.max(worst, Math.min(x - x0, x1 - x, y - y0, y1 - y, z - z0, z1 - z))
  }
  return worst
}
