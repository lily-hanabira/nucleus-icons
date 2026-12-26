// Checks that armour fits: no skin or clothes may come out through a piece, on anyone, in any pose. Usage:
//   node scripts/fit.js [--check] [--models] [--set steel] [--who obese] [--piece cuirass]
// With --models everyone wears the one model of each item from pieces.js, and not what the tailor lays for them
// With --check only a few bodies try everything on, as far apart as they come, and it fails if a set fits worse than it did
// Each set is put on many builds and species and taken through poses. From every bit of skin that can be seen a ray goes straight in.
// When it soon meets the outside of a piece made for that part of the body, the skin has come out through it
import { readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { ARMOUR, SETS, dress } from './lib/equipment.js'
import { wear } from './lib/pieces.js'
import { posed } from './lib/rig.js'
import { cross, dot, sub, times, add, unit } from './lib/bones.js'
import { BUILDS } from './lib/humanoid.js'
import { stanceOf } from './lib/tailor.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), option = name => args[args.indexOf(`--${name}`) + 1], has = name => args.includes(`--${name}`)
const fits = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(ROOT, 'src/textures/surfaces.json'), 'utf8'))).map(([name, { fit }]) => [name, fit]))
// Only sit and kneel are among what the tailor rehearses, the rest it has never seen
const POSES = [['stand', 0], ['walk', 0.2], ['walk', 0.7], ['run', 0.4], ['run', 0.9], ['crouch', 0.5], ['sit', 0], ['kneel', 0], ['stand', 0, 'swing_1h', 0.45], ['stand', 0, 'swing_back', 0.5], ['stand', 0, 'swing_2h', 0.4], ['stand', 0, 'slam', 0.5], ['stand', 0, 'block', 0.5], ['stand', 0, 'shoot_bow', 0.4], ['stand', 0, 'cheer', 0.5], ['stand', 0, 'bow', 0.5]]
const LOOKS = { ...Object.fromEntries(Object.keys(BUILDS).flatMap(build => [[build, { build, face: 'masculine' }], [`${build}_f`, { build, face: 'feminine' }]])), child: { species: 'child' }, elf: { species: 'elf' }, dwarf: { species: 'dwarf', build: 'stocky' }, gnome: { species: 'gnome' }, goblin: { species: 'goblin' }, orc: { species: 'orc', build: 'muscular' }, ogre: { species: 'ogre', build: 'overweight' }, troll: { species: 'troll' }, giant: { species: 'giant' }, alien: { species: 'alien' } }

const CELL = 0.05, cell = p => p.map(v => Math.floor(v / CELL)), area = p => Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) / 2, middle = p => times(add(add(p[0], p[1]), p[2]), 1 / 3)
const around = [-1, 0, 1].flatMap(x => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(z => [x, y, z])))
const meets = (from, way, p) => {
  const a = sub(p[1], p[0]), b = sub(p[2], p[0]), h = cross(way, b), det = dot(a, h)
  if (Math.abs(det) < 1e-14) return
  const s = sub(from, p[0]), k = dot(s, h) / det, q = cross(s, a), l = dot(way, q) / det, r = dot(b, q) / det
  if (k >= 0 && l >= 0 && k + l <= 1 && r > 0) return r
}

export function fitOf(look, loadout) {
  const made = (has('models') ? wear : dress)(look, loadout, fits), { who } = made, triangles = made.triangles.filter(t => !t.under && !t.loose && !t.hair), size = who.places.trunk.size, places = new Map(Object.entries(loadout).flatMap(([, name]) => ARMOUR[name]?.on.flatMap((piece, i) => (piece.low === undefined ? [] : ['', 'r', 'l'].map(n => [`${name}/${i}${n}`, who.places[piece.at + (n && `_${n}`)]])))))
  const skin = triangles.flatMap((t, i) => (t.piece ? [] : [i])), worn = triangles.flatMap((t, i) => (t.piece && places.get(t.piece) ? [i] : [])), near = new Set(), total = worn.reduce((s, i) => s + area(triangles[i].p), 0), out = []
  // Only skin that a piece was made to cover or that borders on it counts. A belly on a thigh touches it but does not come through
  const beside = new Map()
  for (const i of worn) {
    const k = cell(middle(triangles[i].p)).join()
    if (!beside.has(k)) beside.set(k, [])
    beside.get(k).push(i)
  }
  for (const i of skin) {
    const p = middle(triangles[i].p), [x, y, z] = cell(p)
    for (const [a, b, c] of around) for (const j of beside.get([x + a, y + b, z + c].join()) ?? []) if (Math.hypot(...sub(middle(triangles[j].p), p)) < 0.035 * size) near.add(`${i}/${triangles[j].piece}`)
  }
  for (const pose of POSES) {
    const now = posed(triangles, made.rig, { stance: stanceOf(made.rig, pose) }), grid = new Map(), bad = new Map()
    for (const i of worn) {
      const k = cell(middle(now[i].p)).join()
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(i)
    }
    let through = 0, deepest = 0
    for (const i of skin) {
      const { p, n } = now[i], from = middle(p), way = times(unit(add(add(n[0], n[1]), n[2])), -1), [x, y, z] = cell(from)
      const hit = around.flatMap(([a, b, c]) => grid.get([x + a, y + b, z + c].join()) ?? []).flatMap(j => {
        if (!near.has(`${i}/${triangles[j].piece}`) || !who.belongs(places.get(triangles[j].piece), triangles[i])) return []
        const r = meets(from, way, now[j].p)
        return r > 0.001 * size && r < 0.04 * size && dot(way, now[j].n[0]) < -0.5 ? [[r, j]] : []
      }).sort((a, b) => a[0] - b[0])[0]
      if (!hit) continue
      const name = triangles[hit[1]].piece
      through += area(p)
      deepest = Math.max(deepest, hit[0])
      bad.set(name, (bad.get(name) ?? 0) + area(p))
    }
    out.push({ pose, share: through / total, deepest, bad })
  }
  return out
}

