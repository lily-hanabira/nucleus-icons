// Facial landmarks in millimetres, relative to the chin. Each transverse
// section gives height, half breadth and the forward coordinates at
// 0, 15, 30, 45, 60, 75, 90 and 105 degrees from the midline.
// The angle is a mesh parameter, not a requirement for an elliptical skull.
const sections = [
  [  7, 45,  76,  74,  68,  57,  41,  20,  2, -13], // underside of chin
  [ 16, 51,  84,  82,  74,  61,  44,  22,  2, -14],
  [ 27, 55,  84,  82,  74,  60,  43,  23,  2, -15], // mandibular angle
  [ 37, 56,  80,  79,  72,  59,  42,  22,  1, -16],
  [ 51, 57,  83,  81,  73,  59,  42,  21,  0, -17], // dental arch
  [ 65, 59,  85,  81,  73,  60,  43,  21,  0, -18], // maxilla
  [ 79, 63,  86,  80,  75,  65,  47,  23,  0, -19],
  [ 94, 68,  86,  82,  79,  71,  54,  28,  1, -20], // zygomatic arch
  [103, 69,  86,  81,  78,  71,  55,  29,  1, -21],
  [116, 68,  85,  77,  70,  68,  51,  26,  0, -22], // orbit
  [126, 67,  86,  80,  76,  70,  51,  25,  0, -22],
  [136, 68,  91,  91,  86,  74,  52,  26,  0, -23], // supraorbital rim
  [146, 70,  91,  90,  84,  71,  49,  25,  0, -23],
  [159, 72,  89,  87,  80,  67,  47,  24,  0, -23],
  [179, 73,  86,  84,  76,  62,  44,  23,  0, -22],
  [195, 66,  78,  76,  68,  56,  40,  21,  0, -20],
]

const limit = v => Math.max(0, Math.min(1, v))
const smooth = v => limit(v) ** 2 * (3 - 2 * limit(v))
const bell = x => Math.exp(-x * x)
const cubic = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

// Interpolate the section before sampling across it. Adjacent columns share
// one row, with a reflected tangent where the two halves of the face meet.
function section(y) {
  let i = 0
  while (i < sections.length - 2 && sections[i + 1][0] < y) i++
  const a = sections[Math.max(0, i - 1)], b = sections[i], c = sections[i + 1], d = sections[Math.min(i + 2, sections.length - 1)]
  const t = limit((y - b[0]) / (c[0] - b[0]))
  return b.map((v, j) => cubic(a[j], v, c[j], d[j], t))
}

