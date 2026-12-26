// Laptops, from bricks to sheets of metal. They are made shut and stand open, with a lid on a hinge and a screen in it that can
// show anything. All of them have a battery, so they run without a lead
import { range } from '../pixels.mjs'
import { ball, box, lathe, panel, tube } from '../prop-lib.mjs'
import { portsOf } from '../../scripts/lib/ports.js'
import { block, emblem } from './atelier.mjs'
import { hole, put, thin, usb } from './computers.mjs'

const UNLIT = { lamp_turn_on: 'lamp_turn', light_strip_lit: 'light_strip_dark', keys_note_lit: 'keys_note_black' }
const flat = list => [list].flat(9).filter(Boolean), lying = (texture, w, d, [x, y, z]) => put(panel(texture, [w, d], [0, -d / 2, 0], { shadow: false }), [x, y, z], [-90, 0, 0])
const mains = at => ({ type: 'power_dc', role: 'in', plug: 'barrel', volts: [12, 21], at, facing: 'left' }), usbC = (at, facing, extra) => ({ type: 'data_usb', plug: 'usb_c', volts: 5, amps: 3, at, facing, ...extra })
const jack = (at, facing = 'right') => ({ type: 'audio_line', role: 'out', plug: 'jack_3', at, facing }), hdmi = (at, facing) => ({ type: 'data_digital_display', role: 'out', plug: 'hdmi', at, facing }), vga = at => ({ type: 'data_analogue_display', role: 'out', at, facing: 'back' }), lan = (at, facing = 'back') => ({ type: 'data_network', at, facing })

