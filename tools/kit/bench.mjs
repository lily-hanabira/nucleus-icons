// What is on the hooks at the back of a computer shop: drivers loose, in a case and behind blisters, a can of air, and the small
// things without which no computer gets built
import { range } from '../pixels.mjs'
import { box, lathe, panel, tube } from '../prop-lib.mjs'
import { hooks, packs } from './blisters.mjs'
import { put, thin } from './computers.mjs'

const fine = { tile: 0.1 }, TAU = Math.PI * 2, flat = list => [list].flat(9).filter(Boolean)

export function bench({ kind, prop, rigged, props }) {
  kind('bench')
  const make = (name, shapes, more) => {
    prop(name, shapes)
    Object.assign(props[name], { grips: 0.5, ...more })
  }
  // ---- A driver lies along z with its tip to the back. The colour of the handle says what it turns
  const TIPS = { ph1: ['plastic_red', 0.0028, 0.075], ph2: ['plastic_red', 0.0036, 0.1], slot_3: ['plastic_blue', 0.0024, 0.075], slot_6: ['plastic_blue', 0.0036, 0.12], torx_t8: ['plastic_green', 0.0028, 0.07], hex_4: ['plastic_yellow', 0.0034, 0.08] }
  const tip = (kind, r, y) => {
    if (kind.startsWith('slot')) return box('case_steel', [r * 2.4, 0.008, r * 0.5], [0, y - 0.002, 0], { ...thin, taper: [1, 0.6] })
    if (kind.startsWith('ph')) return tube('case_steel', r, 0.006, [0, y, 0], { top: r * 0.25, sides: 4, ...thin })
    return tube('case_steel', r * 0.86, 0.006, [0, y, 0], { sides: 6, ...thin })
  }
  const driver = kind => {
    const [tone, r, long] = TIPS[kind], k = r > 0.003 ? 1 : 0.82, scaled = list => list.map(([a, b]) => [a * k, b * k])
    return put([lathe(tone, scaled([[0.006, 0], [0.0125, 0.004], [0.014, 0.02], [0.0115, 0.05], [0.0135, 0.07], [0.0085, 0.082], [0.011, 0.088], [0.007, 0.094]]), [0, 0, 0], { sides: 6, ...fine }), lathe('rubber', scaled([[0.0138, 0.022], [0.0122, 0.046], [0.0128, 0.056]]), [0, 0, 0], { sides: 8, open: 'both', ...fine }), tube('chrome', r, long, [0, 0.094 * k, 0], { sides: 8, ...thin }), tip(kind, r, 0.094 * k + long)], [0, 0.0135 * k, (0.094 * k + long) / 2], [-90, 0, 0])
  }
  for (const kind of Object.keys(TIPS)) make(`screwdriver_${kind}`, driver(kind), { kilos: 0.05 + TIPS[kind][2] * 0.3 })
  // As thin as a pencil, with a cap that turns under a finger
  const small = tone => put([tube('case_silver', 0.0038, 0.07, [0, 0, 0], { sides: 10, ...thin }), tube(tone, 0.0046, 0.018, [0, 0.004, 0], { sides: 10, ...thin }), tube('case_steel', 0.0048, 0.005, [0, -0.006, 0], { sides: 10, ...thin }), tube('chrome', 0.0014, 0.032, [0, 0.07, 0], { sides: 6, ...thin })], [0, 0.0048, 0.048], [-90, 0, 0])
  const SMALL = ['plastic_red', 'plastic_yellow', 'plastic_green', 'plastic_blue', 'plastic_white', 'plastic_black']
  make('screwdriver_small', small('plastic_red'), { kilos: 0.018 })

  // ---- The good set, in a case that opens: one handle, and a bit for every screw there is
  {
    const w = 0.2, d = 0.13, bit = (x, z, i) => put([tube('case_steel', 0.0022, 0.02, [0, 0, 0], { sides: 6, ...thin }), tube(SMALL[i % 6], 0.0026, 0.003, [0, 0.004, 0], { sides: 6, ...thin })], [x, 0.0135, z], [-90, 0, 0])
    const shell = [
      box('case_black', [w, 0.012, d], [0, 0, 0], { tile: 0.3 }), box('rubber', [w - 0.012, 0.003, d - 0.012], [0, 0.0095, 0], { tile: 0.2 }), range(0, 24).map(i => bit(-0.085 + (i % 12) * 0.0122, i < 12 ? -0.03 : 0.002, i)),
      put([tube('aluminium_silver', 0.007, 0.09, [0, 0, 0], { sides: 12, ...fine }), tube('plastic_red', 0.0072, 0.01, [0, 0.07, 0], { sides: 12, ...thin }), tube('chrome', 0.003, 0.03, [0, 0.09, 0], { sides: 6, ...thin })], [-0.08, 0.0165, 0.04], [0, 0, -90]), box('case_steel', [0.06, 0.002, 0.008], [0.06, 0.0125, 0.03], thin), box('case_steel', [0.012, 0.002, 0.05], [0.085, 0.0125, 0.0], thin),
    ]
    const lid = [box('case_black', [w, 0.0015, d], [0, 0.0255, 0], { tile: 0.3 }), [-1, 1].map(s => [box('case_black', [0.003, 0.013, d], [s * (w / 2 - 0.0015), 0.0125, 0], fine), box('case_black', [w, 0.013, 0.003], [0, 0.0125, s * (d / 2 - 0.0015)], fine)]), put(panel('label_toolkit', [0.12, 0.06], [0, -0.03, 0], { shadow: false }), [0, 0.0273, 0.005], [-90, 0, 0]), box('plastic_red', [0.03, 0.01, 0.004], [0, 0.009, d / 2 + 0.001], thin), put(panel('rubber', [w - 0.006, d - 0.006], [0, 0, 0], { shadow: false, tile: 0.2 }), [0, 0.0252, -d / 2 + 0.003], [90, 0, 0])]
    rigged('screwdriver_set', { kind: 'hinged', hinges: { lid: { at: [0, 0.0125, -d / 2], axis: 'pitch', turn: -128 } } }, [...flat(shell), ...flat(lid).map(p => ({ ...p, bone: 'lid' }))])
    Object.assign(props.screwdriver_set, { kilos: 0.48, grips: 0.5 })
  }
  // ---- Air in a can, with a red straw, held upright or it spits
  make('duster_air', [
    lathe('chrome', [[0.029, 0], [0.0325, 0.003], [0.0325, 0.006]], [0, 0, 0], { sides: 20, ...fine }), lathe('label_duster', [[0.0325, 0], [0.0325, 0.15]], [0, 0.006, 0], { sides: 24, open: 'both' }), lathe('chrome', [[0.0325, 0], [0.033, 0.003], [0.026, 0.016], [0.014, 0.022], [0.014, 0.026]], [0, 0.156, 0], { sides: 20, ...fine }),
    tube('plastic_black', 0.0105, 0.02, [0, 0.18, 0], { sides: 12, ...thin }), box('plastic_black', [0.016, 0.016, 0.034], [0, 0.194, 0.004], fine), put(box('plastic_red', [0.013, 0.044, 0.006], [0, -0.044, 0], fine), [0, 0.206, -0.016], [14, 0, 0]), tube('plastic_red', 0.0015, 0.1, [0, 0.203, 0.02], { turn: [90, 0, 0], sides: 6, ...thin }),
  ], { kilos: 0.42 })
  make('spray_screen', [
    lathe('plastic_clear', [[0.024, 0], [0.026, 0.003]], [0, 0, 0], { sides: 16, ...thin }), lathe('label_spray', [[0.026, 0], [0.026, 0.1]], [0, 0.003, 0], { sides: 20, open: 'both' }), lathe('plastic_clear', [[0.026, 0], [0.024, 0.01], [0.012, 0.02], [0.012, 0.028]], [0, 0.103, 0], { sides: 16, ...fine }), tube('plastic_white', 0.0135, 0.016, [0, 0.126, 0], { sides: 12, ...thin }),
    box('plastic_white', [0.018, 0.02, 0.046], [0, 0.14, 0.006], { ...fine, taper: [0.9, 0.8] }), put(box('plastic_blue', [0.01, 0.034, 0.006], [0, -0.034, 0], thin), [0, 0.146, 0.026], [-22, 0, 0]),
  ], { kilos: 0.24 })
  make('wipes_screen', [tube('plastic_white', 0.038, 0.002, [0, 0, 0], { sides: 20, ...thin }), lathe('label_wipes', [[0.039, 0], [0.039, 0.13]], [0, 0.002, 0], { sides: 24, open: 'both' }), lathe('plastic_white', [[0.0405, 0], [0.0405, 0.018], [0.037, 0.022], [0, 0.022]], [0, 0.13, 0], { sides: 24, ...fine }), tube('plastic_blue', 0.017, 0.003, [0, 0.152, 0.008], { sides: 14, ...thin }), box('paper', [0.02, 0.03, 0.002], [0, 0.15, -0.01], { turn: [12, 0, 8], shadow: false })], { kilos: 0.31 })
  // ---- Small things
  const paste = put([tube('plastic_white', 0.0062, 0.06, [0, 0, 0], { sides: 12, ...thin }), tube('plastic_red', 0.0064, 0.026, [0, 0.02, 0], { sides: 12, ...thin }), tube('plastic_white', 0.0022, 0.012, [0, 0.06, 0], { top: 0.0012, sides: 8, ...thin }), tube('plastic_blue', 0.0034, 0.01, [0, 0.063, 0], { sides: 8, ...thin }), box('plastic_white', [0.024, 0.002, 0.012], [0, 0, 0], thin), tube('plastic_white', 0.003, 0.026, [0, -0.026, 0], { sides: 8, ...thin }), tube('plastic_white', 0.0085, 0.002, [0, -0.028, 0], { sides: 10, ...thin })], [0, 0.0085, 0.022], [-90, 0, 0])
  make('paste_thermal', paste, { kilos: 0.012 })
  const loop = (r, t, texture, at) => lathe(texture, range(0, 7).map(k => [r + Math.cos((k / 6) * TAU) * t, Math.sin((k / 6) * TAU) * t]), at, { sides: 18, open: 'both', ...fine })
  const strap = [lathe('cotton_blue', [[0.03, 0], [0.03, 0.016]], [0, 0, 0], { sides: 20, open: 'both', double: true, ...fine }), box('plastic_black', [0.02, 0.018, 0.006], [0, 0, 0.0315], thin), range(0, 4).map(i => loop(0.013, 0.0014, 'plastic_yellow', [0.004 * i - 0.006, 0.002 + i * 0.0028, 0.048])), box('case_steel', [0.008, 0.006, 0.026], [0.024, 0.004, 0.056], thin)]
  make('strap_antistatic', strap, { kilos: 0.03 })
  // Two arms that meet at the back and bend in again at the tip
  const tweezers = [-1, 1].map(s => [put(box('case_steel', [0.007, 0.0012, 0.062], [0, 0, -0.031], thin), [0, 0.005 + s * 0.001, 0.055], [s * 3, 0, 0]), put(box('case_steel', [0.0032, 0.0012, 0.052], [0, 0, -0.026], thin), [0, 0.005 + s * 0.0042, -0.007], [-s * 4, 0, 0])])
  make('tweezers', tweezers, { kilos: 0.018 })
  const ties = range(0, 18).map(i => [['plastic_black', 'plastic_white', 'plastic_blue'][i % 3], -0.017 + (i % 9) * 0.0042, Math.floor(i / 9) * 0.0032]).map(([tone, x, y]) => [box(tone, [0.0036, 0.0012, 0.13], [x, y + 0.001, 0], thin), box(tone, [0.004, 0.003, 0.0052], [x, y, -0.064], thin)])
  make('ties_cable', ties, { kilos: 0.03 })

  // ---- Behind blisters, hung by the hole. What is long stands on its tip in there
  const pack = packs(make), hung = (parts, y, turn = 180) => put(put(parts, [0, 0, 0.002], [90, 0, 0]), [0, y, 0], [0, 0, turn])
  for (const [kind, long] of [['ph2', 0.21], ['slot_6', 0.23], ['torx_t8', 0.16]]) pack(`blister_screwdriver_${kind}`, `card_driver_${kind}`, [0.09, 0.28], [0.042, long, 0.03, 0.014], hung(driver(kind), 0.014 + long / 2), 0.1)
  pack('blister_screwdrivers_small', 'card_drivers_small', [0.15, 0.2], [0.12, 0.118, 0.014, 0.034], SMALL.map((tone, i) => put(hung(small(tone), 0.092), [-0.045 + i * 0.018, 0, 0])), 0.14)
  pack('blister_paste_thermal', 'card_paste', [0.09, 0.18], [0.036, 0.108, 0.022, 0.028], hung(paste, 0.082), 0.03)
  pack('blister_strap', 'card_strap', [0.115, 0.153], [0.08, 0.1, 0.026, 0.012], put(strap, [0, 0.074, 0.004], [90, 0, 0]), 0.05)
  pack('blister_tweezers', 'card_tweezers', [0.09, 0.18], [0.03, 0.122, 0.014, 0.018], hung(tweezers, 0.078), 0.035)
  pack('bag_ties', 'card_ties', [0.09, 0.18], [0.05, 0.136, 0.012, 0.008], hung(ties, 0.075, 0), 0.045)
  for (const name of ['black', 'colour']) pack(`blister_ink_${name}`, `card_ink_${name}`, [0.115, 0.153], [0.062, 0.06, 0.036, 0.03], put(props[`ink_${name}`].parts, [0, 0.037, 0.018], [0, 90, 0]), 0.07)
  pack('blister_hub', 'card_hub', [0.14, 0.187], [0.118, 0.046, 0.022, 0.052], put(props.hub_usb.parts, [0, 0.075, 0.004], [90, 0, 0]), 0.1)
  pack('blister_webcam', 'card_webcam', [0.14, 0.187], [0.104, 0.07, 0.05, 0.04], put(props.webcam_bar.parts, [0, 0.044, 0.032]), 0.2)
  for (const [name, card] of [['mouse_gaming', 'mouse'], ['mouse_beige', 'mouse_beige']]) pack(`blister_${card}`, `card_${card}`, [0.14, 0.21], [0.08, 0.126, 0.046, 0.034], put(props[name].parts, [0, 0.097, 0.002], [90, 0, 0]), 0.14)
  pack('blister_headset', 'card_headset', [0.22, 0.29], [0.205, 0.19, 0.07, 0.012], put(props.headset_office.parts.filter(p => p.texture !== 'rubber' && p.at[2] < 0.06), [0, 0.016, 0.035]), 0.22)

  // ---- The walls they hang on
  const board = hooks(prop, props), drivers = ['blister_screwdriver_ph2', 'blister_screwdriver_slot_6', 'blister_screwdriver_torx_t8'], old = [...drivers, 'bag_ties']
  board('board_tools', [[1.78, [...old, ...old], 0.28], [1.5, ['blister_screwdrivers_small', 'blister_strap', 'blister_tweezers', 'blister_screwdrivers_small', 'blister_strap', 'blister_tweezers', 'blister_screwdrivers_small'], 0.2], [1.26, ['blister_paste_thermal', 'bag_ties', 'blister_tweezers', 'blister_paste_thermal', 'bag_ties', 'blister_strap', 'blister_paste_thermal', 'bag_ties'], 0.2], [1.02, ['blister_ink_black', 'blister_ink_colour', 'blister_mouse_beige', 'blister_ink_black', 'blister_ink_colour', 'blister_mouse_beige', 'blister_ink_black'], 0.21], [0.66, ['blister_headset', 'blister_mouse_beige', 'blister_headset', 'blister_screwdrivers_small', 'blister_headset'], 0.28]])
  board('board_accessories', [[1.84, ['blister_webcam', 'blister_hub', 'blister_mouse', 'blister_webcam', 'blister_hub', 'blister_mouse'], 0.21], [1.62, ['blister_flash_16gb', 'blister_flash_64gb', 'blister_flash_256gb', 'blister_paste_thermal', 'blister_flash_16gb', 'blister_flash_64gb', 'blister_flash_256gb', 'blister_paste_thermal', 'blister_flash_64gb'], 0.12], [1.28, ['blister_headset', 'blister_cat7_1m', 'blister_headset', 'blister_cat7_3m', 'blister_cat7_5m'], 0.28], [1.04, ['blister_ink_black', 'blister_ink_colour', 'blister_strap', 'blister_ink_colour', 'blister_tweezers', 'blister_ink_black', 'blister_strap'], 0.17], [0.68, [...drivers, 'blister_screwdrivers_small', ...drivers, 'bag_ties'], 0.28]])
}
