import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { useEffect, useEffectEvent, useRef, type Ref } from 'react'
import { animate, AnimatePresence, usePresence } from 'motion/react'
import { Ellipsis, Pencil, SquarePen, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription } from '@/components/ui/empty'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from '@/components/ui/item'
import { dateLabel, notePreview, type Note } from '@/features/library/model'
import { coilTiming, drawCoil } from '../paper/paper-coil'

type NoteListProps = {
  notes: Note[]
  active?: { id: string; isNew?: boolean; ref: Ref<HTMLDivElement> }
  onOpen: (note?: Note) => void
  onDelete: (note: Note) => void
}

export function NoteList({ notes, active, onOpen, onDelete }: NoteListProps) {
  return (
    <>
      <ItemGroup className="notes" aria-label="Notas">
        <AnimatePresence initial={false}>
          {notes.map(note => (
            <NoteRow key={note.id} note={note} active={active?.id === note.id ? active : undefined}
              onOpen={onOpen} onDelete={onDelete} />
          ))}
        </AnimatePresence>
      </ItemGroup>
      {!notes.length && (
        <Empty className="gap-4 py-24 md:py-24">
          <EmptyDescription className="text-base">Esta categoria ainda está vazia.</EmptyDescription>
          <Button onClick={() => onOpen()}><SquarePen />Criar primeira nota</Button>
        </Empty>
      )}
    </>
  )
}

function NoteRow({ note, active, onOpen, onDelete }: Omit<NoteListProps, 'notes'> & { note: Note }) {
  const row = useRef<HTMLDivElement>(null)
  const [present, remove] = usePresence()
  const reduced = useReducedMotion()
  const finish = useEffectEvent(() => {
    const paper = row.current
    const neighbor = paper?.nextElementSibling ?? paper?.previousElementSibling
    const target = neighbor?.querySelector<HTMLButtonElement>('.open-note')
      ?? paper?.parentElement?.nextElementSibling?.querySelector('button')
    remove?.()
    // Não roube o foco se a pessoa já iniciou outra ação.
    if (target) requestAnimationFrame(() => {
      if (target.isConnected && document.activeElement === document.body) target.focus({ preventScroll: true })
    })
  })

  // A exclusão já foi gravada. Só a folha inerte permanece durante a saída.
  useEffect(() => {
    if (present) return
    const paper = row.current
    if (!paper || reduced) return finish()
    const list = paper.parentElement!
    const only = list.childElementCount === 1
    const wind = animate(0, 1, {
      duration: coilTiming.wind, ease: coilTiming.ease, onUpdate: turn => drawCoil(paper, turn),
    })
    const fade = animate(1, 0, {
      delay: coilTiming.wind, duration: .14, ease: 'easeIn',
      onUpdate: opacity => { paper.style.opacity = String(opacity) },
      onComplete: only ? finish : undefined,
    })
    if (only) return () => { wind.stop(); fade.stop() }

    // A margem negativa recolhe também o intervalo entre as folhas, sem comprimir o texto.
    const space = paper.getBoundingClientRect().height + parseFloat(getComputedStyle(list).rowGap)
    const closeGap = animate(0, -space, {
      delay: coilTiming.wind + coilTiming.pause, duration: .34, ease: [.28, .02, .22, 1],
      onUpdate: margin => { paper.style.marginBottom = margin + 'px' },
      onComplete: finish,
    })
    return () => { wind.stop(); fade.stop(); closeGap.stop() }
  }, [present, reduced])

  return (
    <Item role="listitem" className="note sheet" ref={active?.ref ?? row} inert={!present}
      data-note-id={note.id}
      data-turn={present ? undefined : 'deleting'} data-open={active ? '' : undefined}
      data-new={active?.isNew ? '' : undefined}>
      <NoteSummary note={note} onOpen={() => onOpen(note)} onDelete={() => onDelete(note)} />
      <span className="paper-coil" aria-hidden="true" />
    </Item>
  )
}

// A prévia acompanha a folha durante a transição, sem duplicar controles interativos.
export function NoteSummary({ note, onOpen, onDelete }: { note: Note; onOpen?: () => void; onDelete?: () => void }) {
  return (
    <ItemContent className="note-summary">
      <ItemHeader className="note-heading">
        <ItemTitle>
          {onOpen
            ? <h2><Button variant="ghost" className="open-note" onClick={onOpen} aria-haspopup="dialog">{note.title}</Button></h2>
            : <span className="open-note">{note.title}</span>}
        </ItemTitle>
        <time dateTime={new Date(note.updated).toISOString()}>{dateLabel(note.updated)}</time>
        <ItemActions>
          {onOpen ? <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="options" aria-label={'Opções de ' + note.title}>
                <Ellipsis className="size-[20px]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onSelect={onOpen}><Pencil />Editar nota</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 />Excluir nota</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> : <span className="options"><Ellipsis size={20} /></span>}
        </ItemActions>
      </ItemHeader>
      <ItemDescription className="note-preview">{notePreview(note.body).trim() || 'Sem conteúdo'}</ItemDescription>
    </ItemContent>
  )
}
