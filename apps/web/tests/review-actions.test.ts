import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('review-actions use server + rateBook + setLibraryStatus', () => {
  const s = readFileSync(new URL('../app/books/[id]/review-actions.ts', import.meta.url), 'utf8')
  expect(s).toContain("'use server'")
  expect(s).toContain('rateBook')
  expect(s).toContain('setLibraryStatus')
  expect(s).toContain('reviews')
  expect(s).toContain('library_entries')
  expect(s).toContain('reading_status')
})
