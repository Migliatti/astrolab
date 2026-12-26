import { describe, expect, it } from 'vitest'

import {
  createInvestigation,
  dismissInvite,
  getHints,
  getReply,
  nextMystery,
  revealHint,
  startInvestigation,
  submitAnswer,
} from './investigation.js'

const caseFile = {
  mysteries: [
    { answerId: 'moon', hints: ['a', 'b'], replies: { earth: 'Quase.' }, fallbackReply: 'Não.' },
    { answerId: 'io', hints: ['c'], replies: {}, fallbackReply: 'Longe.' },
  ],
}
const started = () => startInvestigation()

describe('investigation', () => {
  it('starts as an invitation that can be dismissed', () => {
    expect(createInvestigation().phase).toBe('invite')
    expect(dismissInvite(createInvestigation()).phase).toBe('idle')
  })

  it('a wrong answer keeps the mystery open and replies about that body', () => {
    const state = submitAnswer(started(), caseFile, 'earth')

    expect(state).toMatchObject({ phase: 'searching', index: 0, lastGuessId: 'earth' })
    expect(getReply(state, caseFile)).toBe('Quase.')
    expect(getReply(submitAnswer(started(), caseFile, 'sun'), caseFile)).toBe('Não.')
    expect(getReply(started(), caseFile)).toBeNull()
  })

  it('the right answer reveals the mystery and drops the old reply', () => {
    const state = submitAnswer(submitAnswer(started(), caseFile, 'earth'), caseFile, 'moon')

    expect(state.phase).toBe('revealed')
    expect(getReply(state, caseFile)).toBeNull()
  })

  it('answers only count while searching', () => {
    const revealed = submitAnswer(started(), caseFile, 'moon')

    expect(submitAnswer(revealed, caseFile, 'earth')).toBe(revealed)
    expect(nextMystery(started(), caseFile)).toEqual(started())
  })

  it('shows hints one at a time and never past the last', () => {
    let state = started()
    expect(getHints(state, caseFile)).toEqual([])
    state = revealHint(state, caseFile)
    expect(getHints(state, caseFile)).toEqual(['a'])
    state = revealHint(revealHint(state, caseFile), caseFile)
    expect(getHints(state, caseFile)).toEqual(['a', 'b'])
    expect(state.hintCount).toBe(2)
  })

  it('moves on with clean hints, and ends after the last mystery', () => {
    const second = nextMystery(submitAnswer(revealHint(started(), caseFile), caseFile, 'moon'), caseFile)
    expect(second).toEqual({ phase: 'searching', index: 1, hintCount: 0, lastGuessId: null })

    expect(nextMystery(submitAnswer(second, caseFile, 'io'), caseFile).phase).toBe('finished')
  })
})
