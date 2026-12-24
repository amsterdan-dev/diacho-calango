import { motion, type MotionStyle } from 'motion/react'
import type { AnimalId } from '@/lib/animals'

type CoverProps = {
  icon: AnimalId
  long?: boolean
  style?: MotionStyle
  lazy?: boolean
  thumbnail?: boolean
}

export function WorkspaceCover({ icon, long, style, lazy, thumbnail }: CoverProps) {
  return (
    <motion.span className="workspace-cover sheet" data-icon={icon} data-long={long}
      aria-hidden="true" style={style}>
      <img src={`/animais/${thumbnail ? 'miniaturas/' : ''}${icon}.webp`} alt="" draggable={false}
        loading={lazy ? 'lazy' : 'eager'} decoding={thumbnail ? 'async' : 'sync'} />
    </motion.span>
  )
}
