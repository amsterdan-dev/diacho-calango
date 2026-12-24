import {
  Heading1, Heading2, Heading3, List, ListChecks, ListOrdered, Minus, Quote, SquareCode, Table2, Type,
} from 'lucide-react'
import { toggleCodeBlock } from '@platejs/code-block'
import { createVirtualRef } from '@platejs/floating'
import { toggleList } from '@platejs/list'
import { getEmptyTableNode } from '@platejs/table'
import { KEYS, type TRange } from 'platejs'
import { createPlatePlugin, useEditorRef, type PlateEditor } from 'platejs/react'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'

const blocks = [
  [KEYS.p, 'Texto', Type],
  [KEYS.h1, 'Título 1', Heading1],
  [KEYS.h2, 'Título 2', Heading2],
  [KEYS.h3, 'Título 3', Heading3],
  [KEYS.ul, 'Lista com marcadores', List],
  [KEYS.ol, 'Lista numerada', ListOrdered],
  [KEYS.listTodo, 'Lista de tarefas', ListChecks],
  [KEYS.blockquote, 'Citação', Quote],
  [KEYS.codeBlock, 'Bloco de código', SquareCode],
  [KEYS.table, 'Tabela', Table2],
  [KEYS.hr, 'Divisor', Minus],
] as const

// A busca fica fora do documento. O salvamento automático nunca grava um comando incompleto.
export function blockMenuPlugin(open: (range: TRange) => void) {
  return createPlatePlugin({ key: 'blockMenu' }).overrideEditor(({ editor, tf: { insertText } }) => ({
    transforms: {
      insertText(text, options) {
        if (text === '/' && !options?.at && editor.selection && !editor.api.isExpanded()) {
          const [node, path] = editor.api.block() ?? []
          const before = editor.api.string(editor.api.range('before', editor.selection))
          if (node && path?.length === 1 && !editor.api.isVoid(node) && /^\s?$/.test(before)) {
            open(editor.selection)
            return
          }
        }
        insertText(text, options)
      },
    },
  }))
}

function changeBlock(editor: PlateEditor, type: string) {
  const entry = editor.api.block()
  if (!entry) return
  const [node, path] = entry

  if (type === KEYS.table || type === KEYS.hr) {
    const index = path[0] + (editor.api.isEmpty(node) ? 0 : 1)
    const block = type === KEYS.table
      ? getEmptyTableNode(editor, { colCount: 2, rowCount: 3, header: true })
      : { type, children: [{ text: '' }] }
    editor.tf.withoutNormalizing(() => {
      if (index === path[0]) editor.tf.removeNodes({ at: path })
      editor.tf.insertNodes(block, { at: [index] })
      if (!editor.children[index + 1]) editor.tf.insertNodes(editor.api.create.block(), { at: [index + 1] })
      editor.tf.select(editor.api.start([type === KEYS.table ? index : index + 1]))
    })
    return
  }

  if (node.listStyleType === type) return
  if (type === KEYS.codeBlock) {
    // Os nós de link não têm representação dentro de código. Preserve o rótulo.
    editor.tf.unwrapNodes({ at: path, match: { type: KEYS.link } })
  }
  if (node.listStyleType) editor.tf.unsetNodes(['indent', 'listStyleType', 'listStart', 'checked'], { at: path })
  editor.tf.setNodes({ type: KEYS.p }, { at: path })
  switch (type) {
    case KEYS.ul:
    case KEYS.ol:
    case KEYS.listTodo:
      toggleList(editor, { listStyleType: type })
      break
    case KEYS.blockquote:
      editor.tf.toggleBlock(KEYS.blockquote, { wrap: true })
      break
    case KEYS.codeBlock:
      toggleCodeBlock(editor)
      break
    default:
      editor.tf.setNodes({ type }, { at: path })
  }
}

type MenuProps = { range: TRange; onClose: () => void; workspace: string }

export function BlockMenu({ range, onClose, workspace }: MenuProps) {
  const editor = useEditorRef()
  function finish(type?: string) {
    onClose()
    editor.tf.select(range)
    if (type === '/') editor.tf.insertText('/', { at: range })
    else if (type) editor.tf.withNewBatch(() => changeBlock(editor, type))
    editor.tf.focus()
  }

  return (
    <Popover open onOpenChange={open => { if (!open) onClose() }}>
      <PopoverAnchor virtualRef={createVirtualRef(editor, range)} />
      <PopoverContent data-workspace={workspace} align="start" sideOffset={8} collisionPadding={12}
        aria-label="Escolher bloco" className="w-60 rounded-xl p-0 shadow-lg"
        onCloseAutoFocus={event => event.preventDefault()}
        onEscapeKeyDown={event => { event.preventDefault(); finish() }}>
        <Command label="Blocos" loop>
          <CommandInput placeholder="Buscar bloco…" onKeyDown={event => {
            if (!event.currentTarget.value && (event.key === '/' || event.key === 'Backspace')) {
              event.preventDefault()
              finish(event.key === '/' ? '/' : undefined)
            }
          }} />
          <CommandList className="max-h-[min(21rem,calc(var(--radix-popover-content-available-height)-44px))] p-1">
            <CommandEmpty>Nenhum bloco encontrado.</CommandEmpty>
            {blocks.map(([type, label, Icon]) => (
              <CommandItem key={type} value={label} keywords={[label.normalize('NFD').replace(/\p{M}/gu, '')]}
                className="cursor-pointer gap-3 rounded-lg py-2 data-[selected=true]:bg-[var(--chosen)] data-[selected=true]:text-[var(--workspace-ink)]"
                onSelect={() => finish(type)}>
                <Icon />{label}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
