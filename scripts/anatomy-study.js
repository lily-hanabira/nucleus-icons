// node scripts/anatomy-study.js figures.png
// Five variations of the same adult at fixed height, mass, camera and dress.
import { readFileSync, writeFileSync } from 'node:fs'
import { FLAT } from './lib/hand.js'
import { dress } from './lib/equipment.js'
import { massProperties } from './lib/force.js'
import { moodAt, posed } from './lib/rig.js'
import { build, needed } from './lib/mesh.js'
import { box } from './lib/shapes.js'
import { stage } from './lib/stage.js'
import { loadArt } from './lib/sheet.js'
import { encodeRgbPng } from './lib/png.js'

// Append --composition to vary build at fixed height with estimated mass.
// --stages uses illustrative heights. --lengths isolates limb proportions.
const stages = process.argv.includes('--stages'), lengths = process.argv.includes('--lengths')
const limbs = process.argv.includes('--limbs')
const composition = process.argv.includes('--composition')
if ([stages, lengths, limbs, composition].filter(Boolean).length > 1) throw new Error('Choose one study')
const output = process.argv.slice(2).find(arg => !arg.startsWith('--'))
let previous
// Hold global build fixed to isolate local edits in the limb study.
const cases = stages ? [
  { lifeStage: 'child', heightCm: 126 }, { lifeStage: 'adolescent', heightCm: 158 },
  { lifeStage: 'adult', heightCm: 178 }, { lifeStage: 'older', heightCm: 174 },
] : lengths ? [
  { anatomy: { armLength: -1 } }, { anatomy: { legLength: -1 } }, { anatomy: {} },
  { anatomy: { legLength: 1 } }, { anatomy: { armLength: 1 } },
] : limbs ? [
  { weight: 0, anatomy: {} },
  { weight: 0, anatomy: { shoulderCap: 0.9, upperArm: 0.85, forearm: 0.85, wrist: 0.45, handSize: 0.65,
    clavicle: -0.75, palmBreadth: 0.85, fingerLength: -0.5, knuckles: 0.9 } },
  { weight: 0, anatomy: { thigh: 0.8, knee: 0.45, calf: 0.9, ankle: 0.4, footSize: 0.65,
    archHeight: -0.7, heelBreadth: 0.95, toeLength: -0.5, toeTaper: -0.85, kneeDefinition: 0.85 } },
  { weight: 0, anatomy: { armFullness: 0.95, legFullness: 0.95, elbow: 0.5, knee: 0.5, wrist: 0.4, ankle: 0.4 } },
  { weight: 0, anatomy: { armFullness: -0.65, legFullness: -0.65, elbow: -0.6, knee: -0.6,
    wrist: -0.65, ankle: -0.65, handSize: -0.55, footSize: -0.55,
    palmBreadth: -0.7, fingerLength: 0.95, knuckles: -0.85, archHeight: 0.9, heelBreadth: -0.85,
    toeLength: 0.8, toeTaper: 0.8, clavicle: 0.9, kneeDefinition: -0.65 } },
] : composition ? [
  { weight: -0.5, anatomy: {} }, { weight: 0, anatomy: {} }, { weight: 0.85, anatomy: {} },
  { weight: 0, anatomy: { fitness: 1 } }, { weight: 0.85, muscle: 0.72, anatomy: {} },
] : [
  { weight: 0, anatomy: {} },
  { weight: -0.29, anatomy: { shoulderBreadth: 0.96, ribDepth: 0.35, pelvisWidth: -0.52, upperArm: 0.94,
    bustVolume: -0.62, bustHeight: 0.48, waist: -0.22, thigh: 0.52, calf: 0.67, neckThickness: 0.54, posture: -0.4, faceFullness: -0.55 } },
  { weight: -0.115, anatomy: { shoulderBreadth: -0.5, ribDepth: -0.34, pelvisWidth: 0.94, lowerBody: 0.74, seatProjection: 0.84,
    waist: -0.14, thigh: 0.42, upperArm: -0.34, bustVolume: -0.31, bustSpacing: -0.33, spineCurve: 0.5, neckThickness: -0.3 } },
  { weight: -0.06, anatomy: { shoulderBreadth: -0.25, pelvisWidth: -0.32, ribDepth: 0.33, waist: 0.73, abdomen: 0.87,
    lowerBody: -0.36, seatProjection: -0.55, bustVolume: 0.42, bustHeight: -0.54, bustSpacing: 0.4, calf: -0.43,
    faceFullness: 0.8, neckThickness: 0.22, spineCurve: -0.56, posture: 0.85 } },
  { weight: 0, anatomy: { shoulderBreadth: 0.12, pelvisWidth: 0.48, waist: -0.72, abdomen: -0.28, spineCurve: 0.77,
    seatProjection: 0.41, bustVolume: 0.82, bustHeight: 0.08, bustSpacing: -0.12, neckThickness: -0.42, calf: -0.3,
    upperArm: -0.27, faceFullness: 0.35, posture: -0.49 } },
]

