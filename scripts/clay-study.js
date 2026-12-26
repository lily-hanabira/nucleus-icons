// node scripts/clay-study.js heads.png
import { writeFileSync } from 'node:fs'
import { person, portraitHead } from './lib/person.js'
import { build } from './lib/mesh.js'
import { stage } from './lib/stage.js'
import { loadArt } from './lib/sheet.js'
import { encodeRgbPng } from './lib/png.js'

const jawStudy = process.argv.includes('--jaw')
const fittings = jawStudy || process.argv.includes('--fittings')
const profiles = process.argv.includes('--profiles')
const subjects = profiles ? ['feminine', 'masculine'].map(face => ({ face })) : fittings ? [{ face: 'feminine', worn: 'glasses_round', studs: ['labret', 'nostril_l'] }] : process.argv.includes('--kin') ? [
  { species: 'elf', face: 'feminine' },
  { species: 'orc', face: 'masculine' },
  { species: 'ogre', face: 'even' },
] : [
  { face: { like: 'feminine', vault: -0.5, forehead: 0.6, cheekHeight: 0.8, chinWidth: -0.4 }, nose: 'straight', lips: 'bow' },
  { face: { like: 'masculine', brow: 0.6, vault: 0.85, occiput: -0.55, forehead: -0.8, jawHeight: -0.5, chinWidth: 0.8, jaw: 0.8, chin: 0.4, cheek: 0.3 }, nose: 'broad', eyes: 'hooded' },
  { face: { like: 'feminine_soft', facialLength: -0.7, facialWidth: 0.7, weight: 0.95, vault: 0.75, forehead: 0.7, occiput: 0.6, midface: 0.45, chin: -0.5, cheek: -0.2 }, nose: 'button', eyes: 'round', lips: 'full' },
  { face: { like: 'masculine_sharp', age: 0.65, long: 0.7, facialLength: 0.6, vault: -0.8, forehead: -0.65, occiput: 0.95, jawHeight: 0.8, orbitalRim: 0.4 }, nose: 'hooked', eyes: 'tired', lips: 'thin' },
  { face: { like: 'even', vault: 0.3, cheek: 0.9, cheekHeight: 0.7, facialWidth: 0.85, jaw: -0.55, mouthDepth: 0.7, chin: 0.55, forehead: -0.3 }, nose: 'flat', eyes: 'monolid', lips: 'full' },
  { face: { like: 'feminine', age: 0.8, vault: -0.2, forehead: 0.2, occiput: -0.75, chinWidth: 0.55, cheekHeight: -0.6, facialLength: 0.45, weight: -0.6, jaw: 0.5 }, nose: 'long', eyes: 'downturned', lips: 'downturned' },
]
const expressions = process.argv.includes('--expressions')
const laugh = { expression: { smile: 0.9, squint: 0.2, jaw: 0.52, bare: 0.55 } }
const views = profiles ? [[0, {}], [90, {}], [90, laugh]] : jawStudy ? [[0, laugh], [30, laugh], [75, {}], [75, laugh], [75, { expression: { jaw: 0.95, bare: 0.25 } }]] : fittings ? [[0, {}], [30, laugh], [75, {}]] : expressions ? [
  {}, // rest
  { smile: 0.72, squint: 0.14, brow: 0.12 },
  { smile: 1, jaw: 0.57, bare: 0.75, wide: 0.36, squint: 0.42, lid: 0.22, brow: 0.32 },
  { smile: -0.68, brow: 0.39, frown: -0.95, jaw: 0.09, lid: 0.14 },
  { frown: 0.94, brow: -0.52, squint: 0.32, bare: 0.42, smile: -0.25, wide: 0.27 },
  { jaw: 0.68, wide: -0.77, lid: -0.29, brow: 0.96 },
  { skew: 0.69, smile: 0.13, lid: 0.18, brow: 0.12, frown: 0.27 },
].map(expression => [16, { expression }]) : [[0, {}], [45, {}], [90, {}]]
const width = expressions ? 304 : 448, height = expressions ? 336 : 496, stride = width * views.length * 3
const pixels = Buffer.alloc(stride * height * subjects.length)
const texture = 'plastic_grey'
const art = loadArt('src', { textures: fittings ? [texture, 'gold_hammered'] : [texture], sprites: [] })
const material = art.textures[texture]
material.surface = { ...material.surface, depth: 0, metalness: 0, roughness: 0.9, glow: 0 }
material.maps = { height: material.maps.height.map(() => 0), emissive: material.maps.emissive.map(() => 0), color: material.maps.color.map((_, i) => [204, 187, 165][i % 3]) }
for (const [i, subject] of subjects.entries()) {
  for (const [j, [angle, pose]] of views.entries()) {
    const parts = portraitHead({ ...subject, ...pose, cut: 'bald', brows: null })
    // Isolate the neck fit used on the body while keeping the clay camera fixed.
    if (profiles) {
      const body = person({ ...subject, cut: 'bald' })
      parts.find(p => p.shape === 'visage').neck = body.parts.find(p => p.shape === 'visage').neck
    }
    for (const part of parts) {
      if (fittings && part.texture === 'gold_hammered') continue
      part.texture = texture
      if (part.shape === 'visage') {
        part.expression = pose.expression
        part.layers = []
        part.tones = { ...(fittings && { stud: 'gold_hammered' }), iris: texture, wet: texture, gum: texture, tongue: texture, teeth: texture }
      }
    }
    const model = build(fittings ? parts.filter(p => p.texture !== texture || ['visage', 'ear'].includes(p.shape)) : parts, { [texture]: 'face', gold_hammered: 'face' })
    if (!model.length || model.some(t => (t.texture !== texture && !(fittings && t.texture === 'gold_hammered')) || !t.p.flat().every(Number.isFinite))) throw Error('Invalid clay mesh')
    const yaw = angle * Math.PI / 180
    // Sample a broad studio key so the orbital rim and alae cast soft
    // shadows. Keep the same light relative to each camera.
    const lights = [[0.45, 0.46], [0.71, 0.97], [0.9, 0.36], [1.12, 0.8]]
    const frames = lights.map(([azimuth, elevation]) => stage(model, art, {
      width, height, fov: jawStudy ? 7.3 : fittings ? 12 : 17.4, eye: [Math.sin(yaw), jawStudy ? 0.035 : 0.095, Math.cos(yaw) + (jawStudy ? 0.046 : 0)], look: [0, jawStudy ? 0.03 : 0.09, jawStudy ? 0.046 : 0],
      shadows: 1024, sky: { zenith: '#303843', horizon: '#46505b' }, ambient: '#edeeff', fill: 0.29,
      key: { from: [Math.sin(yaw - azimuth), elevation, Math.cos(yaw - azimuth)], color: '#fff7ed', power: 1.24 }, dither: false,
    }))
    for (let p = 0; p < width * height; p++) {
      const offset = (i * height + Math.floor(p / width)) * stride + (j * width + p % width) * 3
      for (let c = 0; c < 3; c++) {
        const sum = frames.reduce((total, frame) => total + frame[p * 4 + c] ** 2.2, 0)
        pixels[offset + c] = Math.round((sum / frames.length) ** (1 / 2.2))
      }
    }
  }
}
writeFileSync(process.argv[2], encodeRgbPng(pixels, width * views.length, height * subjects.length))
