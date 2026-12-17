// Tunes for the instruments of the world kit, and the chords in them. Runs in any JS host.
// A tune is { tempo, meter, chords: [[name, beats]], melody: [[note, beats]] }. Notes are MIDI numbers, where 60 is middle C and
// null is a rest. Everyone can play every tune, so a piano and a guitar given the same one play together
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const TONES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], dim: [0, 3, 6] }
export const chordOf = name => {
  const [, letter, sign, kind] = /^([A-G])([#b]?)(.*)$/.exec(name) ?? []
  if (!TONES[kind]) throw new Error(`no chord called ${name}`)
  const root = (STEPS[letter] + ({ '#': 1, b: 11 }[sign] ?? 0)) % 12
  return { name, root, kind, tones: TONES[kind].map(n => n + root) }
}

export const TUNES = {
  ballad: { tempo: 84, meter: 4, chords: [['C', 4], ['G', 4], ['Am', 4], ['F', 4]] },
  folk: { tempo: 108, meter: 4, chords: [['G', 4], ['D', 4], ['Em', 4], ['C', 4], ['G', 4], ['D', 4], ['C', 4], ['G', 4]] },
  waltz: { tempo: 132, meter: 3, chords: [['Am', 3], ['Dm', 3], ['E', 3], ['Am', 3], ['F', 3], ['Dm', 3], ['E7', 3], ['Am', 3]] },
  blues: { tempo: 100, meter: 4, chords: [['A7', 16], ['D7', 8], ['A7', 8], ['E7', 4], ['D7', 4], ['A7', 8]] },
  // Beethoven, 1824
  ode: {
    tempo: 112, meter: 4, chords: [['C', 4], ['G', 4], ['C', 4], ['G', 4], ['C', 4], ['G', 4], ['C', 4], ['G', 2], ['C', 2]],
    melody: [[76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [76, 1.5], [74, 0.5], [74, 2], [76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [74, 1.5], [72, 0.5], [72, 2]],
  },
}
// A tune by name, or one of your own
export const tuneOf = tune => (typeof tune === 'string' ? TUNES[tune] : tune)

// A list of [what, beats] laid out in time, as { what, at, long }
export const laidOut = list => {
  let at = 0
  return list.map(([what, long]) => {
    at += long
    return { what, at: at - long, long }
  })
}
export const beatsOf = tune => tune.chords.reduce((sum, [, beats]) => sum + beats, 0)

// What is going on at a beat of a list of events that goes round after so many beats: the event that came last, the one that
// comes next, and the beats since and until
export const around = (events, beat, whole) => {
  const b = ((beat % whole) + whole) % whole, i = events.findLastIndex(e => e.at <= b + 1e-9), now = events.at(i), next = events[(i + 1) % events.length]
  return { now, next, since: (b - now.at + whole) % whole, until: (next.at - b + whole) % whole || whole }
}

// ---- The guitar. Frets from the lowest string to the highest, with x for a string that stays quiet
const SHAPES = { C: 'x32010', D: 'xx0232', E: '022100', F: '133211', G: '320003', A: 'x02220', Am: 'x02210', Dm: 'xx0231', Em: '022000', A7: 'x02020', D7: 'xx0212', E7: '020100', G7: '320001', C7: 'x32310', B7: 'x21202', Cmaj7: 'x32000', Am7: 'x02010', Em7: '020000', Dm7: 'xx0211' }
// Any other chord is one of these, moved up the neck with a finger laid across it
const BARRED = { '': [[0, 2, 2, 1, 0, 0], [null, 0, 2, 2, 2, 0]], m: [[0, 2, 2, 0, 0, 0], [null, 0, 2, 2, 1, 0]], 7: [[0, 2, 0, 1, 0, 0], [null, 0, 2, 0, 2, 0]], m7: [[0, 2, 0, 0, 0, 0], [null, 0, 2, 0, 1, 0]], maj7: [[0, 2, 1, 1, 0, 0], [null, 0, 2, 1, 2, 0]], sus4: [[0, 2, 2, 2, 0, 0], [null, 0, 2, 2, 3, 0]], dim: [[0, 1, 2, 0, null, null], [null, 0, 1, 2, 1, null]] }
export const shapeOf = name => {
  if (SHAPES[name]) return [...SHAPES[name]].map(c => (c === 'x' ? null : Number(c)))
  const { root, kind } = chordOf(name), [low, high] = [(root + 8) % 12 || 12, (root + 3) % 12 || 12], [shape, up] = low <= high ? [BARRED[kind][0], low] : [BARRED[kind][1], high]
  return shape.map(f => (f === null ? null : f + up))
}
