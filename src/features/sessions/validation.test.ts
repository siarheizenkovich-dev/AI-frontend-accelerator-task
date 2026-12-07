import { describe, expect, it } from 'vitest'
import {
  DATE_FUTURE_ERROR,
  DATE_REQUIRED_ERROR,
  TITLE_ERROR,
  validateSessionForm,
} from './validation'

const now = new Date('2030-01-01T12:00:00')
const future = '2030-01-01T12:01'

describe('validateSessionForm', () => {
  it.each([
    ['ab', TITLE_ERROR],
    ['abc', undefined],
    ['a'.repeat(80), undefined],
    ['a'.repeat(81), TITLE_ERROR],
    ['  ab  ', TITLE_ERROR],
    ['  abc  ', undefined],
  ])('title %j -> %j', (title, expected) => {
    expect(validateSessionForm({ title, startsAt: future }, now).title).toBe(expected)
  })

  it('requires a date', () => {
    expect(validateSessionForm({ title: 'Valid', startsAt: '' }, now).startsAt).toBe(
      DATE_REQUIRED_ERROR,
    )
  })

  it('rejects a date equal to or before now', () => {
    expect(
      validateSessionForm({ title: 'Valid', startsAt: '2030-01-01T12:00' }, now).startsAt,
    ).toBe(DATE_FUTURE_ERROR)
    expect(
      validateSessionForm({ title: 'Valid', startsAt: '2029-12-31T12:00' }, now).startsAt,
    ).toBe(DATE_FUTURE_ERROR)
  })

  it('accepts a date one minute after now', () => {
    expect(validateSessionForm({ title: 'Valid', startsAt: future }, now)).toEqual({})
  })

  it('reports both fields at once', () => {
    expect(validateSessionForm({ title: 'a', startsAt: '' }, now)).toEqual({
      title: TITLE_ERROR,
      startsAt: DATE_REQUIRED_ERROR,
    })
  })
})
