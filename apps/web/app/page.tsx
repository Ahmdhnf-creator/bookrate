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
  rating: number | null
  review_count: bigint
}

/**
 * Ranking dari data penilaian nyata di database (bukan proxy Google Books).
 * Masih lewat public viewer context → RLS SELECT policy aktif.
 */
function rankedBooks(kind: 'popular' | 'evaluated'): Promise<RankedBook[]> {
  const sql =
    kind === 'popular'
      ? `select b.id, b.title, b.authors, b.cover_url, count(r.id)::bigint as score, coalesce(round(avg(r.rating)::numeric, 1), 0)::float8 as rating, count(r.id)::bigint as review_count
         from public.books b
         left join public.reviews r on r.book_id = b.id and r.deleted_at is null
         group by b.id
         order by score desc, b.title asc, b.id asc
         limit 12`
      : `select b.id, b.title, b.authors, b.cover_url,
                coalesce(max(r.updated_at), b.created_at) as last_at, coalesce(round(avg(r.rating)::numeric, 1), 0)::float8 as rating, count(r.id)::bigint as review_count
         from public.books b
         left join public.reviews r on r.book_id = b.id and r.deleted_at is null
         group by b.id
         order by last_at desc, b.title asc, b.id asc
         limit 12`
  return withPublicContext((tx) => tx.$queryRawUnsafe<RankedBook[]>(sql)).catch(() => [])
}

const ACCENTS = [
  'border-t-home-blue',
  'border-t-home-coral',
  'border-t-home-purple',
  'border-t-home-orange',
  'border-t-home-pink',
  'border-t-home-turquoise',
  'border-t-home-mint',
  'border-t-home-yellow',
]

export default async function HomePage() {
  const session = await getUserClaims()

  const [mostPopular, lastEvaluated] = await Promise.all([
    rankedBooks('popular'),
    rankedBooks('evaluated'),
  ])

  const quoteOfDay = session
    ? await withUserContext(session, (tx) =>
        tx.book_quotes.findMany({ orderBy: { created_at: 'desc' } }),
      )
        .then((qs) => quoteOfTheDay(qs))
        .catch(() => null)
    : null

  const cards = (books: RankedBook[]) =>
    books.map((b, i) => (
      <div key={b.id} className="w-56 shrink-0 snap-center sm:w-60">
        <BookCard
          book={{
            id: b.id,
            title: b.title,
            authors: b.authors,
            cover_url: b.cover_url,
            href: `/books/${b.id}`,
            rating: b.rating,
            reviewCount: Number(b.review_count ?? 0),
            accent: ACCENTS[i % ACCENTS.length],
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

        <BookCarousel
          title="Most Popular"
          subtitle="Beloved titles most frequently shelved and rated by our community."
          href="/books?sort=popular"
        >
          {mostPopular.length === 0 ? (
            <p className="px-6 py-4 text-sm text-gray-500">Belum ada buku populer.</p>
          ) : (
            cards(mostPopular)
          )}
        </BookCarousel>

        <BookCarousel
          title="Last Evaluated"
          subtitle="Freshly rated and reviewed by readers across Readora today."
          href="/books?sort=evaluated"
        >
          {lastEvaluated.length === 0 ? (
            <p className="px-6 py-4 text-sm text-gray-500">Belum ada buku yang dievaluasi.</p>
          ) : (
            cards(lastEvaluated)
          )}
        </BookCarousel>

        {/* Featured Book Series — menempati posisi recommend, setelah Most Popular & Last Evaluated */}
        <BumiSeries />

        <PersuasiveSection />
      </main>

      <Footer />
    </>
  )
}
