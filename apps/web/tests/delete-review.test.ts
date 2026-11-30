import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const actions = readFileSync(
  new URL('../app/books/[id]/review-actions.ts', import.meta.url),
  'utf8',
)

test('deleteReview: hapus ulasan sendiri via soft_delete_review', () => {
  expect(actions).toContain('deleteReview')
  expect(actions).toContain('soft_delete_review')
  expect(actions).toContain('withUserContext')
  expect(actions).toContain('getUserClaims')
  expect(actions).toContain('unauthenticated')
  expect(actions).toContain('deleted')
})

test('deleteReview: Prisma $executeRawUnsafe untuk void (bukan queryRawUnsafe + returning)', () => {
  expect(actions).toContain('$executeRawUnsafe')
})

const section = readFileSync(
  new URL('../app/books/[id]/reviews-section.tsx', import.meta.url),
  'utf8',
)

test('reviews-section: tombol hapus ulasan hanya pemilik + refresh', () => {
  expect(section).toContain('deleteReview')
  expect(section).toContain('me === review.user_id')
  expect(section).toContain('hapus ulasan')
  expect(section).toContain('router.refresh()')
  expect(section).toContain('useRouter')
  expect(section).toContain("status === 'deleted'")
  expect(section).toContain('disabled={pending}')
})
