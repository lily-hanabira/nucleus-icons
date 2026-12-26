// Run from the repository root with node scripts/check-worldkit-scale.js
import assert from 'node:assert/strict'
import { build } from './lib/mesh.js'
import { softenGrain, tileSpan } from './lib/surface-policy.js'
import { bonesAt, moodAt, player, speedOf } from './lib/rig.js'
import { MOVES, measure } from './lib/humanoid.js'
import { SETS, dress, styleOf } from './lib/equipment.js'

function span(size, fit, repeat) {
  const part = { shape: 'box', size: [size, size, size], texture: 'case_silver', tile: 0.1, repeat }
  const uv = build([part], { case_silver: fit }).flatMap(face => face.t)
  return [0, 1].map(axis => {
    const values = uv.map(point => point[axis])
    return Math.max(...values) - Math.min(...values)
  })
}
for (const size of [0.25, 0.5, 1]) {
  assert.deepEqual(span(size, 'tile'), [size * 4, size * 4])
  assert.deepEqual(span(size, 'face'), [1, 1])
}
assert.deepEqual(span(0.25, undefined, [2, 3]), [2, 3])

assert.equal(tileSpan('circuit_board', 1), 64 / 1024)
assert.equal(tileSpan('carbon_fibre', 1), 64 / 512)
assert.equal(tileSpan('processor_lid', 1, 'face'), 1)
const pixels = new Float64Array(27)
pixels[0] = 1
softenGrain(pixels, 3, 3, 0.5)
assert.ok(pixels[0] < 1 && pixels[6] > 0 && pixels[18] > 0)
assert.equal(pixels.reduce((a, b) => a + b), 1)

const loadout = { ...SETS.oakwarden, main: 'staff_oakwarden' }
const { ready } = styleOf(loadout)
assert.equal(ready, 'carry_staff')
const { rig } = dress({ build: 'athletic' }, loadout, {})
let previous = 0
for (const move of ['slow_walk', 'walk', 'jog', 'run', 'sprint']) {
  const speed = speedOf(rig, move)
  assert.ok(speed > previous, move)
  previous = speed
  const frames = Array.from({ length: 25 }, (_, i) => {
    const pose = moodAt(rig, { move, ready, seconds: MOVES[move].seconds * i / 24, blink: false })
    return bonesAt(rig, pose.stance)
  })
  for (const joint of ['upright_r', 'hand_l']) {
    const positions = frames.map(frame => frame[joint].at)
    const forward = positions.map(p => p[2])
    assert.ok(Math.max(...forward) - Math.min(...forward) > 0.1, move + ' ' + joint)
    assert.ok(Math.hypot(...positions[0].map((x, i) => x - positions.at(-1)[i])) < 1e-5, move)
  }
}
// Isolate authored layers from the physical response tested separately.
const runner = { ...rig, cloth: undefined }
for (const [ready, action] of [['guard', 'swing_1h'], ['guard_2h', 'swing_2h'], ['guard', 'block']]) {
  const active = player(runner, { dynamics: false, move: 'run', ready })
  const baseline = player(runner, { dynamics: false, move: 'run', ready })
  let difference = 0
  for (let frame = 0; frame < 110; frame++) {
    if (frame === 5) active.play(action)
    if (frame === 55 && action === 'block') active.stop()
    const live = active.step(1 / 60), normal = baseline.step(1 / 60)
    assert.equal(live.speed, normal.speed)
    assert.deepEqual(live.stance.feet, normal.stance.feet)
    assert.deepEqual(live.stance.hips, normal.stance.hips)
    const hand = action === 'block' ? 1 : 0
    difference = Math.max(difference, Math.hypot(...live.stance.hands[hand].map((x, i) => x - normal.stance.hands[hand][i])))
    if (action === 'swing_2h') assert.ok(live.stance.join[0] > 0.99)
  }
  assert.ok(difference > 0.12, action)
  assert.equal(active.action, null)
}

