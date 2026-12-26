// A room where somebody collects computers: one from each time along the wall, the pretty ones in the middle, and parts of
// others on a bench. All of it is plugged in, and whatever is on a screen can be changed
import { range } from '../pixels.mjs'
import { box, panel, room, ground } from '../prop-lib.mjs'
import { spotsOf } from '../../scripts/lib/computers.js'

const TOP = 0.762
export const computerRoom = ({ put, lamp, glow }) => {
  const on = (prop, id, x, z, turn = 0, y = TOP) => ({ ...put(prop, x, z, turn, y), id }), flat = (prop, x, y, z, turn = 0) => ({ prop, at: [x, y, z], turn: [-90, turn, 0] })
  // Two sockets in a wall, and a lead with four from one of them
  const power = (n, wall, lead) => [{ ...put('socket_wall', ...wall, 0.32), id: `socket_${n}` }, { ...put('extension_lead', ...lead), id: `lead_${n}` }], plugged = (n, ...ids) => [{ from: `socket_${n}.power_ac_1`, to: `lead_${n}.power_ac_1` }, ...ids.map(id => ({ from: `${id.startsWith('+') ? `socket_${n}` : `lead_${n}`}.power_ac`, to: `${id.replace('+', '')}.power_ac` }))]
  const usb = (id, ...hosts) => hosts.map(to => ({ from: `${id}.data_usb`, to: `${to}.data_usb` }))
  return {
    computer_room: {
      title: 'Computer room', eye: [0.35, 1.95, 2.8], look: [0.12, 0.72, -1.6], fov: 76,
      key: { from: [0.4, 0.9, 0.7], color: '#fdf5d9', power: 0.8 }, ambient: '#d9c9f5', fill: 0.36, lamps: [lamp([-2, 2.4, 0.2], '#fdf5d9', 0.7, 2.8), lamp([1.6, 2.4, -0.4], '#fdf5d9', 0.7, 2.8), lamp([1.6, 1.2, -2.5], '#a98ae6', 0.9, 1.2)],
      sprites: [glow('glow_warm', [-3.2, 1.5, -2.3], 1.2, 0.3)],
      parts: [
        room(7.6, 2.8, 5.8, { floor: 'laminate_oak', wall: 'paint_white', ceiling: 'plaster', floorTile: 1.4 }), panel('paint_navy', [7.6, 2.8], [0, 0, -2.895], { tile: 1, shadow: false }), box('wood_oak', [7.6, 0.1, 0.03], [0, 0, -2.88]), ground('carpet_ornate', 2.9, 1.9, [-0.5, 0.01, 0.5]), panel('poster', [0.6, 0.85], [-3.2, 1.4, -2.88]),
        // A shelf over the desks, for boxes and discs
        box('laminate_oak', [3.2, 0.03, 0.24], [-0.7, 1.62, -2.77], { tile: 0.9 }), range(0, 4).map(i => box('case_black', [0.02, 0.12, 0.2], [-2.1 + i * 0.93, 1.5, -2.79], { tile: 0.2 })),
      ].flat(9),
      props: [
        // 1999, with a base unit under its monitor
        put('desk', -2.75, -2.45), ...spotsOf('desktop', 'retro', { at: [-2.85, TOP, -2.55] }), on('monitor_crt_17', 'crt_small', -2.85, -2.53, 0, TOP + 0.165), on('keyboard_beige', 'retro_keys', -2.9, -2.19), on('mouse_beige', 'retro_mouse', -2.53, -2.17, -8), put('chair_office', -2.7, -1.5, 200), put('mug', -2.2, -2.25, 40, TOP),
        // 2003, with its side off as somebody is at work on it
        put('desk', -1.05, -2.45), ...spotsOf('beige_open', 'open', { at: [-0.5, TOP, -2.5], turn: [0, 62, 0] }), on('monitor_crt_20', 'crt_large', -1.3, -2.5), on('keyboard_beige', 'open_keys', -1.35, -2.17), on('mouse_beige', 'open_mouse', -1.0, -2.16, -8), put('chair_office', -1.05, -1.45, 165),
        { prop: 'flash_drive_256mb', id: 'stick_old' }, put('cdr_tub_50', -1.75, -2.6, 0, TOP), { ...put('cdr_case', -1.72, -2.22, 20, TOP), id: 'cd', play: { open: { lid: 1 } } }, { prop: 'disc_cdr', id: 'cd_disc', in: 'cd.disc_1' },
        // Now, in glass and lights
        put('desk', 1.1, -2.45), ...spotsOf('gaming', 'game', { at: [1.6, TOP, -2.46], turn: [0, 56, 0] }), on('monitor_gaming_27', 'wide', 0.95, -2.55), on('keyboard_gaming', 'game_keys', 0.9, -2.2), on('mouse_gaming', 'game_mouse', 1.27, -2.18, -5), put('chair_office', 0.95, -1.5, 190), { prop: 'flash_drive_64gb', id: 'stick_new' },
        // By the left wall, a server on the floor and a dark tower with a window
        put('desk', -3.4, -0.4, 90), ...spotsOf('modded', 'mod', { at: [-3.45, TOP, -0.95], turn: [0, 146, 0] }), on('monitor_ips_22', 'ips', -3.5, -0.3, 90), on('keyboard_slim_black', 'mod_keys', -3.2, -0.3, 90), on('mouse_slim_black', 'mod_mouse', -3.2, -0.56, 90), ...spotsOf('server', 'server', { at: [-3.3, 0, 0.75], turn: [0, 90, 0] }),
        // The bench: two old friends at the back of it, and parts at the front
        put('table_trestle', 3.25, -0.6, -90), on('desktop_slim', 'slim', 3.42, -1.2, -90), on('monitor_lcd_15', 'lcd_small', 3.42, -1.2, -90, TOP + 0.1), on('monitor_lcd_19', 'lcd', 3.42, -0.35, -90), { ...put('tower_office', 3.4, 0.75, -90), id: 'office' }, on('keyboard_beige', 'slim_keys', 3.08, -1.2, -90),
        flat('motherboard_green', 3.12, TOP, -0.2, -80), put('processor', 2.95, -0.68, 30, TOP), flat('memory_green', 3.1, TOP, -0.72, 20), put('drive_hdd_35', 3.35, 0.1, -60, TOP), put('drive_ssd_25', 3.0, -0.86, -110, TOP), put('drive_nvme', 2.94, -0.6, 70, TOP), flat('graphics_passive', 2.95, TOP, 0.02, -70), put('cooler_stock', 3.45, 0.02, 0, TOP), put('psu_300', 2.95, 0.75, 200),
        // In the middle of the room, where everyone can see them
        put('table_dining', -0.5, 0.5, 0, 0, 1), on('aio_slim_coral', 'coral', 0.0, 0.42, 14, 0.77), on('aio_bubble_teal', 'bubble', -0.98, 0.36, 22, 0.77), on('aio_arm', 'arm', -0.5, 0.36, 10, 0.77), on('mini_silver', 'mini', 0.2, 0.72, 10, 0.77), on('keyboard_slim_white', 'coral_keys', -0.12, 0.7, 12, 0.77), on('mouse_slim_white', 'coral_mouse', 0.08, 0.74, 10, 0.77),
        put('tower_lattice', 1.3, 0.15, -28), { ...put('person_flannel', 2.12, -0.75, 80), play: { action: 'hands_on_hips', look: [3.3, 0.95, -0.5] } },
        // On the shelf
        ...[['blister_flash_128mb', -2.1], ['blister_flash_512mb', -1.96], ['cdr_pack_10', -1.75], ['dvdr_pack_5', -1.55], ['dvdr_tub_25', -1.35], ['blister_flash_64gb', -1.12], ['blister_cat7_3m', -0.96], ['bag_cat5_beige_3m', -0.78], ['cdr_tub_50', -0.5], ['mini_cube', -0.1], ['mini_graphite', 0.25], ['drive_dvd', 0.5]].map(([prop, x]) => put(prop, x, -2.77, 0, 1.65)),
        ...power('retro', [-2, -2.9, 0], [-2.2, -2.7, 0]), ...power('game', [0.2, -2.9, 0], [0.45, -2.7, 0]), ...power('left', [-3.8, 0.35, 90], [-3.6, -0.2, 90]), ...power('bench', [3.8, 0.3, -90], [3.55, -0.1, 90]), ...power('table', [-3.8, 1.5, 90], [-0.5, 0.75, 0]),
      ].map(s => ({ at: [0, 0, 0], ...s })),
      cables: [
        ...plugged('retro', 'retro_psu', 'crt_small', 'open_psu', 'crt_large'), ...plugged('game', 'game_psu', 'wide'), ...plugged('left', 'mod_psu', 'ips', 'server_psu', 'server_psu_2'), ...plugged('bench', 'slim', 'lcd_small', 'office', 'lcd'), { from: 'socket_table.power_ac_1', to: 'lead_table.power_ac_1', long: 5 }, ...['coral', 'bubble', 'arm', 'mini'].map(id => ({ from: 'lead_table.power_ac', to: `${id}.power_ac` })),
        { from: 'retro_graphics.data_analogue_display', to: 'crt_small.data_analogue_display' }, { from: 'open_graphics.data_analogue_display', to: 'crt_large.data_analogue_display' }, { id: 'picture', from: 'game_graphics.data_digital_display_1', to: 'wide.data_digital_display_1' }, { from: 'mod_graphics.data_digital_display_1', to: 'ips.data_digital_display_2' }, { from: 'slim.data_analogue_display', to: 'lcd_small.data_analogue_display' }, { from: 'office.data_digital_display', to: 'lcd.data_digital_display' },
        ...usb('retro_board', 'retro_keys', 'retro_mouse'), ...usb('open_board', 'open_keys'), { from: 'stick_old.data_usb', to: 'open_board.data_usb' }, ...usb('game_board', 'game_keys', 'game_mouse'), { from: 'stick_new.data_usb', to: 'game.data_usb' }, ...usb('mod_board', 'mod_keys', 'mod_mouse'), ...usb('slim', 'slim_keys'), ...usb('coral', 'coral_keys', 'coral_mouse'),
      ],
    },
  }
}
