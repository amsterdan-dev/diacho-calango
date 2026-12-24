import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'
import { defaultCategory, type Category } from '@/features/library/model'
import { clearCoil, coilTiming, drawCoil } from './paper/paper-coil'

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

/** index é a categoria montada e target é a escolha mais recente. Os dois
 * passam a coincidir quando as folhas fecham, antes de reabrir a coluna. */
export function useCategoryTurn(categories: Category[]) {
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const previous = useRef<DOMRect[]>([])
  const reduced = useReducedMotion()
  const [shownId, setShownId] = useState(categories[0].id)
  const [targetId, setTargetId] = useState(shownId)
  const shown = categories.find(item => item.id === shownId)
  const destination = categories.find(item => item.id === targetId)
  const index = categories.indexOf(shown ?? defaultCategory(categories))
  const target = destination ? categories.indexOf(destination) : index
  const [turning, setTurning] = useState(false)
  const closing = index !== target

  function selectCategory(next: number) {
    selectId(categories[next].id)
  }

  function selectId(id: string) {
    if (targetId === id) return
    setTargetId(id)
    setTurning(true)
  }

  function finish() {
    progress.current = 0
    previous.current = []
    if (stage.current) clearCoil(stage.current)
    setTurning(false)
  }

  // Uma exclusão pode mudar os índices enquanto o diálogo está aberto.
  function resetCategory(id: string) {
    setShownId(id)
    setTargetId(id)
    finish()
  }

  // Os cliques rápidos alteram o destino sem reiniciar o enrolamento.
  const commit = useEffectEvent(() => setShownId(targetId))

  // Uma gravação pode incorporar exclusões feitas em outra aba.
  useLayoutEffect(() => {
    if (!shown || !destination) resetCategory(categories[index].id)
  }, [shown, destination, categories, index])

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
      drawCoil(column, value)
    }
    draw(progress.current)
    const movement = animate(progress.current, destination, {
      delay: settling && !empty ? coilTiming.pause : 0,
      duration: (empty ? .14 : closing ? coilTiming.wind : coilTiming.unwind) * Math.abs(destination - progress.current),
      ease: coilTiming.ease,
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

  return { stage, index, target, selectCategory, selectId, resetCategory, phase: turning ? closing ? 'closing' : 'opening' : undefined }
}
