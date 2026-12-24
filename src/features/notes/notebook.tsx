import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useCategoryTurn } from './use-category-turn'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyTitle } from '@/components/ui/empty'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { useNoteScroll } from './list/use-note-scroll'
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
  const { updateSpace, storageError, remember, requestedNote, requestNote } = useLibrary()
  const [prompt, setPrompt] = useState<'category' | Note | null>(null)
  const [editor, setEditor] = useState<{ note: Note; term?: string; isNew?: boolean } | null>(null)
  const [settings, setSettings] = useState(false)
  const [overview, setOverview] = useState(false)
  const { stage, index, target, phase, selectCategory, resetCategory } = useCategoryTurn()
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
    resetCategory(next)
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

  function updateNotes(notes: Note[]) {
    return updateSpace({ ...space, categories: space.categories.map(c => c.id === category.id ? { ...c, notes } : c) })
  }

  function saveNote(note: Note) {
    const position = category.notes.findIndex(item => item.id === note.id)
    if (position === -1) return updateNotes([note, ...category.notes])
    const notes = [...category.notes]
    notes[position] = note
    return updateNotes(notes)
  }

  function createCategory(name: string) {
    const problem = nameProblem(name, space.categories)
    if (problem) return setError(problem)
    const id = crypto.randomUUID()
    updateSpace({ ...space, categories: [...space.categories, { id, name, notes: [] }] })
    selectCategory(space.categories.length)
    setPrompt(null)
  }

  function saveSettings(next: Workspace) {
    const active = next.categories.findIndex(item => item.id === category.id)
    resetCategory(active === -1 ? next.categories.indexOf(defaultCategory(next.categories)) : active)
    updateSpace(next)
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
          activeId={editor?.note.id} sheet={sheet} onOpen={openNote} onReorder={updateNotes} />
      )}
      {settings && (
        <WorkspaceSettingsDialog space={space} onClose={() => setSettings(false)} onSave={saveSettings} />
      )}
      {editor && (
        <NoteEditor key={editor.note.id} space={space} note={editor.note} term={editor.term} category={category.name} sheet={sheet}
          preview={overview ? note => <OverviewPreview note={note}
            position={category.notes.findIndex(item => item.id === note.id) + 1} /> : undefined}
          onBack={() => {
            trigger.current = sheet.current?.querySelector<HTMLButtonElement>('.open-note, .overview-open') ?? trigger.current
            setEditor(null)
          }}
          restoreFocus={() => trigger.current?.focus({ preventScroll: true })}
          onSave={saveNote} />
      )}
      {prompt === 'category' ? (
        <NameDialog heading="Nova categoria" label="Nome da categoria" action="Criar categoria"
          workspace={space.id} error={error}
          onConfirm={createCategory} onClose={() => setPrompt(null)} />
      ) : prompt && (
        <DeleteNoteDialog title={prompt.title} workspace={space.id} onClose={() => setPrompt(null)}
          onDelete={() => updateNotes(category.notes.filter(note => note.id !== prompt.id))} />
      )}
    </main>
  )
}
