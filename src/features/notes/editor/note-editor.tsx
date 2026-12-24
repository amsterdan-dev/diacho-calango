import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react'
import { useBlocker } from '@tanstack/react-router'
import { Check, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useSheetMotion } from './use-sheet-motion'
import type { Note, Workspace } from '@/features/library/model'
import { StorageWarning, useLibrary } from '@/features/library/library'
import { NoteSummary } from '../list/note-row'
import { Highlight } from '@/features/search/search-highlight'

// Lista e busca funcionam sem baixar o Plate. Mantenha este import assíncrono.
const VisualEditor = lazy(() => import('@/features/editor/visual-editor'))
type Props = {
  note: Note
  term?: string
  category: string
  space: Workspace
  sheet: React.RefObject<HTMLDivElement | null>
  preview?: (note: Note) => React.ReactNode
  onBack: () => void
  restoreFocus: () => void
  onSave: (note: Note) => boolean
}

export function NoteEditor({ note, term, category, space, sheet, preview, onBack, onSave, restoreFocus }: Props) {
  const { storageError } = useLibrary()
  const [closing, setClosing] = useState(false)
  const paperRef = useSheetMotion(sheet, closing, onBack)
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [saved, setSaved] = useState(note)
  const [invalid, setInvalid] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const titleField = useRef<HTMLTextAreaElement>(null)
  const location = useRef<HTMLHeadingElement>(null)
  const changed = title !== saved.title || body !== saved.body
  const dirty = changed || (storageError && !!saved.title)

  function save() {
    if (closing) return true
    if (invalid) return false
    if (!dirty) return true
    const value = changed ? { ...note, title: title.trim() || 'Sem título', body, updated: Date.now() } : saved
    const persisted = onSave(value)
    setSaved(value)
    setTitle(value.title)
    return persisted
  }
  useBlocker({
    disabled: !dirty || invalid,
    shouldBlockFn: () => !save(),
    enableBeforeUnload: true,
  })
  const tick = useEffectEvent(save)
  useEffect(() => {
    const timer = setInterval(tick, 30_000)
    function keyboard(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); tick() }
    }
    window.addEventListener('keydown', keyboard)
    return () => { clearInterval(timer); window.removeEventListener('keydown', keyboard) }
  }, [])

  return (
    <Dialog open onOpenChange={next => {
      if (!next && (invalid || save())) setClosing(true)
    }}>
      <DialogContent ref={paperRef} className="editor sheet" showCloseButton={false}
        data-workspace={space.id} aria-describedby={undefined}
        onKeyDownCapture={event => { if (closing) event.preventDefault() }}
        onInteractOutside={event => {
          // O menu de blocos do Plate é um Popover em outro portal.
          if (event.target instanceof Element && event.target.closest('[data-slot="popover-content"]')) {
            event.preventDefault()
          }
        }}
        onOpenAutoFocus={event => {
          event.preventDefault()
          const target = term ? location.current : titleField.current
          target?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={e => { e.preventDefault(); restoreFocus() }}>
        <span className="paper-coil" inert aria-hidden="true" />
        <div className="sheet-preview" inert aria-hidden="true">{preview?.(saved) ?? <NoteSummary note={saved} />}</div>
        <div className="editor-form">
          <header className="editor-header">
            <DialogTitle ref={location} tabIndex={-1} className="editor-location outline-none">
              <span>{space.name}</span><ChevronRight aria-hidden="true" /><span>{category}</span>
            </DialogTitle>
            <span className="save-state" role="status">
              {dirty ? 'Não salvo' : saved.title && <><Check aria-hidden="true" />Salvo</>}
            </span>
            <Button className="save-note" disabled={!dirty || invalid} onClick={save}>Salvar</Button>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="close-note" aria-label="Fechar editor"><X /></Button>
            </DialogClose>
          </header>
          {storageError && (
            <StorageWarning>
              {dirty && !invalid && (
                <Button variant="outline" size="sm" className="mt-1 text-foreground"
                  onClick={() => { save(); setClosing(true) }}>
                  Fechar e manter nesta aba
                </Button>
              )}
            </StorageWarning>
          )}
          <ScrollArea className="editor-scroll" viewportRef={viewport}>
            <div className="editor-page">
              <div className="editor-title">
                {term && <div className="title-highlights" aria-hidden="true"><Highlight text={title} term={term} /></div>}
                <Textarea ref={titleField} rows={1} className="note-title" aria-label="Título" placeholder="Sem título" value={title}
                  readOnly={invalid} onChange={e => setTitle(e.target.value.replace(/\n/g, ' '))}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      viewport.current?.querySelector<HTMLElement>('[contenteditable=true]')?.focus()
                    }
                  }} />
              </div>
              {invalid ? <><Alert variant="destructive"><AlertDescription>Não foi possível editar esta nota. O texto original foi preservado.</AlertDescription></Alert><pre className="whitespace-pre-wrap">{note.body}</pre></>
                : <Suspense fallback={<Skeleton className="h-10" />}>
                  <VisualEditor workspace={space.id} viewport={viewport} initial={note.body} term={term}
                    onChange={setBody} onError={() => setInvalid(true)} />
                </Suspense>}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
