// The time of day. Gives the sun or the moon, the sky, and which lamps burn at an hour from 0 to 24, so that the same assets
// can be seen in any light. Nothing here belongs to one place. Runs in any JS host
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t
const bytes = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), hex = list => `#${list.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const blend = (a, b, t) => hex(bytes(a).map((v, i) => mix(v, bytes(b)[i], t)))
// How high the sun is, from -1 at midnight to 1 at noon, and how dark that makes it
export const height = hour => Math.sin(((hour - 6) / 12) * Math.PI)
export const darkness = hour => clamp(0.45 - height(hour) * 3.2, 0, 1)

// What each part of the day looks like. sky is the sky it has, and everything in between is mixed from its neighbours
const DAY = [
  [0, { sky: 'skybox_night_cloudy', zenith: '#0b1030', horizon: '#26305c', fog: '#1c2444', ambient: '#6f86c8', fill: 0.15 }], [4.8, { sky: 'skybox_night_cloudy', zenith: '#101638', horizon: '#33406e', fog: '#242e54', ambient: '#7488c8', fill: 0.16 }],
  [6.2, { sky: 'skybox_dawn', zenith: '#4a5fa8', horizon: '#f2b48a', fog: '#c8a4a8', ambient: '#b0a4cc', fill: 0.34 }], [8, { sky: 'skybox_fair', zenith: '#2f86e0', horizon: '#d6eefc', fog: '#d6e4ee', ambient: '#a9d0f7', fill: 0.46 }],
  [12, { sky: 'skybox_fair', zenith: '#2f86e0', horizon: '#d6eefc', fog: '#d6eefc', ambient: '#a9d6f7', fill: 0.52 }], [16.2, { sky: 'skybox_fair', zenith: '#2f86e0', horizon: '#e6ecec', fog: '#dce6ea', ambient: '#b4cfee', fill: 0.46 }],
  [17.9, { sky: 'skybox_sunset', zenith: '#4a5fa8', horizon: '#f7a860', fog: '#d8a08c', ambient: '#c0a0c0', fill: 0.34 }], [19, { sky: 'skybox_dusk', zenith: '#232c60', horizon: '#8a6a94', fog: '#54507c', ambient: '#8488c4', fill: 0.22 }],
  [20.5, { sky: 'skybox_night_cloudy', zenith: '#0d1234', horizon: '#2a3462', fog: '#1e274a', ambient: '#6f86c8', fill: 0.16 }], [24, { sky: 'skybox_night_cloudy', zenith: '#0b1030', horizon: '#26305c', fog: '#1c2444', ambient: '#6f86c8', fill: 0.15 }],
]
export const SKIES = [...new Set(DAY.map(([, { sky }]) => sky))]
const toward = ([x, , z]) => Math.round((Math.atan2(-z, x) * 180) / Math.PI), MOON = [-0.5, 0.75, 0.4]
// The light of a place at an hour, to lay over what the place says itself
export function atHour(place, hour) {
  const i = Math.max(1, DAY.findIndex(([at]) => at > hour)), [[h0, a], [h1, b]] = [DAY[i - 1], DAY[i]], t = (hour - h0) / (h1 - h0), up = height(hour), arc = ((hour - 6) / 12) * Math.PI
  const sun = [Math.cos(arc), Math.max(0.1, up) * 0.95, 0.5], day = up > -0.02, low = clamp(1 - up * 2, 0, 1)
  const cubes = (a.sky === b.sky ? [[a.sky, 1]] : [[a.sky, 1 - t], [b.sky, t]]).filter(([, power]) => power > 0.01).map(([sky, power]) => [sky, power, toward(sky.includes('night') ? MOON : sun)])
  return {
    key: day ? { from: sun, color: blend('#fff2d0', '#ff9850', low ** 1.5), power: 1.6 * clamp(up * 3.2 + 0.06, 0, 1) } : { from: MOON, color: '#9db8f0', power: 0.3 * darkness(hour) },
    ambient: blend(a.ambient, b.ambient, t), fill: mix(a.fill, b.fill, t), sky: { zenith: blend(a.zenith, b.zenith, t), horizon: blend(a.horizon, b.horizon, t), cubes }, fog: { color: blend(a.fog, b.fog, t), reach: place.fog?.reach ?? 120 },
  }
}

// When things burn, from 0 to 1. seed tells one window from the next, so a street does not go to bed all at once
const draw = (seed, k) => {
  const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}
const during = (hour, from, to) => (from <= to ? hour >= from && hour < to : hour >= from || hour < to)
export const WHEN = {
  // From dusk until dawn, as street lamps and signs do
  dark: hour => darkness(hour),
  home: (hour, seed) => (draw(seed, 1) < 0.14 || height(hour) > 0.34 ? 0 : during(hour, 16.6 + draw(seed, 2) * 2.4, (21.5 + draw(seed, 3) * 4.2) % 24) || (draw(seed, 4) < 0.5 && during(hour, 5.8 + draw(seed, 5), 8)) ? 1 : 0),
  office: (hour, seed) => (during(hour, 7 + draw(seed, 1), draw(seed, 2) < 0.3 ? 23.5 : 18 + draw(seed, 3) * 2) ? 1 : 0),
  shop: hour => (during(hour, 7, 22) ? 1 : 0),
  late: hour => (during(hour, 16, 2) ? 1 : 0),
  always: () => 1,
}
export const burning = (when, hour, seed = 0) => (hour === undefined || !when ? 1 : WHEN[when](hour, seed))
// A number from a name, to tell things apart by
export const seedOf = name => [...String(name)].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7)
