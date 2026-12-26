import { useEffect, useRef, useState } from 'react'
import { getSuggestedDestinations, searchDestinations } from '../utils/search.js'

export function NavSidebar({
  destinations,
  currentLocation,
  selectedId,
  currentLocationId,
  isOpen,
  onToggle,
  onClose,
  onSelectDestination,
  onConfirmTravel,
  onReturnToEarth,
}) {
  const [query, setQuery] = useState('')
  const toggleRef = useRef(null)
  const wasOpenRef = useRef(false)

  // Quem fecha (botão Fechar, Esc ou escolha de destino) devolve o foco ao
  // botão Navegação, de onde a pessoa veio.
  useEffect(() => {
    if (!isOpen && wasOpenRef.current) toggleRef.current?.focus()
    wasOpenRef.current = isOpen
  }, [isOpen])

  const visibleDestinations = query.trim()
    ? searchDestinations(destinations, query)
    : getSuggestedDestinations(destinations)

  function handleRowClick(destinationId) {
    if (destinationId === selectedId) {
      setQuery('')
      onClose()
      onConfirmTravel(destinationId)
      return
    }

    onSelectDestination(destinationId)
  }

  function handleReturnToEarth() {
    onClose()
    onReturnToEarth()
  }

  return (
    <nav aria-label="Destinos">
      <button
        ref={toggleRef}
        type="button"
        className="nav-toggle hud-button"
        aria-expanded={isOpen}
        aria-controls="nav-sidebar"
        onClick={onToggle}
      >
        Navegação
      </button>
      {isOpen && (
        <div id="nav-sidebar" className="nav-sidebar hud-surface hud-surface--solid">
          <div className="nav-sidebar__header">
            <p className="nav-sidebar__location">
              Você está em: <strong>{currentLocation?.name}</strong>
            </p>
            <button type="button" className="nav-sidebar__close" onClick={onClose}>
              Fechar
            </button>
          </div>
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="hud-input"
            placeholder="Busque um destino"
            aria-label="Buscar destino"
          />
          <div className="nav-sidebar__results" aria-live="polite">
            {visibleDestinations.length > 0 ? visibleDestinations.map((destination) => {
              const isSelected = destination.id === selectedId

              return (
                <button
                  type="button"
                  key={destination.id}
                  className="nav-sidebar__row"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => handleRowClick(destination.id)}
                >
                  <span>{destination.name}</span>
                  <small>{isSelected ? 'Toque de novo para viajar' : destination.type}</small>
                </button>
              )
            }) : (
              <p className="search-empty hud-label">Nenhum destino do catálogo corresponde a esta busca.</p>
            )}
          </div>
          {currentLocationId !== 'earth' && (
            <button type="button" className="nav-sidebar__return" onClick={handleReturnToEarth}>
              Voltar à Terra
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
