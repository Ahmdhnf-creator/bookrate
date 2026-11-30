'use server'

import { withUserContext } from '@bookrate/db'
import { redirect } from 'next/navigation'
import type { BookCandidate } from '../../src/lib/book-search'
import { getUserClaims } from '../../src/lib/supabase'
import { createBookFromCandidate } from './new/actions'

/** Klik kartu buku Google-live -> simpan ke public.books (ON CONFLICT) -> buka /books/[id] utk rating. */
export async function openBook(candidate: BookCandidate): Promise<never> {
  const claims = await getUserClaims()
  if (!claims) redirect('/login')

  await createBookFromCandidate(candidate, claims)

  const book = await withUserContext(claims, async (tx) => {
    const ors = [
      candidate.google_books_id ? { google_books_id: candidate.google_books_id } : null,
      candidate.openlibrary_id ? { openlibrary_id: candidate.openlibrary_id } : null,
      candidate.isbn13 ? { isbn13: candidate.isbn13 } : null,
      candidate.isbn10 ? { isbn10: candidate.isbn10 } : null,
    ].filter((x): x is NonNullable<typeof x> => x != null)
    return tx.books.findFirst({ where: { OR: ors } })
  })

  if (!book) redirect('/books')
  redirect(`/books/${book.id}`)
}
