import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useCategoryTurn } from './use-category-turn'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyTitle } from '@/components/ui/empty'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { useNoteScroll } from './list/use-note-scroll'
import { configureSpace, removeNote, reorderNotes, saveNote } from '@/features/library/changes'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { defaultCategory, nameProblem, type Workspace, type Note } from '@/features/library/model'
import { StorageWarning, useLibrary } from '@/features/library/library'
import { NameDialog } from '@/components/name-dialog'
import { DeleteNoteDialog } from './delete-note-dialog'
import { AppHeader } from '@/features/workspaces/app-header'
import { WorkspaceCover } from '@/features/covers/workspace-cover'
import { WorkspaceSettingsDialog } from '@/features/workspaces/workspace-settings-dialog'
import { animals } from '@/features/covers/animals'
import { CategoryBar, NoteTools } from './category-bar'
import { NoteList } from './list/note-row'
import { NoteRoll } from './list/note-roll'
import { NoteEditor } from './editor/note-editor'
import { NoteOverview, OverviewPreview } from './overview/note-overview'

export function Notebook({ workspaceId }: { workspaceId: string }) {
  const { spaces, ready } = useLibrary()
  const space = spaces.find(item => item.id === workspaceId)
  if (!ready) return <Skeleton className="h-dvh rounded-none" />
  if (!space) {
    return (
      <Empty className="h-dvh">
        <EmptyTitle>Workspace não encontrado</EmptyTitle>
        <Button variant="outline" asChild><Link to="/"><ArrowLeft />Workspaces</Link></Button>
      </Empty>
    )
  }
  return <NotebookContent space={space} />
}

function CategoryPage({ name, turning, children }: { name: string; turning: boolean; children: React.ReactNode }) {
  const { viewport, roll } = useNoteScroll()
  return (
    <section className="category-page" aria-label={name} inert={turning}>
      <NoteRoll ref={roll} />
      <ScrollArea className="notes-scroll" viewportRef={viewport}>
        {children}
      </ScrollArea>
    </section>
  )
}

