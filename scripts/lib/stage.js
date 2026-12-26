// A software renderer for props and places, in the manner of an early 3D card: triangles with a depth buffer, textures
// sampled without smoothing, lamps, one light that casts shadows, and a dithered 16 bit picture.
// It uses every map of a texture. Used by Storybook and the showcase.
import { softenGrain, surfacePolicy } from './surface-policy.js'
import { trimmed, wardrobe } from './mesh.js'

const SHADOW = 512, TAU = Math.PI * 2, SMALL = [64, 64], sizeOf = surface => surface.size ?? SMALL
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (a, b, t) => a + (b - a) * t
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = v => {
  const d = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / d, v[1] / d, v[2] / d]
}
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2)
const rgb = hex => [1, 3, 5].map(i => linear[parseInt(hex.slice(i, i + 2), 16)])
const expose = v => (v < 0.6 ? Math.max(0, v) : 1 - 0.4 * Math.exp((0.6 - v) / 0.4)) ** (1 / 2.2)
// Whole numbers from a up to but not including b
const COUNT = Int32Array.from({ length: 4096 }, (_, i) => i), span = (a, b) => COUNT.subarray(Math.max(0, a), Math.max(0, a, b)), RGB = [0, 1, 2], AROUND = [-1, 0, 1, 2]
// How far light carries on past the edge of shadow inside skin, and what is left of it: red goes furthest
const WRAP = [0.42, 0.2, 0.13], INSIDE = [1.1, 0.97, 0.9]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// Smaller copies of a texture for use far away, as linear colour and light, with the slopes of its height
const prepared = new WeakMap()
function prepare(texture, name) {
  if (prepared.has(texture)) return prepared.get(texture)
  // A live screen keeps its own
  if (texture.levels) return texture
  const { maps, surface } = texture, [wide, high] = sizeOf(surface), levels = [{ w: wide, h: high, color: Float32Array.from(maps.color, v => linear[v]), glow: Float32Array.from(maps.emissive, v => linear[v] * surface.glow) }]
  const policy = !maps.alpha && (!surface.fit || surface.fit === 'tile') && surfacePolicy(name)
  softenGrain(levels[0].color, wide, high, policy?.soften)
  // Suppress the repeating palette grid on skin in linear light, before
  // mip generation. Reuse the same colour buffer for all viewing distances.
  if (policy && name.startsWith('skin_')) {
    softenGrain(levels[0].color, wide, high, 0.68)
    softenGrain(levels[0].color, wide, high, 0.68)
  }
  while (Math.min(levels.at(-1).w, levels.at(-1).h) > 4 && levels.at(-1).w % 2 === 0 && levels.at(-1).h % 2 === 0) {
    const { w, h, ...last } = levels.at(-1), half = w / 2, next = { w: half, h: h / 2 }
    for (const [key, data] of Object.entries(last)) {
      next[key] = Float32Array.from({ length: half * next.h * 3 }, (_, i) => {
        const c = i % 3, x = (Math.floor(i / 3) % half) * 2, y = Math.floor(i / 3 / half) * 2
        return (data[(y * w + x) * 3 + c] + data[(y * w + x + 1) * 3 + c] + data[((y + 1) * w + x) * 3 + c] + data[((y + 1) * w + x + 1) * 3 + c]) / 4
      })
    }
    levels.push(next)
  }
  const { fit } = surface, slope = new Float32Array(wide * high * 2), near = (v, n, stop) => (stop ? clamp(v, 0, n - 1) : (v + n) % n), h = (x, y) => (maps.height[near(y, high, fit === 'face' || fit === 'globe') * wide + near(x, wide, fit === 'face')] / 255) * surface.depth
  for (const i of Array(wide * high).keys()) {
    const x = i % wide, y = Math.floor(i / wide)
    slope[i * 2] = clamp((h(x - 1, y) - h(x + 1, y)) / 2, -1.5, 1.5)
    slope[i * 2 + 1] = clamp((h(x, y - 1) - h(x, y + 1)) / 2, -1.5, 1.5)
  }
  prepared.set(texture, { levels, slope, relief: policy?.relief })
  return prepared.get(texture)
}
// A sky is the six sides of a cube, looked up by direction, so it stays as far off as it should. Gas is smoothed over four
// pixels, across the edges too, which turns its dither back into shades. Stars are left as points
const domes = new WeakMap()
const domed = ({ maps, surface: { size: [w], glow, crisp } }) => {
  const data = maps.color
  if (domes.has(data)) return domes.get(data)
  const n = w / 3, wide = n + 2, light = crisp ? Float32Array.from(data, v => linear[v] * glow) : new Float32Array(wide * wide * 18), spot = [0, 0, 0]
  // The side a direction meets and where on it, from 0 to n
  const meet = (a, b, c) => {
    const x = Math.abs(a), y = Math.abs(b), z = Math.abs(c), m = Math.max(x, y, z), k = m === x ? (a > 0 ? 0 : 1) : m === y ? (b > 0 ? 2 : 3) : c > 0 ? 4 : 5
    spot[0] = k
    spot[1] = (((k === 0 ? -c : k === 1 ? c : k === 5 ? -a : a) / m) * 0.5 + 0.5) * n
    spot[2] = (((k === 2 ? c : k === 3 ? -c : -b) / m) * 0.5 + 0.5) * n
  }
  const pixel = (k, x, y) => ((Math.floor(k / 3) * n + y) * w + (k % 3) * n + x) * 3
  const line = Array.from({ length: wide }, (_, i) => i - 1), near = [-1, 0, 1, 2]
  if (!crisp) for (const k of span(0, 6)) for (const y of line) for (const x of line) {
    const to = (k * wide * wide + (y + 1) * wide + x + 1) * 3
    for (const dy of near) for (const dx of near) {
      const i = x + dx, j = y + dy
      let from = 0
      if (i >= 0 && j >= 0 && i < n && j < n) from = pixel(k, i, j)
      else {
        const u = ((i + 0.5) / n) * 2 - 1, v = ((j + 0.5) / n) * 2 - 1
        meet(...[[1, -v, -u], [-1, -v, u], [u, 1, v], [u, -1, -v], [u, -v, 1], [-u, -v, -1]][k])
        from = pixel(spot[0], Math.min(n - 1, Math.floor(spot[1])), Math.min(n - 1, Math.floor(spot[2])))
      }
      for (const c of RGB) light[to + c] += (linear[data[from + c]] * glow) / 16
    }
  }
  const at = ([a, b, c], to, power) => {
    meet(a, b, c)
    const [k, px, py] = spot
    if (crisp) {
      const i = pixel(k, Math.min(n - 1, Math.floor(px)), Math.min(n - 1, Math.floor(py)))
      for (const c of RGB) to[c] += light[i + c] * power
      return
    }
    const x0 = Math.min(n - 1, Math.floor(px)), y0 = Math.min(n - 1, Math.floor(py)), fx = px - x0, fy = py - y0, i = (k * wide * wide + y0 * wide + x0) * 3, down = wide * 3
    for (const c of RGB) to[c] += mix(mix(light[i + c], light[i + 3 + c], fx), mix(light[i + down + c], light[i + down + 3 + c], fx), fy) * power
  }
  domes.set(data, at)
  return at
}
const texel = (v, n) => Math.min(n - 1, Math.floor((v - Math.floor(v)) * n))
const spotOf = (u, v, [w, h]) => texel(v, h) * w + texel(u, w)

