import { useEffect, useState } from 'react'
import { DestinationPanel } from './components/DestinationPanel.jsx'
import { NavSidebar } from './components/NavSidebar.jsx'
import { Onboarding } from './components/Onboarding.jsx'
import { SceneReadout } from './components/SceneReadout.jsx'
import { SettingsPanel } from './components/SettingsPanel.jsx'
import { TravelOverlay } from './components/TravelOverlay.jsx'
import { destinations } from './content/destinations.js'
import { getOnboardingSteps } from './content/onboardingSteps.js'
import { ExplorationScene } from './scene/ExplorationScene.jsx'
import {
  createOnboardingState,
  isOnboardingOpen,
  nextOnboardingStep,
  previousOnboardingStep,
  reopenOnboarding,
  skipOnboarding,
} from './state/onboarding.js'
import { collapsePanel, createPanelState, expandPanel, toggleFormula } from './state/panel.js'
import { readPlatform, showsSceneReadout } from './state/platform.js'
import { installLiquidGlass } from './utils/liquidGlass.js'
import { usePreferences } from './state/PreferencesProvider.jsx'
import { topEscapeLayer } from './state/overlays.js'
import { completeTravel, locationAfterTravelStart, returnToEarth, startTravel } from './state/travel.js'

function App() {
  const { preferences, reducedMotion, setPreference } = usePreferences()
  const [selectedId, setSelectedId] = useState('earth')
  const [currentLocationId, setCurrentLocationId] = useState('earth')
  const [travel, setTravel] = useState(null)
  const [panel, setPanel] = useState(createPanelState)
  const [platform] = useState(() => readPlatform(globalThis))
  const [onboardingSteps] = useState(() => getOnboardingSteps(platform))
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isNavOpen, setIsNavOpen] = useState(false)
  const [onboarding, setOnboarding] = useState(
    () => createOnboardingState(!preferences.hasSeenOnboarding),
  )
  const selectedDestination = destinations.find(({ id }) => id === selectedId)
    ?? destinations.find(({ id }) => id === 'earth')
  const currentLocation = destinations.find(({ id }) => id === currentLocationId)
    ?? destinations.find(({ id }) => id === 'earth')

  // Um Esc fecha só a camada de cima. Onboarding e configurações fecham pelos
  // próprios componentes; aqui ficam a navegação e o painel expandido.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== 'Escape') return

      const layer = topEscapeLayer({
        onboardingOpen: isOnboardingOpen(onboarding),
        settingsOpen: isSettingsOpen,
        navOpen: isNavOpen,
        panelExpanded: panel.mode === 'expanded',
      })
      if (layer === 'nav') setIsNavOpen(false)
      if (layer === 'panel') setPanel(collapsePanel)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onboarding, isSettingsOpen, isNavOpen, panel.mode])

  useEffect(() => installLiquidGlass(document), [])

  function handleTravelTo(destinationId) {
    setSelectedId(destinationId)
    const nextTravel = startTravel(destinationId, preferences.travel)
    setTravel(nextTravel)
    setCurrentLocationId((current) => locationAfterTravelStart(current, nextTravel))
  }

  function handleTravelComplete() {
    setTravel((current) => {
      if (!current) return current
      setCurrentLocationId(current.destinationId)
      return completeTravel(current)
    })
  }

  function handleSkipTravel() {
    handleTravelComplete()
  }

  function handleReturnToEarth() {
    setSelectedId('earth')
    const nextTravel = returnToEarth(preferences.travel)
    setTravel(nextTravel)
    setCurrentLocationId((current) => locationAfterTravelStart(current, nextTravel))
  }

  function updateOnboarding(nextState) {
    setOnboarding(nextState)
    if (!isOnboardingOpen(nextState)) setPreference('hasSeenOnboarding', true)
  }

  // Ordem de Tab: o que fica no topo (título, Navegação, Configurações, Ajuda)
  // vem primeiro, depois a cena, a leitura, o painel do destino e o aviso de
  // viagem. Os diálogos vêm por último, porque ficam por cima de tudo.
  return (
    <>
      <header className="site-header">
        <h1 className="visually-hidden">Astrolab</h1>
        <NavSidebar
          destinations={destinations}
          currentLocation={currentLocation}
          selectedId={selectedId}
          currentLocationId={currentLocationId}
          isOpen={isNavOpen}
          onToggle={() => setIsNavOpen((open) => !open)}
          onClose={() => setIsNavOpen(false)}
          onSelectDestination={setSelectedId}
          onConfirmTravel={handleTravelTo}
          onReturnToEarth={handleReturnToEarth}
        />
        <button
          type="button"
          className="settings-toggle hud-button"
          onClick={() => setIsSettingsOpen(true)}
        >
          Configurações
        </button>
        <button type="button" className="help-toggle hud-button" onClick={() => setOnboarding(reopenOnboarding())}>
          Ajuda
        </button>
      </header>
      <ExplorationScene
        destinations={destinations}
        selectedId={selectedId}
        currentLocationId={currentLocationId}
        onSelectDestination={setSelectedId}
        onConfirmTravel={handleTravelTo}
        travel={travel}
        onTravelComplete={handleTravelComplete}
        travelMode={preferences.travel}
        showLayers={!isNavOpen}
        labels={preferences.labels}
        reducedMotion={reducedMotion}
      />
      {showsSceneReadout(platform) && !isNavOpen && <SceneReadout destination={selectedDestination} />}
      <DestinationPanel
        destination={selectedDestination}
        panel={panel}
        onExpand={() => setPanel(expandPanel)}
        onCollapse={() => setPanel(collapsePanel)}
        onToggleFormula={() => setPanel((current) => toggleFormula(current, selectedDestination.id))}
      />
      <TravelOverlay destination={selectedDestination} travel={travel} onSkip={handleSkipTravel} />
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <Onboarding
        steps={onboardingSteps}
        state={onboarding}
        onNext={() => updateOnboarding(nextOnboardingStep(onboarding, onboardingSteps.length))}
        onPrevious={() => setOnboarding(previousOnboardingStep(onboarding))}
        onSkip={() => updateOnboarding(skipOnboarding(onboarding))}
      />
    </>
  )
}

export default App
