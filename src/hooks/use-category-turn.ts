import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

function visibleSheets(stage: HTMLElement) {
  const viewport = stage.getBoundingClientRect()
  return [...stage.querySelectorAll<HTMLElement>('.note')].map(node => ({
    node, box: node.getBoundingClientRect(),
  })).filter(({ box }) => box.bottom > viewport.top && box.top < viewport.bottom)
}

// As notas podem ter alturas diferentes. Os rolos se acomodam na nova
// posição enquanto ainda estão fechados, inclusive ao sair de uma lista rolada.
function settleSheets(stage: HTMLElement, previous: DOMRect[]) {
  return visibleSheets(stage).map(({ node, box }, i) => {
    const from = previous[i]
    if (!from) return animate(node, { opacity: [0, 1] }, { duration: .12 })
    const dy = from.top - box.top + (from.height - box.height) / 2
    if (Math.abs(dy) < .5 && Math.abs(from.height - box.height) < .5) return
    return animate(node, {
      transform: [`translateY(${dy}px) scaleY(${from.height / box.height})`, 'translateY(0px) scaleY(1)'],
    }, { duration: .14, ease: [.3, 0, .3, 1] })
  })
}

export function useCategoryTurn() {
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const previous = useRef<DOMRect[]>([])
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [target, setTarget] = useState(0)
  const [turning, setTurning] = useState(false)
  const closing = index !== target

  function selectCategory(next: number) {
    if (target === next) return
    setTarget(next)
    setTurning(true)
  }

  function finish() {
    progress.current = 0
    previous.current = []
    stage.current?.style.removeProperty('--turn')
    stage.current?.style.removeProperty('--coil')
    setTurning(false)
  }

  // Uma exclusão pode mudar os índices enquanto o diálogo está aberto.
  function resetCategory(next: number) {
    setIndex(next)
    setTarget(next)
    finish()
  }

  // Os cliques rápidos alteram o destino sem reiniciar o enrolamento.
  const commit = useEffectEvent(() => setIndex(target))

  useLayoutEffect(() => {
    const column = stage.current
    if (!column || !turning) return
    if (reduced) {
      if (closing) commit()
      finish()
      return
    }

    const empty = !column.querySelector('.note')
    const settling = !closing && progress.current === 1
    const rolls = settling ? settleSheets(column, previous.current) : []
    const destination = closing ? 1 : 0
    const draw = (value: number) => {
      progress.current = value
      column.style.setProperty('--turn', String(value))
      // A borda levanta primeiro. A espessura cresce a cada volta do papel.
      const lift = Math.sin(Math.min(1, value / .12) * Math.PI / 2)
      column.style.setProperty('--coil', String(lift * (.45 + .55 * Math.sqrt(value))))
    }
    draw(progress.current)
    const movement = animate(progress.current, destination, {
      delay: settling && !empty ? .1 : 0,
      duration: (empty ? .14 : closing ? .4 : .44) * Math.abs(destination - progress.current),
      ease: [.42, .04, .3, 1],
      onUpdate: draw,
      onComplete: () => {
        if (closing) {
          previous.current = visibleSheets(column).map(({ box }) => box)
          commit()
        } else finish()
      },
    })
    return () => {
      movement.stop()
      rolls.forEach(roll => roll?.cancel())
    }
  }, [closing, turning, reduced])

  return { stage, index, target, selectCategory, resetCategory, phase: turning ? closing ? 'closing' : 'opening' : undefined }
}
