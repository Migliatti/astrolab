import { useEffect, useRef, useState } from 'react'
import { getHints, getReply } from '../state/investigation.js'

function Actions({ children }) {
  return <div className="investigation__actions">{children}</div>
}

function Searching({ state, caseFile, selected, onAnswer, onHint, onOpenPanel }) {
  const mystery = caseFile.mysteries[state.index]
  const hints = getHints(state, caseFile)
  const reply = getReply(state, caseFile)

  return (
    <>
      <blockquote className="investigation__message">{mystery.message}</blockquote>
      {hints.map((hint) => <p key={hint} className="hud-label">Pista: {hint}</p>)}
      {/* A região viva existe antes da resposta, para o leitor de tela anunciar. */}
      <p className="investigation__reply" role="status">{reply}</p>
      <Actions>
        <button type="button" data-primary onClick={onAnswer}>É aqui: {selected.name}</button>
        {hints.length < mystery.hints.length && <button type="button" onClick={onHint}>Pista</button>}
        <button type="button" onClick={onOpenPanel}>Ficha</button>
      </Actions>
    </>
  )
}

function Card({ state, caseFile, selected, onStart, onDismiss, onAnswer, onHint, onNext, onOpenPanel }) {
  const { phase, index } = state
  const total = caseFile.mysteries.length
  const [isFolded, setIsFolded] = useState(false)
  const cardRef = useRef(null)

  // O botão que trouxe até aqui sumiu: o foco vem para o cartão. No convite,
  // ninguém pediu nada ainda, e o foco fica onde está.
  useEffect(() => {
    if (phase !== 'invite') cardRef.current?.focus({ preventScroll: true })
  }, [phase])

  const title = {
    invite: caseFile.title,
    searching: `Mensagem ${index + 1}/${total}`,
    revealed: 'Você achou!',
    finished: caseFile.ending.title,
  }[phase]

  return (
    <section
      ref={cardRef}
      className="investigation hud-surface hud-surface--solid"
      aria-labelledby="investigation-title"
      tabIndex={-1}
    >
      <header className="investigation__header">
        <h2 id="investigation-title">{title}</h2>
        {phase === 'searching' && (
          <button type="button" aria-expanded={!isFolded} onClick={() => setIsFolded((folded) => !folded)}>
            {isFolded ? 'Mostrar' : 'Esconder'}
          </button>
        )}
        {phase === 'searching' && <button type="button" onClick={onDismiss}>Sair</button>}
      </header>

      {phase === 'invite' && (
        <>
          <p className="hud-prose">{caseFile.invite}</p>
          <p className="hud-label">{caseFile.notice}</p>
          <Actions>
            <button type="button" data-primary onClick={onStart}>Investigar</button>
            <button type="button" onClick={onDismiss}>Agora não</button>
          </Actions>
        </>
      )}

      {phase === 'searching' && !isFolded && (
        <Searching {...{ state, caseFile, selected, onAnswer, onHint, onOpenPanel }} />
      )}

      {phase === 'revealed' && (
        <>
          <p className="investigation__signal">{caseFile.mysteries[index].signal}</p>
          <p className="hud-prose">{caseFile.mysteries[index].reveal}</p>
          <Actions>
            <button type="button" data-primary onClick={onNext}>
              {index + 1 < total ? 'Próxima mensagem' : 'Pensando bem…'}
            </button>
          </Actions>
        </>
      )}

      {phase === 'finished' && (
        <>
          {caseFile.ending.paragraphs.map((text) => <p key={text} className="hud-prose">{text}</p>)}
          <p className="hud-label">{caseFile.notice}</p>
          <Actions>
            <button type="button" data-primary onClick={onDismiss}>Explorar o mapa</button>
            <button type="button" onClick={onStart}>Jogar de novo</button>
          </Actions>
        </>
      )}
    </section>
  )
}

export function Investigation(props) {
  const { phase, index } = props.state
  if (phase === 'idle') return null
  return <Card key={`${phase}-${index}`} {...props} />
}
