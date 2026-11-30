import type { BookCandidate } from './book-search'

/** `books_has_identifier`: butuh salah satu id. */
export function hasAnyIdentifier(c: BookCandidate): boolean {
  return Boolean(c.google_books_id || c.openlibrary_id || c.isbn10 || c.isbn13)
}