// triangles come from mesh.js. art is { textures: { name: { maps, surface } }, sprites }.
// eye and look are points, key is { from, color, power } for the light that casts shadows, and sky is { zenith, horizon, cubes, turn }:
// two colours, or a list of [name, power] to lay over each other, with turn in degrees round the upright axis.
// Lamps are { at, color, power, reach }. Things made of light and smoke are sprites: { sprite, at, size }.
// What scene gives has its own lamps with it, and its own light if it knows the hour. Lamps of a room light that room alone.
// shadows is the size of the map they are drawn on, and a small view needs less
export function stage(triangles, art, options = {}) {
  const { width = 320, height = 200, eye, look, fov = 62, lamps = [], key, ambient = '#8a8fa0', fill = 0.35, sky, fog, sprites = [], seconds = 0, dither = true, shadows = SHADOW } = { ...options, ...triangles.light, lamps: triangles.lamps ?? options.lamps }
  const W = width, H = height, focal = W / 2 / Math.tan((fov * Math.PI) / 360)
  const ahead = unit(sub(look, eye)), side = unit(cross(ahead, [0, 1, 0])), rise = cross(side, ahead)
  const out = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity), owner = new Int32Array(W * H).fill(-1), across = new Float32Array(W * H), down = new Float32Array(W * H)
  const tone = rgb(ambient).map(v => v * fill), upper = sky ? rgb(sky.zenith) : tone.map(v => v * 1.6), lower = sky ? rgb(sky.horizon) : tone.map(v => v * 1.2)
  const glowing = lamps.map(l => ({ ...l, color: rgb(l.color).map(v => v * l.power * (l.flicker ? 1 + Math.sin(seconds * 11 + l.at[0] * 5) * 0.06 + Math.sin(seconds * 6.7 + l.at[2] * 3) * 0.06 : 1)) }))
  const cubes = (sky?.cubes ?? []).map(([name, power = 1, turn = sky.turn ?? 0]) => [domed(art.textures[name]), power, Math.cos(turn / 57.2958), Math.sin(turn / 57.2958)])
  const beyond = ([x, y, z], to, gas = 1) => { for (const [at, power, tc, ts] of cubes) at([x * tc - z * ts, y, x * ts + z * tc], to, power * gas) }
  // Lamps by the room they are in
  const rooms = new Map()
  for (const l of glowing) rooms.set(l.room, [...(rooms.get(l.room) ?? []), l])
  const mist = fog && { ...fog, color: rgb(fog.color) }

  // What comes with the triangles is what live screens show
  const worn = wardrobe(art.textures), textures = triangles.screens ? new Proxy(worn, { get: (all, name) => triangles.screens[name] ?? all[name] }) : worn, faces = trimmed(triangles, textures).map(t => {
    const { surface, maps } = textures[t.texture], [a, b, c] = t.p
    return { p: t.p, n: t.n, t: t.t, texture: t.texture, double: t.double, shadow: t.shadow, room: t.room, glow: t.glow ?? 1, near: null, flat: unit(cross(sub(b, a), sub(c, a))), surface, size: sizeOf(surface), maps, levels: null, slope: null, right: null, along: null, scale: 0 }
  })
  // How the texture lies on a face, worked out once a pixel of it shows
  const laid = face => {
    if (face.levels) return face
    const [a, b, c] = face.p, [ta, tb, tc] = face.t, e1 = sub(b, a), e2 = sub(c, a), u1 = tb[0] - ta[0], v1 = tb[1] - ta[1], u2 = tc[0] - ta[0], v2 = tc[1] - ta[1], det = u1 * v2 - u2 * v1 || 1e-9
    // Only lamps that reach it count
    const mid = [0, 1, 2].map(i => (a[i] + b[i] + c[i]) / 3), wide = Math.max(...face.p.map(v => Math.hypot(...sub(v, mid))))
    face.near = (rooms.get(face.room) ?? []).filter(l => Math.hypot(...sub(l.at, mid)) < l.reach * 3 + wide)
    const right = [0, 1, 2].map(i => (e1[i] * v2 - e2[i] * v1) / det), along = [0, 1, 2].map(i => (e2[i] * u1 - e1[i] * u2) / det)
    return Object.assign(face, { right: unit(right), along: unit(along), scale: Math.max(face.size[0] / Math.max(1e-4, Math.hypot(...right)), face.size[1] / Math.max(1e-4, Math.hypot(...along))) }, prepare(textures[face.texture], face.texture))
  }

  // Fill a triangle given as [x, y, 1 / depth, u, v] corners. hit gets a pixel with depth, u and v
  const fillIn = (corners, w, h, hit) => {
    const [a, b, c] = corners, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(area) < 1e-7) return
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5))
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5))
    if (x1 < x0 || y1 < y0) return
    const ax = (c[1] - a[1]) / area, ay = (a[0] - c[0]) / area, bx = (a[1] - b[1]) / area, by = (b[0] - a[0]) / area
    let y = y0
    while (y <= y1) {
      const py = y + 0.5 - a[1]
      let x = x0, i = y * w + x0
      while (x <= x1) {
        const px = x + 0.5 - a[0], k1 = px * ax + py * ay, k2 = px * bx + py * by, k0 = 1 - k1 - k2
        if (k0 >= -1e-5 && k1 >= -1e-5 && k2 >= -1e-5) {
          const q = a[2] * k0 + b[2] * k1 + c[2] * k2
          hit(i, 1 / q, (a[3] * k0 + b[3] * k1 + c[3] * k2) / q, (a[4] * k0 + b[4] * k1 + c[4] * k2) / q)
        }
        x += 1
        i += 1
      }
      y += 1
    }
  }
  const NEAR = 0.08
  const draw = (face, hit) => {
    if (!face.double && dot(face.flat, sub(face.p[0], eye)) >= 0) return
    const seen = face.p.map((p, i) => {
      const d = sub(p, eye)
      return [dot(d, side), dot(d, rise), dot(d, ahead), ...face.t[i]]
    })
    const cut = []
    for (const [i, a] of seen.entries()) {
      const b = seen[(i + 1) % 3]
      if (a[2] >= NEAR) cut.push(a)
      if (a[2] >= NEAR !== b[2] >= NEAR) {
        const t = (NEAR - a[2]) / (b[2] - a[2])
        cut.push(a.map((v, k) => mix(v, b[k], t)))
      }
    }
    const flat = cut.map(([x, y, z, u, v]) => [W / 2 + (x / z) * focal, H / 2 - (y / z) * focal, 1 / z, u / z, v / z])
    for (const i of span(1, flat.length - 1)) fillIn([flat[0], flat[i], flat[i + 1]], W, H, hit)
  }

  // What the casting light sees, looking along it without perspective
  let shade = () => 1, clear = 0
  const beam = key && { to: unit(key.from), color: rgb(key.color ?? '#ffffff').map(v => v * key.power) }
  if (key) {
    const view = beam.to, sx = unit(cross([0.01, 1, 0.02], view)), sy = cross(view, sx), solid = faces.filter(f => f.shadow !== false && f.surface.alpha !== 'blend')
    const spread = axis => {
      let low = Infinity, high = -Infinity
      for (const { p } of solid) for (const v of p) {
        const d = dot(v, axis)
        if (d < low) low = d
        if (d > high) high = d
      }
      return [low, high]
    }
    const [ax, bx] = spread(sx), [ay, by] = spread(sy), kx = shadows / (bx - ax + 0.1), ky = shadows / (by - ay + 0.1), map = new Float32Array(shadows * shadows).fill(-Infinity), texel = Math.max(1 / kx, 1 / ky), near = Math.min(0.035, texel * 1.2)
    // A surface must not shade itself, so light is asked for a little way off it. How far goes by the size of a pixel of
    // the map: any more, and the shadow of a brim would start below the forehead
    clear = Math.min(0.03, texel * 1.4)
    // 1 in place of 1 / depth turns perspective off, so the height toward the light travels as u
    for (const f of solid) {
      const holes = f.surface.alpha === 'cutout' && f.maps.alpha, spots = f.p.map(p => [(dot(p, sx) - ax) * kx, (dot(p, sy) - ay) * ky, 1, dot(p, view), 0])
      if (!holes) fillIn(spots, shadows, shadows, (i, _, high) => { if (high > map[i]) map[i] = high })
      else {
        const [a, b, c] = spots, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        fillIn(spots, shadows, shadows, (i, _, high) => {
          const px = (i % shadows) + 0.5 - a[0], py = Math.floor(i / shadows) + 0.5 - a[1], k1 = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / area, k2 = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / area, at = n => f.t[0][n] + (f.t[1][n] - f.t[0][n]) * k1 + (f.t[2][n] - f.t[0][n]) * k2
          if (holes[spotOf(at(0), at(1), f.size)] && high > map[i]) map[i] = high
        })
      }
    }
    shade = (x, y, z) => {
      const p = [x, y, z], mx = (dot(p, sx) - ax) * kx - 0.5, my = (dot(p, sy) - ay) * ky - 0.5, high = dot(p, view) + near, ix = Math.floor(mx), iy = Math.floor(my), fx = mx - ix, fy = my - iy
      let open = 0
      // A soft edge three pixels wide, without steps
      for (const dy of AROUND) for (const dx of AROUND) {
        const cx = ix + dx, cy = iy + dy, share = (dx < 0 ? 1 - fx : dx > 1 ? fx : 1) * (dy < 0 ? 1 - fy : dy > 1 ? fy : 1)
        open += cx < 0 || cy < 0 || cx >= shadows || cy >= shadows || map[cy * shadows + cx] <= high ? share : 0
      }
      return open / 9
    }
  }

  // Colour of a pixel of a face, written to result
  const result = [0, 0, 0, 0]
  const light = (face, i, z, u, v) => {
    laid(face)
    const x = (i % W) + 0.5 - W / 2, y = H / 2 - Math.floor(i / W) - 0.5
    const ray = [0, 1, 2].map(k => ahead[k] + (side[k] * x + rise[k] * y) / focal), p = [0, 1, 2].map(k => eye[k] + ray[k] * z), to = unit(ray).map(k => -k)
    const q = spotOf(u, v, face.size), { maps, surface } = face
    // Vertex normals by area
    let n = face.flat
    if (face.n[0] !== face.n[1]) {
      const [a, b, c] = face.p, whole = cross(sub(b, a), sub(c, a)), d = dot(whole, whole), k1 = dot(cross(sub(p, a), sub(c, a)), whole) / d, k2 = dot(cross(sub(b, a), sub(p, a)), whole) / d
      n = unit([0, 1, 2].map(k => face.n[0][k] * (1 - k1 - k2) + face.n[1][k] * k1 + face.n[2][k] * k2))
    }
    if (dot(face.flat, to) < 0) n = n.map(k => -k)
    const smooth = n, foot = (face.scale * z) / focal, level = clamp(Math.round(Math.log2(foot * 0.8)), 0, face.levels.length - 1), bump = face.relief == null ? (level > 1 ? 0.3 : 0.8) : face.relief * 0.8 / Math.max(1, foot)
    const sx = face.slope ? face.slope[q * 2] * bump : 0, sy = face.slope ? face.slope[q * 2 + 1] * bump : 0
    n = unit([0, 1, 2].map(k => n[k] + face.right[k] * sx + face.along[k] * sy))
    const { w: cols, h: rows, color, glow } = face.levels[level], m = texel(v, rows) * cols + texel(u, cols), f = mist ? 1 - Math.exp(-((z / mist.reach) ** 2)) : 0
    result[3] = clamp(dot(smooth, to), 0, 1)
    if (surface.unlit) {
      for (const c of RGB) result[c] = mix(glow[m * 3 + c] * 1.5 * face.glow, mist?.color[c] ?? 0, f)
      return result
    }
    const rough = Math.max(0.12, maps.roughness ? maps.roughness[q] / 255 : surface.roughness), metal = maps.metalness ? maps.metalness[q] / 255 : surface.metalness, a2 = rough ** 4
    const nv = Math.max(0.05, dot(n, to)), up = 0.5 + n[1] * 0.5, bounce = 2 * nv * n[1] - to[1], mirror = mix(bounce > 0 ? 1.1 : 0.45, 0.8, rough), fresnel = (1 - nv) ** 5 * (1 - rough)
    const diffuse = [0, 0, 0], shine = [0, 0, 0]
    const { soft = 0, strand = 0 } = surface, over = strand && dot(face.along, smooth), grain = strand && unit([0, 1, 2].map(k => face.along[k] - smooth[k] * over))
    const add = (dir, tint, power, open) => {
      const facing = dot(n, dir)
      if (soft) {
        for (const c of RGB) diffuse[c] += tint[c] * power * Math.max(0, (facing + WRAP[c] * soft) / (1 + WRAP[c] * soft)) * (open ?? 1) ** (1 - WRAP[c] * soft)
      }
      const nl = facing * power * (open ?? 1)
      if (nl <= 0) return
      const h = unit([dir[0] + to[0], dir[1] + to[1], dir[2] + to[2]]), nh = Math.max(0, dot(n, h)), across = strand && Math.sqrt(Math.max(0, 1 - (dot(grain, h) + sy * 0.12) ** 2))
      // Hair shines in a band across the strands
      const spec = strand ? 2.4 * across ** 50 : Math.min(6, a2 / (Math.PI * (nh * nh * (a2 - 1) + 1) ** 2) / (4 * nv + 0.3)) * (1 - soft * 0.35), body = soft ? 0 : strand ? 0.75 + across ** 14 * 0.7 : 1
      for (const c of RGB) {
        diffuse[c] += tint[c] * nl * body
        shine[c] += tint[c] * nl * spec
      }
    }
    // Light goes on inside skin a little past where the surface turns away from it. To know if something else is in the way
    // there, like the brim of a hat, look from just above the curve
    const turned = beam && soft ? dot(n, beam.to) : 1, lift = turned < 0.25 ? clear + 0.003 * (1 - clamp(turned * 4, 0, 1)) + 0.07 * Math.min(0, turned) ** 2 : clear
    const way = dot(face.flat, beam?.to ?? face.flat) < 0 && face.double ? -lift : lift, off = [face.flat[0] * way, face.flat[1] * way, face.flat[2] * way]
    if (beam && dot(n, beam.to) > (soft ? -0.5 : 0)) add(beam.to, beam.color, 1, shade(p[0] + off[0], p[1] + off[1], p[2] + off[2]))
    for (const l of face.near) {
      const d = sub(l.at, p), far = Math.hypot(d[0], d[1], d[2])
      if (far < l.reach * 3) add([d[0] / far, d[1] / far, d[2] / far], l.color, (1 / (1 + (far / l.reach) ** 2 * 3)) * (1 - far / (l.reach * 3)))
    }
    const within = face.room ? 0.42 : 1, dark = (surface.night ? clamp(1 - (diffuse[0] + diffuse[1] + diffuse[2]) * 2, 0, 1) : 1) * face.glow
    for (const c of RGB) {
      const base = color[m * 3 + c], f0 = mix(0.04, base, metal), all = mix(tone[c], lower[c] * fill, 0.4) * (0.55 + up * 0.65) * within * (soft ? INSIDE[c] : 1)
      const around = mix(lower[c], upper[c], clamp(bounce, 0, 1)) * mirror * within * (sky ? 0.6 : 1) * (soft || strand ? 0.4 : 1) + diffuse[c] * 0.12
      const value = base * (1 - metal) * (diffuse[c] + all) + f0 * shine[c] + (f0 + (1 - f0) * fresnel * 0.5) * around * (1 + metal) + glow[m * 3 + c] * 1.5 * dark
      result[c] = mix(value, mist?.color[c] ?? 0, f)
    }
    return result
  }

  // Sky first, then everything solid, then what can be seen through from back to front
  for (const y of span(0, H)) {
    const pitch = Math.atan2(ahead[1], Math.hypot(ahead[0], ahead[2])) + Math.atan((H / 2 - y) / focal), t = clamp(pitch / 0.7, 0, 1) ** 0.7
    if (sky && !cubes.length) for (const x of span(0, W)) for (const c of RGB) out[(y * W + x) * 3 + c] = mix(lower[c], upper[c], t)
  }
  const thin = []
  for (const [k, face] of faces.entries()) {
    if (face.surface.alpha === 'blend') {
      thin.push(face)
      continue
    }
    const holes = face.surface.alpha && face.maps.alpha
    draw(face, (i, z, u, v) => {
      if (z >= depth[i] || (holes && !holes[spotOf(u, v, face.size)])) return
      depth[i] = z
      owner[i] = k
      across[i] = u
      down[i] = v
    })
  }
  for (const i of owner.keys()) {
    if (owner[i] < 0) {
      if (!cubes.length) continue
      const x = (i % W) + 0.5 - W / 2, y = H / 2 - Math.floor(i / W) - 0.5, seen = [0, 0, 0]
      beyond([0, 1, 2].map(k => ahead[k] + (side[k] * x + rise[k] * y) / focal), seen)
      for (const k of RGB) out[i * 3 + k] = seen[k]
      continue
    }
    const c = light(faces[owner[i]], i, depth[i], across[i], down[i])
    out[i * 3] = c[0]
    out[i * 3 + 1] = c[1]
    out[i * 3 + 2] = c[2]
  }
  // Sprites are flat pictures, so the hour only makes them darker
  const dimmed = triangles.light ? clamp(fill + key.power * 0.3, 0.1, 1) : 1
  const away = p => dot(sub(p, eye), ahead), layers = [
    ...thin.map(face => ({ far: (away(face.p[0]) + away(face.p[1]) + away(face.p[2])) / 3, face })),
    ...sprites.map(s => ({ far: away(s.at), s })),
  ].sort((a, b) => b.far - a.far)
  for (const { far, face, s } of layers) {
    if (face) {
      draw(face, (i, z, u, v) => {
        const cover = face.maps.alpha[spotOf(u, v, face.size)] / 255, { rim = 0 } = face.surface
        if (z >= depth[i] || !cover) return
        const c = light(face, i, z, u, v), a = rim ? cover * clamp(rim > 0 ? 1.15 * (1 - result[3]) ** rim : (result[3] - 0.05) ** -rim * 1.1, 0, 1) : cover
        for (const k of RGB) out[i * 3 + k] = mix(out[i * 3 + k], c[k], a)
      })
      continue
    }
    if (far < 0.2) continue
    const image = art.sprites[s.sprite], d = sub(s.at, eye), half = ((s.size / 2) * focal) / far, cx = W / 2 + (dot(d, side) * focal) / far, cy = H / 2 - (dot(d, rise) * focal) / far
    const frame = s.frame ?? (image.fps ? Math.floor(seconds * image.fps + (s.at[0] + s.at[2]) * 3) % image.frames : 0), wrap = frame < 0 ? frame + image.frames : frame
    const row = span(Math.round(cx - half), Math.min(W, Math.ceil(cx + half)))
    for (const y of span(Math.round(cy - half), Math.min(H, Math.ceil(cy + half)))) for (const x of row) {
      const i = y * W + x
      if (depth[i] < far) continue
      const sx = clamp(Math.floor(((x + 0.5 - cx + half) / (2 * half)) * image.width), 0, image.width - 1), sy = clamp(Math.floor(((y + 0.5 - cy + half) / (2 * half)) * image.height), 0, image.height - 1), q = (sy * image.width * image.frames + wrap * image.width + sx) * 4
      const a = (image.data[q + 3] / 255) * (s.alpha ?? 1)
      if (a) for (const k of RGB) {
        const v = linear[image.data[q + k]]
        out[i * 3 + k] = image.blend === 'add' ? out[i * 3 + k] + v * a : mix(out[i * 3 + k], v * (s.lit ?? dimmed), a)
      }
    }
  }

  const bytes = new Uint8ClampedArray(W * H * 4)
  for (const i of owner.keys()) {
    const d = dither ? (BAYER[(Math.floor(i / W) % 4) * 4 + ((i % W) % 4)] + 0.5) / 16 : 0.5
    for (const [c, levels] of [[0, 31], [1, 63], [2, 31]]) bytes[i * 4 + c] = (Math.min(levels, Math.floor(expose(out[i * 3 + c]) * levels + d)) / levels) * 255
    bytes[i * 4 + 3] = sky || owner[i] >= 0 || out[i * 3] + out[i * 3 + 1] + out[i * 3 + 2] > 0.01 ? 255 : 0
  }
  return bytes
}

// A prop on its own, turned by yaw in degrees and framed to fit
export function portrait(triangles, art, { yaw = 30, pitch = 18, width = 128, height = 128, fov = 30, lamps = [], ...rest } = {}) {
  const edge = (pick, from) => [0, 1, 2].map(k => triangles.reduce((m, t) => pick(m, t.p[0][k], t.p[1][k], t.p[2][k]), from)), low = edge(Math.min, Infinity), high = edge(Math.max, -Infinity)
  const look = low.map((v, i) => (v + high[i]) / 2), reach = Math.hypot(...sub(high, low)) / 2, a = (yaw / 360) * TAU, b = (pitch / 360) * TAU, far = (reach / Math.sin((fov * Math.PI) / 360)) * 1.02
  const eye = [look[0] + Math.sin(a) * Math.cos(b) * far, look[1] + Math.sin(b) * far, look[2] + Math.cos(a) * Math.cos(b) * far]
  return stage(triangles, art, { eye, look, fov, width, height, lamps, key: { from: [Math.sin(a - 0.75), 1.1, Math.cos(a - 0.75)], color: '#fff6e0', power: 1.15 }, ambient: '#aeb8d8', fill: 0.55, ...rest })
}