function NotebookContent({ space }: { space: Workspace }) {
  const { commit, storageError, remember, requestedNote, requestNote } = useLibrary()
  const [prompt, setPrompt] = useState<'category' | Note | null>(null)
  const [editor, setEditor] = useState<{ note: Note; term?: string; isNew?: boolean } | null>(null)
  const [settings, setSettings] = useState(false)
  const [overview, setOverview] = useState(false)
  const { stage, index, target, phase, selectCategory, selectId, resetCategory } = useCategoryTurn(space.categories)
  const [error, setError] = useState('')
  const trigger = useRef<HTMLElement | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const category = space.categories[index]
  const animal = animals[space.icon]

  // Só o workspace de destino pode abrir o resultado e receber a edição.
  useLayoutEffect(() => {
    if (requestedNote?.spaceId !== space.id) return
    const next = space.categories.findIndex(item => item.id === requestedNote.categoryId)
    const note = space.categories[next]?.notes.find(item => item.id === requestedNote.noteId)
    requestNote(null)
    if (!note) return
    resetCategory(requestedNote.categoryId)
    setEditor({ note, term: requestedNote.term })
  }, [requestedNote, space, requestNote, resetCategory])

  useLayoutEffect(() => {
    if (!editor?.term) return
    sheet.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [editor])

  useEffect(() => {
    remember(space.id)
    document.title = space.name + ' · Diacho Calango'
  }, [remember, space.id, space.name])

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.defaultPrevented || editor || prompt || settings || document.querySelector('[role=dialog], [role=menu]')) return
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight' && target < space.categories.length - 1) selectCategory(target + 1)
      if (e.key === 'ArrowLeft' && target > 0) selectCategory(target - 1)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [editor, prompt, settings, target, phase, space.categories.length])

  const [conflict, setConflict] = useState('')
  async function changeList(change: Parameters<typeof commit>[0]) {
    const result = await commit(change)
    setConflict(result.status === 'conflict' ? result.message : '')
  }

  async function createCategory(name: string) {
    const problem = nameProblem(name, space.categories)
    if (problem) return setError(problem)
    const id = crypto.randomUUID()
    const result = await commit(configureSpace(space, { ...space, categories: [...space.categories, { id, name, notes: [] }] }))
    if (result.status === 'conflict') return setError(result.message)
    selectId(id)
    setPrompt(null)
  }

  async function saveSettings(next: Workspace) {
    const result = await commit(configureSpace(space, next))
    if (result.status === 'conflict') return result.message
    const active = next.categories.find(item => item.id === category.id) ?? defaultCategory(next.categories)
    resetCategory(active.id)
    setSettings(false)
  }

  function openNote(note?: Note) {
    trigger.current = document.activeElement as HTMLElement | null
    setEditor({ isNew: !note, note: note ?? { id: crypto.randomUUID(), title: '', body: '', updated: Date.now() } })
  }

  return (
    <main data-workspace={space.id} className="workspace-picker notebook" data-overview={overview || undefined}>
      <div className="home-sky" style={{ backgroundColor: animal.color }} aria-hidden="true" />
      <WorkspaceCover icon={space.icon} long={[...space.name].length > 10} />
      <AppHeader space={space} onSettings={() => setSettings(true)}>
        <CategoryBar index={index} target={target} categories={space.categories} onSelect={selectCategory}
          onAdd={() => { setError(''); setPrompt('category') }} />
      </AppHeader>
      <div className="notebook-content">
        <NoteTools closing={phase === 'closing'} name={space.name} onNew={() => openNote()}
          onOverview={category.notes.length && !phase ? () => setOverview(true) : undefined} />
        {conflict && <Alert variant="destructive"><AlertDescription>{conflict}</AlertDescription></Alert>}
        {storageError && !editor && <StorageWarning />}
        <div className="note-stage" ref={stage} data-turn={phase} aria-busy={!!phase}>
          <CategoryPage key={category.id} name={category.name} turning={!!phase}>
            <NoteList notes={category.notes} active={editor && !overview ? { id: editor.note.id, isNew: editor.isNew, ref: sheet } : undefined}
              onOpen={openNote} onDelete={setPrompt} />
          </CategoryPage>
        </div>
      </div>
      {overview && (
        <NoteOverview space={space} category={category} stage={stage} onClose={() => setOverview(false)}
          activeId={editor?.note.id} sheet={sheet} onOpen={openNote} onReorder={order => changeList(reorderNotes(space.id, category, order))} />
      )}
      {settings && (
        <WorkspaceSettingsDialog space={space} onClose={() => setSettings(false)} onSave={saveSettings} />
      )}
      {editor && (
        <NoteEditor key={editor.note.id} isNew={!!editor.isNew} space={space} note={editor.note} term={editor.term} category={category.name} sheet={sheet}
          preview={overview ? note => <OverviewPreview note={note}
            position={category.notes.findIndex(item => item.id === note.id) + 1} /> : undefined}
          onBack={() => {
            trigger.current = sheet.current?.querySelector<HTMLButtonElement>('.open-note, .overview-open') ?? trigger.current
            setEditor(null)
          }}
          restoreFocus={() => trigger.current?.focus({ preventScroll: true })}
          noteKey={JSON.stringify([space.id, category.id, editor.note.id])}
          onSave={(before, after, key) => commit(saveNote(space.id, category.id, before, after), key)} />
      )}
      {prompt === 'category' ? (
        <NameDialog returnFocus={() => document.querySelector<HTMLElement>('.category-nav .picker-index')?.focus()}
          heading="Nova categoria" label="Nome da categoria" action="Criar categoria"
          workspace={space.id} error={error}
          onConfirm={createCategory} onClose={() => setPrompt(null)} />
      ) : prompt && (
        <DeleteNoteDialog opener={stage.current?.querySelector<HTMLElement>(`[data-note-id="${CSS.escape(prompt.id)}"] .options`) ?? null}
          title={prompt.title} workspace={space.id} onClose={() => setPrompt(null)}
          onDelete={() => changeList(removeNote(space.id, category.id, prompt))} />
      )}
    </main>
  )
}
