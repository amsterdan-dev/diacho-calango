import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { redact } from '@tanstack/redact/vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  optimizeDeps: {
    include: [
      'platejs', 'platejs/react', '@platejs/basic-nodes/react', '@platejs/code-block', '@platejs/code-block/react',
      '@platejs/dnd', '@platejs/floating', '@platejs/indent/react', '@platejs/link', '@platejs/link/react',
      '@platejs/list', '@platejs/list/react', '@platejs/markdown', '@platejs/table', '@platejs/table/react',
      'react-dnd', 'react-dnd-html5-backend', 'react-dnd-touch-backend', 'remark-gfm', 'cmdk', 'motion/react',
    ],
  },
  ssr: { noExternal: true },
  plugins: [tanstackStart(), react(), redact(), tailwindcss()],
})
