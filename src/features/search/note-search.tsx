import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { CornerDownLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { animals } from '@/features/covers/animals'
import { normalized, type Workspace } from '@/features/library/model'
import { indexNotes, searchNotes } from './index-notes'
import { useLibrary } from '@/features/library/library'
import { Highlight } from './search-highlight'

function SearchDialog({ space, onClose }: { space?: Workspace; onClose: () => void }) {
  const router = useRouter()
  const { spaces, requestNote } = useLibrary()
  const [scope, setScope] = useState(space ? 'local' : 'all')
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const term = normalized(query.replace(/\s+/g, ' '))
  const index = useMemo(() => indexNotes(scope === 'local' && space ? [space] : spaces), [space, spaces, scope])
  const results = useMemo(() => searchNotes(index, term), [index, term])
  const total = results.reduce((sum, group) => sum + group.hits.length, 0)

  // Alguns navegadores móveis sobrepõem o teclado à página sem alterar 100dvh.
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const resize = () => {
      if (viewport.scale !== 1 || !dialog.current) return
      dialog.current.style.setProperty('--available', viewport.height + 'px')
      dialog.current.style.setProperty('--viewport-top', viewport.offsetTop + 'px')
      dialog.current.toggleAttribute('data-compact', viewport.height <= 360)
    }
    resize()
    viewport.addEventListener('resize', resize)
    return () => viewport.removeEventListener('resize', resize)
  }, [])

  function openResult(spaceId: string, categoryId: string, noteId: string) {
    trigger.current = null
    onClose()
    requestNote({ spaceId, categoryId, noteId, term })
    if (spaceId !== space?.id) {
      void router.navigate({ to: '/workspaces/$workspaceId', params: { workspaceId: spaceId }, viewTransition: false })
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent ref={dialog} className="note-search" aria-describedby={undefined}
        onOpenAutoFocus={event => {
          event.preventDefault()
          if (document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
          input.current?.focus()
        }}
        onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus({ preventScroll: true })
        }}>
        <div className="search-heading">
          <DialogTitle>Buscar notas</DialogTitle>
          {space && (
            <ToggleGroup type="single" role="radiogroup" aria-label="Onde buscar" className="search-scope"
              value={scope} onValueChange={value => { if (value) setScope(value) }}>
              <ToggleGroupItem value="local" onClick={() => input.current?.focus()}>Neste workspace</ToggleGroupItem>
              <ToggleGroupItem value="all" onClick={() => input.current?.focus()}>No site todo</ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
        <Command label="Buscar notas" shouldFilter={false} loop vimBindings={false}>
          <CommandInput ref={input} placeholder="Buscar em títulos e textos…" value={query} onValueChange={setQuery} />
          <span className="sr-only" role="status">
            {term && (total === 1 ? '1 nota encontrada' : total + ' notas encontradas')}
          </span>
          <CommandList label="Resultados" hidden={!term} data-single-letter={term.length === 1}>
            {term && !total && (
              <p className="no-results">
                {scope === 'local' ? 'Nenhuma nota encontrada neste workspace.' : 'Nenhuma nota encontrada.'}
              </p>
            )}
            {results.map(({ space: source, hits }) => (
              <CommandGroup key={source.id} value={source.id} heading={
                <span className="result-workspace">
                  <span style={{ backgroundColor: animals[source.icon].color }}>
                    <img src={'/animais/miniaturas/' + source.icon + '.webp'} alt="" />
                  </span>
                  <strong title={source.name}>{source.name}</strong>
                </span>
              }>
                {hits.map(hit => (
                  <CommandItem key={hit.noteId} value={source.id + '/' + hit.category.id + '/' + hit.noteId}
                    onSelect={() => openResult(source.id, hit.category.id, hit.noteId)}>
                    <span className="result-title"><Highlight text={hit.title} term={term} /></span>
                    <span className="result-category">{hit.category.name}</span>
                    {hit.excerpt && <span className="result-excerpt"><Highlight text={hit.excerpt} term={term} /></span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
        {total > 0 && (
          <div className="search-hints" aria-hidden="true">
            <KbdGroup><Kbd>↑</Kbd><Kbd>↓</Kbd></KbdGroup> Navegar
            <Kbd><CornerDownLeft /></Kbd> Abrir nota
            <Kbd>Esc</Kbd> Fechar
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function NoteSearch({ space }: { space?: Workspace }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' ||
          event.altKey || event.shiftKey || event.defaultPrevented || event.isComposing) return
      if (!open && document.querySelector('[role=dialog], [role=alertdialog], [role=menu]')) return
      event.preventDefault()
      if (!event.repeat) setOpen(!open)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [open])

  return (
    <>
      <Button variant="ghost" className="search-shortcut" aria-label="Buscar notas" aria-haspopup="dialog"
        title="Buscar notas (Ctrl + K)" aria-keyshortcuts="Control+K Meta+K" onClick={() => setOpen(true)}>
        <KbdGroup aria-hidden="true"><Kbd>Ctrl</Kbd>+<Kbd>K</Kbd></KbdGroup>
      </Button>
      {open && <SearchDialog space={space} onClose={() => setOpen(false)} />}
    </>
  )
}
