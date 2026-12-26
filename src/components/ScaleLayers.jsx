// Camadas do mapa, da mais distante à mais próxima. É também a alternativa à
// pinça para quem usa teclado ou um dedo só (WCAG 2.5.1).

import { useEffect, useRef } from 'react'

export function ScaleLayers({ layers, scale, disabled, onSelectLayer }) {
  const listRef = useRef(null)

  // No celular a lista rola para o lado: a camada atual fica sempre à vista.
  useEffect(() => {
    listRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [scale.layerId])

  return (
    <section className="scale-layers hud-surface" aria-label="Camadas do mapa">
      <ol ref={listRef} reversed>
        {layers.toReversed().map(({ id, label }) => (
          <li key={id}>
            <button
              type="button"
              aria-current={scale.layerId === id ? 'true' : undefined}
              disabled={disabled}
              onClick={() => onSelectLayer(id)}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
      <p className="scale-layers__size">
        <span className="hud-label">Altura da vista</span> {scale.size}
      </p>
    </section>
  )
}
