// Small software renderer for judging a texture with its maps. It looks down on a slab at an angle, finds the raised
// surface by walking through the height map, and lights it with one lamp and a plain sky. Used by Storybook and the
// showcase. Maps are sampled with nearest neighbour, as the textures are meant to be.
const wrap = (v, n) => ((Math.floor(v) % n) + n) % n
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2)
const unit = ([x, y, z]) => {
  const d = Math.hypot(x, y, z)
  return [x / d, y / d, z / d]
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

// Roll bright values off so pale materials keep their detail
const expose = v => (v < 0.6 ? v : 1 - 0.4 * Math.exp((0.6 - v) / 0.4)) ** (1 / 2.2) * 255

// maps: { color, emissive } as RGB bytes and { height, roughness } as single bytes, of the size in the surface or 64 x 64
// alpha is optional: what shows through is a checked board, bent by the slope of the surface.
// metalness is optional too, and takes over from the one number in the surface.
// surface: an entry of surfaces.json. Returns width x height RGBA bytes
export function shade(maps, surface, { width = 128, height = 128, zoom = 1, pitch = 40, light = 135, sun = 2, sky = 0.42 } = {}) {
  const out = new Uint8ClampedArray(width * height * 4)
  const lean = (pitch * Math.PI) / 180, turn = (light * Math.PI) / 180
  // Texture space: x right, y down the slab, z out of it. The viewer sits toward +y
  const view = [0, Math.sin(lean), Math.cos(lean)]
  const lamp = unit([Math.cos(turn), -Math.sin(turn), 0.95])
  const half = unit([lamp[0] + view[0], lamp[1] + view[1], lamp[2] + view[2]])
  const { depth, glow, size: [w, h] = [64, 64] } = surface
  const top = (x, y) => (maps.height[wrap(y, h) * w + wrap(x, w)] / 255) * depth
  const steps = Math.max(1, Math.ceil(depth * 3)), drop = depth / steps

  for (const row of Array(height).keys()) for (const col of Array(width).keys()) {
    const x = col / zoom
    let y = row / zoom / view[2], z = depth, n = 0
    while (n < steps && top(x, y) < z - 0.001) {
      z -= drop
      y -= (view[1] / view[2]) * drop
      n++
    }
    z = top(x, y)
    const i = wrap(y, h) * w + wrap(x, w)
    const normal = unit([(top(x - 1, y) - top(x + 1, y)) / 2, (top(x, y - 1) - top(x, y + 1)) / 2, 1])

    // Walk toward the lamp to see whether something taller is in the way
    let open = 1, k = 1
    while (k < 12 && open) {
      const far = k * 0.8
      if (top(x + lamp[0] * far, y + lamp[1] * far) > z + lamp[2] * far + 0.25) open = 0
      k++
    }

    const rough = Math.max(0.04, maps.roughness[i] / 255), a2 = rough ** 4
    const nl = Math.max(0, dot(normal, lamp)), nv = Math.max(0.05, dot(normal, view)), nh = Math.max(0, dot(normal, half))
    const spread = a2 / (Math.PI * (nh * nh * (a2 - 1) + 1) ** 2), kk = (rough + 1) ** 2 / 8
    const mask = 1 / (4 * (nl * (1 - kk) + kk) * (nv * (1 - kk) + kk))
    const edge = (1 - Math.max(0, dot(half, view))) ** 5, rim = (1 - nv) ** 5
    // Sky seen in the surface: a bright band up high that blurs away with roughness
    const up = 2 * dot(normal, view) * normal[1] - view[1]
    const mirror = (0.25 + 0.95 * Math.max(0, Math.min(1, 0.5 - up * 1.4)) ** 2) * (1 - rough) + 0.5 * rough
    const metalness = maps.metalness ? maps.metalness[i] / 255 : surface.metalness
    const cover = maps.alpha ? maps.alpha[i] / 255 : 1, shine = surface.alpha === 'cutout' ? cover : 1
    const bent = [x - normal[0] * 8, y - normal[1] * 8 - 6], board = (Math.floor(bent[0] / 8) + Math.floor(bent[1] / 8)) % 2 ? 0.1 : 0.42
    for (const c of [0, 1, 2]) {
      const base = linear[maps.color[i * 3 + c]], f0 = 0.04 + (base - 0.04) * metalness
      const fresnel = f0 + (1 - f0) * edge
      const diffuse = base * (1 - metalness) * (1 - fresnel)
      const beam = nl * sun * Math.PI * 0.5 * open
      const direct = (diffuse / Math.PI * cover + Math.min(8, spread * mask) * fresnel * shine) * beam
      const ambient = (diffuse * (0.6 + 0.4 * normal[2]) * cover + (f0 + (1 - f0) * rim * (1 - rough)) * mirror * 1.2 * shine) * sky
      const own = linear[maps.emissive[i * 3 + c]] * glow * 1.6 + board * (1 - cover)
      out[(row * width + col) * 4 + c] = expose(direct + ambient + own)
    }
    out[(row * width + col) * 4 + 3] = 255
  }
  return out
}
