import ActivityFeed from '../src/components/activity-feed'
import BookCard from '../src/components/book-card'
import BookCarousel from '../src/components/book-carousel'
import BumiSeries from '../src/components/bumi-series'
import Footer from '../src/components/footer'
import HeroSection from '../src/components/hero-section'
import PersuasiveSection from '../src/components/persuasive-section'
import { withUserContext } from '../src/lib/db'
import { withPublicContext } from '../src/lib/public-context'
import { quoteOfTheDay } from '../src/lib/quote'
import { getUserClaims } from '../src/lib/supabase'

type RankedBook = {
  id: string
  title: string
  authors: string[]
  cover_url: string | null
}

/**
 * Ranking dari data penilaian nyata di database (bukan proxy Google Books).
 * Masih lewat public viewer context → RLS SELECT policy aktif.
 */
function rankedBooks(kind: 'popular' | 'evaluated'): Promise<RankedBook[]> {
  const sql =
    kind === 'popular'
      ? `select b.id, b.title, b.authors, b.cover_url, count(r.id)::bigint as score
         from public.books b
         left join public.reviews r on r.book_id = b.id and r.deleted_at is null
         group by b.id
         order by score desc, b.title asc, b.id asc
         limit 12`
      : `select b.id, b.title, b.authors, b.cover_url,
                coalesce(max(r.updated_at), b.created_at) as last_at
         from public.books b
         left join public.reviews r on r.book_id = b.id and r.deleted_at is null
         group by b.id
         order by last_at desc, b.title asc, b.id asc
         limit 12`
  return withPublicContext((tx) => tx.$queryRawUnsafe<RankedBook[]>(sql)).catch(() => [])
}

export default async function HomePage() {
  const session = await getUserClaims()

  const [mostPopular, lastEvaluated] = await Promise.all([
    rankedBooks('popular'),
    rankedBooks('evaluated'),
  ])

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

  const cards = (books: RankedBook[]) =>
    books.map((b) => (
      <div key={b.id} className="w-32 shrink-0 snap-center sm:w-40">
        <BookCard
          book={{
            id: b.id,
            title: b.title,
            authors: b.authors,
            cover_url: b.cover_url,
            href: `/books/${b.id}`,
          }}
        />
      </div>
    ))

  return (
    <>
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        {/* Hero + Search (khas readora) */}
        <div className="mb-10">
          <HeroSection />
          {!session && (
            <p className="mt-3 text-center text-sm text-gray-500">
              <a href="/login" className="text-accent hover:underline">
                Login
              </a>{' '}
              untuk menyimpan koleksi & membaca.
            </p>
          )}
        </div>

        <BookCarousel title="Most Popular" href="/books?sort=popular">
          {mostPopular.length === 0 ? (
            <p className="px-6 py-4 text-sm text-gray-500">Belum ada buku populer.</p>
          ) : (
            cards(mostPopular)
          )}
        </BookCarousel>

        <BookCarousel title="Last Evaluated" href="/books?sort=evaluated">
          {lastEvaluated.length === 0 ? (
            <p className="px-6 py-4 text-sm text-gray-500">Belum ada buku yang dievaluasi.</p>
          ) : (
            cards(lastEvaluated)
          )}
        </BookCarousel>

        {/* Featured Book Series — menempati posisi recommend, setelah Most Popular & Last Evaluated */}
        <BumiSeries />

        <ActivityFeed />

        <PersuasiveSection />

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
      </main>

      <Footer />
    </>
  )
}
