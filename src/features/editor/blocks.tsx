import { GripVertical } from 'lucide-react'
import { DndPlugin, useDraggable, useDropLine } from '@platejs/dnd'
import { LinkPlugin, useLink } from '@platejs/link/react'
import { ListPlugin, useTodoListElement, useTodoListElementState } from '@platejs/list/react'
import { KEYS, type TLinkElement } from 'platejs'
import { PlateElement, type PlateElementProps } from 'platejs/react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table'

function DraggableBlock({ children, editor, element }: PlateElementProps) {
  const { nodeRef, previewRef, handleRef, isDragging } = useDraggable({ element })
  const { dropLine } = useDropLine({ id: element.id as string })

  function move(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    event.stopPropagation()
    const path = editor.api.findPath(element)
    if (!path) return
    const index = path[0] + (event.key === 'ArrowUp' ? -1 : 1)
    if (index < 0 || index >= editor.children.length) return
    const handle = event.currentTarget
    editor.tf.moveNodes({ at: path, to: [index] })
    requestAnimationFrame(() => handle.focus())
  }

  return (
    <div ref={nodeRef} className="note-block" data-dragging={isDragging || undefined} data-drop={dropLine || undefined}>
      <div contentEditable={false} className="block-gutter">
        <Button ref={handleRef} variant="ghost" size="icon-sm" type="button" className="block-handle"
          aria-label="Mover bloco" title="Arraste ou use as setas ↑ e ↓" aria-keyshortcuts="ArrowUp ArrowDown"
          onKeyDown={move}>
          <GripVertical />
        </Button>
      </div>
      <div ref={previewRef}>{children}</div>
    </div>
  )
}

// Apenas os blocos na raiz são alvos. Uma tabela ou citação se move inteira.
export const draggable = DndPlugin.configure({
  render: { aboveNodes: ({ path }) => path.length === 1 ? props => <DraggableBlock {...props} /> : undefined },
})

function Task({ element, children }: PlateElementProps) {
  const { checkboxProps } = useTodoListElement(useTodoListElementState({ element }))
  return (
    <div className="note-task">
      <span contentEditable={false}>
        <Checkbox aria-label="Concluir tarefa" {...checkboxProps} />
      </span>
      <span data-checked={checkboxProps.checked}>{children}</span>
    </div>
  )
}

export const lists = ListPlugin.configure({
  render: {
    belowNodes: props => props.element.listStyleType === KEYS.listTodo
      ? props => <Task {...props} />
      : ListPlugin.render.belowNodes?.(props),
  },
})

export const links = LinkPlugin.withComponent(function Link(props: PlateElementProps<TLinkElement>) {
  const { props: anchor } = useLink(props)
  return <PlateElement {...props} as="a" attributes={{ ...props.attributes, ...anchor, rel: 'noopener noreferrer' }} />
})

export const blockComponents = {
  [KEYS.hr]: (props: PlateElementProps) => (
    <PlateElement {...props}>
      <div contentEditable={false} className="py-3"><Separator /></div>
      {props.children}
    </PlateElement>
  ),
  [KEYS.table]: (props: PlateElementProps) => (
    <PlateElement {...props}>
      <Table className="table-fixed"><TableBody>{props.children}</TableBody></Table>
    </PlateElement>
  ),
  [KEYS.tr]: ({ attributes, children }: PlateElementProps) => <TableRow {...attributes}>{children}</TableRow>,
  [KEYS.th]: ({ attributes, children }: PlateElementProps) => <TableHead {...attributes} className="border bg-muted">{children}</TableHead>,
  [KEYS.td]: ({ attributes, children }: PlateElementProps) => <TableCell {...attributes} className="border">{children}</TableCell>,
}
