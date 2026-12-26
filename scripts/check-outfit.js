// Focused checks for the fitted outfit runtime. Run with node scripts/check-outfit.js.
import assert from 'node:assert/strict'
import { serialize, deserialize } from 'node:v8'
import { readFileSync } from 'node:fs'
import { SETS, dress } from './lib/equipment.js'
import { player } from './lib/rig.js'
import { bakeOutfit, outfitInstance } from './lib/outfit.js'

const surfaces = JSON.parse(readFileSync(new URL('../src/textures/surfaces.json', import.meta.url)))
const fits = Object.fromEntries(Object.entries(surfaces).map(([k,v]) => [k,v.fit]))
const length = ([a,b]) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2])

for (const [set, build, frame] of [['steel','athletic',.9], ['ranger','slim',-.8], ['mage','athletic',0]]) {
  const { chest, shoulders } = SETS[set]
  const fitted = dress({ build, frame, cut:'bald' }, { chest, shoulders }, fits)
  const bake = deserialize(serialize(bakeOutfit(fitted)))
  const actor = player(bake.rig, { move:'run' })
  const a = outfitInstance(bake), b = outfitInstance(bake)
  assert.equal(bake.index.length, fitted.triangles.length * 3)
  assert.equal(bake.uv.length, bake.index.length * 2)
  assert.ok(a.positions.length / 3 < bake.index.length)
  const view = a.update(actor.step(.04))
  const previous = a.strain.slice()
  const buffer = a.positions
  assert.equal(view, a.update(actor.step(.12)))
  assert.equal(buffer, a.positions)
  assert.ok(buffer.every(Number.isFinite) && a.directions.every(Number.isFinite))
  assert.ok(!b.positions.some(Boolean))
  const pose = actor.step(.08)
  b.deform(pose)
  a.update(pose)
  assert.deepEqual(a.positions, b.positions)
  if (set === 'steel') {
    let checked = 0
    for (const [i,t] of fitted.triangles.entries()) {
      if (!t.weights?.every(w => w.length === 1 && w[0][0] === t.weights[0][0][0] && bake.rig.plates?.[w[0][0]])) continue
      assert.ok(Math.abs(length(t.p)-length(view[i].p)) < 1e-6)
      checked++
    }
    assert.ok(checked > 0)
    console.log(set, checked, 'rigid edges')
  } else {
    assert.ok(bake.attached > 0)
    assert.ok(view.some(t => t.seam))
    assert.ok(previous.some((v,i) => Math.abs(v-a.strain[i]) > .001))
    console.log(set, bake.attached, 'attached vertices,', a.strain.length, 'fold sites')
  }
}
