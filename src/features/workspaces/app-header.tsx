import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, Settings, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useLibrary } from '@/features/library/library'
import { NoteSearch } from '@/features/search/note-search'
import { createSpace } from '@/features/library/changes'
import { nameProblem, type Workspace } from '@/features/library/model'
import type { AnimalId } from '@/features/covers/animals'
import { NameDialog } from '@/components/name-dialog'
import { WorkspaceCoverDialog } from './workspace-cover-dialog'

type HeaderProps = { children: ReactNode } & (
  | { onStart: () => void; onSettings?: never; space?: never }
  | { onSettings: () => void; onStart?: never; space: Workspace }
)

export function AppHeader({ children, onStart, onSettings, space }: HeaderProps) {
  const { profile, spaces, lastSpaceId, remember, commit } = useLibrary()
  const [prompt, setPrompt] = useState<'profile' | 'workspace' | null>(null)
  const [error, setError] = useState('')

  function ask(kind: typeof prompt) {
    setError('')
    setPrompt(kind)
  }

  async function createWorkspace(name: string, icon: AnimalId) {
    const problem = nameProblem(name, spaces)
    if (problem) return problem
    const id = crypto.randomUUID()
    const result = await commit(createSpace({
      id, name, icon,
      categories: [{ id: crypto.randomUUID(), name: 'Geral', notes: [] }],
    }))
    if (result.status === 'conflict') return result.message
    remember(id)
    ask(null)
  }

  async function saveProfile(name: string) {
    if (!name) return setError('Preencha o nome.')
    const result = await commit(data => ({ ...data, profile: name }))
    if (result.status === 'conflict') return setError(result.message)
    ask(null)
  }

  const initials = profile.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  const brand = <><span aria-hidden="true" />Diacho Calango</>
  return (
    <header className="picker-header">
      {onStart ? (
        <Button variant="ghost" className="picker-brand" onClick={onStart} aria-label="Diacho Calango, voltar ao início">{brand}</Button>
      ) : (
        <Button asChild variant="ghost" className="picker-brand">
          <Link to="/" resetScroll={false} aria-label="Workspaces" title="Voltar aos workspaces">{brand}</Link>
        </Button>
      )}
      {children}
      <div className="picker-account">
        <NoteSearch space={space} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="profile-trigger rounded-full" aria-label="Menu do usuário">
              <Avatar className="size-9"><AvatarFallback className="avatar">{initials}</AvatarFallback></Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{profile}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => ask('profile')}><UserRound />Editar nome</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {onSettings ? (
          <Button variant="ghost" size="icon" onClick={onSettings} className="workspace-action settings-trigger"
            aria-label="Configurações do workspace" aria-haspopup="dialog" title="Configurações do workspace">
            <Settings aria-hidden="true" className="size-5" />
          </Button>
        ) : (
          <Button variant="ghost" onClick={() => ask('workspace')} className="workspace-action create-workspace"
            aria-label="Novo workspace" aria-haspopup="dialog">
            <Plus aria-hidden="true" /><span>Novo workspace</span>
          </Button>
        )}
      </div>
      {prompt === 'workspace' && (
        <WorkspaceCoverDialog spaces={spaces} onClose={() => ask(null)} onCreate={createWorkspace} />
      )}
      {prompt === 'profile' && (
        <NameDialog returnFocus={() => document.querySelector<HTMLElement>('.profile-trigger')?.focus()}
          heading="Perfil local" label="Seu nome" action="Salvar"
          workspace={space?.id ?? lastSpaceId ?? 'personal'} initialValue={profile}
          error={error} onClose={() => ask(null)} onConfirm={saveProfile} />
      )}
    </header>
  )
}
