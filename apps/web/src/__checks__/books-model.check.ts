import type { books } from '@bookrate/db'

const sample: books = {
  id: '00000000-0000-0000-0000-000000000000',
  google_books_id: 'gb-1',
  openlibrary_id: null,
  isbn10: null,
  isbn13: null,
  title: 'Judul',
  authors: ['P'],
  description: null,
  publisher: null,
  published_date: null,
  cover_url: null,
  categories: [],
  created_at: new Date(),
  updated_at: new Date(),
}

export { sample }
