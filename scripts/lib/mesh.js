// Turns the recipes in src/props.json and src/places.json into triangles.
// Metres, with y up and the front of a thing toward +z. A part stands on its at point and turns around it.
// A triangle is { p, n, t, texture, double }: three positions, normals and texture coordinates, where 1 is one tile.
const rad = Math.PI / 180
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const size = v => Math.hypot(...v)
const unit = v => {
  const d = size(v) || 1
  return v.map(c => c / d)
}

// Around z, then x, then y, in degrees
const spun = (a, b, angle) => [a * Math.cos(angle * rad) - b * Math.sin(angle * rad), a * Math.sin(angle * rad) + b * Math.cos(angle * rad)]
const turned = ([x0, y0, z0], [ax = 0, ay = 0, az = 0]) => {
  const [x1, y1] = spun(x0, y0, az), [y, z1] = spun(y1, z0, ax), [z, x] = spun(z1, x1, ay)
  return [x, y, z]
}
export const moved = (triangles, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }) => triangles.map(({ p, n, ...rest }) => ({
  ...rest,
  p: p.map(v => turned(v.map(c => c * scale), turn).map((c, i) => c + at[i])),
  n: n.map(v => turned(v, turn)),
}))

// How often a texture repeats over a surface of w by h metres. A strip fills the height and a face fills both
const repeats = (part, fit, w, h) => part.repeat ?? (fit === 'face' ? [1, 1] : fit === 'strip' ? [w / h, 1] : [w / (part.tile ?? 1), h / (part.tile ?? 1)])

// Each side with the axes its texture runs along: right and down, as seen from outside
const SIDES = {
  front: [[0, 1], [1, -1], [2, 1]],
  back: [[0, -1], [1, -1], [2, -1]],
  right: [[2, -1], [1, -1], [0, 1]],
  left: [[2, 1], [1, -1], [0, -1]],
  top: [[0, 1], [2, 1], [1, 1]],
  bottom: [[0, 1], [2, -1], [1, -1]],
}
const AXES = { x: 0, y: 1, z: 2 }

function quad(corners, uvs, texture, double, normals) {
  const out = []
  for (const list of [[0, 1, 2], [0, 2, 3]]) {
    const p = list.map(i => corners[i]), flat = cross(sub(p[1], p[0]), sub(p[2], p[0]))
    if (size(flat) < 1e-9) continue
    out.push({ p, n: normals ? list.map(i => normals[i]) : Array(3).fill(unit(flat)), t: list.map(i => uvs[i]), texture, double })
  }
  return out
}

// A box, or with taper a top that is smaller than the base: 1, 0 makes a roof with a ridge
function box(part, fits) {
  const { size: dims, taper = [1, 1], faces = {} } = part, out = []
  for (const [side, [[a, sa], [b, sb], [c, sc]]] of Object.entries(SIDES)) {
    const texture = side in faces ? faces[side] : part.texture
    if (!texture) continue
    // The grain belongs to the main texture, not to a picture on one side
    const spin = texture === part.texture && AXES[part.along] === b, [w, h] = spin ? [dims[b], dims[a]] : [dims[a], dims[b]], [ru, rv] = repeats(part, part.fit ?? fits[texture], w, h)
    const corners = [], uvs = []
    for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      const v = [0, 0, 0]
      v[a] = (i - 0.5) * sa * dims[a]
      v[b] = (j - 0.5) * sb * dims[b]
      v[c] = 0.5 * sc * dims[c]
      const s = v[1] > 0 ? [taper[0], 1, taper[1]] : [1, 1, 1]
      const spot = v.map((value, k) => value * s[k]), across = (spot[a] * sa) / dims[a] + 0.5, down = (spot[b] * sb) / dims[b] + 0.5
      corners.push([spot[0], spot[1] + dims[1] / 2, spot[2]])
      uvs.push(spin ? [down * ru, (1 - across) * rv] : [across * ru, down * rv])
    }
    out.push(...quad(corners, uvs, texture, part.double))
  }
  return out
}

// A flat sheet facing +z
function panel(part, fits) {
  const [w, h] = part.size, spin = part.along === 'y', [ru, rv] = repeats(part, part.fit ?? fits[part.texture], spin ? h : w, spin ? w : h)
  const uvs = spin ? [[ru, 0], [ru, rv], [0, rv], [0, 0]] : [[0, rv], [ru, rv], [ru, 0], [0, 0]]
  return quad([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]], uvs, part.texture, part.double)
}

