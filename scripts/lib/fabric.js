// Mechanical behaviour belongs to the panel, not its decorative edging.
// A rigid plate wins even when its outer face is wrapped in fabric.
export function fabricOf(texture, kind, hold) {
  if (hold === 'plate' || /^(plate|metal|iron|steel|gold|silver|bronze|brass|copper|gem|bark|wood)(_|$)/.test(texture)) return 'rigid'
  if (/^(chainmail|mail|scale_mail)/.test(texture)) return 'mail'
  if (/^(leather|suede|hide)(_|$)/.test(texture)) return 'leather'
  if (/^(cotton|satin|linen|wool|felt|velvet|homespun|brocade|silk|crepe|denim|garment|trim|canvas|fur)(_|$)/.test(texture)) return 'cloth'
  if (kind === 'cloth' || kind === 'fur') return 'cloth'
  return kind === 'leather' ? kind : 'rigid'
}
