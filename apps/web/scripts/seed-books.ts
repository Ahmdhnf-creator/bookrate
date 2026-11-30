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
      // public.books `books_has_identifier`. ON CONFLICT DO NOTHING. arrays di-stringify jadi PG array literal.
      const pgArr = (xs: string[]) =>
        `{${xs.map((x) => `"${x.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`).join(',')}}`
      const r = await prisma
        .$executeRawUnsafe(
          `insert into public.books (google_books_id, openlibrary_id, isbn10, isbn13, title, authors, description, publisher, published_date, cover_url, categories)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict do nothing`,
          b.google_books_id ?? null,
          b.openlibrary_id ?? null,
          b.isbn10 ?? null,
          b.isbn13 ?? null,
          b.title,
          pgArr(b.authors ?? []),
          b.description ?? null,
          b.publisher ?? null,
          b.published_date ?? null,
          b.cover_url ?? null,
          pgArr(b.categories ?? []),
        )
        .catch(() => 0)
      added += Number(r) || 0
    }
  }
  console.log('seed inserted (approx):', added)
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
