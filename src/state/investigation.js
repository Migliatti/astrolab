// Estado do caso: convite, busca, revelação e fim. O conteúdo (mensagens,
// pistas, respostas) chega por argumento.

export function createInvestigation() {
  return { phase: 'invite', index: 0, hintCount: 0, lastGuessId: null }
}

export function dismissInvite(state) {
  return { ...state, phase: 'idle' }
}

function searchingAt(index) {
  return { phase: 'searching', index, hintCount: 0, lastGuessId: null }
}

export function startInvestigation() {
  return searchingAt(0)
}

export function submitAnswer(state, caseFile, destinationId) {
  if (state.phase !== 'searching') return state
  const isRight = caseFile.mysteries[state.index].answerId === destinationId
  return isRight
    ? { ...state, phase: 'revealed', lastGuessId: null }
    : { ...state, lastGuessId: destinationId }
}

export function getReply({ index, lastGuessId }, caseFile) {
  if (!lastGuessId) return null
  const { replies, fallbackReply } = caseFile.mysteries[index]
  return replies[lastGuessId] ?? fallbackReply
}

export function revealHint(state, caseFile) {
  const total = caseFile.mysteries[state.index].hints.length
  return { ...state, hintCount: Math.min(state.hintCount + 1, total) }
}

export function getHints({ index, hintCount }, caseFile) {
  return caseFile.mysteries[index].hints.slice(0, hintCount)
}

export function nextMystery(state, caseFile) {
  if (state.phase !== 'revealed') return state
  const next = state.index + 1
  return next < caseFile.mysteries.length ? searchingAt(next) : { ...state, phase: 'finished' }
}
