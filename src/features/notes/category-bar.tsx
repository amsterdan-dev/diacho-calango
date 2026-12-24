import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, LayoutGrid, Plus, SquarePen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import type { Category } from '@/features/library/model'

type CategoryBarProps = {
  index: number
  target: number
  categories: Category[]
  onSelect: (index: number) => void
  onAdd: () => void
}

export function CategoryBar({ index, target, categories, onSelect, onAdd }: CategoryBarProps) {
  const active = categories[index]
  const count = categories.length
  return (
    <nav className="picker-nav category-nav" aria-label="Categorias">
      <Button variant="ghost" size="icon" aria-label="Categoria anterior" disabled={target === 0}
        onClick={() => onSelect(target - 1)}><ArrowLeft /></Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="picker-index" title={active.name} aria-label={'Categoria atual: ' + active.name}>
            <span className="truncate" aria-live="polite">{active.name}</span>
            <Separator className="index-track">
              <div style={{ width: 100 / count + '%', transform: 'translateX(' + index * 100 + '%)' }} />
            </Separator>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="section-menu" sideOffset={8}>
          {categories.map((category, i) => (
            <DropdownMenuItem key={category.id} aria-current={i === index ? 'true' : undefined} onSelect={() => onSelect(i)}>
              {category.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onAdd}><Plus />Nova categoria</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" size="icon" aria-label="Próxima categoria" disabled={target === count - 1}
        onClick={() => onSelect(target + 1)}><ArrowRight /></Button>
    </nav>
  )
}

type NoteToolsProps = {
  name: string
  closing: boolean
  onNew: () => void
  onOverview?: () => void
}

export function NoteTools({ name, closing, onNew, onOverview }: NoteToolsProps) {
  return (
    <div className="note-tools" inert={closing}>
      <div className="notebook-heading">
        <Button asChild variant="ghost" className="workspace-back">
          <Link to="/" resetScroll={false} aria-label="Voltar aos workspaces" title="Voltar aos workspaces">
            <ArrowLeft aria-hidden="true" /><span>Voltar aos workspaces</span>
          </Link>
        </Button>
        <h1 className="workspace-name" data-long={name.length > 18}>{name}</h1>
        <Button variant="ghost" className="show-overview" onClick={onOverview} disabled={!onOverview}
          aria-label="Visão geral" aria-haspopup="dialog" title="Visão geral">
          <LayoutGrid aria-hidden="true" /><span>Visão geral</span>
        </Button>
        <Button variant="ghost" className="new-note" aria-label="Nova nota" onClick={onNew}>
          <SquarePen /><span>Nova nota</span>
        </Button>
      </div>
    </div>
  )
}
