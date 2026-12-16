// A software renderer for props and places, in the manner of an early 3D card: triangles with a depth buffer, textures
// sampled without smoothing, lamps, one light that casts shadows, and a dithered 16 bit picture.
// It uses every map of a texture. Used by Storybook and the showcase.
const CELL = 64, SHADOW = 512, TAU = Math.PI * 2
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
const COUNT = Int32Array.from({ length: 4096 }, (_, i) => i), span = (a, b) => COUNT.subarray(Math.max(0, a), Math.max(0, a, b)), RGB = [0, 1, 2]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// Smaller copies of a texture for use far away, as linear colour and light, with the slopes of its height
const prepared = new WeakMap()
function prepare(texture) {
  if (prepared.has(texture)) return prepared.get(texture)
  const { maps, surface } = texture, levels = [{ n: CELL, color: Float32Array.from(maps.color, v => linear[v]), glow: Float32Array.from(maps.emissive, v => linear[v] * surface.glow) }]
  while (levels.at(-1).n > 4) {
    const { n, ...last } = levels.at(-1), half = n / 2, next = { n: half }
    for (const [key, data] of Object.entries(last)) {
      next[key] = Float32Array.from({ length: half * half * 3 }, (_, i) => {
        const c = i % 3, x = (Math.floor(i / 3) % half) * 2, y = Math.floor(i / 3 / half) * 2
        return (data[(y * n + x) * 3 + c] + data[(y * n + x + 1) * 3 + c] + data[((y + 1) * n + x) * 3 + c] + data[((y + 1) * n + x + 1) * 3 + c]) / 4
      })
    }
    levels.push(next)
  }
  const slope = new Float32Array(CELL * CELL * 2), near = v => (surface.fit === 'face' ? clamp(v, 0, 63) : v & 63), h = (x, y) => (maps.height[near(y) * CELL + near(x)] / 255) * surface.depth
  for (const i of span(0, CELL * CELL)) {
    const x = i % CELL, y = i >> 6
    slope[i * 2] = clamp((h(x - 1, y) - h(x + 1, y)) / 2, -1.5, 1.5)
    slope[i * 2 + 1] = clamp((h(x, y - 1) - h(x, y + 1)) / 2, -1.5, 1.5)
  }
  prepared.set(texture, { levels, slope })
  return prepared.get(texture)
}
const texel = v => Math.floor((v - Math.floor(v)) * CELL) & 63

