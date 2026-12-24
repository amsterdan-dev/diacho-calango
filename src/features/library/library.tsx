import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { examples } from './examples'
import type { Workspace } from './model'
import { readLibrary, writeLibrary, type Change, type Library } from './storage'

/** Destino transitório da busca. Só o caderno correspondente consome o pedido. */
type NoteRequest = { spaceId: string; categoryId: string; noteId: string; term: string }
type LibraryContextValue = Library & {
  ready: boolean
  storageError: boolean
  lastSpaceId: string | null
  remember: (id: string) => void
  updateProfile: (name: string) => boolean
  updateSpace: (space: Workspace) => boolean
  deleteSpace: (id: string) => void
  requestedNote: NoteRequest | null
  requestNote: (note: NoteRequest | null) => void
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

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

/** Compartilha os dados entre rotas. ready indica que a leitura terminou, inclusive se falhou.
 * A fila e a navegação existem só na aba. Apenas Library é serializada. */
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Library>(() => ({ spaces: examples(), profile: 'Marina Costa' }))
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const pending = useRef(new Map<string, Change>())
  const [lastSpaceId, remember] = useState<string | null>(null)
  const [requestedNote, requestNote] = useState<NoteRequest | null>(null)

  useEffect(() => {
    try {
      const saved = readLibrary()
      if (saved) setData(saved)
    } catch { setStorageError(true) }
    setReady(true)
  }, [])

  function persist(id: string, update: Change) {
    // A última operação substitui a anterior da mesma chave, mesmo após falha.
    // O retorno indica se a gravação chegou ao navegador ou ficou só em memória.
    pending.current.set(id, update)
    try {
      const next = writeLibrary(data, pending.current.values())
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
  }

  function updateProfile(name: string) {
    return persist('profile', current => ({ ...current, profile: name }))
  }

  return (
    <LibraryContext.Provider value={{
      ...data, ready, storageError, lastSpaceId, remember, updateProfile, updateSpace, deleteSpace, requestedNote, requestNote,
    }}>
      {children}
    </LibraryContext.Provider>
  )
}
