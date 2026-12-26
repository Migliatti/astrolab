import { useEffect, useRef, useState } from 'react'
import { isFormulaRevealed } from '../state/panel.js'
import { buildDestinationPanel } from '../utils/destinationPanel.js'

function FactList({ facts }) {
  return (
    <dl className="destination-panel__facts">
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className="hud-label">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Formula({ formula, isRevealed, onToggle }) {
  return (
    <div className="formula">
      <button type="button" className="formula__toggle" aria-expanded={isRevealed} onClick={onToggle}>
        {isRevealed ? 'Ocultar fórmula' : 'Mostrar fórmula'}
      </button>
      {isRevealed && (
        <div className="formula__content">
          <p className="formula__expression">{formula.expression}</p>
          <dl className="destination-panel__facts">
            {formula.variables.map(({ symbol, meaning, value }) => (
              <div key={symbol}>
                <dt className="hud-label">{symbol}: {meaning}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="hud-prose">{formula.interpretation}</p>
        </div>
      )}
    </div>
  )
}

function SectionBody({ section, isRevealed, onToggleFormula }) {
  switch (section.id) {
    case 'overview':
      return <p className="hud-prose">{section.overview}</p>
    case 'physics':
      return (
        <>
          <p className="hud-prose">{section.explanation}</p>
          {section.formula && (
            <Formula formula={section.formula} isRevealed={isRevealed} onToggle={onToggleFormula} />
          )}
        </>
      )
    case 'curiosities':
      return (
        <>
          <p className="hud-prose">{section.history}</p>
          <dl className="destination-panel__facts">
            {section.curiosities.map(({ topic, label, text }) => (
              <div key={topic}>
                <dt className="hud-label">{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </>
      )
    case 'data':
      return (
        <>
          <FactList facts={section.facts} />
          <ul className="destination-panel__sources">
            {section.sources.map(({ title, publisher, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">{title}</a> <span className="hud-label">{publisher}</span>
              </li>
            ))}
          </ul>
          <p className="destination-panel__notice hud-prose" role="note">{section.scaleNotice}</p>
          {section.appearanceNotice && (
            <p className="destination-panel__notice hud-prose" role="note">{section.appearanceNotice}</p>
          )}
        </>
      )
    default:
      return null
  }
}

export function DestinationPanel({ destination, panel, onExpand, onCollapse, onToggleFormula }) {
  const bodyRef = useRef(null)
  const cardRef = useRef(null)
  const tabRef = useRef(null)
  const headingRef = useRef(null)
  const hintRef = useRef(null)
  // Qual controle abriu o painel ('tab' ou 'hint'). Guardar o nó não serve:
  // ao expandir o cartão desmonta, e o nó antigo sai do DOM.
  const openerRef = useRef(null)
  const previousModeRef = useRef(panel.mode)
  const [isSummaryOpen, setIsSummaryOpen] = useState(false)
  const [summaryDestinationId, setSummaryDestinationId] = useState(destination.id)
  const content = buildDestinationPanel(destination)

  if (destination.id !== summaryDestinationId) {
    setSummaryDestinationId(destination.id)
    setIsSummaryOpen(false)
  }

  useEffect(() => {
    if (panel.mode !== 'expanded' || !panel.focusSectionId) return
    bodyRef.current
      ?.querySelector(`[data-section="${panel.focusSectionId}"]`)
      ?.scrollIntoView({ block: 'start' })
  }, [panel.mode, panel.focusSectionId, destination.id])

  // Foco entra no painel ao abrir e volta ao controle que o abriu (o resumo
  // 'Ver painel completo' ou a aba do destino) ao fechar, por Fechar ou Esc.
  useEffect(() => {
    const previousMode = previousModeRef.current
    previousModeRef.current = panel.mode

    if (panel.mode === 'expanded' && previousMode !== 'expanded') {
      headingRef.current?.focus({ preventScroll: true })
    }
    if (panel.mode === 'card' && previousMode === 'expanded') {
      const target = openerRef.current === 'hint' && hintRef.current ? hintRef.current : tabRef.current
      target?.focus()
    }
  }, [panel.mode])

  function expand(opener) {
    openerRef.current = opener
    onExpand()
  }

  useEffect(() => {
    if (panel.mode !== 'card' || !isSummaryOpen) return

    function handlePointerDown(event) {
      if (!cardRef.current?.contains(event.target)) setIsSummaryOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [panel.mode, isSummaryOpen])

  if (panel.mode === 'card') {
    return (
      <div
        ref={cardRef}
        className={`destination-surface destination-card hud-surface${isSummaryOpen ? ' destination-card--open' : ''}`}
        onMouseEnter={() => setIsSummaryOpen(true)}
        onMouseLeave={() => setIsSummaryOpen(false)}
      >
        <button
          ref={tabRef}
          type="button"
          className="destination-card__tab"
          onClick={() => (isSummaryOpen ? expand('tab') : setIsSummaryOpen(true))}
        >
          {content.header.name}
        </button>
        {isSummaryOpen && (
          <div className="destination-card__summary">
            <span className="destination-card__facts">
              {destination.facts.map(({ label, value }) => (
                <span key={label} className="destination-card__fact">
                  <span className="hud-label">{label}</span>
                  <strong>{value}</strong>
                </span>
              ))}
            </span>
            <button ref={hintRef} type="button" className="destination-card__hint" onClick={() => expand('hint')}>
              Ver painel completo
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <aside className="destination-surface destination-panel hud-surface hud-surface--solid" aria-label={`Painel de ${content.header.name}`}>
      <header className="destination-panel__header">
        <div>
          <p className="destination-panel__meta hud-label">{content.header.type}, {content.header.region}</p>
          <h2 ref={headingRef} tabIndex={-1}>{content.header.name}</h2>
        </div>
        <button type="button" className="destination-panel__close" onClick={onCollapse}>
          Fechar
        </button>
      </header>
      <div ref={bodyRef} className="destination-panel__body">
        <p className="destination-panel__impact">{content.header.impact}</p>
        {content.sections.map((section) => (
          <section
            key={section.id}
            data-section={section.id}
            className="destination-panel__section"
            aria-labelledby={`panel-section-${section.id}`}
          >
            <h3 id={`panel-section-${section.id}`}>{section.title}</h3>
            <SectionBody
              section={section}
              isRevealed={isFormulaRevealed(panel, destination.id)}
              onToggleFormula={onToggleFormula}
            />
          </section>
        ))}
      </div>
    </aside>
  )
}