export function facialSurface({ shape, nose }) {
  const { masculine: m = 0, jaw = 0, brow = 0, chin = 0, long = 0, top = 0,
    cheek = 0, weight = 0, age = 0, midface = 0, mouthDepth = 0, orbitalRim = 0,
    vault = 0, forehead = 0, chinWidth = 0, cheekHeight = 0, jawHeight = 0,
    jawAdvance = 0, facialWidth = 0, facialLength = 0, boneMass = 0 } = shape
  const [wide, out, drop, bridge, hump] = nose
  const rows = new Map()
  return (angle, height, original) => {
    const a = Math.abs(angle), y = height * 1000
    const blend = smooth((106 - a) / 28) * smooth((194 - y) / 43)
    if (!blend) return original
    if (!rows.has(y)) rows.set(y, section(y))
    const row = rows.get(y), j = Math.min(6, Math.floor(a / 15)) + 2
    const front = cubic(row[j === 2 ? 3 : j - 1], row[j], row[j + 1], row[Math.min(9, j + 2)], Math.min(1, a / 15 - j + 2))
    const outer = smooth((a - 18) / 60), jawline = smooth((72 - y) / 55)
    const angleOfJaw = bell((y - 28) / 26) * bell((a - 76) / 32)
    const arch = bell((y - 98 - cheekHeight * 7) / 19) * bell((a - 57) / 31)
    const rim = bell((y - 136) / (13 + boneMass * 5)) * bell((a - 21) / 26)
    const temple = bell((y - 130) / 26) * bell((a - 70) / 18)
    const forward = bell(a / 44)
    const mandible = smooth((68 - y) / 38)
    const broad = m * 2.4 + jaw * 4.5 + boneMass * 5
    let x = Math.sin(a * Math.PI / 180) * (row[1] + facialWidth * 6 * (1 - 0.96 * bell((y - 116) / 19)) + jawline * broad + top * 4 * smooth((y - 130) / 36))
    x += angleOfJaw * (2 + jaw * 2 + boneMass * 4) + arch * (2 + cheek * 2 + boneMass * 4) - 2 * temple
    let z = front + forward * jawAdvance * (0.37 * bell((y - 52) / 27) + 0.91 * mandible)
    z += rim * (2 + 3 * m + 3 * brow + 3 * orbitalRim + 5 * boneMass) + arch * (cheek * 3 + boneMass * 4)
    z += forward * (midface * 4 * bell((y - 82) / 20) + mouthDepth * 4 * bell((y - 52) / 15))
    // Project the human symphysis and the adjacent mandibular body.
    // Fade below the lip so the dental arch and lip seal stay put.
    if (shape.humanProfile) {
      z += (7.5 - m) * bell(a / 47) * smooth((46 - y) / 26)
      x += 1.6 * jawline * bell((a - 62) / 25)
    }
    z += (chin * 4 + m * 1.5 + boneMass * 5 - 1.5) * bell((y - 19) / 15) * bell(a / 28)
    // Keep the outer canthus seated even when the temple is narrow.
    // Hollow beneath the brow and taper the lower orbital rim toward the temple.
    z -= (2.6 + orbitalRim) * bell((a - 27) / 17) * bell((y - 125) / 6)
    z += 2.4 * bell((a - 35) / 21) * bell((y - 103) / 7)
    z += 5.2 * bell((y - 116) / 12) * bell((a - 45) / 14)
    z += 2.8 * bell((y - 137) / 18) * bell(a / 13)
    z -= (3 * m + boneMass * 3) * bell((y - 166) / 24) * forward
    let h = y + (19 - broad * 0.6) * outer * jawline - long * 4 * jawline
    h -= facialLength * 13 * smooth((114 - y) / 102) + boneMass * 8 * mandible

    // Masseter follows the ascending ramus. The temporalis fills only part
    // of the hollow behind the orbit. Cheek fat lies below the bony arch.
    const masseter = bell((a - 69) / 20) * bell((y - 53) / 29)
    const pad = bell((a - 40) / 25) * bell((y - (80 - 6 * age)) / 25)
    const fullness = 6.5 + 5.5 * weight - 1.2 * age
    x += masseter * (4 + 1.5 * m + 3 * boneMass) + 1.6 * temple + pad * fullness * 0.64
    z += pad * fullness + 2.5 * bell((a - 34) / 18) * bell((y - 97) / 12)
    z += (5.5 + weight) * bell(a / 25) * bell((y - 52) / 16)
    if (shape.humanProfile) {
      // Recess the nasal root between the orbits. Carry the brow into
      // the forehead with a gradual slope, keeping the cheek arch full.
      const centre = bell(a / 35)
      z -= (8.5 * smooth((y - 85) / 30) + 8 * smooth((y - 119) / 60)) * centre
      z -= 0.8 * bell((y - 103) / 12) * bell(a / 15)
      z -= 2.8 * bell((y - 136) / 10) * bell(a / 34)
      z += 1.8 * bell((y - 150) / 13) * bell(a / 31)
      z += 1.3 * bell((y - 66) / 6) * bell(a / 14)
      z -= 3.5 * bell((y - 138) / 18) * bell((a - 26) / 19)
      z += 2.4 * bell((y - 36) / 8) * bell(a / 25)
      z += 1.9 * bell((y - 44) / 5) * bell(a / 20)
      z += 3.2 * bell((y - 51) / 13) * bell((a - 24) / 13)
      z += 1.7 * bell((y - 56) / 8) * bell(a / 23)
      z += 0.7 * bell((y - 49) / 6) * bell(a / 19)
      // Fill the plane between the upper lip and cheek. The nasolabial
      // transition follows a diagonal from the wing to the mouth corner.
      z += 2.8 * bell((x - 23) / 14) * bell((y - 62) / 19)
      z -= 1.2 * bell((x - 16 - (75 - y) * 0.37) / 3.8) * bell((y - 63) / 14)
    }
    z += 1.4 * bell((x - 5) / 3.2) * bell((y - 64) / 6) - 1.7 * bell((x - 24) / 6) * bell((y - 52) / 9)

    // Cartilage grows from the nasal root, widening into the tip and alae.
    if (bridge && y > 60 && y < 150 && a < 44) {
      const tip = (shape.humanProfile ? 83 : 82) - drop * 3, scale = 1 + m * 0.08 + age * 0.06
      const root = (12 * bridge + 3 * hump) * bell((y - 102) / 23) * bell(x / (7 + wide))
      const ala = Math.sqrt(wide)
      const human = shape.humanProfile
      const recess = bell((x - 6.7 * ala) / (2.6 * ala)) * bell((y - (human ? 72.6 : 74.4)) / 2.1)
      const septum = bell(x / 3.4) * bell((y - 74) / 4.7)
      const point = (11 + 5 * out) * out ** 0.45 * bell((y - tip) / 12) * bell(x / (7.5 + 1.8 * wide + 2.8 * boneMass))
      const wing = (9 + 2 * wide) * bell((x - 11 * ala) / (4.3 + wide)) * bell((y - 78) / 5.7)
      z += scale * (root + point * (human ? 0.77 : 1) + wing + 4 * septum - (human ? 4.3 : 6.2) * recess) * smooth((y - (human ? 70 : 67)) / (human ? 11 : 8))
      z -= 1.8 * bell((x - 17 * ala) / 2.8) * bell((y - 79) / 6)
      h += 1.3 * recess
      if (human) {
        // Round the alar rim into the cheek and carry the septum below it.
        z -= 2.4 * bell((x - 10 * ala) / 4.8) * bell((y - 75) / 4.5)
        z += 1.9 * bell((x - 15 * ala) / 5) * bell((y - 80) / 6)
        h -= 0.65 * septum
      }
      h -= (1.7 + drop) * bell(x / 4) * bell((y - 75) / 6)
    }
    // The cranium flows back from the temporal line rather than pinching
    // above the arches of large-boned characters.
    x += 3 * boneMass * bell((y - 154) / 30) * outer
    // The ogre's rounded frontal bosses and broad masseter become more
    // prominent beyond the lighter orc brow.
    const heavy = Math.max(0, boneMass - 0.65)
    z += heavy * (11 * bell((a - 28) / 19) * bell((y - 145) / 21) +
      6 * bell((a - 50) / 25) * bell((y - 88) / 23))
    x += heavy * 7 * masseter
    x += 7 * vault * outer * smooth((y - 123) / 52)
    x += 5 * chinWidth * bell((a - 30) / 20) * bell((y - 21) / 18) * smooth(a / 24)
    z += 11 * forehead * forward * smooth((y - 133) / 51)
    h += jawHeight * 9 * angleOfJaw
    // Round the ascending ramus into the arch, with paired frontal eminences.
    x += heavy * (9 * bell((a - 67) / 28) * bell((y - 99) / 51) + 7 * bell((a - 53) / 26) * bell((y - 152) / 29))
    z += heavy * (10 * bell((a - 36) / 21) * bell((y - 38) / 29) + 9 * bell((a - 25) / 19) * bell((y - 155) / 20))
    const p = [Math.sign(angle) * x, h, z]
    if (!original) return p.map(v => v / 1000)
    return p.map((v, i) => original[i] + blend * (v / 1000 - original[i]))
  }
}
