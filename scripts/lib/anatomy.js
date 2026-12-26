// Unitless offsets around the chosen species, build and frame. No geometry
// is stored in the preset. The rig carries it through fitting and animation.
export const anatomyKeys = [
  'armLength', 'legLength', 'fitness', 'shoulderBreadth', 'ribDepth', 'pelvisWidth', 'seatProjection',
  'bustVolume', 'bustHeight', 'bustSpacing', 'abdomen', 'waist', 'lowerBody',
  'clavicle', 'kneeDefinition', 'palmBreadth', 'fingerLength', 'knuckles',
  'fingerThickness', 'nailLength', 'nailWidth', 'handTexture',
  'archHeight', 'heelBreadth', 'toeLength', 'toeTaper',
  'shoulderCap', 'armFullness', 'upperArm', 'elbow', 'forearm', 'wrist', 'handSize',
  'legFullness', 'thigh', 'knee', 'calf', 'ankle', 'footSize', 'spineCurve', 'posture', 'faceFullness', 'neckThickness',
]

// Artistic proportions relative to the adult rig, independent of height.
// Use the existing child species as the starting point for the child stage.
export const lifeStages = {
  child: { tall: 0.76, legs: 0.91, torso: 0.98, arms: 0.92, shoulders: 0.89, hips: 0.91,
    girth: 0.92, limbs: 0.9, hands: 0.96, feet: 1.03, head: 1.22, neck: 0.85 },
  adolescent: { tall: 0.93, legs: 1.025, arms: 1.01, torso: 0.95, shoulders: 0.94,
    hips: 0.95, girth: 0.91, limbs: 0.94, head: 1.065, neck: 0.95 },
  adult: {},
  older: { tall: 0.985, torso: 0.965, shoulders: 0.985, limbs: 0.965, neck: 0.88, stoop: 4 },
}

// Artistic defaults, resolved once before binding. Store the resolved
// dimensions on the same rig used by the skin, IK and collision helpers.
// Explicit zero is a neutral override, including on a non-neutral frame.
export function handDefaults(frame) {
  const x = Math.max(-1, Math.min(1, frame))
  return {
    palmBreadth: 0.43 * x, fingerThickness: 0.51 * x, knuckles: 0.48 * x,
    nailLength: -0.56 * x, nailWidth: 0.49 * x, handTexture: x,
  }
}

export function anatomyOf(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Expected an anatomy object')
  for (const [key, value] of Object.entries(input)) {
    if (!anatomyKeys.includes(key)) throw new RangeError('Unknown anatomy control ' + key)
    if (!Number.isFinite(value) || Math.abs(value) > 1) throw new RangeError(key + ' must be in [-1, 1]')
  }
  return { ...input }
}

// The adult reference informs surface contours only. Taper the correction
// away from the lean frame without changing bone lengths or species fits.
export function adultContour(rig) {
  if (!rig.humanProfile || ['child', 'adolescent'].includes(rig.lifeStage)) return 0
  const frame = Math.max(-1, Math.min(1, rig.masculine ?? 0))
  const fullness = Math.max(0, Math.min(1, rig.weight ?? 0))
  return (0.72 - 0.28 * frame) * (1 - 0.65 * fullness)
}

// The paired adult studies suggest greater chest depth and limb girth
// at the positive end. Keep this independent of height and dial it back
// on softer builds. Preserve creature and juvenile proportions.
export function robustFrame(rig) {
  if (!adultContour(rig)) return 0
  return Math.max(0, Math.min(1, rig.masculine ?? 0)) *
    (1 - 0.55 * Math.max(0, Math.min(1, rig.weight ?? 0)))
}

// Fractions along the arm in bind pose. Keep skin, sleeves, gloves and
// shoulder fittings on the same contour, including at the elbow and cuff.
export function armProfile(rig, m) {
  const { weight = 0, muscle = 0, masculine = 0, anatomy: a = {} } = rig
  const w = m.wide.limbs * (1 + weight * (weight > 0 ? 0.175 : 0.15))
  const big = w * (1 + muscle * 0.2 + masculine * 0.06 + 0.085 * robustFrame(rig))
  const soft = a.armFullness ?? 0
  const cap = a.shoulderCap ?? 0
  const contour = adultContour(rig)
  // Keep a rounded cap until the deltoid insertion. Frame and muscle
  // affect the cap independently of the upper arm circumference.
  const deltoid = contour ? (0.65 + contour * 0.35) * (1 + muscle * 0.3) : 0
  const upper = (1 - 0.038 * contour) * big * (1 + 0.095 * weight) * (1 + 0.12 * soft)
  const elbow = big * (1 - 0.055 * weight - 0.08 * muscle) * (1 + 0.045 * soft + 0.08 * (a.elbow ?? 0))
  const forearm = (1 - 0.027 * contour) * big * (1 + 0.025 * weight - 0.04 * muscle) * (1 + 0.08 * soft)
  const wrist = 0.0265 * m.hands * (1 + 0.08 * robustFrame(rig)) * (1 + 0.12 * (a.wrist ?? 0) + 0.035 * weight)
  const biceps = a.upperArm ?? 0, fore = a.forearm ?? 0
  return [
    [0, (0.049 + 0.003 * deltoid) * big * (1 + 0.12 * cap + 0.045 * soft)],
    [0.105, (0.052 + 0.006 * deltoid) * upper * (1 + 0.115 * cap + 0.09 * biceps)],
    [0.195, (0.046 + 0.0025 * deltoid) * upper * (1 + 0.055 * cap + 0.13 * biceps)],
    [0.285, 0.047 * upper * (1 + 0.21 * biceps) + muscle * 0.006 * m.tall],
    [0.37, 0.043 * upper * (1 + 0.12 * biceps)],
    [0.48, 0.037 * elbow], [0.54, 0.036 * elbow],
    [0.64, (0.04 + 0.0014 * contour) * forearm * (1 + 0.16 * fore)],
    [0.72, 0.037 * forearm * (1 + 0.13 * fore)],
    [0.84, (0.03 - 0.0013 * contour) * forearm * (1 + 0.045 * fore)],
    ...(contour ? [[0.915, wrist * 1.035], [0.968, wrist * 0.925]] : [[0.95, wrist]]),
    [1, 0.021 * m.hands],
  ]
}

// Local muscle peaks and broader soft tissue along the leg.
export function legShape(a, t, weight = 0, muscle = 0) {
  const peak = (centre, span) => Math.max(0, 1 - ((t - centre) / span) ** 2) ** 2
  // Broader soft tissue distribution, with less change at the knee and ankle.
  const tissue = weight * (0.055 * peak(0.21, 0.34) + 0.037 * peak(0.68, 0.24) -
    0.055 * peak(0.51, 0.14) - 0.1 * peak(1, 0.2))
  const tone = muscle * (0.11 * peak(0.28, 0.24) + 0.14 * peak(0.68, 0.19) - 0.07)
  const soft = (a.legFullness ?? 0) * (0.105 * peak(0.25, 0.42) + 0.08 * peak(0.68, 0.34))
  const joints = 0.085 * (a.knee ?? 0) * peak(0.52, 0.115) + 0.115 * (a.ankle ?? 0) * peak(0.94, 0.16)
  return 1 + soft + joints + tissue + tone + (a.lowerBody ?? 0) * 0.075 * peak(0.145, 0.33) +
    (a.thigh ?? 0) * 0.13 * peak(0.27, 0.23) + (a.calf ?? 0) * 0.17 * peak(0.69, 0.2)
}
