import { buildSceneReadout } from '../utils/sceneReadout.js'
import { hudLabelFor } from '../utils/hudLabels.js'

export function SceneReadout({ destination }) {
  const readout = buildSceneReadout(destination)

  return (
    <aside className="scene-readout" aria-label={`Coordenadas de ${readout.name}`} tabIndex={0}>
      <dl className="scene-readout__entries">
        {readout.entries.map(({ label, value }) => {
          const { short, full } = hudLabelFor(label)

          return (
            <div key={label}>
              {/* Na tela: rótulo curto. Para o leitor de tela e para quem passa o
                  mouse (title), o texto completo. */}
              <dt>
                <span aria-hidden="true" title={full}>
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
