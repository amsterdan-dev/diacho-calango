import { useRef, useState, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { animalIds, animals, nextAnimal, type AnimalId } from '@/features/covers/animals'
import type { Workspace } from '@/features/library/model'
import { WorkspaceCover } from '@/features/covers/workspace-cover'

type Props = {
  spaces: Workspace[]
  onClose: () => void
} & (
  | { onCreate: (name: string, icon: AnimalId) => Promise<string | undefined>; initialIcon?: never; onChoose?: never }
  | { onCreate?: never; initialIcon: AnimalId; onChoose: (icon: AnimalId) => void }
)

export function WorkspaceCoverDialog({ spaces, onClose, onCreate, initialIcon, onChoose }: Props) {
  const [selected, select] = useState(() => initialIcon ?? nextAnimal(spaces.map(space => space.icon)))
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const animal = animals[selected]
  const usedBy = spaces.filter(space => space.icon === selected)

  function navigateGrid(event: KeyboardEvent<HTMLDivElement>) {
    const grid = event.currentTarget
    const columns = Number(getComputedStyle(grid).getPropertyValue('--columns'))
    const options = Array.from(grid.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
    const index = options.findIndex(option => option === event.target)
    const destination: Record<string, number> = {
      ArrowLeft: index - 1, ArrowRight: index + 1, ArrowUp: index - columns, ArrowDown: index + columns,
      Home: 0, End: options.length - 1,
    }
    if (index < 0 || !Object.hasOwn(destination, event.key)) return
    event.preventDefault()
    const next = destination[event.key]
    if (!options[next]) return
    select(animalIds[next])
    options[next].focus()
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent className="create-dialog" aria-describedby={undefined}
        onOpenAutoFocus={event => {
          if (document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
          const current = form.current?.querySelector<HTMLElement>('[aria-checked="true"]')
          current?.scrollIntoView({ block: 'nearest' })
          if (onChoose && current) {
            event.preventDefault()
            current.focus({ preventScroll: true })
          }
        }}
        onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus({ preventScroll: true })
        }}>
        <form ref={form} onSubmit={async event => {
          event.preventDefault()
          if (onChoose) return onChoose(selected)
          const problem = await onCreate(input.current!.value.trim(), selected)
          if (problem) {
            setError(problem)
            input.current?.focus()
          }
        }}>
          <DialogHeader className="create-heading">
            <DialogTitle>{onCreate ? 'Novo workspace' : 'Trocar capa'}</DialogTitle>
            {onCreate && (
              <Field data-invalid={!!error} className="gap-1">
                <FieldLabel htmlFor="workspace-name" className="sr-only">Nome do workspace</FieldLabel>
                <Input ref={input} id="workspace-name" name="name" placeholder="Nome do workspace" maxLength={45}
                  autoComplete="off" aria-invalid={!!error} aria-describedby={error ? 'workspace-error' : undefined}
                  onChange={() => { if (error) setError('') }} />
                {error && <FieldError id="workspace-error">{error}</FieldError>}
              </Field>
            )}
          </DialogHeader>

          <ScrollArea className="cover-scroll">
            <ToggleGroup type="single" role="radiogroup" aria-label="Capa do workspace" className="cover-grid"
              value={selected} spacing={2} onKeyDownCapture={navigateGrid}
              onValueChange={value => { if (value) select(value as AnimalId) }}>
              {animalIds.map(id => {
                const { name, color } = animals[id]
                return (
                  <ToggleGroupItem key={id} value={id} className="cover-option" aria-label={name} data-long={name.length > 22}
                    aria-description={color.toUpperCase()}>
                    <span className="home-sky" style={{ backgroundColor: color }} aria-hidden="true" />
                    <WorkspaceCover icon={id} thumbnail lazy />
                    <span className="cover-caption">
                      <span>{name}</span>
                      <small>{color.toUpperCase()}</small>
                    </span>
                    {id === selected && <span className="cover-check"><Check aria-hidden="true" /></span>}
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          </ScrollArea>

          <DialogFooter className="create-actions">
            <div className="chosen-cover" aria-live="polite" aria-atomic="true">
              <span className="cover-swatch" style={{ backgroundColor: animal.color }} />
              <div>
                <span>{animal.name}</span>
                {usedBy.length > 0 && <small>Também em {usedBy.map(space => space.name).join(', ')}</small>}
              </div>
            </div>
            <DialogClose asChild><Button type="button" variant="ghost">Cancelar</Button></DialogClose>
            <Button type="submit">{onCreate ? 'Criar workspace' : 'Usar capa'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
