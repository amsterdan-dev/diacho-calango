// Projeção inversa de um quarto de cilindro. Para cada ponto visível,
// o arco diz de onde vem a linha de papel e a profundidade estreita as laterais.
function project(distance: number, gap: number, direction: number) {
  const angle = Math.asin(distance)
  const depth = 1 - Math.cos(angle)
  return {
    depth,
    stretch: .2 * depth,
    dy: direction * gap * (angle - distance) / (Math.PI / 2 - 1),
  }
}

function bendMap(width: number, gap: number, scale: number, direction: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const pixels = ctx.createImageData(canvas.width, canvas.height)
  for (let y = 0; y < canvas.height; y++) {
    const line = (y + .5) / canvas.height
    const distance = direction > 0 ? line : 1 - line
    const { depth, stretch, dy } = project(distance, gap, direction)
    for (let x = 0; x < canvas.width; x++) {
      const dx = ((x + .5) / canvas.width - .5) * width * stretch
      const i = (y * canvas.width + x) * 4
      pixels.data[i] = 255 * (.5 + dx / scale)
      pixels.data[i + 1] = 255 * (.5 + dy / scale)
      pixels.data[i + 2] = 255 * depth
      pixels.data[i + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas.toDataURL()
}

export function paperRoll(filter: SVGFilterElement, width: number, height: number) {
  const [top, bottom] = filter.querySelectorAll('feImage')
  const length = Math.min(126, Math.round(height * .25))
  const gap = Math.round(length * .16)
  const scale = Math.ceil(Math.max(width * .2, gap * 2))
  const upper = bendMap(width, gap, scale, -1)
  const lower = bendMap(width, gap, scale, 1)
  if (!upper || !lower) return

  filter.querySelector('feDisplacementMap')!.setAttribute('scale', String(scale))
  top.setAttribute('y', String(gap))
  top.setAttribute('href', upper)
  bottom.setAttribute('href', lower)

  // A linha onde o papel vira fica fixa. Só a extensão da curva varia ao
  // desenrolar a primeira e a última folha, sem puxar o texto de volta.
  const extent = (remaining: number) => Math.round((length - gap) * Math.min(1, Math.max(0, remaining / 46)))
  let upperHeight = -1
  let lowerHeight = -1
  return {
    gap,
    update(before: number, after: number) {
      const upper = extent(before)
      const lower = extent(after)
      if (upperHeight !== upper) {
        upperHeight = upper
        top.setAttribute('height', String(upperHeight))
      }
      if (lowerHeight !== lower) {
        lowerHeight = lower
        bottom.setAttribute('height', String(lowerHeight))
        bottom.setAttribute('y', String(height - gap - lowerHeight))
      }
    },
    // O filtro SVG move os pixels, mas o navegador continua testando os botões
    // nas coordenadas planas. Use a mesma projeção ao tocar a parte enrolada.
    target(view: HTMLElement, x: number, y: number) {
      const box = view.getBoundingClientRect()
      const top = y - box.top < height / 2
      const span = top ? upperHeight : lowerHeight
      const line = (top ? y - box.top : box.bottom - y) - gap
      if (!span || line >= span) return undefined
      if (line < 0) return null
      const { stretch, dy } = project(1 - line / span, gap, top ? -1 : 1)
      const dx = (x - box.left - width / 2) * stretch
      const button = document.elementFromPoint(x + dx, y + dy)?.closest('button')
      return button && view.contains(button) ? button : null
    },
  }
}
