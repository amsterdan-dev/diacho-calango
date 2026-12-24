import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react'
import { motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useLibrary, StorageWarning } from '@/features/library/library'
import { AppHeader } from './app-header'
import { WorkspaceCover } from '@/features/covers/workspace-cover'
import { animals } from '@/features/covers/animals'
import type { Workspace } from '@/features/library/model'

type ScrollScene = { position: MotionValue<number>; reduced: boolean }

function Opening({ position, reduced }: ScrollScene) {
  const drift = useTransform(position, [0, 1], ['0%', '24%'])
  return (
    <section className="home-intro" aria-labelledby="home-title">
      <p className="home-motto">Um canto para guardar suas ideias</p>
      <h1 id="home-title">
        <span className="sr-only">Diacho Calango</span>
        <svg aria-hidden="true" viewBox="0 0 1000 72" preserveAspectRatio="none">
          <text x="0" y="71" textLength="427" lengthAdjust="spacingAndGlyphs">DIACHO</text>
          <text x="552" y="71" textLength="448" lengthAdjust="spacingAndGlyphs">CALANGO</text>
        </svg>
      </h1>
      <motion.div className="home-mascot" style={{ y: reduced ? 0 : drift }}>
        <motion.img src="/calango.webp" srcSet="/calango-640.webp 640w, /calango.webp 1024w"
          sizes="(max-aspect-ratio: 1/1) min(89vw, 47vh), min(37vw, 68vh)" width="1024" height="1536" fetchPriority="high" draggable={false}
          alt="Calango verde com pintas azuis e a cauda curvada sobre uma pedra alaranjada."
          initial={reduced ? false : { y: '8%', rotate: -3 }} animate={{ y: '0%', rotate: 0 }}
          transition={{ duration: reduced ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }} />
      </motion.div>
    </section>
  )
}

function WorkspaceSection({ space, index, position, reduced, active }: ScrollScene & {
  space: Workspace; index: number; active: boolean
}) {
  const categories = space.categories.length
  const notes = space.categories.reduce((count, category) => count + category.notes.length, 0)
  const length = [...space.name].length
  const drift = useTransform(position, [index - 1, index, index + 1], ['-18%', '0%', '18%'])
  const tilt = useTransform(position, [index - 1, index, index + 1], [-5, 0, 5])
  return (
    <section className="workspace-page" data-workspace={space.id} aria-label={space.name}>
      <WorkspaceCover icon={space.icon} long={length > 10} lazy={!active} style={reduced ? undefined : { y: drift, rotate: tilt }} />
      <div className="workspace-entry" data-active={active} data-size={length > 24 ? 'long' : length > 10 ? 'medium' : 'short'}>
        <h2>
          <Button asChild variant="link" className="workspace-link">
            <Link to="/workspaces/$workspaceId" params={{ workspaceId: space.id }}>
              <span>{space.name}</span><ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </h2>
        <p className="workspace-summary">
          {categories} {categories === 1 ? 'categoria' : 'categorias'}
          <span aria-hidden="true">·</span>
          {notes} {notes === 1 ? 'nota' : 'notas'}
        </p>
      </div>
    </section>
  )
}

type NavigatorProps = {
  current: number
  spaces: Workspace[]
  goTo: (index: number) => void
}

