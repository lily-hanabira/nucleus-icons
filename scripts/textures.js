// Compiles the world textures in src/textures into dist/.
// Output: nucleus-texture-<name>.png for each one, nucleus-textures-64.png holding all that are 64 x 64, and nucleus-textures.json.
// The height, roughness, emissive, alpha and metalness maps get the same names and page layout with _<map> on the end.
// A see-through texture also has its alpha in the colour file, where most engines look for it.
// Usage: node scripts/textures.js [--check]
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { surfacePolicy } from './lib/surface-policy.js'
import { atlas } from './lib/palette.js'
import { encodeGreyPng, encodeIndexedPng, encodeRgbaPng } from './lib/png.js'
import { MAPS, EXTRA_MAPS, isMap, listTextures, readChannels, readIndexed } from './lib/sheet.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'textures')
const DIST = join(ROOT, 'dist')
const CELL = 64
const COLUMNS = 16
const problems = []
const fail = msg => problems.push(msg)

const surfaces = JSON.parse(readFileSync(join(SRC, 'surfaces.json'), 'utf8'))
const indexOf = new Map(atlas.slice(1).map((rgb, i) => [rgb.join(), i + 1]))

// Grey maps stay as bytes. Emissive ones become palette indices, with 0 for the black that gives no light
function readMap(name, map, path, [w, h]) {
  const channels = map === 'emissive' ? 3 : 1
  const { width, height, data } = readChannels(path, 3)
  if (width !== w || height !== h) fail(`${name}: the ${map} map must be ${w}x${h}`)
  const pixels = Array.from({ length: width * height }, (_, i) => data.subarray(i * 3, i * 3 + 3))
  if (channels === 1) {
    if (pixels.some(([r, g, b]) => r !== g || g !== b)) fail(`${name}: the ${map} map must be greyscale`)
    return Uint8Array.from(pixels, ([r]) => r)
  }
  if (pixels.some(p => p.some(v => v) && !indexOf.has(p.join()))) fail(`${name}: the emissive map must be black or in src/palette.json`)
  return Uint8Array.from(pixels, p => (p.some(v => v) ? indexOf.get(p.join()) : 0))
}