// An outline of [radius, height] points from the bottom up, spun round the y axis. arc is how far round it goes
function lathe(part, fits) {
  const { profile, sides = 12, arc = 360, inside, facet, cap, open } = part, out = []
  const fit = part.fit ?? fits[part.texture], spin = part.along === 'y'
  const steps = profile.slice(1).map((b, i) => Math.hypot(b[0] - profile[i][0], b[1] - profile[i][1])), length = steps.reduce((m, v) => m + v, 0)
  const round = Math.max(...profile.map(([r]) => r)) * arc * rad
  const raw = repeats(part, fit, spin ? length : round, spin ? round : length)
  // A whole number of tiles has to meet itself round the back
  const k = spin ? 1 : 0, [ru, rv] = part.repeat || arc < 360 ? raw : raw.map((v, i) => (i === k ? Math.max(1, Math.round(v)) : v))
  const lean = profile.slice(1).map((b, i) => unit([b[1] - profile[i][1], profile[i][0] - b[0]]))
  const soft = (i, j) => (lean[j] && lean[i][0] * lean[j][0] + lean[i][1] * lean[j][1] > 0.6 ? unit([lean[i][0] + lean[j][0], lean[i][1] + lean[j][1]]) : lean[i])
  const at = (r, y, a) => [Math.sin(a) * r, y, Math.cos(a) * r], angle = i => (i / sides - 0.5) * arc * rad
  let along = 0
  for (const [i, step] of steps.entries()) {
    const [r0, y0] = profile[i], [r1, y1] = profile[i + 1], low = soft(i, i - 1), high = soft(i, i + 1), v0 = 1 - along / length, v1 = 1 - (along + step) / length
    along += step
    for (const s of Array(sides).keys()) {
      const a0 = angle(s), a1 = angle(s + 1), corners = [at(r0, y0, a0), at(r0, y0, a1), at(r1, y1, a1), at(r1, y1, a0)]
      const normals = facet ? undefined : [[low, a0], [low, a1], [high, a1], [high, a0]].map(([n, a]) => at(n[0], n[1], a))
      const uvs = [[s, v0], [s + 1, v0], [s + 1, v1], [s, v1]].map(([u, v]) => (spin ? [v * ru, (u / sides) * rv] : [(u / sides) * ru, v * rv]))
      const flip = list => (inside && list ? [...list].reverse() : list)
      out.push(...quad(flip(corners), flip(uvs), part.texture, part.double, inside && normals ? flip(normals).map(n => n.map(v => -v)) : normals))
    }
  }
  if (arc < 360 || open === 'both') return out
  for (const [[r, y], way] of [[profile[0], -1], [profile.at(-1), 1]]) {
    if (r < 1e-4 || open === (way < 0 ? 'bottom' : 'top')) continue
    const texture = cap ?? part.texture, scale = fits[texture] === 'face' ? 2 * r : part.tile ?? 1
    for (const s of Array(sides).keys()) {
      const rim = [at(r, y, angle(s)), at(r, y, angle(s + 1))], p = way > 0 ? [[0, y, 0], ...rim] : [[0, y, 0], rim[1], rim[0]]
      out.push({ p, n: Array(3).fill([0, way, 0]), t: p.map(([x, , z]) => [x / scale + 0.5, (z * way) / scale + 0.5]), texture, double: part.double })
    }
  }
  return out
}

const shapes = { box, panel, lathe }
// fits: the fit of each texture by name, from surfaces.json or the manifest
export const build = (parts, fits) => parts.flatMap(part => moved(shapes[part.shape](part, fits), part).map(t => (part.shadow === false ? { ...t, shadow: false } : t)))

// A place is parts of its own and props set down in it
export const assemble = (place, props, fits) => {
  const made = new Map()
  const prop = name => {
    if (!made.has(name)) made.set(name, build(props[name].parts, fits))
    return made.get(name)
  }
  return [...build(place.parts, fits), ...(place.props ?? []).flatMap(({ prop: name, ...spot }) => moved(prop(name), spot))]
}
// The textures a list of parts wears
export const worn = parts => [...new Set(parts.flatMap(part => [part.texture, part.cap, ...Object.values(part.faces ?? {})]).filter(Boolean))]