function SectionNavigator({ current, spaces, goTo }: NavigatorProps) {
  const labels = ['Início', ...spaces.map(space => space.name)]
  return (
    <nav className="picker-nav" aria-label="Percorrer workspaces">
      <Button variant="ghost" size="icon" aria-label="Workspace anterior" disabled={current === 0}
        onClick={() => goTo(current - 1)}><ArrowUp /></Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="picker-index" aria-label={'Ir para seção. Atual: ' + labels[current]}>
            <span className="truncate" aria-live="polite">{labels[current]}</span>
            <Separator className="index-track">
              <div style={{ width: 100 / labels.length + '%', transform: 'translateX(' + current * 100 + '%)' }} />
            </Separator>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="section-menu" sideOffset={8}>
          {labels.map((label, index) => (
            <DropdownMenuItem key={spaces[index - 1]?.id ?? 'start'} aria-current={current === index ? 'location' : undefined}
              onSelect={() => goTo(index)}>
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" size="icon" aria-label="Próximo workspace" disabled={current === spaces.length}
        onClick={() => goTo(current + 1)}><ArrowDown /></Button>
    </nav>
  )
}

export function WorkspacePicker() {
  const { spaces, lastSpaceId, storageError, ready } = useLibrary()
  const viewport = useRef<HTMLDivElement>(null)
  // A capa ocupa a posição zero. A posição fracionária acompanha a rolagem sem renderizar a lista a cada quadro.
  const initial = spaces.findIndex(space => space.id === lastSpaceId) + 1
  const [current, setCurrent] = useState(initial)
  const position = useMotionValue(initial)
  const reduced = useReducedMotion()
  const count = spaces.length + 1
  const sky = useTransform(position, Array.from({ length: count }, (_, i) => i),
    ['#a7ccd9', ...spaces.map(space => animals[space.icon].color)])

  useLayoutEffect(() => {
    const el = viewport.current
    if (!el) return
    el.scrollTop = initial * el.clientHeight
    position.set(initial)
    setCurrent(initial)
  }, [initial, position])

  function scrollToSection(index: number) {
    const el = viewport.current
    if (!el || index < 0 || index >= count) return
    el.scrollTo({ top: index * el.clientHeight, behavior: reduced ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const el = viewport.current
    if (!el) return
    const indexAtCenter = () => Math.max(0, Math.min(count - 1, Math.round(el.scrollTop / el.clientHeight)))
    if (reduced) scrollToSection(indexAtCenter())
    function track() {
      position.set(el!.scrollTop / el!.clientHeight)
      const index = indexAtCenter()
      setCurrent(index)
      if (document.activeElement?.matches('.workspace-link')) {
        const focused = index ? el!.querySelectorAll<HTMLElement>('.workspace-link')[index - 1] : el
        focused?.focus({ preventScroll: true })
      }
    }

    // Um passo da roda pode ser menor que o limite do encaixe nativo.
    // Agrupe a inércia do trackpad para não pular vários workspaces.
    let lastEvent = -Infinity
    let distance = 0
    let moved = false
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      event.preventDefault()
      if (event.timeStamp - lastEvent > 160 || Math.sign(event.deltaY) !== Math.sign(distance)) {
        distance = 0
        moved = false
      }
      lastEvent = event.timeStamp
      distance += event.deltaY * (event.deltaMode === 0 ? 1 : 40)
      if (!moved && Math.abs(distance) >= 22) {
        moved = true
        scrollToSection(indexAtCenter() + Math.sign(distance))
      }
    }

    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          document.querySelector('[role="dialog"], [role="menu"]')) return
      const index = indexAtCenter()
      const keys: Record<string, number> = {
        ArrowDown: index + 1, PageDown: index + 1, End: count - 1,
        ArrowUp: index - 1, PageUp: index - 1, Home: 0,
      }
      if (!Object.hasOwn(keys, event.key)) return
      event.preventDefault()
      scrollToSection(keys[event.key])
    }

    el.addEventListener('scroll', track, { passive: true })
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', keydown)
    return () => {
      el.removeEventListener('scroll', track)
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', keydown)
    }
  }, [count, reduced, position])

  return (
    <main className="workspace-picker" aria-busy={!ready} data-workspace={spaces[current - 1]?.id ?? 'intro'}>
      <motion.div className="home-sky" aria-hidden="true" style={{ backgroundColor: sky }} />
      {ready && <AppHeader onStart={() => scrollToSection(0)}>
        {spaces.length > 0 && <SectionNavigator current={current} spaces={spaces} goTo={scrollToSection} />}
      </AppHeader>}
      {storageError && <div className="picker-warning"><StorageWarning /></div>}
      <ScrollArea viewportRef={viewport} className="workspace-scroll">
        <Opening position={position} reduced={reduced} />
        {spaces.map((space, i) => (
          <WorkspaceSection key={space.id} space={space} index={i + 1} active={current === i + 1}
            position={position} reduced={reduced} />
        ))}
      </ScrollArea>
    </main>
  )
}
