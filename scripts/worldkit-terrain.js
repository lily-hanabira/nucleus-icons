// Run from the repository root. Pass an output GIF and optionally the ffmpeg executable.
import { unit } from './lib/bones.js'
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
  { set: 'oakwarden', main: 'sword', off: 'shield', yaw: -1.12,
    events: { 3: p => p.play('swing_1h'), 19: p => p.look([-1, 1.7, -4]), 32: p => p.look(null) } },
  { set: 'moonbloom', main: 'greatsword', yaw: -0.99,
    events: { 7: p => p.play('swing_2h') } },
]
const width = 424, height = 364, count = 40, duration = 2.56
const frames = Array.from({ length: count }, () => Buffer.alloc(width * height * 12))
for (const [i, { set, main, off, yaw, events }] of scenes.entries()) {
  const look = i ? { build: 'slim', face: 'feminine', skin: 'brown', hair: 'white', cut: 'long' } :
    { build: 'athletic', face: 'masculine', beard: 'full', hair: 'auburn', cut: 'long' }
  const loadout = { ...SETS[set], main }
  if (off) loadout.off = off
  const { triangles, rig } = dress(look, loadout, fits)
  const outfit = outfitInstance(bakeOutfit({ triangles, rig }))
  const move = 'run', travel = speedOf(rig, move) * duration, step = duration / count
  const terrain = (x, z) => {
    const t = z * Math.PI * 2 / travel
    return 0.145 * Math.sin(2 * t) + 0.066 * Math.sin(5 * t + x * 2) + 0.027 * Math.sin(9 * t - x * 3)
  }
  const art = loadArt('src', { textures: [...new Set([...needed(triangles), 'paving_stone', 'grass'])], sprites: [] })
  const far = i ? 6.92 : 6.46, y = i ? 1.1 : 1, z = 0.22
  const options = {
    width, height, fov: 24, eye: [Math.sin(yaw) * far, y + 0.55, z + Math.cos(yaw) * far], look: [0, y, z], shadows: 384,
    sky: { zenith: '#193446', horizon: i ? '#bcb1c9' : '#abcac2' },
    key: { from: [-0.48, 1, 0.75], color: '#fff4e3', power: 1.32 }, ambient: '#f1eadf', fill: 0.65, dither: false,
  }
  for (const column of [0, 1]) {
    const actor = player(rig, { move, ready: styleOf(loadout).ready, seed: 3 + i, terrain, dynamics: !!column })
    for (let k = -count; k < count; k++) {
      events[k]?.(actor)
      let pose
      const distance = k * travel / count
      for (let j = 0; j < 4; j++) pose = actor.step(step / 4, { z: distance + (j - 3) * travel / (count * 4) })
      if (k < 0) continue
      const now = outfit.update(pose).slice()
      if (!column) {
        const rise = terrain(0, distance)
        for (const tri of now) tri.p = tri.p.map(([x, y, z]) => [x, y + rise, z])
      }
      // A world-locked mesh with the same height function as the contact probes.
      const dz = travel / 96, start = Math.floor(distance / dz) - 96
      const xs = [-10, -3, -1.5, -0.85, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.85, 1.5, 3, 10]
      for (let a = 1; a < xs.length; a++) for (let b = start; b < start + 192; b++) {
        const point = (x, j) => [x, terrain(x, j * dz) * Math.min(1, (10 - Math.abs(x)) / 7) - 0.008, j * dz - distance]
        const row = [point(xs[a - 1], b), point(xs[a - 1], b + 1), point(xs[a], b + 1), point(xs[a], b)]
        const texture = Math.abs(xs[a] + xs[a - 1]) < 1.2 ? 'paving_stone' : 'grass'
        for (const ids of [[0, 1, 2], [0, 2, 3]]) {
          const p = ids.map(j => row[j])
          const n = p.map(([x, , z]) => {
            const h = z + distance
            return unit([terrain(x - 0.02, h) - terrain(x + 0.02, h), 0.04, terrain(x, h - 0.02) - terrain(x, h + 0.02)])
          })
          now.push({ p, n, t: p.map(([x, , z]) => [x * 4, (z + distance) * Math.round(travel * 4) / travel]),
            texture, double: true, shadow: false })
        }
      }
      const pixels = stage(now, art, options)
      for (let j = 0; j < width * height; j++) {
        const offset = ((i * height + Math.floor(j / width)) * width * 2 + column * width + j % width) * 3
        for (let c = 0; c < 3; c++) frames[k][offset + c] = pixels[j * 4 + c]
      }
      if (k % 10 === 0) console.log(set, column, k)
    }
  }
}
const result = spawnSync(process.argv[3] ?? 'ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
  '-s', width * 2 + 'x' + height * 2, '-r', String(count / duration), '-i', 'pipe:0', '-filter_complex',
  'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', '-loop', '0',
  process.argv[2] ?? 'worldkit-terrain.gif'], { input: Buffer.concat(frames), windowsHide: true })
if (result.status !== 0) throw result.error ?? new Error(result.stderr.toString())
