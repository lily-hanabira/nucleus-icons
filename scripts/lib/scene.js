// Reference compositor for the layered scenes. Works on palette indices only, so every frame stays
// inside the atlas palette. Used by Storybook in the browser and by the showcase in node.
export const SIZE = 512

// Integer scale that covers the screen, the centred offset in screen pixels, and the visible art rectangle
export function fit(width, height) {
  const scale = Math.max(1, Math.ceil(Math.max(width, height) / SIZE))
  const x = Math.floor((width - SIZE * scale) / 2)
  const y = Math.floor((height - SIZE * scale) / 2)
  const left = Math.floor(-x / scale), top = Math.floor(-y / scale)
  return { scale, x, y, left, top, right: Math.ceil((width - x) / scale), bottom: Math.ceil((height - y) / scale) }
}

const mod = (v, n) => ((v % n) + n) % n

// 8 x 8 ordered thresholds between 0 and 1. Fades reveal pixels in this order instead of blending colours
const thresholds = Float32Array.from({ length: 64 }, (_, i) => {
  const x = i % 8, y = i >> 3, q = x ^ y
  return (((q & 1) << 5 | (y & 1) << 4 | (q & 2) << 2 | (y & 2) << 1 | (q & 4) >> 1 | (y & 4) >> 2) + 0.5) / 64
})

// How far an hour sits between two phases, 0 while a phase holds. For displays with more than 256 colours:
// compose twice with mix 0 and 1, then blend the two frames by this amount for a smooth fade
export function phaseMix(scene, hour) {
  const { a, b, t } = between(scene.clock, hour)
  return a === b ? 0 : t
}

// Neighbouring keys around an hour on the 24 hour clock, and how far the hour sits between them
function between(keys, hour) {
  const i = keys.findIndex(([h]) => h > hour)
  const next = i < 0 ? 0 : i, prev = mod(next - 1, keys.length)
  const span = mod(keys[next][0] - keys[prev][0], 24) || 24
  return { a: keys[prev][1], b: keys[next][1], t: mod(hour - keys[prev][0], 24) / span }
}

export function curve(keys, hour) {
  const { a, b, t } = between(keys, hour)
  return a + (b - a) * t
}

// Where a layer sits and how visible it is at an hour and a number of elapsed seconds
export function place(layer, hour, seconds) {
  let { x, y } = layer
  let opacity = layer.opacity ? curve(layer.opacity, hour) : 1
  if (layer.arc) {
    const { rise, set, from, to, top } = layer.arc
    const t = mod(hour - rise, 24) / mod(set - rise, 24)
    if (t > 1) opacity = 0
    x = Math.round(from[0] + (to[0] - from[0]) * t)
    y = Math.round(from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * (Math.min(from[1], to[1]) - top))
  }
  const [dx, dy] = layer.drift ?? [0, 0]
  const frame = layer.frames > 1 ? mod(Math.floor(seconds * layer.fps), layer.frames) : 0
  return { x, y, opacity, frame, shiftX: Math.floor(dx * seconds), shiftY: Math.floor(dy * seconds) }
}

// scene: an entry of nucleus-scenes.json. sheets: layer name to { width, data } of palette indices
// levels: layer name to a user opacity from 0 to 1, missing means 1
// mix: overrides how far the clock has moved from one phase to the next. Pass 0 and 1 to get both ends
// Returns SIZE x SIZE palette indices, painted only inside the visible rectangle
export function compose(scene, sheets, { hour, seconds = 0, levels = {}, view = fit(SIZE, SIZE), mix, out = new Uint8Array(SIZE * SIZE) }) {
  const { a, b, t: clock } = between(scene.clock, hour)
  const t = mix ?? clock
  const rowA = scene.phases.indexOf(a), rowB = scene.phases.indexOf(b)
  for (const layer of scene.layers) {
    const at = place(layer, hour, seconds)
    const opacity = at.opacity * (levels[layer.name] ?? 1)
    if (opacity <= 0) continue
    const { width, data } = sheets[layer.name]
    const { w, h } = layer
    const cellA = (layer.phased ? rowA : 0) * h * width + at.frame * w
    const cellB = (layer.phased ? rowB : 0) * h * width + at.frame * w
    const x0 = Math.max(view.left, at.x), x1 = Math.min(view.right, at.x + w)
    const y0 = Math.max(view.top, at.y), y1 = Math.min(view.bottom, at.y + h)
    // Plain counters, this loop runs for every pixel of every frame
    let y = y0 - 1
    while (++y < y1) {
      const row = mod(y - at.y - at.shiftY, h) * width
      let x = x0 - 1
      while (++x < x1) {
        // The two fades read the matrix at different offsets so they do not cancel out
        if (thresholds[(y & 7) << 3 | (x & 7)] >= opacity) continue
        const cell = thresholds[((y + 3) & 7) << 3 | ((x + 5) & 7)] < t ? cellB : cellA
        const index = data[cell + row + mod(x - at.x - at.shiftX, w)]
        if (index) out[y * SIZE + x] = index
      }
    }
  }
  return out
}
