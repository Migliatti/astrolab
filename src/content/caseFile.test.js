import { describe, expect, it } from 'vitest'

import { LOST_PROBE_CASE } from './caseFile.js'
import { destinations } from './destinations.js'

const byId = (id) => destinations.find((destination) => destination.id === id)

describe('lost probe case', () => {
  it('has five mysteries, each with a different answer from the catalogue', () => {
    const answers = LOST_PROBE_CASE.mysteries.map(({ answerId }) => answerId)

    expect(new Set(answers).size).toBe(5)
    for (const id of answers) expect(byId(id), id).toBeDefined()
  })

  it('never names the answer before it is found', () => {
    for (const { answerId, message, hints, replies, fallbackReply } of LOST_PROBE_CASE.mysteries) {
      const text = [message, ...hints, ...Object.values(replies), fallbackReply].join(' ')
      expect(text, answerId).not.toMatch(new RegExp(`(^|[^\\p{L}])${byId(answerId).name.replace('*', '\\*')}([^\\p{L}]|$)`, 'iu'))
    }
  })

  it('replies only about real bodies other than the answer', () => {
    for (const { answerId, replies, hints, fallbackReply } of LOST_PROBE_CASE.mysteries) {
      expect(replies).not.toHaveProperty(answerId)
      for (const id of Object.keys(replies)) expect(byId(id), id).toBeDefined()
      expect(hints.length).toBeGreaterThanOrEqual(2)
      expect(fallbackReply).toBeTruthy()
    }
  })

  it('says that the probe is fiction', () => {
    expect(LOST_PROBE_CASE.notice).toMatch(/ficção/i)
  })
})
