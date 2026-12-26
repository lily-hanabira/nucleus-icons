// Screens that show something. Runs in any JS host. A prop says where its screens are: { name, texture, size, off, idle, margin }.
// texture is the one its parts wear, which is the demo, and off what it looks like without power. A screen that is on shows its
// target instead, a picture of its own size in pixels that anyone can draw on
export const STATES = ['off', 'demo', 'on']

const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2)
// What is round the picture on textures that have a frame painted on them
const FRAME = [30, 36, 48], GLOW = 0.55
let count = 0

// Smaller copies of a picture for use far away. Each is only made when somebody stands that far off
function level({ width, height, data, margin: [left, top, right, bottom] }, k) {
  const W = width + left + right, H = height + top + bottom, one = 2 ** k, w = Math.ceil(W / one), h = Math.ceil(H / one)
  let made = null
  const make = () => {
    if (made) return made
    const color = new Float32Array(w * h * 3), glow = new Float32Array(w * h * 3)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x1 = Math.min(W, (x + 1) * one), y1 = Math.min(H, (y + 1) * one), to = (y * w + x) * 3, n = (x1 - x * one) * (y1 - y * one)
      for (let j = y * one; j < y1; j++) for (let i = x * one; i < x1; i++) {
        const u = i - left, v = j - top, within = u >= 0 && v >= 0 && u < width && v < height, from = (v * width + u) * 4
        for (let c = 0; c < 3; c++) {
          const light = linear[within ? data[from + c] : FRAME[c]] / n
          color[to + c] += light
          if (within) glow[to + c] += light * GLOW
        }
      }
    }
    return (made = { color, glow })
  }
  return { w, h, get color() { return make().color }, get glow() { return make().glow } }
}

export class Screen {
  // detail makes the target smaller than the screen it is for, 0.25 for a quarter as wide and high, where that is enough
  constructor({ name = 'screen', texture, size = [640, 480], off = 'screen_off_lcd', idle = 'screen_no_signal', margin = 0 }, { state = 'demo', demo = texture, detail = 1 } = {}) {
    const [width, height] = size.map(v => Math.max(1, Math.round(v * detail)))
    Object.assign(this, { name, wears: texture, off, idle, margin: [margin].flat(), demo, live: `live:${++count}`, target: { width, height, data: new Uint8ClampedArray(width * height * 4) }, drawn: false, made: null })
    if (this.margin.length === 1) this.margin = Array(4).fill(margin)
    this.turn(state)
  }
  turn(state) {
    if (!STATES.includes(state)) throw new Error(`a screen is ${STATES.join(', ')}, and not ${state}`)
    this.state = state
    return this
  }
  // Puts a picture on the target: { width, height, data } of any size with four bytes to a pixel, as ImageData has, or a function
  // from x and y to [red, green, blue]. at is an area of the target as [x, y, width, height], and without it all of it is filled
  draw(picture, at) {
    const { width, height, data } = this.target, [x0, y0, w, h] = at ?? [0, 0, width, height], pick = typeof picture === 'function'
    for (let y = Math.max(0, y0); y < Math.min(height, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(width, x0 + w); x++) {
      const to = (y * width + x) * 4, from = pick ? 0 : (Math.floor(((y - y0) * picture.height) / h) * picture.width + Math.floor(((x - x0) * picture.width) / w)) * 4, c = pick ? picture(x - x0, y - y0) : picture.data
      data[to] = c[from]
      data[to + 1] = c[from + 1]
      data[to + 2] = c[from + 2]
      data[to + 3] = 255
    }
    return this.update()
  }
  // After writing to target.data by hand
  update() {
    this.drawn = true
    this.made = null
    return this
  }
  // The name of the texture it wears now. signal is whether anything is plugged in that could send it a picture
  shows({ power = true, signal = true } = {}) {
    if (!power || this.state === 'off') return this.off
    if (this.state === 'demo') return this.demo
    return signal ? (this.drawn ? this.live : this.idle) : this.idle
  }
  // The target as a texture for stage.js. It has no maps to speak of, as glass is flat
  get texture() {
    if (this.made) return this.made
    const { width, height, data } = this.target, [left, top, right, bottom] = this.margin.map((share, i) => Math.round(((i % 2 ? height : width) * share) / (1 - share * 2))), size = [width + left + right, height + top + bottom], levels = []
    for (let k = 0; k === 0 || Math.min(...size) / 2 ** k > 4; k++) levels.push(level({ width, height, data, margin: [left, top, right, bottom] }, k))
    return (this.made = { maps: {}, surface: { fit: 'face', depth: 0, metalness: 0, glow: GLOW, roughness: 0.2, size }, levels })
  }
}

// The screens of a prop by name
export const screensOf = ({ screens = [] }, options) => Object.fromEntries(screens.map(s => [s.name ?? 'screen', new Screen(s, options)]))
// The triangles of a prop with its screens as they are now. It goes into stage as it comes out, with what is on the targets
export function showing(triangles, screens, how) {
  const list = Object.values(screens), swap = new Map(list.map(s => [s.wears, s.shows(how)])), out = triangles.map(t => (swap.has(t.texture) ? { ...t, texture: swap.get(t.texture) } : t))
  return Object.assign(out, { screens: onAir(list, how) })
}
// What stage needs to know of each that shows its target
export const onAir = (list, how) => Object.fromEntries(list.filter(s => s.shows(how) === s.live).map(s => [s.live, s.texture]))
// Every texture a prop may need for that, next to those it wears
export const screened = ({ screens = [] }) => [...new Set(screens.flatMap(({ texture, off = 'screen_off_lcd', idle = 'screen_no_signal' }) => [texture, off, idle]))]