// triangles come from mesh.js. art is { textures: { name: { maps, surface } }, sprites }.
// eye and look are points, key is { from, color, power } for the light that casts shadows, and sky is { zenith, horizon }.
// Lamps are { at, color, power, reach }. Things made of light and smoke are sprites: { sprite, at, size }
export function stage(triangles, art, { width = 320, height = 200, eye, look, fov = 62, lamps = [], key, ambient = '#8a8fa0', fill = 0.35, sky, fog, sprites = [], seconds = 0, dither = true } = {}) {
  const W = width, H = height, focal = W / 2 / Math.tan((fov * Math.PI) / 360)
  const ahead = unit(sub(look, eye)), side = unit(cross(ahead, [0, 1, 0])), rise = cross(side, ahead)
  const out = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity), owner = new Int32Array(W * H).fill(-1), across = new Float32Array(W * H), down = new Float32Array(W * H)
  const tone = rgb(ambient).map(v => v * fill), upper = sky ? rgb(sky.zenith) : tone.map(v => v * 1.6), lower = sky ? rgb(sky.horizon) : tone.map(v => v * 1.2)
  const glowing = lamps.map(l => ({ ...l, color: rgb(l.color).map(v => v * l.power * (l.flicker ? 1 + Math.sin(seconds * 11 + l.at[0] * 5) * 0.06 + Math.sin(seconds * 6.7 + l.at[2] * 3) * 0.06 : 1)) }))
  const mist = fog && { ...fog, color: rgb(fog.color) }

  const faces = triangles.map(t => {
    const { surface, maps } = art.textures[t.texture], [a, b, c] = t.p, [ta, tb, tc] = t.t
    const e1 = sub(b, a), e2 = sub(c, a), u1 = tb[0] - ta[0], v1 = tb[1] - ta[1], u2 = tc[0] - ta[0], v2 = tc[1] - ta[1], det = u1 * v2 - u2 * v1 || 1e-9
    const right = [0, 1, 2].map(i => (e1[i] * v2 - e2[i] * v1) / det), along = [0, 1, 2].map(i => (e2[i] * u1 - e1[i] * u2) / det)
    const flat = cross(e1, e2)
    return { ...t, flat: unit(flat), right: unit(right), along: unit(along), scale: CELL / Math.max(1e-4, Math.min(Math.hypot(...right), Math.hypot(...along))), surface, maps, ...prepare(art.textures[t.texture]) }
  })

  // Fill a triangle given as [x, y, 1 / depth, u, v] corners. hit gets a pixel with depth, u and v
  const fillIn = (corners, w, h, hit) => {
    const [a, b, c] = corners, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if (Math.abs(area) < 1e-7) return
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(w - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5))
    const y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5))
    const row = span(x0, x1 + 1)
    for (const y of span(y0, y1 + 1)) for (const x of row) {
      const px = x + 0.5, py = y + 0.5
      const k1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / area, k2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / area, k0 = 1 - k1 - k2
      if (k0 < -1e-5 || k1 < -1e-5 || k2 < -1e-5) continue
      const q = a[2] * k0 + b[2] * k1 + c[2] * k2
      hit(y * w + x, 1 / q, (a[3] * k0 + b[3] * k1 + c[3] * k2) / q, (a[4] * k0 + b[4] * k1 + c[4] * k2) / q)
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
  let shade = () => 1
  const beam = key && { to: unit(key.from), color: rgb(key.color ?? '#ffffff').map(v => v * key.power) }
  if (key) {
    const view = beam.to, sx = unit(cross([0.01, 1, 0.02], view)), sy = cross(view, sx), solid = faces.filter(f => f.shadow !== false && f.surface.alpha !== 'blend')
    const spread = axis => solid.flatMap(f => f.p.map(p => dot(p, axis))).reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [Infinity, -Infinity])
    const [ax, bx] = spread(sx), [ay, by] = spread(sy), kx = SHADOW / (bx - ax + 0.1), ky = SHADOW / (by - ay + 0.1), map = new Float32Array(SHADOW * SHADOW).fill(-Infinity)
    // 1 in place of 1 / depth turns perspective off, so the height toward the light travels as u
    for (const f of solid) {
      const holes = f.surface.alpha === 'cutout' && f.maps.alpha, spots = f.p.map(p => [(dot(p, sx) - ax) * kx, (dot(p, sy) - ay) * ky, 1, dot(p, view), 0])
      if (!holes) fillIn(spots, SHADOW, SHADOW, (i, _, high) => { if (high > map[i]) map[i] = high })
      else {
        const [a, b, c] = spots, area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        fillIn(spots, SHADOW, SHADOW, (i, _, high) => {
          const px = (i % SHADOW) + 0.5 - a[0], py = Math.floor(i / SHADOW) + 0.5 - a[1], k1 = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / area, k2 = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / area, at = n => f.t[0][n] + (f.t[1][n] - f.t[0][n]) * k1 + (f.t[2][n] - f.t[0][n]) * k2
          if (holes[texel(at(1)) * CELL + texel(at(0))] && high > map[i]) map[i] = high
        })
      }
    }
    shade = (x, y, z) => {
      const p = [x, y, z], mx = (dot(p, sx) - ax) * kx - 0.5, my = (dot(p, sy) - ay) * ky - 0.5, high = dot(p, view) + 0.035
      let open = 0
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const ix = Math.floor(mx) + dx, iy = Math.floor(my) + dy
        open += ix < 0 || iy < 0 || ix >= SHADOW || iy >= SHADOW || map[iy * SHADOW + ix] <= high ? 0.25 : 0
      }
      return open
    }
  }

  // Colour of a pixel of a face, written to result
  const result = [0, 0, 0]
  const light = (face, i, z, u, v) => {
    const x = (i % W) + 0.5 - W / 2, y = H / 2 - Math.floor(i / W) - 0.5
    const ray = [0, 1, 2].map(k => ahead[k] + (side[k] * x + rise[k] * y) / focal), p = [0, 1, 2].map(k => eye[k] + ray[k] * z), to = unit(ray).map(k => -k)
    const q = texel(v) * CELL + texel(u), { maps, surface } = face
    // Vertex normals by area
    let n = face.flat
    if (face.n[0] !== face.n[1]) {
      const [a, b, c] = face.p, whole = cross(sub(b, a), sub(c, a)), d = dot(whole, whole), k1 = dot(cross(sub(p, a), sub(c, a)), whole) / d, k2 = dot(cross(sub(b, a), sub(p, a)), whole) / d
      n = unit([0, 1, 2].map(k => face.n[0][k] * (1 - k1 - k2) + face.n[1][k] * k1 + face.n[2][k] * k2))
    }
    if (dot(face.flat, to) < 0) n = n.map(k => -k)
    const foot = (face.scale * z) / focal, level = clamp(Math.round(Math.log2(foot * 0.8)), 0, face.levels.length - 1), bump = level > 1 ? 0.3 : 0.8
    const sx = face.slope[q * 2] * bump, sy = face.slope[q * 2 + 1] * bump
    n = unit([0, 1, 2].map(k => n[k] + face.right[k] * sx + face.along[k] * sy))
    const { n: cells, color, glow } = face.levels[level], m = ((texel(v) * cells) >> 6) * cells + ((texel(u) * cells) >> 6)
    const rough = Math.max(0.12, maps.roughness[q] / 255), metal = maps.metalness ? maps.metalness[q] / 255 : surface.metalness, a2 = rough ** 4
    const nv = Math.max(0.05, dot(n, to)), up = 0.5 + n[1] * 0.5, bounce = 2 * nv * n[1] - to[1], mirror = mix(bounce > 0 ? 1.1 : 0.45, 0.8, rough), fresnel = (1 - nv) ** 5 * (1 - rough)
    const diffuse = [0, 0, 0], shine = [0, 0, 0]
    const add = (dir, tint, power) => {
      const nl = dot(n, dir) * power
      if (nl <= 0) return
      const h = unit([dir[0] + to[0], dir[1] + to[1], dir[2] + to[2]]), nh = Math.max(0, dot(n, h)), spec = Math.min(6, a2 / (Math.PI * (nh * nh * (a2 - 1) + 1) ** 2) / (4 * nv + 0.3))
      for (const c of RGB) {
        diffuse[c] += tint[c] * nl
        shine[c] += tint[c] * nl * spec
      }
    }
    if (beam && dot(n, beam.to) > 0) add(beam.to, beam.color, shade(p[0] + face.flat[0] * 0.03, p[1] + face.flat[1] * 0.03, p[2] + face.flat[2] * 0.03))
    for (const l of glowing) {
      const d = sub(l.at, p), far = Math.hypot(d[0], d[1], d[2])
      if (far < l.reach * 3) add([d[0] / far, d[1] / far, d[2] / far], l.color, (1 / (1 + (far / l.reach) ** 2 * 3)) * (1 - far / (l.reach * 3)))
    }
    const f = mist ? 1 - Math.exp(-((z / mist.reach) ** 2)) : 0
    for (const c of RGB) {
      const base = color[m * 3 + c], f0 = mix(0.04, base, metal), all = mix(tone[c], lower[c] * fill, 0.4) * (0.55 + up * 0.65)
      const around = mix(lower[c], upper[c], clamp(bounce, 0, 1)) * mirror * (sky ? 0.6 : 1) + diffuse[c] * 0.12
      const value = base * (1 - metal) * (diffuse[c] + all) + f0 * shine[c] + (f0 + (1 - f0) * fresnel * 0.5) * around * (1 + metal) + glow[m * 3 + c] * 1.5
      result[c] = mix(value, mist?.color[c] ?? 0, f)
    }
    return result
  }

  // Sky first, then everything solid, then what can be seen through from back to front
  for (const y of span(0, H)) {
    const pitch = Math.atan2(ahead[1], Math.hypot(ahead[0], ahead[2])) + Math.atan((H / 2 - y) / focal), t = clamp(pitch / 0.7, 0, 1) ** 0.7
    if (sky) for (const x of span(0, W)) for (const c of RGB) out[(y * W + x) * 3 + c] = mix(lower[c], upper[c], t)
  }
  const thin = []
  for (const [k, face] of faces.entries()) {
    if (face.surface.alpha === 'blend') {
      thin.push(face)
      continue
    }
    const holes = face.surface.alpha && face.maps.alpha
    draw(face, (i, z, u, v) => {
      if (z >= depth[i] || (holes && !holes[texel(v) * CELL + texel(u)])) return
      depth[i] = z
      owner[i] = k
      across[i] = u
      down[i] = v
    })
  }
  for (const i of owner.keys()) {
    if (owner[i] < 0) continue
    const c = light(faces[owner[i]], i, depth[i], across[i], down[i])
    out[i * 3] = c[0]
    out[i * 3 + 1] = c[1]
    out[i * 3 + 2] = c[2]
  }
  const away = p => dot(sub(p, eye), ahead), layers = [
    ...thin.map(face => ({ far: (away(face.p[0]) + away(face.p[1]) + away(face.p[2])) / 3, face })),
    ...sprites.map(s => ({ far: away(s.at), s })),
  ].sort((a, b) => b.far - a.far)
  for (const { far, face, s } of layers) {
    if (face) {
      draw(face, (i, z, u, v) => {
        const a = face.maps.alpha[texel(v) * CELL + texel(u)] / 255
        if (z >= depth[i] || !a) return
        const c = light(face, i, z, u, v)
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
        out[i * 3 + k] = image.blend === 'add' ? out[i * 3 + k] + v * a : mix(out[i * 3 + k], v * (s.lit ?? 1), a)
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
