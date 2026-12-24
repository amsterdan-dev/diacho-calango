import { motion, type MotionStyle } from 'motion/react'
import sizes from './sizes.json' with { type: 'json' }
import type { AnimalId } from './animals'

type CoverProps = {
  icon: AnimalId
  long?: boolean
  style?: MotionStyle
  lazy?: boolean
  thumbnail?: boolean
}

export function WorkspaceCover({ icon, long, style, lazy, thumbnail }: CoverProps) {
  const [small, medium, original] = sizes[icon]
  // A imagem é contida numa folha 4:3. Imagens altas usam só parte da largura.
  const scale = small / 384
  const width = (vw: number, vh: number) => `min(${vw * scale}vw, ${vh * scale}vh)`
  const portrait = long ? width(56, 27) : width(76, 34)
  const file = `${icon}.webp`
  return (
    <motion.span className="workspace-cover sheet" data-icon={icon} data-long={long}
      aria-hidden="true" style={style}>
      <img src={`/animais/${thumbnail ? 'miniaturas/' : ''}${icon}.webp`} alt="" draggable={false}
        srcSet={thumbnail ? undefined : `/animais/miniaturas/${file} ${small}w, /animais/medias/${file} ${medium}w, /animais/${file} ${original}w`}
        sizes={thumbnail ? undefined : `(max-aspect-ratio: 1/1) ${portrait}, ${width(42, 77)}`}
        loading={lazy ? 'lazy' : 'eager'} decoding={thumbnail ? 'async' : 'sync'} />
    </motion.span>
  )
}
