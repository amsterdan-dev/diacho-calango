import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useRouter } from '@tanstack/react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { restoreAnimals, type AnimalId } from '@/lib/animals'
import { examples, normalized, type Workspace } from '@/lib/notes'
import { NotebookDialog } from './notebook-dialogs'
import { WorkspaceCoverDialog } from './workspace-cover-dialog'

const key = 'calango:prototype:v1'
type Library = { spaces: Workspace[]; profile: string }
type NoteRequest = { spaceId: string; categoryId: string; noteId: string; term: string }
type LibraryContextValue = Library & {
  ready: boolean
  storageError: boolean
  lastSpaceId: string | null
  remember: (id: string) => void
  ask: (kind: 'workspace' | 'profile') => void
  updateSpace: (space: Workspace) => boolean
  deleteSpace: (id: string) => void
  requestedNote: NoteRequest | null
  requestNote: (note: NoteRequest | null) => void
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

function readLibrary(): Library | undefined {
  const saved = localStorage.getItem(key)
  if (!saved) return
  const library: { profile: string; spaces: (Omit<Workspace, 'icon'> & { icon: string })[] } = JSON.parse(saved)
  return { ...library, spaces: restoreAnimals(library.spaces) }
}

export function useLibrary() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Biblioteca indisponível.')
  return library
}

export function StorageWarning({ children }: { children?: ReactNode }) {
  return (
    <Alert variant="destructive">
      <AlertDescription>
        Armazenamento indisponível. As mudanças ficam só nesta aba e serão perdidas ao recarregar ou fechar a página.
        {children}
      </AlertDescription>
    </Alert>
  )
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [data, setData] = useState<Library>(() => ({ spaces: examples(), profile: 'Marina Costa' }))
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const pending = useRef(new Map<string, (library: Library) => Library>())
  const [lastSpaceId, remember] = useState<string | null>(null)
  const [requestedNote, requestNote] = useState<NoteRequest | null>(null)
  const [prompt, setPrompt] = useState<'profile' | 'workspace' | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const saved = readLibrary()
      if (saved) setData(saved)
    } catch { setStorageError(true) }
    setReady(true)
  }, [])

  function persist(id: string, update: (current: Library) => Library) {
    // Reaplica os rascunhos desta aba sem substituir outros workspaces editados em paralelo.
    pending.current.set(id, update)
    try {
      let next = readLibrary() ?? data
      for (const apply of pending.current.values()) next = apply(next)
      localStorage.setItem(key, JSON.stringify(next))
      pending.current.clear()
      setData(next)
      setStorageError(false)
      return true
    } catch {
      setData(update)
      setStorageError(true)
      return false
    }
  }

  function updateSpace(space: Workspace) {
    return persist(space.id, current => ({
      ...current, spaces: current.spaces.some(item => item.id === space.id)
        ? current.spaces.map(item => item.id === space.id ? space : item)
        : [...current.spaces, space],
    }))
  }

  function deleteSpace(id: string) {
    remember(null)
    persist(id, current => ({ ...current, spaces: current.spaces.filter(space => space.id !== id) }))
    void router.navigate({ to: '/', replace: true, viewTransition: false })
  }

  function ask(kind: typeof prompt) {
    setError('')
    setPrompt(kind)
  }

  function createWorkspace(name: string, icon: AnimalId) {
    const problem = nameProblem(name, data.spaces)
    if (problem) return problem
    const id = crypto.randomUUID()
    updateSpace({
      id, name, icon,
      categories: [{ id: crypto.randomUUID(), name: 'Geral', notes: [] }],
    })
    remember(id)
    ask(null)
  }

  function saveProfile(name: string) {
    if (!name) return setError('Preencha o nome.')
    persist('profile', current => ({ ...current, profile: name }))
    ask(null)
  }

  return (
    <LibraryContext.Provider value={{
      ...data, ready, storageError, lastSpaceId, remember, ask, updateSpace, deleteSpace, requestedNote, requestNote,
    }}>
      {children}
      {prompt === 'workspace' && (
        <WorkspaceCoverDialog spaces={data.spaces} onClose={() => ask(null)} onCreate={createWorkspace} />
      )}
      {prompt === 'profile' && (
        <NotebookDialog prompt={prompt} workspace={lastSpaceId ?? 'personal'} profile={data.profile}
          error={error} onClose={() => ask(null)} onConfirm={saveProfile} />
      )}
    </LibraryContext.Provider>
  )
}

export function nameProblem(name: string, items: { name: string }[]) {
  if (!name) return 'Preencha o nome.'
  if (/[\\/]/.test(name) || name.startsWith('.')) return 'Use um nome sem barras ou ponto inicial.'
  if (items.some(item => normalized(item.name) === normalized(name))) return 'Esse nome já está em uso.'
}
