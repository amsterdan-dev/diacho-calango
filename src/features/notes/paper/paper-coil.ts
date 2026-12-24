export const coilTiming = {
  wind: .4,
  unwind: .44,
  pause: .1,
  ease: [.42, .04, .3, 1] as const,
}

// 0 é a folha plana, 1 é o rolo junto à margem perfurada.
export function drawCoil(sheet: HTMLElement, turn: number) {
  sheet.style.setProperty('--turn', String(turn))
  // A borda levanta primeiro. A espessura cresce a cada volta do papel.
  const lift = Math.sin(Math.min(1, turn / .12) * Math.PI / 2)
  sheet.style.setProperty('--coil', String(lift * (.45 + .55 * Math.sqrt(turn))))
}

export function clearCoil(sheet: HTMLElement) {
  sheet.style.removeProperty('--turn')
  sheet.style.removeProperty('--coil')
}
