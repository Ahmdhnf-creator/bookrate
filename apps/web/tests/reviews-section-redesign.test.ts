import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../app/books/[id]/reviews-section.tsx', import.meta.url), 'utf8')

test('ReviewsSection: full-color cards, avatar inisial, star, like, comment, follow, hapus', () => {
  expect(src).toContain("'use client'")
  expect(src).toContain('profiles')
  expect(src).toContain('bg-white')
  expect(src).toContain('material-symbols-outlined')
  expect(src).toContain('toggleLike')
  expect(src).toContain('addComment')
  expect(src).toContain('deleteComment')
  expect(src).toContain('deleteReview')
  expect(src).toContain('toggleFollow')
  expect(src).toContain('border-home-turquoise')
  expect(src).not.toContain('lh3.googleusercontent.com')
})

test('ReviewsSection: aksi existing + me guard tetap', () => {
  expect(src).toContain('me === review.user_id')
  expect(src).toContain('hapus ulasan')
  expect(src).not.toContain('bg-red-50')
  expect(src).not.toContain('bg-gray-100')
})
