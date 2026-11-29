import { useEffect, useRef } from 'react'

import { SETTINGS_GROUPS, SETTINGS_TITLE } from '../content/settingsOptions.js'
import { usePreferences } from '../state/PreferencesProvider.jsx'
import { fromReducedMotionChoice, toReducedMotionChoice } from '../state/preferences.js'
import { tabStops, trapTabTarget } from '../utils/focusTrap.js'

// O valor que o grupo mostra. reducedMotion é o único que não guarda a própria
// escolha: guarda null/true/false e mostra 'system'/'on'/'off'.
function currentValue(preferences, key) {
  return key === 'reducedMotion' ? toReducedMotionChoice(preferences.reducedMotion) : preferences[key]
}

function nextValue(key, value) {
  return key === 'reducedMotion' ? fromReducedMotionChoice(value) : value
}

export function SettingsPanel({ isOpen, onClose }) {
  const { preferences, setPreference } = usePreferences()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)

  // onClose muda a cada render de quem usa o painel; os efeitos abaixo leem a
  // versão atual por esta ref, sem reexecutar (o que devolveria o foco ao
  // primeiro controle a cada preferência escolhida).
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Foco entra no painel e volta a quem o abriu ao fechar.
  useEffect(() => {
    if (!isOpen) return undefined

    const opener = document.activeElement
    tabStops(panelRef.current)[0]?.focus()

    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      // Foco preso: a lista é recalculada a cada Tab, porque os controles
      // podem ficar desabilitados.
      const focusable = tabStops(panelRef.current)
      const target = trapTabTarget({
        count: focusable.length,
        index: focusable.indexOf(document.activeElement),
        shiftKey: event.shiftKey,
      })
      if (target === null) return

      event.preventDefault()
      focusable[target].focus()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="settings-backdrop hud-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={panelRef}
        className="settings-panel hud-surface"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="settings-panel__header">
          <h2 id="settings-title">{SETTINGS_TITLE}</h2>
          <button type="button" className="settings-panel__close" onClick={onClose}>
            Fechar
          </button>
        </header>

        {SETTINGS_GROUPS.map((group) => (
          <fieldset key={group.key} className="settings-group">
            <legend className="hud-label">{group.legend}</legend>

            {group.control === 'checkbox' ? (
              <label className="settings-option">
                <input
                  type="checkbox"
                  checked={preferences[group.key] === true}
                  onChange={(event) => setPreference(group.key, event.target.checked)}
                />
                <span>{group.label}</span>
              </label>
            ) : (
              group.options.map((option) => (
                <label key={option.value} className="settings-option">
                  <input
                    type="radio"
                    name={`settings-${group.key}`}
                    value={option.value}
                    checked={currentValue(preferences, group.key) === option.value}
                    onChange={() => setPreference(group.key, nextValue(group.key, option.value))}
                  />
                  <span>
                    {option.label}
                    {option.hint && <small>{option.hint}</small>}
                  </span>
                </label>
              ))
            )}

            {group.note && <p className="settings-group__note">{group.note}</p>}
          </fieldset>
        ))}
      </section>
    </div>
  )
}
