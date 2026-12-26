// Replace a rectangular patch of the facial grid with nested closed
// contours. Both halves share the two corners, even when the mouth opens.
// Only the outer transition needs triangles of unequal valence.
export function facePatch(grid, rows, turns, part, first, last, bottom, top) {
  const left = turns.indexOf(first), right = turns.indexOf(last)
  const low = rows.findIndex(r => r.y === bottom), high = rows.findIndex(r => r.y === top)
  const seam = rows.findIndex(r => r.part === part)
  if (left < 0 || right <= left || low < 0 || low >= seam || high <= seam) throw Error('Invalid facial patch')
  const border = []
  // The grid has two coincident rows beyond the slit. Visit that point once.
  for (let i = seam + 1; i < high; i++) border.push(grid[i][right])
  for (let j = right; j > left; j--) border.push(grid[high][j])
  for (let i = high; i > low; i--) if (i !== seam + 1) border.push(grid[i][left])
  for (let j = left; j < right; j++) border.push(grid[low][j])
  for (let i = low; i < seam; i++) border.push(grid[i][right])
  const centre = rows[seam].y
  const phase = border.map(v => {
    const x = (2 * v.a - first - last) / (last - first)
    const y = (v.y - centre) / (v.y > centre ? top - centre : centre - bottom)
    const angle = Math.atan2(y, x) / (2 * Math.PI)
    return angle < 0 ? angle + 1 : angle
  })
  return { border, phase, contains: (i, j) => i >= low && i < high && j >= left && j < right }
}

export function contours(patch, count, levels, make, emit) {
  const rings = levels.map(level => Array.from({ length: count }, (_, j) => {
    const theta = 2 * Math.PI * j / count
    // Snap the axes so both halves evaluate the same seam and side.
    const u = j % (count / 2) === count / 4 ? 0 : Math.cos(theta)
    const rise = j % (count / 2) === 0 ? 0 : Math.abs(Math.sin(theta))
    return make(level, u, rise, j <= count / 2 ? 1 : -1)
  }))
  const { border, phase } = patch
  // Merge the two ordered perimeters without introducing T junctions.
  for (const [level, inner] of rings.entries()) {
    const outer = rings[level + 1] ?? border
    let i = 0, j = 0
    while (i < count || j < outer.length) {
      const a = inner[i % count], b = outer[j % outer.length]
      const next = outer === border ? phase[j + 1] ?? 1 : (j + 1) / count
      // Fan out from each canthus or lip corner. A diagonal ending
      // on its outer neighbour would leave a sliver along the slit.
      const approachingCorner = outer !== border && j === i && (i + 1) % (count / 2) === 0
      if (!approachingCorner && j < outer.length && (i === count || next <= (i + 1) / count)) {
        emit([a, b, outer[++j % outer.length]], levels[level + 1])
      } else {
        emit([a, b, inner[++i % count]], levels[level + 1])
      }
    }
  }
  const split = ring => [ring.slice(0, count / 2 + 1).reverse(), [...ring.slice(count / 2), ring[0]]]
  return rings.map(split)
}
