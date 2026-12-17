// A room full of wires: a cabinet of servers on a patch panel, a switch that everything hangs on, and a desk
import { range } from '../pixels.mjs'
import { box, panel, room } from '../prop-lib.mjs'

const servers = [12, 13, 14, 15], stores = [4, 6, 8], rack = (unit, prop, id) => ({ prop, id, in: `rack.rack_unit_${unit}` })
// A lead from each machine to the back of the panel, and a short one from the front of it to the switch
const wired = [...servers.map(n => `server_${n}`), ...stores.map(n => `store_${n}`)]
export const networkRoom = ({ put, lamp }) => ({
  network_room: {
    title: 'Network room', eye: [1.35, 1.6, 2.5], look: [-0.75, 0.88, -0.9], fov: 58,
    key: { from: [0.5, 0.9, 0.6], color: '#ffffff', power: 0.8 }, ambient: '#d6eefc', fill: 0.42, lamps: [lamp([-1.2, 2.5, 0.8], '#d6eefc', 0.8, 2.6), lamp([1.4, 2.5, -0.6], '#fdf5d9', 0.8, 2.6)],
    sprites: [],
    parts: [room(5.6, 2.8, 4.6, { floor: 'vinyl_plank', wall: 'paint_white', ceiling: 'plaster', floorTile: 1.4 }), box('plastic_grey', [5.6, 0.1, 0.02], [0, 0, -2.29], { tile: 0.5 }), panel('poster', [0.6, 0.85], [1.9, 1.4, -2.28])].flat(9),
    props: [
      { ...put('rack_cabinet', -1.25, -1.2, 12), id: 'rack' }, rack(1, 'rack_power', 'power'), rack(21, 'rack_patch_panel', 'panel'), rack(22, 'network_switch', 'switch'), rack(24, 'rack_shelf', 'shelf'),
      ...stores.map(n => rack(n, 'rack_storage', `store_${n}`)), ...servers.map(n => rack(n, 'rack_server', `server_${n}`)), ...[2, 3, 10, 11].map(n => rack(n, 'rack_blank', `blank_${n}`)),
      // Two drives are out, and are on the table
      ...stores.flatMap(n => range(1, 13).filter(i => n !== 8 || ![6, 11].includes(i)).map(i => ({ prop: 'drive_disk', id: `disk_${n}_${i}`, in: `store_${n}.drive_35_${i}` }))), ...servers.flatMap(n => range(1, 7).map(i => ({ prop: 'drive_solid', id: `drive_${n}_${i}`, in: `server_${n}.drive_25_${i}` }))),
      put('table_trestle', 0.75, -1.8, 0, 0, 0.85), { ...put('network_router', 0.15, -1.75, 180, 0.646), id: 'router' }, { ...put('computer', 1.05, -1.8, -14, 0.646), id: 'pc' }, put('drive_disk', 0.42, -1.6, 30, 0.646), put('drive_disk', 0.5, -1.78, -70, 0.646), put('mug', 1.45, -1.58, 0, 0.646),
      { ...put('person_flannel', -2, -0.35, 135), play: { move: 'stand', action: 'phone' } }, { ...put('extension_lead', 0.5, -1.15, 15), id: 'lead' }, { ...put('power_adaptor', 0.1, -2.05, 90), id: 'adaptor' }, put('cardboard_stack', 2.2, -1.75, -20),
      { ...put('socket_wall', -0.45, -2.3, 0, 0.32), id: 'socket' }, { ...put('socket_wall', -2.1, -2.3, 0, 0.32), id: 'socket_rack' }, { ...put('socket_network', 0.1, -2.3, 0, 0.32), id: 'wall' },
    ],
    cables: [
      { from: 'wall.data_network_1', to: 'router.data_network_1', long: 2 }, { id: 'uplink', from: 'router.data_network_2', to: 'switch.data_network_24', long: 5 }, { from: 'router.data_network_3', to: 'pc.data_network_1', long: 2 },
      ...wired.flatMap((id, i) => [{ id: `${id}_back`, from: `${id}.data_network_1`, to: `panel.data_network_${25 + i}`, long: i < 4 ? 1.35 : 1.6, through: [{ item: 'rack', at: [-0.17 + i * 0.008, 1.0, -0.37] }] }, { id: `${id}_front`, from: `panel.data_network_${i + 1}`, to: `switch.data_network_${i + 13}`, long: 0.25 }, { from: `power.power_ac_${i + 2}`, to: `${id}.power_ac_1`, long: 1 }]), { from: 'power.power_ac_9', to: 'switch.power_ac_1', long: 2 },
      { from: 'socket_rack.power_ac_1', to: 'power.power_ac_1', cable: 'mains_lead_heavy', long: 3 }, { from: 'socket.power_ac_1', to: 'lead.power_ac_1', long: 3 }, { from: 'lead.power_ac_5', to: 'pc.power_ac_1', long: 2 }, { from: 'socket.power_ac_2', to: 'adaptor.power_ac_1', long: 1 }, { from: 'adaptor.power_dc_1', to: 'router.power_dc_1', long: 2 },
    ],
  },
})
