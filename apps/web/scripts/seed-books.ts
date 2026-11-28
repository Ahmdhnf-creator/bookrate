import { prisma } from '@bookrate/db'
import { searchBooks } from '../src/lib/book-search'

const QUERIES = ['atomic habits', '1984', 'subject:fiction', 'subject:nonfiction', 'bestseller']

async function main() {
  let added = 0
  for (const q of QUERIES) {
    let results: Awaited<ReturnType<typeof searchBooks>> = []
    try {
      results = await searchBooks(q)
    } catch {
      results = []
    }
    for (const b of results.slice(0, 8)) {
      if (!b.title) continue
      // public.books `books_has_identifier`. prisma as postgres bypass RLS. conflict -> skip.
      const ok = await prisma.books
        .create({
          data: {
            google_books_id: b.google_books_id ?? null,
            openlibrary_id: b.openlibrary_id ?? null,
            isbn10: b.isbn10 ?? null,
            isbn13: b.isbn13 ?? null,
            title: b.title,
            authors: b.authors ?? [],
            description: b.description ?? null,
            publisher: b.publisher ?? null,
            published_date: b.published_date ?? null,
            cover_url: b.cover_url ?? null,
            categories: b.categories ?? [],
          },
        })
        .then(() => true)
        .catch(() => false)
      if (ok) added++
    }
  }
  console.log('seed inserted (approx):', added)
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
