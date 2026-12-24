import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { animate, useReducedMotion } from 'motion/react'

function visibleSheet(sheet: HTMLDivElement | null) {
  const viewport = sheet?.closest('[data-slot=scroll-area-viewport]')?.getBoundingClientRect()
  const box = sheet?.getBoundingClientRect()
  if (!box || !viewport || box.bottom <= viewport.top || box.top >= viewport.bottom) return null
  return {
    box,
    top: Math.max(0, viewport.top - box.top),
    bottom: Math.max(0, box.bottom - viewport.bottom),
  }
}

// O título guia o olhar até o campo editável. Se ele já saiu da área de
// leitura, a folha pode voltar à lista sem puxar o texto para o topo.
function titlePath(preview: HTMLElement, field: HTMLTextAreaElement) {
  const title = preview.querySelector<HTMLElement>('.open-note')!
  const from = title.getBoundingClientRect()
  const to = field.getBoundingClientRect()
  const viewport = field.closest('[data-slot=scroll-area-viewport]')!
  if (to.top < viewport.getBoundingClientRect().top) return null
  const ratio = parseFloat(getComputedStyle(field).fontSize) / parseFloat(getComputedStyle(title).fontSize)
  return (progress: number) => {
    const t = Math.min(1, progress / .93)
    preview.style.transform = `translate(${(to.left - from.left) * t}px, ${(to.top - from.top) * t}px)`
    preview.style.setProperty('--title-scale', String(1 + (ratio - 1) * t))
    preview.style.setProperty('--title-width', from.width + (to.width / ratio - from.width) * t + 'px')
    // Só uma das duas versões do título fica visível a cada quadro.
    preview.style.opacity = t < 1 ? '1' : '0'
    field.style.opacity = t < 1 ? '0' : '1'
  }
}

// A folha muda de tamanho, mas a prévia e o Plate conservam suas larguras de leitura.
// O ponto de volta é medido depois de salvar, pois título e prévia podem ter mudado.
export function useSheetMotion(sheet: RefObject<HTMLDivElement | null>, closing: boolean, onExit: () => void) {
  const [paper, setPaper] = useState<HTMLDivElement | null>(null)
  const reduced = useReducedMotion()
  const progress = useRef(0)
  const exit = useEffectEvent(onExit)

  useLayoutEffect(() => {
    if (!paper) return
    if (reduced) {
      progress.current = 1
      if (closing) exit()
      return
    }

    const source = visibleSheet(sheet.current)
    const full = paper.getBoundingClientRect()
    const { style, dataset } = paper
    const overlay = paper.previousElementSibling as HTMLElement
    const preview = paper.querySelector<HTMLElement>('.sheet-preview')!
    const form = paper.querySelector<HTMLElement>('.editor-form')!
    const field = form.querySelector<HTMLTextAreaElement>('.note-title')!
    const start = source?.box ?? full
    const dx = start.left - full.left + (start.width - full.width) / 2
    const dy = source ? start.top - full.top + (start.height - full.height) / 2 : 18

    dataset.moving = closing ? 'close' : 'open'
    preview.style.width = start.width + 'px'
    const moveTitle = source && titlePath(preview, field)
    let stopped = false

    function draw(t: number) {
      if (stopped) return
      progress.current = t
      const rest = 1 - t
      style.width = full.width + (start.width - full.width) * rest + 'px'
      style.height = full.height + (start.height - full.height) * rest + 'px'
      style.transform = `translate(${dx * rest}px, ${dy * rest}px)`
      if (source) {
        style.clipPath = `inset(${source.top * rest}px 0 ${source.bottom * rest}px)`
      } else {
        style.opacity = String(t)
      }
      overlay.style.opacity = String(t)
      const ink = source ? String(Math.max(0, 1 - t * 2.2)) : '0'
      if (moveTitle) {
        moveTitle(t)
        preview.style.setProperty('--ink', ink)
      } else {
        preview.style.opacity = ink
      }
      form.style.opacity = source ? String(Math.max(0, Math.min(1, (t - .42) / .51))) : '1'
    }

    function reset() {
      for (const key of ['width', 'height', 'transform', 'clip-path', 'opacity']) style.removeProperty(key)
      overlay.style.removeProperty('opacity')
      preview.removeAttribute('style')
      field.style.removeProperty('opacity')
      form.style.removeProperty('opacity')
      delete dataset.moving
    }

    draw(progress.current)
    const target = closing ? 0 : 1
    const duration = source ? (closing ? .39 : .48) : .2
    const animation = animate(progress.current, target, {
      duration: duration * Math.abs(target - progress.current),
      ease: closing ? [.45, 0, .28, 1] : [.25, .06, .18, 1],
      onUpdate: draw,
      onComplete: () => {
        if (!stopped) closing ? exit() : reset()
      },
    })
    return () => {
      // stop() pode amostrar outro instante. A inversão usa o último quadro exibido.
      stopped = true
      animation.stop()
      reset()
    }
  }, [paper, sheet, closing, reduced])

  return setPaper
}
