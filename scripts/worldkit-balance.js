// node scripts/worldkit-balance.js scale|push|height output-prefix [ffmpeg]
import { SETS, dress, styleOf } from './lib/equipment.js'
import { posed, player, moodAt } from './lib/rig.js'
import { needed, build } from './lib/mesh.js'
import { encodeRgbPng } from './lib/png.js'
import { box } from './lib/shapes.js'
import { loadArt } from './lib/sheet.js'
import { stage } from './lib/stage.js'
import { scaleTrial, pushTrial } from './lib/balance-trials.js'
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const surfaces = JSON.parse(readFileSync('src/textures/surfaces.json'))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k, v]) => [k, v.fit]))
const pushing = process.argv[2] === 'push', output = process.argv[3] ?? (pushing ? 'push' : 'scale')
const builds = process.argv[2] === 'height'
const cases = builds ? ['thin', 'average', 'stocky', 'chunky'].map(build => [build, {
  heightCm: 178, build, face: 'feminine', feet: 'skin_fair', hair: 'auburn', sleeves: 'short', top: 'cotton_teal',
}, {}]) : [
  ['Scout', { build: 'slim', face: 'feminine', hair: 'auburn', cut: 'long' }, {}],
  ['Oakwarden', { build: 'athletic', face: 'masculine', beard: 'full', hair: 'auburn' }, { ...SETS.oakwarden, main: 'sword', off: 'shield' }],
  ['Knight', { build: 'stocky', face: 'masculine' }, { ...SETS.steel, main: 'greatsword' }],
]
const columns = builds ? 4 : pushing ? 2 : 3, width = builds ? 282 : pushing ? 420 : 304, height = builds ? 460 : 368
const w = columns * width, h = height + (pushing || builds ? 104 : 170)
const fps = 20, count = builds ? 64 : pushing ? 48 : 80
const frames = Array.from({ length: count }, () => Buffer.alloc(w * h * 3))
const csv = ['subject,time_s,body_kg,armour_kg,weapons_kg,total_kg,centre_x_m,centre_y_m,centre_z_m,phase,' +
  (pushing ? 'push_N,required_step_m,available_m' : 'plate_N,apparent_kg,right_N,left_N')]

// Five-column bitmap display for the live instruments.
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.-/'
const font = ['0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e',
  '0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f','00000000000c0c','0000001f000000','01010204081010']
const ink = [232, 241, 247], faint = [154, 179, 196], panel = [17, 26, 39]
function rect(frame, x, y, dx, dy, colour) {
  for (let j = y; j < y + dy; j++) for (let i = x; i < x + dx; i++) frame.set(colour, (j * w + i) * 3)
}
function label(frame, x, y, text, colour, size = 2) {
  for (const letter of text.toUpperCase()) {
    const glyph = font[alphabet.indexOf(letter)]
    if (glyph) for (let row = 0; row < 7; row++) {
      const bits = parseInt(glyph.slice(2 * row, 2 * row + 2), 16)
      for (let k = 0; k < 5; k++) if (bits & (16 >> k)) rect(frame, x + k * size, y + row * size, size, size, colour)
    }
    x += 6 * size
  }
}

