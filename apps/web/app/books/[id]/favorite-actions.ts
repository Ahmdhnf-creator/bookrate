'use server'

import { withUserContext } from '@bookrate/db'
import { revalidatePath } from 'next/cache'
import { getUserClaims } from '../../../src/lib/supabase'

/** Favorit buku toggle (book_favorites, orthogonal dengan library). */
export async function toggleFavorite(
  bookId: string,
): Promise<{ status: 'favorited' | 'unfavorited' | 'unauthenticated' }> {
  const claims = await getUserClaims()
  if (!claims) return { status: 'unauthenticated' }
  const favorited = await withUserContext(claims, async (tx) => {
    const key = { user_id_book_id: { user_id: claims.sub, book_id: bookId } }
    const existing = await tx.book_favorites.findUnique({ where: key })
    if (existing) {
      await tx.book_favorites.delete({ where: key })
      return false
    }
    await tx.book_favorites.create({ data: { user_id: claims.sub, book_id: bookId } })
    return true
  })
  revalidatePath(`/books/${bookId}`)
  revalidatePath('/account')
  return { status: favorited ? 'favorited' : 'unfavorited' }
}
