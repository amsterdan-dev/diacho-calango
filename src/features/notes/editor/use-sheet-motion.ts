import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { animate } from 'motion/react'
import { prepareNoteArrival } from '../list/note-scrolling'
import { clearCoil, coilTiming, drawCoil } from '../paper/paper-coil'

function visibleSheet(sheet: HTMLElement) {
  const viewport = sheet.closest('[data-slot=scroll-area-viewport]')?.getBoundingClientRect()
  const box = sheet.getBoundingClientRect()
  if (!viewport || box.bottom <= viewport.top || box.top >= viewport.bottom) return null
  return {
    box,
    top: Math.max(0, viewport.top - box.top),
    bottom: Math.max(0, box.bottom - viewport.bottom),
  }
}

// O título guia o olhar até o campo editável. Se ele já saiu da área de
// leitura, a folha pode voltar à lista sem puxar o texto para o topo.
function titlePath(preview: HTMLElement, field: HTMLTextAreaElement) {
  const title = preview.querySelector<HTMLElement>('.open-note, .overview-title')!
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

type SheetFrame = { open: number; rollOpacity: number }

// A pausa usada na troca de categoria dá tempo de ver o rolo fechado.
function animateDraft(paper: HTMLElement, frame: SheetFrame, closing: boolean, complete?: () => void) {
  const { style, dataset } = paper
  const overlay = paper.previousElementSibling as HTMLElement
  const target = closing ? 0 : 1
  const duration = (closing ? coilTiming.wind : coilTiming.unwind) * Math.abs(target - frame.open)
  const fade = coilTiming.pause * Math.abs(target - frame.rollOpacity)
  let stopped = false

  dataset.moving = closing ? 'close' : 'open'
  dataset.turn = closing ? 'closing' : 'opening'
  const draw = (open: number) => {
    if (stopped) return
    frame.open = open
    drawCoil(paper, 1 - open)
  }
  const show = (opacity: number) => {
    if (stopped) return
    frame.rollOpacity = opacity
    style.opacity = overlay.style.opacity = String(opacity)
  }
  const reset = () => {
    clearCoil(paper)
    style.removeProperty('opacity')
    overlay.style.removeProperty('opacity')
    delete dataset.turn
    delete dataset.moving
  }
  draw(frame.open)
  show(frame.rollOpacity)
  const roll = animate(frame.open, target, {
    duration, delay: closing ? 0 : fade, ease: coilTiming.ease, onUpdate: draw,
    onComplete: () => {
      if (stopped || closing) return
      reset()
      complete?.()
    },
  })
  const visibility = animate(frame.rollOpacity, target, {
    duration: fade, delay: closing ? duration : 0, ease: closing ? 'easeIn' : 'easeOut', onUpdate: show,
    onComplete: () => { if (!stopped && closing) complete?.() },
  })
  return () => {
    stopped = true
    roll.stop()
    visibility.stop()
    reset()
  }
}

// A folha muda de tamanho, mas a prévia e o Plate conservam suas larguras de leitura.
// O ponto de volta é medido depois de salvar, pois título e prévia podem ter mudado.
function animateSheet(paper: HTMLElement, sheet: HTMLElement, frame: SheetFrame, closing: boolean, exit: () => void) {
  const arrival = closing && sheet.hasAttribute('data-new') ? prepareNoteArrival(sheet) : null
  const source = arrival ?? visibleSheet(sheet)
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
    frame.open = t
    arrival?.move(t)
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

  draw(frame.open)
  const target = closing ? 0 : 1
  const duration = arrival?.duration ?? (source ? (closing ? .39 : .48) : .2)
  const animation = animate(frame.open, target, {
    duration: duration * Math.abs(target - frame.open),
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
    arrival?.clear()
    reset()
  }
}

export function useSheetMotion(sheet: RefObject<HTMLDivElement | null>, closing: boolean, onExit: () => void) {
  const [paper, setPaper] = useState<HTMLDivElement | null>(null)
  const reduced = useReducedMotion()
  const progress = useRef({ open: 0, rollOpacity: 0 })
  const exit = useEffectEvent(onExit)

  useLayoutEffect(() => {
    if (!paper) return
    const note = sheet.current
    const frame = progress.current
    if (reduced) {
      frame.open = 1
      if (closing) {
        if (note?.hasAttribute('data-new')) note.closest('[data-slot=scroll-area-viewport]')?.scrollTo(0, 0)
        exit()
      }
      return
    }

    if (!note) return animateDraft(paper, frame, closing, closing ? exit : undefined)

    // Um atalho pode salvar e fechar antes de o papel terminar de abrir.
    // Complete o desenrolar para então reduzir a folha até a primeira posição.
    if (closing && note.hasAttribute('data-new') && frame.open < 1) {
      let stopReturn: (() => void) | undefined
      const stopOpening = animateDraft(paper, frame, false, () => {
        stopReturn = animateSheet(paper, note, frame, true, exit)
      })
      return () => { stopOpening(); stopReturn?.() }
    }
    return animateSheet(paper, note, frame, closing, exit)
  }, [paper, sheet, closing, reduced])

  return setPaper
}
