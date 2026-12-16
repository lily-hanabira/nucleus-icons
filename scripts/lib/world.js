// A small software 3D view in the manner of the late 1990s, to see the textures and sprites working together.
// Flat textured ground, textured walls, billboards, additive glows, distance fog and a 16 bit dithered picture.
// Used by Storybook and the showcase.
const CELL = 64
const TEXELS = 28 // texture pixels to a metre
const EYE = 1.6
const TAU = Math.PI * 2
const mod = (v, n) => ((v % n) + n) % n
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (a, b, t) => a + (b - a) * t
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const random = seed => {
  let s = (seed * 48271 + 12345) % 2147483647
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

// The art a region needs, as { textures, sprites } name lists
export function needs(atmospheres, name) {
  // Any weather can be asked for, so its sprites always come along
  const { ground, path, wall, cliff, water, horizon, trees, plants, sun, clouds, air } = atmospheres.regions[name]
  const skies = Object.values(atmospheres.weather)
  return {
    textures: [ground, path, wall, cliff, water].filter(Boolean),
    sprites: [...new Set([horizon, ...trees, ...plants, sun, clouds, air, ...skies.flatMap(w => [...w.tiles, w.layer]), 'sun_low', 'moon', 'star_field', 'aurora', 'foam', 'shadow_blob', 'lightning_bolt', 'flame', 'glow_warm', 'smoke_column', 'embers'].filter(Boolean))],
  }
}

// Relief of a texture under a lamp at the top left, and its mean colour for use far away
const prepared = new WeakMap()
function prepare(texture) {
  if (prepared.has(texture)) return prepared.get(texture)
  const { maps, surface } = texture, relief = new Float32Array(CELL * CELL), mean = [0, 0, 0]
  const h = (x, y) => (maps.height[mod(y, CELL) * CELL + mod(x, CELL)] / 255) * surface.depth
  for (const i of relief.keys()) {
    const x = i % CELL, y = Math.floor(i / CELL)
    relief[i] = clamp(1 + (h(x + 1, y + 1) - h(x - 1, y - 1)) * 0.09, 0.55, 1.35)
    for (const c of [0, 1, 2]) mean[c] += maps.color[i * 3 + c] / (CELL * CELL)
  }
  prepared.set(texture, { relief, mean })
  return prepared.get(texture)
}

// art: { textures: { name: { maps, surface } }, sprites: { name: { width, height, frames, fps, blend, scroll, data } } }
// Returns width x height RGBA bytes
export function view(atmospheres, art, { region = 'meadow', time = 'day', weather, seconds = 0, yaw = 0, width = 320, height = 200 } = {}) {
  const place = atmospheres.regions[region], clock = atmospheres.times[time], sky = place.sky[time]
  const air = atmospheres.weather[weather ?? place.weather[0]]
  const flash = air.lightning && mod(seconds, 4) < 0.25
  const W = width, H = height, focal = W * 0.72, y0 = Math.round(H * 0.46)
  const out = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity)
  const ca = Math.cos(yaw), sa = Math.sin(yaw)

  const overcast = air.layer === 'cloud_layer_storm' ? 0.55 : 0
  const gloom = c => rgb(c).map(v => mix(v, 92 * clock.sun * 1.6, overcast) * (flash ? 1.5 : 1))
  const zenith = gloom(sky.zenith), low = gloom(sky.horizon), fog = air.fog ? rgb(air.fog).map(v => v * clock.ambient * 1.6) : gloom(sky.fog)
  const sun = rgb(sky.sun), ambient = rgb(sky.ambient)
  const light = [0, 1, 2].map(c => ((ambient[c] * clock.ambient + sun[c] * clock.sun * (1 - overcast * 0.6)) / 255) * air.dim * (flash ? 1.6 : 1))
  const [near, far] = place.reach.map(v => v * air.reach)
  const haze = z => clamp((z - near) / (far - near), 0, 1)

  // A camp fire beside the path lights whatever is close to it
  const fire = { x: 1.9, z: 6.2 }
  const flicker = (clock.sun < 0.6 ? 0.8 : 0.12) * (0.9 + Math.sin(seconds * 13) * 0.06 + Math.sin(seconds * 7.3) * 0.06)
  const warm = (x, z) => (1.5 * flicker) / (1 + ((x - fire.x) ** 2 + (z - fire.z) ** 2) * 0.45)
  const lit = (color, x, z, k, c) => color * k * (light[c] + warm(x, z) * [1, 0.62, 0.28][c])

  const put = (i, c, v, a) => { out[i * 3 + c] = mix(out[i * 3 + c], v, a) }
  const texel = (s, x, y, f = 0) => (mod(y, s.height) * s.width * s.frames + f * s.width + mod(x, s.width)) * 4

  // Stamp a sprite on the picture. left, top, w and h are in screen pixels
  const stamp = (name, left, top, w, h, { z = Infinity, tint = [1, 1, 1], alpha = 1, frame, faded = 0, test = false } = {}) => {
    const s = art.sprites[name], f = frame ?? (s.fps ? Math.floor(seconds * s.fps) % s.frames : 0)
    for (const y of span(top, h, H)) for (const x of span(left, w, W)) {
      const i = y * W + x
      if (test && depth[i] < z) continue
      const q = texel(s, Math.floor(((x + 0.5 - left) / w) * s.width), Math.floor(((y + 0.5 - top) / h) * s.height), f), a = (s.data[q + 3] / 255) * alpha
      if (!a) continue
      for (const c of [0, 1, 2]) {
        if (s.blend === 'add') out[i * 3 + c] += s.data[q + c] * a * tint[c] * (1 - faded)
        else put(i, c, mix(s.data[q + c] * tint[c], fog[c], faded), a)
      }
      if (test && s.blend === 'cutout') depth[i] = z
    }
  }
  const span = (from, size, limit) => {
    const a = Math.max(0, Math.round(from)), b = Math.min(limit, Math.round(from + size))
    return Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
  }
  const pixel = W / 320

  // Sky, cloud plane and stars
  const stars = time === 'night' && !overcast ? art.sprites.star_field : null, layer = air.layer && art.sprites[air.layer]
  for (const y of Array(H).keys()) {
    const t = clamp(y / y0, 0, 1) ** 1.4, rise = y0 - y
    for (const x of Array(W).keys()) {
      const i = y * W + x, turn = (x - W / 2) / focal
      for (const c of [0, 1, 2]) out[i * 3 + c] = y < y0 ? mix(zenith[c], low[c], t) : fog[c]
      if (rise <= 0) continue
      if (stars) {
        const q = texel(stars, Math.floor((x + yaw * focal) / pixel), Math.floor(y / pixel))
        for (const c of [0, 1, 2]) out[i * 3 + c] += (stars.data[q + c] * stars.data[q + 3]) / 255 * clamp(rise / (H * 0.2), 0, 1)
      }
      if (layer) {
        const far = (1500 * pixel) / (rise + 4 * pixel), u = (turn * ca + sa) * far, v = (ca - turn * sa) * far
        const q = texel(layer, Math.floor(u * 4 + seconds * layer.scroll[0] * 64), Math.floor(v * 4 + seconds * layer.scroll[1] * 64)), a = (layer.data[q + 3] / 255) * clamp(rise / (H * 0.3), 0, 1) * 0.85
        if (a) for (const c of [0, 1, 2]) put(i, c, layer.data[q + c] * clamp(light[c], 0, 1.1), a)
      }
    }
  }
  const onSky = (bearing, altitude, size) => {
    const a = mod(bearing - yaw + Math.PI, TAU) - Math.PI
    return Math.abs(a) < 1.2 ? [W / 2 + Math.tan(a) * focal - size / 2, y0 - Math.tan(altitude) * focal - size / 2, size, size] : null
  }
  if (place.aurora && stars) for (const k of [0, 1, 2, 3, 4, 5]) stamp('aurora', (k - 0.5) * 64 * pixel, 2 * pixel, 64 * pixel, 64 * pixel, { alpha: 0.9 })
  const orb = onSky((clock.bearing * Math.PI) / 180, (clock.altitude * Math.PI) / 180, (time === 'night' ? 34 : 64) * pixel)
  if (orb && overcast === 0) stamp(time === 'night' ? 'moon' : time === 'day' ? place.sun : 'sun_low', ...orb, { frame: time === 'night' ? 3 : 0 })
  if (!air.layer) for (const k of Array(9).keys()) {
    const size = (64 + (k % 3) * 24) * pixel, spot = onSky((k / 9) * TAU + seconds * 0.004 + (k % 2) * 0.2, 0.17 + (k % 3) * 0.07, size)
    if (spot) stamp(place.clouds, ...spot, { frame: k % 4, tint: light.map(v => clamp(v, 0.15, 1.05)), alpha: 0.9 })
  }
  if (flash) stamp('lightning_bolt', W * 0.6, y0 - 70 * pixel, 64 * pixel, 70 * pixel, { frame: Math.floor(seconds / 4) % 4 })

  // Skyline, wrapped five times round the view
  const strip = art.sprites[place.horizon], reach = clamp(0.28 + (1 - air.reach) * 0.75, 0, 0.94)
  for (const y of span(y0 - 60 * pixel, 64 * pixel, H)) for (const x of Array(W).keys()) {
    const turn = yaw + Math.atan((x - W / 2) / focal), q = texel(strip, Math.floor((turn / TAU) * strip.width * 5), Math.floor((y - y0 + 60 * pixel) / pixel))
    if (strip.data[q + 3]) for (const c of [0, 1, 2]) put(y * W + x, c, mix(strip.data[q + c] * light[c], fog[c], reach), 1)
  }

  // Draw one texture pixel at a depth, fading to the mean colour where it would shimmer
  const surface = (i, name, u, v, x, z, shade = 1) => {
    const texture = art.textures[name], { relief, mean } = prepare(texture), { maps, surface: info } = texture
    const q = mod(Math.floor(v), CELL) * CELL + mod(Math.floor(u), CELL), blur = clamp((z * TEXELS) / focal / 3 - 0.35, 0, 0.8), f = haze(z)
    for (const c of [0, 1, 2]) {
      const glow = maps.emissive[q * 3 + c] * info.glow * 0.8
      out[i * 3 + c] = mix(lit(mix(maps.color[q * 3 + c], mean[c], blur), x, z, mix(relief[q], 1, blur) * shade, c) + glow, fog[c], f)
    }
    depth[i] = z
  }

  // Ground, with a winding path and water to the right
  const bend = z => Math.sin(z * 0.16) * 1.8 - 0.4, shore = z => 6 + Math.sin(z * 0.23) * 1.3
  for (const y of Array(H).keys()) {
    if (y <= y0) continue
    const z = (EYE * focal) / (y + 0.5 - y0)
    for (const x of Array(W).keys()) {
      const side = ((x + 0.5 - W / 2) / focal) * z, wx = side * ca + z * sa, wz = z * ca - side * sa
      const rough = ((mod(Math.floor(wx * 9) * 7 + Math.floor(wz * 9) * 13, 17) / 17) - 0.5) * 0.3, i = y * W + x
      const wet = place.water ? wx - shore(wz) + rough * 0.4 : -1
      if (wet > 0) {
        surface(i, place.water, wx * TEXELS + Math.sin(seconds * 0.7 + wz) * 3, (wz + seconds * 0.12) * -TEXELS, wx, z)
        if (wet < 0.7 && place.water !== 'lava') {
          const s = art.sprites.foam, q = texel(s, Math.floor(wx * TEXELS), Math.floor((wz + seconds * 0.1) * TEXELS)), a = (s.data[q + 3] / 255) * (1 - wet / 0.7)
          for (const c of [0, 1, 2]) put(i, c, mix(s.data[q + c] * light[c], fog[c], haze(z)), a)
        }
      } else surface(i, Math.abs(wx - bend(wz)) < 1.15 + rough ? place.path : place.ground, wx * TEXELS, -wz * TEXELS, wx, z)
    }
  }

  // Walls stand between two points. step is the width of the broken blocks along the top
  const wall = (name, ax, az, bx, bz, tall, ragged, step, shade) => {
    const ex = bx - ax, ez = bz - az, len = Math.hypot(ex, ez)
    for (const x of Array(W).keys()) {
      const turn = (x + 0.5 - W / 2) / focal, dx = turn * ca + sa, dz = ca - turn * sa, det = ex * dz - ez * dx
      if (Math.abs(det) < 1e-6) continue
      const z = (ex * az - ez * ax) / det, s = (dx * az - dz * ax) / det
      if (z < 0.3 || s < 0 || s > 1) continue
      const along = s * len, top = tall - random(Math.floor(along / step) * 37 + Math.floor(tall * 10) + 11)() * ragged
      const y1 = y0 - ((top - EYE) * focal) / z, y2 = y0 + (EYE * focal) / z
      for (const y of span(y1, y2 - y1, H)) {
        const i = y * W + x
        if (depth[i] < z - 0.01 && y < y2 - 1) continue
        surface(i, name, along * TEXELS, (top - (y0 - y) * z / focal - EYE) * TEXELS, dx * z, z, shade)
      }
    }
  }
  if (place.cliff) {
    wall(place.cliff, -13, 5, -9, 17, 6, 1.2, 1.3, 0.85)
    wall(place.cliff, -9, 17, -12, 34, 7, 1.6, 1.5, 0.75)
  }
  wall(place.wall, -5.6, 9.5, -2.6, 9.5, 3, 1.5, 0.6, 1)
  wall(place.wall, -2.6, 9.5, -2.6, 12.5, 2.2, 1.4, 0.6, 0.72)

  // Plants and particles, from back to front
  const things = [], rnd = random(4242), taken = (x, z) =>
    Math.abs(x - bend(z)) < 1.7 || (x > -6.4 && x < -2 && z > 8 && z < 13.5) || Math.hypot(x - fire.x, z - fire.z) < 1.1 || (place.water && x > shore(z) - 0.4) || (place.cliff && x < -7.5)
  for (const k of Array(260).keys()) {
    const x = (rnd() - 0.5) * 46, z = 3.4 + rnd() ** 1.7 * 42, pick = rnd(), size = rnd(), list = k % 4 === 0 && z > 7 ? place.trees : place.plants
    if (!list.length || taken(x, z)) continue
    const name = list[Math.floor(pick * list.length)], big = list === place.trees
    things.push({ name, x, z, size: big ? (name === 'cactus' || name === 'bush' ? 2 : 4.6) + size * 1.4 : 0.8 + size * 0.5, shadow: big ? 0.6 : 0.8 })
  }
  things.push({ name: 'smoke_column', ...fire, z: fire.z + 0.02, lift: 0.7, size: 2.4, alpha: 0.6 }, { name: 'flame', ...fire, size: 0.95, alpha: 0.85 }, { name: 'embers', ...fire, z: fire.z - 0.02, lift: 0.3, size: 1.6 }, { name: 'glow_warm', ...fire, z: fire.z - 0.04, lift: -1, size: 3, alpha: flicker * 0.6 })
  const drifts = { firefly: [0.5, 0.25, 0.4], birds: [5, 0, 1.2], embers: [2.5, -0.6, 0.3], leaf_autumn: [0.2, 0.6, 0.8], petal: [0.16, 0.5, 0.8] }[place.air]
  if (drifts && (place.air !== 'firefly' || time === 'night' || time === 'dusk')) {
    const [size, fall, sway] = drifts
    for (const k of Array(place.air === 'birds' ? 3 : 34).keys()) {
      const x = (rnd() - 0.5) * 14, z = 2.5 + rnd() * 12, start = rnd() * 4
      things.push(place.air === 'birds'
        ? { name: 'birds', x: x * 2 + seconds * sway, z: 24 + k * 6, lift: 6 + k * 1.6, size }
        : { name: place.air, x: x + Math.sin(seconds * 0.8 + k) * sway, z, lift: mod(start - seconds * fall, 4), size, frame: k + Math.floor(seconds * 8) })
    }
  }
  const seen = things.map(t => ({ ...t, side: t.x * ca - t.z * sa, far: t.z * ca + t.x * sa })).filter(t => t.far > 1 && haze(t.far) < 1).sort((a, b) => b.far - a.far)
  const cast = time === 'night' || overcast ? 0.5 : 1
  for (const t of seen) {
    if (!t.shadow) continue
    const s = (t.size * t.shadow * focal) / t.far, x = W / 2 + (t.side * focal) / t.far, y = y0 + (EYE * focal) / t.far, h = Math.max(2, (s * EYE) / t.far * 0.9)
    stamp('shadow_blob', x - s / 2, y - h / 2, s, h, { z: t.far - 0.4, test: true, alpha: cast * (1 - haze(t.far)) })
  }
  for (const t of seen) {
    const s = (t.size * focal) / t.far, x = W / 2 + (t.side * focal) / t.far, y = y0 + ((EYE - (t.lift ?? 0)) * focal) / t.far, art1 = art.sprites[t.name], glow = art1.blend === 'add'
    const tint = [0, 1, 2].map(c => (glow ? 1 : lit(1, t.x, t.z, 1, c)))
    stamp(t.name, x - s / 2, y - s, s, s, { z: t.far, test: true, tint, alpha: t.alpha ?? 1, faded: haze(t.far), frame: t.frame === undefined ? undefined : t.frame % art1.frames })
  }

  // Weather in front of everything, at two sizes for a sense of depth
  for (const name of air.tiles) for (const zoom of [1, 2]) {
    const s = art.sprites[name], k = pixel * zoom, tint = light.map(v => clamp(v * 1.15, 0.3, 1.1)), thin = name === 'fog' || name === 'sand_blown' ? 0.45 : 0.8
    const ox = Math.round(seconds * s.scroll[0] * CELL) + zoom * 23, oy = Math.round(seconds * s.scroll[1] * CELL) + zoom * 11
    for (const y of Array(H).keys()) for (const x of Array(W).keys()) {
      const q = texel(s, Math.floor(x / k) - ox, Math.floor(y / k) - oy), a = (s.data[q + 3] / 255) * thin
      if (a) for (const c of [0, 1, 2]) put(y * W + x, c, s.data[q + c] * tint[c], a)
    }
  }

  // Down to 5, 6 and 5 bits a channel with an ordered dither, as a card of the time would
  const bytes = new Uint8ClampedArray(W * H * 4)
  for (const i of Array(W * H).keys()) {
    const d = (BAYER[(Math.floor(i / W) % 4) * 4 + ((i % W) % 4)] + 0.5) / 16
    for (const [c, levels] of [[0, 31], [1, 63], [2, 31]]) bytes[i * 4 + c] = (Math.min(levels, Math.floor((clamp(out[i * 3 + c], 0, 255) / 255) * levels + d)) / levels) * 255
    bytes[i * 4 + 3] = 255
  }
  return bytes
}