export function laptops({ kind, rigged, props }) {
  kind('laptop')
  // w and d are the whole thing, high the lower half and thin the lid. keys is [texture, wide, deep, the middle of them from the
  // front], screen [texture, wide, high, pixels, how far above the hinge], and by what moves the pointer
  const laptop = (name, { w, d, high, lid: over, r = 0.008, body, shell = body, bezel = 'piano_black', keys: [keys, kw, kd, kz], screen: [texture, sw, sh, size, chin], by = 'pad', badge = 0.04, turn = -112, open = 1, extra, above, ports, ...more }) => {
    const back = -d / 2, y = high + 0.0015, pz = d / 2 - (d / 2 - kz - kd / 2) / 2, deep = (d / 2 - kz - kd / 2) * 0.8
    const point = {
      pad: () => lying('touchpad', Math.min(0.15, deep * 1.6), deep, [0, high + 0.0003, pz]),
      pad_dark: () => lying('touchpad_dark', Math.min(0.13, deep * 1.5), deep, [0, high + 0.0003, pz]),
      ball: () => [tube('plastic_grey', 0.019, 0.0012, [0, high, pz], { sides: 16, ...thin }), ball('plastic_red', 0.0125, [0, high - 0.006, pz], { rings: 6, sides: 12, shadow: false }), [-1, 1].map(s => box('plastic_grey', [0.02, 0.0018, 0.03], [s * 0.034, high, pz], thin))],
      nub: () => [ball('plastic_red', 0.0032, [0, high + 0.0006, kz - kd * 0.06], { rings: 4, sides: 8, shadow: false }), range(0, 3).map(i => box('plastic_grey', [0.026, 0.0014, 0.012], [(i - 1) * 0.028, high, kz + kd / 2 + 0.01], thin)), lying('touchpad_dark', 0.066, 0.034, [0, high + 0.0003, pz + 0.01])],
    }[by]()
    const lower = [block(body, w, d, high, r, [0, 0, 0], { s: Math.min(0.0022, high / 5) }), lying(keys, kw, kd, [0, high + 0.0004, kz]), point, Object.values(portsOf({ ports })).map(p => hole(p)), [-1, 1].flatMap(s => [-1, 1].map(k => box('rubber', [0.02, 0.0012, 0.008], [s * (w / 2 - 0.02 - r * 0.6), -0.0008, k * (d / 2 - 0.012 - r * 0.6)], thin))), extra]
    const upper = [block(shell, w, d, over, r, [0, y, 0], { s: Math.min(0.0018, over / 4) }), put(panel(bezel, [w - r * 0.9, d - r * 0.9], [0, 0, 0], { shadow: false, tile: 0.3 }), [0, y - 0.0003, back + r * 0.45], [90, 0, 0]), put(panel(texture, [sw, sh], [0, 0, 0], { shadow: false }), [0, y - 0.0007, back + chin], [90, 0, 0]), badge && emblem(badge, [0, y + over + 0.0002, 0.01], [-90, 180, 0]), above?.(y, y + over)]
    rigged(`laptop_${name}`, { kind: 'hinged', hinges: { lid: { at: [0, high + 0.001, back + over * 0.6 + 0.001], axis: 'pitch', turn } }, open }, [...flat(lower), ...flat(upper).map(p => ({ ...p, bone: 'lid' }))])
    Object.assign(props[`laptop_${name}`], { grips: 0.6, battery: true, screens: [{ name: 'screen', texture, size, off: 'screen_off_lcd' }], dark: { [texture]: 'screen_off_lcd', ...UNLIT }, sits: { type: 'goods', is: `laptop_${name}` }, ports, ...more })
  }

  // ---- 1993. Four kilos of grey plastic with a red ball to roll, and a screen no larger than a postcard
  laptop('brick', {
    w: 0.297, d: 0.235, high: 0.034, lid: 0.022, r: 0.007, body: 'plastic_grey', bezel: 'plastic_grey', keys: ['keys_note_grey', 0.262, 0.095, -0.033], by: 'ball', badge: 0, screen: ['desktop_classic', 0.192, 0.144, [640, 480], 0.045], turn: -108,
    extra: [box('floppy_front', [0.002, 0.02, 0.095], [0.1485, 0.008, 0.02], thin), range(0, 14).map(i => box('plastic_black', [0.0012, 0.0006, 0.018], [-0.13 + i * 0.004, 0.034, -0.1], thin))], above: (y, top) => [box('plastic_beige', [0.06, 0.0006, 0.012], [0.1, top, 0.09], thin), range(0, 6).map(i => box('plastic_grey', [0.25, 0.001, 0.006], [0, top, -0.06 + i * 0.016], { tile: 0.2 }))],
    kilos: 3.4, draws: 25, ports: [mains([-0.1485, 0.016, -0.085]), vga([0.07, 0.017, -0.1175]), { type: 'data_serial', at: [0.015, 0.017, -0.1175], facing: 'back' }],
  })
  // ---- 1999. A toy in two colours with a handle, for a satchel
  for (const tone of ['teal', 'tangerine']) laptop(`clam_${tone}`, {
    w: 0.344, d: 0.29, high: 0.027, lid: 0.019, r: 0.075, body: 'pearl_white', bezel: 'pearl_white', keys: ['keys_note_white', 0.266, 0.098, -0.028], by: 'pad', badge: 0, screen: ['desktop_aqua', 0.2464, 0.1848, [800, 600], 0.056], turn: -110,
    extra: [put(lathe('pearl_white', range(0, 9).map(i => [0.07 + Math.cos((i / 8) * 6.2832) * 0.0075, Math.sin((i / 8) * 6.2832) * 0.0075]), [0, 0, 0], { sides: 18, arc: 180, open: 'both', tile: 0.2 }), [0, 0.014, -0.138], [0, 180, 0])],
    above: (y, top) => [block(`shell_${tone}`, 0.35, 0.296, 0.0085, 0.078, [0, top - 0.0055, 0], { s: 0.003 }), emblem(0.06, [0, top + 0.0034, 0.01], [-90, 180, 0])],
    kilos: 3, draws: 45, ports: [mains([-0.172, 0.014, 0.01]), usb([-0.172, 0.014, 0.035], { facing: 'left' }), lan([-0.172, 0.014, -0.02], 'left'), jack([-0.172, 0.014, 0.056], 'left')],
  })
  // ---- 2003. Black, square and serious, and it would stop a bullet
  laptop('office', {
    w: 0.314, d: 0.255, high: 0.026, lid: 0.013, r: 0.004, body: 'case_black', bezel: 'case_black', keys: ['keys_note_black', 0.284, 0.106, -0.028], by: 'nub', badge: 0, screen: ['desktop_office', 0.285, 0.2138, [1024, 768], 0.024], turn: -114,
    extra: [box('drive_front_black', [0.002, 0.014, 0.128], [0.157, 0.006, 0.0], { ...thin, faces: { right: 'drive_front_black' } }), range(0, 3).map(i => box('lamp_turn_on', [0.005, 0.0006, 0.002], [0.1 + i * 0.012, 0.026, -0.112], thin))], above: (y, top) => [box('chrome', [0.045, 0.0005, 0.01], [0.115, top, 0.108], thin), box('chrome', [0.016, 0.004, 0.0015], [0, y + 0.004, 0.1276], thin)],
    kilos: 2.3, draws: 50, ports: [mains([-0.157, 0.012, -0.09]), usb([-0.157, 0.013, -0.05], { count: 2, step: [0, 0, 0.022], facing: 'left' }), vga([0.06, 0.013, -0.1275]), lan([0.005, 0.013, -0.1275]), jack([-0.157, 0.013, 0.02], 'left')],
  })
  // ---- 2006. Wide and shiny, with buttons for music and stickers that say what is inside
  laptop('media', {
    w: 0.358, d: 0.262, high: 0.028, lid: 0.011, r: 0.014, body: 'case_silver', shell: 'piano_black', keys: ['keys_note_black', 0.286, 0.104, -0.03], by: 'pad', screen: ['desktop_meadow', 0.332, 0.2075, [1280, 800], 0.026],
    extra: [box('speaker_grille', [0.3, 0.0008, 0.016], [0, 0.028, -0.104], { tile: 0.04, shadow: false }), lying('sticker_core', 0.018, 0.018, [-0.15, 0.0284, 0.106]), lying('sticker_ready', 0.018, 0.018, [-0.127, 0.0284, 0.106]), range(0, 5).map(i => put(tube('chrome', 0.0035, 0.0012, [0, 0, 0], { sides: 10, ...thin }), [0.155, 0.028, -0.07 + i * 0.012], [0, 0, 0])), box('drive_front_black', [0.002, 0.013, 0.128], [0.179, 0.007, 0.01], { ...thin, faces: { right: 'drive_front_black' } })],
    kilos: 2.8, draws: 65, ports: [mains([-0.179, 0.014, -0.1]), usb([-0.179, 0.015, 0], { count: 2, step: [0, 0, 0.022], facing: 'left' }), vga([0.1, 0.014, -0.131]), lan([-0.179, 0.015, -0.05], 'left'), jack([-0.1, 0.012, 0.131], 'front')],
  })
  // ---- 2008. Little ones for little money, in the colours of sweets
  for (const [tone, body] of [['white', 'pearl_white'], ['pink', 'aluminium_coral'], ['blue', 'aluminium_blue']]) laptop(`netbook_${tone}`, {
    w: 0.26, d: 0.18, high: 0.024, lid: 0.011, r: 0.011, body, bezel: tone === 'white' ? 'pearl_white' : 'piano_black', keys: [tone === 'white' ? 'keys_note_white' : 'keys_note_black', 0.234, 0.083, -0.024], by: 'pad', badge: 0.03, screen: ['desktop_meadow', 0.222, 0.13, [1024, 600], 0.022], turn: -108,
    extra: [tube('piano_black', 0.0085, 0.11, [-0.055, 0.016, -0.087], { turn: [0, 0, -90], sides: 10, tile: 0.2 })], kilos: 1.1, draws: 22, ports: [mains([-0.13, 0.012, -0.06]), usb([-0.13, 0.013, 0.01], { facing: 'left' }), usb([0.13, 0.013, -0.01], { count: 2, step: [0, 0, 0.024], facing: 'right' }), jack([0.13, 0.013, 0.05])],
  })
  // ---- Now. As thin as a biscuit, in four colours
  for (const tone of ['silver', 'graphite', 'coral', 'sage']) laptop(`slim_${tone}`, {
    w: 0.304, d: 0.212, high: 0.0096, lid: 0.0042, r: 0.01, body: `aluminium_${tone}`, keys: ['keys_note_black', 0.272, 0.104, -0.036], by: 'pad', screen: ['desktop_silk', 0.2944, 0.184, [2560, 1600], 0.018], kilos: 1.2, draws: 18,
    ports: [mains([-0.152, 0.0052, -0.085]), usbC([-0.152, 0.005, -0.06], 'left', { count: 2, step: [0, 0, 0.018] }), jack([0.152, 0.005, -0.06])],
  })
  // Larger, with fans that breathe out at the back, for whoever cuts films on a train
  laptop('studio', {
    w: 0.356, d: 0.248, high: 0.0125, lid: 0.0048, r: 0.011, body: 'aluminium_graphite', keys: ['keys_note_black', 0.276, 0.108, -0.044], by: 'pad', badge: 0.05, screen: ['desktop_studio', 0.3456, 0.216, [3456, 2160], 0.02], kilos: 2.1, draws: 60,
    extra: [-1, 1].map(s => box('speaker_grille', [0.026, 0.0005, 0.108], [s * 0.157, 0.0125, -0.044], { tile: 0.03, shadow: false })), ports: [mains([-0.178, 0.0066, -0.1]), usbC([-0.178, 0.0066, -0.07], 'left', { count: 2, step: [0, 0, 0.02] }), hdmi([0.178, 0.0066, -0.08], 'right'), usbC([0.178, 0.0066, -0.05], 'right'), jack([-0.178, 0.0066, -0.02], 'left')],
  })
  // Corners cut off, keys in every colour, a bar of light at the front and the breath of a small dragon
  laptop('gaming', {
    w: 0.36, d: 0.27, high: 0.0215, lid: 0.0085, r: 0.016, body: 'case_black', keys: ['keys_note_lit', 0.29, 0.11, -0.036], by: 'pad_dark', badge: 0, screen: ['desktop_game', 0.3456, 0.1944, [2560, 1440], 0.03],
    extra: [box('light_strip_lit', [0.3, 0.003, 0.002], [0, 0.005, 0.1348], { shadow: false }), [-1, 1].map(s => [box('plastic_black', [0.1, 0.014, 0.012], [s * 0.1, 0.004, -0.132], { tile: 0.2 }), range(0, 9).map(i => box('case_steel', [0.002, 0.01, 0.0012], [s * 0.1 - 0.04 + i * 0.01, 0.006, -0.1384], thin))]), box('steel_honeycomb', [0.26, 0.0006, 0.018], [0, 0.0215, -0.112], { tile: 0.06, shadow: false })],
    above: (y, top) => [[-1, 1].map(s => box('light_strip_lit', [0.0022, 0.0006, 0.16], [s * 0.1, top, 0.01], { turn: [0, s * 18, 0], shadow: false })), emblem(0.055, [0, top + 0.0003, 0.01], [-90, 180, 0])],
    kilos: 2.5, draws: 180, ports: [{ ...mains([0.03, 0.012, -0.1352]), facing: 'back' }, hdmi([-0.02, 0.012, -0.1352], 'back'), usb([-0.18, 0.012, -0.02], { count: 2, step: [0, 0, 0.026], facing: 'left' }), usbC([0.18, 0.011, -0.02], 'right'), usb([0.18, 0.012, 0.01], { facing: 'right' }), lan([-0.18, 0.011, -0.06], 'left'), jack([-0.18, 0.011, 0.05], 'left')],
  })
  // For building sites, with a handle and rubber corners, and a screen for the sun
  laptop('rugged', {
    w: 0.32, d: 0.27, high: 0.032, lid: 0.024, r: 0.012, body: 'case_steel', bezel: 'rubber', keys: ['keys_note_black', 0.27, 0.1, -0.03], by: 'pad_dark', badge: 0, screen: ['desktop_console', 0.264, 0.165, [1280, 800], 0.05], turn: -108,
    extra: [[-1, 1].flatMap(s => [-1, 1].map(k => block('rubber', 0.046, 0.046, 0.035, 0.014, [s * 0.144, -0.0015, k * 0.119], { s: 0.004 }))), [-1, 1].map(s => box('plastic_black', [0.016, 0.014, 0.04], [s * 0.075, 0.008, 0.153], { tile: 0.2 })), box('plastic_black', [0.166, 0.016, 0.016], [0, 0.007, 0.178], { tile: 0.2 })],
    above: (y, top) => [[-1, 1].flatMap(s => [-1, 1].map(k => block('rubber', 0.046, 0.046, 0.026, 0.014, [s * 0.144, y + 0.0015, k * 0.119], { s: 0.004 }))), range(0, 3).map(i => box('case_black', [0.15, 0.002, 0.012], [0, top, -0.03 + i * 0.026], { tile: 0.2 })), box('plastic_yellow', [0.05, 0.0012, 0.02], [0.08, top, 0.085], thin)],
    kilos: 3.6, draws: 40, ports: [mains([-0.16, 0.017, -0.05]), usb([-0.16, 0.017, 0], { count: 2, step: [0, 0, 0.026], facing: 'left' }), { type: 'data_serial', at: [0.05, 0.017, -0.135], facing: 'back' }, lan([-0.02, 0.017, -0.135])],
  })
  // Its lid goes all the way round, so it can also lie on a lap as a tablet or stand up like a tent
  laptop('fold', {
    w: 0.296, d: 0.208, high: 0.0088, lid: 0.0052, r: 0.012, body: 'aluminium_gold', keys: ['keys_note_white', 0.262, 0.1, -0.034], by: 'pad', badge: 0.034, screen: ['desktop_silk', 0.2848, 0.178, [2880, 1800], 0.02], turn: -358, open: 0.32,
    extra: [-1, 1].map(s => tube('chrome', 0.004, 0.034, [s * 0.1 - 0.017, 0.0088, -0.1], { turn: [0, 0, -90], sides: 10, ...thin })), kilos: 1.3, draws: 16, ports: [mains([-0.148, 0.0048, -0.08]), usbC([-0.148, 0.0048, -0.055], 'left', { count: 2, step: [0, 0, 0.018] }), jack([0.148, 0.0048, -0.06])],
  })
}