// The most of a set that may have something through it, on average and at worst, as a share
const MOST = { steel: [0.003, 0.012], black: [0.003, 0.012], ranger: [0.005, 0.02], mage: [0.015, 0.045], horde: [0.005, 0.02], levy: [0.005, 0.025], scrap: [0.002, 0.01], rust: [0.006, 0.03] }, FEW = ['average', 'thin_f', 'obese', 'gnome', 'orc', 'giant']
const sets = has('set') ? option('set').split(',') : ['steel', 'ranger', 'mage', 'horde', 'levy', 'scrap', 'rust'], looks = has('who') ? option('who').split(',') : has('check') ? FEW : Object.keys(LOOKS), jobs = sets.flatMap(set => looks.map(who => ({ set, who })))
if (!isMainThread) {
  for (const job of workerData) parentPort.postMessage({ ...job, runs: fitOf(LOOKS[job.who], SETS[job.set]) })
} else {
  const threads = Math.min(jobs.length, Math.max(1, availableParallelism() - 2)), done = []
  await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((finish, fail) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { argv: args, workerData: jobs.filter((_, k) => k % threads === i) })
    worker.on('message', m => done.push(m)).on('error', fail).on('exit', finish)
  })))
  const worst = new Map(), all = done.flatMap(d => d.runs), cm = v => (v * 1e4).toFixed(2)
  for (const { set, who } of jobs) {
    const { runs } = done.find(d => d.set === set && d.who === who), top = runs.reduce((a, b) => (b.share > a.share ? b : a))
    for (const { bad, pose } of runs) for (const [name, a] of bad) {
      const w = worst.get(name) ?? { sum: 0, top: 0 }
      worst.set(name, { sum: w.sum + a, ...(a > w.top ? { top: a, at: `${who}, ${pose.join(' ')}` } : { top: w.top, at: w.at }) })
    }
    console.log(`${set.padEnd(7)} ${who.padEnd(13)} mean ${((runs.reduce((s, r) => s + r.share, 0) / runs.length) * 100).toFixed(2)}%  worst ${(top.share * 100).toFixed(2)}% in ${top.pose.join(' ')}`)
  }
  console.log(`\n${all.length} poses. On average ${((all.reduce((s, r) => s + r.share, 0) / all.length) * 100).toFixed(3)}% of the armour has something through it, and ${all.filter(r => r.share > 0.005).length} poses are over 0.5%`)
  for (const [name, { sum, top, at }] of [...worst].filter(([name]) => !has('piece') || name.includes(option('piece'))).sort((a, b) => b[1].sum - a[1].sum).slice(0, 14)) console.log(`  ${name.padEnd(22)} ${cm(sum / all.length)} cm2 a pose, at most ${cm(top)} (${at})`)
  const loose = sets.flatMap(set => {
    const shares = done.filter(d => d.set === set).flatMap(d => d.runs.map(r => r.share)), mean = shares.reduce((a, b) => a + b, 0) / shares.length, top = Math.max(...shares), [most, worstOf] = MOST[set]
    return mean > most || top > worstOf ? [`${set} fits badly: ${(mean * 100).toFixed(2)}% on average and ${(top * 100).toFixed(2)}% at worst, where ${most * 100}% and ${worstOf * 100}% are allowed`] : []
  })
  for (const line of loose) console.error(line)
  if (loose.length) process.exitCode = 1
}
