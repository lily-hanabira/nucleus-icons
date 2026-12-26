// Socks, stockings and tights. Runs in any JS host.
// One that is thick takes the place of the skin as far as it goes, and covers the toes as one. One that is thin or a net is a second
// layer just above the skin, which stays to be seen through it. top is how far down the leg it begins: 0 is the hip, 0.5 the knee, 1 the ankle
import { add, cross, mix, sub, times, unit } from './bones.js'

const list = n => Array.from({ length: n }, (_, i) => i), TAU = Math.PI * 2
// band is the cuff, frill a ruffle that stands out from the top, fold a cuff turned down, with lace on it, and loose the folds of one that slid down
export const HOSE = {
  footie: { texture: 'sock_white', top: 0.985 }, ankle: { texture: 'sock_white', top: 0.9, band: 0.02 }, crew: { texture: 'sock_white', top: 0.78, band: 0.03 }, knee: { texture: 'sock_white', top: 0.585, band: 0.03 }, over_knee: { texture: 'sock_striped', top: 0.4, band: 0.035 },
  frilly: { texture: 'sock_white', top: 0.885, band: 0.012, frill: 'lace_white' }, folded: { texture: 'sock_cream', top: 0.86, fold: 0.036, frill: 'lace_white' }, slouch: { texture: 'sock_white', top: 0.74, loose: 5 },
  stocking: { texture: 'tights_sheer_black', top: 0.26, band: 0.05, trim: 'lace_black' }, tights: { texture: 'tights_black', top: -1 },
}
const THIN = /^(fishnet|lace|chiffon)|^tights_(sheer|tan|bronze|nude|dotted|striped|diamond|hearts|floral)/
// A style, and what it is made of after a colon: tights:fishnet_black. A texture alone is tights or a sock, by its name
export const hoseOf = name => {
  if (!name || name === 'none') return null
  const [style, own] = HOSE[String(name).split(':')[0]] ? String(name).split(':') : [/^(tights|fishnet|lace)/.test(name) ? 'tights' : 'crew', name], made = { ...HOSE[style], style, ...(own && { texture: own }) }
  if (style === 'stocking' && /white|nude/.test(made.texture)) made.trim = 'lace_white'
  return { ...made, thin: THIN.test(made.texture) }
}
// What is sewn to the top of it. at gives a point down the leg and round gives how thick the leg is there
export function trims({ texture, top, band, frill, fold, loose, trim }, { at, round, long, n, size }) {
  if (top < 0) return []
  const way = unit(sub(at(1), at(0))), side = unit(cross(way, [0, 0, 1])), ahead = cross(side, way), bone = top < 0.5 ? `thigh_${n}` : `shin_${n}`, step = m => m / long
  const ring = (t, grown, wave = () => 0, count = 33) => list(count).map(i => {
    const a = (i / (count - 1)) * TAU, r = round(t) + (grown + wave(a)) * size
    return add(at(t), add(times(side, Math.sin(a) * r), times(ahead, Math.cos(a) * r)))
  })
  const sheet = (texture, rows, extra) => ({ shape: 'sheet', texture, at: [0, 0, 0], tile: 0.075, double: true, bone, rows, ...extra }), out = [], lace = (texture, rows, times) => sheet(texture, rows, { crop: [0, 0, times, 1] })
  if (trim) out.push(lace(trim, [0, 0.5, 1].map(v => ring(top + step(band * size) * (v - 0.15), 0.0014)), 5))
  else if (band) out.push(sheet(texture, [[0, 0.0003], [0, 0.0016], [1, 0.0016], [1, 0.0003]].map(([v, g]) => ring(top + step(band * size) * v, g))))
  if (fold) out.push(sheet(texture, [[0, 0.0005], [-0.06, 0.003], [0.05, 0.0055], [0.5, 0.0065], [1, 0.006], [1, 0.003]].map(([v, g]) => ring(top + step(fold * size) * v, g))))
  if (frill) for (const [j, far] of (fold ? [0.004] : [0.015, 0.01]).entries()) {
    const start = top + step((fold ? fold * 0.75 : 0.002 + j * 0.004) * size), deep = step((fold ? 0.016 : 0.013) * size)
    out.push(lace(frill, [0, 0.35, 0.7, 1].map(v => ring(start + deep * (v - (fold ? 0 : 0.45 * Math.sin(v * Math.PI))), (fold ? 0.0075 : 0.002) + far * v, a => (fold ? 0.0012 : 0.0035) * v * Math.sin(a * (fold ? 14 : 17) + j * 2), 103)), fold ? 8 : 10))
  }
  if (loose) {
    // It lies in folds that get thicker toward the shoe
    const rows = list(loose * 8 + 1).map(i => {
      const v = i / (loose * 8), t = mix(top, 0.965, v)
      return ring(t, 0.002 + (0.5 - 0.5 * Math.cos(v * loose * TAU)) * mix(0.004, 0.0085, v), a => Math.sin(a * 2 + v * 19) * 0.0015 * v)
    })
    out.push(sheet(texture, rows, { bone: undefined, follow: { axis: 'y', stops: [[`foot_${n}`, at(1)[1]], [`shin_${n}`, at(0.95)[1]]] } }))
  }
  return out
}
