import { useEffect, useRef, useState } from 'react'
import { useDraft, type Save } from './use-draft'
import { Check, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useSheetMotion } from './use-sheet-motion'
import type { Note, Workspace } from '@/features/library/model'
import { StorageWarning } from '@/features/library/library'
import { NoteSummary } from '../list/note-row'
import { Highlight } from '@/features/search/search-highlight'

// Lista e busca funcionam sem baixar o Plate. Mantenha este import assíncrono.
const loadEditor = () => import('@/features/editor/visual-editor')
type Module = Awaited<ReturnType<typeof loadEditor>>
type Props = {
  note: Note
  term?: string
  category: string
  space: Workspace
  sheet: React.RefObject<HTMLDivElement | null>
  preview?: (note: Note) => React.ReactNode
  onBack: () => void
  restoreFocus: () => void
  noteKey: string
  isNew: boolean
  onSave: Save
}

export function NoteEditor({ note, term, category, space, sheet, preview, onBack, onSave, restoreFocus, noteKey, isNew }: Props) {
  const [closing, setClosing] = useState(false)
  const paperRef = useSheetMotion(sheet, closing, onBack)
  const { title, body, saved, editTitle, editBody, dirty, pending, unsafe, conflict, save } =
    useDraft(note, noteKey, onSave, isNew, closing)
  const [module, setModule] = useState<Module>()
  const [loadFailed, setLoadFailed] = useState(false)
  const [plain, setPlain] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'copied' | 'manual'>()
  const viewport = useRef<HTMLDivElement>(null)
  const titleField = useRef<HTMLTextAreaElement>(null)
  const location = useRef<HTMLHeadingElement>(null)
  const recovery = useRef<HTMLButtonElement>(null)
  const VisualEditor = module?.default

  function load() {
    setLoadFailed(false)
    loadEditor().then(value => {
      setModule(value)
    }, () => setLoadFailed(true))
  }
  useEffect(load, [])
  useEffect(() => setCopyStatus(undefined), [title, body, unsafe])

  async function close(keepLocal = false) {
    if (await save(keepLocal)) setClosing(true)
    else requestAnimationFrame(() => recovery.current?.focus())
  }

  function recoveryText() {
    const text = unsafe ? viewport.current?.querySelector<HTMLElement>('.note-text')?.innerText : body
    return title + '\n\n' + (text ?? body)
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(recoveryText())
      setCopyStatus('copied')
    } catch { setCopyStatus('manual') }
  }

  function focusBody() {
    const content = viewport.current?.querySelector<HTMLElement>('[contenteditable=true], .markdown-fallback')
    content?.focus()
  }

  return (
    <Dialog open onOpenChange={next => {
      if (!next) void close()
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
            <Button className="save-note" disabled={!dirty || unsafe} onClick={() => void save()}>Salvar</Button>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="close-note" aria-label="Fechar editor"><X /></Button>
            </DialogClose>
          </header>
          {pending && (
            <StorageWarning>
              <Button ref={recovery} variant="outline" size="sm" className="mt-1 text-foreground"
                onClick={() => void close(true)}>Fechar e manter nesta aba</Button>
            </StorageWarning>
          )}
          {(conflict || unsafe) && (
            <Alert variant="destructive">
              <AlertDescription>
                {unsafe ? 'Não foi possível converter a edição para Markdown. Desfaça a última mudança ou copie o texto antes de sair.' : conflict}
                <Button variant="outline" ref={recovery} onClick={copyDraft}>Copiar rascunho</Button>
                {copyStatus === 'copied' && <span role="status">Cópia feita.</span>}
                {copyStatus === 'manual' && <Textarea readOnly aria-label="Rascunho para copiar"
                  value={recoveryText()} onFocus={event => event.target.select()} />}
                <Button variant="outline" onClick={() => setClosing(true)}>Descartar edição e fechar</Button>
              </AlertDescription>
            </Alert>
          )}
          <ScrollArea className="editor-scroll" viewportRef={viewport}>
            <div className="editor-page">
              <div className="editor-title">
                {term && <div className="title-highlights" aria-hidden="true"><Highlight text={title} term={term} /></div>}
                <Textarea ref={titleField} rows={1} className="note-title" aria-label="Título" placeholder="Sem título" value={title}
                  onChange={e => editTitle(e.target.value.replace(/\n/g, ' '))}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      focusBody()
                    }
                  }} />
              </div>
              {VisualEditor && !plain && !loadFailed ? (
                <VisualEditor workspace={space.id} viewport={viewport} initial={body} term={term}
                  onChange={editBody} onError={() => setLoadFailed(true)} />
              ) : (
                <>
                  {loadFailed && <Alert><AlertDescription>Editor visual indisponível. Você pode editar o Markdown.
                    <Button variant="outline" onClick={() => { setPlain(false); load() }}>Tentar novamente</Button>
                  </AlertDescription></Alert>}
                  {!plain && !loadFailed && <Skeleton className="h-10" />}
                  <Textarea className="markdown-fallback" aria-label="Corpo em Markdown" value={body}
                    placeholder="Escreva aqui…" onFocus={() => setPlain(true)}
                    onChange={event => editBody(event.target.value)} />
                  {plain && VisualEditor && !loadFailed &&
                    <Button variant="outline" onClick={() => setPlain(false)}>Continuar no editor visual</Button>}
                </>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
