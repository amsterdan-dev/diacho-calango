import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { LibraryProvider } from '@/features/library/library'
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
      { rel: 'icon', href: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 32x32 48x48' },
      { rel: 'apple-touch-icon', href: '/calango-marca.png', sizes: '180x180' },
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
