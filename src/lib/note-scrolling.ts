import { springValue } from 'motion'

// Ao inserir a primeira folha, compense a mudança de posição das anteriores.
// O destino é o início da leitura, depois da margem elástica da rolagem.
export function prepareNoteArrival(sheet: HTMLElement) {
  const view = sheet.closest<HTMLElement>('[data-slot=scroll-area-viewport]')!
  const list = sheet.parentElement!
  const first = parseFloat(view.style.getPropertyValue('--note-room')) || 0
  const travel = view.scrollTop - first
  sheet.dataset.arriving = ''
  const box = sheet.getBoundingClientRect()
  const next = sheet.nextElementSibling
  const space = next ? next.getBoundingClientRect().top - box.top : 0
  box.y += travel

  return {
    box, top: 0, bottom: Math.max(0, box.bottom - view.getBoundingClientRect().bottom),
    duration: .46 + Math.min(.3, .12 * Math.abs(travel) / Math.max(1, view.clientHeight)),
    move(remaining: number) {
      // A lista chega primeiro para a folha pousar sobre uma posição estável.
      const t = Math.max(0, (remaining - .2) / .8) ** 2
      if (travel) view.scrollTop = first + travel * t
      if (space) list.style.translate = '0 ' + (-space * t) + 'px'
    },
    clear() {
      list.style.removeProperty('translate')
      delete sheet.dataset.arriving
    },
  }
}

// A área de rolagem inclui uma janela vazia em cada ponta. A posição
// de leitura vai de "first" a "last", no meio desse percurso contínuo.
export function noteScrolling(view: HTMLDivElement, reduced: MediaQueryList) {
  const position = springValue<number>(0, {
    stiffness: 132, damping: 23, restDelta: .45, restSpeed: 6,
  })
  let first = 0
  let last = 0
  let destination = 0
  let returning = false
  let held = false
  let nativeUntil = 0
  let timer: number | undefined
  const readingPosition = (y: number) => Math.max(first, Math.min(last, y))

  position.on('change', y => { view.scrollTop = y })

  function interrupt() {
    window.clearTimeout(timer)
    returning = false
    destination = view.scrollTop
    position.jump(destination)
  }

  function settle() {
    if (held || !first) return
    // Dê tempo para o último impulso atravessar a margem, mesmo se a roda
    // já parou. Mudar o destino da mesma mola conserva a velocidade.
    if (position.isAnimating() && Math.abs(position.get() - destination) > 12) {
      timer = window.setTimeout(settle, 32)
      return
    }
    const edge = readingPosition(view.scrollTop)
    if (edge === view.scrollTop) return
    if (!position.isAnimating()) position.jump(view.scrollTop)
    returning = true
    destination = edge
    position.set(edge)
  }

  function afterInput() {
    window.clearTimeout(timer)
    if (!held && first && (view.scrollTop !== readingPosition(view.scrollTop) ||
        destination !== readingPosition(destination))) {
      timer = window.setTimeout(settle, 150)
    }
  }

  // O retorno espera o fim da inércia nativa do toque e do trackpad.
  function nativeScroll() {
    if (!position.isAnimating()) afterInput()
  }

  function wheel(event: WheelEvent) {
    if (!first || held || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 32 : event.deltaY
    if (!Number.isInteger(delta) || Math.abs(delta) < 32 || event.deltaX) nativeUntil = event.timeStamp + 140
    if (!event.cancelable || event.shiftKey || event.deltaMode === WheelEvent.DOM_DELTA_PAGE ||
        event.timeStamp < nativeUntil) {
      interrupt()
      afterInput()
      return
    }

    event.preventDefault()
    if (returning || !position.isAnimating() || (destination - view.scrollTop) * delta <= 0) interrupt()
    // Somar os passos ao destino faz a roda deslizar sem recomeçar a cada evento.
    const step = Math.sign(delta) * Math.round(Math.abs(delta) * .65)
    destination = Math.max(0, Math.min(view.scrollHeight - view.clientHeight, destination + step))
    position.set(destination)
    afterInput()
  }

  function hold() {
    held = true
    interrupt()
  }
  function release() {
    if (!held) return
    held = false
    afterInput()
  }
  function keydown(event: KeyboardEvent) {
    interrupt()
    if (first && view.contains(event.target as Node) && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault()
      view.scrollTop = event.key === 'Home' ? first : last
    }
    afterInput()
  }

  const listeners = new AbortController()
  const { signal } = listeners
  view.addEventListener('wheel', wheel, { signal, passive: false })
  view.addEventListener('scroll', nativeScroll, { signal })
  view.addEventListener('touchstart', hold, { signal, passive: true })
  view.addEventListener('touchend', release, { signal })
  view.addEventListener('touchcancel', release, { signal })
  // A barra do ScrollArea é irmã da janela de leitura.
  view.parentElement?.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') hold()
  }, { signal, capture: true })
  window.addEventListener('pointerup', release, { signal, capture: true })
  window.addEventListener('pointercancel', event => {
    if (event.pointerType !== 'touch') release()
  }, { signal })
  window.addEventListener('blur', release, { signal })
  window.addEventListener('keydown', keydown, { signal, capture: true })

  return {
    get room() { return first },
    get last() { return last },
    resize(height: number) {
      const list = view.querySelector<HTMLElement>('.notes')
      const length = Math.max(0, (list?.offsetHeight ?? 0) - height)
      const room = !reduced.matches && list && (length > 0 || list.childElementCount > 1) ? height : 0
      if (room !== first || length !== last - first) {
        const offset = view.scrollTop - first
        first = room
        last = first + length
        view.style.setProperty('--note-room', room + 'px')
        view.scrollTop = readingPosition(first + offset)
        interrupt()
      }
    },
    destroy() {
      window.clearTimeout(timer)
      listeners.abort()
      position.destroy()
      view.style.removeProperty('--note-room')
    },
  }
}
