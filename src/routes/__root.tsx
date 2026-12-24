import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { LibraryProvider } from '@/components/library'
import styles from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Calango · Notas' },
    ],
    links: [
      { rel: 'stylesheet', href: styles },
      { rel: 'icon', href: '/calango.svg', type: 'image/svg+xml' },
    ],
  }),
  component: () => <LibraryProvider><Outlet /></LibraryProvider>,
  shellComponent: ({ children }) => (
    <html lang="pt-BR">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  ),
})
