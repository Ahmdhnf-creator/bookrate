'use server'

import { type UserContext, withUserContext } from '@bookrate/db'
import type { BookCandidate } from '../../../src/lib/book-search'

export type CreateBookStatus = 'saved' | 'duplicate' | 'invalid' | 'unauthenticated'

export function hasAnyIdentifier(c: BookCandidate): boolean {
  return Boolean(c.google_books_id || c.openlibrary_id || c.isbn10 || c.isbn13)
}

/** INSERT public.books ON CONFLICT DO NOTHING (first-writer-wins); insert-only klien. */
export async function createBookFromCandidate(
  candidate: BookCandidate,
  claims: UserContext | null,
): Promise<{ status: CreateBookStatus }> {
  if (!claims) return { status: 'unauthenticated' }
  if (!hasAnyIdentifier(candidate) || !candidate.title) return { status: 'invalid' }

  const inserted = await withUserContext(claims, async (tx) => {
    const rows = await tx.$queryRaw<{ id: string }[]>`
      INSERT INTO public.books
        (google_books_id, openlibrary_id, isbn10, isbn13, title, authors, description, publisher, published_date, cover_url, categories)
      VALUES
        (${candidate.google_books_id ?? null}, ${candidate.openlibrary_id ?? null},
         ${candidate.isbn10 ?? null}, ${candidate.isbn13 ?? null},
         ${candidate.title}, ${candidate.authors}, ${candidate.description ?? null},
         ${candidate.publisher ?? null}, ${candidate.published_date ?? null},
         ${candidate.cover_url ?? null}, ${candidate.categories})
      ON CONFLICT DO NOTHING
      RETURNING id
    `
    return rows.length > 0
  })

  return { status: inserted ? 'saved' : 'duplicate' }
}
