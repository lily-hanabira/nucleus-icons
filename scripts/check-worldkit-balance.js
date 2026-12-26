// node scripts/check-worldkit-balance.js
import assert from 'node:assert/strict'
import { bodyWeighs } from './lib/mass.js'
import { anatomyKeys } from './lib/anatomy.js'
import { skeleton } from './lib/person.js'
import { dress } from './lib/equipment.js'
import { moodAt, posed } from './lib/rig.js'
import { G, massProperties, footing } from './lib/force.js'
import { scaleTrial, pushTrial } from './lib/balance-trials.js'

const neutral = rig => moodAt(rig, { move: 'stand', blink: false }).stance
assert.throws(() => skeleton({ heightCm: 0 }), RangeError)
assert.throws(() => skeleton({ frame: 2 }), RangeError)
assert.equal(skeleton({ face: 'feminine', frame: 0.6 }).masculine, 0.6)
assert.equal(skeleton({ face: 'masculine', frame: -0.5 }).masculine, -0.5)
assert.throws(() => skeleton({ anatomy: { calf: 1.1 } }), RangeError)
assert.throws(() => skeleton({ anatomy: { thigh: NaN } }), RangeError)
assert.throws(() => skeleton({ anatomy: { typo: 0 } }), RangeError)
assert.throws(() => skeleton({ bodyKg: -1 }), RangeError)
for (const key of anatomyKeys) {
  const anatomy = { [key]: 0.6 }
  const shaped = skeleton({ heightCm: 178, bodyKg: 75, anatomy })
  anatomy[key] = 0
  assert.equal(shaped.anatomy[key], 0.6)
  assert.equal(bodyWeighs(shaped), 75)
  const { centre, kg } = massProperties(shaped, neutral(shaped))
  assert.equal(kg, 75)
  assert.ok(centre.every(Number.isFinite))
}
let previous = 0
for (const build of ['thin', 'average', 'stocky', 'chunky']) {
  const { rig, triangles } = dress({ heightCm: 178, build, face: 'feminine', feet: 'skin_fair', hair: 'auburn', sleeves: 'short', top: 'cotton_teal' }, {}, {})
  const stance = neutral(rig)
  let low = Infinity, high = -Infinity
  for (const tri of posed(triangles, rig, { stance })) {
    if (tri.texture !== 'skin_fair') continue
    for (const [, y] of tri.p) {
      low = Math.min(low, y)
      high = Math.max(high, y)
    }
  }
  assert.ok(Math.abs(high - low - 1.78) < 0.002, build)
  const { kg } = massProperties(rig, stance)
  assert.ok(kg > previous)
  previous = kg
  console.log(build, (high - low).toFixed(5), kg.toFixed(2))
}
const rig = skeleton(), stance = neutral(rig)
const bare = massProperties(rig, stance)
const equipped = { ...rig, armourKg: { head: 2, feet: 1 }, load: { mainKg: 3, lever: 0.5 } }
const loaded = massProperties(equipped, stance)
assert.equal(loaded.kg, bare.kg + 6)
assert.ok(loaded.centre[0] < bare.centre[0])
assert.ok(Math.abs(footing(equipped, { kilos: bare.kg }).step(1 / 60, stance).newtons - loaded.kg * G) < 1e-6)
const trial = scaleTrial(equipped, stance)
assert.equal(trial.at(0).newtons, 0)
assert.ok(Math.abs(trial.at(0.61).apparentKg - loaded.kg / 2) < 0.001)
assert.ok(Math.abs(trial.at(1.3).apparentKg - loaded.kg) < 1e-9)
assert.ok(trial.at(trial.leaves - 0.05).apparentKg > loaded.kg)
assert.equal(trial.at((trial.leaves + trial.lands) / 2).newtons, 0)
assert.ok(trial.at(trial.lands).apparentKg > 3 * loaded.kg)
assert.ok(Math.abs(trial.at(4).apparentKg - loaded.kg) < 0.1)
const safe = pushTrial(rig, stance), short = pushTrial(rig, stance, { available: 0.08 })
assert.equal(safe.falls, false)
assert.equal(short.falls, true)
assert.equal(safe.at(2).phase, 'steady')
assert.equal(short.at(2).phase, 'down')
assert.ok(pushTrial(equipped, stance).required < safe.required)
