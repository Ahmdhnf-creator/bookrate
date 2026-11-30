import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('toggleFavorite + book_favorites', () => {
  const s = readFileSync(new URL('../app/books/[id]/favorite-actions.ts', import.meta.url), 'utf8')
  expect(s).toContain("'use server'")
  expect(s).toContain('toggleFavorite')
  expect(s).toContain('book_favorites')
})
