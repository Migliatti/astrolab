import { useEffect, useRef } from 'react'
import { isOnboardingOpen } from '../state/onboarding.js'
import { tabStops, trapTabTarget } from '../utils/focusTrap.js'

export function Onboarding({ steps, state, onNext, onPrevious, onSkip }) {
  const isOpen = isOnboardingOpen(state)
  const dialogRef = useRef(null)
  const onSkipRef = useRef(onSkip)

  useEffect(() => {
    onSkipRef.current = onSkip
  })

  // Foco entra no diálogo e volta a quem o abriu (o botão Ajuda, ou nada, na
  // primeira visita). Declarado antes do foco inicial, para capturar o botão
  // certo antes de qualquer movimento.
  useEffect(() => {
    if (!isOpen) return undefined

    const opener = document.activeElement
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [isOpen])

  // Refoca o botão principal a cada passo, porque ele muda de elemento.
  useEffect(() => {
    if (!isOpen) return
    dialogRef.current?.querySelector('[data-primary]')?.focus()
  }, [isOpen, state.stepIndex])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onSkipRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = tabStops(dialogRef.current)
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

  const step = steps[state.stepIndex]
  const isLastStep = state.stepIndex === steps.length - 1

  return (
    <div className="hud-backdrop">
      <section
        ref={dialogRef}
        className="onboarding hud-surface"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <p className="onboarding__progress hud-label">{state.stepIndex + 1} de {steps.length}</p>
        <h2 id="onboarding-title">{step.title}</h2>
        {step.paragraphs.map((paragraph) => (
          <p key={paragraph} className="hud-prose">{paragraph}</p>
        ))}
        <div className="onboarding__actions">
          <button type="button" className="onboarding__skip" onClick={onSkip}>
            Pular
          </button>
          {state.stepIndex > 0 && (
            <button type="button" onClick={onPrevious}>
              Voltar
            </button>
          )}
          <button key={step.id} type="button" data-primary onClick={onNext}>
            {isLastStep ? 'Começar a explorar' : 'Próximo'}
          </button>
        </div>
      </section>
    </div>
  )
}
