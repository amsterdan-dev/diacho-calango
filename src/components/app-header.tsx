import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, Settings, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useLibrary } from './library'
import { NoteSearch } from './note-search'
import type { Workspace } from '@/lib/notes'

type HeaderProps = { children: ReactNode } & (
  | { onStart: () => void; onSettings?: never; space?: never }
  | { onSettings: () => void; onStart?: never; space: Workspace }
)

export function AppHeader({ children, onStart, onSettings, space }: HeaderProps) {
  const { profile, ask } = useLibrary()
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
    </header>
  )
}