const textures = []
for (const { group, file, path } of listTextures(SRC)) {
  const name = /^([a-z0-9_]+)\.png$/.exec(file)?.[1]
  if (!name) {
    fail(`${group}/${file}: file name must be <name>.png in lowercase snake case`)
    continue
  }
  if (surfaces[name]?.fit === 'cube') {
    const { size, glow, crisp = false } = surfaces[name]
    if (size[0] * 2 !== size[1] * 3) fail(`${name}: a sky is three sides wide and two high`)
    if (!(glow > 0)) fail(`${name}: a sky needs a glow`)
    textures.push({ group, name, maps: { color: readMap(name, 'emissive', path, size) }, surface: { fit: 'cube', glow, crisp, size, alpha: null } })
    continue
  }
  const { width, height, data, snapped } = readIndexed(path)
  if (snapped) fail(`${name}: ${snapped} pixel(s) are not in src/palette.json`)
  if (data.includes(0)) fail(`${name}: every pixel must be opaque`)
  if (textures.some(t => t.name === name)) fail(`${name}: the name is used in two groups`)
  const { depth, metalness, glow, alpha, fit = 'tile', soft = 0, strand = 0, rim = 0, night = false, unlit = false, size = [CELL, CELL] } = surfaces[name] ?? {}
  if (width !== size[0] || height !== size[1]) fail(`${name}: must be ${size.join('x')}`)
  if (!size.every(v => [16, 32, 64, 96, 128, 192, 256, 288, 320, 512, 1024].includes(v))) fail(`${name}: sides must be 16, 32, 64, 96, 128, 192, 256, 288, 320, 512 or 1024`)
  if (fit === 'globe' && size[0] !== size[1] * 2) fail(`${name}: a globe must be twice as wide as it is high`)
  const maps = {}
  const source = map => join(SRC, group, `${name}_${map}.png`)
  for (const map of [...MAPS, ...(alpha ? ['alpha'] : []), ...(existsSync(source('metalness')) ? ['metalness'] : [])]) {
    if (existsSync(source(map))) maps[map] = readMap(name, map, source(map), size)
    else fail(`${name}: no ${map} map`)
  }
  if (!(depth >= 0 && metalness >= 0 && metalness <= 1 && glow >= 0)) fail(`${name}: surfaces.json needs a depth, metalness and glow`)
  if (maps.emissive && glow > 0 !== maps.emissive.some(v => v)) fail(`${name}: glow and the emissive map disagree`)
  if (alpha && !['blend', 'cutout'].includes(alpha)) fail(`${name}: alpha must be blend or cutout`)
  if (!alpha && existsSync(source('alpha'))) fail(`${name}: has an alpha map but no alpha in surfaces.json`)
  if (!['tile', 'strip', 'face', 'globe'].includes(fit)) fail(`${name}: fit must be tile, strip, face or globe`)
  if (maps.alpha?.some(v => v % 17 || (alpha === 'cutout' && v % 255))) fail(`${name}: alpha must use 16 steps, or only clear and solid for a cutout`)
  textures.push({ group, name, maps: { color: data, ...maps }, surface: { fit, depth, metalness, glow, soft, strand, rim, night, unlit, size, alpha: alpha ?? null } })
}
for (const name of Object.keys(surfaces)) if (!textures.some(t => t.name === name)) fail(`${name}: listed in surfaces.json without a texture`)
for (const group of new Set(textures.map(t => t.group))) for (const file of readdirSync(join(SRC, group)).filter(isMap)) {
  if (!textures.some(t => [...MAPS, ...EXTRA_MAPS].some(map => file === `${t.name}_${map}.png`))) fail(`${group}/${file}: a map without a texture`)
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${textures.length} textures in ${new Set(textures.map(t => t.group)).size} groups, sources valid`)

if (!process.argv.includes('--check')) {
  mkdirSync(DIST, { recursive: true })
  const width = COLUMNS * CELL, small = textures.filter(t => t.surface.size.every(v => v === CELL)), height = Math.ceil(small.length / COLUMNS) * CELL
  const ends = { color: '', ...Object.fromEntries([...MAPS, ...EXTRA_MAPS].map(map => [map, `_${map}`])) }
  const encode = {
    color: (data, w, h) => encodeIndexedPng(data, w, h, atlas),
    height: encodeGreyPng,
    roughness: encodeGreyPng,
    alpha: encodeGreyPng,
    metalness: encodeGreyPng,
    emissive: (data, w, h) => encodeIndexedPng(data, w, h, atlas, { opaque: true }),
  }
  const named = (stem, list = [...MAPS, ...EXTRA_MAPS]) => Object.fromEntries(list.map(map => [map, `${stem}${ends[map]}.png`]))
  const stem = `nucleus-textures-${CELL}`
  const manifest = { cell: CELL, columns: COLUMNS, page: `${stem}.png`, pages: named(stem), textures: {} }
  const pages = Object.fromEntries(Object.keys(ends).map(map => [map, new Uint8Array(width * height)]))
  // Unused cells are left fully rough rather than mirror smooth
  pages.roughness.fill(255)
  pages.alpha.fill(255)
  const blank = new Uint8Array(CELL)
  // Larger ones stay on their own, without a place on the page
  for (const texture of textures) {
    const { group, name, maps, surface } = texture, [w, h] = surface.size, i = small.indexOf(texture), tile = `nucleus-texture-${name}`, x = (i % COLUMNS) * CELL, y = Math.floor(i / COLUMNS) * CELL
    // Skies also come as six files, named as engines ask for them
    if (surface.fit === 'cube') {
      const n = w / 3, faces = {}
      writeFileSync(join(DIST, `${tile}.png`), encode.emissive(maps.color, w, h))
      for (const [k, side] of ['px', 'nx', 'py', 'ny', 'pz', 'nz'].entries()) {
        faces[side] = `${tile}_${side}.png`
        writeFileSync(join(DIST, faces[side]), encode.emissive(Uint8Array.from({ length: n * n }, (_, i) => maps.color[(Math.floor(k / 3) * n + Math.floor(i / n)) * w + (k % 3) * n + (i % n)]), n, n))
      }
      manifest.textures[name] = { group, file: `${tile}.png`, faces, ...surface }
      continue
    }
    for (const [map, data] of Object.entries(maps)) {
      writeFileSync(join(DIST, `${tile}${ends[map]}.png`), encode[map](data, w, h))
      if (i >= 0) for (const row of Array(CELL).keys()) pages[map].set(data.subarray(row * CELL, (row + 1) * CELL), (y + row) * width + x)
    }
    // The page has one value everywhere for a texture that is all one kind of surface
    if (i >= 0 && !maps.metalness) for (const row of Array(CELL).keys()) pages.metalness.set(blank.fill(Math.round(surface.metalness * 255)), (y + row) * width + x)
    if (maps.alpha) {
      const rgba = Uint8Array.from({ length: w * h * 4 }, (_, k) => (k % 4 < 3 ? atlas[maps.color[k >> 2]][k % 4] : maps.alpha[k >> 2]))
      writeFileSync(join(DIST, `${tile}.png`), encodeRgbaPng(rgba, w, h))
    }
    // Keep source pixels intact. Runtime readers can apply the same sampling as the preview.
    const sampling = !maps.alpha && (!surface.fit || surface.fit === 'tile') && surfacePolicy(name)
    manifest.textures[name] = { group, ...(sampling && { sampling }), file: `${tile}.png`, ...(i >= 0 && { x, y }), maps: named(tile, Object.keys(maps).filter(map => map !== 'color')), ...surface }
  }
  for (const [map, page] of Object.entries(pages)) writeFileSync(join(DIST, `${stem}${ends[map]}.png`), encode[map](page, width, height))
  writeFileSync(join(DIST, 'nucleus-textures.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log(`wrote texture tiles and maps, ${manifest.page} with its map pages and nucleus-textures.json to dist/`)
}
