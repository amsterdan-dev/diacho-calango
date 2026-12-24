import { useLayoutEffect, useRef } from 'react'
import { scroll } from 'motion'
import { noteScrolling } from './note-scrolling'
import { paperRoll } from './paper-roll'

/** Vincula o viewport real do ScrollArea ao filtro SVG da mesma categoria.
 * Cada montagem administra os próprios observadores, eventos e mola. */
export function useNoteScroll() {
  const viewport = useRef<HTMLDivElement>(null)
  const roll = useRef<SVGFilterElement>(null)

  useLayoutEffect(() => {
    const container = viewport.current
    const filter = roll.current
    if (!container || !filter) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let bend: ReturnType<typeof paperRoll>
    const hitTest = (event: MouseEvent) => {
      if (!bend || !event.isTrusted || (event.type === 'click' && !event.detail)) return
      const button = bend.target(container, event.clientX, event.clientY)
      if (button === undefined || button === (event.target as Element).closest('button')) return
      event.stopPropagation()
      // O menu do Radix trata pointerdown. A folha abre no click após soltar.
      if (event.type === 'pointerdown') {
        if (button?.matches('.options')) button.dispatchEvent(new PointerEvent('pointerdown', event))
      } else if (button?.matches('.open-note')) {
        button.click()
      }
    }
    const scrolling = noteScrolling(container, reduced)
    const update = (position: number, height: number) => {
      const top = position - scrolling.room
      const bottom = scrolling.last - position
      const edge = bend?.gap ?? Math.min(64, Math.round(height * .14))
      const fade = (remaining: number) => Math.min(edge, Math.max(0, remaining) * (bend ? 4 : 1.4)) + 'px'
      container.style.setProperty('--fade-top', fade(top))
      container.style.setProperty('--fade-bottom', fade(bottom))
      bend?.update(top, bottom)
    }

    // Os mapas dependem das dimensões da janela, nunca da quantidade de notas.
    let size = ''
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = container
      scrolling.resize(height)
      const next = scrolling.room && scrolling.last > scrolling.room && width && 'SVGFEDisplacementMapElement' in window
        ? width + 'x' + height : ''
      if (size !== next) {
        size = next
        if (!next) filter.querySelectorAll('feImage').forEach(image => image.removeAttribute('href'))
        bend = next ? paperRoll(filter, width, height) : undefined
        container.style.filter = bend ? 'url(#' + filter.id + ')' : ''
        container.toggleAttribute('data-roll', !!bend)
      }
      update(container.scrollTop, height)
    }
    measure()
    const content = new ResizeObserver(measure)
    content.observe(container)
    if (container.firstElementChild) content.observe(container.firstElementChild)
    reduced.addEventListener('change', measure)
    container.addEventListener('pointerdown', hitTest, true)
    container.addEventListener('click', hitTest, true)
    const stop = scroll((_, { y }) => update(y.current, y.containerLength), { container })
    return () => {
      stop()
      scrolling.destroy()
      content.disconnect()
      reduced.removeEventListener('change', measure)
      container.removeEventListener('pointerdown', hitTest, true)
      container.removeEventListener('click', hitTest, true)
      container.style.filter = ''
      container.removeAttribute('data-roll')
    }
  }, [])

  return { viewport, roll }
}
