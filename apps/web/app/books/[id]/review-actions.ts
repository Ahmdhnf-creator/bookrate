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

/** Simpan rating + isi ulasan user sendiri (satu review aktif per buku). */
export async function publishReview(
  bookId: string,
  rating: number,
  content: string,
): Promise<{ status: 'saved' | 'unauthenticated' | 'invalid' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  const body = content.trim().slice(0, 5000)
  if (!body) return { status: 'invalid' }
  const r = clampRating(rating)

  await withUserContext(claims, async (tx) => {
    const existing = await tx.reviews.findFirst({
      where: { user_id: claims.sub, book_id: bookId, deleted_at: null },
    })
    if (existing) {
      await tx.reviews.update({
        where: { id: existing.id },
        data: { rating: r, title: body.slice(0, 120), content: body, updated_at: new Date() },
      })
    } else {
      await tx.reviews.create({
        data: {
          user_id: claims.sub,
          book_id: bookId,
          rating: r,
          title: body.slice(0, 120),
          content: body,
        },
      })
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

/** Komentar pada review (comments). */
export async function addComment(
  reviewId: string,
  content: string,
): Promise<{ status: 'saved' | 'unauthenticated' | 'invalid' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  if (!content.trim()) return { status: 'invalid' }
  await withUserContext(claims, async (tx) => {
    await tx.comments.create({
      data: { review_id: reviewId, user_id: claims.sub, content: content.trim().slice(0, 5000) },
    })
  })
  return { status: 'saved' }
}

/** Hapus komentar sendiri. */
export async function deleteComment(
  commentId: string,
): Promise<{ status: 'deleted' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  await withUserContext(claims, async (tx) => {
    await tx.comments.delete({ where: { id: commentId } })
  })
  return { status: 'deleted' }
}

/** Hapus ulasan sendiri (soft-delete via fungsi DB soft_delete_review; ownership+RLS di DB). */
export async function deleteReview(
  reviewId: string,
): Promise<{ status: 'deleted' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  await withUserContext(claims, async (tx) => {
    // fungsi returns void -> $executeRawUnsafe (bukan $queryRawUnsafe)
    await tx.$executeRawUnsafe('select public.soft_delete_review($1::uuid)', reviewId)
  })
  return { status: 'deleted' }
}

/** Simpan progres baca (jumlah halaman) ke library_entries milik sendiri. */
export async function updateProgress(
  bookId: string,
  page: number,
): Promise<{ status: 'saved' | 'unauthenticated' | 'invalid' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  const progress = Math.min(100000, Math.max(0, Math.trunc(Number(page) || 0)))
  if (!Number.isFinite(progress) || progress < 0) return { status: 'invalid' }
  await withUserContext(claims, async (tx) => {
    await tx.library_entries.upsert({
      where: { user_id_book_id: { user_id: claims.sub, book_id: bookId } },
      create: { user_id: claims.sub, book_id: bookId, progress, status: 'READING' },
      update: { progress, updated_at: new Date() },
    })
  })
  revalidatePath(`/books/${bookId}`)
  return { status: 'saved' }
}

/** Follow/unfollow user (follows, no self). */
export async function toggleFollow(
  followingId: string,
): Promise<{ status: 'following' | 'unfollowed' | 'unauthenticated' | 'invalid' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  if (claims.sub === followingId) return { status: 'invalid' }
  const following = await withUserContext(claims, async (tx) => {
    const key = { follower_id_following_id: { follower_id: claims.sub, following_id: followingId } }
    const existing = await tx.follows.findUnique({ where: key })
    if (existing) {
      await tx.follows.delete({ where: key })
      return false
    }
    await tx.follows.create({ data: { follower_id: claims.sub, following_id: followingId } })
    return true
  })
  return { status: following ? 'following' : 'unfollowed' }
}
