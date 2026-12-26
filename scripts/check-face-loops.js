// node scripts/check-face-loops.js
import assert from 'node:assert/strict'
import { portraitHead } from './lib/person.js'
import { visage } from './lib/visage.js'

// Check the skin by itself, excluding the eye wall, teeth and tint layers.
// Weld positions to one micron so paired margins count as a seam at rest.
function checkSurface(face, expression, coarse) {
  const part = portraitHead({ face, cut: 'bald' }).find(p => p.shape === 'visage')
  const tones = { iris: 'iris', lash: 'lash', wet: 'wet' }
  const triangles = visage({ ...part, expression, coarse, tones, brows: null })
  const edges = new Map()
  const key = p => p.map(x => Math.round(x * 1e6)).join()
  for (const { p, texture } of triangles) {
    if (texture !== part.texture) continue
    const [a, b, c] = p
    if (p.every(([, y, z]) => y > 0.025 && y < 0.138 && z > 0.057)) {
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      assert.ok(area >= 0, 'Reversed frontal triangle on ' + face)
    }
    for (let i = 0; i < 3; i++) {
      const v = p[i], w = p[(i + 1) % 3]
      if (Math.max(v[1], w[1]) < 0.005) continue
      const edge = [key(v), key(w)].sort().join(';')
      edges.set(edge, (edges.get(edge) ?? 0) + 1)
    }
  }
  const counts = [...edges.values()]
  assert.ok(counts.every(n => n <= 2))
  const eyes = coarse ? 32 : 64
  const mouth = expression.jaw ? (coarse ? 20 : 40) : 0
  assert.equal(counts.filter(n => n === 1).length, eyes + mouth)
}

for (const face of ['feminine', 'masculine', 'feminine_sharp']) {
  for (const coarse of [true, false]) {
    checkSurface(face, {}, coarse)
    checkSurface(face, { smile: 0.92, bare: 0.62, jaw: 0.31, squint: 0.2 }, coarse)
  }
}
console.log('Facial seams and frontal winding passed')
