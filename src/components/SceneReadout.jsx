import { buildSceneReadout } from '../utils/sceneReadout.js'

export function SceneReadout({ destination }) {
  const readout = buildSceneReadout(destination)

  return (
    <aside className="scene-readout hud-surface" aria-label={`Coordenadas de ${readout.name}`} tabIndex={0}>
      <dl className="scene-readout__entries">
        {readout.entries.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <details className="scene-readout__notice">
        <summary>Escala real, com partes ilustrativas. Saiba mais</summary>
        <p>{readout.scaleNotice}</p>
        {readout.appearanceNotice && <p>{readout.appearanceNotice}</p>}
      </details>
    </aside>
  )
}