// Horizontal cuts through the clothing. The whole-body envelope can hide
// a discontinuity where the shirt meets the trousers.
function breadth(model, height, include, minX = 0, minZ = -Infinity) {
  let left = Infinity, right = -Infinity
  for (const { p, texture } of model) {
    if (!include.includes(texture)) continue
    for (let i = 0; i < 3; i++) {
      const [x, y, z] = p[i], [u, v, w] = p[(i + 1) % 3]
      if ((y > height) === (v > height)) continue
      const at = x + (u - x) * (height - y) / (v - y)
      if (z + (w - z) * (height - y) / (v - y) < minZ) continue
      if (at < minX) continue
      left = Math.min(left, at)
      right = Math.max(right, at)
    }
  }
  if (!(right > left)) throw new Error('Empty section at ' + height)
  return minX ? right - left : 2 * right
}

// Compare front-to-back spans on a 3 mm grid. This is a relative check
// on clothed silhouettes. Gaps along one ray can inflate the envelope.
function envelope(model) {
  const scale = 1 / 0.003, w = 360, h = 650
  const front = new Float32Array(w * h).fill(-Infinity), back = new Float32Array(w * h).fill(Infinity)
  let low = Infinity, high = -Infinity
  for (const { p, texture } of model) {
    if (texture === 'skin_fair') for (const [, y] of p) {
      low = Math.min(low, y)
      high = Math.max(high, y)
    }
    const [[a, b, d], [e, f, g], [j, k, l]] = p.map(([x, y, z]) => [w / 2 + x * scale, y * scale, z])
    const determinant = (e - a) * (k - b) - (j - a) * (f - b)
    if (Math.abs(determinant) < 1e-8) continue
    for (let y = Math.max(0, Math.ceil(Math.min(b, f, k))); y <= Math.min(h - 1, Math.max(b, f, k)); y++) {
      for (let x = Math.max(0, Math.ceil(Math.min(a, e, j))); x <= Math.min(w - 1, Math.max(a, e, j)); x++) {
        const u = ((x - a) * (k - b) - (y - b) * (j - a)) / determinant
        const v = ((y - b) * (e - a) - (x - a) * (f - b)) / determinant
        if (u < 0 || v < 0 || u + v > 1) continue
        const z = d + (g - d) * u + (l - d) * v, index = y * w + x
        front[index] = Math.max(z, front[index])
        back[index] = Math.min(z, back[index])
      }
    }
  }
  let volume = 0
  for (let i = 0; i < front.length; i++) volume += Math.max(0, front[i] - back[i])
  return { height: high - low, volume: volume / scale ** 2 }
}

