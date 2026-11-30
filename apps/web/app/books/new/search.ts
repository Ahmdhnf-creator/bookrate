'use server'

import { type BookCandidate, searchBooks } from '../../../src/lib/book-search'

/** Pencarian di server → GOOGLE_BOOKS_API_KEY (env server, tidak di-expose ke client). */
export async function searchBooksServer(query: string): Promise<BookCandidate[]> {
  return searchBooks(query)
}
