import { useLayoutEffect, useMemo, useState } from 'react'
import { BasicBlocksPlugin, BoldPlugin, CodePlugin, ItalicPlugin, StrikethroughPlugin } from '@platejs/basic-nodes/react'
import { CodeBlockPlugin } from '@platejs/code-block/react'
import { DndScroller } from '@platejs/dnd'
import { IndentPlugin } from '@platejs/indent/react'
import { markdown, fromMarkdown, serializeDraft } from './markdown'
import { keyboard } from './keyboard'
import { TablePlugin } from '@platejs/table/react'
import { KEYS, type TRange } from 'platejs'
import { Plate, PlateContent, usePlateEditor } from 'platejs/react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { TouchBackend } from 'react-dnd-touch-backend'
import { blockComponents, draggable, links, lists } from './blocks'
import { BlockMenu, blockMenuPlugin } from './block-menu'
import { SelectionTools } from './selection-tools'
import { searchDecorator, searchMatch, useLargeHighlights } from './search-matches'

const indent = IndentPlugin.configure({
  inject: { targetPlugins: [KEYS.p, ...KEYS.heading], excludeBelowPlugins: [KEYS.table] },
  options: { offset: 24 },
})

type Props = {
  initial: string
  term?: string
  workspace: string
  viewport: React.RefObject<HTMLDivElement | null>
  onChange: (value: string | null) => void
  onError: () => void
}

export default function VisualEditor({ initial, term, workspace, viewport, onChange, onError }: Props) {
  const [menu, setMenu] = useState<TRange | null>(null)
  const [touch] = useState(() => navigator.maxTouchPoints > 0)
  const decorate = useMemo(() => term ? searchDecorator(term) : undefined, [term])
  const editor = usePlateEditor({
    plugins: [
      BasicBlocksPlugin, BoldPlugin, CodePlugin, ItalicPlugin, StrikethroughPlugin, CodeBlockPlugin, TablePlugin, indent, lists, links,
      draggable, markdown, searchMatch, blockMenuPlugin(setMenu), keyboard,
    ],
    override: { components: blockComponents },
    value: editor => fromMarkdown(editor, initial, onError),
  })

  useLargeHighlights(viewport, term)
  // Aguarde a montagem do Plate. Reposicionar só na abertura deixa a leitura
  // e a edição livres, mesmo quando o texto muda ou a nota é salva.
  useLayoutEffect(() => {
    if (!term) return
    const frame = requestAnimationFrame(() => {
      const view = viewport.current
      const match = view?.querySelector('mark')
      if (!view || !match) return
      const box = match.getClientRects()[0]
      if (box) view.scrollTop += box.top - view.getBoundingClientRect().top - (view.clientHeight - box.height) / 2
    })
    return () => cancelAnimationFrame(frame)
  }, [term, viewport])
  return (
    <DndProvider backend={touch ? TouchBackend : HTML5Backend} options={touch ? { enableMouseEvents: true } : undefined}>
      <Plate editor={editor} onValueChange={() => onChange(serializeDraft(editor))}>
        <PlateContent className="note-text" aria-label="Conteúdo da nota" decorate={decorate}
          onKeyDownCapture={event => {
            if (event.target !== event.currentTarget || event.nativeEvent.isComposing) return
            if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
              // Tab pode chegar antes de selectionchange sincronizar o clique com o Slate.
              const selection = window.getSelection()
              if (selection?.anchorNode && event.currentTarget.contains(selection.anchorNode)) {
                const range = editor.api.toSlateRange(selection, { exactMatch: false, suppressThrow: true })
                if (range) editor.tf.select(range)
              }
              if (editor.tf.tab({ reverse: event.shiftKey })) event.preventDefault()
              event.stopPropagation()
            }
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'u') event.preventDefault()
          }}
          placeholder="Digite / para escolher um bloco…" />
        <DndScroller containerRef={viewport} height={55} />
        <SelectionTools workspace={workspace} />
        {menu && <BlockMenu range={menu} workspace={workspace} onClose={() => setMenu(null)} />}
      </Plate>
    </DndProvider>
  )
}
