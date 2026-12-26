// Run from the repository root. Pass an output GIF and optionally the ffmpeg executable.
import { SETS, dress, styleOf } from './lib/equipment.js'
import { bakeOutfit, outfitInstance } from './lib/outfit.js'
import { player, speedOf } from './lib/rig.js'
import { needed } from './lib/mesh.js'
import { loadArt } from './lib/sheet.js'
import { stage } from './lib/stage.js'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const surfaces = JSON.parse(readFileSync('src/textures/surfaces.json'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k, v]) => [k, v.fit]))
const scenes = [
  { set: 'oakwarden', main: 'sword', off: 'shield', move: 'run', yaw: -1.02,
    events: { 4: p => p.play('swing_1h'), 5: p => p.jump(), 28: p => p.play('block'), 41: p => p.stop() } },
  { set: 'moonbloom', main: 'greatsword', move: 'run', yaw: -0.84,
    events: { 2: p => p.look([-3, 1.5, 2]), 14: p => p.look(null).play('swing_2h'), 40: p => p.look([2, 1.7, 3]), 47: p => p.look(null) } },
  { set: 'oakwarden', move: 'jog', yaw: 1.23,
    events: { 12: p => p.look([1, 1.7, -4]).feel('surprised'), 33: p => p.look(null).feel('calm') } },
]
const width = 300, height = 400, count = 50
const frames = Array.from({ length: count }, () => Buffer.alloc(width * scenes.length * height * 3))
for (const [i, { set, main, off, move, yaw, events }] of scenes.entries()) {
  const look = i === 1 ? { build: 'slim', face: 'feminine', skin: 'brown', hair: 'white', cut: 'long' } :
    { build: 'athletic', face: 'masculine', beard: 'full', hair: 'auburn', cut: 'long' }
  const loadout = { ...SETS[set] }
  if (main) loadout.main = main
  if (off) loadout.off = off
  if (i === 2) delete loadout.head
  const { triangles, rig } = dress(look, loadout, fits)
  const outfit = outfitInstance(bakeOutfit({ triangles, rig }))
  const actor = player(rig, { move, ready: styleOf(loadout).ready, seed: 3 + i })
  const art = loadArt('src', { textures: [...new Set([...needed(triangles), 'paving_stone'])], sprites: [] })
  const duration = i === 2 ? 3.04 : 3.2
  const step = duration / count
  const far = [6.05, 6.35, 5.25][i], y = [1.18, 1.15, 0.96][i], z = i === 2 ? 0 : 0.27
  const options = {
    width, height, fov: 24, eye: [Math.sin(yaw) * far, y + 0.23, z + Math.cos(yaw) * far], look: [0, y, z], shadows: 384,
    sky: { zenith: '#152435', horizon: ['#87a89b', '#a49ac0', '#c4aa8e'][i] },
    key: { from: [0.2, 1, 0.75], color: '#fff4e3', power: 1.32 }, ambient: '#f1eadf', fill: 0.68, dither: false,
  }
  const travel = speedOf(rig, move) * duration
  const repeats = Math.round(travel / 0.25)
  const floor = [[-6, -0.009, -6], [-6, -0.009, 6], [6, -0.009, 6], [6, -0.009, -6]]
  for (let k = -count; k < count; k++) {
    events[k]?.(actor)
    let pose
    for (let j = 0; j < 4; j++) pose = actor.step(step / 4)
    if (k < 0) continue
    const now = outfit.update(pose).slice()
    for (const ids of [[0, 1, 2], [0, 2, 3]]) {
      now.push({ p: ids.map(j => floor[j]), n: ids.map(() => [0, 1, 0]),
        t: ids.map(j => [floor[j][0] * 4, floor[j][2] * 4 + repeats * k / count]),
        texture: 'paving_stone', double: true, shadow: false })
    }
    const pixels = stage(now, art, options)
    for (let j = 0; j < width * height; j++) {
      const offset = (Math.floor(j / width) * width * scenes.length + i * width + j % width) * 3
      for (let c = 0; c < 3; c++) frames[k][offset + c] = pixels[j * 4 + c]
    }
    if (k % 10 === 0) console.log(set, move, k)
  }
}
const result = spawnSync(process.argv[3] ?? 'ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
  '-s', width * scenes.length + 'x' + height, '-r', String(count / 3.2), '-i', 'pipe:0', '-filter_complex',
  'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', '-loop', '0',
  process.argv[2] ?? 'worldkit-motion.gif'], { input: Buffer.concat(frames), windowsHide: true })
if (result.status !== 0) throw result.error ?? new Error(result.stderr.toString())
