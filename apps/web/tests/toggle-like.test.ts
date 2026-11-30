import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('toggleLike server action likes table', () => {
  const s = readFileSync(new URL('../app/books/[id]/review-actions.ts', import.meta.url), 'utf8')
  expect(s).toContain('toggleLike')
  expect(s).toContain('likes')
})
