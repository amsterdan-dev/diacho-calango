import { useId, type Ref } from 'react'

// O mapa fica parado na janela de leitura. A lista real passa por baixo dele.
export function NoteRoll({ ref }: { ref: Ref<SVGFilterElement> }) {
  const id = useId()
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter ref={ref} id={id} x="0" y="0" width="100%" height="100%" style={{ colorInterpolationFilters: 'sRGB' }}>
          <feFlood style={{ floodColor: '#808000' }} result="flat" />
          <feImage width="100%" preserveAspectRatio="none" result="top" />
          <feImage width="100%" preserveAspectRatio="none" result="bottom" />
          <feMerge result="map">
            <feMergeNode in="flat" />
            <feMergeNode in="top" />
            <feMergeNode in="bottom" />
          </feMerge>
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="paper" />
          <feColorMatrix in="map" values="0 0 0 0 .12  0 0 0 0 .10  0 0 0 0 .08  0 0 .45 0 0" />
          <feComposite in2="paper" operator="atop" />
        </filter>
      </defs>
    </svg>
  )
}
