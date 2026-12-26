// node --test scripts/lib/hand-profile.test.js
import assert from 'node:assert/strict'
import test from 'node:test'
import { skeleton } from './person.js'
import { gripOf } from './grip.js'
import { handSkin, handBones, tipOf } from './hand.js'

const wrist = { at: [0, 0, 0], axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }
const length = (a, b) => Math.hypot(...a.map((v, j) => v - b[j]))

function sample(frame, overrides = {}, side = 'l') {
  const { anatomy } = skeleton({ frame, anatomy: overrides })
  const bones = { ['hand_' + side]: wrist }
  const [skin, ...nails] = handSkin('skin_fair', bones, side, { size: 1, nails: 'nail_bare', anatomy })
  const { rows } = nails[1]
  assert.equal(nails.length, 5)
  assert.ok(rows.flat(2).every(Number.isFinite))
  const pose = handBones(wrist, { size: 1, anatomy, k: side === 'l' ? 1 : -1, flat: true })
  return {
    tile: skin.lines[0].tile,
    width: length(rows[3][0], rows[3].at(-1)),
    length: length(rows[0][3], rows.at(-1)[3]),
    tip: tipOf(pose, 'middle', side, 1, anatomy),
    breadth: length(pose['index_1_' + side].at, pose['little_1_' + side].at),
  }
}

test('the body frame interpolates both hands and preserves mirrored landmarks', () => {
  for (const side of ['l', 'r']) {
    const hands = [-1, -0.5, 0, 0.5, 1].map(frame => sample(frame, {}, side))
    for (let i = 1; i < hands.length; i++) {
      for (const key of ['breadth', 'width', 'tile']) assert.ok(hands[i][key] > hands[i - 1][key])
      assert.ok(hands[i].length < hands[i - 1].length)
    }
  }
  for (const frame of [-1, 0, 1]) {
    const left = sample(frame)
    const right = sample(frame, {}, 'r')
    assert.deepEqual(left.tip.map(Math.abs), right.tip.map(Math.abs))
    assert.equal(left.width, right.width)
  }
})

test('neutral overrides and nail decoration do not alter grip landmarks', () => {
  const neutral = { palmBreadth: 0, fingerThickness: 0, knuckles: 0, handTexture: 0, nailWidth: 0, nailLength: 0 }
  assert.deepEqual(sample(1, neutral), sample(0))
  const narrow = sample(0, { nailWidth: -1 })
  const wide = sample(0, { nailWidth: 1 })
  assert.ok(wide.width > narrow.width)
  assert.deepEqual(narrow.tip, wide.tip)
  assert.deepEqual(sample(0, { nailLength: -1 }).tip, sample(0, { nailLength: 1 }).tip)
  for (const k of Object.keys(neutral)) assert.throws(() => skeleton({ anatomy: { [k]: 1.01 } }), RangeError)
})

test('grasp cache distinguishes pad thickness and shares purely decorative changes', () => {
  const grip = a => gripOf({ kind: 'power', r: 0.016 }, 1, a)
  const thin = grip({ fingerThickness: -1 })
  const thick = grip({ fingerThickness: 1 })
  assert.notDeepEqual(thin.fingers, thick.fingers)
  assert.equal(thick, grip({ fingerThickness: 1, nailLength: -1 }))
})
