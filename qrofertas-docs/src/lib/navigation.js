// Gera indicação de caminho físico entre corredores.
// Assume layout linear (corredor 1 → 2 → 3 → 4 → 5).

export function getNavigationHint(fromCorredor, toCorredor) {
  const from = parseInt(fromCorredor)
  const to = parseInt(toCorredor)

  if (!from || !to || from === to) return null

  const diff = to - from
  const abs = Math.abs(diff)
  const direction = diff > 0 ? 'à frente' : 'atrás'
  const passos = abs === 1 ? '1 corredor' : `${abs} corredores`

  return `Siga ${passos} ${direction}`
}

export function getCorredorLabel(corredor) {
  return `Corredor ${corredor}`
}