// Isolate the left extremities for an unobstructed view from either side.
// Use the same posed triangles, surface maps and camera scale in each column.
function detailSheet(file, name, views, indices) {
  const size = 520, stride = size * indices.length * 3
  const pixels = Buffer.alloc(stride * size * views.length)
  return (i, model, art) => {
    const col = indices.indexOf(i)
    if (col < 0) return
    for (const [row, [look, direction, span, keep]] of views.entries()) {
      const eye = look.map((v, j) => v + direction[j] / Math.hypot(...direction))
      const pieces = model.filter(({ p, texture }) => p.every(keep) &&
        (keep !== hand || texture === 'skin_fair' || texture === 'nail_bare'))
      const frame = stage(pieces, art, {
        width: size, height: size, eye, look, fov: 360 * Math.atan(span / 2) / Math.PI,
        shadows: 1024, sky: { zenith: '#34445c', horizon: '#6f8294' },
        ambient: '#eeefff', fill: 0.46, dither: false,
        key: { from: [direction[0] * 0.9 - 0.16, 0.74, direction[2] * 0.44 + 0.54], color: '#fff3de', power: 0.99 },
      })
      for (let j = 0; j < size * size; j++) {
        const offset = (row * size + Math.floor(j / size)) * stride + (col * size + j % size) * 3
        for (let c = 0; c < 3; c++) pixels[offset + c] = frame[j * 4 + c]
      }
    }
    if (col === indices.length - 1) writeFileSync(file.replace(/\.png$/, '') + '-' + name + '.png',
      encodeRgbPng(pixels, size * indices.length, size * views.length))
  }
}

const hand = ([x, y]) => x > 0.184 && y < 1.08
const foot = ([x, y]) => x > 0 && y < 0.31
const details = output && limbs && process.argv.includes('--details') ? [
  detailSheet(output, 'hands', [
    [[0.282, 0.805, 0.026], [1, -0.07, -0.03], 0.252, hand],
    [[0.282, 0.805, 0.026], [-1, -0.12, 0.23], 0.252, hand],
  ], [0, 1, 4]),
  detailSheet(output, 'feet', [
    [[0.096, 0.036, 0.054], [0.21, 1, 0.57], 0.32, foot],
    [[0.096, 0.055, 0.054], [-1, 0.08, 0.19], 0.32, foot],
  ], [0, 2, 4]),
  detailSheet(output, 'joints', [
    [[0.105, 1.392, 0.04], [0.48, 0.24, 1], 0.37, ([, y]) => y > 1.04],
    [[0, 0.51, 0.04], [0.19, 0.08, 1], 0.37, ([, y]) => y < 0.87],
  ], [0, 1, 2, 4]),
] : []

