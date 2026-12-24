// Every tile under src/wallpapers repeated across a desktop, with a few icons on top to judge contrast
import { icons } from './lib/icons.js'
import { el, svgTile } from './lib/render.js'
import * as styles from './lib/styles.js'

const files = import.meta.glob('../src/wallpapers/*.svg', { query: '?raw', import: 'default', eager: true })
const tiles = Object.entries(files).map(([path, svg]) => ({
  name: /\/([^/]+)\.svg$/.exec(path)[1],
  size: Number(/width="(\d+)"/.exec(svg)[1]),
  url: URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })),
}))
const samples = ['system/folder-open', 'devices/cpu', 'system/briefcase', 'apps/notepad'].map(id => icons.find(i => i.id === id))

export default {
  title: 'Release/Wallpapers',
  args: { scale: 1, showIcons: true },
  argTypes: { scale: { control: { type: 'radio' }, options: [1, 2, 4] } },
}

export const Desktops = ({ scale, showIcons }) => {
  const grid = el('div', styles.grid)
  for (const { name, size, url } of tiles) {
    const card = el('div', styles.card)
    const desk = el('div', {
      width: '384px',
      height: '288px',
      boxSizing: 'border-box',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '28px',
      backgroundImage: `url(${url})`,
      backgroundSize: `${size * scale}px`,
      imageRendering: 'pixelated',
    })
    if (showIcons) desk.append(...samples.map(i => svgTile(i.svg[32], 32, 1)))
    card.append(desk, el('code', null, `${name} ${size}x${size}`))
    grid.append(card)
  }
  return grid
}
