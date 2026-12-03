import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const actions = readFileSync(
  new URL('../app/books/[id]/review-actions.ts', import.meta.url),
  'utf8',
)
const evalPanel = readFileSync(
  new URL('../src/components/evaluation-panel.tsx', import.meta.url),
  'utf8',
)
const page = readFileSync(new URL('../app/books/[id]/page.tsx', import.meta.url), 'utf8')
const bookActions = readFileSync(
  new URL('../app/books/[id]/book-actions.tsx', import.meta.url),
  'utf8',
)
const favorite = readFileSync(
  new URL('../app/books/[id]/favorite-button.tsx', import.meta.url),
  'utf8',
)
const reviews = readFileSync(
  new URL('../app/books/[id]/reviews-section.tsx', import.meta.url),
  'utf8',
)
const showcase = readFileSync(
  new URL('../src/components/book-showcase.tsx', import.meta.url),
  'utf8',
)
const progress = readFileSync(
  new URL('../src/components/progress-control.tsx', import.meta.url),
  'utf8',
)

test('HIGH: publishReview action menyimpan isi ulasan, bukan hanya rating', () => {
  expect(actions).toContain('export async function publishReview')
  expect(actions).toContain('content')
  expect(actions).toContain('clampRating')
  expect(actions).toMatch(/reviews\.(create|update|upsert)/)
  expect(actions).toContain('revalidatePath')
})

test('HIGH: EvaluationPanel memanggil publishReview & hanya mengklaim sukses setelah status', () => {
  expect(evalPanel).toContain('publishReview')
  expect(evalPanel).toMatch(/r\.status === 'saved'|status === 'saved'/)
  expect(evalPanel).not.toContain("setMsg('Ulasan dikirim.')")
  expect(evalPanel).toContain('yourRating')
})

test('MEDIUM: progress control wired ke updateProgress (bukan死code)', () => {
  expect(progress).toContain('updateProgress')
  expect(progress).toContain('type="number"')
  expect(showcase).toContain('<ProgressControl')
  expect(actions).toContain('library_entries.upsert')
})

test('MEDIUM: BookActions/FavoriteButton pakai token home-*, 5 bintang', () => {
  expect(bookActions).toContain('bg-home-')
  expect(bookActions).not.toContain('bg-gray-50')
  expect(bookActions).toContain('[1, 2, 3, 4, 5]')
  expect(favorite).toContain('bg-home-')
  expect(favorite).not.toContain('bg-red-50')
  expect(favorite).not.toContain('bg-gray-100')
})

test('Important: follow state nyata + yourRating diteruskan', () => {
  expect(reviews).toContain('followingByMe')
  expect(reviews).toContain('useState(review.followingByMe)')
  expect(reviews).toContain("r.status === 'following'")
  expect(page).toContain('yourRating={yourRating}')
  expect(page).toContain('followingByMe')
})
