'use server'

import { type reading_status, withUserContext } from '@bookrate/db'
import { revalidatePath } from 'next/cache'
import { clampRating } from '../../../src/lib/rating'
import { getUserClaims } from '../../../src/lib/supabase'

/** Beri rating (reviews, tabel existing Gate V2). Update review user sendiri kalau ada. */
export async function rateBook(
  bookId: string,
  rating: number,
): Promise<{ status: 'saved' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  const r = clampRating(rating)

  await withUserContext(claims, async (tx) => {
    const existing = await tx.reviews.findFirst({
      where: { user_id: claims.sub, book_id: bookId, deleted_at: null },
    })
    if (existing) {
      await tx.reviews.update({
        where: { id: existing.id },
        data: { rating: r, updated_at: new Date() },
      })
    } else {
      await tx.reviews.create({ data: { user_id: claims.sub, book_id: bookId, rating: r } })
    }
  })

  revalidatePath(`/books/${bookId}`)
  return { status: 'saved' }
}

/** Set status library (library_entries, unique user+book, status reading_status). */
export async function setLibraryStatus(
  bookId: string,
  status: reading_status,
): Promise<{ status: 'saved' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }

  await withUserContext(claims, async (tx) => {
    await tx.library_entries.upsert({
      where: { user_id_book_id: { user_id: claims.sub, book_id: bookId } },
      update: { status, updated_at: new Date() },
      create: { user_id: claims.sub, book_id: bookId, status },
    })
  })

  revalidatePath(`/books/${bookId}`)
  revalidatePath('/books/library')
  return { status: 'saved' }
}

/** Like/unlike review (likes, PK review+user). */
export async function toggleLike(
  reviewId: string,
): Promise<{ status: 'liked' | 'unliked' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }

  const liked = await withUserContext(claims, async (tx) => {
    const key = { review_id_user_id: { review_id: reviewId, user_id: claims.sub } }
    const existing = await tx.likes.findUnique({ where: key })
    if (existing) {
      await tx.likes.delete({ where: key })
      return false
    }
    await tx.likes.create({ data: { review_id: reviewId, user_id: claims.sub } })
    return true
  })
  return { status: liked ? 'liked' : 'unliked' }
}
