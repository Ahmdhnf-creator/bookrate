import BookCard, { type BookCardData } from '../../src/components/book-card'
import EmptyState from '../../src/components/empty-state'
import OpenBookCard from '../../src/components/open-book-card'
import SearchBar from '../../src/components/search-bar'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'
import { searchBooksServer } from './new/search'

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null

  const { q, sort } = await searchParams
  const query = q?.trim()

  // `/books` membaca `public.books` (koleksi) + `books` Google live saat mencari.
  let cards: BookCardData[]
  let liveCards: import('../../src/lib/book-search').BookCandidate[] = []
  if (query) {
    const results = await searchBooksServer(query).catch(() => [])
    cards = []
    liveCards = results
  } else {
    const stored = await withUserContext(session, async (tx) => {
      const list = await tx.books.findMany({ orderBy: { created_at: 'desc' }, take: 60 })
      if (sort === 'popular') {
        const counts = await tx.reviews.groupBy({
          by: ['book_id'],
          where: { deleted_at: null },
          _count: true,
        })
        const cmap = new Map(counts.map((c) => [c.book_id, c._count]))
        list.sort((a, b) => (cmap.get(b.id) ?? 0) - (cmap.get(a.id) ?? 0))
      } else if (sort === 'evaluated') {
        const latest = await tx.reviews.groupBy({
          by: ['book_id'],
          where: { deleted_at: null },
          _max: { updated_at: true },
        })
        const lmap = new Map(latest.map((c) => [c.book_id, c._max.updated_at?.getTime() ?? 0]))
        list.sort((a, b) => (lmap.get(b.id) ?? 0) - (lmap.get(a.id) ?? 0))
      }
      return list
    }).catch(() => [])
    cards = stored.map((b) => ({
      id: b.id,
      title: b.title,
      authors: b.authors,
      cover_url: b.cover_url,
      published_date: b.published_date,
      href: `/books/${b.id}`,
    }))
    // Langsung ada display buku: kalau koleksi kosong, tampilkan Google Books live.
    if (cards.length === 0) {
      const picks = await searchBooksServer('subject:fiction').catch(() => [])
      cards = picks.slice(0, 20).map((b) => ({
        title: b.title,
        authors: b.authors,
        cover_url: b.cover_url,
        published_date: b.published_date,
      }))
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daftar Buku</h1>
        <p className="mt-1 text-gray-500">
          {query ? `Hasil pencarian "${query}"` : 'Koleksi kamu + terkini Google Books'}
        </p>
      </header>

      <div className="mb-6 max-w-2xl">
        <SearchBar defaultValue={query ?? ''} />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          href="/books?sort=popular"
          className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Most Popular
        </a>
        <a
          href="/books?sort=evaluated"
          className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Last Evaluated
        </a>
        <a
          href="/books/lists"
          className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Book Lists
        </a>
      </div>
      <div className="mb-4">
        <a
          href="/books/new"
          className="rounded-2xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90"
        >
          + Tambah ke Koleksi
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c, i) => (
          <BookCard key={c.id ?? `${c.title}-${i}`} book={c} />
        ))}
        {liveCards.map((c, i) => (
          <OpenBookCard key={`live-${c.google_books_id ?? c.openlibrary_id ?? i}`} candidate={c} />
        ))}
      </div>
      {cards.length === 0 && (
        <p className="text-center text-gray-500 py-12">Tidak ada hasil. Coba kata kunci lain.</p>
      )}
    </section>
  )
}