const surfaces = JSON.parse(readFileSync('src/textures/surfaces.json'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k, v]) => [k, v.fit]))
const w = 296, h = 640, width = w * cases.length, pixels = Buffer.alloc(width * h * 9)
const floor = build([box('plastic_grey', [24, 0.1, 24], [0, -0.104, 0], { repeat: [80, 80] })], fits)
let reference
for (const [i, { weight = 0, muscle = 0, anatomy, lifeStage, heightCm = 178 }] of cases.entries()) {
  const look = { heightCm, lifeStage, bodyKg: composition || stages ? undefined : 75, build: { weight, muscle }, anatomy, face: 'feminine',
    feet: 'skin_fair', hair: lifeStage === 'older' ? 'grey' : 'auburn', sleeves: limbs || lengths ? 'none' : 'short', shorts: limbs || lengths ? 'mid' : 'long', top: 'cotton_teal', legs: 'linen_grey' }
  const { triangles, rig } = dress(look, {}, fits)
  const pose = moodAt(rig, { move: 'stand', blink: false })
  pose.stance.hands = [[-0.296, -0.55, 0.012], [0.296, -0.55, 0.012]]
  if (limbs && details.length) {
    pose.stance.shaped = [1, 1]
    pose.stance.fingers = [FLAT, FLAT]
  }
  const model = posed(triangles, rig, pose)
  const { height, volume } = envelope(model), { kg } = massProperties(rig, pose.stance)
  if (limbs) {
    const widths = [breadth(model, 1.25, ['skin_fair'], 0.16), breadth(model, 1.04, ['skin_fair'], 0.16),
      breadth(model, 0.52, ['skin_fair'], 0.01), breadth(model, 0.38, ['skin_fair'], 0.01)]
    console.log('Arm, forearm, knee, calf (mm)', widths.map(v => Math.round(v * 1000)))
    if (!i) previous = widths
    if (i && widths.some((v, j) => {
      if ((i === 1 && j >= 2) || (i === 2 && j < 2)) return Math.abs(v - previous[j]) > 0.004
      return (v - previous[j]) * (i === 4 ? -1 : 1) < 0.001
    })) throw new Error('Review local limb controls for figure ' + (i + 1))
  }
  if (!composition && !limbs && !lengths && !stages && i === 2) {
    const widthAt = y => breadth(model, y, ['cotton_teal', 'linen_grey'])
    if (Math.abs(widthAt(0.92) - widthAt(0.85)) > 0.025 || Math.abs(widthAt(0.90) - widthAt(0.88)) > 0.022) {
      throw new Error('Review shirt hem and upper thigh transition')
    }
  }
  if (composition) {
    const widths = [breadth(model, 1.38, ['cotton_teal']), breadth(model, 1.25, ['cotton_teal'], 0.16),
      breadth(model, 0.68, ['linen_grey'], 0.001), breadth(model, 0.38, ['linen_grey'], 0.001),
      breadth(model, 1.59, ['skin_fair'], 0, 0.048)]
    console.log('Shoulders, sleeve, thigh, calf, lower face (mm)', widths.map(v => Math.round(v * 1000)))
    if (i && i < 3 && widths.some((v, j) => v <= previous[j])) throw new Error('Review tissue distribution')
    previous = widths
  }
  reference ??= volume
  console.log(i + 1, height.toFixed(5), kg, (volume / reference).toFixed(4))
  if (Math.abs(height - heightCm / 100) > 0.003 || !Number.isFinite(kg) || (!stages && !composition && (kg !== 75 || (!limbs && !lengths && Math.abs(volume / reference - 1) > 0.02)))) {
    throw new Error('Review stature, mass and clothed silhouette for figure ' + (i + 1))
  }
  if (!output) continue
  const all = [...model, ...floor]
  const art = loadArt('src', { textures: [...needed(all)], sprites: [] })
  // Neutral studio cloth keeps the weave from obscuring contour changes.
  for (const [name, rgb] of [['linen_grey', [79, 91, 116]], ['cotton_teal', [31, 144, 145]]]) {
    const material = art.textures[name]
    material.surface = { ...material.surface, depth: 0 }
    material.maps.color = material.maps.color.map((_, j) => rgb[j % 3])
  }
  for (const render of details) render(i, model, art)
  for (const [row, yaw] of [0, -Math.PI / 2, Math.PI].entries()) {
    const frame = stage(all, art, {
      width: w, height: h, fov: 6.7, eye: [Math.sin(yaw) * 8.15, 1.04, Math.cos(yaw) * 8.15], look: [0, 0.9, 0],
      shadows: 512, sky: { zenith: '#526679', horizon: '#bfccd6' }, ambient: '#ecedff', fill: 0.66,
      key: { from: [Math.sin(yaw - 0.8), 0.95, Math.cos(yaw - 0.8)], color: '#fff3de', power: 1.26 }, dither: false,
    })
    for (let j = 0; j < w * h; j++) {
      const offset = ((row * h + Math.floor(j / w)) * width + i * w + j % w) * 3
      for (let c = 0; c < 3; c++) pixels[offset + c] = frame[j * 4 + c]
    }
  }
}
if (output) {
  const file = output
  writeFileSync(file, encodeRgbPng(pixels, width, h * 3))
  const stride = width * h * 3
  for (const [i, view] of ['front', 'side', 'back'].entries()) {
    writeFileSync(file.replace(/\.png$/, '') + '-' + view + '.png', encodeRgbPng(pixels.subarray(i * stride, (i + 1) * stride), width, h))
  }
}
