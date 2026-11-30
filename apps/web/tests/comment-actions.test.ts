import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

test('comment actions + comments table', () => {
  const s = readFileSync(new URL('../app/books/[id]/review-actions.ts', import.meta.url), 'utf8')
  expect(s).toContain('addComment')
  expect(s).toContain('deleteComment')
  expect(s).toContain('comments')
})