const jumper = player(runner, { dynamics: false, move: 'run', ready: 'guard' }).play('swing_1h').jump()
const baseline = player(runner, { dynamics: false, move: 'run' })
for (let frame = 1; frame <= 60; frame++) {
  if (frame === 15) jumper.jump()
  const live = jumper.step(1 / 60), normal = baseline.step(1 / 60)
  assert.equal(live.speed, normal.speed)
  if (frame === 24) {
    assert.equal(jumper.action, 'swing_1h')
    assert.ok(live.stance.feet.every(foot => foot[1] > 0.3))
  }
  if (frame > 51) assert.deepEqual(live.stance.feet, normal.stance.feet)
}
for (const side of [-1, 1]) {
  const jogger = player(runner, { move: 'jog' }).look([side, 1.7, -4])
  for (let frame = 0; frame < 120; frame++) {
    if (frame === 60) jogger.look(null)
    const { stance } = jogger.step(1 / 60)
    const forward = bonesAt(runner, stance).head.axes[2]
    if (frame >= 30 && frame < 60) assert.ok(forward[0] * side > 0 && forward[2] < 0)
    if (frame > 105) assert.ok(forward[2] > 0.9)
  }
}

// Check the ankle-derived sole in world space, including a host whose
// actual travel is a little slower than the nominal clip speed.
const slope = (x, z) => 0.12 * Math.sin(1.7 * z) + 0.04 * Math.sin(z * 4 + 2 * x)
function contactError(dynamics, ratio) {
  const rig = { kind: 'biped' }, m = measure(rig)
  const actor = player(rig, { move: 'run', ready: 'guard_2h', terrain: slope, dynamics, load: { mainKg: 2.6, lever: 0.52 } })
  let sum = 0, count = 0
  const previous = [null, null]
  for (let k = 0; k < 240; k++) {
    if (k === 12) actor.play('swing_2h')
    if (k === 110) actor.look([1, 1.7, -4])
    if (k === 190) actor.look(null)
    const z = (k + 1) * speedOf(rig, 'run') * ratio / 120
    const { stance } = actor.step(1 / 120, { z })
    const bones = bonesAt(rig, stance)
    assert.ok(stance.join[0] > 0.99)
    for (const i of [0, 1]) {
      if (stance.feet[i][1] > 0 || Math.abs(stance.tilt[i]) > 0.01) {
        previous[i] = null
        continue
      }
      const foot = i ? bones.foot_l : bones.foot_r
      const [x, y, d] = foot.at.map((v, j) => v - foot.axes[1][j] * m.ankle)
      const error = y + (dynamics ? 0 : slope(0, z)) - slope(x, z + d)
      sum += Math.abs(error)
      count++
      if (dynamics && previous[i] != null) assert.ok(Math.abs(previous[i] - z - d) < 0.001)
      previous[i] = z + d
    }
  }
  assert.ok(count > 70)
  return sum / count
}
const original = contactError(false, 1), adapted = contactError(true, 1)
assert.ok(adapted < 0.002 && adapted < original * 0.2)
assert.ok(contactError(true, 0.96) < 0.002)

const wield = mainKg => player(runner, { move: 'run', ready: 'guard_2h', load: { mainKg, lever: 0.52 } }).play('swing_2h')
const light = wield(0.8), heavy = wield(2.6)
let wristDelta = 0, hipDelta = 0
for (let frame = 0; frame < 110; frame++) {
  const a = light.step(1 / 60).stance, b = heavy.step(1 / 60).stance
  wristDelta = Math.max(wristDelta, Math.abs(a.wrists[0] - b.wrists[0]))
  hipDelta = Math.max(hipDelta, Math.abs(a.hips[0] - b.hips[0]))
  assert.ok(b.join[0] > 0.99)
}
assert.ok(wristDelta > 2 && hipDelta > 0.01)
