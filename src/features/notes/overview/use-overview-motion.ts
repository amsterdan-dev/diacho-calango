import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { animate, cubicBezier } from 'motion/react'

const ease = cubicBezier(.32, .04, .23, 1)
const clamp = (value: number) => Math.max(0, Math.min(1, value))

// Meça novamente na saída. A ordem e a rolagem das duas vistas podem ter mudado.
function measure(stage: HTMLElement, surface: HTMLElement) {
  const list = stage.getBoundingClientRect()
  const grid = surface.querySelector('.overview-scroll')!.getBoundingClientRect()
  const originals = new Map([...stage.querySelectorAll<HTMLElement>('.note[data-note-id]')]
    .map(note => [note.dataset.noteId, note.getBoundingClientRect()]))
  const slots = surface.querySelectorAll<HTMLElement>('.overview-slot')
  return [...slots].flatMap(slot => {
    const paper = slot.querySelector<HTMLElement>('.overview-paper')!
    const from = originals.get(slot.dataset.noteId)
    const to = slot.getBoundingClientRect()
    if (!from) return []
    const inList = from.bottom > list.top && from.top < list.bottom
    const inGrid = to.bottom > grid.top && to.top < grid.bottom
    // Não faça folhas distantes atravessarem dezenas de telas.
    if (!inList && !inGrid) return []
    const start = inList ? from.y : from.y < list.top ? list.top - from.height : list.bottom
    const end = inGrid ? to.y : to.y < grid.top ? -to.height : grid.bottom
    const listTop = inList ? Math.max(0, list.top - from.top) : 0
    const listBottom = inList ? Math.max(0, from.bottom - list.bottom) : 0
    const gridTop = inGrid ? Math.max(0, grid.top - to.top) : 0
    return [{ paper, from, to, start, end, inList, inGrid, listTop, listBottom, gridTop }]
  })
}

export function useOverviewMotion(stage: RefObject<HTMLDivElement | null>, onClose: () => void) {
  const [surface, setSurface] = useState<HTMLDivElement | null>(null)
  const [phase, setPhase] = useState<'opening' | 'open' | 'closing'>('opening')
  const reduced = useReducedMotion()
  const progress = useRef(0)
  const exit = useEffectEvent(onClose)

  useLayoutEffect(() => {
    if (!surface || !stage.current || phase === 'open') return
    const closing = phase === 'closing'
    const finish = () => closing ? exit() : setPhase('open')
    if (reduced) return finish()
    const flights = measure(stage.current, surface)
    const step = Math.min(.052, .34 / Math.max(1, flights.length - 1))
    const duration = .46 + step * Math.max(0, flights.length - 1)
    let stopped = false
    for (const { paper, from, to } of flights) {
      paper.classList.add('flying')
      paper.style.setProperty('--source-width', from.width + 'px')
      paper.style.setProperty('--target-width', to.width + 'px')
    }
    function draw(value: number) {
      if (stopped) return
      progress.current = value
      // Rebobinar a mesma sequência faz a última nota partir primeiro.
      flights.forEach(({ paper, from, to, start, end, inList, inGrid, listTop, listBottom, gridTop }, i) => {
        const t = ease(clamp((value * duration - step * i) / .46))
        const rest = 1 - t
        const style = paper.style
        style.transform = 'translate3d(' + (from.x * rest + to.x * t) + 'px,' + (start * rest + end * t) + 'px,0)'
        style.width = from.width * rest + to.width * t + 'px'
        style.height = from.height * rest + to.height * t + 'px'
        style.opacity = String(!inList ? clamp(t * 3) : !inGrid ? clamp(rest * 3) : 1)
        style.setProperty('--unfold', String(t))
        if (listTop || listBottom || gridTop) {
          style.clipPath = 'inset(' + (listTop * rest + gridTop * t) + 'px 0 ' + listBottom * rest + 'px 0)'
        }
      })
    }
    const target = closing ? 0 : 1
    draw(progress.current)
    const movement = animate(progress.current, target, {
      duration: duration * Math.abs(target - progress.current), ease: 'linear', onUpdate: draw,
      onComplete: () => { if (!stopped) finish() },
    })
    return () => {
      stopped = true
      movement.stop()
      for (const { paper } of flights) {
        paper.classList.remove('flying')
        paper.removeAttribute('style')
      }
    }
  }, [surface, phase, reduced, stage])

  return { surface: setSurface, phase, close: () => setPhase('closing') }
}
