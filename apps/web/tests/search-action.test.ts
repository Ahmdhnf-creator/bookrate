import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('search.ts server action use server + searchBooksServer', () => {
  const src = readFileSync(new URL('../app/books/new/search.ts', import.meta.url), 'utf8')
  expect(src).toContain("'use server'")
  expect(src).toContain('searchBooksServer')
  expect(src).toContain('searchBooks')
})
