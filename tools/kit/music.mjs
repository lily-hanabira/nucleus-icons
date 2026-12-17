// A room to play in: a grand piano, an old upright, guitars on their stands, and people at them
import { box, panel, each, room, ground } from '../prop-lib.mjs'

export const musicRoom = ({ put, lamp, glow }) => ({
  music_room: {
    title: 'Music room', eye: [2.7, 1.7, 4.1], look: [-0.35, 0.85, -0.9], fov: 64,
    key: { from: [-0.5, 0.8, 0.7], color: '#fdf5d9', power: 0.85 }, ambient: '#d9c9f5', fill: 0.36, lamps: [lamp([-3.05, 1.5, -2.25], '#fbe08a', 1.2, 1.5), lamp([0.2, 2.5, 0.4], '#fdf5d9', 0.8, 3), lamp([3, 1.6, -2.2], '#fbe08a', 0.7, 1.3)],
    sprites: [glow('glow_warm', [-3.05, 1.5, -2.1], 1.4, 0.4)],
    parts: [
      room(7, 2.9, 5.6, { floor: 'parquet_herringbone', wall: 'paint_cream', ceiling: 'plaster', floorTile: 1.4 }), box('wood_walnut', [7, 0.12, 0.03], [0, 0, -2.78]), each([-3.48, 3.48], x => box('wood_walnut', [0.03, 0.12, 5.6], [x, 0, 0])),
      ground('carpet_ornate', 3.1, 2.3, [-1.1, 0.01, 0.1]), panel('painting_landscape', [1, 0.72], [-1.4, 1.75, -2.76]), panel('poster', [0.6, 0.85], [0.1, 1.6, -2.76]),
    ].flat(9),
    props: [
      { ...put('piano_grand_digital', -1.5, -0.75, 35), id: 'grand', player: { prop: 'person_dress', mood: 'happy', tune: 'waltz' }, stool: 'piano_bench' },
      { ...put('person_flannel', 0.95, 0.45, 10), playing: { prop: 'guitar_dreadnought', way: 'lap', act: 'pick', tune: 'folk' }, stool: 'piano_stool', play: { mood: 'happy' } },
      { ...put('person_tshirt', 2.25, -1.15, -20), playing: { prop: 'guitar_electric_double', id: 'guitar', act: 'strum', tune: 'blues' } },
      put('piano_upright_parlour', 1.1, -2.42), put('piano_stool', 1.1, -1.75), { ...put('guitar_amplifier', 2.95, -2.35, -12), id: 'amp' }, put('guitar_stand', 2.75, 0.5, -70), put('guitar_electric_carved', 2.75, 0.5, -70, 0.15), put('guitar_stand', -2.9, 1.15, 70), put('guitar_classical', -2.9, 1.15, 70, 0.15),
      { ...put('lamp_floor', -3.05, -2.35), id: 'lamp' }, put('plant_monstera', -2.2, -2.3),
      { ...put('socket_wall', 2.35, -2.8, 0, 0.32), id: 'socket' }, { ...put('socket_wall', -3.5, -1.5, 90, 0.32), id: 'socket_left' },
    ],
    cables: [
      { from: 'guitar.audio_line', to: 'amp.audio_line', long: 3 }, { from: 'socket.power_ac', to: 'amp.power_ac' }, { from: 'socket_left.power_ac', to: 'grand.power_ac', long: 3 }, { from: 'socket_left.power_ac', to: 'lamp.power_ac' },
    ],
  },
})
