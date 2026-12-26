export function createPanelState() {
  return { mode: 'card', revealedFormulaIds: [] }
}

export function expandPanel(state) {
  return { ...state, mode: 'expanded' }
}

export function collapsePanel(state) {
  return { ...state, mode: 'card' }
}

export function toggleFormula(state, destinationId) {
  const revealedFormulaIds = state.revealedFormulaIds.includes(destinationId)
    ? state.revealedFormulaIds.filter((id) => id !== destinationId)
    : [...state.revealedFormulaIds, destinationId]

  return { ...state, revealedFormulaIds }
}

export function isFormulaRevealed(state, destinationId) {
  return state.revealedFormulaIds.includes(destinationId)
}
