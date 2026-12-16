// Compiles the effect and nature sprites in src/sprites and the regional atmospheres into dist/.
// Output: nucleus-sprite-<name>.png as a strip of frames, nucleus-sprites.json and nucleus-atmospheres.json.
// Usage: node scripts/sprites.js [--check]
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { atlas, hexes } from './lib/palette.js'
import { decodeRgbaPng, encodeRgbaPng } from './lib/png.js'
import { listSprites, listTextures } from './lib/sheet.js'
import { needs } from './lib/world.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src', 'sprites')
const DIST = join(ROOT, 'dist')
const problems = []
const fail = msg => problems.push(msg)
const known = new Set(atlas.slice(1).map(rgb => rgb.join()))

const sprites = new Map()
for (const [name, { path, ...info }] of listSprites(SRC)) {
  if (!/^[a-z0-9_]+$/.test(name)) fail(`${name}: name must be lowercase snake case`)
  if (sprites.has(name)) fail(`${name}: the name is used in two groups`)
  const { width, height, data } = decodeRgbaPng(readFileSync(path))
  const { frames, blend, anchor } = info
  if (width !== info.width * frames || height !== info.height) fail(`${name}: must be ${info.width * frames}x${info.height}`)
  if (!['add', 'alpha', 'cutout'].includes(blend)) fail(`${name}: blend must be add, alpha or cutout`)
  if (!['center', 'bottom', 'tile', 'horizon'].includes(anchor)) fail(`${name}: anchor must be center, bottom, tile or horizon`)
  const filled = new Uint8Array(frames)
  let off = 0, steps = 0, cut = 0
  for (const i of Array(width * height).keys()) {
    const alpha = data[i * 4 + 3], x = i % info.width, y = Math.floor(i / width)
    if (!known.has(data.subarray(i * 4, i * 4 + 3).join())) off++
    if (alpha % 17) steps++
    if (!alpha) continue
    filled[Math.floor((i % width) / info.width)] = 1
    // A sprite that touches its side would show a straight edge
    const side = x === 0 || x === info.width - 1, end = y === 0 || (y === height - 1 && anchor !== 'bottom')
    if (blend !== 'cutout' && alpha > 51 && ((anchor === 'center' && (side || end)) || (anchor === 'bottom' && side))) cut++
  }
  if (off) fail(`${name}: ${off} pixel(s) are not in src/palette.json`)
  if (steps) fail(`${name}: alpha must be a multiple of 17`)
  if (blend === 'cutout' && data.some((v, i) => i % 4 === 3 && v % 255)) fail(`${name}: a cutout must be solid or clear`)
  if (filled.includes(0)) fail(`${name}: has an empty frame`)
  if (cut) fail(`${name}: ${cut} pixel(s) are cut off at the edge of the frame`)
  sprites.set(name, { ...info, width: info.width, data, strip: width })
}
for (const group of readdirSync(SRC)) for (const file of readdirSync(join(SRC, group)).filter(f => f.endsWith('.png'))) {
  if (!sprites.has(file.slice(0, -4))) fail(`${group}/${file}: not listed in sprites.json`)
}

const atmospheres = JSON.parse(readFileSync(join(ROOT, 'src', 'atmospheres.json'), 'utf8'))
const textures = new Set(listTextures(join(ROOT, 'src', 'textures')).map(t => t.file.slice(0, -4)))
for (const [name, region] of Object.entries(atmospheres.regions)) {
  for (const w of region.weather) if (!atmospheres.weather[w]) fail(`${name}: no weather called ${w}`)
  if (region.weather.some(w => !atmospheres.weather[w])) continue
  const wanted = needs(atmospheres, name)
  for (const t of wanted.textures) if (!textures.has(t)) fail(`${name}: no texture called ${t}`)
  for (const s of wanted.sprites) if (!sprites.has(s)) fail(`${name}: no sprite called ${s}`)
  for (const time of Object.keys(atmospheres.times)) {
    if (!region.sky[time]) fail(`${name}: no sky for ${time}`)
    else for (const hex of Object.values(region.sky[time])) if (!hexes.has(hex)) fail(`${name}: ${hex} is not in src/palette.json`)
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s):`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log(`${sprites.size} sprites in ${new Set([...sprites.values()].map(s => s.group)).size} groups, ${Object.keys(atmospheres.regions).length} regions, sources valid`)

if (!process.argv.includes('--check')) {
  mkdirSync(DIST, { recursive: true })
  const manifest = { sprites: {} }
  for (const [name, { data, strip, ...info }] of sprites) {
    const file = `nucleus-sprite-${name}.png`
    writeFileSync(join(DIST, file), encodeRgbaPng(data, strip, info.height))
    manifest.sprites[name] = { file, ...info }
  }
  writeFileSync(join(DIST, 'nucleus-sprites.json'), JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync(join(DIST, 'nucleus-atmospheres.json'), JSON.stringify(atmospheres, null, 2) + '\n')
  console.log('wrote sprite strips, nucleus-sprites.json and nucleus-atmospheres.json to dist/')
}
