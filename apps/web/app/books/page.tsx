import BookCard, { type BookCardData } from '../../src/components/book-card'
import CatalogFilters from '../../src/components/catalog-filters'
import CatalogHeader from '../../src/components/catalog-header'
import OpenBookCard from '../../src/components/open-book-card'
import ProfileFooter from '../../src/components/profile-footer'
import SearchBar from '../../src/components/search-bar'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'
import { searchBooksServer } from './new/search'

type RankedBook = BookCardData & {
  rating: number | null
  reviewCount: number
  categories: string[]
}

const ACCENTS = [
  'border-t-home-blue',
  'border-t-home-coral',
  'border-t-home-purple',
  'border-t-home-orange',
  'border-t-home-pink',
  'border-t-home-turquoise',
  'border-t-home-green',
  'border-t-home-mint',
]

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { q, sort } = await searchParams
  const query = q?.trim()

  let cards: RankedBook[] = []
  let liveCards: import('../../src/lib/book-search').BookCandidate[] = []

  if (query) {
    liveCards = await searchBooksServer(query).catch(() => [])
  } else {
    cards = await withUserContext(session, async (tx) => {
      const list = await tx.books.findMany({ orderBy: { created_at: 'desc' }, take: 60 })
      const aggs = await tx.reviews.groupBy({
        by: ['book_id'],
        where: { deleted_at: null },
        _avg: { rating: true },
        _count: true,
      })
      const amap = new Map(aggs.map((a) => [a.book_id, a]))
      if (sort === 'popular') {
        list.sort((a, b) => (amap.get(b.id)?._count ?? 0) - (amap.get(a.id)?._count ?? 0))
      } else if (sort === 'evaluated') {
        const latest = await tx.reviews.groupBy({
          by: ['book_id'],
          where: { deleted_at: null },
          _max: { updated_at: true },
        })
        const lmap = new Map(latest.map((c) => [c.book_id, c._max.updated_at?.getTime() ?? 0]))
        list.sort((a, b) => (lmap.get(b.id) ?? 0) - (lmap.get(a.id) ?? 0))
      }
      return list.map((b) => ({
        id: b.id,
        title: b.title,
        authors: b.authors,
        cover_url: b.cover_url,
        published_date: b.published_date,
        href: `/books/${b.id}`,
        rating: amap.get(b.id)?._avg.rating != null ? Number(amap.get(b.id)?._avg.rating) : null,
        reviewCount: amap.get(b.id)?._count ?? 0,
        categories: b.categories ?? [],
      }))
    }).catch(() => [] as RankedBook[])

    if (cards.length === 0) {
      const picks = await searchBooksServer('subject:fiction').catch(() => [])
      liveCards = picks.slice(0, 20)
    }
  }

  return (
    <main className="min-h-screen bg-home-cream font-home-body text-home-dark-text">
      <CatalogHeader />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl flex-1">
            <SearchBar defaultValue={query ?? ''} tone="blue" />
          </div>
          <CatalogFilters current={sort} />
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-home-secondary-text tabular-nums">
            Menampilkan{' '}
            <b className="text-home-dark-text">{cards.length + liveCards.length} buku</b> dari
            Readora &amp; Google Books
          </p>
        </div>

        {cards.length + liveCards.length > 0 ? (
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {cards.map((c, i) => (
              <BookCard
                key={c.id ?? `${c.title}-${i}`}
                book={{ ...c, accent: ACCENTS[i % ACCENTS.length] }}
              />
            ))}
            {liveCards.map((c, i) => (
              <OpenBookCard
                key={`live-${c.google_books_id ?? c.openlibrary_id ?? i}`}
                candidate={c}
              />
            ))}
          </section>
        ) : (
          <div className="mx-auto max-w-xl rounded-lg border border-home-outline bg-white px-6 py-16 text-center">
            <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-home-coral text-home-on-coral-soft">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                library_books
              </span>
            </span>
            <h2 className="font-home-display text-xl font-semibold text-home-dark-text">
              Tidak ada buku yang cocok
            </h2>
            <p className="mt-2 text-base text-home-secondary-text">
              Coba judul atau penulis lain, atau tambahkan buku dari Google Books ke Readora.
            </p>
            <a
              href="/books/new"
              className="mt-6 inline-flex items-center gap-2 rounded bg-home-blue px-5 py-2.5 text-sm font-medium text-home-on-secondary hover:bg-home-turquoise"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add
              </span>
              Tambah buku dari Google Books
            </a>
          </div>
        )}
      </div>

      <ProfileFooter />
    </main>
  )
}
