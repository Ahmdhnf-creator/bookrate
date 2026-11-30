import { searchBooksServer } from '../../app/books/new/search'
import type { BookCandidate } from '../lib/book-search'
import OpenBookCard from './open-book-card'

export default async function BumiSeries() {
  let books: BookCandidate[] = []
  try {
    books = (await searchBooksServer('Tere Liye Bumi Series')).slice(0, 10)
    if (books.length === 0) books = (await searchBooksServer('Tere Liye')).slice(0, 10)
    if (books.length === 0) books = (await searchBooksServer('bestseller')).slice(0, 10)
  } catch {
    books = [] as BookCandidate[]
  }

  return (
    <section
      className="mb-10 overflow-hidden rounded-2xl"
      style={{
        backgroundImage: 'url(/bumi%20series.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      aria-label="Bumi Series karya Tere Liye"
    >
      <div className="bg-black/55 px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-5">
          <p className="text-sm font-medium uppercase tracking-wide text-white/80">Tere Liye</p>
          <h2 className="text-2xl font-bold text-white">Bumi Series</h2>
          <p className="mt-1 text-white/85">Rekomendasi Bumi Series karya Tere Liye</p>
        </div>

        {/* horizontal scroll snap carousel (CSS-only, no dependency) */}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {books.length === 0 ? (
            <p className="text-white/80">Belum ada rekomendasi.</p>
          ) : (
            books.map((b, i) => (
              <div
                key={b.google_books_id ?? b.openlibrary_id ?? i}
                className="w-32 shrink-0 snap-center sm:w-40"
              >
                <OpenBookCard candidate={b} />
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
