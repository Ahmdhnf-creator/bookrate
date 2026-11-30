import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

describe('/books reads public.books not book_tags', () => {
  test('books/page.tsx uses tx.books not tx.book_tags', () => {
    const src = readFileSync(new URL('../app/books/page.tsx', import.meta.url), 'utf8')
    expect(src.includes('tx.books')).toBe(true)
    expect(src.includes('tx.book_tags')).toBe(false)
  })
})
