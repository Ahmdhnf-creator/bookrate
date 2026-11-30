import BookCard from '../src/components/book-card'
import Footer from '../src/components/footer'
import OpenBookCard from '../src/components/open-book-card'
import PersuasiveSection from '../src/components/persuasive-section'
import SearchBar from '../src/components/search-bar'
import { withUserContext } from '../src/lib/db'
import { quoteOfTheDay } from '../src/lib/quote'
import { getUserClaims } from '../src/lib/supabase'
import { searchBooksServer } from './books/new/search'

export default async function HomePage() {
  const session = await getUserClaims()

  // Pilihan editor / terkini dari Google Books (tidak perlu login untuk katalog)
  let picks: Awaited<ReturnType<typeof searchBooksServer>> = []
  try {
    picks = await searchBooksServer('subject:fiction')
  } catch {
    picks = []
  }
  // Recommend tren & ramai: proxy popularitas (bukan data Google 'trending' resmi).
  let recommend: Awaited<ReturnType<typeof searchBooksServer>> = []
  try {
    recommend = await searchBooksServer('bestseller')
  } catch {
    recommend = []
  }

  // Koleksi kamu = library_entries kamu (bukan katalog bersama public.books!).
  const collection = session
    ? await withUserContext(session, async (tx) => {
        const lib = await tx.library_entries.findMany({
          where: { user_id: session.sub },
          orderBy: { updated_at: 'desc' },
          take: 10,
        })
        const books = await Promise.all(
          lib.map((l) => tx.books.findUnique({ where: { id: l.book_id } }).catch(() => null)),
        )
        return books.filter((b): b is NonNullable<typeof b> => b != null)
      }).catch(() => [])
    : []

  const quoteOfDay = session
    ? await withUserContext(session, (tx) =>
        tx.book_quotes.findMany({ orderBy: { created_at: 'desc' } }),
      )
        .then((qs) => quoteOfTheDay(qs))
        .catch(() => null)
    : null

  return (
    <>
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        {/* Hero + Search (khas BookRate) */}
        <section className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Thousands of books are waiting to be discovered.
          </h1>
          <p className="mt-2 text-gray-500">Cari, temukan, dan simpan buku dari Google Books.</p>
          <div className="mx-auto mt-6 max-w-2xl">
            <SearchBar />
          </div>
          {!session && (
            <p className="mt-3 text-sm text-gray-500">
              <a href="/login" className="text-accent hover:underline">
                Login
              </a>{' '}
              untuk menyimpan koleksi & membaca.
            </p>
          )}
        </section>

        {/* Editor's Picks / Terkini dari Google Books */}
        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Booming</h2>
            <a href="/books?q=subject:fiction" className="text-sm text-accent hover:underline">
              See All
            </a>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {picks.slice(0, 10).map((b, i) => (
              <OpenBookCard key={b.google_books_id ?? b.openlibrary_id ?? i} candidate={b} />
            ))}
          </div>
        </section>

        {/* Recommend tren & ramai */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Recommend</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {recommend.slice(0, 5).map((b, i) => (
              <OpenBookCard
                key={`rec-${b.google_books_id ?? b.openlibrary_id ?? i}`}
                candidate={b}
              />
            ))}
          </div>
        </section>

        {/* Koleksi kamu */}
        {session && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Koleksi Kamu</h2>
              <a href="/books" className="text-sm text-accent hover:underline">
                Semua buku
              </a>
            </div>
            {collection.length === 0 ? (
              <p className="text-gray-500">
                Belum ada buku.{' '}
                <a href="/books/new" className="text-accent hover:underline">
                  Tambah dari Google Books
                </a>
                .
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {collection.map((b) => (
                  <BookCard
                    key={b.id}
                    book={{
                      id: b.id,
                      title: b.title,
                      authors: b.authors,
                      cover_url: b.cover_url,
                      href: `/books/${b.id}`,
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        <PersuasiveSection />
      </main>

      <Footer />
    </>
  )
}
