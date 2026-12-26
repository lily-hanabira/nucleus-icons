// Tile spans are metres per 64 texels. Keep UV layout and render filtering on
// one policy. Designed graphics, cutouts and unknown materials remain authored.
const standard = 64 / 256
const fine = { tile: 64 / 512, soften: 0.25, relief: 0.75 }
const electronics = { tile: 64 / 1024, soften: 0.12, relief: 0.85 }
const cloth = { tile: standard, soften: 0.64, relief: 0.48 }
const wood = { tile: standard, soften: 0.58, relief: 0.55 }
const metal = { tile: standard, soften: 0.46, relief: 0.52 }
const ground = { tile: standard, soften: 0.32, relief: 0.75 }
const skin = { soften: 0.6, relief: 0.42 }

export function surfacePolicy(name) {
  if (!name || name.includes('@')) return null
  if (/^(wool|cotton|velvet|satin|leather|felt|linen|crepe|suede|homespun|denim|silk|canvas)(_|$)/.test(name)) return cloth
  if (/^(bark|wood)_(oak|pine|birch|ash|beech|oak_smoked|oak_limed|oak_hewn|oak_bog|elm_weathered|elm_rotten|cedar_red|silverwood|pine_waxed|pine_white|walnut_satin|mahogany|ebonised|walnut|cherry|driftwood|hinoki|vermilion|ebony|maple|bamboo)$/.test(name)) return wood
  if (/^(gold_hammered|silver_engraved|metal_(brushed|brass_satin|pewter|gold|copper)|iron_(cast|wrought)|plate_rusted)$/.test(name)) return metal
  if (/^(paving_stone|cobblestone|grass|dirt|gravel|sand|snow|moss|stone|granite)(_|$)/.test(name)) return ground
  if (/^(case_(black|silver|steel)|aluminium|plate_(steel|gilt|black)|anvil_iron)$/.test(name)) return metal
  if (/^(plastic_(beige|black|blue|green|grey|red|white|yellow)|paper|paper_kraft|rubber|cardboard|wax|porcelain|burlap|chiffon|corduroy|fleece|knit|tweed|tarpaulin|jersey_rib|ripstop)$/.test(name)) return cloth
  if (/^(chipboard|cork|plywood|laminate_(oak|walnut|white|grey|black|sage|blue|red)|cane_weave|wood_(grain|lacquer_red|lacquer_black))$/.test(name)) return wood
  if (/^(asphalt|concrete|plaster|basalt|marble|natural_stone|sandstone|slate|mud|clay|stucco|ice|brick)(_|$)/.test(name)) return ground
  if (/^(plastic_ribbed|carbon_fibre|grille_chrome|insulation_foil)$/.test(name)) return fine
  if (/^(circuit_board|led_matrix)$/.test(name)) return electronics
  if (name.startsWith('skin_')) return skin
  return null
}

export function tileSpan(texture, fallback, fit) {
  if (fit && fit !== 'tile') return fallback
  return surfacePolicy(texture)?.tile ?? fallback
}

// Reduce isolated grain in linear light without blurring silhouettes or changing
// source maps. Wrap neighbours across tile edges and preserve the mean colour.
export function softenGrain(color, width, height, amount) {
  if (!amount) return
  const src = color.slice()
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 3
    const l = x ? i - 3 : i + (width - 1) * 3
    const r = x + 1 < width ? i + 3 : i - (width - 1) * 3
    const u = y ? i - width * 3 : i + width * (height - 1) * 3
    const d = y + 1 < height ? i + width * 3 : x * 3
    for (let c = 0; c < 3; c++) {
      const mean = (src[l + c] + src[r + c] + src[u + c] + src[d + c]) / 4
      color[i + c] += (mean - src[i + c]) * amount * 0.75
    }
  }
}
