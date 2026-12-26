// Bind-space metres (+Y up, +Z forward), degrees and degrees per second.
// These are editable animation defaults, not measured ranges for a subject.
export function retargetProfile(rig, bind, measure, options = {}) {
  const { preset = 'standard', ...overrides } = options
  if (!['standard', 'conservative'].includes(preset)) throw new RangeError('Unknown motion preset')
  const cautious = preset === 'conservative'
  const limits = {
    knee: cautious ? 125 : 145, elbow: 145,
    plantar: cautious ? 40 : 52, dorsal: 30, twist: cautious ? 20 : 30, roll: cautious ? 15 : 22,
    footSpeed: cautious ? 260 : 330, wrist: 70, neck: 78
  }
  for (const [k,v] of Object.entries(overrides)) {
    if (!Object.hasOwn(limits,k) || !Number.isFinite(v) || v <= 0 || v > (k === 'footSpeed' ? 1080 : 175))
      throw new RangeError('Invalid retarget limit ' + k)
    limits[k] = v
  }
  const b = bind(rig), m = measure(rig)
  const parents = { hips: 'actor', chest: 'hips', head: 'chest' }
  const contacts = {}
  for (const side of ['l','r']) {
    const s = '_' + side
    for (const chain of [['chest','upper'+s,'fore'+s,'hand'+s],['hips','thigh'+s,'shin'+s,'foot'+s]])
      for (let i=1;i<chain.length;i++) parents[chain[i]]=chain[i-1]
    const shoe = 'foot'+s, hand = 'hand'+s
    const down = b[shoe].at[1]
    const ball = b['toe'+s].at[2] - b[shoe].at[2]
    // Three sole patches account for pitch and lateral roll. Points are
    // relative to the joint, in the unrotated model's coordinate system.
    contacts[shoe] = { points: [
      [0,-down,-.045*m.feet], [-.043*m.feet,-down,ball],
      [.043*m.feet,-down,ball], [0,-down,ball+.055*m.feet]
    ] }
    const finger = b['index_1'+s].at
    contacts[hand] = { center: finger.map((x,i)=>(x-b[hand].at[i])*.62), radius: m.palm*.48 }
  }
  return { version: 1, preset, parents, limits, contacts,
    supports: { full: Object.keys(parents), lower: ['shin_l','foot_l','shin_r','foot_r'] },
    stance: { ankleClearance: .065*m.feet, speed: .54*m.leg, reach: .46*m.arm } }
}


// Populate old biped recipes at export without modifying shared source objects.
// An explicit opt-out on a nonhuman rig must survive the round trip.
export function rigForManifest(rig, bind, measure) {
  if (rig?.kind !== 'biped' || rig.humanProfile === false || rig.retarget) return rig
  return { ...rig, retarget: retargetProfile(rig, bind, measure) }
}