for (let i = 0; i < columns; i++) {
  const [name, look, items] = cases[pushing ? 0 : i]
  const available = i ? 0.08 : 0.55
  const { triangles, rig } = dress(look, items, fits), ready = styleOf(items).ready
  const neutral = moodAt(rig, { move: 'stand', ready, blink: false }).stance
  const trial = pushing ? pushTrial(rig, neutral, { available }) : scaleTrial(rig, neutral)
  const title = pushing ? (i ? 'Short footing' : 'Room to step') : name
  const sample = t => trial.at(builds ? Math.min(t, 1.4) : t)
  const actor = player(rig, { move: 'stand', ready, adjustStance: (_, t) => sample(t).stance })
  const colour = [[81, 220, 207], [255, 183, 101], [182, 163, 255], [255, 151, 174]][i]
  const floor = build([box('concrete', [14, 0.08, 14], [0, -0.093, 0], { tile: 2 })], fits)
  const edge = pushing ? -0.07 - available : -0.38
  const deck = build([box('case_black', [1.32, 0.02, 0.86], [0, -0.032, 0]),
    box('metal_brushed', [1.25, 0.012, 0.79], [0, -0.019, 0])], fits)
  const line = build([box('gold_hammered', [1.8, 0.007, 0.037], [0, -0.014, edge])], fits)
  const stageParts = pushing ? [...floor, ...line] : [...floor, ...deck]
  const art = loadArt('src', { textures: [...needed([...triangles, ...stageParts])], sprites: [] })
  const z = pushing ? -0.62 : -0.16, y = pushing ? 0.91 : 1.04
  const options = { width, height, fov: 25, look: [0, y, z], eye: pushing ? [-5.25, 1.95, z + 0.55] : [-4.25, 2.4, z + 3.32],
    shadows: 384, sky: { zenith: '#193047', horizon: '#8fa7b4' }, key: { from: [-0.5, 1, 0.6], color: '#fff2db', power: 1.3 },
    ambient: '#e1ecff', fill: 0.67, dither: false }
  const x = i * width, trace = []
  for (let k = 0; k < count * 5; k++) {
    const t = k / 100, entry = sample(t), m = trial.mass
    const values = pushing ? [entry.newtons, trial.required, available] : [entry.newtons, entry.apparentKg, entry.feet.foot_r, entry.feet.foot_l]
    csv.push([title, t, m.bodyKg, m.armourKg, m.mainKg + m.offKg, m.kg, ...entry.centre, entry.phase, ...values]
      .map(value => typeof value === 'number' ? value.toFixed(5) : value).join(','))
    trace.push(entry.newtons)
  }
  for (let k = 0; k < count; k++) {
    const t = k / fps, entry = sample(t), frame = frames[k]
    let pose
    if (!k) pose = actor.step(0)
    else for (let j = 0; j < 3; j++) pose = actor.step(1 / (3 * fps))
    const now = posed(triangles, rig, pose)
    for (const tri of now) tri.p = tri.p.map(([x, y, z]) => [x, y, z + entry.z])
    if (builds) {
      const p = Math.max(0, Math.min(1, (t - 1.65) / 0.94))
      const angle = -0.06 - 1.51 * p * p * (3 - 2 * p)
      const focus = entry.z * 0.67
      options.look = [0, 0.91, focus]
      options.eye = [Math.sin(angle) * 4.68, 1.33, focus + Math.cos(angle) * 4.68]
    }
    const pixels = stage([...now, ...stageParts], art, options)
    rect(frame, x, 0, width, h, panel)
    rect(frame, x, 0, width, 3, colour)
    label(frame, x + 14, 15, title, colour)
    const right = builds ? '178 CM' : pushing ? Math.round(available * 100) + ' CM' : trial.mass.kg.toFixed(1) + ' KG'
    label(frame, x + width - 14 - 12 * right.length, 15, right, ink)
    for (let j = 0; j < width * height; j++) {
      const offset = ((41 + Math.floor(j / width)) * w + x + j % width) * 3
      for (let c = 0; c < 3; c++) frame[offset + c] = pixels[j * 4 + c]
    }
    const bottom = height + 41
    label(frame, x + 14, bottom + 14, builds ? entry.apparentKg.toFixed(1) + ' KG' : Math.round(entry.newtons) + ' N', ink, 3)
    label(frame, x + width - 14 - entry.phase.length * 12, bottom + 18, entry.phase, colour)
    if (!pushing && !builds) {
      const graph = k => h - 17 - Math.round(62 * trace[k] / 4700)
      rect(frame, x + 14, h - 17, width - 28, 1, faint)
      rect(frame, x + 14, h - 17 - Math.round(62 * trial.mass.kg * 9.81 / 4700), width - 28, 1, [64, 83, 106])
      for (let j = 1; j <= k * 5; j++) {
        const a = graph(j - 1), b = graph(j)
        rect(frame, x + 14 + Math.round((width - 30) * j / trace.length), Math.min(a, b) - 1, 2, Math.abs(a - b) + 2, colour)
      }
    }
    rect(frame, x, 0, 2, h, [9, 15, 23])
    if (k % 20 === 0) console.log(title, k)
  }
}
if (builds) {
  const views = Buffer.concat([frames[30], frames[58]])
  writeFileSync(output + '.png', encodeRgbPng(views, w, h * 2))
}
writeFileSync(output + '.csv', csv.join('\n') + '\n')
const result = spawnSync(process.argv[4] ?? 'ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
  '-s', w + 'x' + h, '-r', String(fps), '-i', 'pipe:0', '-filter_complex',
  'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', '-loop', '0',
  output + '.gif'], { input: Buffer.concat(frames), windowsHide: true })
if (result.status !== 0) throw result.error ?? new Error(result.stderr.toString())
