import { KEYS, RangeApi } from 'platejs'
import { createPlatePlugin } from 'platejs/react'

// Deixe a navegação do diálogo receber Tab quando o bloco não o utiliza.
// Dentro de tabelas, a primeira e a última célula também oferecem saída.
export const keyboard = createPlatePlugin({ key: 'notebookKeyboard' })
  .overrideEditor(({ editor, tf: { tab, normalizeNode } }) => ({
    transforms: {
      tab(options) {
        const before = editor.selection
        const block = editor.api.block()?.[0]
        const inTable = editor.api.above({ match: { type: KEYS.table } })
        if (!inTable && block && !block.listStyleType &&
            (block.type === KEYS.p || KEYS.heading.some(type => type === block.type))) return false
        const handled = tab(options)
        if (inTable && before && editor.selection && RangeApi.equals(before, editor.selection)) return false
        return handled
      },
      normalizeNode(entry, options) {
        // Um item arrastado para cima do pai não pode começar no nível 2.
        // A normalização serve tanto ao arraste quanto ao teclado e ao desfazer.
        const [, path] = entry
        if (!path.length) {
          let depth = 0
          for (const [index, child] of editor.children.entries()) {
            const level = child.listStyleType ? Number(child.indent ?? 1) : 0
            if (level > depth + 1) {
              editor.tf.setNodes({ indent: depth + 1 }, { at: [index] })
              return
            }
            depth = level
          }
        }
        normalizeNode(entry, options)
      },
    },
  }))
