import type { Ref } from 'react'
import { Ellipsis, Pencil, SquarePen, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription } from '@/components/ui/empty'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from '@/components/ui/item'
import { dateLabel, notePreview, type Note } from '@/lib/notes'

type NoteListProps = {
  notes: Note[]
  active?: { id: string; isNew?: boolean; ref: Ref<HTMLDivElement> }
  onOpen: (note?: Note) => void
  onDelete: (note: Note) => void
}

export function NoteList({ notes, active, onOpen, onDelete }: NoteListProps) {
  if (!notes.length) {
    return (
      <Empty className="gap-4 py-24 md:py-24">
        <EmptyDescription className="text-base">Esta categoria ainda está vazia.</EmptyDescription>
        <Button onClick={() => onOpen()}><SquarePen />Criar primeira nota</Button>
      </Empty>
    )
  }
  return (
    <ItemGroup className="notes" aria-label="Notas">
      {notes.map(note => (
        <Item key={note.id} role="listitem" className="note sheet"
          data-new={active?.isNew && active.id === note.id ? '' : undefined}
          ref={active?.id === note.id ? active.ref : undefined} data-open={active?.id === note.id || undefined}>
          <NoteSummary note={note} onOpen={() => onOpen(note)} onDelete={() => onDelete(note)} />
          <span className="paper-coil" aria-hidden="true" />
        </Item>
      ))}
    </ItemGroup>
  )
}

// A prévia acompanha a folha durante a transição, sem duplicar controles interativos.
export function NoteSummary({ note, onOpen, onDelete }: { note: Note; onOpen?: () => void; onDelete?: () => void }) {
  return (
    <ItemContent className="note-summary">
      <ItemHeader className="note-heading">
        <ItemTitle>
          {onOpen
            ? <h2><Button variant="ghost" className="open-note" onClick={onOpen} aria-haspopup="dialog">{note.title}</Button></h2>
            : <span className="open-note">{note.title}</span>}
        </ItemTitle>
        <time dateTime={new Date(note.updated).toISOString()}>{dateLabel(note.updated)}</time>
        <ItemActions>
          {onOpen ? <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="options" aria-label={'Opções de ' + note.title}>
                <Ellipsis className="size-[20px]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onSelect={onOpen}><Pencil />Editar nota</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 />Excluir nota</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> : <span className="options"><Ellipsis size={20} /></span>}
        </ItemActions>
      </ItemHeader>
      <ItemDescription className="note-preview">{notePreview(note.body).trim() || 'Sem conteúdo'}</ItemDescription>
    </ItemContent>
  )
}
