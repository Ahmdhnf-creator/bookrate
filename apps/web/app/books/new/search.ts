'use server'

import { type BookCandidate, searchBooks } from '../../../src/lib/book-search'

/** Pencarian di server Open Library; tidak ada API key. */
export async function searchBooksServer(query: string): Promise<BookCandidate[]> {
  return searchBooks(query)
}
