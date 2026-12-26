// node scripts/check-face-correctives.js
import assert from 'node:assert/strict'
import { person } from './lib/person.js'
import { build } from './lib/mesh.js'
import { moodAt, posed } from './lib/rig.js'

for (const detail of [0.5, 1]) {
  const { parts, rig } = person({ face: 'feminine', cut: 'bald', studs: ['labret', 'nostril_l'] })
  const mesh = build(parts.filter(p => p.shape === 'visage'), {}, detail)
  const plain = mesh.map(({ corrective, ...t }) => t)
  const pose = moodAt(rig, { move: 'stand', blink: false })
  const run = (tris, expression) => posed(tris, rig, { ...pose, stance: { ...pose.stance, head: [8, 41, -6], ...expression } })
  const cases = [{}, { smile: 0.75, skew: 0.25 }, { jaw: 0.8 }, { snarl: 1 }, { purse: 1 }]
  if (detail === 1) cases.push({ lid: 1 })
  for (const expression of cases) {
    const base = run(plain, expression), result = run(mesh, expression)
    assert.equal(result.length, base.length)
    let max = 0
    const shifts = new Map()
    for (const [j, t] of result.entries()) {
      for (const [i, p] of t.p.entries()) {
        const shift = p.map((c, k) => c - base[j].p[i][k])
        const code = mesh[j].corrective?.[i] ?? 0
        const delta = Math.hypot(...shift)
        assert.ok(Number.isFinite(delta) && delta < 0.006)
        if (!code) assert.equal(delta, 0)
        // Skin, layered marks and studs must share a displacement in any head pose.
        if (shifts.has(code)) assert.ok(shift.every((v, k) => Math.abs(v - shifts.get(code)[k]) < 1e-10))
        shifts.set(code, shift)
        max = Math.max(max, delta)
      }
    }
    if (Object.keys(expression).length) assert.ok(max > 0.0002, JSON.stringify(expression))
    else assert.equal(max, 0)
  }
  console.log('Face correctives passed at detail', detail)
}
