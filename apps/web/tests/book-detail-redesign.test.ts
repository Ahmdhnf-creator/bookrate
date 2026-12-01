import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const actions = readFileSync(
  new URL('../app/books/[id]/review-actions.ts', import.meta.url),
  'utf8',
)
const showcase = readFileSync(
  new URL('../src/components/book-showcase.tsx', import.meta.url),
  'utf8',
)
const evalPanel = readFileSync(
  new URL('../src/components/evaluation-panel.tsx', import.meta.url),
  'utf8',
)

test('updateProgress: server action, claims, clamp progress, library_entries.upsert', () => {
  expect(actions).toContain('export async function updateProgress')
  expect(actions).toContain('getUserClaims')
  expect(actions).toContain('library_entries.upsert')
  expect(actions).toContain('progress')
  expect(actions).toMatch(/clamp|Math\.max|Math\.min/)
})

test('BookShowcase: mint band + breadcrumb + cover + badges + rating + progress', () => {
  expect(showcase).toContain('bg-home-mint-soft')
  expect(showcase).toContain('Breadcrumb')
  expect(showcase).toContain('/books')
  expect(showcase).toContain('border-home-turquoise')
  expect(showcase).toContain('star')
  expect(showcase).toContain('<ProgressControl')
})

test('EvaluationPanel: 5 star buttons + publishReview + review textarea + Publish Review', () => {
  expect(evalPanel).toContain("'use client'")
  expect(evalPanel).toContain('publishReview')
  expect(evalPanel).toContain('Publish Review')
  expect(evalPanel).toContain('textarea')
  expect(evalPanel).toMatch(/\[1, 2, 3, 4, 5\]/)
})

const page = readFileSync(new URL('../app/books/[id]/page.tsx', import.meta.url), 'utf8')

test('Page assembly: BookShowcase + EvaluationPanel + ReviewsSection + progress from DB', () => {
  expect(page).toContain('BookShowcase')
  expect(page).toContain('EvaluationPanel')
  expect(page).toContain('ReviewsSection')
  expect(page).toContain('yourStatus')
  expect(page).toContain('lib?.progress')
  expect(page).toContain('avgRating')
})
