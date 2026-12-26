export function createPanelState() {
  return { mode: 'card' }
}

export function expandPanel(state) {
  return { ...state, mode: 'expanded' }
}

export function collapsePanel(state) {
  return { ...state, mode: 'card' }
}
