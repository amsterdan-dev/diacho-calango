import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { memo, useRef, useState, type RefObject } from 'react'
import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor,
  useSensor, useSensors, type Announcements, type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Item, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useOverviewMotion } from './use-overview-motion'
import { notePreview, type Category, type Note, type Workspace } from '@/features/library/model'
import { StorageWarning, useLibrary } from '@/features/library/library'
import { NoteSummary } from '../list/note-row'

type Props = {
  space: Workspace
  category: Category
  stage: RefObject<HTMLDivElement | null>
  activeId?: string
  sheet: RefObject<HTMLDivElement | null>
  onOpen: (note: Note) => void
  onClose: () => void
  onReorder: (notes: Note[]) => void
}

type SummaryProps = { note: Note; position: number }

const OverviewText = memo(function OverviewText({ note, position }: SummaryProps) {
  return (
    <div className="overview-text">
      <div className="overview-line">
        <span className="overview-number">{String(position).padStart(2, '0')}</span>
        <ItemTitle className="overview-title">{note.title}</ItemTitle>
      </div>
      <ItemDescription>{notePreview(note.body).trim() || 'Sem conteúdo'}</ItemDescription>
    </div>
  )
})

export function OverviewPreview({ note, position, lifted }: SummaryProps & { lifted?: boolean }) {
  return (
    <div className={lifted ? 'sheet overview-paper overview-lifted' : 'overview-paper'} aria-hidden="true">
      <OverviewText note={note} position={position} />
    </div>
  )
}

type CardProps = Pick<Props, 'sheet' | 'onOpen' | 'activeId'> & {
  note: Note
  moving: boolean
  reduced: boolean
  single: boolean
}

function OverviewCard({ note, sheet, activeId, onOpen, moving, reduced, single }: CardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, newIndex } = useSortable({
    id: note.id, disabled: single || moving,
    transition: reduced ? null : { duration: 230, easing: 'cubic-bezier(.2,.75,.25,1)' },
  })
  return (
    <Item role="listitem" className="overview-slot" ref={setNodeRef} data-note-id={note.id}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-dragging={isDragging || undefined}>
      <div className="sheet overview-paper" ref={activeId === note.id ? sheet : undefined}
        data-open={activeId === note.id || undefined}>
        {moving && <div className="sheet-preview overview-source" inert aria-hidden="true"><NoteSummary note={note} /></div>}
        <OverviewText note={note} position={newIndex + 1} />
        <Button variant="ghost" className="overview-open" ref={setActivatorNodeRef}
          {...(single ? undefined : attributes)} {...listeners} aria-label={note.title} title={note.title}
          aria-haspopup="dialog" onClick={() => onOpen(note)} />
      </div>
    </Item>
  )
}

export function NoteOverview({ space, category, stage, activeId, sheet, onOpen, onClose, onReorder }: Props) {
  const { notes } = category
  const { storageError } = useLibrary()
  const reduced = useReducedMotion()
  const trigger = useRef<HTMLElement | null>(null)
  const [drag, setDrag] = useState<SummaryProps | null>(null)
  const { surface, phase, close } = useOverviewMotion(stage, onClose)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 230, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter', 'Tab'] },
    }),
  )
  const index = (id: string | number) => notes.findIndex(note => note.id === id)
  function drop({ active, over }: DragEndEvent) {
    setDrag(null)
    if (!over || active.id === over.id) return
    const from = index(active.id)
    const to = index(over.id)
    if (from >= 0 && to >= 0) onReorder(arrayMove(notes, from, to))
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => 'Movendo ' + notes[index(active.id)].title,
    onDragOver: ({ over }) => over ? 'Posição ' + (index(over.id) + 1) + ' de ' + notes.length : undefined,
    onDragEnd: ({ over }) => over ? 'Nota na posição ' + (index(over.id) + 1) : 'Ordem mantida',
    onDragCancel: () => 'Ordem mantida',
  }

  return (
    <Dialog open onOpenChange={open => { if (!open && !drag) close() }}>
      <DialogContent ref={surface} className="note-overview" data-workspace={space.id} data-phase={phase}
        showCloseButton={false} aria-describedby={undefined}
        onOpenAutoFocus={event => {
          event.preventDefault()
          trigger.current = stage.current?.parentElement?.querySelector('.show-overview') ?? null
          const root = event.currentTarget as HTMLElement
          root.querySelector<HTMLElement>('.overview-close')?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus({ preventScroll: true }) }}
        onEscapeKeyDown={event => { if (drag) event.preventDefault() }}>
        <header className="overview-header">
          <DialogTitle className="overview-heading">
            <span className="sr-only">Visão geral de </span>
            <span title={space.name}>{space.name}</span>
            <ChevronRight aria-hidden="true" />
            <span title={category.name}>{category.name}</span>
          </DialogTitle>
          <span className="overview-count">{notes.length} {notes.length === 1 ? 'nota' : 'notas'}</span>
          {notes.length > 1 && <span className="overview-hint">Segure e arraste para reordenar</span>}
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="overview-close" aria-label="Fechar visão geral" title="Voltar à lista">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </header>
        {storageError && <StorageWarning />}
        <DndContext sensors={sensors} collisionDetection={closestCenter}
          accessibility={{ announcements, screenReaderInstructions: {
            draggable: 'Enter abre a nota. Para mover, pressione espaço, use as setas e confirme com espaço. Esc cancela.',
          } }}
          onDragStart={({ active }) => setDrag({ note: notes[index(active.id)], position: index(active.id) + 1 })}
          onDragOver={({ over }) => { if (over) setDrag(current => current && { ...current, position: index(over.id) + 1 }) }}
          onDragCancel={() => setDrag(null)} onDragEnd={drop}>
          <ScrollArea className="overview-scroll">
            <SortableContext items={notes} strategy={rectSortingStrategy}>
              <ItemGroup className="overview-grid" aria-label="Notas da categoria" inert={phase !== 'open'}>
                {notes.map(note => (
                  <OverviewCard key={note.id} note={note} activeId={activeId} sheet={sheet} onOpen={note => { if (!drag) onOpen(note) }}
                    moving={phase !== 'open'} reduced={reduced} single={notes.length === 1} />
                ))}
              </ItemGroup>
            </SortableContext>
          </ScrollArea>
          <DragOverlay dropAnimation={reduced ? null : { duration: 180, easing: 'ease-out' }}>
            {drag && <OverviewPreview {...drag} lifted />}
          </DragOverlay>
        </DndContext>
      </DialogContent>
    </Dialog>
  )
}
