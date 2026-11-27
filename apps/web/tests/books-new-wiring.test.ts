import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

describe('/books/new wiring (search + save)', () => {
  test('page renders search UI, bukan form book_tags manual', () => {
    const src = read('../app/books/new/page.tsx')
    expect(src).toContain('BookSearch')
    expect(src).not.toContain('book_tags')
    expect(src).not.toContain('tag_name')
  })

  test('client search component calls searchBooks + createBookFromCandidate', () => {
    const src = read('../app/books/new/book-search.tsx')
    expect(src).toContain("'use client'")
    expect(src).toContain('searchBooks')
    expect(src).toContain('createBookFromCandidate')
  })
})
