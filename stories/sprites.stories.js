// Every effect and nature sprite, playing over a chosen backdrop
import { el } from './lib/render.js'
import { animate } from './lib/pixels.js'
import * as styles from './lib/styles.js'

const files = import.meta.glob('../src/sprites/*/*.png', { query: '?url', import: 'default', eager: true })
const lists = import.meta.glob('../src/sprites/*/sprites.json', { import: 'default', eager: true })
const groups = new Map(Object.entries(lists).map(([path, list]) => [/\/sprites\/([^/]+)\//.exec(path)[1], list]))
const backdrops = { night: '#1e2430', stone: '#5c6478', sky: '#5cb0f2', grass: '#2f9a3a', white: '#ffffff' }

export default {
  title: 'Release/Sprites',
  args: { group: 'all', scale: 2, backdrop: 'stone', play: true },
  argTypes: {
    group: { control: { type: 'select' }, options: ['all', ...groups.keys()] },
    scale: { control: { type: 'radio' }, options: [1, 2, 4] },
    backdrop: { control: { type: 'select' }, options: Object.keys(backdrops) },
  },
}

export const Sprites = ({ group, scale, backdrop, play }) => {
  const wrap = el('div'), moving = []
  for (const [name, list] of groups) {
    if (group !== 'all' && group !== name) continue
    const grid = el('div', styles.grid)
    for (const [id, info] of Object.entries(list)) {
      const { width, height, frames, fps, blend, anchor, scroll } = info
      // Variants are laid side by side, animations play in place
      const shown = fps ? 1 : frames
      const card = el('div', styles.card), back = el('div', { background: backdrops[backdrop], isolation: 'isolate' })
      const tile = el('div', {
        width: `${width * shown * scale}px`,
        height: `${height * scale}px`,
        backgroundImage: `url(${files[`../src/sprites/${name}/${id}.png`]})`,
        backgroundSize: `${width * frames * scale}px ${height * scale}px`,
        imageRendering: 'pixelated',
        mixBlendMode: blend === 'add' ? 'plus-lighter' : 'normal',
      })
      tile.title = `${blend}, ${anchor}, ${frames} frame(s)${fps ? ` at ${fps} fps` : ''}`
      if (play && (fps || scroll)) moving.push({ tile, ...info })
      back.append(tile)
      card.append(back, el('code', null, id))
      grid.append(card)
    }
    wrap.append(el('h3', { fontFamily: styles.grid.fontFamily }, name), grid)
  }
  if (moving.length) animate(wrap, now => {
    for (const { tile, width, height, frames, fps, loop, scroll } of moving) {
      // One shots rest for a moment before they start again
      const at = Math.floor(now * fps), frame = loop ? at % frames : at % (frames + 6)
      tile.style.visibility = fps && frame >= frames ? 'hidden' : 'visible'
      const [x, y] = scroll ? scroll.map((v, i) => Math.round(now * v * [width, height][i])) : [0, 0]
      tile.style.backgroundPosition = `${(x - (fps ? frame * width : 0)) * scale}px ${y * scale}px`
    }
  })
  return wrap
}
