import { useState } from 'react'
import { buildSceneReadout } from '../utils/sceneReadout.js'
import { hudLabelFor } from '../utils/hudLabels.js'

function ReadoutBody({ readout }) {
  return (
    <aside className="scene-readout hud-surface" aria-label={`Coordenadas de ${readout.name}`} tabIndex={0}>
      <dl className="scene-readout__entries">
        {readout.entries.map(({ label, value }) => {
          const { short, full } = hudLabelFor(label)

          return (
            <div key={label}>
              {/* Na tela: rótulo curto. Para o leitor de tela e para quem passa o
                  mouse (title), o texto completo. */}
              <dt className="hud-label">
                <span aria-hidden="true">
                  <span className="scene-readout__prompt">&gt; </span>
                  {short}
                </span>
                <span className="visually-hidden">{full}</span>
              </dt>
              <dd>{value}</dd>
            </div>
          )
        })}
      </dl>
      <p className="scene-readout__notice" role="note">{readout.scaleNotice}</p>
      {readout.appearanceNotice && (
        <p className="scene-readout__notice" role="note">{readout.appearanceNotice}</p>
      )}
    </aside>
  )
}

// Desktop: a leitura fica aberta no canto. Celular (startsCollapsed): um botão
// de toque no canto superior abre e fecha a leitura, para não cobrir a cena.
export function SceneReadout({ destination, startsCollapsed = false }) {
  const [isOpen, setIsOpen] = useState(!startsCollapsed)
  const readout = buildSceneReadout(destination)

  if (!startsCollapsed) return <ReadoutBody readout={readout} />

  return (
    <div className="scene-readout-dock">
      <button
        type="button"
        className="scene-readout-toggle hud-button"
        aria-expanded={isOpen}
        aria-controls="scene-readout-body"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? 'Fechar dados' : 'Dados do destino'}
      </button>
      {isOpen && (
        <div id="scene-readout-body">
          <ReadoutBody readout={readout} />
        </div>
      )}
    </div>
  )
}
