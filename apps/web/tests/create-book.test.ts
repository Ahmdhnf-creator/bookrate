import { describe, expect, test } from 'bun:test'
import { createBookFromCandidate } from '../app/books/new/actions'
import { hasAnyIdentifier } from '../src/lib/book-id'
import type { BookCandidate } from '../src/lib/book-search'

const base: BookCandidate = { source: 'google', title: 'T', authors: [], categories: [] }

describe('createBookFromCandidate / hasAnyIdentifier', () => {
  test('hasAnyIdentifier: butuh salah satu id (books_has_identifier)', () => {
    expect(hasAnyIdentifier({ ...base, google_books_id: 'x' })).toBe(true)
    expect(hasAnyIdentifier({ ...base, openlibrary_id: 'OL1W' })).toBe(true)
    expect(hasAnyIdentifier({ ...base, isbn10: '1234567890' })).toBe(true)
    expect(hasAnyIdentifier({ ...base, isbn13: '9781234567890' })).toBe(true)
    expect(hasAnyIdentifier({ ...base })).toBe(false)
  })

  test('tanpa identifier -> invalid (tidak insert)', async () => {
    const r = await createBookFromCandidate({ ...base }, { sub: 'u', role: 'authenticated' })
    expect(r.status).toBe('invalid')
  })

  test('tidak login -> unauthenticated', async () => {
    const r = await createBookFromCandidate({ ...base, google_books_id: 'x' }, null)
    expect(r.status).toBe('unauthenticated')
  })
})
