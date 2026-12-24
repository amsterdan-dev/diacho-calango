import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { examples } from './examples'
import { Button } from '@/components/ui/button'
import { openRepository } from './repository'
import { readLibrary, type Library } from './storage'

/** Destino transitório da busca. Só o caderno correspondente consome o pedido. */
type NoteRequest = { spaceId: string; categoryId: string; noteId: string; term: string }
type Repository = ReturnType<typeof openRepository>
type LibraryContextValue = Library & {
  ready: boolean
  storageError: boolean
  lastSpaceId: string | null
  remember: (id: string | null) => void
  commit: Repository['commit']
  pendingNotes: Set<string>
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

/** A leitura acontece no cliente. Só uma chave ausente autoriza os exemplos. */
export function LibraryProvider({ children }: { children: ReactNode }) {
  const repo = useRef<Repository | null>(null)
  const [snapshot, setSnapshot] = useState<ReturnType<Repository['snapshot']>>()
  const [unreadable, setUnreadable] = useState(false)
  const [lastSpaceId, remember] = useState<string | null>(null)
  const [requestedNote, requestNote] = useState<NoteRequest | null>(null)

  function load() {
    try {
      const saved = readLibrary()
      repo.current = openRepository(saved ?? { spaces: examples(), profile: 'Marina Costa' }, !!saved)
      setSnapshot(repo.current.snapshot())
      setUnreadable(false)
    } catch { setUnreadable(true) }
  }
  useEffect(load, [])

  const commit: LibraryContextValue['commit'] = async (apply, noteKey) => {
    const current = repo.current
    if (!current) return { status: 'conflict', message: 'Aguarde a leitura dos dados.' }
    const result = await current.commit(apply, noteKey)
    setSnapshot(current.snapshot())
    return result
  }

  if (unreadable) return (
    <main className="mx-auto max-w-lg p-6">
      <Alert variant="destructive">
        <AlertDescription>
          Não foi possível ler a biblioteca. Os dados originais foram preservados.
          <Button onClick={load} variant="outline">Tentar novamente</Button>
        </AlertDescription>
      </Alert>
    </main>
  )
  return (
    <LibraryContext.Provider value={{
      spaces: snapshot?.data.spaces ?? [], profile: snapshot?.data.profile ?? '',
      ready: !!snapshot, storageError: !!snapshot?.storageError, pendingNotes: snapshot?.pendingNotes ?? new Set(),
      lastSpaceId, remember, commit, requestedNote, requestNote,
    }}>
      {children}
    </LibraryContext.Provider>
  )
}
