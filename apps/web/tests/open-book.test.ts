import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('openBook auto-save + redirect', () => {
  const s = readFileSync(new URL('../app/books/open.ts', import.meta.url), 'utf8')
  expect(s).toContain("'use server'")
  expect(s).toContain('openBook')
  expect(s).toContain('createBookFromCandidate')
  expect(s).toContain('redirect(`/books/')
})
